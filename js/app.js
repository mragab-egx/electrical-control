import { loadAppDataset, saveSourceOverride } from './dataLoader.js';
import { CircuitEngine } from './circuitEngine.js';
import { WorkbenchUI } from './workbenchUI.js';
import { LogicBoardUI } from './logicBoardUI.js';
import { LearnUI } from './learnUI.js';
import { ToolsUI } from './toolsUI.js';
import { Cabinet3DUI } from './cabinet3dUI.js';
import { SystemsSimUI } from './systemsSimUI.js';
import { ProFeaturesUI } from './proFeaturesUI.js';
import { EquipmentUI } from './equipmentUI.js';
import { FaultsUI } from './faultsUI.js';
import { LogUI } from './logUI.js';
import { ManualsUI } from './manualsUI.js';
import { AssistantUI } from './assistantUI.js';
import { getElectricalSymbolSvg } from './symbols.js';
import { initLang, toggleLang, getLang, applyStaticStrings, t } from './i18n.js';

const SECTIONS = ['equipment', 'workbench', 'systems', 'faults', 'calc', 'log', 'learn'];

class ElectricalControlApp {
  constructor() {
    this.dataset = null;
    this.engine = new CircuitEngine();
    this.toastTimer = null;
    this.currentSection = 'equipment';
    this._rendered = { equipment: false, faults: false, log: false };

    initLang();
    this._initTheme();
    this._initLangToggle();

    this.cabinet3dUI = new Cabinet3DUI(this.engine, {
      onMutate: () => this.workbenchUI.refreshSimulationView(),
      onToast: (msg) => this.showToast(msg)
    });

    this.workbenchUI = new WorkbenchUI(this.engine, {
      onToast: (msg) => this.showToast(msg),
      onOpen3D: () => {
        if (this.engine.nodes.length === 0 && this.dataset?.circuits?.length) {
          this.workbenchUI.loadCircuitById('dol');
        }
        this.cabinet3dUI.open();
      },
      onSimUpdate: () => {
        this.cabinet3dUI.syncLiveState();
        this.proFeaturesUI?.updateLivePowerAndHmi();
      },
      onWiringAnalysis: (analysis) => {
        this.assistantUI?.updateLive(analysis);
      }
    });

    this.assistantUI = new AssistantUI(this.engine, this.workbenchUI, {
      onOpenEquipment: (eqId) => {
        this.switchSection('equipment');
        this.equipmentUI.open(eqId);
      },
      onToast: (msg) => this.showToast(msg)
    });

    this.proFeaturesUI = new ProFeaturesUI(this.engine, this.workbenchUI, {
      onToast: (msg) => this.showToast(msg)
    });

    this.systemsSimUI = new SystemsSimUI({
      onToast: (msg) => this.showToast(msg)
    });

    this.logicBoardUI = new LogicBoardUI({
      onToast: (msg) => this.showToast(msg)
    });

    this.toolsUI = new ToolsUI({
      onToast: (msg) => this.showToast(msg)
    });

    this.learnUI = new LearnUI(
      document.getElementById('circuits-grid'),
      document.getElementById('lessons-grid'),
      {
        onLoadCircuit: (circuitId) => {
          this.switchSection('workbench');
          this.workbenchUI.loadCircuitById(circuitId);
        }
      }
    );

    this.equipmentUI = new EquipmentUI({
      gridEl: document.getElementById('eq-grid'),
      detailEl: document.getElementById('eq-detail'),
      groupsEl: document.getElementById('eq-groups'),
      searchEl: document.getElementById('eq-search'),
      countEl: document.getElementById('eq-count'),
      onOpenFault: (equipmentId) => {
        this.switchSection('faults');
        this.faultsUI.filter = equipmentId;
        this.faultsUI.renderChips();
        this.faultsUI.renderList();
        this.faultsUI.close();
      },
      onOpenFaultDetail: (faultId) => {
        this.switchSection('faults');
        this.faultsUI.open(faultId);
      },
      onTryInBench: (eq) => this.tryInBench(eq),
      onOpenLesson: (lessonId, comp) => this.openLessonModal(lessonId, comp),
      onShowExtra: (kind) => this.showExtra(kind)
    });

    this.faultsUI = new FaultsUI({
      listEl: document.getElementById('fault-list'),
      detailEl: document.getElementById('fault-detail'),
      chipsEl: document.getElementById('fault-chips'),
      searchEl: document.getElementById('fault-search'),
      countEl: document.getElementById('faults-count'),
      onOpenEquipment: (equipmentId) => {
        this.switchSection('equipment');
        this.equipmentUI.open(equipmentId);
      },
      onTryInBench: (eq) => this.tryInBench(eq)
    });

    this.manualsUI = new ManualsUI({
      root: document.getElementById('manuals-root'),
      onToast: (msg) => this.showToast(msg)
    });

    this.logUI = new LogUI({
      root: document.getElementById('log-root'),
      onToast: (msg) => this.showToast(msg)
    });

    this._bindNavigation();
    this._bindModals();
    this._registerServiceWorker();
    window.addEventListener('hashchange', () => this._applyRoute());

    document.querySelectorAll('[data-eq-extra-back]').forEach((btn) => {
      btn.addEventListener('click', () => this.hideExtras());
    });

    window.addEventListener('ec:langchange', () => {
      this.equipmentUI.render();
      if (this.equipmentUI.openId) this.equipmentUI.renderDetail();
      this.faultsUI.render();
      if (this.faultsUI.openId) this.faultsUI.renderDetail();
      this.logUI.render();
      if (!document.getElementById('eq-extra-manuals').hidden) this.manualsUI.render();
      this._syncLangLabel();
    });

    this.refreshData(false);
    this._applyRoute(true);
  }

