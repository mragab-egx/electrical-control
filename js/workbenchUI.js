import { NODE_CATALOG } from './circuitEngine.js';
import { getElectricalSymbolSvg } from './symbols.js';
import { LadderEngine } from './ladderEngine.js';
import { routeOrthogonalWire, pointsToRoundedSvgPath, getPolylineMidpoint } from './wireRouter.js';

const PALETTE_GROUPS = [
  {
    title: 'دائرة القوى (Power)',
    items: [
      { type: 'power_3p', labelAr: 'مصدر 3 فاز', sub: 'L1 · L2 · L3', icon: 'power' },
      { type: 'km_power', labelAr: 'قوى كونتاكتور', sub: 'KM · L1-T1..L3-T3', icon: 'contactor' },
      { type: 'ol_power', labelAr: 'أوفرلود قوى', sub: 'OL · 1-2 · 3-4 · 5-6', icon: 'overload' },
      { type: 'motor', labelAr: 'موتور 3 فاز', sub: 'M · U1 · V1 · W1', icon: 'motor' }
    ]
  },
  {
    title: 'دائرة التحكم (Control)',
    items: [
      { type: 'rail_l', labelAr: 'خط تحكم L', sub: '220V AC Live', icon: 'power' },
      { type: 'rail_n', labelAr: 'نيوترال N', sub: '0V Return', icon: 'power' },
      { type: 'ol_contact', labelAr: 'أوفرلود 95/96', sub: 'NC Trip Contact', icon: 'overload' },
      { type: 'pb_stop', labelAr: 'بوش إيقاف', sub: 'Stop NC (1/2)', icon: 'pb_stop' },
      { type: 'pb_start', labelAr: 'بوش تشغيل', sub: 'Start NO (3/4)', icon: 'pb_start' },
      { type: 'aux_no', labelAr: 'نقطة سيلف هولد', sub: 'KM NO (13/14)', icon: 'contactor' },
      { type: 'aux_nc', labelAr: 'نقطة إنترلك', sub: 'KM NC (21/22)', icon: 'contactor' },
      { type: 'km_coil', labelAr: 'ملف كونتاكتور', sub: 'KM Coil (A1/A2)', icon: 'contactor' }
    ]
  }
];

