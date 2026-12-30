/**
 * Personal maintenance & measurement log (سجلّي).
 * Saves locally in localStorage, exports JSON/CSV, and optionally syncs each
 * entry to Google Sheets via the user's own Apps Script web app (apps-script/drive-log.gs).
 */

import { EQUIPMENT } from './equipmentData.js';
import { p, t, S, getLang } from './i18n.js';

const KEY = 'ec_sim_log_v1';
const DRIVE_KEY = 'ec_sim_log_drive_v1';

const KINDS = [
  { id: 'measure', ar: 'قياس', en: 'Measurement' },
  { id: 'repair', ar: 'إصلاح', en: 'Repair' },
  { id: 'inspect', ar: 'فحص', en: 'Inspection' }
];

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function loadEntries() {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

function saveEntries(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch (e) { /* quota */ }
}

function loadDriveConfig() {
  try {
    const raw = localStorage.getItem(DRIVE_KEY);
    return raw ? JSON.parse(raw) : { url: '', token: '' };
  } catch (e) {
    return { url: '', token: '' };
  }
}

function saveDriveConfig(cfg) {
  try {
    if (!cfg || !cfg.url) {
      localStorage.removeItem(DRIVE_KEY);
    } else {
      localStorage.setItem(DRIVE_KEY, JSON.stringify(cfg));
    }
  } catch (e) { /* ignore */ }
}

export class LogUI {
  constructor({ root, onToast }) {
    this.root = root;
    this.onToast = onToast;
    this.entries = loadEntries();
    this.drive = loadDriveConfig();
    this.kind = 'measure';
  }

  render() {
    if (!this.root) return;
    const eqOptions = [
      `<option value="">${esc(t('— عام / بدون معدة محددة —', '— General / unspecified —'))}</option>`,
      ...EQUIPMENT.map((eq) => `<option value="${esc(eq.id)}">${esc(eq.code)} — ${esc(p(eq.name))}</option>`)
    ].join('');

    this.root.innerHTML = `
      <div class="log-grid">
        <form id="log-form" class="log-form" autocomplete="off">
          <div class="log-kind" role="group">
            ${KINDS.map((k) => `
              <button type="button" class="filter-btn ${this.kind === k.id ? 'active' : ''}" data-log-kind="${k.id}">
                ${esc(p(k))}
              </button>
            `).join('')}
          </div>

          <div class="log-row">
            <label class="log-field">
              <span>${esc(t('المعدة', 'Equipment'))}</span>
              <select id="log-equipment">${eqOptions}</select>
            </label>
            <label class="log-field">
              <span>${esc(t('المكان / اللوحة / الونش', 'Location / panel / crane'))}</span>
              <input type="text" id="log-location" placeholder="${esc(t('مثلاً: ونش 3 — لوحة الرفع', 'e.g. Crane 3 — Hoist panel'))}">
            </label>
          </div>

          <label class="log-field">
            <span>${esc(t('البند / نقطة القياس', 'Item / test point'))}</span>
            <input type="text" id="log-item" required placeholder="${esc(t('مثلاً: عزل موتور الرفع U1-PE أو تيار فازة L1', 'e.g. Hoist motor insulation U1-PE or L1 current'))}">
          </label>

          <div class="log-row">
            <label class="log-field">
              <span>${esc(t('القيمة المقاسة', 'Measured value'))}</span>
              <input type="text" id="log-value" placeholder="${esc(t('مثلاً: 14.2 أو > 500', 'e.g. 14.2 or > 500'))}">
            </label>
            <label class="log-field">
              <span>${esc(t('الوحدة', 'Unit'))}</span>
              <input type="text" id="log-unit" placeholder="A · V · Ω · MΩ · °C · Hz">
            </label>
          </div>

          <label class="log-field">
            <span>${esc(t('الإجراء / الإصلاح', 'Action / repair'))}</span>
            <input type="text" id="log-repair" placeholder="${esc(t('مثلاً: ربط طرف A1 واستبدال نقطة 95/96', 'e.g. Tightened A1 and replaced 95/96 contact'))}">
          </label>

          <label class="log-field">
            <span>${esc(t('ملاحظات إضافية', 'Notes'))}</span>
            <textarea id="log-notes" rows="2" placeholder="${esc(t('حالة التشغيل، درجة الحرارة، رقم القطعة البديلة...', 'Operating conditions, temperature, spare part code...'))}"></textarea>
          </label>

          <div class="log-actions">
            <button type="submit" class="btn btn-sm btn-primary">${esc(p(S.save))}</button>
            <button type="button" class="btn btn-sm btn-ghost" id="log-clear-form">${esc(t('مسح الحقول', 'Clear form'))}</button>
          </div>
        </form>

        <div class="log-side">
          <div class="log-drive">
            <h3>${esc(t('المزامنة مع Google Drive (Sheets)', 'Sync to Google Drive (Sheets)'))}</h3>
            <p>${esc(t('اربط رابط Apps Script الخاص بك (apps-script/drive-log.gs) عشان كل سجل يتحفظ تلقائيًا في شيت Electrical Log على درايفك.', 'Paste your Apps Script /exec URL (apps-script/drive-log.gs) so every entry is appended to your Electrical Log sheet on Google Drive.'))}</p>
            <div class="log-field" style="margin-bottom:8px;">
              <span>${esc(t('رابط Web App (/exec)', 'Web App URL (/exec)'))}</span>
              <input type="url" id="log-drive-url" value="${esc(this.drive.url || '')}" placeholder="https://script.google.com/macros/s/.../exec">
            </div>
            <div class="log-field" style="margin-bottom:10px;">
              <span>${esc(t('كلمة السر (SECRET)', 'Secret token (SECRET)'))}</span>
              <input type="password" id="log-drive-token" value="${esc(this.drive.token || '')}" placeholder="SECRET">
            </div>
            <div class="log-tools">
              <button type="button" class="btn btn-sm btn-primary" id="log-drive-save">${esc(t('ربط', 'Connect'))}</button>
              <button type="button" class="btn btn-sm" id="log-drive-sync">${esc(t('مزامنة غير المرفوع', 'Sync pending'))}</button>
              <button type="button" class="btn btn-sm btn-ghost" id="log-drive-off">${esc(t('فصل', 'Disconnect'))}</button>
            </div>
            <p class="log-drive-state" id="log-drive-state" style="margin-top:8px;">${esc(this._driveStateText())}</p>
          </div>

          <div class="log-tools">
            <button type="button" class="btn btn-sm" id="log-export-json">${esc(t('تصدير JSON', 'Export JSON'))}</button>
            <button type="button" class="btn btn-sm" id="log-export-csv">${esc(t('تصدير CSV (Excel)', 'Export CSV (Excel)'))}</button>
          </div>
        </div>
      </div>

      <div class="log-list-head">
        <h3>
          <span>${esc(t('السجلات المحفوظة', 'Saved entries'))}</span>
          <span class="head-count mono" id="log-count"></span>
        </h3>
      </div>
      <div id="log-list" class="log-list"></div>
    `;

    this.root.querySelectorAll('[data-log-kind]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.kind = btn.dataset.logKind;
        this.root.querySelectorAll('[data-log-kind]').forEach((b) =>
          b.classList.toggle('active', b.dataset.logKind === this.kind)
        );
      });
    });

    this.root.querySelector('#log-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.saveEntry();
    });

    this.root.querySelector('#log-clear-form')?.addEventListener('click', () => this.clearForm());
    this.root.querySelector('#log-drive-save')?.addEventListener('click', () => this.connectDrive());
    this.root.querySelector('#log-drive-sync')?.addEventListener('click', () => this.syncAll());
    this.root.querySelector('#log-drive-off')?.addEventListener('click', () => {
      this.drive = { url: '', token: '' };
      saveDriveConfig(null);
      const u = this.root.querySelector('#log-drive-url');
      const tk = this.root.querySelector('#log-drive-token');
      if (u) u.value = '';
      if (tk) tk.value = '';
      this._updateDriveState();
      this.onToast?.(t('تم فصل ربط Drive. السجلات محفوظة على الجهاز.', 'Disconnected from Drive. Entries stay on device.'));
    });

    this.root.querySelector('#log-export-json')?.addEventListener('click', () => this.exportJson());
    this.root.querySelector('#log-export-csv')?.addEventListener('click', () => this.exportCsv());

    this.renderList();
  }

  _driveStateText() {
    if (!this.drive?.url) {
      return t('الحالة: حفظ محلي على الجهاز فقط.', 'Status: local device storage only.');
    }
    const pending = this.entries.filter((e) => !e.synced).length;
    return pending > 0
      ? t(`متصل بـ Drive · ${pending} سجل بانتظار المزامنة.`, `Connected to Drive · ${pending} pending sync.`)
      : t('متصل بـ Drive · كل السجلات متزامنة.', 'Connected to Drive · all entries synced.');
  }

  _updateDriveState() {
    const el = this.root?.querySelector('#log-drive-state');
    if (el) el.textContent = this._driveStateText();
  }

  connectDrive() {
    const url = this.root?.querySelector('#log-drive-url')?.value.trim() || '';
    const token = this.root?.querySelector('#log-drive-token')?.value.trim() || '';
    if (!url || !url.startsWith('https://')) {
      this.onToast?.(t('أدخل رابط Apps Script صحيح يبدأ بـ https://', 'Enter a valid https:// Apps Script URL.'));
      return;
    }
    this.drive = { url, token };
    saveDriveConfig(this.drive);
    this._updateDriveState();
    this.onToast?.(t('تم حفظ إعدادات Drive. يمكنك مزامنة السجلات الآن.', 'Drive settings saved. You can sync entries now.'));
  }

  async saveEntry() {
    const item = this.root?.querySelector('#log-item')?.value.trim() || '';
    if (!item) return;

    const entry = {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      ts: new Date().toISOString(),
      kind: this.kind,
      equipmentId: this.root?.querySelector('#log-equipment')?.value || '',
      location: this.root?.querySelector('#log-location')?.value.trim() || '',
      item,
      value: this.root?.querySelector('#log-value')?.value.trim() || '',
      unit: this.root?.querySelector('#log-unit')?.value.trim() || '',
      repair: this.root?.querySelector('#log-repair')?.value.trim() || '',
      notes: this.root?.querySelector('#log-notes')?.value.trim() || '',
      synced: false
    };

    this.entries.unshift(entry);
    saveEntries(this.entries);
    this.clearForm();
    this.renderList();
    this._updateDriveState();
    this.onToast?.(t('تم حفظ السجل على الجهاز.', 'Entry saved locally.'));

    if (this.drive?.url) {
      const ok = await this.pushEntry(entry);
      if (ok) {
        entry.synced = true;
        saveEntries(this.entries);
        this.renderList();
        this._updateDriveState();
        this.onToast?.(t('تم رفع السجل إلى Google Drive.', 'Entry synced to Google Drive.'));
      }
    }
  }

  async pushEntry(entry) {
    if (!this.drive?.url) return false;
    try {
      const res = await fetch(this.drive.url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ token: this.drive.token || '', entry })
      });
      if (!res.ok) return false;
      const data = await res.json().catch(() => ({ ok: true }));
      return Boolean(data && data.ok !== false);
    } catch (e) {
      return false;
    }
  }

  async syncAll() {
    if (!this.drive?.url) {
      this.onToast?.(t('اربط رابط Apps Script الأول.', 'Connect your Apps Script URL first.'));
      return;
    }
    const pending = this.entries.filter((e) => !e.synced);
    if (pending.length === 0) {
      this.onToast?.(t('كل السجلات مرفوعة بالفعل.', 'All entries are already synced.'));
      return;
    }
    let okCount = 0;
    for (const entry of pending) {
      if (await this.pushEntry(entry)) {
        entry.synced = true;
        okCount++;
      }
    }
    saveEntries(this.entries);
    this.renderList();
    this._updateDriveState();
    this.onToast?.(
      okCount > 0
        ? t(`تمت مزامنة ${okCount} من ${pending.length} سجل.`, `Synced ${okCount} of ${pending.length} entries.`)
        : t('تعذّر الاتصال بـ Drive — تأكد من الرابط وكلمة السر.', 'Could not reach Drive — verify the URL and secret.')
    );
  }

  clearForm() {
    ['log-location', 'log-item', 'log-value', 'log-unit', 'log-repair', 'log-notes'].forEach((id) => {
      const el = this.root?.querySelector(`#${id}`);
      if (el) el.value = '';
    });
  }

  deleteEntry(id) {
    this.entries = this.entries.filter((e) => e.id !== id);
    saveEntries(this.entries);
    this.renderList();
    this._updateDriveState();
  }

  renderList() {
    const listEl = this.root?.querySelector('#log-list');
    const countEl = this.root?.querySelector('#log-count');
    if (countEl) countEl.textContent = `${this.entries.length}`;
    if (!listEl) return;

    if (this.entries.length === 0) {
      listEl.innerHTML = `<div class="loading-state">${esc(p(S.empty))}</div>`;
      return;
    }

    const locale = getLang() === 'ar' ? 'ar-EG' : 'en-GB';
    listEl.innerHTML = this.entries.map((e) => {
      const kObj = KINDS.find((k) => k.id === e.kind) || KINDS[0];
      const eq = EQUIPMENT.find((x) => x.id === e.equipmentId);
      const dt = new Date(e.ts).toLocaleString(locale, {
        dateStyle: 'short',
        timeStyle: 'short'
      });
      const valBadge = e.value ? ` — <span class="mono">${esc(e.value)}${e.unit ? ` ${esc(e.unit)}` : ''}</span>` : '';
      const metaParts = [eq ? `${eq.code} · ${p(eq.name)}` : '', e.location].filter(Boolean);
      const syncTag = this.drive?.url
        ? `<span class="log-sync ${e.synced ? 'is-synced' : ''}">${esc(e.synced ? t('على Drive', 'Synced') : t('محلي', 'Local'))}</span>`
        : '';

      return `
        <article class="log-item">
          <div class="log-item-head">
            <span class="log-kind-tag">${esc(p(kObj))}</span>
            <span class="log-date mono">${esc(dt)}</span>
            ${syncTag}
            <button type="button" class="log-del" data-log-del="${esc(e.id)}" title="${esc(p(S.delete))}" aria-label="${esc(p(S.delete))}">×</button>
          </div>
          <div class="log-item-title">${esc(e.item)}${valBadge}</div>
          ${metaParts.length ? `<div class="log-item-meta">${esc(metaParts.join(' · '))}</div>` : ''}
          ${e.repair ? `<div class="log-item-text"><strong>${esc(t('الإجراء', 'Action'))}:</strong> ${esc(e.repair)}</div>` : ''}
          ${e.notes ? `<div class="log-item-text">${esc(e.notes)}</div>` : ''}
        </article>
      `;
    }).join('');

    listEl.querySelectorAll('[data-log-del]').forEach((btn) => {
      btn.addEventListener('click', () => this.deleteEntry(btn.dataset.logDel));
    });
  }

  download(name, text, type) {
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  exportJson() {
    this.download('electrical-log.json', JSON.stringify(this.entries, null, 2), 'application/json');
    this.onToast?.(t('تم تصدير السجل بصيغة JSON.', 'Exported log as JSON.'));
  }

  exportCsv() {
    const cols = ['time', 'kind', 'equipment', 'location', 'item', 'value', 'unit', 'action', 'notes'];
    const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [
      cols.join(','),
      ...this.entries.map((e) =>
        [e.ts, e.kind, e.equipmentId, e.location, e.item, e.value, e.unit, e.repair, e.notes].map(csvCell).join(',')
      )
    ];
    this.download('electrical-log.csv', '\uFEFF' + rows.join('\n'), 'text/csv;charset=utf-8');
    this.onToast?.(t('تم تصدير السجل بصيغة CSV.', 'Exported log as CSV.'));
  }
}
