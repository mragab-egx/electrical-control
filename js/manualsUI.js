/**
 * Manuals & part-code reader UI (المانوالات وقراءة الأكواد).
 * - PDF manuals stored locally in IndexedDB, rendered and searched on-device via pdf.js.
 * - Photo OCR part-code reader via tesseract.js + editable industrial part-prefix table.
 */

import { p, t } from './i18n.js';

const PDF_JS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4/build/pdf.min.mjs';
const PDF_WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4/build/pdf.worker.min.mjs';
const TESS_JS = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
const PARTS_KEY = 'ec_manuals_parts_v1';
const DB_NAME = 'ec_manuals_v1';
const STORE = 'files';

const SEED_PARTS = [
  { prefix: '3RT', what: { ar: 'سيمنز — كونتاكتور قوى SIRIUS', en: 'Siemens — SIRIUS power contactor' } },
  { prefix: '3RV', what: { ar: 'سيمنز — قاطع حماية موتور MSP', en: 'Siemens — motor starter protector (MSP)' } },
  { prefix: '3RH', what: { ar: 'سيمنز — ريلاي تحكم SIRIUS', en: 'Siemens — SIRIUS control relay' } },
  { prefix: '6ES7', what: { ar: 'سيمنز — وحدة PLC عائلة SIMATIC S7', en: 'Siemens — SIMATIC S7 PLC module' } },
  { prefix: '6SL', what: { ar: 'سيمنز — درايف إنفرتر SINAMICS', en: 'Siemens — SINAMICS VFD drive' } },
  { prefix: '6SE7', what: { ar: 'سيمنز — درايف MASTERDRIVES', en: 'Siemens — MASTERDRIVES converter' } },
  { prefix: 'LC1D', what: { ar: 'شنايدر — كونتاكتور TeSys D', en: 'Schneider — TeSys D contactor' } },
  { prefix: 'LRD', what: { ar: 'شنايدر — أوفرلود حراري TeSys LRD', en: 'Schneider — TeSys LRD thermal overload' } },
  { prefix: 'ATV', what: { ar: 'شنايدر — إنفرتر Altivar VFD', en: 'Schneider — Altivar VFD drive' } },
  { prefix: 'AF', what: { ar: 'ABB — كونتاكتور عائلة AF', en: 'ABB — AF series contactor' } },
  { prefix: 'QSX15', what: { ar: 'كامينز — محرك ديزل مولد QSX15', en: 'Cummins — QSX15 generator diesel engine' } },
  { prefix: 'Bromma', what: { ar: 'بروما — سبريدر حاويات (ونش رصيف/ساحة)', en: 'Bromma — container spreader' } }
];

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtSize(bytes) {
  if (!bytes) return '0 KB';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function dbGetAll() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

async function dbPut(record) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function dbDelete(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function loadCustomParts() {
  try {
    const raw = localStorage.getItem(PARTS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

function saveCustomParts(list) {
  try {
    localStorage.setItem(PARTS_KEY, JSON.stringify(list));
  } catch (e) { /* ignore */ }
}

let pdfjsLibPromise = null;
async function loadPdfJs() {
  if (!pdfjsLibPromise) {
    pdfjsLibPromise = import(PDF_JS).then((mod) => {
      if (mod.GlobalWorkerOptions) {
        mod.GlobalWorkerOptions.workerSrc = PDF_WORKER;
      }
      return mod;
    });
  }
  return pdfjsLibPromise;
}

let tesseractPromise = null;
function loadTesseract() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (!tesseractPromise) {
    tesseractPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = TESS_JS;
      s.async = true;
      s.onload = () => (window.Tesseract ? resolve(window.Tesseract) : reject(new Error('Tesseract unavailable')));
      s.onerror = () => reject(new Error('Failed to load OCR library'));
      document.head.appendChild(s);
    });
  }
  return tesseractPromise;
}

export class ManualsUI {
  constructor({ root, onToast }) {
    this.root = root;
    this.onToast = onToast;
    this.subTab = 'manuals';
    this.manuals = [];
    this.openDoc = null;
    this.openRecord = null;
    this.pageNum = 1;
    this.scale = 1.25;
    this.searchHits = [];
    this.ocrPreview = '';
    this.ocrRaw = '';
    this.ocrMatches = [];
    this.ocrBusy = false;
    this.customParts = loadCustomParts();
  }

  async render() {
    if (!this.root) return;
    this.root.innerHTML = `
      <div class="section-head" style="margin-bottom:12px;">
        <div>
          <h2>${esc(t('المانوالات وقراءة الأكواد', 'Manuals & code reading'))}</h2>
          <p>${esc(t('احفظ ملفات PDF على جهازك وابحث جواها، أو صوّر لوحة/قطعة واقرا الكود مباشرة بدون رفع على سيرفر.', 'Store PDF manuals on your device and search inside them, or scan a nameplate/part photo on-device.'))}</p>
        </div>
      </div>

      <div class="filter-group calc-tabs" role="tablist">
        <button type="button" class="filter-btn ${this.subTab === 'manuals' ? 'active' : ''}" data-man-tab="manuals">
          ${esc(t('مانوالات PDF', 'PDF manuals'))}
        </button>
        <button type="button" class="filter-btn ${this.subTab === 'code' ? 'active' : ''}" data-man-tab="code">
          ${esc(t('قراءة كود قطعة (OCR)', 'Read part code (OCR)'))}
        </button>
      </div>

      <div id="man-body"></div>
    `;

    this.root.querySelectorAll('[data-man-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.subTab = btn.dataset.manTab;
        this.root.querySelectorAll('[data-man-tab]').forEach((b) =>
          b.classList.toggle('active', b.dataset.manTab === this.subTab)
        );
        if (this.subTab === 'manuals') {
          this._renderManuals();
        } else {
          this._renderCode();
        }
      });
    });

    if (this.subTab === 'manuals') {
      await this._renderManuals();
    } else {
      this._renderCode();
    }
  }

  /* ==================== PDF Manuals ==================== */

  async _renderManuals() {
    const body = this.root?.querySelector('#man-body');
    if (!body) return;

    try {
      this.manuals = await dbGetAll();
    } catch (e) {
      this.manuals = [];
    }

    const listHtml = this.manuals.length === 0
      ? `<div class="loading-state">${esc(t('مفيش مانوالات مضافة لسه. اضغط «إضافة PDF» لحفظ أول كتيّب على جهازك.', 'No manuals saved yet. Tap "Add PDF" to save your first manual locally.'))}</div>`
      : this.manuals.map((m) => `
          <div class="man-item">
            <div class="man-item-main">
              <strong>${esc(m.name)}</strong>
              <span class="man-meta mono">${esc(fmtSize(m.size))}</span>
            </div>
            <div class="man-item-actions">
              <button type="button" class="btn btn-sm btn-primary" data-man-open="${esc(m.id)}">${esc(t('فتح', 'Open'))}</button>
              <button type="button" class="btn btn-sm btn-ghost man-del" data-man-del="${esc(m.id)}" title="${esc(t('حذف', 'Delete'))}">×</button>
            </div>
          </div>
        `).join('');

    body.innerHTML = `
      <div class="man-toolbar">
        <label class="btn btn-sm btn-primary man-add">
          <span>+ ${esc(t('إضافة PDF', 'Add PDF'))}</span>
          <input type="file" id="man-file-input" accept="application/pdf,.pdf" multiple hidden>
        </label>
        <span class="man-meta">${esc(t('تُحفظ الملفات محليًا داخل المتصفح (IndexedDB).', 'Files are stored locally in browser IndexedDB.'))}</span>
      </div>
      <div class="man-list">${listHtml}</div>
      <div id="man-viewer-host"></div>
    `;

    body.querySelector('#man-file-input')?.addEventListener('change', (e) => {
      this._addFiles(e.target.files);
      e.target.value = '';
    });

    body.querySelectorAll('[data-man-open]').forEach((btn) => {
      btn.addEventListener('click', () => this._openManual(btn.dataset.manOpen));
    });

    body.querySelectorAll('[data-man-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.manDel;
        await dbDelete(id);
        if (this.openRecord?.id === id) {
          this.openDoc = null;
          this.openRecord = null;
        }
        this._renderManuals();
      });
    });

    if (this.openDoc && this.openRecord) {
      this._renderViewer();
    }
  }

  async _addFiles(files) {
    if (!files || files.length === 0) return;
    let added = 0;
    for (const file of Array.from(files)) {
      if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') continue;
      const buf = await file.arrayBuffer();
      await dbPut({
        id: `pdf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        size: file.size,
        addedAt: Date.now(),
        data: buf
      });
      added++;
    }
    if (added > 0) {
      this.onToast?.(t(`تم حفظ ${added} ملف PDF محليًا.`, `Saved ${added} PDF file(s) locally.`));
      await this._renderManuals();
    }
  }

  async _openManual(id) {
    const rec = this.manuals.find((m) => m.id === id);
    if (!rec) return;
    const host = this.root?.querySelector('#man-viewer-host');
    if (host) {
      host.innerHTML = `<div class="man-viewer"><div class="loading-state">${esc(t('جاري تحميل عارض PDF...', 'Loading PDF viewer...'))}</div></div>`;
    }
    try {
      const pdfjs = await loadPdfJs();
      const copy = rec.data.slice(0);
      this.openDoc = await pdfjs.getDocument({ data: new Uint8Array(copy) }).promise;
      this.openRecord = rec;
      this.pageNum = 1;
      this.searchHits = [];
      this._renderViewer();
    } catch (err) {
      this.onToast?.(t(`تعذّر فتح ملف PDF: ${err.message}`, `Could not open PDF: ${err.message}`));
      if (host) host.innerHTML = '';
    }
  }

  _renderViewer() {
    const host = this.root?.querySelector('#man-viewer-host');
    if (!host || !this.openDoc || !this.openRecord) return;
    const total = this.openDoc.numPages;

    host.innerHTML = `
      <div class="man-viewer">
        <div class="man-view-head">
          <strong class="man-view-title">${esc(this.openRecord.name)}</strong>
          <button type="button" class="btn btn-sm btn-ghost" id="man-close">${esc(t('إغلاق', 'Close'))}</button>
        </div>

        <div class="man-view-bar">
          <button type="button" class="btn btn-sm" id="man-prev">${esc(t('السابق', 'Prev'))}</button>
          <span class="man-page mono" id="man-page-lbl">${this.pageNum} / ${total}</span>
          <button type="button" class="btn btn-sm" id="man-next">${esc(t('التالي', 'Next'))}</button>
          <button type="button" class="btn btn-sm" id="man-zout">−</button>
          <button type="button" class="btn btn-sm" id="man-zin">+</button>
        </div>

        <form class="man-search" id="man-search-form">
          <input type="search" id="man-search-q" placeholder="${esc(t('ابحث بكود عطل أو بارامتر داخل الملف (مثلاً F0001 أو P1120)', 'Search fault code or parameter inside PDF (e.g. F0001 or P1120)'))}">
          <button type="submit" class="btn btn-sm btn-primary">${esc(t('بحث', 'Search'))}</button>
        </form>

        <div class="man-results" id="man-results"></div>

        <div class="man-canvas-wrap">
          <canvas id="man-canvas"></canvas>
        </div>
      </div>
    `;

    host.querySelector('#man-close')?.addEventListener('click', () => {
      this.openDoc = null;
      this.openRecord = null;
      host.innerHTML = '';
    });
    host.querySelector('#man-prev')?.addEventListener('click', () => this._goPage(-1));
    host.querySelector('#man-next')?.addEventListener('click', () => this._goPage(1));
    host.querySelector('#man-zout')?.addEventListener('click', () => {
      this.scale = Math.max(0.6, +(this.scale - 0.2).toFixed(2));
      this._paint();
    });
    host.querySelector('#man-zin')?.addEventListener('click', () => {
      this.scale = Math.min(2.6, +(this.scale + 0.2).toFixed(2));
      this._paint();
    });
    host.querySelector('#man-search-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this._search();
    });

    this._paint();
  }

  _goPage(delta) {
    if (!this.openDoc) return;
    const next = Math.min(this.openDoc.numPages, Math.max(1, this.pageNum + delta));
    if (next !== this.pageNum) {
      this.pageNum = next;
      this._paint();
    }
  }

  async _paint() {
    if (!this.openDoc) return;
    const canvas = this.root?.querySelector('#man-canvas');
    const lbl = this.root?.querySelector('#man-page-lbl');
    if (lbl) lbl.textContent = `${this.pageNum} / ${this.openDoc.numPages}`;
    if (!canvas) return;
    try {
      const page = await this.openDoc.getPage(this.pageNum);
      const viewport = page.getViewport({ scale: this.scale });
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d');
      await page.render({ canvasContext: ctx, viewport }).promise;
    } catch (e) { /* cancelled */ }
  }

  async _search() {
    if (!this.openDoc) return;
    const q = (this.root?.querySelector('#man-search-q')?.value || '').trim().toLowerCase();
    const resEl = this.root?.querySelector('#man-results');
    if (!resEl) return;
    if (!q) {
      resEl.innerHTML = '';
      return;
    }

    resEl.innerHTML = `<div class="man-meta">${esc(t('جاري البحث داخل الصفحات...', 'Searching pages...'))}</div>`;
    const hits = [];
    const maxPages = Math.min(this.openDoc.numPages, 250);

    for (let i = 1; i <= maxPages; i++) {
      const page = await this.openDoc.getPage(i);
      const content = await page.getTextContent();
      const text = content.items.map((it) => it.str).join(' ');
      const idx = text.toLowerCase().indexOf(q);
      if (idx !== -1) {
        const start = Math.max(0, idx - 45);
        const end = Math.min(text.length, idx + q.length + 75);
        hits.push({ page: i, snippet: text.slice(start, end).trim() });
        if (hits.length >= 25) break;
      }
    }

    if (hits.length === 0) {
      resEl.innerHTML = `<div class="man-meta">${esc(t('مفيش نتائج مطابقة داخل النص (تأكد إن الـ PDF نصي مش صورة ممسوحة).', 'No matches found (make sure the PDF has selectable text).'))}</div>`;
      return;
    }

    resEl.innerHTML = hits.map((h) => `
      <button type="button" class="man-hit" data-hit-page="${h.page}">
        <span class="man-hit-page mono">${esc(t('صفحة', 'Page'))} ${h.page}</span>
        <span class="man-hit-text">${esc(h.snippet)}</span>
      </button>
    `).join('');

    resEl.querySelectorAll('[data-hit-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.pageNum = Number(btn.dataset.hitPage);
        this._paint();
      });
    });
  }

  /* ==================== OCR Part Code Reader ==================== */

  _allParts() {
    return [...this.customParts, ...SEED_PARTS];
  }

  _renderCode() {
    const body = this.root?.querySelector('#man-body');
    if (!body) return;

    const tableRows = this._allParts().map((pt, idx) => {
      const isCustom = idx < this.customParts.length;
      return `
        <div class="eq-row">
          <div class="eq-pin mono">${esc(pt.prefix)}</div>
          <div class="eq-row-text" style="display:flex; align-items:center; gap:8px; justify-content:space-between;">
            <span>${esc(p(pt.what))}</span>
            ${isCustom ? `<button type="button" class="log-del" data-del-part="${idx}" title="${esc(t('حذف', 'Delete'))}">×</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    body.innerHTML = `
      <div class="man-toolbar">
        <label class="btn btn-sm btn-primary man-add">
          <span>${esc(t('اختر أو صوّر لوحة/قطعة', 'Pick or capture photo'))}</span>
          <input type="file" id="ocr-file" accept="image/*" capture="environment" hidden>
        </label>
        <span class="man-meta">${esc(t('الصورة بتتعالج على الجهاز — مش بتترفع لأي سيرفر.', 'The photo is processed on the device — it is not uploaded.'))}</span>
      </div>

      ${this.ocrPreview ? `<div class="ocr-preview"><img src="${this.ocrPreview}" alt=""></div>` : ''}

      <div id="ocr-out">${this._ocrHtml()}</div>

      <div class="ocr-block" style="margin-top:16px;">
        <h4>${esc(t('جدول أكواد وبادئات القطع المعروفة', 'Known part-code prefixes'))}</h4>
        <div class="eq-table">${tableRows}</div>
        <div class="ocr-add">
          <input type="text" id="ocr-new-prefix" placeholder="${esc(t('بادئة الكود (مثلاً 3RT2)', 'Prefix (e.g. 3RT2)'))}">
          <input type="text" id="ocr-new-what" placeholder="${esc(t('الوصف (مثلاً كونتاكتور سيمنز)', 'Description (e.g. Siemens contactor)'))}">
          <button type="button" class="btn btn-sm btn-primary" id="ocr-save-part">${esc(t('إضافة', 'Add'))}</button>
        </div>
      </div>
    `;

    body.querySelector('#ocr-file')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        this.ocrPreview = reader.result;
        this._runOcr();
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });

    body.querySelector('#ocr-save-part')?.addEventListener('click', () => {
      const prefix = body.querySelector('#ocr-new-prefix')?.value.trim();
      const what = body.querySelector('#ocr-new-what')?.value.trim();
      if (!prefix || !what) {
        this.onToast?.(t('أدخل بادئة الكود والوصف.', 'Enter both prefix and description.'));
        return;
      }
      this.customParts.unshift({ prefix, what: { ar: what, en: what } });
      saveCustomParts(this.customParts);
      this.onToast?.(t(`تمت إضافة الكود ${prefix}.`, `Added prefix ${prefix}.`));
      this._renderCode();
    });

    body.querySelectorAll('[data-del-part]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.delPart);
        this.customParts.splice(idx, 1);
        saveCustomParts(this.customParts);
        this._renderCode();
      });
    });
  }

  _ocrHtml() {
    if (this.ocrBusy) {
      return `<div class="loading-state">${esc(t('جاري قراءة النص من الصورة على الجهاز (OCR)...', 'Reading text from image on-device (OCR)...'))}</div>`;
    }
    if (!this.ocrRaw && this.ocrMatches.length === 0) return '';

    const matchesHtml = this.ocrMatches.length > 0
      ? this.ocrMatches.map((m) => `
          <div class="ocr-code">
            <span class="mono">${esc(m.code)}</span>
            <span class="ocr-what">${esc(p(m.what))}</span>
          </div>
        `).join('')
      : `<p class="man-meta">${esc(t('لم يتم التعرف على بادئة مطابقة — يمكنك إضافتها لجدول الأكواد بالأسفل.', 'No known prefix matched — you can add it to the prefix table below.'))}</p>`;

    return `
      <div class="ocr-block">
        <h4>${esc(t('الأكواد المكتشفة', 'Detected codes'))}</h4>
        ${matchesHtml}
        <h4>${esc(t('النص المستخرج (OCR)', 'Extracted text (OCR)'))}</h4>
        <pre class="ocr-text">${esc(this.ocrRaw)}</pre>
      </div>
    `;
  }

  async _runOcr() {
    this.ocrBusy = true;
    this.ocrRaw = '';
    this.ocrMatches = [];
    this._renderCode();

    try {
      const Tesseract = await loadTesseract();
      const result = await Tesseract.recognize(this.ocrPreview, 'eng');
      const text = (result?.data?.text || '').trim();
      this.ocrRaw = text;

      const tokens = text.match(/[A-Za-z0-9][A-Za-z0-9\-./]{2,}/g) || [];
      const seen = new Set();
      const parts = this._allParts();
      const hits = [];

      for (const tok of tokens) {
        const up = tok.toUpperCase();
        for (const pt of parts) {
          if (up.startsWith(pt.prefix.toUpperCase()) && !seen.has(up)) {
            seen.add(up);
            hits.push({ code: tok, what: pt.what });
            break;
          }
        }
      }
      this.ocrMatches = hits;
    } catch (err) {
      this.onToast?.(t(`تعذّر تشغيل قارئ الأكواد: ${err.message}`, `OCR failed: ${err.message}`));
    } finally {
      this.ocrBusy = false;
      this._renderCode();
    }
  }
}