const WIRE_COLORS = {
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

    this.paletteListEl = document.getElementById('wb-palette-list');
    this.stageWrapEl = document.getElementById('wb-stage-wrap');
    this.canvasEl = document.getElementById('wb-canvas');
    this.wiresSvgEl = document.getElementById('wb-wires-svg');
    this.nodesLayerEl = document.getElementById('wb-nodes-layer');
    this.statusPillEl = document.getElementById('wb-sim-status');
    this.zoomLabelEl = document.getElementById('wb-zoom-label');

    this.toolWireBtn = document.getElementById('tool-wire');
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

    this.toolMode = 'wire';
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
    this.toolWireBtn.addEventListener('click', () => this.setToolMode('wire'));
    this.toolProbeBtn.addEventListener('click', () => this.setToolMode('probe'));

    document.getElementById('btn-load-dol').addEventListener('click', () => this.loadCircuitById('dol'));
    document.getElementById('btn-load-sd').addEventListener('click', () => this.loadCircuitById('star-delta'));
    document.getElementById('btn-clear-board').addEventListener('click', () => {
      this.engine.clear();
      this.selectedPin = null;
      this._hideFaultPanel();
      this.ladderEngine.setPresetLadder(null);
      this.renderAll();
      this.onToast('تم مسح اللوحة — أضف العناصر وابدأ التوصيل.');
    });

    document.getElementById('btn-zoom-in')?.addEventListener('click', () => this.setZoom(this.zoom + 0.12));
    document.getElementById('btn-zoom-out')?.addEventListener('click', () => this.setZoom(this.zoom - 0.12));
    document.getElementById('btn-zoom-fit')?.addEventListener('click', () => this.fitToViewport());

    document.getElementById('btn-inject-fault').addEventListener('click', () => this.triggerRandomFault());
    document.getElementById('btn-new-fault').addEventListener('click', () => this.triggerRandomFault());
    document.getElementById('btn-repair-fault').addEventListener('click', () => this.repairFault());
    document.getElementById('btn-close-fault').addEventListener('click', () => this.repairFault());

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
      }
    });
  }

  setZoom(nextZoom) {
    this.zoom = Math.max(0.42, Math.min(1.35, Math.round(nextZoom * 100) / 100));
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
    let maxY = 1040;
    for (const n of this.engine.nodes) {
      const spec = NODE_CATALOG[n.type];
      maxX = Math.max(maxX, n.x + (spec ? spec.width : 160) + 40);
      maxY = Math.max(maxY, n.y + 165);
    }
    const availW = Math.max(300, this.stageWrapEl.clientWidth - 16);
    const availH = Math.max(300, this.stageWrapEl.clientHeight - 16);
    const scale = Math.min(1, availW / maxX, availH / maxY);
    this.setZoom(Math.max(0.44, scale));
    this.stageWrapEl.scrollLeft = 0;
    this.stageWrapEl.scrollTop = 0;
  }

  setToolMode(mode) {
    this.toolMode = mode;
    this.selectedPin = null;
    this.toolWireBtn.classList.toggle('is-active', mode === 'wire');
    this.toolProbeBtn.classList.toggle('is-active', mode === 'probe');
    if (mode !== 'probe') {
      this.probeToastEl.classList.remove('visible');
    } else {
      this.onToast('وضع فاحص الجهد نشط — اضغط على أي طرف لقياس الجهد.');
    }
    this._syncPinHighlight();
  }

  _renderPalette() {
    this.paletteListEl.innerHTML = PALETTE_GROUPS.map((grp) => `
      <div class="palette-group-title">${grp.title}</div>
      ${grp.items.map((item) => `
        <div class="palette-item" draggable="true" data-type="${item.type}" role="button" tabindex="0">
          <div class="palette-icon">${getElectricalSymbolSvg(item.icon)}</div>
          <div class="palette-meta">
            <strong>${item.labelAr}</strong>
            <small>${item.sub}</small>
          </div>
        </div>
      `).join('')}
    `).join('');

    this.paletteListEl.querySelectorAll('.palette-item').forEach((el) => {
      const type = el.dataset.type;
      el.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', type);
      });
      el.addEventListener('click', () => {
        const spec = NODE_CATALOG[type];
        const baseX = spec && spec.zone === 'power' ? 60 : 420;
        const offset = (this.engine.nodes.length % 5) * 30;
        this.addComponentAt(type, baseX + offset, 80 + offset);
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

    for (const node of this.engine.nodes) {
      const spec = NODE_CATALOG[node.type];
      if (!spec) continue;

      const el = document.createElement('div');
      el.className = `sim-node sim-type-${node.type}`;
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
          ${this._moduleCenterHtml(node)}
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

  _moduleCenterHtml(node) {
    if (node.type === 'power_3p') {
      return `<div class="mod-caption power">380V AC · 3-Phase</div>`;
    }
    if (node.type === 'rail_l') {
      return `<div class="mod-caption live">220V Live (L)</div>`;
    }
    if (node.type === 'rail_n') {
      return `<div class="mod-caption neutral">0V Neutral (N)</div>`;
    }
    if (node.type === 'pb_start') {
      return `
        <button type="button" class="pb-actuator start" data-role="pb">
          <span>${node.label}</span>
          <small>NO 3-4</small>
        </button>
      `;
    }
    if (node.type === 'pb_stop') {
      return `
        <button type="button" class="pb-actuator stop" data-role="pb">
          <span>${node.label}</span>
          <small>NC 1-2</small>
        </button>
      `;
    }
    if (node.type === 'km_power') {
      return `
        <div class="iec-contact-box" data-role="km-pwr-state">
          <span class="iec-poles">⏊ ⏊ ⏊</span>
          <span class="armature-indicator" data-role="km-armature">OPEN</span>
        </div>
      `;
    }
    if (node.type === 'km_coil') {
      return `
        <div class="iec-coil-box" data-role="km-coil-box">
          <div class="coil-symbol">A1 ─ [ ${node.tag || node.label} ] ─ A2</div>
          <div class="armature-indicator" data-role="km-armature">OFF</div>
        </div>
      `;
    }
    if (node.type === 'aux_no') {
      return `
        <div class="iec-aux-box">
          <span class="mono" style="font-size:10px; color:#64748b;">NO 13-14</span>
          <span class="armature-indicator" data-role="aux-state">OPEN</span>
        </div>
      `;
    }
    if (node.type === 'aux_nc') {
      return `
        <div class="iec-aux-box">
          <span class="mono" style="font-size:10px; color:#64748b;">NC 21-22</span>
          <span class="armature-indicator pulled" data-role="aux-state">CLOSED</span>
        </div>
      `;
    }
    if (node.type === 'ol_power' || node.type === 'ol_contact') {
      return `
        <div class="ol-controls">
          <span class="ol-led" data-role="ol-led" title="حالة الأوفرلود"></span>
          <button type="button" class="ol-btn trip" data-role="ol-trip">TEST</button>
          <button type="button" class="ol-btn reset" data-role="ol-reset">RESET</button>
        </div>
      `;
    }
    if (node.type === 'motor') {
      return `
        <div class="motor-face">
          <div class="motor-rotor-wrap" data-role="motor-rotor">
            <svg viewBox="0 0 100 100" width="70" height="70" aria-hidden="true">
              <circle cx="50" cy="50" r="44" fill="#f1f5f9" stroke="#13293d" stroke-width="5"/>
              <circle cx="50" cy="50" r="35" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
              <g class="motor-rotor-blades" stroke="#13293d" stroke-width="4" stroke-linecap="round">
                <line x1="50" y1="18" x2="50" y2="82"/>
                <line x1="18" y1="50" x2="82" y2="50"/>
                <line x1="27" y1="27" x2="73" y2="73" stroke="#2c4f6e" stroke-width="3"/>
                <line x1="73" y1="27" x2="27" y2="73" stroke="#2c4f6e" stroke-width="3"/>
                <circle cx="50" cy="50" r="10" fill="#d97706" stroke="#13293d" stroke-width="2.5"/>
              </g>
            </svg>
          </div>
          <div class="motor-readout" data-role="motor-readout">0 RPM · متوقف</div>
        </div>
      `;
    }
    return '';
  }

  _attachDragBehavior(el, node) {
    const head = el.querySelector('.sim-node-head');
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origX = 0;
    let origY = 0;

    head.addEventListener('pointerdown', (e) => {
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
      const ny = Math.max(10, Math.min(1000, Math.round((origY + dy) / SNAP_GRID) * SNAP_GRID));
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
        this.onToast(`فصل الأوفرلود ${node.tag || node.label} (95/96 أصبحت مفتوحة)`);
      });
      el.querySelector('[data-role="ol-reset"]').addEventListener('click', () => {
        this.engine.setTagTripped(node.tag || 'OL1', false);
        this.refreshSimulationView();
        this.onToast(`تمت إعادة تعيين الأوفرلود ${node.tag || node.label} (Reset)`);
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

    // Count pin fanout to render solder junction dots where 2+ wires meet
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
      const strokeColor = state.live ? (WIRE_COLORS[state.net] || WIRE_COLORS.L) : WIRE_COLORS.idle;

      const pts = routeOrthogonalWire(a, b, obstacles, idx);
      const d = pointsToRoundedSvgPath(pts, 7);

      const showBroken = wire.faultOpen && this.faultRevealed;
      const dashAttr = showBroken ? 'stroke-dasharray="7 7"' : '';
      const finalColor = showBroken ? '#dc2626' : strokeColor;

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

    // Solder junction dots at shared branch terminals
    for (const [pinKey, count] of pinCount.entries()) {
      if (count < 2) continue;
      const p = this._getPinCenter(pinKey);
      if (!p) continue;
      const nets = this.engine.pinNets.get(pinKey) || new Set();
      const dotColor = nets.has('L') ? WIRE_COLORS.L : nets.has('N') ? WIRE_COLORS.N : '#334155';
      svgParts.push(`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.2" fill="${dotColor}" stroke="#ffffff" stroke-width="1.5"/>`);
    }

    this.wiresSvgEl.innerHTML = svgParts.join('');

    this.wiresSvgEl.querySelectorAll('.wire-hit').forEach((hit) => {
      hit.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.toolMode === 'probe') return;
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

      if (node.type === 'km_coil' || node.type === 'km_power') {
        const arm = el.querySelector('[data-role="km-armature"]');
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
      this.statusPillEl.textContent = 'الحالة: عطل نشط — شخّص الدائرة';
    } else if (phaseLossMotor) {
      this.statusPillEl.classList.add('fault');
      this.statusPillEl.textContent = 'تحذير: فقدان فازة على الموتور';
    } else if (trippedOl) {
      this.statusPillEl.classList.add('fault');
      this.statusPillEl.textContent = `الأوفرلود ${trippedOl.tag || trippedOl.label} فاصل (Trip)`;
    } else if (runningMotor) {
      this.statusPillEl.classList.add('running');
      this.statusPillEl.textContent =
        runningMotor.motorState === 'RUNNING_STAR'
          ? 'الموتور يعمل (توصيلة ستار ★)'
          : 'الموتور يعمل بكامل السرعة (ON)';
    } else {
      this.statusPillEl.textContent = 'الحالة: جاهز للتشغيل';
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
    this.onToast('تم حقن عطل في الدائرة! استخدم فاحص الجهد لتشخيصه.');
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
          this.faultFeedbackEl.textContent = 'تشخيص غير دقيق — جرّب الضغط على START واستخدم "فاحص جهد (220V)" لتتبع المسار.';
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
