import { NODE_CATALOG } from './circuitEngine.js';
import { getPalettePartThumb, getRealHardwareBody } from './realPartsSvg.js';
import { LadderEngine } from './ladderEngine.js';
import { routeOrthogonalWire, pointsToRoundedSvgPath, getPolylineMidpoint } from './wireRouter.js';

const PALETTE_GROUPS = [
  {
    id: 'sources',
    titleAr: '⚡ المصادر (SOURCES)',
    titleEn: '⚡ SOURCES',
    items: [
      { type: 'power_3p', ar: 'مصدر 3 فاز', en: '3Ø Source', sub: 'L1 · L2 · L3' },
      { type: 'rail_l', ar: 'مصدر 1 فاز L', en: '1Ø Source (L)', sub: '220V AC' },
      { type: 'rail_n', ar: 'نيوترال N', en: 'Neutral N', sub: '0V Return' }
    ]
  },
  {
    id: 'breakers',
    titleAr: '🔌 القواطع والحماية',
    titleEn: '🔌 BREAKERS & OL',
    items: [
      { type: 'mcb_3p', ar: 'قاطع 3 فاز iC60N', en: 'Schneider iC60N 3P', sub: 'MCB 1-6' },
      { type: 'mcb_1p', ar: 'قاطع تحكم 1P', en: 'Schneider iC60N 1P', sub: 'MCB 1-2' },
      { type: 'ol_power', ar: 'أوفرلود قوى', en: 'Overload Thermal', sub: 'OL 1-6' },
      { type: 'ol_contact', ar: 'أوفرلود 95/96', en: 'Overload NC 95/96', sub: 'Trip NC' }
    ]
  },
  {
    id: 'contactors',
    titleAr: '🧲 الكونتاكتورات (KM)',
    titleEn: '🧲 CONTACTORS',
    items: [
      { type: 'km_power', ar: 'قوى كونتاكتور', en: 'LC1D Power 3P', sub: 'L1-T1..L3-T3' },
      { type: 'km_coil', ar: 'ملف كونتاكتور', en: 'LC1D Coil A1/A2', sub: '220V Coil' },
      { type: 'aux_no', ar: 'مساعدة سيلف هولد', en: 'Aux NO 13-14', sub: 'Self-Hold' },
      { type: 'aux_nc', ar: 'مساعدة إنترلك', en: 'Aux NC 21-22', sub: 'Interlock' }
    ]
  },
  {
    id: 'controls',
    titleAr: '🎛️ الأزرار والمواتير',
    titleEn: '🎛️ CONTROLS & MOTORS',
    items: [
      { type: 'pb_start', ar: 'بوش تشغيل NO', en: 'Start PB (NO)', sub: '3-4 Green' },
      { type: 'pb_stop', ar: 'بوش إيقاف NC', en: 'Stop PB (NC)', sub: '1-2 Red' },
      { type: 'motor', ar: 'موتور 3 فاز', en: '3~ Induction Motor', sub: 'U1 · V1 · W1' }
    ]
  }
];

const WIRE_COLORS_DARK = {
  L: '#fb923c',
  L1: '#f87171',
  L2: '#facc15',
  L3: '#60a5fa',
  N: '#38bdf8',
  idle: '#475569'
};

const WIRE_COLORS_LIGHT = {
  L: '#ea580c',
  L1: '#dc2626',
  L2: '#d97706',
  L3: '#2563eb',
  N: '#0284c7',
  idle: '#94a3b8'
};

const SNAP_GRID = 10;

