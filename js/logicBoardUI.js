/**
 * Item 6: Dedicated Digital Logic Simulator & Editable Ladder Logic Studio
 * - Mode A: Interactive Logic Gate Canvas (INPUT, AND, OR, NOT, NAND, TON Timer, CTU Counter, LED, MOTOR)
 * - Mode B: Editable Ladder Logic Editor (add/delete rungs, add/remove NO/NC contacts, coils, timers, counters, live inputs)
 */

const GATE_SPECS = {
  input:   { nameAr: 'مدخل 0/1',   code: 'IN',    inPins: [],           outPins: ['Q'] },
  and:     { nameAr: 'بوابة AND',  code: 'AND',   inPins: ['A', 'B'],   outPins: ['Q'] },
  or:      { nameAr: 'بوابة OR',   code: 'OR',    inPins: ['A', 'B'],   outPins: ['Q'] },
  not:     { nameAr: 'بوابة NOT',  code: 'NOT',   inPins: ['A'],        outPins: ['Q'] },
  nand:    { nameAr: 'بوابة NAND', code: 'NAND',  inPins: ['A', 'B'],   outPins: ['Q'] },
  ton:     { nameAr: 'تايمر TON',  code: 'TON',   inPins: ['IN'],       outPins: ['Q'] },
  ctu:     { nameAr: 'كونتر CTU',  code: 'CTU',   inPins: ['CLK', 'RST'], outPins: ['Q'] },
  led_out: { nameAr: 'خرج LED',    code: 'LED',   inPins: ['IN'],       outPins: [] },
  mtr_out: { nameAr: 'خرج موتور',  code: 'MOTOR', inPins: ['IN'],       outPins: [] }
};

export class LogicBoardUI {
  constructor({ onToast }) {
    this.onToast = onToast;
    this.subTab = 'gates'; // 'gates' | 'ladder'

    // Gate canvas state
    this.nodes = [];
    this.wires = [];
    this.selectedPin = null;
    this.idCounter = 1;

    // Editable Ladder state
    this.plcInputs = { 'I0.0': false, 'I0.1': false, 'I0.2': false, 'I0.3': false };
    this.plcOutputs = { 'Q0.0': false, 'Q0.1': false, 'T0': false, 'C0': false };
    this.plcTimer = { elapsed: 0, preset: 2.5 };
    this.plcCounter = { count: 0, preset: 3, prevIn: false };
    this.rungs = [
      {
        id: 'r1',
        contacts: [
          { id: 'c1', type: 'NO', tag: 'I0.0' },
          { id: 'c2', type: 'NC', tag: 'I0.1' }
        ],
        latchTag: 'Q0.0',
        outType: 'COIL',
        outTag: 'Q0.0'
      },
      {
        id: 'r2',
        contacts: [{ id: 'c3', type: 'NO', tag: 'Q0.0' }],
        latchTag: '',
        outType: 'TON',
        outTag: 'T0'
      },
      {
        id: 'r3',
        contacts: [{ id: 'c4', type: 'NO', tag: 'T0' }],
        latchTag: '',
        outType: 'COIL',
        outTag: 'Q0.1'
      }
    ];

    this._bindControls();
    this.loadPreset('gate-timer-motor');
    this._renderEditableLadder();
    this._startClock();
  }

