import { loadAppDataset, saveSourceOverride } from './dataLoader.js';
import { CircuitEngine } from './circuitEngine.js';
import { LibraryUI } from './libraryUI.js';
import { WorkbenchUI } from './workbenchUI.js';
import { LogicBoardUI } from './logicBoardUI.js';
import { LearnUI } from './learnUI.js';
import { ToolsUI } from './toolsUI.js';
import { Cabinet3DUI } from './cabinet3dUI.js';
import { SystemsSimUI } from './systemsSimUI.js';
import { getElectricalSymbolSvg } from './symbols.js';

class ElectricalControlApp {
  constructor() {
    this.dataset = null;
    this.engine = new CircuitEngine();
    this.toastTimer = null;

    this.libraryUI = new LibraryUI(document.getElementById('library-grid'), {
      onOpenLesson: (lessonId, comp) => this.openLessonModal(lessonId, comp),
      onAddToWorkbench: (comp) => this.handleAddFromLibrary(comp),
      onOpenDetails: (comp) => this.openLessonModal(comp.lessonId, comp)
    });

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
      onSimUpdate: () => this.cabinet3dUI.syncLiveState()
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

    this._bindNavigation();
    this._bindModals();
    this._registerServiceWorker();
    this.refreshData(false);
  }

  _bindNavigation() {
    document.querySelectorAll('[data-section]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.switchSection(btn.dataset.section);
      });
    });

    document.getElementById('btn-goto-workbench').addEventListener('click', () => {
      this.switchSection('workbench');
    });

    document.getElementById('btn-open-logic-editor')?.addEventListener('click', () => {
      this.switchSection('logic');
      document.querySelector('[data-logic-tab="ladder"]')?.click();
    });

    document.querySelectorAll('.filter-btn[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn[data-filter]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.libraryUI.setFilter(btn.dataset.filter);
      });
    });
  }

  switchSection(sectionName) {
    document.querySelectorAll('.app-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `section-${sectionName}`);
    });
    document.querySelectorAll('[data-section]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.section === sectionName);
    });

    if (sectionName === 'workbench') {
      if (this.engine.nodes.length === 0 && this.dataset && this.dataset.circuits.length > 0) {
        this.workbenchUI.loadCircuitById('dol');
      } else {
        requestAnimationFrame(() => this.workbenchUI.refreshSimulationView());
      }
    } else if (sectionName === 'logic') {
      requestAnimationFrame(() => this.logicBoardUI._renderWires());
    }
  }

  handleAddFromLibrary(comp) {
    this.switchSection('workbench');
    const map = {
      contactor: 'km_coil',
      overload: 'ol_contact',
      pushbutton: 'pb_start',
      motor: 'motor',
      relay: 'relay',
      timer: 'timer_coil'
    };
    const simType = map[comp.id];
    if (simType) {
      const pos = this.workbenchUI._findFirstFreePosition(simType);
      this.workbenchUI.addComponentAt(simType, pos.x, pos.y);
    }
  }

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
      ? new Date(this.dataset.loadedAt).toLocaleTimeString('ar-EG')
      : '';
    banner.innerHTML = `
      <strong>المصدر النشط:</strong> ${this.dataset.sourceLabel}
      ${timeStr ? ` · آخر تحديث: ${timeStr}` : ''}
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
        <button type="button" class="btn btn-sm" id="modal-go-learn">كل الدروس والاختبارات</button>
        ${comp?.availableInSim ? `<button type="button" class="btn btn-sm btn-primary" id="modal-go-wb">جرّبه في اللوحة</button>` : ''}
      </div>
    `;

    bodyEl.querySelector('#modal-go-learn')?.addEventListener('click', () => {
      modal.classList.remove('open');
      this.switchSection('learn');
    });
    bodyEl.querySelector('#modal-go-wb')?.addEventListener('click', () => {
      modal.classList.remove('open');
      this.handleAddFromLibrary(comp);
    });

    modal.classList.add('open');
  }

  async refreshData(notifyUser) {
    const dot = document.getElementById('sync-dot');
    const label = document.getElementById('sync-label');
    label.textContent = 'جاري التحديث...';

    try {
      this.dataset = await loadAppDataset();
      const ver = this.dataset.config?.version || '5.0.0';
      const verBadge = document.getElementById('app-version-badge');
      if (verBadge) verBadge.textContent = `Electrical Control PWA · v${ver}`;

      this.libraryUI.setComponents(this.dataset.components);
      this.workbenchUI.setExternalData({
        circuits: this.dataset.circuits
      });
      this.toolsUI.setData({
        connectors: this.dataset.connectors,
        electronics: this.dataset.electronics
      });
      this.learnUI.setData({
        circuits: this.dataset.circuits,
        lessons: this.dataset.lessons,
        components: this.dataset.components
      });

      const isDrive = this.dataset.sourceMode === 'google-drive-api' || this.dataset.sourceMode === 'google-drive-script';
      dot.className = `sync-dot ${this.dataset.offline || !isDrive ? 'offline' : ''}`;
      label.textContent = this.dataset.sourceLabel;

      if (notifyUser) {
        this.showToast(`تم تحديث البيانات (v${ver})`);
      }
    } catch (err) {
      dot.className = 'sync-dot error';
      label.textContent = 'تعذّر تحميل البيانات';
      this.showToast(`خطأ في تحميل ملفات JSON: ${err.message}`);
    }
  }

  showToast(message) {
    const el = document.getElementById('app-toast');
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