export class WorkbenchUI {
  constructor(engine, { onToast }) {
    this.engine = engine;
    this.onToast = onToast;

    this.drawerEl = document.getElementById('wb-parts-drawer');
    this.togglePartsBtn = document.getElementById('btn-toggle-parts');
    this.paletteListEl = document.getElementById('wb-palette-list');
    this.searchInputEl = document.getElementById('input-parts-search');

    this.stageWrapEl = document.getElementById('wb-stage-wrap');
    this.canvasEl = document.getElementById('wb-canvas');
    this.wiresSvgEl = document.getElementById('wb-wires-svg');
    this.nodesLayerEl = document.getElementById('wb-nodes-layer');
    this.statusPillEl = document.getElementById('wb-sim-status');
    this.zoomLabelEl = document.getElementById('wb-zoom-label');
    this.modeHudEl = document.getElementById('wb-mode-hud');

    this.runModeBtn = document.getElementById('btn-run-mode');
    this.runModeIcon = document.getElementById('run-mode-icon');
    this.runModeLabel = document.getElementById('run-mode-label');
    this.toolProbeBtn = document.getElementById('tool-probe');

    this.probeToastEl = document.getElementById('probe-toast');
    this.probeTargetEl = document.getElementById('probe-target');
    this.probeValueEl = document.getElementById('probe-value');

    this.faultPanelEl = document.getElementById('fault-panel');
    this.faultSymptomEl = document.getElementById('fault-symptom');
    this.faultHintEl = document.getElementById('fault-hint');
    this.faultOptionsEl = document.getElementById('fault-options');
    this.faultFeedbackEl = document.getElementById('fault-feedback');

    this.ladderDrawerEl = document.getElementById('ladder-drawer');
    this.ladderEngine = new LadderEngine(
      document.getElementById('ladder-body'),
      document.getElementById('ladder-title'),
      this.engine,
      () => this.refreshSimulationView()
    );

    // Classic Control Simulation inspired states
    this.runMode = false;          // false = Design, true = Run
    this.toolMode = 'wire';        // 'wire' | 'probe'
    this.renderMode = 'real';      // 'real' | 'schematic'
    this.partLang = 'ar';          // 'ar' | 'en'
    this.canvasTheme = 'dark';     // 'dark' | 'light'
    this.showGrid = true;
    this.searchQuery = '';
    this.selectedPin = null;
    this.zoom = 1;

    this.faultScenarios = [];
    this.circuits = [];
    this.currentFaultScenario = null;
    this.faultRevealed = false;
    this.lastFaultId = null;

    this._bindStaticControls();
    this._renderPalette();
  }

  setExternalData({ circuits, faultScenarios }) {
    this.circuits = circuits || [];
    this.faultScenarios = faultScenarios || [];
  }