  _bindControls() {
    document.querySelectorAll('[data-logic-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.subTab = btn.dataset.logicTab;
        document.querySelectorAll('[data-logic-tab]').forEach((b) =>
          b.classList.toggle('active', b.dataset.logicTab === this.subTab)
        );
        document.querySelectorAll('.logic-pane').forEach((p) =>
          p.classList.toggle('active', p.id === `logic-pane-${this.subTab}`)
        );
        if (this.subTab === 'gates') requestAnimationFrame(() => this._renderWires());
      });
    });

    document.querySelectorAll('[data-add-gate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.addGate;
        const pos = this._findFreePos();
        this._addGateNode(type, pos.x, pos.y);
      });
    });

    document.getElementById('btn-logic-preset-1')?.addEventListener('click', () => this.loadPreset('gate-timer-motor'));
    document.getElementById('btn-logic-preset-2')?.addEventListener('click', () => this.loadPreset('counter-led'));
    document.getElementById('btn-logic-clear')?.addEventListener('click', () => {
      this.nodes = [];
      this.wires = [];
      this.selectedPin = null;
      this._renderGateCanvas();
    });

    document.getElementById('btn-add-ladder-rung')?.addEventListener('click', () => {
      this.rungs.push({
        id: `r_${Date.now().toString(36)}`,
        contacts: [{ id: `c_${Date.now().toString(36)}`, type: 'NO', tag: 'I0.2' }],
        latchTag: '',
        outType: 'COIL',
        outTag: 'Q0.1'
      });
      this._renderEditableLadder();
    });
  }

  _startClock() {
    setInterval(() => {
      this._stepGates(0.1);
      this._stepEditableLadder(0.1);
    }, 100);
  }

  _findFreePos() {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const x = 36 + c * 185;
        const y = 30 + r * 125;
        const busy = this.nodes.some((n) => Math.abs(n.x - x) < 130 && Math.abs(n.y - y) < 85);
        if (!busy) return { x, y };
      }
    }
    return { x: 40 + Math.round(Math.random() * 400), y: 40 + Math.round(Math.random() * 300) };
  }

  _addGateNode(type, x, y, customId = null, customLabel = null, opts = {}) {
    const spec = GATE_SPECS[type];
    if (!spec) return null;
    const count = this.nodes.filter((n) => n.type === type).length + 1;
    const node = {
      id: customId || `g_${type}_${this.idCounter++}`,
      type,
      label: customLabel || `${spec.code}${count}`,
      x,
      y,
      val: Boolean(opts.val),
      out: false,
      delaySec: opts.delaySec || 2.0,
      elapsed: 0,
      preset: opts.preset || 3,
      count: 0,
      prevClk: false
    };
    this.nodes.push(node);
    this._evaluateGates(0);
    this._renderGateCanvas();
    return node;
  }

  loadPreset(name) {
    this.nodes = [];
    this.wires = [];
    this.selectedPin = null;

    if (name === 'gate-timer-motor') {
      this._addGateNode('input', 30, 40, 'in1', 'IN 1', { val: true });
      this._addGateNode('input', 30, 175, 'in2', 'IN 2', { val: false });
      this._addGateNode('and', 235, 95, 'g_and', 'AND 1');
      this._addGateNode('not', 235, 250, 'g_not', 'NOT 1');
      this._addGateNode('ton', 450, 95, 'g_ton', 'TON 1', { delaySec: 2.0 });
      this._addGateNode('mtr_out', 675, 90, 'out_m', 'موتور M1');
      this._addGateNode('led_out', 450, 250, 'out_l', 'LED توقف');
      this.wires = [
        { id: 'lw1', from: 'in1:Q', to: 'g_and:A' },
        { id: 'lw2', from: 'in2:Q', to: 'g_and:B' },
        { id: 'lw3', from: 'g_and:Q', to: 'g_ton:IN' },
        { id: 'lw4', from: 'g_ton:Q', to: 'out_m:IN' },
        { id: 'lw5', from: 'g_and:Q', to: 'g_not:A' },
        { id: 'lw6', from: 'g_not:Q', to: 'out_l:IN' }
      ];
    } else if (name === 'counter-led') {
      this._addGateNode('input', 30, 45, 'clk_in', 'نبضة CLK', { val: false });
      this._addGateNode('input', 30, 190, 'rst_in', 'تصفير RST', { val: false });
      this._addGateNode('ctu', 260, 95, 'g_ctu', 'كونتر CTU', { preset: 3 });
      this._addGateNode('led_out', 510, 55, 'out_led', 'LED اكتمال');
      this._addGateNode('mtr_out', 510, 195, 'out_mtr', 'موتور تعبئة');
      this.wires = [
        { id: 'cw1', from: 'clk_in:Q', to: 'g_ctu:CLK' },
        { id: 'cw2', from: 'rst_in:Q', to: 'g_ctu:RST' },
        { id: 'cw3', from: 'g_ctu:Q', to: 'out_led:IN' },
        { id: 'cw4', from: 'g_ctu:Q', to: 'out_mtr:IN' }
      ];
    }

    this._evaluateGates(0);
    this._renderGateCanvas();
  }

  _getInputVal(nodeId, pin) {
    const key = `${nodeId}:${pin}`;
    for (const w of this.wires) {
      if (w.to === key) {
        const [srcId] = w.from.split(':');
        const src = this.nodes.find((n) => n.id === srcId);
        if (src && src.out) return true;
      }
    }
    return false;
  }

  _evaluateGates(dt) {
    for (let iter = 0; iter < 5; iter++) {
      for (const n of this.nodes) {
        if (n.type === 'input') {
          n.out = Boolean(n.val);
        } else if (n.type === 'and') {
          n.out = this._getInputVal(n.id, 'A') && this._getInputVal(n.id, 'B');
        } else if (n.type === 'or') {
          n.out = this._getInputVal(n.id, 'A') || this._getInputVal(n.id, 'B');
        } else if (n.type === 'not') {
          n.out = !this._getInputVal(n.id, 'A');
        } else if (n.type === 'nand') {
          n.out = !(this._getInputVal(n.id, 'A') && this._getInputVal(n.id, 'B'));
        } else if (n.type === 'ton') {
          const inp = this._getInputVal(n.id, 'IN');
          if (iter === 0) {
            if (inp) n.elapsed = Math.min(n.delaySec, n.elapsed + dt);
            else n.elapsed = 0;
          }
          n.out = inp && n.elapsed >= n.delaySec;
        } else if (n.type === 'ctu') {
          const clk = this._getInputVal(n.id, 'CLK');
          const rst = this._getInputVal(n.id, 'RST');
          if (iter === 0) {
            if (rst) n.count = 0;
            else if (clk && !n.prevClk) n.count += 1;
            n.prevClk = clk;
          }
          n.out = n.count >= n.preset;
        } else if (n.type === 'led_out' || n.type === 'mtr_out') {
          n.out = this._getInputVal(n.id, 'IN');
        }
      }
    }
  }

  _stepGates(dt) {
    if (this.nodes.length === 0) return;
    const prevStates = this.nodes.map((n) => `${n.out}:${n.elapsed.toFixed(1)}:${n.count}`).join('|');
    this._evaluateGates(dt);
    const nextStates = this.nodes.map((n) => `${n.out}:${n.elapsed.toFixed(1)}:${n.count}`).join('|');
    if (prevStates !== nextStates) {
      this._updateGateStatesDOM();
    }
  }

  _renderGateCanvas() {
    const layer = document.getElementById('logic-nodes-layer');
    if (!layer) return;
    layer.innerHTML = '';

    for (const n of this.nodes) {
      const spec = GATE_SPECS[n.type];
      const el = document.createElement('div');
      el.className = `logic-node ${n.out ? 'is-high' : ''}`;
      el.dataset.gateId = n.id;
      el.style.left = `${n.x}px`;
      el.style.top = `${n.y}px`;

      let centerHtml = '';
      if (n.type === 'input') {
        centerHtml = `<button type="button" class="logic-toggle-btn ${n.val ? 'on' : ''}" data-act="toggle">${n.val ? '1 (ON)' : '0 (OFF)'}</button>`;
      } else if (n.type === 'ton') {
        centerHtml = `
          <div class="logic-param-row">
            <span class="mono" data-role="ton-txt">${n.elapsed.toFixed(1)}/${n.delaySec}s</span>
            <input type="number" class="logic-mini-in" data-act="delay" value="${n.delaySec}" min="0.5" max="20" step="0.5" title="زمن التأخير بالثانية">
          </div>
        `;
      } else if (n.type === 'ctu') {
        centerHtml = `
          <div class="logic-param-row">
            <span class="mono" data-role="ctu-txt">${n.count} / ${n.preset}</span>
            <input type="number" class="logic-mini-in" data-act="preset" value="${n.preset}" min="1" max="20" step="1" title="العدد المطلوب">
          </div>
        `;
      } else if (n.type === 'led_out') {
        centerHtml = `<div class="logic-led-out ${n.out ? 'on' : ''}" data-role="out-vis"></div>`;
      } else if (n.type === 'mtr_out') {
        centerHtml = `<div class="logic-mtr-out ${n.out ? 'on' : ''}" data-role="out-vis">${n.out ? '⚙ 1450 RPM' : '⏹ 0 RPM'}</div>`;
      } else {
        centerHtml = `<div class="logic-gate-sym mono">${spec.code}</div>`;
      }

      const inHtml = spec.inPins.map((p) =>
        `<button type="button" class="logic-pin in" data-lpin="${n.id}:${p}" data-dir="in">${p}</button>`
      ).join('');
      const outHtml = spec.outPins.map((p) =>
        `<button type="button" class="logic-pin out" data-lpin="${n.id}:${p}" data-dir="out">${p}</button>`
      ).join('');

      el.innerHTML = `
        <div class="logic-node-head">
          <span>${n.label}</span>
          <button type="button" class="sim-node-del" data-act="del">×</button>
        </div>
        <div class="logic-node-body">
          <div class="logic-pin-col">${inHtml}</div>
          <div class="logic-node-center">${centerHtml}</div>
          <div class="logic-pin-col">${outHtml}</div>
        </div>
      `;

      // Delete
      el.querySelector('[data-act="del"]').addEventListener('click', (e) => {
        e.stopPropagation();
        this.nodes = this.nodes.filter((x) => x.id !== n.id);
        this.wires = this.wires.filter((w) => !w.from.startsWith(`${n.id}:`) && !w.to.startsWith(`${n.id}:`));
        this._evaluateGates(0);
        this._renderGateCanvas();
      });

      // Toggle Input
      el.querySelector('[data-act="toggle"]')?.addEventListener('click', (e) => {
        e.stopPropagation();
        n.val = !n.val;
        this._evaluateGates(0);
        this._updateGateStatesDOM();
      });

      // Edit Timer / Counter params
      el.querySelector('[data-act="delay"]')?.addEventListener('change', (e) => {
        n.delaySec = Math.max(0.5, parseFloat(e.target.value) || 2);
        this._evaluateGates(0);
        this._updateGateStatesDOM();
      });
      el.querySelector('[data-act="preset"]')?.addEventListener('change', (e) => {
        n.preset = Math.max(1, parseInt(e.target.value, 10) || 3);
        this._evaluateGates(0);
        this._updateGateStatesDOM();
      });

      // Pin click wiring (Output -> Input)
      el.querySelectorAll('.logic-pin').forEach((pbtn) => {
        pbtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const key = pbtn.dataset.lpin;
          const dir = pbtn.dataset.dir;
          if (!this.selectedPin) {
            this.selectedPin = { key, dir };
            pbtn.classList.add('selected');
            return;
          }
          if (this.selectedPin.key === key) {
            this.selectedPin = null;
            this._renderGateCanvas();
            return;
          }
          const from = this.selectedPin.dir === 'out' ? this.selectedPin.key : key;
          const to = this.selectedPin.dir === 'in' ? this.selectedPin.key : key;
          if (this.selectedPin.dir !== dir) {
            // Replace existing wire to same input pin for clean logic
            this.wires = this.wires.filter((w) => w.to !== to);
            this.wires.push({ id: `lw_${Date.now().toString(36)}_${this.idCounter++}`, from, to });
          } else {
            this.onToast('وصّل طرف خرج (يمين) مع طرف دخل (يسار).');
          }
          this.selectedPin = null;
          this._evaluateGates(0);
          this._renderGateCanvas();
        });
      });

      // Drag gate block
      const head = el.querySelector('.logic-node-head');
      let drag = false, sx = 0, sy = 0, ox = 0, oy = 0;
      head.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        drag = true; sx = e.clientX; sy = e.clientY; ox = n.x; oy = n.y;
        head.setPointerCapture(e.pointerId);
      });
      head.addEventListener('pointermove', (e) => {
        if (!drag) return;
        n.x = Math.max(10, Math.min(760, Math.round((ox + e.clientX - sx) / 10) * 10));
        n.y = Math.max(10, Math.min(440, Math.round((oy + e.clientY - sy) / 10) * 10));
        el.style.left = `${n.x}px`;
        el.style.top = `${n.y}px`;
        this._renderWires();
      });
      head.addEventListener('pointerup', () => { drag = false; });

      layer.appendChild(el);
    }

    requestAnimationFrame(() => this._updateGateStatesDOM());
  }

  _updateGateStatesDOM() {
    const layer = document.getElementById('logic-nodes-layer');
    if (!layer) return;
    for (const n of this.nodes) {
      const el = layer.querySelector(`[data-gate-id="${CSS.escape(n.id)}"]`);
      if (!el) continue;
      el.classList.toggle('is-high', Boolean(n.out));
      const tgl = el.querySelector('[data-act="toggle"]');
      if (tgl) {
        tgl.classList.toggle('on', Boolean(n.val));
        tgl.textContent = n.val ? '1 (ON)' : '0 (OFF)';
      }
      const tonTxt = el.querySelector('[data-role="ton-txt"]');
      if (tonTxt) tonTxt.textContent = `${n.elapsed.toFixed(1)}/${n.delaySec}s`;
      const ctuTxt = el.querySelector('[data-role="ctu-txt"]');
      if (ctuTxt) ctuTxt.textContent = `${n.count} / ${n.preset}`;
      const vis = el.querySelector('[data-role="out-vis"]');
      if (vis) {
        vis.classList.toggle('on', Boolean(n.out));
        if (n.type === 'mtr_out') vis.textContent = n.out ? '⚙ 1450 RPM' : '⏹ 0 RPM';
      }
    }
    this._renderWires();
  }

  _renderWires() {
    const svg = document.getElementById('logic-wires-svg');
    const canvas = document.getElementById('logic-canvas');
    if (!svg || !canvas) return;
    const cRect = canvas.getBoundingClientRect();
    const parts = [];

    for (const w of this.wires) {
      const aEl = canvas.querySelector(`[data-lpin="${CSS.escape(w.from)}"]`);
      const bEl = canvas.querySelector(`[data-lpin="${CSS.escape(w.to)}"]`);
      if (!aEl || !bEl) continue;
      const ar = aEl.getBoundingClientRect();
      const br = bEl.getBoundingClientRect();
      const x1 = ar.left - cRect.left + ar.width / 2;
      const y1 = ar.top - cRect.top + ar.height / 2;
      const x2 = br.left - cRect.left + br.width / 2;
      const y2 = br.top - cRect.top + br.height / 2;
      const mx = (x1 + x2) / 2;
      const d = `M ${x1} ${y1} L ${mx} ${y1} L ${mx} ${y2} L ${x2} ${y2}`;

      const [srcId] = w.from.split(':');
      const src = this.nodes.find((n) => n.id === srcId);
      const isHigh = Boolean(src && src.out);
      const col = isHigh ? '#10b981' : '#475569';
      parts.push(`<path class="wire-base" d="${d}" stroke="${col}" />`);
      if (isHigh) parts.push(`<path class="wire-flow" d="${d}" />`);
      parts.push(`<path class="wire-hit" d="${d}" data-lwire="${w.id}" />`);
    }

    svg.innerHTML = parts.join('');
    svg.querySelectorAll('[data-lwire]').forEach((hit) => {
      hit.addEventListener('click', (e) => {
        e.stopPropagation();
        this.wires = this.wires.filter((x) => x.id !== hit.dataset.lwire);
        this._evaluateGates(0);
        this._updateGateStatesDOM();
      });
    });
  }

  /* ==================== Mode B: Editable Ladder Logic Editor ==================== */

  _getTagState(tag) {
    if (tag in this.plcInputs) return Boolean(this.plcInputs[tag]);
    return Boolean(this.plcOutputs[tag]);
  }

  _stepEditableLadder(dt) {
    const nextOut = { ...this.plcOutputs };
    const writtenCoils = new Set();

    for (const rung of this.rungs) {
      let branch = true;
      for (const c of rung.contacts) {
        const s = this._getTagState(c.tag);
        const pass = c.type === 'NO' ? s : !s;
        branch = branch && pass;
      }
      if (rung.latchTag) {
        branch = branch || this._getTagState(rung.latchTag);
      }

      if (rung.outType === 'COIL') {
        nextOut[rung.outTag] = branch;
        writtenCoils.add(rung.outTag);
      } else if (rung.outType === 'TON') {
        if (branch) this.plcTimer.elapsed = Math.min(this.plcTimer.preset, this.plcTimer.elapsed + dt);
        else this.plcTimer.elapsed = 0;
        nextOut[rung.outTag] = branch && this.plcTimer.elapsed >= this.plcTimer.preset;
        writtenCoils.add(rung.outTag);
      } else if (rung.outType === 'CTU') {
        if (branch && !this.plcCounter.prevIn) this.plcCounter.count += 1;
        this.plcCounter.prevIn = branch;
        nextOut[rung.outTag] = this.plcCounter.count >= this.plcCounter.preset;
        writtenCoils.add(rung.outTag);
      }
    }

    const changed = JSON.stringify(nextOut) !== JSON.stringify(this.plcOutputs) || this.plcTimer.elapsed > 0;
    this.plcOutputs = nextOut;
    if (changed && this.subTab === 'ladder') {
      this._renderEditableLadder();
    }
  }

  _renderEditableLadder() {
    const root = document.getElementById('editable-ladder-root');
    if (!root) return;

    const allTags = ['I0.0', 'I0.1', 'I0.2', 'I0.3', 'Q0.0', 'Q0.1', 'T0', 'C0'];

    root.innerHTML = `
      <div class="plc-io-bar">
        <div class="plc-io-group">
          <span class="plc-io-title">المداخل (Inputs — اضغط للتشغيل):</span>
          ${Object.keys(this.plcInputs).map((k) => `
            <button type="button" class="btn btn-sm ${this.plcInputs[k] ? 'btn-primary' : ''}" data-plc-in="${k}">
              <span class="mono">${k}</span>: ${this.plcInputs[k] ? '1' : '0'}
            </button>
          `).join('')}
          <button type="button" class="btn btn-sm btn-ghost" id="btn-reset-plc-ctu">تصفير C0 (${this.plcCounter.count}/${this.plcCounter.preset})</button>
        </div>

        <div class="plc-io-group">
          <span class="plc-io-title">المخارج الحية:</span>
          <span class="tag ${this.plcOutputs['Q0.0'] ? 'tag-ready' : 'tag-phase2'}">موتور Q0.0: ${this.plcOutputs['Q0.0'] ? 'يدور ⚙' : 'متوقف'}</span>
          <span class="tag ${this.plcOutputs['Q0.1'] ? 'tag-ready' : 'tag-phase2'}">LED Q0.1: ${this.plcOutputs['Q0.1'] ? 'مضيء 💡' : 'مطفأ'}</span>
          <span class="tag ${this.plcOutputs['T0'] ? 'tag-ready' : 'tag-phase2'}">تايمر T0: ${this.plcTimer.elapsed.toFixed(1)}/${this.plcTimer.preset}s</span>
        </div>
      </div>

      <div class="editable-rungs">
        ${this.rungs.map((rung, idx) => {
          const outOn = Boolean(this.plcOutputs[rung.outTag]);
          return `
            <div class="ladder-rung">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; direction:rtl;">
                <strong style="font-size:12.5px;">Rung ${idx}</strong>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-sm" data-rung-add="${rung.id}" data-ctype="NO">+ NO [ ]</button>
                  <button type="button" class="btn btn-sm" data-rung-add="${rung.id}" data-ctype="NC">+ NC [/]</button>
                  <select class="ladder-mini-sel" data-rung-out="${rung.id}">
                    <option value="COIL:Q0.0" ${rung.outTag === 'Q0.0' ? 'selected' : ''}>( Q0.0 موتور )</option>
                    <option value="COIL:Q0.1" ${rung.outTag === 'Q0.1' ? 'selected' : ''}>( Q0.1 LED )</option>
                    <option value="TON:T0" ${rung.outTag === 'T0' ? 'selected' : ''}>[ TON T0 2.5s ]</option>
                    <option value="CTU:C0" ${rung.outTag === 'C0' ? 'selected' : ''}>[ CTU C0 ×3 ]</option>
                  </select>
                  <button type="button" class="btn btn-sm btn-ghost" data-rung-del="${rung.id}" style="color:#dc2626;">حذف السطر</button>
                </div>
              </div>

              <div class="ladder-diagram">
                <div class="ladder-rail hot"></div>
                <div class="ladder-wire hot"></div>
                ${rung.contacts.map((c) => {
                  const s = this._getTagState(c.tag);
                  const cond = c.type === 'NO' ? s : !s;
                  return `
                    <div class="ladder-el ${cond ? 'conducting' : ''}" style="cursor:default;">
                      <div style="display:flex; align-items:center; gap:4px;">
                        <span>${c.type === 'NO' ? '[ ]' : '[/]'}</span>
                        <select class="ladder-tag-sel" data-ctag="${rung.id}:${c.id}">
                          ${allTags.map((t) => `<option value="${t}" ${t === c.tag ? 'selected' : ''}>${t}</option>`).join('')}
                        </select>
                        <button type="button" data-cdel="${rung.id}:${c.id}" style="border:none; background:none; color:#dc2626; cursor:pointer; font-weight:700;">×</button>
                      </div>
                    </div>
                    <div class="ladder-wire ${cond ? 'hot' : ''}"></div>
                  `;
                }).join('')}
                <div class="ladder-el coil ${outOn ? 'energized' : ''}">
                  <span>${rung.outType === 'COIL' ? `( ${rung.outTag} )` : `[ ${rung.outType} ${rung.outTag} ]`}</span>
                  <small>${outOn ? 'ON' : 'OFF'}</small>
                </div>
                <div class="ladder-wire ${outOn ? 'hot' : ''}"></div>
                <div class="ladder-rail"></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    root.querySelectorAll('[data-plc-in]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.plcIn;
        this.plcInputs[k] = !this.plcInputs[k];
        this._stepEditableLadder(0);
        this._renderEditableLadder();
      });
    });

    root.querySelector('#btn-reset-plc-ctu')?.addEventListener('click', () => {
      this.plcCounter.count = 0;
      this._stepEditableLadder(0);
      this._renderEditableLadder();
    });

    root.querySelectorAll('[data-rung-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rung = this.rungs.find((r) => r.id === btn.dataset.rungAdd);
        if (!rung) return;
        rung.contacts.push({ id: `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,5)}`, type: btn.dataset.ctype, tag: 'I0.0' });
        this._renderEditableLadder();
      });
    });

    root.querySelectorAll('[data-rung-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.rungs = this.rungs.filter((r) => r.id !== btn.dataset.rungDel);
        this._renderEditableLadder();
      });
    });

    root.querySelectorAll('[data-rung-out]').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const rung = this.rungs.find((r) => r.id === sel.dataset.rungOut);
        if (!rung) return;
        const [ot, tag] = e.target.value.split(':');
        rung.outType = ot;
        rung.outTag = tag;
        this._renderEditableLadder();
      });
    });

    root.querySelectorAll('[data-ctag]').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const [rid, cid] = sel.dataset.ctag.split(':');
        const rung = this.rungs.find((r) => r.id === rid);
        const c = rung?.contacts.find((x) => x.id === cid);
        if (c) c.tag = e.target.value;
        this._stepEditableLadder(0);
        this._renderEditableLadder();
      });
    });

    root.querySelectorAll('[data-cdel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [rid, cid] = btn.dataset.cdel.split(':');
        const rung = this.rungs.find((r) => r.id === rid);
        if (rung) rung.contacts = rung.contacts.filter((x) => x.id !== cid);
        this._renderEditableLadder();
      });
    });
  }
}
