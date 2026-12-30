import { NODE_CATALOG, formatValueOhms } from './circuitEngine.js';
import { getPalettePartThumb, getRealHardwareBody } from './realPartsSvg.js';
import { LadderEngine } from './ladderEngine.js';
import { routeOrthogonalWire, pointsToRoundedSvgPath, getPolylineMidpoint } from './wireRouter.js';
import { soundEngine } from './soundEngine.js';
import { OscilloscopeUI } from './oscilloscopeUI.js';
import { analyzeCircuitWiring } from './wiringGuard.js';

const PALETTE_GROUPS = [
  {
    id: 'sources',
    titleAr: 'المصادر والمولد والقياس',
    titleEn: 'SOURCES, GENERATOR & METERS',
    items: [
      { type: 'generator_3p', ar: 'مولد كهرباء 3 فاز (ON/OFF)', en: '3Ø Diesel Generator', sub: '380V · 50Hz · AVR' },
      { type: 'ats_switch', ar: 'مفتاح تحويل أوتوماتيك ATS', en: 'Auto Transfer Switch', sub: 'MAINS ⇄ GEN' },
      { type: 'power_3p', ar: 'مصدر 3 فاز شبكة', en: '3Ø Source 380V', sub: 'L1 · L2 · L3' },
      { type: 'rail_l', ar: 'مصدر 1 فاز L', en: '1Ø Source 220V', sub: '220V AC' },
      { type: 'rail_n', ar: 'نيوترال N', en: 'Neutral N', sub: '0V Return' },
      { type: 'transformer', ar: 'محول تحكم وخفض TR', en: 'Control Transformer', sub: '380V → 220V/24V' },
      { type: 'dc_source', ar: 'مصدر جهد DC', en: 'DC Supply 12V', sub: '+V / −GND' },
      { type: 'voltmeter', ar: 'فولتميتر رقمي (V)', en: 'Panel Voltmeter', sub: 'V+ / V− · 0-450V' },
      { type: 'ammeter', ar: 'أميتر لوحة (A)', en: 'Panel Ammeter', sub: 'IN-OUT · 0-30A' }
    ]
  },
  {
    id: 'breakers',
    titleAr: 'القواطع والحماية',
    titleEn: 'BREAKERS & PROTECTION',
    items: [
      { type: 'mcb_3p', ar: 'قاطع 3 فاز iC60N', en: 'Schneider iC60N 3P', sub: 'MCB 1-6' },
      { type: 'mcb_1p', ar: 'قاطع تحكم 1P', en: 'Schneider iC60N 1P', sub: 'MCB 1-2' },
      { type: 'rccb', ar: 'قاطع تسريب أرضي RCCB', en: 'RCCB 30mA + TEST', sub: '4P · Earth Trip' },
      { type: 'phase_relay', ar: 'ريلاي حماية فازات PSR', en: 'Phase Failure Relay', sub: 'L1-L3 → 11/14' },
      { type: 'ol_power', ar: 'أوفرلود قوى', en: 'Overload Thermal', sub: 'OL 1-6' },
      { type: 'ol_contact', ar: 'أوفرلود 95/96', en: 'Overload NC 95/96', sub: 'Trip NC' }
    ]
  },
  {
    id: 'contactors',
    titleAr: 'الكونتاكتورات والإنفرتر والتايمر',
    titleEn: 'CONTACTORS, VFD & SOFT START',
    items: [
      { type: 'vfd', ar: 'إنفرتر VFD (سرعة وعكس)', en: 'VFD Inverter FWD/REV', sub: 'L1-L3 → U-V-W' },
      { type: 'soft_starter', ar: 'بادئ حركة ناعم Soft Starter', en: 'Soft Starter (Ramp)', sub: '45% → 100% V' },
      { type: 'km_power', ar: 'قوى كونتاكتور 3P', en: 'LC1D Power 3P', sub: 'L1-T1..L3-T3' },
      { type: 'km_coil', ar: 'ملف كونتاكتور', en: 'LC1D Coil A1/A2', sub: '1.2 kΩ · 220V' },
      { type: 'aux_no', ar: 'مساعدة سيلف هولد', en: 'Aux NO 13-14', sub: 'Self-Hold' },
      { type: 'aux_nc', ar: 'مساعدة إنترلك', en: 'Aux NC 21-22', sub: 'Interlock' },
      { type: 'timer_coil', ar: 'ملف تايمر TON', en: 'On-Delay Timer KT', sub: 'A1/A2 · 3.5s' },
      { type: 'timer_nc', ar: 'تايمر NC 15/16', en: 'Timer NC 15-16', sub: 'Delayed Open' },
      { type: 'timer_no', ar: 'تايمر NO 15/18', en: 'Timer NO 15-18', sub: 'Delayed Close' }
    ]
  },
  {
    id: 'controls',
    titleAr: 'الموتور والأزرار والـ PLC والحساسات',
    titleEn: 'MOTOR, PLC, CONTROLS & SENSORS',
    items: [
      { type: 'motor', ar: 'موتور 3 فاز (6 أطراف)', en: '3~ Motor (U1-W2)', sub: '5.5kW · Star/Delta' },
      { type: 'plc_mini', ar: 'وحدة PLC مصغّرة', en: 'Mini PLC (2I/2Q)', sub: 'LATCH / AND / OR' },
      { type: 'pb_start', ar: 'بوش تشغيل NO', en: 'Start PB (NO)', sub: '3-4 Green' },
      { type: 'pb_stop', ar: 'بوش إيقاف NC', en: 'Stop PB (NC)', sub: '1-2 Red' },
      { type: 'estop', ar: 'مفتاح طوارئ E-Stop', en: 'Emergency Stop NC', sub: '1-2 Mushroom' },
      { type: 'selector', ar: 'مفتاح سلكتور', en: 'Selector MAN/0/AUTO', sub: 'COM · MAN · AUTO' },
      { type: 'limit_sw', ar: 'ليمت سويتش Limit Switch', en: 'Limit Switch', sub: 'COM · NC · NO' },
      { type: 'lamp', ar: 'لمبة بيان', en: 'Pilot Lamp 220V', sub: 'X1-X2 LED' },
      { type: 'buzzer', ar: 'سارينة / جرس إنذار', en: 'Alarm Buzzer', sub: 'X1-X2 Horn' },
      { type: 'sensor_prox', ar: 'حساس تقارب حثي', en: 'Proximity Sensor', sub: '1-2 Metal NO' },
      { type: 'float_sw', ar: 'عوامة خزان مياه', en: 'Tank Float Switch', sub: 'COM · LO · HI' }
    ]
  },
  {
    id: 'electronics',
    titleAr: 'القطع الإلكترونية (10)',
    titleEn: 'ELECTRONICS (10)',
    items: [
      { type: 'resistor', ar: 'مقاومة', en: 'Resistor', sub: '470 Ω' },
      { type: 'capacitor', ar: 'مكثف', en: 'Capacitor', sub: '100 µF' },
      { type: 'diode', ar: 'دايود', en: 'Diode 1N4007', sub: 'A → K · 0.7V' },
      { type: 'led', ar: 'ليد LED', en: 'LED Indicator', sub: '2.0V · 20mA' },
      { type: 'transistor', ar: 'ترانزستور NPN', en: 'NPN Transistor', sub: 'C · B · E' },
      { type: 'relay', ar: 'ريلاي تحكم', en: 'Control Relay', sub: '12V · 400Ω' },
      { type: 'ic', ar: 'آي سي 7805/7812', en: 'Regulator IC', sub: 'IN · GND · OUT' },
      { type: 'inductor', ar: 'بوبينة / ملف', en: 'Inductor', sub: '100 mH' },
      { type: 'fuse', ar: 'فيوز حماية', en: 'Fuse', sub: '2A Rated' },
      { type: 'potentiometer', ar: 'بوتنشيومتر', en: 'Potentiometer', sub: '10 kΩ Slider' }
    ]
  }
];

const WIRE_COLORS_DARK = {
  L: '#fb923c',
  L1: '#f87171',
  L2: '#facc15',
  L3: '#60a5fa',
  DC: '#34d399',
  N: '#38bdf8',
  idle: '#475569'
};

const WIRE_COLORS_LIGHT = {
  L: '#ea580c',
  L1: '#dc2626',
  L2: '#d97706',
  L3: '#2563eb',
  DC: '#059669',
  N: '#0284c7',
  idle: '#94a3b8'
};

const SNAP_GRID = 10;

export class WorkbenchUI {
  constructor(engine, { onToast, onOpen3D, onSimUpdate, onWiringAnalysis } = {}) {
    this.engine = engine;
    this.onToast = onToast || (() => {});
    this.onOpen3D = onOpen3D || null;
    this.onSimUpdate = onSimUpdate || null;
    this.onWiringAnalysis = onWiringAnalysis || (() => {});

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

    // Multimeter elements
    this.btnMultimeter = document.getElementById('tool-probe');
    this.dmmPanelEl = document.getElementById('dmm-panel');
    this.dmmReadoutEl = document.getElementById('dmm-readout');
    this.dmmUnitEl = document.getElementById('dmm-unit');
    this.dmmPinsEl = document.getElementById('dmm-pins');
    this.dmmExpectedEl = document.getElementById('dmm-expected');
    this.dmmWarningEl = document.getElementById('dmm-warning');
    this.dmmIsolateChk = document.getElementById('dmm-isolate-chk');

    // Parametric Fault Lab elements
    this.faultPanelEl = document.getElementById('fault-panel');
    this.faultStatusEl = document.getElementById('fault-status-text');
    this.faultPickBtn = document.getElementById('btn-fault-pick');
    this.faultFeedbackEl = document.getElementById('fault-feedback');

    // Guided Wiring Challenge bar
    this.guidedBarEl = document.getElementById('guided-bar');
    this.guidedStepTextEl = document.getElementById('guided-step-text');
    this.guidedScoreEl = document.getElementById('guided-score-text');

    // Parameter Editor Modal
    this.paramModalEl = document.getElementById('param-modal');
    this.paramModalTitle = document.getElementById('param-modal-title');
    this.paramModalBody = document.getElementById('param-modal-body');

    this.ladderDrawerEl = document.getElementById('ladder-drawer');
    this.ladderEngine = new LadderEngine(
      document.getElementById('ladder-body'),
      document.getElementById('ladder-title'),
      this.engine,
      () => this.refreshSimulationView()
    );

    this.oscilloscope = new OscilloscopeUI(this.engine, () => ({
      red: this.dmmPinRed,
      black: this.dmmPinBlack
    }));

    this.runMode = false;
    this.toolMode = 'wire'; // 'wire' | 'dmm' | 'fault_pick'
    this.dmmMode = 'V';     // 'V' | 'OHM'
    this.dmmPinRed = null;
    this.dmmPinBlack = null;
    this.dmmNextProbe = 'red';

    this.renderMode = 'real';
    this.partLang = 'ar';
    this.canvasTheme = 'dark';
    this.showGrid = true;
    this.showWireOverlay = false;
    this.searchQuery = '';
    this.selectedPin = null;
    this.zoom = 1;

    this.circuits = [];
    this.activeCircuitId = 'dol';
    this.faultRevealed = false;
    this.simTimerId = null;
    this.badWireIds = new Set();

    // Track previous KM energize states for realistic clack sound
    this._prevKmEnergized = new Map();

    // Undo / Redo snapshot stack
    this.history = [];
    this.historyIndex = -1;

    // Guided Step-by-Step Wiring Challenge state
    this.guided = {
      active: false,
      circuitTitle: '',
      targetWires: [],
      stepIndex: 0,
      mistakes: 0
    };

    this._bindStaticControls();
    this._renderPalette();
    this._startSimulationClock();
  }

