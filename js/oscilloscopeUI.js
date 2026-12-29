/**
 * Live Multi-Channel Oscilloscope (v5.0.0)
 * Plots:
 *  - CH1: 3-Phase Sine Waves (L1, L2, L3 @ 120° phase shift, scaled by VFD Hz & voltage)
 *  - CH2: Motor Current I(t) rolling history (shows live Star->Delta & VFD load transitions)
 *  - CH3: Multimeter Probe V(t) across active red/black probes
 */
export class OscilloscopeUI {
  constructor(engine, getProbePins) {
    this.engine = engine;
    this.getProbePins = getProbePins || (() => ({ red: null, black: null }));

    this.drawerEl = document.getElementById('scope-drawer');
    this.canvasEl = document.getElementById('scope-canvas');
    this.hudEl = document.getElementById('scope-hud');
    this.pauseBtn = document.getElementById('btn-scope-pause');
    this.modeSelect = document.getElementById('scope-channel-mode');

    this.isOpen = false;
    this.paused = false;
    this.channelMode = 'all'; // 'all' | '3phase' | 'current' | 'probe'
    this.phase = 0;
    this.rafId = null;
    this.lastTime = 0;

    // Rolling history buffers (140 samples)
    this.currentHistory = new Array(140).fill(0);
    this.probeHistory = new Array(140).fill(0);
    this.sampleAccum = 0;

    this._bindEvents();
  }

  _bindEvents() {
    document.getElementById('btn-close-scope')?.addEventListener('click', () => this.close());
    this.pauseBtn?.addEventListener('click', () => {
      this.paused = !this.paused;
      this.pauseBtn.textContent = this.paused ? '▶ تشغيل' : '⏸ تجميد';
    });
    this.modeSelect?.addEventListener('change', (e) => {
      this.channelMode = e.target.value;
    });
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  open() {
    if (!this.drawerEl) return;
    this.isOpen = true;
    this.drawerEl.classList.add('open');
    this.lastTime = performance.now();
    this._loop(this.lastTime);
  }

  close() {
    if (!this.drawerEl) return;
    this.isOpen = false;
    this.drawerEl.classList.remove('open');
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _loop(now) {
    if (!this.isOpen) return;
    const dt = Math.min(0.05, Math.max(0.004, (now - this.lastTime) / 1000));
    this.lastTime = now;

    if (!this.paused) {
      this._sampleAndAdvance(dt);
    }
    this._draw();
    this.rafId = requestAnimationFrame((t) => this._loop(t));
  }

  _sampleAndAdvance(dt) {
    const motor = this.engine.nodes.find((n) => n.type === 'motor');
    const vfd = this.engine.nodes.find((n) => n.type === 'vfd' && n.energized);
    const freqHz = vfd ? Math.max(5, Math.min(50, Number(vfd.params.freqHz) || 50)) : 50;

    // Visual angular velocity proportional to frequency
    this.phase += dt * (freqHz / 50) * 6.5;

    this.sampleAccum += dt;
    if (this.sampleAccum >= 0.045) {
      this.sampleAccum = 0;
      const curA = motor ? (motor.motorCurrentA || 0) : 0;
      this.currentHistory.push(curA);
      if (this.currentHistory.length > 140) this.currentHistory.shift();

      const { red, black } = this.getProbePins();
      let probeV = 0;
      if (red && black) {
        const res = this.engine.measureWithMultimeter(red, black, 'V', false);
        probeV = Number.isFinite(res.valueNum) ? res.valueNum : 0;
      } else {
        const km = this.engine.nodes.find((n) => n.type === 'km_coil');
        probeV = km ? (km.branchVoltageV || 0) : 0;
      }
      this.probeHistory.push(probeV);
      if (this.probeHistory.length > 140) this.probeHistory.shift();
    }
  }

  _draw() {
    if (!this.canvasEl) return;
    const ctx = this.canvasEl.getContext('2d');
    const W = this.canvasEl.width;
    const H = this.canvasEl.height;

    // Phosphor dark background
    ctx.fillStyle = '#06101c';
    ctx.fillRect(0, 0, W, H);

    // Graticule grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 1;
    const cols = 10;
    const rows = 6;
    for (let c = 1; c < cols; c++) {
      const x = (W / cols) * c;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      const y = (H / rows) * r;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Center zero axis
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
    ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();

    const motor = this.engine.nodes.find((n) => n.type === 'motor');
    const vfd = this.engine.nodes.find((n) => n.type === 'vfd' && n.energized);
    const freqHz = vfd ? Math.max(5, Math.min(50, Number(vfd.params.freqHz) || 50)) : 50;
    const motorRunning = motor && (motor.motorState === 'RUNNING_DELTA' || motor.motorState === 'RUNNING_STAR');
    const motorV = motor ? (motor.motorWindingV || 0) : 0;
    const motorA = motor ? (motor.motorCurrentA || 0) : 0;
    const isCCW = motor && motor.motorDir === 'CCW';

    // CH1: 3-Phase Sine Waves (L1, L2, L3)
    if (this.channelMode === 'all' || this.channelMode === '3phase') {
      const amp = motorRunning ? Math.min(H * 0.36, (motorV / 380) * (H * 0.38)) : 6;
      const cycles = 2.4 * (freqHz / 50);
      const phases = isCCW
        ? [
            { color: '#f87171', shift: 0 },
            { color: '#facc15', shift: (2 * Math.PI) / 3 },
            { color: '#60a5fa', shift: (-2 * Math.PI) / 3 }
          ]
        : [
            { color: '#f87171', shift: 0 },
            { color: '#facc15', shift: (-2 * Math.PI) / 3 },
            { color: '#60a5fa', shift: (2 * Math.PI) / 3 }
          ];

      for (const ph of phases) {
        ctx.strokeStyle = ph.color;
        ctx.lineWidth = this.channelMode === '3phase' ? 2.4 : 1.7;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 3) {
          const theta = (x / W) * cycles * Math.PI * 2 - this.phase + ph.shift;
          const y = H / 2 - Math.sin(theta) * amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }

    // CH2: Motor Current I(t) curve (bottom-anchored positive envelope)
    if (this.channelMode === 'all' || this.channelMode === 'current') {
      const maxI = 20; // 20A full scale
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      const len = this.currentHistory.length;
      for (let i = 0; i < len; i++) {
        const x = (i / (len - 1)) * W;
        const val = Math.min(maxI, this.currentHistory[i]);
        const y = H - 14 - (val / maxI) * (H - 30);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // CH3: Probe / Control Voltage V(t)
    if (this.channelMode === 'all' || this.channelMode === 'probe') {
      const maxV = Math.max(24, ...this.probeHistory, 240);
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      const len = this.probeHistory.length;
      for (let i = 0; i < len; i++) {
        const x = (i / (len - 1)) * W;
        const val = Math.min(maxV, this.probeHistory[i]);
        const y = H - 14 - (val / maxV) * (H - 30);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Live Telemetry HUD
    if (this.hudEl) {
      const latestV = this.probeHistory[this.probeHistory.length - 1] || 0;
      const dirTxt = motorRunning ? (isCCW ? 'CCW ↺' : 'CW ↻') : 'STOP';
      this.hudEl.innerHTML = `
        <span style="color:#f87171">L1/L2/L3: ${freqHz.toFixed(0)}Hz (${dirTxt})</span>
        <span style="color:#34d399">I_M: ${motorA.toFixed(2)} A</span>
        <span style="color:#facc15">V_M: ${motorV.toFixed(0)} V</span>
        <span style="color:#c084fc">V_Probe: ${latestV.toFixed(1)} V</span>
      `;
    }
  }
}