  /* ---------------- language ---------------- */

  _initLangToggle() {
    const btn = document.getElementById('btn-lang');
    this._syncLangLabel();
    btn?.addEventListener('click', () => toggleLang());
  }

  _syncLangLabel() {
    const label = document.getElementById('lang-label');
    if (label) label.textContent = getLang() === 'ar' ? 'EN' : 'ع';
    const btn = document.getElementById('btn-lang');
    if (btn) btn.setAttribute('title', getLang() === 'ar' ? 'Switch to English' : 'التبديل للعربية');
  }

  /* ---------------- theme ---------------- */

  _initTheme() {
    const saved = localStorage.getItem('ec_sim_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    const btn = document.getElementById('btn-app-theme');
    const syncIcon = (mode) => {
      if (!btn) return;
      btn.title = mode === 'dark' ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الداكن الاحترافي';
      btn.setAttribute('aria-label', btn.title);
      btn.innerHTML = mode === 'dark'
        ? '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
        : '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    };
    syncIcon(saved);
    btn?.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('ec_sim_theme', next);
      syncIcon(next);
      this.showToast(next === 'dark' ? 'تم تفعيل الوضع الداكن (SCADA Studio).' : 'تم تفعيل الوضع النهاري.');
    });
  }

  /* ---------------- navigation ---------------- */