  setExternalData({ circuits }) {
    this.circuits = circuits || [];
  }

  _startSimulationClock() {
    if (this.simTimerId) clearInterval(this.simTimerId);
    this.simTimerId = setInterval(() => {
      const hasActiveTimer = this.engine.nodes.some(
        (n) => n.type === 'timer_coil' && n.energized && !n.timerDone && n.fault !== 'burned'
      );
      if (hasActiveTimer) {
        this.engine.stepTime(0.1);
        this.refreshSimulationView();
      }
    }, 100);
  }

  _bindStaticControls() {
    const setDrawerOpen = (open) => {
      this.drawerEl.classList.toggle('open', open);
      this.togglePartsBtn.classList.toggle('active', open);
      this.togglePartsBtn.setAttribute('aria-expanded', String(open));
    };

    this.togglePartsBtn.addEventListener('click', () => {
      setDrawerOpen(!this.drawerEl.classList.contains('open'));
    });
    document.getElementById('btn-close-parts').addEventListener('click', () => setDrawerOpen(false));

    document.querySelectorAll('[data-part-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.partLang = btn.dataset.partLang;
        document.querySelectorAll('[data-part-lang]').forEach((b) =>
          b.classList.toggle('active', b.dataset.partLang === this.partLang)
        );
        this._renderPalette();
      });
    });

    document.querySelectorAll('[data-render-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.renderMode = btn.dataset.renderMode;
        document.querySelectorAll('[data-render-mode]').forEach((b) =>
          b.classList.toggle('active', b.dataset.renderMode === this.renderMode)
        );
        this.canvasEl.classList.toggle('mode-schematic', this.renderMode === 'schematic');
        this.renderAll();
      });
    });

    this.searchInputEl.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.trim().toLowerCase();
      this._renderPalette();
    });

    this.runModeBtn.addEventListener('click', () => {
      this.setRunMode(!this.runMode);
      if (this.runMode) setDrawerOpen(false);
    });

    // Item 3: Multimeter toggle & controls
    this.btnMultimeter.addEventListener('click', () => {
      this.setToolMode(this.toolMode === 'dmm' ? 'wire' : 'dmm');
    });
    document.getElementById('btn-close-dmm')?.addEventListener('click', () => {
      this.setToolMode('wire');
    });
    document.querySelectorAll('[data-dmm-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.dmmMode = btn.dataset.dmmMode;
        document.querySelectorAll('[data-dmm-mode]').forEach((b) =>
          b.classList.toggle('active', b.dataset.dmmMode === this.dmmMode)
        );
        this._updateMultimeterDisplay(true);
      });
    });
    document.getElementById('btn-dmm-clear')?.addEventListener('click', () => {
      this.dmmPinRed = null;
      this.dmmPinBlack = null;
      this.dmmNextProbe = 'red';
      this._syncPinHighlight();
      this._updateMultimeterDisplay(false);
    });
    this.dmmIsolateChk?.addEventListener('change', () => this._updateMultimeterDisplay(true));

    // Canvas Theme & Grid
    document.getElementById('btn-canvas-theme').addEventListener('click', () => {
      this.canvasTheme = this.canvasTheme === 'dark' ? 'light' : 'dark';
      this.stageWrapEl.classList.toggle('theme-dark', this.canvasTheme === 'dark');
      this.stageWrapEl.classList.toggle('theme-light', this.canvasTheme === 'light');
      this._renderWires();
    });

    const gridBtn = document.getElementById('btn-canvas-grid');
    gridBtn.addEventListener('click', () => {
      this.showGrid = !this.showGrid;
      this.stageWrapEl.classList.toggle('show-grid', this.showGrid);
      gridBtn.classList.toggle('active', this.showGrid);
    });

    // Presets (select dropdown + quick buttons)
    const presetSelect = document.getElementById('preset-select');
    presetSelect?.addEventListener('change', (e) => {
      if (e.target.value) this.loadCircuitById(e.target.value);
    });
    document.getElementById('btn-load-dol')?.addEventListener('click', () => this.loadCircuitById('dol'));
    document.getElementById('btn-load-sd')?.addEventListener('click', () => this.loadCircuitById('star-delta'));
    document.getElementById('btn-load-elec')?.addEventListener('click', () => this.loadCircuitById('electronics-lab'));
    document.getElementById('btn-clear-board').addEventListener('click', () => {
      this.stopGuidedChallenge(false);
      this._pushHistory();
      this.engine.clear();
      this.selectedPin = null;
      this.dmmPinRed = null;
      this.dmmPinBlack = null;
      this._hideFaultPanel();
      this.ladderEngine.setPresetLadder(null);
      this.renderAll();
      this.onToast('تم مسح اللوحة.');
    });

    // Undo / Redo + Keyboard shortcuts
    document.getElementById('btn-undo')?.addEventListener('click', () => this.undo());
    document.getElementById('btn-redo')?.addEventListener('click', () => this.redo());
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        this.undo();
      } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        this.redo();
      }
    });

    // Sound Mute toggle
    const soundBtn = document.getElementById('btn-sound-toggle');
    soundBtn?.addEventListener('click', () => {
      const muted = soundEngine.toggleMute();
      soundBtn.textContent = muted ? '🔇' : '🔊';
      soundBtn.classList.toggle('is-muted', muted);
      this.onToast(muted ? 'تم كتم المؤثرات الصوتية.' : 'تم تفعيل المؤثرات الصوتية الصناعية.');
    });

    // Live Oscilloscope toggle
    document.getElementById('btn-toggle-scope')?.addEventListener('click', () => {
      this.oscilloscope.toggle();
    });

    // Live Wire Voltage/Current Overlay toggle
    const overlayBtn = document.getElementById('btn-wire-overlay');
    overlayBtn?.addEventListener('click', () => {
      this.showWireOverlay = !this.showWireOverlay;
      overlayBtn.classList.toggle('is-active', this.showWireOverlay);
      this._renderWires();
      this.onToast(this.showWireOverlay ? 'تم تفعيل عرض القراءات الحية (V/A) على الأسلاك.' : 'تم إخفاء القراءات على الأسلاك.');
    });

    // 3D DIN-Rail Cabinet trigger
    document.getElementById('btn-open-3d')?.addEventListener('click', () => {
      if (this.onOpen3D) this.onOpen3D();
    });

    // Guided Step-by-Step Wiring Challenge
    document.getElementById('btn-wiring-challenge')?.addEventListener('click', () => {
      if (this.guided.active) this.stopGuidedChallenge(true);
      else this.startGuidedChallenge();
    });
    document.getElementById('btn-guided-hint')?.addEventListener('click', () => this._guidedAutoWireStep());
    document.getElementById('btn-guided-exit')?.addEventListener('click', () => this.stopGuidedChallenge(true));

    // Floating Zoom / Fit
    document.getElementById('btn-zoom-in').addEventListener('click', () => this.setZoom(this.zoom + 0.12));
    document.getElementById('btn-zoom-out').addEventListener('click', () => this.setZoom(this.zoom - 0.12));
    document.getElementById('btn-zoom-fit').addEventListener('click', () => this.fitToViewport());

    // Parametric Fault Lab (No multiple choice, no giveaway hints)
    document.getElementById('btn-inject-fault').addEventListener('click', () => this.triggerParametricFault());
    document.getElementById('btn-new-fault').addEventListener('click', () => this.triggerParametricFault());
    document.getElementById('btn-repair-fault').addEventListener('click', () => this.repairFault());
    document.getElementById('btn-close-fault').addEventListener('click', () => this.repairFault());
    this.faultPickBtn?.addEventListener('click', () => {
      const next = this.toolMode === 'fault_pick' ? 'dmm' : 'fault_pick';
      this.setToolMode(next);
      if (next === 'fault_pick') {
        this.onToast('اضغط مباشرة على القطعة (أو السلك) العاطلة على اللوحة!');
      }
    });

    // Param Editor modal close
    document.getElementById('param-modal-close')?.addEventListener('click', () => {
      this.paramModalEl.classList.remove('open');
    });
    this.paramModalEl?.addEventListener('click', (e) => {
      if (e.target === this.paramModalEl) this.paramModalEl.classList.remove('open');
    });

    // Ladder Drawer
    document.getElementById('btn-toggle-ladder').addEventListener('click', () => {
      this.ladderDrawerEl.classList.toggle('open');
      this.ladderEngine.render();
    });
    document.getElementById('btn-close-ladder').addEventListener('click', () => {
      this.ladderDrawerEl.classList.remove('open');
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
    this._updateHudText();
  }

  _updateHudText() {
    if (this.toolMode === 'dmm') {
      this.modeHudEl.textContent = 'الأفوميتر نشط — اضغط طرفًا للمجس الأحمر (+) ثم طرفًا للأسود (−)';
    } else if (this.toolMode === 'fault_pick') {
      this.modeHudEl.textContent = 'تحديد العطل — اضغط على القطعة أو السلك العاطل على اللوحة';
    } else if (this.runMode) {
      this.modeHudEl.textContent = 'وضع التشغيل (اضغط القواطع والأزرار للمحاكاة)';
    } else {
      this.modeHudEl.textContent = 'وضع التصميم (اسحب القطع أو اضغط طرفين للتوصيل)';
    }
  }

  setZoom(nextZoom) {
    this.zoom = Math.max(0.4, Math.min(1.4, Math.round(nextZoom * 100) / 100));
    this.canvasEl.style.transform = `scale(${this.zoom})`;
    if (this.zoomLabelEl) {
      this.zoomLabelEl.textContent = `${Math.round(this.zoom * 100)}%`;
    }
    this._renderWires();
  }

  /**
   * Item 7 fix: Desktop fit starts at >= 0.70 (never squished to 48%), while manual +/- stays unrestricted.
   */
  fitToViewport() {
    if (!this.stageWrapEl || this.engine.nodes.length === 0) {
      this.setZoom(1);
      return;
    }
    let maxX = 820;
    let maxY = 1150;
    for (const n of this.engine.nodes) {
      const spec = NODE_CATALOG[n.type];
      maxX = Math.max(maxX, n.x + (spec ? spec.width : 160) + 48);
      maxY = Math.max(maxY, n.y + 185);
    }
    const availW = Math.max(300, this.stageWrapEl.clientWidth - 24);
    const availH = Math.max(300, this.stageWrapEl.clientHeight - 24);
    const rawScale = Math.min(1, availW / maxX, availH / maxY);
    const minFit = window.innerWidth >= 820 ? 0.70 : 0.48;
    this.setZoom(Math.max(minFit, rawScale));
    this.stageWrapEl.scrollLeft = 0;
    this.stageWrapEl.scrollTop = 0;
  }

  setToolMode(mode) {
    this.toolMode = mode;
    this.selectedPin = null;
    this.btnMultimeter.classList.toggle('is-active', mode === 'dmm');
    this.dmmPanelEl.classList.toggle('visible', mode === 'dmm');
    this.faultPickBtn?.classList.toggle('is-active', mode === 'fault_pick');
    this.canvasEl.classList.toggle('is-fault-pick', mode === 'fault_pick');
    this._syncPinHighlight();
    this._updateHudText();
    if (mode === 'dmm') {
      this._updateMultimeterDisplay(false);
    }
  }

  /**
   * Item 7 fix: First-Free-Slot Grid Placement — never stacks every 5th part on the same spot!
   */
  _findFirstFreePosition(type) {
    const spec = NODE_CATALOG[type];
    const w = (spec?.width || 150) + 24;
    const h = 185;
    const startColX = spec && spec.zone === 'power' ? 40 : 340;
    const maxCols = spec && spec.zone === 'power' ? 3 : 5;

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < maxCols; col++) {
        const cx = startColX + col * 190;
        const cy = 50 + row * 190;
        const overlaps = this.engine.nodes.some((n) => {
          const nw = (NODE_CATALOG[n.type]?.width || 150) + 16;
          const nh = 165;
          return cx < n.x + nw && cx + w > n.x && cy < n.y + nh && cy + h > n.y;
        });
        if (!overlaps) return { x: cx, y: cy };
      }
    }
    return {
      x: startColX + Math.round((Math.random() * 240) / SNAP_GRID) * SNAP_GRID,
      y: 60 + Math.round((Math.random() * 400) / SNAP_GRID) * SNAP_GRID
    };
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

    this.paletteListEl.innerHTML = html || `<div style="padding:20px; text-align:center; color:#94a3b8; font-size:13px;">لا توجد قطعة مطابقة</div>`;

    this.paletteListEl.querySelectorAll('.part-tile').forEach((el) => {
      const type = el.dataset.type;
      el.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', type);
      });
      el.addEventListener('click', () => {
        const pos = this._findFirstFreePosition(type);
        this.addComponentAt(type, pos.x, pos.y);
        if (window.innerWidth <= 900) {
          this.drawerEl.classList.remove('open');
          this.togglePartsBtn.classList.remove('active');
        }
      });
    });
  }

  /* ==================== Undo / Redo History ==================== */
  _captureSnapshot() {
    return JSON.stringify({
      nodes: this.engine.nodes.map((n) => ({
        id: n.id, type: n.type, label: n.label, tag: n.tag, x: n.x, y: n.y,
        closed: n.closed, pressed: n.pressed, triggered: n.triggered,
        params: { ...(n.params || {}) }
      })),
      wires: this.engine.wires.map((w) => ({ id: w.id, from: w.from, to: w.to, kind: w.kind }))
    });
  }

  _pushHistory() {
    const snap = this._captureSnapshot();
    if (this.history[this.historyIndex] === snap) return;
    this.history = this.history.slice(0, this.historyIndex + 1);
    this.history.push(snap);
    if (this.history.length > 35) this.history.shift();
    this.historyIndex = this.history.length - 1;
    this._syncHistoryButtons();
  }

  _syncHistoryButtons() {
    const uBtn = document.getElementById('btn-undo');
    const rBtn = document.getElementById('btn-redo');
    if (uBtn) uBtn.disabled = this.historyIndex <= 0;
    if (rBtn) rBtn.disabled = this.historyIndex < 0 || this.historyIndex >= this.history.length - 1;
  }

  undo() {
    if (this.historyIndex <= 0) {
      this.onToast('لا توجد خطوة سابقة للتراجع.');
      return;
    }
    this.historyIndex -= 1;
    this._applySnapshot(this.history[this.historyIndex]);
    this.onToast('تم التراجع (Undo).');
  }

  redo() {
    if (this.historyIndex >= this.history.length - 1) {
      this.onToast('لا توجد خطوة تالية للإعادة.');
      return;
    }
    this.historyIndex += 1;
    this._applySnapshot(this.history[this.historyIndex]);
    this.onToast('تمت الإعادة (Redo).');
  }

  _applySnapshot(snapStr) {
    if (!snapStr) return;
    const data = JSON.parse(snapStr);
    this.engine.loadCircuitDefinition({
      nodes: data.nodes,
      wires: data.wires
    });
    this.selectedPin = null;
    this.renderAll();
    this._syncHistoryButtons();
  }

  /* ==================== Guided Step-by-Step Wiring Challenge ==================== */
  startGuidedChallenge(circuitId = null) {
    const targetId = circuitId || this.activeCircuitId || 'dol';
    const def = this.circuits.find((c) => c.id === targetId) || this.circuits[0];
    if (!def || !def.wires?.length) {
      this.onToast('لا توجد دائرة متاحة لتحدي التوصيل.');
      return;
    }
    this._hideFaultPanel();
    this.setRunMode(false);
    this.setToolMode('wire');
    this.selectedPin = null;
    this.activeCircuitId = def.id;

    // Load components WITHOUT wires so the user wires them step-by-step!
    this.engine.loadCircuitDefinition({
      nodes: def.nodes,
      wires: []
    });
    this.ladderEngine.setPresetLadder(def.ladder || null);
    this._pushHistory();

    this.guided = {
      active: true,
      circuitTitle: def.titleAr,
      targetWires: def.wires.map((w) => ({ ...w })),
      stepIndex: 0,
      mistakes: 0
    };

    this.renderAll();
    requestAnimationFrame(() => this.fitToViewport());
    this._updateGuidedUI();
    this.onToast(`بدأ تحدي التوصيل: ${def.titleAr} (${def.wires.length} سلكًا). وصّل الطرفين المضيئين!`);
  }

  stopGuidedChallenge(showToast = false) {
    if (!this.guided.active) return;
    this.guided.active = false;
    this.guidedBarEl?.classList.remove('visible');
    document.getElementById('btn-wiring-challenge')?.classList.remove('is-active');
    this._syncPinHighlight();
    if (showToast) this.onToast('تم إنهاء وضع تحدي التوصيل.');
  }

  _updateGuidedUI() {
    if (!this.guided.active) {
      this.guidedBarEl?.classList.remove('visible');
      document.getElementById('btn-wiring-challenge')?.classList.remove('is-active');
      return;
    }
    this.guidedBarEl?.classList.add('visible');
    document.getElementById('btn-wiring-challenge')?.classList.add('is-active');

    const total = this.guided.targetWires.length;
    const idx = this.guided.stepIndex;
    const step = this.guided.targetWires[idx];
    const score = Math.max(0, Math.round(((idx - this.guided.mistakes * 0.5) / Math.max(1, total)) * 100));

    if (!step) {
      this.guidedStepTextEl.innerHTML = `<strong>ممتاز! أكملت توصيل «${this.guided.circuitTitle}» بالكامل!</strong> اضغط «تشغيل (Run)» لاختبار الدائرة الآن.`;
      this.guidedScoreEl.textContent = `النتيجة: ${Math.max(40, 100 - this.guided.mistakes * 8)}% · أخطاء: ${this.guided.mistakes}`;
      this._syncPinHighlight();
      return;
    }

    const fmtPin = (pk) => {
      const [nid, pin] = pk.split(':');
      const nd = this.engine.nodes.find((n) => n.id === nid);
      return `${nd ? nd.label : nid} (${pin})`;
    };

    this.guidedStepTextEl.innerHTML = `<strong>سلك ${idx + 1} / ${total}:</strong> وصّل <span class="mono" style="color:#fbbf24">${fmtPin(step.from)}</span> ⟵ <span class="mono" style="color:#34d399">${fmtPin(step.to)}</span>`;
    this.guidedScoreEl.textContent = `التقدم: ${Math.round((idx / total) * 100)}% · أخطاء: ${this.guided.mistakes}`;
    this._syncPinHighlight();
  }

  _guidedAutoWireStep() {
    if (!this.guided.active) return;
    const step = this.guided.targetWires[this.guided.stepIndex];
    if (!step) return;
    this.engine.addWire(step.from, step.to, step.kind || 'control');
    this.guided.stepIndex += 1;
    this.guided.mistakes += 1;
    this._pushHistory();
    this.refreshSimulationView();
    this._updateGuidedUI();
    soundEngine.playButtonClick();
  }

  addComponentAt(type, x, y) {
    this._pushHistory();
    const node = this.engine.addNode(type, x, y);
    if (!node) return;
    this._pushHistory();
    this.renderAll();
    this.onToast(`تمت إضافة ${node.label} إلى أول مكان فارغ باللوحة.`);
  }

  loadCircuitById(circuitId) {
    const def = this.circuits.find((c) => c.id === circuitId);
    if (!def) {
      this.onToast('تعذّر العثور على الدائرة في ملف البيانات.');
      return;
    }
    this.stopGuidedChallenge(false);
    this._hideFaultPanel();
    this.activeCircuitId = def.id;
    const presetSel = document.getElementById('preset-select');
    if (presetSel) presetSel.value = def.id;
    this.selectedPin = null;
    this.dmmPinRed = null;
    this.dmmPinBlack = null;
    this.engine.loadCircuitDefinition(def);
    this.ladderEngine.setPresetLadder(def.ladder || null);
    this.history = [];
    this.historyIndex = -1;
    this._pushHistory();
    this.renderAll();
    requestAnimationFrame(() => this.fitToViewport());
    this.onToast(`تم تحميل: ${def.titleAr}`);
  }

  renderAll() {
    this._renderNodes();
    this.refreshSimulationView();
  }

  _hasEditableParams(node) {
    return [
      'resistor', 'capacitor', 'diode', 'led', 'transistor', 'relay', 'ic', 'inductor',
      'fuse', 'potentiometer', 'dc_source', 'km_coil', 'timer_coil', 'motor', 'ol_power',
      'lamp', 'vfd', 'ammeter', 'float_sw', 'generator_3p', 'transformer', 'rccb', 'soft_starter', 'buzzer'
    ].includes(node.type);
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
        ? `<button type="button" class="node-tag-badge" title="تغيير الربط">${node.tag}</button>`
        : '';

      const editBtn = this._hasEditableParams(node)
        ? `<button type="button" class="sim-node-edit" title="تعديل القيمة والبارامترات">⚙</button>`
        : '';

      el.innerHTML = `
        <div class="sim-node-head">
          <div class="sim-node-title">
            <span>${node.label}</span>
            ${tagBtn}
          </div>
          <div style="display:flex; gap:3px; align-items:center;">
            ${editBtn}
            <button type="button" class="sim-node-del" title="حذف العنصر">×</button>
          </div>
        </div>
        <div class="sim-node-body">
          ${topTermsHtml}
          ${getRealHardwareBody(node, isSchematic)}
          ${bottomTermsHtml}
        </div>
      `;

      // Clicking a node in fault_pick mode evaluates the user's diagnosis!
      el.addEventListener('click', (e) => {
        if (this.toolMode !== 'fault_pick') return;
        e.stopPropagation();
        this._evaluateFaultPick('node', node.id, node.label);
      });

      el.querySelector('.sim-node-del').addEventListener('click', (e) => {
        e.stopPropagation();
        this._pushHistory();
        this.engine.removeNode(node.id);
        this._pushHistory();
        this.renderAll();
      });

      el.querySelector('.sim-node-edit')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this._openParamModal(node);
      });

      el.querySelector('.node-tag-badge')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this._pushHistory();
        this.engine.cycleNodeTag(node.id);
        this._pushHistory();
        this.renderAll();
      });

      this._attachDragBehavior(el, node);

      el.querySelectorAll('.term-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          if (this.toolMode === 'fault_pick') return;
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
      if (this.runMode || this.toolMode === 'fault_pick') return;
      if (e.target.closest('.sim-node-del') || e.target.closest('.sim-node-edit') || e.target.closest('.node-tag-badge')) return;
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
      const nx = Math.max(10, Math.min(1260, Math.round((origX + dx) / SNAP_GRID) * SNAP_GRID));
      const ny = Math.max(10, Math.min(1220, Math.round((origY + dy) / SNAP_GRID) * SNAP_GRID));
      node.x = nx;
      node.y = ny;
      el.style.left = `${nx}px`;
      el.style.top = `${ny}px`;
      this._renderWires();
    });

    const endDrag = () => {
      if (dragging && (node.x !== origX || node.y !== origY)) {
        this._pushHistory();
      }
      dragging = false;
    };
    head.addEventListener('pointerup', endDrag);
    head.addEventListener('pointercancel', endDrag);
  }

  _attachModuleInteractions(el, node) {
    if (node.type === 'mcb_3p' || node.type === 'mcb_1p' || node.type === 'rccb') {
      el.querySelector('[data-role="mcb-toggle"]')?.addEventListener('click', (e) => {
        if (this.toolMode === 'fault_pick') return;
        e.stopPropagation();
        this.engine.setNodeProp(node.id, 'closed', !node.closed);
        soundEngine.playBreakerSnap();
        this.refreshSimulationView();
      });
      el.querySelector('[data-role="rccb-test"]')?.addEventListener('click', (e) => {
        if (this.toolMode === 'fault_pick') return;
        e.stopPropagation();
        this.engine.setNodeProp(node.id, 'closed', false);
        soundEngine.playBreakerSnap();
        this.refreshSimulationView();
        this.onToast(`تم اختبار فصل التسريب الأرضي لـ ${node.label} (30mA Trip)`);
      });
    }

    if (node.type === 'generator_3p') {
      el.querySelector('[data-role="gen-toggle"]')?.addEventListener('click', (e) => {
        if (this.toolMode === 'fault_pick') return;
        e.stopPropagation();
        const nextRun = !Boolean(node.params.running);
        this.engine.setNodeParam(node.id, 'running', nextRun);
        soundEngine.playBreakerSnap();
        this.refreshSimulationView();
        this.onToast(nextRun ? `تم تشغيل المولد ${node.label} (380V · 50Hz)` : `تم إيقاف المولد ${node.label} (OFF)`);
      });
    }

    if (node.type === 'ats_switch') {
      el.querySelectorAll('[data-ats-mode]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          if (this.toolMode === 'fault_pick') return;
          e.stopPropagation();
          this.engine.setNodeParam(node.id, 'mode', btn.dataset.atsMode);
          soundEngine.playContactorClack(true);
          this.refreshSimulationView();
        });
      });
    }

    if (node.type === 'soft_starter') {
      el.querySelector('[data-role="ss-run"]')?.addEventListener('click', (e) => {
        if (this.toolMode === 'fault_pick') return;
        e.stopPropagation();
        const next = !Boolean(node.params.runEnabled);
        this.engine.setNodeParam(node.id, 'runEnabled', next);
        if (next) node.rampPct = 45;
        soundEngine.playButtonClick();
        this.refreshSimulationView();
      });
    }

    if (node.type === 'limit_sw') {
      el.querySelector('[data-role="limit-toggle"]')?.addEventListener('click', (e) => {
        if (this.toolMode === 'fault_pick') return;
        e.stopPropagation();
        this.engine.setNodeProp(node.id, 'triggered', !node.triggered);
        soundEngine.playButtonClick();
        this.refreshSimulationView();
      });
    }

    if (node.type === 'plc_mini') {
      el.querySelectorAll('[data-plc-prog]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          if (this.toolMode === 'fault_pick') return;
          e.stopPropagation();
          this.engine.setNodeParam(node.id, 'program', btn.dataset.plcProg);
          soundEngine.playButtonClick();
          this.refreshSimulationView();
        });
      });
    }

    if (node.type === 'pb_start' || node.type === 'pb_stop') {
      const btn = el.querySelector('[data-role="pb"]');
      const press = (e) => {
        if (this.toolMode === 'fault_pick') return;
        e.preventDefault();
        btn.classList.add('pressed');
        soundEngine.playButtonClick();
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

    if (node.type === 'estop') {
      el.querySelector('[data-role="estop-toggle"]')?.addEventListener('click', (e) => {
        if (this.toolMode === 'fault_pick') return;
        e.stopPropagation();
        this.engine.setNodeProp(node.id, 'pressed', !node.pressed);
        soundEngine.playBreakerSnap();
        this.refreshSimulationView();
      });
    }

    if (node.type === 'selector') {
      el.querySelectorAll('[data-sel-mode]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          if (this.toolMode === 'fault_pick') return;
          e.stopPropagation();
          this.engine.setNodeParam(node.id, 'mode', btn.dataset.selMode);
          soundEngine.playButtonClick();
          this.refreshSimulationView();
        });
      });
    }

    if (node.type === 'sensor_prox') {
      el.querySelector('[data-role="prox-toggle"]')?.addEventListener('click', (e) => {
        if (this.toolMode === 'fault_pick') return;
        e.stopPropagation();
        this.engine.setNodeProp(node.id, 'triggered', !node.triggered);
        soundEngine.playButtonClick();
        this.refreshSimulationView();
      });
    }

    if (node.type === 'float_sw') {
      el.querySelector('[data-role="tank-slider"]')?.addEventListener('input', (e) => {
        e.stopPropagation();
        const lvl = Number(e.target.value);
        this.engine.setNodeParam(node.id, 'waterLevel', lvl);
        this.refreshSimulationView();
      });
    }

    if (node.type === 'vfd') {
      el.querySelector('[data-role="vfd-slider"]')?.addEventListener('input', (e) => {
        e.stopPropagation();
        const hz = Number(e.target.value);
        this.engine.setNodeParam(node.id, 'freqHz', hz);
        this.refreshSimulationView();
      });
      el.querySelector('[data-role="vfd-run"]')?.addEventListener('click', (e) => {
        if (this.toolMode === 'fault_pick') return;
        e.stopPropagation();
        this.engine.setNodeParam(node.id, 'runEnabled', !node.params.runEnabled);
        soundEngine.playButtonClick();
        this.refreshSimulationView();
      });
      el.querySelector('[data-role="vfd-dir"]')?.addEventListener('click', (e) => {
        if (this.toolMode === 'fault_pick') return;
        e.stopPropagation();
        const nextDir = node.params.dir === 'REV' ? 'FWD' : 'REV';
        this.engine.setNodeParam(node.id, 'dir', nextDir);
        soundEngine.playButtonClick();
        this.refreshSimulationView();
        this.onToast(nextDir === 'REV' ? 'تم عكس اتجاه الإنفرتر (↺ REV)' : 'اتجاه الإنفرتر أمامي (↻ FWD)');
      });
    }

    if (node.type === 'ol_power' || node.type === 'ol_contact') {
      el.querySelector('[data-role="ol-trip"]').addEventListener('click', (e) => {
        if (this.toolMode === 'fault_pick') return;
        e.stopPropagation();
        this.engine.setTagTripped(node.tag || 'OL1', true);
        soundEngine.playBreakerSnap();
        this.refreshSimulationView();
      });
      el.querySelector('[data-role="ol-reset"]').addEventListener('click', (e) => {
        if (this.toolMode === 'fault_pick') return;
        e.stopPropagation();
        this.engine.setTagTripped(node.tag || 'OL1', false);
        soundEngine.playButtonClick();
        this.refreshSimulationView();
      });
    }

    if (node.type === 'fuse') {
      el.querySelector('[data-role="fuse-replace"]')?.addEventListener('click', (e) => {
        if (this.toolMode === 'fault_pick') return;
        e.stopPropagation();
        node.blown = false;
        if (node.fault === 'blown') node.fault = null;
        soundEngine.playButtonClick();
        this.refreshSimulationView();
        this.onToast(`تم استبدال الفيوز ${node.label}`);
      });
    }

    if (node.type === 'potentiometer') {
      el.querySelector('[data-role="pot-slider"]')?.addEventListener('input', (e) => {
        e.stopPropagation();
        const pct = Number(e.target.value);
        this.engine.setNodeParam(node.id, 'position', pct / 100);
        const pctEl = el.querySelector('[data-role="pot-pct"]');
        if (pctEl) pctEl.textContent = `${pct}%`;
        this.refreshSimulationView();
      });
    }
  }

  _openParamModal(node) {
    const p = node.params || {};
    this.paramModalTitle.textContent = `بارامترات القطعة — ${node.label}`;
    const fields = [];

    if (node.type === 'resistor' || node.type === 'potentiometer') {
      fields.push({ key: 'resistance', label: 'المقاومة (أوم Ω)', type: 'number', value: p.resistance || 470, min: 1, step: 10 });
    }
    if (node.type === 'capacitor') {
      fields.push({ key: 'capacitanceUf', label: 'السعة (ميكروفاراد µF)', type: 'number', value: p.capacitanceUf || 100, min: 0.1, step: 10 });
    }
    if (node.type === 'inductor') {
      fields.push({ key: 'inductanceMh', label: 'الحث (ميللي هنري mH)', type: 'number', value: p.inductanceMh || 100, min: 1, step: 10 });
      fields.push({ key: 'dcResistance', label: 'مقاومة السلك (أوم Ω)', type: 'number', value: p.dcResistance || 12, min: 0.5, step: 1 });
    }
    if (node.type === 'dc_source') {
      fields.push({ key: 'voltage', label: 'الجهد (فولت DC)', type: 'number', value: p.voltage || 12, min: 1, max: 48, step: 1 });
    }
    if (node.type === 'diode' || node.type === 'led') {
      fields.push({ key: 'vf', label: 'جهد الانحياز الأمامي Vf (فولت)', type: 'number', value: p.vf || 0.7, min: 0.2, max: 4, step: 0.1 });
      fields.push({ key: 'reversed', label: 'عكس الأقطاب (K ↔ A)', type: 'checkbox', value: Boolean(p.reversed) });
    }
    if (node.type === 'led' || node.type === 'lamp') {
      fields.push({ key: 'color', label: 'لون الإضاءة', type: 'select', value: p.color || 'green', options: [['green','أخضر'], ['red','أحمر'], ['amber','أصفر'], ['blue','أزرق']] });
    }
    if (node.type === 'lamp') {
      fields.push({ key: 'ratedVoltage', label: 'جهد التشغيل (V)', type: 'number', value: p.ratedVoltage || 220, min: 12, step: 12 });
    }
    if (node.type === 'vfd') {
      fields.push({ key: 'freqHz', label: 'التردد المضبوط (Hz)', type: 'number', value: p.freqHz || 50, min: 5, max: 50, step: 1 });
    }
    if (node.type === 'ammeter') {
      fields.push({ key: 'maxScaleA', label: 'أقصى تدريج للأميتر (A)', type: 'number', value: p.maxScaleA || 30, min: 5, max: 200, step: 5 });
    }
    if (node.type === 'float_sw') {
      fields.push({ key: 'waterLevel', label: 'منسوب المياه (%)', type: 'number', value: p.waterLevel ?? 35, min: 5, max: 100, step: 5 });
    }
    if (node.type === 'transistor') {
      fields.push({ key: 'hfe', label: 'معامل التكبير hFE (β)', type: 'number', value: p.hfe || 100, min: 10, max: 500, step: 10 });
    }
    if (node.type === 'relay' || node.type === 'km_coil' || node.type === 'timer_coil') {
      fields.push({ key: 'coilResistance', label: 'مقاومة الملف (أوم Ω)', type: 'number', value: p.coilResistance || 1200, min: 10, step: 50 });
      fields.push({ key: 'ratedVoltage', label: 'جهد التشغيل المقنن (فولت)', type: 'number', value: p.ratedVoltage || 220, min: 5, step: 1 });
    }
    if (node.type === 'timer_coil') {
      fields.push({ key: 'delaySec', label: 'زمن التأخير (ثانية)', type: 'number', value: p.delaySec || 3.5, min: 0.5, max: 30, step: 0.5 });
    }
    if (node.type === 'fuse') {
      fields.push({ key: 'ratedCurrent', label: 'تيار الفصل (أمبير A)', type: 'number', value: p.ratedCurrent || 2, min: 0.1, step: 0.5 });
    }
    if (node.type === 'motor') {
      fields.push({ key: 'windingResistance', label: 'مقاومة كل ملف بالستاتور (أوم Ω)', type: 'number', value: p.windingResistance || 25, min: 2, step: 5 });
      fields.push({ key: 'powerKw', label: 'القدرة على لوحة البيانات (kW)', type: 'number', value: p.powerKw || 5.5, min: 0.5, max: 110, step: 0.5 });
      fields.push({ key: 'ratedCurrent', label: 'التيار المقنن Nameplate (A)', type: 'number', value: p.ratedCurrent || 11.2, min: 1, max: 200, step: 0.5 });
      fields.push({ key: 'cosPhi', label: 'معامل القدرة cos φ', type: 'number', value: p.cosPhi || 0.85, min: 0.5, max: 1, step: 0.01 });
    }
    if (node.type === 'ol_power') {
      fields.push({ key: 'tripCurrent', label: 'تيار ضبط الأوفرلود (أمبير A)', type: 'number', value: p.tripCurrent || 28, min: 1, step: 1 });
    }
    if (node.type === 'ic') {
      fields.push({ key: 'model', label: 'نوع المنظم (IC)', type: 'select', value: p.model || 'LM7805', options: [['LM7805', 'LM7805 (5V Out)'], ['LM7812', 'LM7812 (12V Out)']] });
    }
    if (node.type === 'generator_3p') {
      fields.push({ key: 'voltageLL', label: 'جهد خرج المولد (فولت L-L)', type: 'number', value: p.voltageLL || 380, min: 220, max: 440, step: 10 });
      fields.push({ key: 'freqHz', label: 'التردد (Hz)', type: 'number', value: p.freqHz || 50, min: 50, max: 60, step: 10 });
    }
    if (node.type === 'transformer') {
      fields.push({ key: 'primaryV', label: 'جهد الابتدائي (Primary V)', type: 'number', value: p.primaryV || 380, min: 110, max: 440, step: 10 });
      fields.push({ key: 'secondaryV', label: 'جهد الثانوي (Secondary V)', type: 'number', value: p.secondaryV || 220, min: 12, max: 240, step: 12 });
    }
    if (node.type === 'rccb') {
      fields.push({ key: 'ratedCurrent', label: 'التيار المقنن (A)', type: 'number', value: p.ratedCurrent || 40, min: 16, max: 100, step: 8 });
      fields.push({ key: 'sensitivityMa', label: 'حساسية الفصل (mA)', type: 'number', value: p.sensitivityMa || 30, min: 10, max: 300, step: 10 });
    }
    if (node.type === 'soft_starter') {
      fields.push({ key: 'rampSec', label: 'زمن التسارع الناعم (ثانية)', type: 'number', value: p.rampSec || 3, min: 1, max: 15, step: 0.5 });
    }
    if (node.type === 'buzzer') {
      fields.push({ key: 'ratedVoltage', label: 'جهد التشغيل (V)', type: 'number', value: p.ratedVoltage || 220, min: 12, max: 240, step: 12 });
    }

    this.paramModalBody.innerHTML = `
      <form id="param-edit-form" style="display:flex; flex-direction:column; gap:12px;">
        ${fields.map((f) => {
          if (f.type === 'checkbox') {
            return `<label style="display:flex; align-items:center; gap:8px; font-weight:600; font-size:13.5px;">
              <input type="checkbox" name="${f.key}" ${f.value ? 'checked' : ''}>
              <span>${f.label}</span>
            </label>`;
          }
          if (f.type === 'select') {
            return `<div class="form-field"><label>${f.label}</label>
              <select name="${f.key}" style="padding:8px 10px; border-radius:6px; border:1px solid var(--border-strong);">
                ${f.options.map(([v, lbl]) => `<option value="${v}" ${v === f.value ? 'selected' : ''}>${lbl}</option>`).join('')}
              </select></div>`;
          }
          return `<div class="form-field"><label>${f.label}</label>
            <input type="number" name="${f.key}" value="${f.value}" min="${f.min ?? ''}" max="${f.max ?? ''}" step="${f.step ?? 'any'}">
          </div>`;
        }).join('')}
        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="submit" class="btn btn-sm btn-primary">تطبيق على المحاكاة</button>
        </div>
      </form>
    `;

    this.paramModalBody.querySelector('#param-edit-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this._pushHistory();
      const fd = new FormData(e.target);
      for (const f of fields) {
        if (f.type === 'checkbox') {
          this.engine.setNodeParam(node.id, f.key, e.target.elements[f.key].checked);
        } else if (f.type === 'select') {
          this.engine.setNodeParam(node.id, f.key, fd.get(f.key));
        } else {
          const num = parseFloat(fd.get(f.key));
          if (Number.isFinite(num)) this.engine.setNodeParam(node.id, f.key, num);
        }
      }
      this._pushHistory();
      this.paramModalEl.classList.remove('open');
      this.renderAll();
      this.onToast(`تم تحديث بارامترات ${node.label}`);
    });

    this.paramModalEl.classList.add('open');
  }

  _handleTerminalClick(pinKey) {
    // 2-Probe Multimeter Assignment
    if (this.toolMode === 'dmm') {
      if (this.dmmNextProbe === 'red') {
        this.dmmPinRed = pinKey;
        this.dmmNextProbe = 'black';
      } else {
        this.dmmPinBlack = pinKey;
        this.dmmNextProbe = 'red';
      }
      this._syncPinHighlight();
      this._updateMultimeterDisplay(true);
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

    // Guided Step-by-Step Wiring Challenge validation!
    if (this.guided.active) {
      const step = this.guided.targetWires[this.guided.stepIndex];
      if (step) {
        const match =
          (this.selectedPin === step.from && pinKey === step.to) ||
          (this.selectedPin === step.to && pinKey === step.from);
        if (!match) {
          this.guided.mistakes += 1;
          this.selectedPin = null;
          this._updateGuidedUI();
          this.onToast('توصيل خاطئ! اتبع الطرفين المضيئين باللون الأصفر والأخضر.');
          return;
        }
        this._pushHistory();
        this.engine.addWire(step.from, step.to, step.kind || 'control');
        this._pushHistory();
        this.guided.stepIndex += 1;
        this.selectedPin = null;
        soundEngine.playButtonClick();
        this.refreshSimulationView();
        this._updateGuidedUI();
        if (this.guided.stepIndex >= this.guided.targetWires.length) {
          soundEngine.playContinuityBeep();
          this.onToast('أحسنت! تم إكمال تحدي التوصيل بنجاح — جرّب التشغيل الآن!');
        }
        return;
      }
    }

    let kind = 'control';
    if (this.selectedPin.endsWith(':N') || pinKey.endsWith(':N') || this.selectedPin.endsWith(':-') || pinKey.endsWith(':-')) kind = 'neutral';
    else if (this.selectedPin.endsWith(':L1') || pinKey.endsWith(':L1')) kind = 'L1';
    else if (this.selectedPin.endsWith(':L2') || pinKey.endsWith(':L2')) kind = 'L2';
    else if (this.selectedPin.endsWith(':L3') || pinKey.endsWith(':L3')) kind = 'L3';

    this._pushHistory();
    const added = this.engine.addWire(this.selectedPin, pinKey, kind);
    this.selectedPin = null;
    this._syncPinHighlight();
    if (added) {
      this._pushHistory();
      soundEngine.playButtonClick();
      this.refreshSimulationView();
    } else {
      this.onToast('هذا السلك موصول بالفعل.');
    }
  }

  _updateMultimeterDisplay(allowBeep) {
    if (!this.dmmPanelEl) return;
    const redLabel = this.dmmPinRed || '--';
    const blkLabel = this.dmmPinBlack || '--';
    this.dmmPinsEl.innerHTML = `<span class="dmm-probe-pill red">+ ${redLabel}</span> <span class="dmm-probe-pill black">− ${blkLabel}</span>`;

    if (!this.dmmPinRed || !this.dmmPinBlack) {
      this.dmmReadoutEl.textContent = this.dmmMode === 'V' ? '0.00 V' : '---- Ω';
      this.dmmUnitEl.textContent = this.dmmNextProbe === 'red' ? 'اختر طرف المجس الأحمر (+)' : 'اختر طرف المجس الأسود (−)';
      this.dmmExpectedEl.textContent = '';
      this.dmmWarningEl.textContent = '';
      return;
    }

    const isolate = Boolean(this.dmmIsolateChk?.checked);
    const res = this.engine.measureWithMultimeter(this.dmmPinRed, this.dmmPinBlack, this.dmmMode, isolate);
    this.dmmReadoutEl.textContent = res.display;
    this.dmmUnitEl.textContent = res.unitTag;
    this.dmmWarningEl.textContent = res.warning || '';
    this.dmmExpectedEl.textContent = res.expected ? `الاسمي: ${res.expected}` : '';

    if (allowBeep && res.beep) {
      soundEngine.playContinuityBeep();
    }
  }

  _syncPinHighlight() {
    const activeStep = this.guided.active ? this.guided.targetWires[this.guided.stepIndex] : null;
    this.nodesLayerEl.querySelectorAll('.term-btn').forEach((btn) => {
      const k = btn.dataset.pinKey;
      btn.classList.toggle('selected', k === this.selectedPin);
      btn.classList.toggle('probe-red', this.toolMode === 'dmm' && k === this.dmmPinRed);
      btn.classList.toggle('probe-black', this.toolMode === 'dmm' && k === this.dmmPinBlack);
      btn.classList.toggle('guided-target-a', Boolean(activeStep && k === activeStep.from));
      btn.classList.toggle('guided-target-b', Boolean(activeStep && k === activeStep.to));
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
      const isBadWire = this.badWireIds.has(wire.id);
      const dashAttr = showBroken ? 'stroke-dasharray="7 7"' : '';
      const finalColor = (showBroken || isBadWire) ? '#ef4444' : strokeColor;

      svgParts.push(`<path class="wire-base ${isBadWire ? 'wire-error' : ''}" d="${d}" stroke="${finalColor}" ${dashAttr} />`);
      if (state.flowing && !wire.faultOpen && !isBadWire) {
        svgParts.push(`<path class="wire-flow" d="${d}" />`);
      }
      if (isBadWire) {
        const mid = getPolylineMidpoint(pts);
        svgParts.push(`
          <g class="wire-open-badge">
            <rect x="${mid.x - 38}" y="${mid.y - 11}" width="76" height="22" rx="5" fill="#dc2626"/>
            <text x="${mid.x}" y="${mid.y + 4}" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="700" font-family="IBM Plex Sans Arabic,sans-serif">⛔ توصيل غلط</text>
          </g>
        `);
      } else if (showBroken) {
        const mid = getPolylineMidpoint(pts);
        svgParts.push(`
          <g class="wire-open-badge">
            <rect x="${mid.x - 30}" y="${mid.y - 11}" width="60" height="22" rx="5" fill="#dc2626"/>
            <text x="${mid.x}" y="${mid.y + 4}" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="700" font-family="IBM Plex Sans Arabic,sans-serif">سلك مفصول</text>
          </g>
        `);
      } else if (this.showWireOverlay && state.live && !wire.faultOpen && (state.currentA >= 0.004 || state.voltageV >= 5)) {
        const mid = getPolylineMidpoint(pts);
        const curTxt = state.currentA >= 0.1
          ? `${state.currentA.toFixed(1)}A`
          : state.currentA >= 0.001
            ? `${(state.currentA * 1000).toFixed(0)}mA`
            : `${state.voltageV.toFixed(0)}V`;
        const wBox = Math.max(42, curTxt.length * 6.8 + 12);
        svgParts.push(`
          <g class="wire-tel-badge">
            <rect x="${(mid.x - wBox / 2).toFixed(1)}" y="${(mid.y - 9).toFixed(1)}" width="${wBox.toFixed(1)}" height="17" rx="4" fill="#090d14" stroke="${finalColor}" stroke-width="1.1"/>
            <text x="${mid.x.toFixed(1)}" y="${(mid.y + 3).toFixed(1)}" text-anchor="middle" fill="#f8fafc" font-size="9.5" font-weight="700" font-family="JetBrains Mono,monospace">${curTxt}</text>
          </g>
        `);
      }
      svgParts.push(`<path class="wire-hit" d="${d}" data-wire-id="${wire.id}" />`);
    });

    for (const [pinKey, count] of pinCount.entries()) {
      if (count < 2) continue;
      const p = this._getPinCenter(pinKey);
      if (!p) continue;
      const net = this.engine.pinNetKind.get(pinKey);
      const dotColor = net ? (palette[net] || palette.L) : '#64748b';
      svgParts.push(`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.4" fill="${dotColor}" stroke="#0f172a" stroke-width="1.4"/>`);
    }

    this.wiresSvgEl.innerHTML = svgParts.join('');

    this.wiresSvgEl.querySelectorAll('.wire-hit').forEach((hit) => {
      hit.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.toolMode === 'fault_pick') {
          this._evaluateFaultPick('wire', hit.dataset.wireId, 'السلك المختار');
          return;
        }
        if (this.toolMode === 'dmm' || this.runMode) return;
        this._pushHistory();
        this.engine.removeWire(hit.dataset.wireId);
        this._pushHistory();
        this.refreshSimulationView();
      });
    });
  }

  refreshSimulationView(justAddedWire = null) {
    this.engine.solve(0.05);
    const analysis = analyzeCircuitWiring(this.engine, justAddedWire);
    this.badWireIds = analysis.badWireIds;

    for (const node of this.engine.nodes) {
      const el = this.nodesLayerEl.querySelector(`.sim-node[data-node-id="${CSS.escape(node.id)}"]`);
      if (!el) continue;

      el.classList.toggle('energized', Boolean(node.energized));
      el.classList.toggle('tripped', Boolean(node.tripped));
      el.classList.toggle('running', node.motorState === 'RUNNING_DELTA' || node.motorState === 'RUNNING_STAR');
      el.classList.toggle('fault-revealed', this.faultRevealed && this.engine.activeFault?.targetId === node.id);

      // Realistic contactor coil clack sound on energize/de-energize edge
      if (node.type === 'km_coil' || node.type === 'relay') {
        const prev = this._prevKmEnergized.get(node.id);
        if (prev !== undefined && prev !== Boolean(node.energized)) {
          soundEngine.playContactorClack(Boolean(node.energized));
        }
        this._prevKmEnergized.set(node.id, Boolean(node.energized));
      }

      el.querySelectorAll('.term-btn').forEach((btn) => {
        const net = this.engine.pinNetKind.get(btn.dataset.pinKey);
        btn.classList.remove('live-L', 'live-L1', 'live-L2', 'live-L3', 'live-N', 'live-DC');
        if (net) btn.classList.add(`live-${net}`);
      });

      if (node.type === 'mcb_3p' || node.type === 'mcb_1p' || node.type === 'rccb') {
        const flag = el.querySelector('[data-role="mcb-flag"]');
        const lever = el.querySelector('[data-role="mcb-toggle"]');
        if (flag) {
          flag.textContent = node.closed ? 'I-ON' : (node.type === 'rccb' ? 'TRIP' : 'O-OFF');
          flag.classList.toggle('on', node.closed);
          flag.classList.toggle('off', !node.closed);
        }
        if (lever) {
          lever.classList.toggle('on', node.closed);
          lever.classList.toggle('off', !node.closed);
        }
      }

      if (node.type === 'km_coil' || node.type === 'km_power' || node.type === 'relay') {
        const arm = el.querySelector('[data-role="km-armature"]');
        const led = el.querySelector('[data-role="km-led"]');
        if (led) led.classList.toggle('on', node.energized);
        if (arm) {
          arm.classList.toggle('pulled', node.energized);
          if (node.fault === 'burned' && this.faultRevealed) {
            arm.textContent = 'FAULT';
            arm.style.background = '#dc2626';
            arm.style.color = '#fff';
          } else {
            arm.style.background = '';
            arm.style.color = '';
            arm.textContent = node.energized ? (node.type === 'km_power' ? 'CLOSED' : 'ON') : (node.type === 'km_power' ? 'OPEN' : 'OFF');
          }
        }
      }

      if (node.type === 'timer_coil') {
        const delay = Number(node.params.delaySec) || 3.5;
        const rem = Math.max(0, delay - (node.elapsedSec || 0));
        const pct = Math.min(100, ((node.elapsedSec || 0) / delay) * 100);
        const remEl = el.querySelector('[data-role="timer-rem"]');
        const fillEl = el.querySelector('[data-role="timer-fill"]');
        if (remEl) remEl.textContent = node.timerDone ? 'DONE' : `${rem.toFixed(1)}s`;
        if (fillEl) fillEl.style.width = `${pct}%`;
      }

      if (node.type === 'timer_nc' || node.type === 'timer_no') {
        const st = el.querySelector('[data-role="timer-contact"]');
        if (st) {
          const closed = node.type === 'timer_nc' ? !node.timerDone : Boolean(node.timerDone);
          st.classList.toggle('pulled', closed);
          st.textContent = closed ? 'CLOSED' : 'OPEN';
        }
      }

      if (node.type === 'aux_no' || node.type === 'aux_nc') {
        const st = el.querySelector('[data-role="aux-state"]');
        if (st) {
          const closed = node.type === 'aux_no' ? node.energized : !node.energized;
          st.classList.toggle('pulled', closed);
          st.textContent = closed ? 'CLOSED' : 'OPEN';
        }
      }

      if (node.type === 'ol_power' || node.type === 'ol_contact') {
        const led = el.querySelector('[data-role="ol-led"]');
        if (led) led.classList.toggle('tripped', node.tripped);
      }

      // v5–v8 Industrial Devices Live Updates
      if (node.type === 'estop') {
        const eb = el.querySelector('[data-role="estop-toggle"]');
        if (eb) {
          eb.classList.toggle('latched', Boolean(node.pressed));
          eb.innerHTML = `<span>${node.pressed ? 'LOCKED' : 'E-STOP'}</span>`;
        }
      } else if (node.type === 'lamp') {
        const lp = el.querySelector('[data-role="pilot-lamp"]');
        const tel = el.querySelector('[data-role="elec-tel"]');
        if (lp) lp.classList.toggle('lit', Boolean(node.energized));
        if (tel) tel.textContent = `${node.energized ? 'ON' : 'OFF'} · ${node.branchVoltageV.toFixed(0)}V`;
      } else if (node.type === 'selector') {
        const curMode = node.params.mode || 'MAN';
        el.querySelectorAll('[data-sel-mode]').forEach((b) => {
          b.classList.toggle('active', b.dataset.selMode === curMode);
        });
      } else if (node.type === 'sensor_prox') {
        const pb = el.querySelector('[data-role="prox-toggle"]');
        if (pb) {
          pb.classList.toggle('active', Boolean(node.triggered));
          pb.innerHTML = `<span>${node.triggered ? '● جسم معدني (ON)' : '○ بدون هدف (OFF)'}</span>`;
        }
      } else if (node.type === 'float_sw') {
        const lvl = Number(node.params.waterLevel ?? 35);
        const wat = el.querySelector('[data-role="tank-water"]');
        const txt = el.querySelector('[data-role="tank-txt"]');
        if (wat) wat.style.height = `${lvl}%`;
        if (txt) txt.textContent = `${lvl}%`;
      } else if (node.type === 'vfd') {
        const hz = Number(node.params.freqHz) || 50;
        const isRev = node.params.dir === 'REV';
        const outV = node.energized ? Math.round(380 * Math.max(0.25, hz / 50)) : 0;
        const hzEl = el.querySelector('[data-role="vfd-hz"]');
        const vEl = el.querySelector('[data-role="vfd-v"]');
        const stEl = el.querySelector('[data-role="vfd-st"]');
        const runBtn = el.querySelector('[data-role="vfd-run"]');
        const dirBtn = el.querySelector('[data-role="vfd-dir"]');
        if (hzEl) hzEl.textContent = `${hz.toFixed(1)} Hz`;
        if (vEl) vEl.textContent = `${outV}V`;
        if (stEl) {
          stEl.textContent = node.energized ? (isRev ? 'REV' : 'RUN') : 'STOP';
          stEl.style.color = node.energized ? '#34d399' : '#94a3b8';
        }
        if (runBtn) {
          runBtn.textContent = node.params.runEnabled ? '▶ ON' : '⏹ OFF';
          runBtn.classList.toggle('reset', Boolean(node.params.runEnabled));
          runBtn.classList.toggle('trip', !node.params.runEnabled);
        }
        if (dirBtn) dirBtn.textContent = isRev ? '↺ REV' : '↻ FWD';
      } else if (node.type === 'generator_3p') {
        const running = Boolean(node.params.running) && node.fault !== 'burned';
        const rotor = el.querySelector('[data-role="gen-rotor"]');
        const vEl = el.querySelector('[data-role="gen-v"]');
        const rpmEl = el.querySelector('[data-role="gen-rpm"]');
        const btn = el.querySelector('[data-role="gen-toggle"]');
        if (rotor) rotor.classList.toggle('spinning', running);
        if (vEl) {
          vEl.textContent = running ? `${node.params.voltageLL || 380}V · ${Number(node.params.freqHz || 50).toFixed(0)}Hz` : '0V · 0Hz';
          vEl.style.color = running ? '#34d399' : '#94a3b8';
        }
        if (rpmEl) rpmEl.textContent = running ? '1500 RPM · AVR OK' : '0 RPM · STANDBY';
        if (btn) {
          btn.textContent = running ? '● تشغيل المولد (ON) — اضغط للإيقاف' : '○ المولد متوقف (OFF) — اضغط للتشغيل';
          btn.classList.toggle('reset', running);
          btn.classList.toggle('trip', !running);
        }
      } else if (node.type === 'ats_switch') {
        const src = node.activeSource || 'NONE';
        const mode = node.params.mode || 'AUTO';
        const sEl = el.querySelector('[data-role="ats-src"]');
        if (sEl) sEl.textContent = src === 'MAINS' ? '⚡ الشبكة MAINS' : src === 'GEN' ? '⚙ المولد GEN' : '○ لا يوجد مصدر';
        el.querySelectorAll('[data-ats-mode]').forEach((b) => b.classList.toggle('active', b.dataset.atsMode === mode));
      } else if (node.type === 'transformer') {
        const trEl = el.querySelector('[data-role="tr-out"]');
        if (trEl) trEl.textContent = `SEC: ${(node.branchVoltageV || 0).toFixed(0)}V`;
      } else if (node.type === 'phase_relay') {
        const led = el.querySelector('[data-role="psr-led"]');
        const st = el.querySelector('[data-role="psr-st"]');
        if (led) led.classList.toggle('on', Boolean(node.energized));
        if (st) {
          st.classList.toggle('pulled', Boolean(node.energized));
          st.textContent = node.energized ? '3Ø OK' : 'FAULT';
        }
      } else if (node.type === 'soft_starter') {
        const pct = Math.round(node.rampPct || 0);
        const pctEl = el.querySelector('[data-role="ss-pct"]');
        const stEl = el.querySelector('[data-role="ss-st"]');
        const barEl = el.querySelector('[data-role="ss-bar"]');
        const runBtn = el.querySelector('[data-role="ss-run"]');
        if (pctEl) pctEl.textContent = `${pct}% V`;
        if (barEl) barEl.style.width = `${pct}%`;
        if (stEl) {
          stEl.textContent = !node.energized ? 'STOP' : (pct >= 100 ? 'BYPASS' : 'RAMP');
          stEl.style.color = node.energized ? '#34d399' : '#94a3b8';
        }
        if (runBtn) {
          runBtn.textContent = node.params.runEnabled ? '▶ SOFT START ON' : '⏹ SOFT START OFF';
          runBtn.classList.toggle('reset', Boolean(node.params.runEnabled));
          runBtn.classList.toggle('trip', !node.params.runEnabled);
        }
      } else if (node.type === 'limit_sw') {
        const lb = el.querySelector('[data-role="limit-toggle"]');
        if (lb) {
          lb.classList.toggle('active', Boolean(node.triggered));
          lb.innerHTML = `<span>${node.triggered ? '● ذراع مضغوط (NO)' : '○ في الراحة (NC)'}</span>`;
        }
      } else if (node.type === 'buzzer') {
        const bz = el.querySelector('[data-role="buzzer-beacon"]');
        const tel = el.querySelector('[data-role="elec-tel"]');
        if (bz) bz.classList.toggle('ringing', Boolean(node.energized));
        if (tel) tel.textContent = node.energized ? 'ALARM ON!' : 'SILENT';
      } else if (node.type === 'voltmeter') {
        const ve = el.querySelector('[data-role="volt-val"]');
        if (ve) ve.textContent = `${(node.branchVoltageV || 0).toFixed(1)} V`;
      } else if (node.type === 'plc_mini') {
        const prog = node.params.program || 'LATCH';
        el.querySelector('[data-role="plc-pwr"]')?.classList.toggle('on', Boolean(node.energized));
        el.querySelector('[data-role="plc-i1"]')?.classList.toggle('in', Boolean(node.plcI1));
        el.querySelector('[data-role="plc-i2"]')?.classList.toggle('in', Boolean(node.plcI2));
        el.querySelector('[data-role="plc-q1"]')?.classList.toggle('out', Boolean(node.plcQ1));
        el.querySelector('[data-role="plc-q2"]')?.classList.toggle('out', Boolean(node.plcQ2));
        el.querySelectorAll('[data-plc-prog]').forEach((b) => b.classList.toggle('active', b.dataset.plcProg === prog));
      } else if (node.type === 'ammeter') {
        const cur = node.branchCurrentA || 0;
        const maxA = Number(node.params.maxScaleA) || 30;
        const deg = -60 + Math.min(1, cur / maxA) * 120;
        const needle = el.querySelector('[data-role="ammeter-needle"]');
        const valEl = el.querySelector('[data-role="ammeter-val"]');
        if (needle) needle.setAttribute('transform', `rotate(${deg.toFixed(1)} 50 46)`);
        if (valEl) valEl.textContent = `${cur.toFixed(2)} A`;
      }

      // Live electronic telemetry readouts
      if (node.type === 'resistor') {
        const tel = el.querySelector('[data-role="elec-tel"]');
        if (tel) tel.textContent = `${node.branchVoltageV.toFixed(1)}V · ${(node.branchCurrentA * 1000).toFixed(1)}mA`;
      } else if (node.type === 'capacitor') {
        const tel = el.querySelector('[data-role="elec-tel"]');
        if (tel) tel.textContent = `Vc: ${node.capVoltage.toFixed(1)}V`;
      } else if (node.type === 'diode') {
        const tel = el.querySelector('[data-role="elec-tel"]');
        if (tel) tel.textContent = `${(node.branchCurrentA * 1000).toFixed(1)} mA`;
      } else if (node.type === 'led') {
        const bulb = el.querySelector('[data-role="led-bulb"]');
        const tel = el.querySelector('[data-role="elec-tel"]');
        if (bulb) {
          bulb.classList.toggle('lit', node.ledBrightness > 0.08);
          bulb.classList.toggle('burned', Boolean(node.ledBurned));
          bulb.style.opacity = node.ledBurned ? '0.35' : String(0.35 + node.ledBrightness * 0.65);
        }
        if (tel) tel.textContent = node.ledBurned ? 'محروق! تيار زائد' : `${(node.branchCurrentA * 1000).toFixed(1)} mA`;
      } else if (node.type === 'ic') {
        const tel = el.querySelector('[data-role="elec-tel"]');
        if (tel) tel.textContent = `OUT: ${node.branchVoltageV.toFixed(2)}V`;
      } else if (node.type === 'potentiometer') {
        const tel = el.querySelector('[data-role="elec-tel"]');
        if (tel) tel.textContent = `Vw: ${node.branchVoltageV.toFixed(2)}V`;
      } else if (node.type === 'fuse') {
        const tube = el.querySelector('[data-role="fuse-tube"]');
        const tel = el.querySelector('[data-role="elec-tel"]');
        const isBlown = node.blown || node.fault === 'blown';
        if (tube) tube.classList.toggle('blown', isBlown && (node.blown || this.faultRevealed));
        if (tel) tel.textContent = `${node.params.ratedCurrent || 2}A · ${node.branchCurrentA.toFixed(2)}A`;
      }

      if (node.type === 'motor') {
        const rotor = el.querySelector('[data-role="motor-rotor"]');
        const readout = el.querySelector('[data-role="motor-readout"]');
        const vi = el.querySelector('[data-role="motor-vi"]');
        const isCCW = node.motorDir === 'CCW';
        const dirBadge = isCCW ? '↺ عكسي CCW' : '↻ أمامي CW';
        if (rotor) {
          rotor.classList.remove('spinning', 'spinning-slow', 'spinning-ccw', 'stalled');
          if (node.motorState === 'RUNNING_DELTA') {
            rotor.classList.add(isCCW ? 'spinning-ccw' : 'spinning');
          } else if (node.motorState === 'RUNNING_STAR') {
            rotor.classList.add(isCCW ? 'spinning-ccw' : 'spinning-slow');
          } else if (node.motorState === 'PHASE_LOSS') {
            rotor.classList.add('stalled');
          }
        }
        if (readout) {
          readout.classList.remove('on', 'warn');
          if (node.motorState === 'RUNNING_DELTA') {
            readout.textContent = `${node.motorRpm} RPM · ${dirBadge}`;
            readout.classList.add('on');
          } else if (node.motorState === 'RUNNING_STAR') {
            readout.textContent = `${node.motorRpm} RPM · ستار ★ ${isCCW ? '↺' : '↻'}`;
            readout.classList.add('on');
          } else if (node.motorState === 'PHASE_LOSS') {
            readout.textContent = 'تحذير: فقدان فازة!';
            readout.classList.add('warn');
          } else {
            readout.textContent = '0 RPM · متوقف';
          }
        }
        if (vi) {
          vi.textContent = `${node.motorWindingV.toFixed(0)}V/ملف · ${node.motorCurrentA.toFixed(1)}A`;
        }
      }
    }

    const runningMotor = this.engine.nodes.find((n) => n.motorState === 'RUNNING_DELTA' || n.motorState === 'RUNNING_STAR');
    const phaseLossMotor = this.engine.nodes.find((n) => n.motorState === 'PHASE_LOSS');
    const trippedOl = this.engine.nodes.find((n) => (n.type === 'ol_contact' || n.type === 'ol_power') && n.tripped);

    this.statusPillEl.classList.remove('running', 'fault');
    if (this.engine.activeFault) {
      this.statusPillEl.classList.add('fault');
      this.statusPillEl.textContent = 'عطل نشط — قِس بالأفوميتر';
    } else if (phaseLossMotor) {
      this.statusPillEl.classList.add('fault');
      this.statusPillEl.textContent = 'تحذير: فقدان فازة!';
    } else if (trippedOl) {
      this.statusPillEl.classList.add('fault');
      this.statusPillEl.textContent = `الأوفرلود ${trippedOl.tag || trippedOl.label} فاصل`;
    } else if (runningMotor) {
      this.statusPillEl.classList.add('running');
      const dirTxt = runningMotor.motorDir === 'CCW' ? 'عكسي ↺' : 'أمامي ↻';
      this.statusPillEl.textContent =
        runningMotor.motorState === 'RUNNING_DELTA'
          ? `الموتور يعمل ${dirTxt} (${runningMotor.motorRpm} RPM)`
          : `الموتور يعمل ${dirTxt} (ستار ★ · ${runningMotor.motorRpm} RPM)`;
    } else {
      this.statusPillEl.textContent = 'الحالة: جاهز';
    }

    this._renderWires();
    this.ladderEngine.render();
    if (this.toolMode === 'dmm') {
      this._updateMultimeterDisplay(false);
    }
    if (this.onSimUpdate) {
      this.onSimUpdate();
    }
    this.onWiringAnalysis(analysis);
  }

  /* ==================== Item 5: Hintless Parametric Fault Lab ==================== */

  triggerParametricFault() {
    if (this.engine.nodes.length < 3) {
      this.loadCircuitById('dol');
    }

    const fault = this.engine.injectParametricFault();
    if (!fault) {
      this.onToast('أضف عناصر للدائرة أولًا لحقن عطل.');
      return;
    }

    this.faultRevealed = false;
    this.faultFeedbackEl.className = 'fault-feedback';
    this.faultFeedbackEl.textContent = '';
    this.faultStatusEl.textContent =
      'تم تغيير بارامترات إحدى القطع (أو الأسلاك) عشوائيًا. استخدم الأفوميتر (V / Ω + بازر) للقياس، ثم اضغط «تحديد القطعة العاطلة» واخترها مباشرة من اللوحة.';
    this.faultPanelEl.classList.add('visible');

    // Automatically open the 2-probe Multimeter for authentic troubleshooting!
    this.setToolMode('dmm');
    this.refreshSimulationView();
  }

  _evaluateFaultPick(targetType, targetId, displayLabel) {
    const f = this.engine.activeFault;
    if (!f) return;

    if (f.targetType === targetType && f.targetId === targetId) {
      this.faultRevealed = true;
      this.faultFeedbackEl.className = 'fault-feedback show ok';
      this.faultFeedbackEl.innerHTML = `<strong>تشخيص صحيح!</strong> ${f.summaryAr}`;
      this.setToolMode('dmm');
      this.refreshSimulationView();
    } else {
      this.faultFeedbackEl.className = 'fault-feedback show bad';
      this.faultFeedbackEl.textContent = `«${displayLabel}» سليمة — ارجع لوضع الأفوميتر وقِس الجهود والمقاومات لتحديد العطل الحقيقي.`;
    }
  }

  _hideFaultPanel() {
    this.faultPanelEl.classList.remove('visible');
    this.faultRevealed = false;
    if (this.toolMode === 'fault_pick') this.setToolMode('wire');
  }

  repairFault() {
    this.engine.clearFaults();
    this._hideFaultPanel();
    this.refreshSimulationView();
    this.onToast('تم إصلاح واستبدال القطعة العاطلة.');
  }
}