  _bindStaticControls() {
    // Slide-over Parts drawer toggle
    const setDrawerOpen = (open) => {
      this.drawerEl.classList.toggle('open', open);
      this.togglePartsBtn.classList.toggle('active', open);
      this.togglePartsBtn.setAttribute('aria-expanded', String(open));
    };

    this.togglePartsBtn.addEventListener('click', () => {
      setDrawerOpen(!this.drawerEl.classList.contains('open'));
    });
    document.getElementById('btn-close-parts').addEventListener('click', () => setDrawerOpen(false));

    // Part names language toggle (عربي / English)
    document.querySelectorAll('[data-part-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.partLang = btn.dataset.partLang;
        document.querySelectorAll('[data-part-lang]').forEach((b) =>
          b.classList.toggle('active', b.dataset.partLang === this.partLang)
        );
        this._renderPalette();
      });
    });

    // Real Parts vs Schematic Symbols mode toggle
    document.querySelectorAll('[data-render-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.renderMode = btn.dataset.renderMode;
        document.querySelectorAll('[data-render-mode]').forEach((b) =>
          b.classList.toggle('active', b.dataset.renderMode === this.renderMode)
        );
        this.canvasEl.classList.toggle('mode-schematic', this.renderMode === 'schematic');
        this.renderAll();
        this.onToast(this.renderMode === 'real' ? 'وضع القطع الحقيقية (Real Parts)' : 'وضع الرموز التخطيطية (Schematic)');
      });
    });

    // Parts search box
    this.searchInputEl.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.trim().toLowerCase();
      this._renderPalette();
    });

    // Run / Design mode switch
    this.runModeBtn.addEventListener('click', () => {
      this.setRunMode(!this.runMode);
      if (this.runMode) setDrawerOpen(false);
    });

    // Probe toggle
    this.toolProbeBtn.addEventListener('click', () => {
      this.setToolMode(this.toolMode === 'probe' ? 'wire' : 'probe');
    });

    // Canvas Theme (Dark Blueprint / Light Grey)
    document.getElementById('btn-canvas-theme').addEventListener('click', () => {
      this.canvasTheme = this.canvasTheme === 'dark' ? 'light' : 'dark';
      this.stageWrapEl.classList.toggle('theme-dark', this.canvasTheme === 'dark');
      this.stageWrapEl.classList.toggle('theme-light', this.canvasTheme === 'light');
      this._renderWires();
      this.onToast(this.canvasTheme === 'dark' ? 'ثيم اللوحة: داكن (Blueprint Dark)' : 'ثيم اللوحة: رمادي فاتح (Light Grey)');
    });

    // Grid toggle
    const gridBtn = document.getElementById('btn-canvas-grid');
    gridBtn.addEventListener('click', () => {
      this.showGrid = !this.showGrid;
      this.stageWrapEl.classList.toggle('show-grid', this.showGrid);
      gridBtn.classList.toggle('active', this.showGrid);
    });

    // Presets & Clear
    document.getElementById('btn-load-dol').addEventListener('click', () => this.loadCircuitById('dol'));
    document.getElementById('btn-load-sd').addEventListener('click', () => this.loadCircuitById('star-delta'));
    document.getElementById('btn-clear-board').addEventListener('click', () => {
      this.engine.clear();
      this.selectedPin = null;
      this._hideFaultPanel();
      this.ladderEngine.setPresetLadder(null);
      this.renderAll();
      this.onToast('تم مسح اللوحة — افتح «القطع» لإضافة العناصر.');
    });

    // Floating Zoom / Fit
    document.getElementById('btn-zoom-in').addEventListener('click', () => this.setZoom(this.zoom + 0.12));
    document.getElementById('btn-zoom-out').addEventListener('click', () => this.setZoom(this.zoom - 0.12));
    document.getElementById('btn-zoom-fit').addEventListener('click', () => this.fitToViewport());

    // Fault Lab
    document.getElementById('btn-inject-fault').addEventListener('click', () => this.triggerRandomFault());
    document.getElementById('btn-new-fault').addEventListener('click', () => this.triggerRandomFault());
    document.getElementById('btn-repair-fault').addEventListener('click', () => this.repairFault());
    document.getElementById('btn-close-fault').addEventListener('click', () => this.repairFault());

    // Ladder Drawer
    document.getElementById('btn-toggle-ladder').addEventListener('click', () => {
      this.ladderDrawerEl.classList.toggle('open');
      this.ladderEngine.render();
    });
    document.getElementById('btn-close-ladder').addEventListener('click', () => {
      this.ladderDrawerEl.classList.remove('open');
    });
    document.getElementById('btn-close-probe')?.addEventListener('click', () => {
      this.probeToastEl.classList.remove('visible');
    });

    // Drop target on canvas
    this.canvasEl.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    });
    this.canvasEl.addEventListener('drop', (e) => {
      e.preventDefault();
      const type = e.dataTransfer.getData('text/plain');
      if (!NODE_CATALOG[type]) return;
      const rect = this.canvasEl.getBoundingClientRect();
      const x = Math.max(20, Math.round((e.clientX - rect.left) / this.zoom - 60));
      const y = Math.max(20, Math.round((e.clientY - rect.top) / this.zoom - 30));
      this.addComponentAt(type, Math.round(x / SNAP_GRID) * SNAP_GRID, Math.round(y / SNAP_GRID) * SNAP_GRID);
    });

    this.canvasEl.addEventListener('click', (e) => {
      if (e.target === this.canvasEl || e.target === this.nodesLayerEl) {
        this.selectedPin = null;
        this._syncPinHighlight();
        if (window.innerWidth <= 900 && this.drawerEl.classList.contains('open')) {
          setDrawerOpen(false);
        }
      }
    });
  }

  setRunMode(isRun) {
    this.runMode = isRun;
    this.selectedPin = null;
    this._syncPinHighlight();
    this.canvasEl.classList.toggle('is-run-mode', isRun);
    this.runModeBtn.classList.toggle('is-running', isRun);
    this.runModeIcon.textContent = isRun ? '✎' : '▶';
    this.runModeLabel.textContent = isRun ? 'تصميم (Design)' : 'تشغيل (Run)';
    this.modeHudEl.textContent = isRun
      ? 'وضع التشغيل (اضغط القواطع والأزرار للمحاكاة)'
      : 'وضع التصميم (اسحب العناصر أو اضغط طرفين للتوصيل)';
  }

  setZoom(nextZoom) {
    this.zoom = Math.max(0.4, Math.min(1.35, Math.round(nextZoom * 100) / 100));
    this.canvasEl.style.transform = `scale(${this.zoom})`;
    if (this.zoomLabelEl) {
      this.zoomLabelEl.textContent = `${Math.round(this.zoom * 100)}%`;
    }
    this._renderWires();
  }

  fitToViewport() {
    if (!this.stageWrapEl || this.engine.nodes.length === 0) {
      this.setZoom(1);
      return;
    }
    let maxX = 760;
    let maxY = 1220;
    for (const n of this.engine.nodes) {
      const spec = NODE_CATALOG[n.type];
      maxX = Math.max(maxX, n.x + (spec ? spec.width : 160) + 48);
      maxY = Math.max(maxY, n.y + 185);
    }
    const availW = Math.max(300, this.stageWrapEl.clientWidth - 24);
    const availH = Math.max(300, this.stageWrapEl.clientHeight - 24);
    const scale = Math.min(1, availW / maxX, availH / maxY);
    this.setZoom(Math.max(0.42, scale));
    this.stageWrapEl.scrollLeft = 0;
    this.stageWrapEl.scrollTop = 0;
  }

  setToolMode(mode) {
    this.toolMode = mode;
    this.selectedPin = null;
    this.toolProbeBtn.classList.toggle('is-active', mode === 'probe');
    if (mode !== 'probe') {
      this.probeToastEl.classList.remove('visible');
    } else {
      this.onToast('فاحص الجهد 220V نشط — اضغط على أي طرف لقياس الجهد.');
    }
    this._syncPinHighlight();
  }

  _renderPalette() {
    const q = this.searchQuery;
    const html = PALETTE_GROUPS.map((grp) => {
      const items = grp.items.filter((it) => {
        if (!q) return true;
        return (
          it.ar.toLowerCase().includes(q) ||
          it.en.toLowerCase().includes(q) ||
          it.sub.toLowerCase().includes(q) ||
          it.type.toLowerCase().includes(q)
        );
      });
      if (items.length === 0) return '';

      const title = this.partLang === 'ar' ? grp.titleAr : grp.titleEn;
      return `
        <div class="drawer-cat">
          <div class="drawer-cat-head">
            <span>${title}</span>
            <span class="drawer-cat-count">${items.length}</span>
          </div>
          <div class="drawer-grid">
            ${items.map((item) => `
              <div class="part-tile" draggable="true" data-type="${item.type}" role="button" tabindex="0">
                <div class="part-tile-thumb">${getPalettePartThumb(item.type)}</div>
                <div class="part-tile-name">${this.partLang === 'ar' ? item.ar : item.en}</div>
                <div class="part-tile-sub mono">${item.sub}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');

    this.paletteListEl.innerHTML = html || `<div style="padding:20px; text-align:center; color:#94a3b8; font-size:13px;">لا توجد قطعة مطابقة للبحث</div>`;

    this.paletteListEl.querySelectorAll('.part-tile').forEach((el) => {
      const type = el.dataset.type;
      el.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', type);
      });
      el.addEventListener('click', () => {
        const spec = NODE_CATALOG[type];
        const baseX = spec && spec.zone === 'power' ? 60 : 420;
        const offset = (this.engine.nodes.length % 5) * 30;
        this.addComponentAt(type, baseX + offset, 90 + offset);
        if (window.innerWidth <= 900) {
          this.drawerEl.classList.remove('open');
          this.togglePartsBtn.classList.remove('active');
        }
      });
    });
  }

  addComponentAt(type, x, y) {
    const node = this.engine.addNode(type, x, y);
    if (!node) return;
    this.renderAll();
    this.onToast(`تمت إضافة ${node.label} إلى اللوحة.`);
  }

  loadCircuitById(circuitId) {
    const def = this.circuits.find((c) => c.id === circuitId);
    if (!def) {
      this.onToast('تعذّر العثور على الدائرة في ملف البيانات.');
      return;
    }
    this._hideFaultPanel();
    this.selectedPin = null;
    this.engine.loadCircuitDefinition(def);
    this.ladderEngine.setPresetLadder(def.ladder || null);
    this.renderAll();
    requestAnimationFrame(() => this.fitToViewport());
    this.onToast(`تم تحميل: ${def.titleAr}`);
  }

  renderAll() {
    this._renderNodes();
    this.refreshSimulationView();
  }

  _renderNodes() {
    this.nodesLayerEl.innerHTML = '';
    const isSchematic = this.renderMode === 'schematic';

    for (const node of this.engine.nodes) {
      const spec = NODE_CATALOG[node.type];
      if (!spec) continue;

      const el = document.createElement('div');
      el.className = `sim-node sim-type-${node.type} ${isSchematic ? 'is-schematic' : 'is-realistic'}`;
      el.dataset.nodeId = node.id;
      el.style.left = `${node.x}px`;
      el.style.top = `${node.y}px`;
      el.style.width = `${spec.width}px`;

      const topTermsHtml = spec.topPins.length
        ? `<div class="term-strip top">${spec.topPins.map((p) => this._termButtonHtml(node.id, p)).join('')}</div>`
        : '';

      const bottomTermsHtml = spec.bottomPins.length
        ? `<div class="term-strip bottom">${spec.bottomPins.map((p) => this._termButtonHtml(node.id, p)).join('')}</div>`
        : '';

      const tagBtn = node.tag
        ? `<button type="button" class="node-tag-badge" title="اضغط لتغيير الربط (KM1/KM2/KM3)">${node.tag}</button>`
        : '';

      el.innerHTML = `
        <div class="sim-node-head">
          <div class="sim-node-title">
            <span>${node.label}</span>
            ${tagBtn}
          </div>
          <button type="button" class="sim-node-del" title="حذف العنصر">×</button>
        </div>
        <div class="sim-node-body">
          ${topTermsHtml}
          ${getRealHardwareBody(node, isSchematic)}
          ${bottomTermsHtml}
        </div>
      `;

      el.querySelector('.sim-node-del').addEventListener('click', (e) => {
        e.stopPropagation();
        this.engine.removeNode(node.id);
        this.renderAll();
      });

      el.querySelector('.node-tag-badge')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this.engine.cycleNodeTag(node.id);
        this.renderAll();
        this.onToast(`تم ربط العنصر بالرمز ${node.tag}`);
      });

      this._attachDragBehavior(el, node);

      el.querySelectorAll('.term-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this._handleTerminalClick(btn.dataset.pinKey);
        });
      });

      this._attachModuleInteractions(el, node);
      this.nodesLayerEl.appendChild(el);
    }
  }

  _termButtonHtml(nodeId, pin) {
    const key = `${nodeId}:${pin}`;
    return `
      <button type="button" class="term-btn" data-pin-key="${key}" title="الطرف ${pin}">
        <span class="term-screw"></span>
        <span>${pin}</span>
      </button>
    `;
  }

  _attachDragBehavior(el, node) {
    const head = el.querySelector('.sim-node-head');
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origX = 0;
    let origY = 0;

    head.addEventListener('pointerdown', (e) => {
      if (this.runMode) return;
      if (e.target.closest('.sim-node-del') || e.target.closest('.node-tag-badge')) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      origX = node.x;
      origY = node.y;
      head.setPointerCapture(e.pointerId);
    });

    head.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = (e.clientX - startX) / this.zoom;
      const dy = (e.clientY - startY) / this.zoom;
      const nx = Math.max(10, Math.min(1060, Math.round((origX + dx) / SNAP_GRID) * SNAP_GRID));
      const ny = Math.max(10, Math.min(1220, Math.round((origY + dy) / SNAP_GRID) * SNAP_GRID));
      node.x = nx;
      node.y = ny;
      el.style.left = `${nx}px`;
      el.style.top = `${ny}px`;
      this._renderWires();
    });

    const endDrag = () => { dragging = false; };
    head.addEventListener('pointerup', endDrag);
    head.addEventListener('pointercancel', endDrag);
  }

  _attachModuleInteractions(el, node) {
    if (node.type === 'mcb_3p' || node.type === 'mcb_1p') {
      el.querySelector('[data-role="mcb-toggle"]')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this.engine.setNodeProp(node.id, 'closed', !node.closed);
        this.refreshSimulationView();
        this.onToast(`${node.label}: ${node.closed ? 'ON (موصول)' : 'OFF (مفصول)'}`);
      });
    }

    if (node.type === 'pb_start' || node.type === 'pb_stop') {
      const btn = el.querySelector('[data-role="pb"]');
      const press = (e) => {
        e.preventDefault();
        btn.classList.add('pressed');
        this.engine.setNodeProp(node.id, 'pressed', true);
        this.refreshSimulationView();
      };
      const release = () => {
        if (!node.pressed) return;
        btn.classList.remove('pressed');
        this.engine.setNodeProp(node.id, 'pressed', false);
        this.refreshSimulationView();
      };
      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointerleave', release);
      btn.addEventListener('pointercancel', release);
    }

    if (node.type === 'ol_power' || node.type === 'ol_contact') {
      el.querySelector('[data-role="ol-trip"]').addEventListener('click', () => {
        this.engine.setTagTripped(node.tag || 'OL1', true);
        this.refreshSimulationView();
        this.onToast(`فصل الأوفرلود ${node.tag || node.label} (95/96 مفتوحة)`);
      });
      el.querySelector('[data-role="ol-reset"]').addEventListener('click', () => {
        this.engine.setTagTripped(node.tag || 'OL1', false);
        this.refreshSimulationView();
        this.onToast(`تمت إعادة تعيين الأوفرلود ${node.tag || node.label}`);
      });
    }
  }

  _handleTerminalClick(pinKey) {
    if (this.toolMode === 'probe') {
      const reading = this.engine.probePin(pinKey);
      this.probeTargetEl.textContent = `${pinKey} — ${reading.detail}`;
      this.probeValueEl.textContent = reading.voltage;
      this.probeValueEl.style.color = reading.isLive ? '#fbbf24' : '#94a3b8';
      this.probeToastEl.classList.add('visible');
      return;
    }

    if (this.runMode) {
      this.onToast('أنت في وضع التشغيل — اضغط «تصميم» لتعديل الأسلاك.');
      return;
    }

    if (!this.selectedPin) {
      this.selectedPin = pinKey;
      this._syncPinHighlight();
      return;
    }

    if (this.selectedPin === pinKey) {
      this.selectedPin = null;
      this._syncPinHighlight();
      return;
    }

    let kind = 'control';
    if (this.selectedPin.endsWith(':N') || pinKey.endsWith(':N')) kind = 'neutral';
    else if (this.selectedPin.endsWith(':L1') || pinKey.endsWith(':L1')) kind = 'L1';
    else if (this.selectedPin.endsWith(':L2') || pinKey.endsWith(':L2')) kind = 'L2';
    else if (this.selectedPin.endsWith(':L3') || pinKey.endsWith(':L3')) kind = 'L3';

    const added = this.engine.addWire(this.selectedPin, pinKey, kind);
    this.selectedPin = null;
    this._syncPinHighlight();
    if (added) {
      this.refreshSimulationView();
    } else {
      this.onToast('هذا السلك موصول بالفعل.');
    }
  }

  _syncPinHighlight() {
    this.nodesLayerEl.querySelectorAll('.term-btn').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.pinKey === this.selectedPin);
    });
  }

  _getPinCenter(pinKey) {
    const btn = this.nodesLayerEl.querySelector(`.term-btn[data-pin-key="${CSS.escape(pinKey)}"]`);
    if (!btn) return null;
    const canvasRect = this.canvasEl.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const nodeId = pinKey.split(':')[0];
    return {
      nodeId,
      x: (btnRect.left - canvasRect.left + btnRect.width / 2) / this.zoom,
      y: (btnRect.top - canvasRect.top + btnRect.height / 2) / this.zoom,
      isTop: Boolean(btn.closest('.term-strip.top'))
    };
  }

  _collectObstacles() {
    const canvasRect = this.canvasEl.getBoundingClientRect();
    const boxes = [];
    this.nodesLayerEl.querySelectorAll('.sim-node').forEach((el) => {
      const r = el.getBoundingClientRect();
      boxes.push({
        id: el.dataset.nodeId,
        left: (r.left - canvasRect.left) / this.zoom,
        right: (r.right - canvasRect.left) / this.zoom,
        top: (r.top - canvasRect.top) / this.zoom,
        bottom: (r.bottom - canvasRect.top) / this.zoom
      });
    });
    return boxes;
  }

  _renderWires() {
    const svgParts = [];
    const obstacles = this._collectObstacles();
    const palette = this.canvasTheme === 'dark' ? WIRE_COLORS_DARK : WIRE_COLORS_LIGHT;

    const pinCount = new Map();
    for (const w of this.engine.wires) {
      pinCount.set(w.from, (pinCount.get(w.from) || 0) + 1);
      pinCount.set(w.to, (pinCount.get(w.to) || 0) + 1);
    }

    this.engine.wires.forEach((wire, idx) => {
      const a = this._getPinCenter(wire.from);
      const b = this._getPinCenter(wire.to);
      if (!a || !b) return;

      const state = this.engine.wireStates.get(wire.id) || { live: false, net: null, flowing: false };
      const strokeColor = state.live ? (palette[state.net] || palette.L) : palette.idle;

      const pts = routeOrthogonalWire(a, b, obstacles, idx);
      const d = pointsToRoundedSvgPath(pts, 7);

      const showBroken = wire.faultOpen && this.faultRevealed;
      const dashAttr = showBroken ? 'stroke-dasharray="7 7"' : '';
      const finalColor = showBroken ? '#ef4444' : strokeColor;

      svgParts.push(`<path class="wire-base" d="${d}" stroke="${finalColor}" ${dashAttr} />`);
      if (state.flowing && !wire.faultOpen) {
        svgParts.push(`<path class="wire-flow" d="${d}" />`);
      }
      if (showBroken) {
        const mid = getPolylineMidpoint(pts);
        svgParts.push(`
          <g class="wire-open-badge">
            <rect x="${mid.x - 30}" y="${mid.y - 11}" width="60" height="22" rx="5" fill="#dc2626"/>
            <text x="${mid.x}" y="${mid.y + 4}" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="700" font-family="IBM Plex Sans Arabic,sans-serif">سلك مفصول</text>
          </g>
        `);
      }
      svgParts.push(`<path class="wire-hit" d="${d}" data-wire-id="${wire.id}" />`);
    });

    for (const [pinKey, count] of pinCount.entries()) {
      if (count < 2) continue;
      const p = this._getPinCenter(pinKey);
      if (!p) continue;
      const nets = this.engine.pinNets.get(pinKey) || new Set();
      const dotColor = nets.has('L') ? palette.L : nets.has('N') ? palette.N : '#64748b';
      svgParts.push(`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.4" fill="${dotColor}" stroke="#0f172a" stroke-width="1.4"/>`);
    }

    this.wiresSvgEl.innerHTML = svgParts.join('');

    this.wiresSvgEl.querySelectorAll('.wire-hit').forEach((hit) => {
      hit.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.toolMode === 'probe' || this.runMode) return;
        this.engine.removeWire(hit.dataset.wireId);
        this.refreshSimulationView();
        this.onToast('تم حذف السلك.');
      });
    });
  }

  refreshSimulationView() {
    this.engine.solve();

    for (const node of this.engine.nodes) {
      const el = this.nodesLayerEl.querySelector(`.sim-node[data-node-id="${CSS.escape(node.id)}"]`);
      if (!el) continue;

      el.classList.toggle('energized', Boolean(node.energized));
      el.classList.toggle('tripped', Boolean(node.tripped));
      el.classList.toggle('running', node.motorState === 'RUNNING' || node.motorState === 'RUNNING_STAR');

      el.querySelectorAll('.term-btn').forEach((btn) => {
        const nets = this.engine.pinNets.get(btn.dataset.pinKey) || new Set();
        btn.classList.remove('live-L', 'live-L1', 'live-L2', 'live-L3', 'live-N');
        if (nets.has('L1')) btn.classList.add('live-L1');
        else if (nets.has('L2')) btn.classList.add('live-L2');
        else if (nets.has('L3')) btn.classList.add('live-L3');
        else if (nets.has('L')) btn.classList.add('live-L');
        else if (nets.has('N')) btn.classList.add('live-N');
      });

      if (node.type === 'mcb_3p' || node.type === 'mcb_1p') {
        const flag = el.querySelector('[data-role="mcb-flag"]');
        const lever = el.querySelector('[data-role="mcb-toggle"]');
        if (flag) {
          flag.textContent = node.closed ? 'I-ON' : 'O-OFF';
          flag.classList.toggle('on', node.closed);
          flag.classList.toggle('off', !node.closed);
        }
        if (lever) {
          lever.classList.toggle('on', node.closed);
          lever.classList.toggle('off', !node.closed);
        }
      }

      if (node.type === 'km_coil' || node.type === 'km_power') {
        const arm = el.querySelector('[data-role="km-armature"]');
        const led = el.querySelector('[data-role="km-led"]');
        if (led) led.classList.toggle('on', node.energized);
        if (arm) {
          arm.classList.toggle('pulled', node.energized);
          if (node.faultCoilBurned && this.faultRevealed) {
            arm.textContent = 'FAULT';
            arm.style.background = '#dc2626';
            arm.style.color = '#ffffff';
          } else {
            arm.style.background = '';
            arm.style.color = '';
            arm.textContent = node.energized ? (node.type === 'km_coil' ? 'ON' : 'CLOSED') : (node.type === 'km_coil' ? 'OFF' : 'OPEN');
          }
        }
      }

      if (node.type === 'aux_no') {
        const st = el.querySelector('[data-role="aux-state"]');
        if (st) {
          st.classList.toggle('pulled', node.energized);
          st.textContent = node.energized ? 'CLOSED' : 'OPEN';
        }
      }

      if (node.type === 'aux_nc') {
        const st = el.querySelector('[data-role="aux-state"]');
        if (st) {
          const isClosed = !node.energized;
          st.classList.toggle('pulled', isClosed);
          st.textContent = isClosed ? 'CLOSED' : 'OPEN';
        }
      }

      if (node.type === 'ol_power' || node.type === 'ol_contact') {
        const led = el.querySelector('[data-role="ol-led"]');
        if (led) led.classList.toggle('tripped', node.tripped);
      }

      if (node.type === 'motor') {
        const rotor = el.querySelector('[data-role="motor-rotor"]');
        const readout = el.querySelector('[data-role="motor-readout"]');
        if (rotor) {
          rotor.classList.remove('spinning', 'spinning-slow', 'stalled');
          if (node.motorState === 'RUNNING') rotor.classList.add('spinning');
          else if (node.motorState === 'RUNNING_STAR') rotor.classList.add('spinning-slow');
          else if (node.motorState === 'PHASE_LOSS') rotor.classList.add('stalled');
        }
        if (readout) {
          readout.classList.remove('on', 'warn');
          if (node.motorState === 'RUNNING') {
            readout.textContent = `${node.motorRpm} RPM · شغال`;
            readout.classList.add('on');
          } else if (node.motorState === 'RUNNING_STAR') {
            readout.textContent = `${node.motorRpm} RPM · ستار ★`;
            readout.classList.add('on');
          } else if (node.motorState === 'PHASE_LOSS') {
            readout.textContent = 'تحذير: فقدان فازة!';
            readout.classList.add('warn');
          } else {
            readout.textContent = '0 RPM · متوقف';
          }
        }
      }
    }

    const runningMotor = this.engine.nodes.find((n) => n.motorState === 'RUNNING' || n.motorState === 'RUNNING_STAR');
    const phaseLossMotor = this.engine.nodes.find((n) => n.motorState === 'PHASE_LOSS');
    const trippedOl = this.engine.nodes.find((n) => (n.type === 'ol_contact' || n.type === 'ol_power') && n.tripped);

    this.statusPillEl.classList.remove('running', 'fault');
    if (this.engine.activeFault) {
      this.statusPillEl.classList.add('fault');
      this.statusPillEl.textContent = 'عطل نشط — شخّص الدائرة';
    } else if (phaseLossMotor) {
      this.statusPillEl.classList.add('fault');
      this.statusPillEl.textContent = 'تحذير: فقدان فازة!';
    } else if (trippedOl) {
      this.statusPillEl.classList.add('fault');
      this.statusPillEl.textContent = `الأوفرلود ${trippedOl.tag || trippedOl.label} فاصل`;
    } else if (runningMotor) {
      this.statusPillEl.classList.add('running');
      this.statusPillEl.textContent =
        runningMotor.motorState === 'RUNNING_STAR'
          ? 'الموتور يعمل (ستار ★)'
          : 'الموتور يعمل (ON)';
    } else {
      this.statusPillEl.textContent = 'الحالة: جاهز';
    }

    this._renderWires();
    this.ladderEngine.render();
  }

  /* ======================== Fault Lab ======================== */

  triggerRandomFault() {
    if (this.faultScenarios.length === 0) {
      this.onToast('لا توجد سيناريوهات أعطال في ملف البيانات.');
      return;
    }

    const hasCore =
      this.engine.nodes.some((n) => n.type === 'km_coil') &&
      this.engine.nodes.some((n) => n.type === 'ol_contact') &&
      this.engine.wires.length >= 6;
    if (!hasCore) {
      this.loadCircuitById('dol');
    }

    const pool = this.faultScenarios.filter((f) => f.id !== this.lastFaultId);
    const chosen = pool[Math.floor(Math.random() * pool.length)] || this.faultScenarios[0];
    this.lastFaultId = chosen.id;
    this.currentFaultScenario = chosen;
    this.faultRevealed = false;

    this.engine.injectFault(chosen.id);
    this.refreshSimulationView();
    this._showFaultPanel(chosen);
    this.onToast('تم حقن عطل في الدائرة! استخدم فاحص 220V لتشخيصه.');
  }

  _showFaultPanel(scenario) {
    this.faultSymptomEl.innerHTML = `<strong>الأعراض:</strong> ${scenario.symptomAr}`;
    this.faultHintEl.textContent = `تلميح: ${scenario.hintAr}`;
    this.faultFeedbackEl.className = 'fault-feedback';
    this.faultFeedbackEl.textContent = '';

    this.faultOptionsEl.innerHTML = this.faultScenarios.map((opt) => `
      <button type="button" class="fault-opt-btn" data-fault-choice="${opt.id}">
        ${opt.titleAr} <span class="en-term">(${opt.titleEn})</span>
      </button>
    `).join('');

    this.faultOptionsEl.querySelectorAll('.fault-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = btn.dataset.faultChoice;
        const isCorrect = picked === scenario.id;
        this.faultOptionsEl.querySelectorAll('.fault-opt-btn').forEach((b) => {
          b.classList.remove('correct', 'wrong');
        });
        if (isCorrect) {
          btn.classList.add('correct');
          this.faultRevealed = true;
          this.faultFeedbackEl.className = 'fault-feedback show ok';
          this.faultFeedbackEl.innerHTML = `<strong>تشخيص صحيح!</strong> ${scenario.explanationAr}`;
          this.refreshSimulationView();
        } else {
          btn.classList.add('wrong');
          this.faultFeedbackEl.className = 'fault-feedback show bad';
          this.faultFeedbackEl.textContent = 'تشخيص غير دقيق — جرّب الضغط على START واستخدم "فاحص 220V" لتتبع المسار.';
        }
      });
    });

    this.faultPanelEl.classList.add('visible');
  }

  _hideFaultPanel() {
    this.faultPanelEl.classList.remove('visible');
    this.currentFaultScenario = null;
    this.faultRevealed = false;
  }

  repairFault() {
    this.engine.clearFaults();
    this._hideFaultPanel();
    this.refreshSimulationView();
    this.onToast('تم إصلاح العطل — الدائرة جاهزة للتشغيل.');
  }
}