  _bindNavigation() {
    document.querySelectorAll('[data-section]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.switchSection(btn.dataset.section);
      });
    });
  }

  switchSection(sectionName, opts = {}) {
    if (!SECTIONS.includes(sectionName)) sectionName = 'equipment';
    if (sectionName !== 'equipment') {
      this.toolsUI?._stopCamera?.();
    }
    this.currentSection = sectionName;

    document.querySelectorAll('.app-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `section-${sectionName}`);
    });
    document.querySelectorAll('[data-section]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.section === sectionName);
    });

    if (!opts.skipHash) {
      const hash = `#/${sectionName}`;
      if (location.hash !== hash) {
        history.replaceState(null, '', hash);
      }
    }

    if (sectionName === 'workbench') {
      if (this.engine.nodes.length === 0 && this.dataset && this.dataset.circuits?.length > 0) {
        this.workbenchUI.loadCircuitById('dol');
      } else {
        requestAnimationFrame(() => this.workbenchUI.refreshSimulationView());
      }
    } else if (sectionName === 'learn') {
      requestAnimationFrame(() => this.logicBoardUI._renderWires());
    } else if (sectionName === 'equipment') {
      this.equipmentUI.close();
      this.hideExtras();
      this.equipmentUI.render();
    } else if (sectionName === 'faults') {
      this.faultsUI.close();
      this.faultsUI.render();
    } else if (sectionName === 'log') {
      if (!this._rendered.log) {
        this.logUI.render();
        this._rendered.log = true;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  _applyRoute(initial) {
    const raw = (location.hash || '').replace(/^#\/?/, '');
    if (!raw) {
      if (initial) this.switchSection('equipment', { skipHash: true });
      return;
    }
    const [section, id] = raw.split('/');
    if (!SECTIONS.includes(section)) return;
    this.switchSection(section, { skipHash: true });
    if (!id) return;
    if (section === 'equipment') this.equipmentUI.open(id);
    if (section === 'faults') this.faultsUI.open(id);
  }

  /* ---------------- equipment extras ---------------- */

  showExtra(kind) {
    this.equipmentUI.close();
    const grid = document.getElementById('eq-grid');
    const controls = document.querySelector('.eq-controls');
    if (grid) grid.hidden = true;
    if (controls) controls.setAttribute('hidden', '');
    document.getElementById('eq-extra-pinouts').hidden = kind !== 'pinouts';
    document.getElementById('eq-extra-reader').hidden = kind !== 'reader';
    document.getElementById('eq-extra-manuals').hidden = kind !== 'manuals';
    if (kind !== 'reader') this.toolsUI?._stopCamera?.();
    if (kind === 'pinouts') this.toolsUI._renderPinouts();
    if (kind === 'reader') this.toolsUI._renderReader();
    if (kind === 'manuals') this.manualsUI.render();
  }

  hideExtras() {
    this.toolsUI?._stopCamera?.();
    document.getElementById('eq-extra-pinouts').hidden = true;
    document.getElementById('eq-extra-reader').hidden = true;
    document.getElementById('eq-extra-manuals').hidden = true;
    const controls = document.querySelector('.eq-controls');
    if (controls && !this.equipmentUI.openId) controls.removeAttribute('hidden');
    const grid = document.getElementById('eq-grid');
    if (grid && !this.equipmentUI.openId) grid.hidden = false;
  }

  tryInBench(eq) {
    if (eq.id === 'generator') {
      this.switchSection('workbench');
      this.workbenchUI.loadCircuitById('gen-ats-motor');
      return;
    }
    if (eq.id === 'vfd') {
      this.switchSection('workbench');
      this.workbenchUI.loadCircuitById('vfd-motor-direct');
      return;
    }
    const map = {
      contactor: 'km_coil',
      overload: 'ol_contact',
      pushbutton: 'pb_start',
      motor: 'motor',
      relay: 'relay',
      timer: 'timer_coil',
      breaker: 'mcb_3p',
      sensor: 'sensor_prox',
      plc: 'plc_mini'
    };
    const simType = map[eq.id];
    this.switchSection('workbench');
    if (!simType) {
      this.showToast(t('المعدة دي مش على اللوحة — شوف القطع المتاحة في المكتبة.', 'This item is not in the workbench palette.'));
      return;
    }
    const pos = this.workbenchUI._findFirstFreePosition(simType);
    this.workbenchUI.addComponentAt(simType, pos.x, pos.y);
  }

  /* ---------------- modals ---------------- */

  _bindModals() {
    const detailModal = document.getElementById('detail-modal');
    document.getElementById('detail-modal-close').addEventListener('click', () => {
      detailModal.classList.remove('open');
    });
    detailModal.addEventListener('click', (e) => {
      if (e.target === detailModal) detailModal.classList.remove('open');
    });

    const sourceModal = document.getElementById('source-modal');
    document.getElementById('btn-data-source').addEventListener('click', () => {
      this._populateSourceModal();
      sourceModal.classList.add('open');
    });
    document.getElementById('source-modal-close').addEventListener('click', () => {
      sourceModal.classList.remove('open');
    });
    sourceModal.addEventListener('click', (e) => {
      if (e.target === sourceModal) sourceModal.classList.remove('open');
    });

    document.getElementById('btn-refresh-data').addEventListener('click', () => {
      this.refreshData(true);
    });

    document.getElementById('btn-save-source').addEventListener('click', () => {
      const folderUrl = document.getElementById('input-drive-url').value.trim();
      const apiKey = document.getElementById('input-drive-key').value.trim();
      const appsScriptUrl = document.getElementById('input-apps-script').value.trim();
      saveSourceOverride({
        googleDriveFolderUrl: folderUrl,
        googleDriveApiKey: apiKey,
        appsScriptUrl
      });
      sourceModal.classList.remove('open');
      this.refreshData(true);
    });

    document.getElementById('btn-reset-source').addEventListener('click', () => {
      saveSourceOverride(null);
      sourceModal.classList.remove('open');
      this.refreshData(true);
    });
  }

  _populateSourceModal() {
    if (!this.dataset) return;
    const ds = this.dataset.effectiveSource || {};
    document.getElementById('input-drive-url').value = ds.googleDriveFolderUrl || '';
    document.getElementById('input-drive-key').value = ds.googleDriveApiKey || '';
    document.getElementById('input-apps-script').value = ds.appsScriptUrl || '';

    const banner = document.getElementById('source-status-banner');
    const timeStr = this.dataset.loadedAt
      ? new Date(this.dataset.loadedAt).toLocaleTimeString(getLang() === 'ar' ? 'ar-EG' : 'en-GB')
      : '';
    banner.innerHTML = `
      <strong>${t('المصدر النشط', 'Active source')}:</strong> ${this.dataset.sourceLabel}
      ${timeStr ? ` · ${t('آخر تحديث', 'updated')}: ${timeStr}` : ''}
      ${this.dataset.warning ? `<div style="margin-top:6px; color:#92400e;">${this.dataset.warning}</div>` : ''}
    `;
  }

  openLessonModal(lessonId, comp) {
    const lesson = (this.dataset?.lessons || []).find((l) => l.id === lessonId);
    const modal = document.getElementById('detail-modal');
    const titleEl = document.getElementById('detail-modal-title');
    const bodyEl = document.getElementById('detail-modal-body');

    titleEl.textContent = comp ? `${comp.nameAr} — ${comp.nameEn}` : (lesson?.titleAr || 'تفاصيل');

    const compSection = comp ? `
      <div style="display:flex; gap:14px; align-items:center;">
        <div class="comp-symbol-box">${getElectricalSymbolSvg(comp.symbolType)}</div>
        <div>
          <span class="tag-code">${comp.code}</span>
          <p style="margin:6px 0 0; font-size:13.8px; color:var(--ink-secondary);">${comp.description || comp.shortFunction}</p>
        </div>
      </div>
    ` : '';

    const lessonSection = lesson ? `
      <div style="border-top:1px solid var(--border-light); padding-top:12px;">
        <h4 style="margin:0 0 6px; font-size:15.5px;">${lesson.titleAr}</h4>
        <ul class="lesson-points">
          ${(lesson.keyPoints || []).map((pt) => `<li>${pt}</li>`).join('')}
        </ul>
        ${lesson.practicalTip ? `<div class="lesson-tip" style="margin-top:10px;"><strong>نصيحة عملية:</strong> ${lesson.practicalTip}</div>` : ''}
      </div>
    ` : '';

    bodyEl.innerHTML = `
      ${compSection}
      ${lessonSection}
      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:4px;">
        <button type="button" class="btn btn-sm" id="modal-go-learn">${t('كل الدروس والاختبارات', 'All lessons and quizzes')}</button>
      </div>
    `;

    bodyEl.querySelector('#modal-go-learn')?.addEventListener('click', () => {
      modal.classList.remove('open');
      this.switchSection('learn');
    });

    modal.classList.add('open');
  }

  /* ---------------- data ---------------- */

  async refreshData(notifyUser) {
    const dot = document.getElementById('sync-dot');
    const label = document.getElementById('sync-label');
    if (label) label.textContent = t('جاري التحديث...', 'Loading...');

    try {
      this.dataset = await loadAppDataset();
      const ver = this.dataset.config?.version || '7.0.0';
      const verBadge = document.getElementById('app-version-badge');
      if (verBadge) verBadge.textContent = `SCADA Control Studio · v${ver}`;

      this.equipmentUI.setComponents(this.dataset.components);
      this.workbenchUI.setExternalData({ circuits: this.dataset.circuits });
      this.toolsUI.setData({
        connectors: this.dataset.connectors,
        electronics: this.dataset.electronics
      });
      this.learnUI.setData({
        circuits: this.dataset.circuits,
        lessons: this.dataset.lessons,
        components: this.dataset.components
      });
      this.equipmentUI.render();

      if (this.currentSection === 'workbench' && this.engine.nodes.length === 0 && this.dataset.circuits?.length) {
        this.workbenchUI.loadCircuitById('dol');
      }

      const isDrive = this.dataset.sourceMode === 'google-drive-api' || this.dataset.sourceMode === 'google-drive-script';
      dot.className = `sync-dot ${this.dataset.offline || !isDrive ? 'offline' : ''}`;
      if (label) label.textContent = getLang() === 'ar' ? 'البيانات' : 'Data';
      label?.setAttribute('title', this.dataset.sourceLabel || '');

      if (notifyUser) {
        this.showToast(t(`تم تحديث البيانات (v${ver})`, `Data reloaded (v${ver})`));
      }
      applyStaticStrings();
    } catch (err) {
      dot.className = 'sync-dot error';
      if (label) label.textContent = t('تعذّر التحميل', 'Load failed');
      this.showToast(t(`خطأ في تحميل ملفات JSON: ${err.message}`, `Could not load the JSON data: ${err.message}`));
    }
  }

  showToast(message) {
    const el = document.getElementById('app-toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      el.classList.remove('show');
    }, 3200);
  }

  _registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }
}

new ElectricalControlApp();
