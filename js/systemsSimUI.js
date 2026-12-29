import { soundEngine } from './soundEngine.js';

/**
 * 4-in-1 Industrial Systems Simulator (v5.0.0)
 * 1) Mini Factory / PLC Production Line (Conveyor, S1/S2 sensors, Filler TON, Rejector, CTU, Faults)
 * 2) Generators, Live Synchroscope & Auto ATS (Mains vs GEN01, AVR, Governor, Sync Window, Failover, Faults)
 * 3) 4-Floor Electric Elevator (Shaft, Doors, LS0-LS3, Door Interlock, KM_UP/KM_DN, Brake, Overload, Faults)
 * 4) Fire & Alarm Panel (4 Zones with real 24V / 4.7kΩ EOL supervision, Alarm 470Ω, Open-Wire OL, Strobe & Siren)
 */
export class SystemsSimUI {
  constructor({ onToast } = {}) {
    this.onToast = onToast || (() => {});
    this.rootEl = document.getElementById('systems-stage');
    this.activeTab = 'factory';
    this.timerId = null;

    // 1. Mini Factory PLC State
    this.factory = {
      running: false,
      estop: false,
      beltOffset: 0,
      boxX: 20,
      boxMetal: false,
      boxFilled: false,
      fillingTimer: 0,
      s1Active: false,
      s2Active: false,
      rejectActive: false,
      goodCount: 0,
      rejectCount: 0,
      fault: null, // null | 's1_dead' | 'motor_ol'
      log: 'الخط جاهز — اضغط «تشغيل الخط (START)» لبدء الإنتاج.'
    };

    // 2. Generator, Synchroscope & ATS State
    this.gen = {
      mainsOk: true,
      genRunning: false,
      atsAuto: true,
      atsStage: 'MAINS', // 'MAINS' | 'STARTING' | 'GEN' | 'SYNC_PARALLEL' | 'TRIPPED'
      atsTimer: 0,
      mainsBreaker: true,
      genBreaker: false,
      mainsV: 380,
      mainsHz: 50.0,
      genV: 378,
      genHz: 50.25,
      syncAngleDeg: 45, // 0° = 12 o'clock (in-phase)
      fault: null, // null | 'avr_drop' | 'low_oil'
      log: 'التغذية الحالية على الشبكة العمومية (Mains 380V · 50.0Hz).'
    };

    // 3. 4-Floor Electric Elevator State
    this.elev = {
      currentFloor: 0, // float 0..3
      targetQueue: [],
      direction: 'IDLE', // 'UP' | 'DN' | 'IDLE'
      doorOpen: true,
      doorTimer: 0,
      weightKg: 240,
      doorSafetyOk: true,
      brakeReleased: false,
      fault: null, // null | 'door_fault' | 'brake_fault' | 'overload'
      log: 'المصعد في الطابق الأرضي (G) — اختر طابقًا للتحرك.'
    };

    // 4. Fire & Alarm Panel (4 Zones with EOL 4.7kΩ)
    this.fire = {
      zones: [
        { id: 'Z1', name: 'منطقة 1: كاشف دخان (Smoke)', state: 'normal' },       // 'normal' | 'alarm' | 'open_fault'
        { id: 'Z2', name: 'منطقة 2: كاشف حرارة (Heat)', state: 'normal' },
        { id: 'Z3', name: 'منطقة 3: كاسر زجاج يدوي (MCP)', state: 'normal' },
        { id: 'Z4', name: 'منطقة 4: حرارة موتور ولوحة (Thermal)', state: 'normal' }
      ],
      silenced: false,
      lampTest: false,
      sirenTick: 0,
      log: 'اللوحة في وضع المراقبة العادي — مقاومة نهاية الخط EOL = 4.7 kΩ سليمة لكل المناطق.'
    };

    this._bindTabButtons();
    this.render();
    this._startLoop();
  }

  _bindTabButtons() {
    document.querySelectorAll('[data-sys-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.dataset.sysTab;
        document.querySelectorAll('[data-sys-tab]').forEach((b) =>
          b.classList.toggle('active', b.dataset.sysTab === this.activeTab)
        );
        this.render();
      });
    });
  }

  _startLoop() {
    if (this.timerId) clearInterval(this.timerId);
    this.timerId = setInterval(() => {
      this._tickFactory(0.1);
      this._tickGenerator(0.1);
      this._tickElevator(0.1);
      this._tickFire(0.1);
      this._updateLiveDom();
    }, 100);
  }

  /* ==================== 1. Factory PLC Tick ==================== */
  _tickFactory(dt) {
    const f = this.factory;
    if (f.estop || f.fault === 'motor_ol') {
      f.running = false;
      f.rejectActive = false;
      return;
    }
    if (!f.running) return;

    // If filling timer active at S2
    if (f.fillingTimer > 0) {
      f.fillingTimer = Math.max(0, f.fillingTimer - dt);
      if (f.fillingTimer === 0) {
        f.boxFilled = true;
        f.log = 'انتهى زمن التعبئة (TON 1.5s) — استئناف السير نحو عداد الإنتاج.';
      }
      return;
    }

    f.beltOffset = (f.beltOffset + 6) % 24;
    f.boxX += 9;

    // S1 Proximity sensor at x = 135..165 (detects metallic defective box)
    f.s1Active = f.boxX >= 130 && f.boxX <= 165 && f.boxMetal && f.fault !== 's1_dead';
    if (f.s1Active) {
      f.rejectActive = true;
      f.rejectCount += 1;
      f.boxX = 20;
      f.boxMetal = false;
      f.boxFilled = false;
      soundEngine.playContactorClack(true);
      f.log = 'الحساس الحثي S1 رصد علبة معدنية معيبة — ذراع الفرز Y2 أزالها!';
      setTimeout(() => { f.rejectActive = false; }, 350);
      return;
    }

    // S2 Photoelectric filling station at x = 250..275
    f.s2Active = f.boxX >= 250 && f.boxX <= 275;
    if (f.s2Active && !f.boxFilled) {
      f.fillingTimer = 1.4;
      soundEngine.playButtonClick();
      f.log = 'الحساس الضوئي S2 أوقف السير — صمام التعبئة Y1 يعمل (تايمر TON)...';
      return;
    }

    // End of conveyor -> increment batch counter
    if (f.boxX >= 430) {
      f.goodCount += 1;
      f.boxX = 20;
      f.boxFilled = false;
      f.boxMetal = (f.goodCount % 3 === 0); // Every 3rd box is defective metal for realistic demo
      f.log = `تمت تعبئة وعدّ المنتج رقم ${f.goodCount} (عداد PLC CTU).`;
    }
  }

  /* ==================== 2. Generator / Synchroscope / ATS Tick ==================== */
  _tickGenerator(dt) {
    const g = this.gen;

    // Fault effects
    const effectiveGenV = g.fault === 'avr_drop' ? 240 : g.genV;
    if (g.fault === 'low_oil' && g.genRunning) {
      g.genRunning = false;
      g.genBreaker = false;
      g.atsStage = 'TRIPPED';
      soundEngine.playAlarmPulse();
      g.log = 'فصل حماية المولد (Low Oil Pressure Trip)! أصلح العطل قبل إعادة التشغيل.';
    }

    // Rotate Synchroscope needle when both Mains & Gen are live
    if (g.mainsOk && g.genRunning) {
      const df = g.genHz - g.mainsHz; // Hz difference -> degrees/sec = df * 360
      g.syncAngleDeg = (g.syncAngleDeg + df * 360 * dt + 3600) % 360;
    }

    // Auto ATS Failover Sequence
    if (g.atsAuto) {
      if (!g.mainsOk) {
        if (g.mainsBreaker) {
          g.mainsBreaker = false;
          soundEngine.playBreakerSnap();
        }
        if (!g.genRunning && g.fault !== 'low_oil') {
          g.genRunning = true;
          g.atsStage = 'STARTING';
          g.atsTimer = 2.0;
          g.log = 'ATS: انقطاع الشبكة! تشغيل مولد الديزل GEN01 وتسخين (2.0s)...';
        } else if (g.atsStage === 'STARTING') {
          g.atsTimer = Math.max(0, g.atsTimer - dt);
          if (g.atsTimer === 0 && effectiveGenV >= 340) {
            g.genBreaker = true;
            g.atsStage = 'GEN';
            soundEngine.playContactorClack(true);
            g.log = 'ATS: تم تحويل الحمل بنجاح إلى المولد GEN01!';
          } else if (g.atsTimer === 0 && effectiveGenV < 340) {
            g.log = 'ATS: جهد المولد منخفض (عطل AVR) — تم منع التحويل لحماية الأحمال!';
          }
        }
      } else if (g.mainsOk && g.atsStage === 'GEN') {
        // Mains restored -> transfer back cleanly
        g.genBreaker = false;
        g.mainsBreaker = true;
        g.atsStage = 'MAINS';
        soundEngine.playContactorClack(true);
        g.log = 'ATS: عادت الشبكة العمومية — تم إعادة التحويل إلى الشبكة (Mains) بنجاح.';
      }
    }
  }

  /* ==================== 3. Elevator Tick ==================== */
  _tickElevator(dt) {
    const e = this.elev;
    const overloaded = e.weightKg > 650 || e.fault === 'overload';
    if (overloaded || !e.doorSafetyOk || e.fault === 'door_fault' || e.fault === 'brake_fault') {
      e.direction = 'IDLE';
      e.brakeReleased = false;
      return;
    }

    if (e.doorTimer > 0) {
      e.doorTimer = Math.max(0, e.doorTimer - dt);
      if (e.doorTimer === 0 && e.targetQueue.length > 0) {
        e.doorOpen = false;
        soundEngine.playButtonClick();
      }
      return;
    }

    if (e.targetQueue.length === 0) {
      e.direction = 'IDLE';
      e.brakeReleased = false;
      return;
    }

    if (e.doorOpen) {
      e.doorOpen = false;
      return;
    }

    const target = e.targetQueue[0];
    const diff = target - e.currentFloor;
    if (Math.abs(diff) < 0.06) {
      e.currentFloor = target;
      e.targetQueue.shift();
      e.direction = 'IDLE';
      e.brakeReleased = false;
      e.doorOpen = true;
      e.doorTimer = 1.6;
      soundEngine.playContinuityBeep();
      const lbl = target === 0 ? 'G' : String(target);
      e.log = `وصل المصعد إلى الطابق (${lbl}) — حساس نهاية الشوط LS${target} نشط والباب مفتوح.`;
    } else {
      e.direction = diff > 0 ? 'UP' : 'DN';
      e.brakeReleased = true;
      e.currentFloor += Math.sign(diff) * 0.65 * dt;
    }
  }

  /* ==================== 4. Fire Panel Tick ==================== */
  _tickFire() {
    const hasAlarm = this.fire.zones.some((z) => z.state === 'alarm');
    if (hasAlarm && !this.fire.silenced) {
      this.fire.sirenTick += 1;
      if (this.fire.sirenTick % 12 === 1) {
        soundEngine.playAlarmPulse();
      }
    }
  }

  /* ==================== Render Active Simulator ==================== */
  render() {
    if (!this.rootEl) return;
    if (this.activeTab === 'factory') this._renderFactory();
    else if (this.activeTab === 'generator') this._renderGenerator();
    else if (this.activeTab === 'elevator') this._renderElevator();
    else if (this.activeTab === 'fire') this._renderFire();
    this._updateLiveDom();
  }

  _renderFactory() {
    this.rootEl.innerHTML = `
      <div class="sys-grid">
        <div class="sys-panel">
          <div class="sys-panel-head">
            <h3>🏭 خط الإنتاج والمصنع المصغّر (PLC Conveyor Line)</h3>
            <span class="sys-badge" id="fac-status-badge">متوقف</span>
          </div>
          <svg viewBox="0 0 480 220" class="sys-svg" aria-label="خط الإنتاج">
            <rect x="0" y="0" width="480" height="220" fill="#0b1322" rx="10"/>
            <!-- Hopper / Filling Station -->
            <path d="M240 20 L290 20 L276 76 L254 76 Z" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
            <rect x="259" y="76" width="12" height="22" fill="#64748b"/>
            <rect id="fac-valve-stream" x="262" y="98" width="6" height="36" fill="#38bdf8" opacity="0"/>
            <text x="265" y="14" text-anchor="middle" fill="#94a3b8" font-size="10">محطة التعبئة (Y1 · TON 1.5s)</text>

            <!-- S1 Proximity & Rejector Y2 -->
            <rect x="132" y="76" width="32" height="18" rx="4" fill="#1e293b" stroke="#f59e0b" stroke-width="1.5"/>
            <circle id="fac-s1-led" cx="148" cy="85" r="4" fill="#475569"/>
            <text x="148" y="68" text-anchor="middle" fill="#fbbf24" font-size="10">S1 حثي (فرز)</text>
            <rect id="fac-pusher" x="142" y="96" width="12" height="14" fill="#ef4444" rx="2"/>

            <!-- S2 Photoelectric Sensor -->
            <rect x="252" y="176" width="26" height="14" rx="3" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>
            <circle id="fac-s2-led" cx="265" cy="183" r="3.5" fill="#475569"/>
            <text x="265" y="204" text-anchor="middle" fill="#38bdf8" font-size="10">S2 ضوئي</text>

            <!-- Conveyor Belt -->
            <rect x="18" y="142" width="435" height="22" rx="11" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
            <line id="fac-belt-dashes" x1="28" y1="153" x2="442" y2="153" stroke="#94a3b8" stroke-width="3" stroke-dasharray="10 14"/>
            <circle cx="32" cy="153" r="9" fill="#475569" stroke="#cbd5e1" stroke-width="2"/>
            <circle cx="438" cy="153" r="9" fill="#475569" stroke="#cbd5e1" stroke-width="2"/>

            <!-- Moving Box -->
            <g id="fac-box" transform="translate(20, 110)">
              <rect id="fac-box-rect" x="0" y="0" width="34" height="32" rx="4" fill="#d97706" stroke="#fde68a" stroke-width="1.5"/>
              <rect id="fac-box-fill" x="4" y="16" width="26" height="12" rx="2" fill="#38bdf8" opacity="0"/>
              <text id="fac-box-lbl" x="17" y="14" text-anchor="middle" fill="#fff" font-size="9" font-weight="700">OK</text>
            </g>

            <!-- Drive Motor Nameplate Box -->
            <rect x="372" y="172" width="96" height="38" rx="6" fill="#0f172a" stroke="#3b82f6" stroke-width="1.5"/>
            <text x="420" y="186" text-anchor="middle" fill="#93c5fd" font-size="9.5" font-weight="700">M1 · 3.0kW 380V</text>
            <text id="fac-motor-tel" x="420" y="201" text-anchor="middle" fill="#34d399" font-size="9.5">0 RPM · 0.0A</text>
          </svg>
          <div class="sys-log" id="fac-log"></div>
        </div>

        <div class="sys-controls-card">
          <h4>🎛️ لوحة تحكم الـ PLC والأعطال</h4>
          <div class="sys-btn-row">
            <button type="button" class="btn btn-sm btn-primary" id="fac-start">▶ تشغيل (START)</button>
            <button type="button" class="btn btn-sm btn-outline" id="fac-stop">⏹ إيقاف (STOP)</button>
            <button type="button" class="btn btn-sm btn-danger" id="fac-estop">🛑 طوارئ E-Stop</button>
          </div>
          <div class="sys-btn-row">
            <button type="button" class="btn btn-sm btn-outline" id="fac-send-metal">🧲 إرسال علبة معدنية (اختبار فرز)</button>
          </div>
          <div class="sys-kpi-row">
            <div class="sys-kpi"><span>إنتاج سليم (CTU)</span><strong id="fac-good" class="mono">0</strong></div>
            <div class="sys-kpi"><span>مرفوض (Reject)</span><strong id="fac-rej" class="mono">0</strong></div>
          </div>
          <div class="sys-plc-rack" id="fac-plc-leds"></div>
          <div class="sys-fault-box">
            <strong>🔧 محاكاة الأعطال والتدريب:</strong>
            <div class="sys-btn-row" style="margin-top:6px;">
              <button type="button" class="btn btn-sm btn-outline" id="fac-fault-s1">عطل حساس S1</button>
              <button type="button" class="btn btn-sm btn-outline" id="fac-fault-ol">أوفرلود الموتور</button>
              <button type="button" class="btn btn-sm btn-primary" id="fac-repair">إصلاح الأعطال</button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('fac-start').addEventListener('click', () => {
      if (this.factory.estop) { this.onToast('حرّر زر الطوارئ E-Stop أولًا!'); return; }
      if (this.factory.fault === 'motor_ol') { this.onToast('أوفرلود الموتور فاصل! أصلح العطل أولًا.'); return; }
      this.factory.running = true;
      soundEngine.playContactorClack(true);
      this.factory.log = 'تم تشغيل كونتاكتور السير KM1 (Q0.0) — الخط يعمل.';
    });
    document.getElementById('fac-stop').addEventListener('click', () => {
      this.factory.running = false;
      soundEngine.playContactorClack(false);
      this.factory.log = 'تم إيقاف الخط عبر زر STOP (I0.1).';
    });
    document.getElementById('fac-estop').addEventListener('click', () => {
      this.factory.estop = !this.factory.estop;
      if (this.factory.estop) this.factory.running = false;
      soundEngine.playBreakerSnap();
      this.factory.log = this.factory.estop ? 'تم تفعيل إيقاف الطوارئ E-Stop!' : 'تم تحرير E-Stop — جاهز للتشغيل.';
    });
    document.getElementById('fac-send-metal').addEventListener('click', () => {
      this.factory.boxMetal = true;
      this.factory.boxX = 25;
      this.factory.boxFilled = false;
      this.factory.log = 'تم وضع علبة معدنية معيبة على بداية السير لاختبار حساس S1 وذراع الفرز Y2.';
    });
    document.getElementById('fac-fault-s1').addEventListener('click', () => {
      this.factory.fault = 's1_dead';
      this.factory.log = 'عطل محقون: الحساس الحثي S1 لا يستجيب! لاحظ مرور العلب المعيبة بدون فرز.';
    });
    document.getElementById('fac-fault-ol').addEventListener('click', () => {
      this.factory.fault = 'motor_ol';
      this.factory.running = false;
      soundEngine.playBreakerSnap();
      this.factory.log = 'عطل محقون: فصل أوفرلود موتور السير (I0.4 فتح) وتوقف الإنتاج!';
    });
    document.getElementById('fac-repair').addEventListener('click', () => {
      this.factory.fault = null;
      this.factory.estop = false;
      soundEngine.playButtonClick();
      this.factory.log = 'تم إصلاح الأعطال وعمل Reset للأوفرلود — الخط جاهز.';
    });
  }

  _renderGenerator() {
    const g = this.gen;
    this.rootEl.innerHTML = `
      <div class="sys-grid">
        <div class="sys-panel">
          <div class="sys-panel-head">
            <h3>⚡ محطة المولدات والتزامن (Synchroscope) والـ ATS</h3>
            <span class="sys-badge" id="gen-stage-badge">MAINS</span>
          </div>
          <svg viewBox="0 0 480 235" class="sys-svg" aria-label="المولدات والتزامن والـ ATS">
            <rect x="0" y="0" width="480" height="235" fill="#0b1322" rx="10"/>
            <!-- Mains Block -->
            <rect x="16" y="18" width="132" height="72" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
            <text x="82" y="38" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="700">الشبكة العمومية (MAINS)</text>
            <text id="gen-mains-txt" x="82" y="58" text-anchor="middle" fill="#e2e8f0" font-size="11.5">380V · 50.0Hz</text>
            <text id="gen-mains-brk" x="82" y="78" text-anchor="middle" fill="#34d399" font-size="10">CB_MAINS: CLOSED</text>

            <!-- Generator Block -->
            <rect x="332" y="18" width="132" height="72" rx="8" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
            <text x="398" y="38" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="700">المولد (GEN01 · 100kVA)</text>
            <text id="gen-unit-txt" x="398" y="58" text-anchor="middle" fill="#e2e8f0" font-size="11.5">0V · 0.0Hz</text>
            <text id="gen-unit-brk" x="398" y="78" text-anchor="middle" fill="#94a3b8" font-size="10">CB_GEN: OPEN</text>

            <!-- Live Rotating Synchroscope Dial -->
            <g transform="translate(240, 102)">
              <circle cx="0" cy="0" r="58" fill="#0f172a" stroke="#64748b" stroke-width="3"/>
              <!-- Green 12 o'clock sync window -->
              <path d="M -14 -53 A 55 55 0 0 1 14 -53" fill="none" stroke="#10b981" stroke-width="7"/>
              <text x="0" y="-36" text-anchor="middle" fill="#34d399" font-size="9" font-weight="700">SYNC 0°</text>
              <text x="-38" y="4" text-anchor="middle" fill="#f87171" font-size="8.5">SLOW ↺</text>
              <text x="38" y="4" text-anchor="middle" fill="#60a5fa" font-size="8.5">↻ FAST</text>
              <text x="0" y="44" text-anchor="middle" fill="#94a3b8" font-size="8.5">SYNCHROSCOPE</text>
              <g id="gen-sync-needle" transform="rotate(45)">
                <line x1="0" y1="14" x2="0" y2="-46" stroke="#facc15" stroke-width="3.2" stroke-linecap="round"/>
                <polygon points="0,-51 -5,-41 5,-41" fill="#facc15"/>
              </g>
              <circle cx="0" cy="0" r="6" fill="#e2e8f0"/>
            </g>

            <!-- Common Load Busbar -->
            <line id="gen-bus-left" x1="82" y1="90" x2="82" y2="188" stroke="#34d399" stroke-width="4"/>
            <line id="gen-bus-right" x1="398" y1="90" x2="398" y2="188" stroke="#475569" stroke-width="4"/>
            <line id="gen-bus-main" x1="82" y1="188" x2="398" y2="188" stroke="#34d399" stroke-width="6"/>
            <rect x="172" y="174" width="136" height="36" rx="8" fill="#064e3b" stroke="#34d399" stroke-width="1.5"/>
            <text id="gen-load-txt" x="240" y="196" text-anchor="middle" fill="#ecfdf5" font-size="11" font-weight="700">أحمال المصنع (LIVE)</text>
          </svg>
          <div class="sys-log" id="gen-log"></div>
        </div>

        <div class="sys-controls-card">
          <h4>🎛️ تحكم المولد والتزامن والـ ATS</h4>
          <div class="sys-btn-row">
            <button type="button" class="btn btn-sm btn-danger" id="gen-toggle-mains">⚡ فصل/توصيل الشبكة</button>
            <button type="button" class="btn btn-sm btn-primary" id="gen-toggle-run">🔥 تشغيل/إيقاف GEN01</button>
          </div>
          <label class="sys-check-row">
            <input type="checkbox" id="gen-ats-chk" ${g.atsAuto ? 'checked' : ''}>
            <span>تفعيل التحويل الأوتوماتيكي (Auto ATS Failover)</span>
          </label>
          <div class="sys-slider-row">
            <label>منظم الجهد AVR: <strong id="gen-v-val" class="mono">${g.genV} V</strong></label>
            <input type="range" id="gen-v-slider" min="350" max="410" step="1" value="${g.genV}">
          </div>
          <div class="sys-slider-row">
            <label>الحاكم (Governor Hz): <strong id="gen-hz-val" class="mono">${g.genHz.toFixed(2)} Hz</strong></label>
            <input type="range" id="gen-hz-slider" min="48.5" max="51.5" step="0.05" value="${g.genHz}">
          </div>
          <div class="sys-kpi-row">
            <div class="sys-kpi"><span>فرق الجهد ΔV</span><strong id="gen-dv" class="mono">0V</strong></div>
            <div class="sys-kpi"><span>فرق التردد Δf</span><strong id="gen-df" class="mono">0Hz</strong></div>
            <div class="sys-kpi"><span>زاوية الطور Δφ</span><strong id="gen-dphi" class="mono">0°</strong></div>
          </div>
          <div class="sys-btn-row">
            <button type="button" class="btn btn-sm btn-primary" id="gen-sync-close" style="width:100%;">🔗 غلق قاطع التزامن (Sync Parallel)</button>
          </div>
          <div class="sys-fault-box">
            <strong>🔧 أعطال المولد:</strong>
            <div class="sys-btn-row" style="margin-top:6px;">
              <button type="button" class="btn btn-sm btn-outline" id="gen-fault-avr">عطل AVR (240V)</button>
              <button type="button" class="btn btn-sm btn-outline" id="gen-fault-oil">ضغط زيت منخفض</button>
              <button type="button" class="btn btn-sm btn-primary" id="gen-repair">إصلاح الأعطال</button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('gen-toggle-mains').addEventListener('click', () => {
      g.mainsOk = !g.mainsOk;
      if (!g.mainsOk && !g.atsAuto) g.mainsBreaker = false;
      if (g.mainsOk && !g.genBreaker) { g.mainsBreaker = true; g.atsStage = 'MAINS'; }
      soundEngine.playBreakerSnap();
      g.log = g.mainsOk ? 'تمت إعادة الكهرباء على الشبكة العمومية (Mains 380V).' : 'انقطاع التيار عن الشبكة العمومية (Mains Failure)!';
    });
    document.getElementById('gen-toggle-run').addEventListener('click', () => {
      if (g.fault === 'low_oil') { this.onToast('لا يمكن تشغيل المولد قبل إصلاح عطل ضغط الزيت!'); return; }
      g.genRunning = !g.genRunning;
      if (!g.genRunning) { g.genBreaker = false; g.atsStage = g.mainsOk ? 'MAINS' : 'TRIPPED'; }
      soundEngine.playContactorClack(g.genRunning);
      g.log = g.genRunning ? 'تم تشغيل المولد GEN01 — راقب قرص التزامن (Synchroscope) واضبط الجهد والتردد.' : 'تم إيقاف المولد GEN01.';
    });
    document.getElementById('gen-ats-chk').addEventListener('change', (e) => {
      g.atsAuto = e.target.checked;
      g.log = g.atsAuto ? 'تم تفعيل وضع ATS التلقائي.' : 'وضع التزامن والتحويل اليدوي (Manual Sync).';
    });
    document.getElementById('gen-v-slider').addEventListener('input', (e) => {
      g.genV = Number(e.target.value);
      document.getElementById('gen-v-val').textContent = `${g.genV} V`;
    });
    document.getElementById('gen-hz-slider').addEventListener('input', (e) => {
      g.genHz = Number(e.target.value);
      document.getElementById('gen-hz-val').textContent = `${g.genHz.toFixed(2)} Hz`;
    });
    document.getElementById('gen-sync-close').addEventListener('click', () => {
      if (!g.genRunning || !g.mainsOk) {
        this.onToast('يجب تشغيل المولد والشبكة معًا لإجراء التزامن (Synchronization).');
        return;
      }
      const effV = g.fault === 'avr_drop' ? 240 : g.genV;
      const dv = Math.abs(effV - g.mainsV);
      const df = Math.abs(g.genHz - g.mainsHz);
      const angErr = Math.min(g.syncAngleDeg, 360 - g.syncAngleDeg);
      if (dv <= 12 && df <= 0.35 && angErr <= 20) {
        g.genBreaker = true;
        g.mainsBreaker = true;
        g.atsStage = 'SYNC_PARALLEL';
        soundEngine.playContactorClack(true);
        g.log = `نجح التزامن! GEN01 يعمل على التوازي مع الشبكة (ΔV=${dv}V · Δf=${df.toFixed(2)}Hz · Δφ=${angErr.toFixed(0)}°).`;
      } else {
        g.genBreaker = false;
        g.atsStage = 'TRIPPED';
        soundEngine.playAlarmPulse();
        g.log = `فصل حماية تزامن خاطئ (Out-of-Sync Trip)! ΔV=${dv}V · Δf=${df.toFixed(2)}Hz · Δφ=${angErr.toFixed(0)}°. اضبط الجهد والتردد وأغلق عند 0°.`;
      }
    });
    document.getElementById('gen-fault-avr').addEventListener('click', () => {
      g.fault = 'avr_drop';
      g.log = 'عطل AVR محقون: جهد المولد هبط إلى 240V (غير صالح للتزامن أو التحويل).';
    });
    document.getElementById('gen-fault-oil').addEventListener('click', () => {
      g.fault = 'low_oil';
      g.log = 'عطل محقون: انخفاض ضغط الزيت — سيتم فصل المولد فورًا لحماية المحرك.';
    });
    document.getElementById('gen-repair').addEventListener('click', () => {
      g.fault = null;
      if (g.atsStage === 'TRIPPED') g.atsStage = g.mainsOk ? 'MAINS' : 'STARTING';
      soundEngine.playButtonClick();
      g.log = 'تم إصلاح أعطال المولد وعمل Reset لحماية التزامن.';
    });
  }

  _renderElevator() {
    const e = this.elev;
    this.rootEl.innerHTML = `
      <div class="sys-grid">
        <div class="sys-panel">
          <div class="sys-panel-head">
            <h3>🛗 محاكي المصعد الكهربي (4 طوابق · KM_UP/KM_DN)</h3>
            <span class="sys-badge" id="el-floor-badge">الطابق G</span>
          </div>
          <svg viewBox="0 0 460 250" class="sys-svg" aria-label="المصعد الكهربي">
            <rect x="0" y="0" width="460" height="250" fill="#0b1322" rx="10"/>
            <!-- Hoist Motor Machine Room -->
            <rect x="135" y="8" width="120" height="32" rx="6" fill="#1e3a8a" stroke="#60a5fa" stroke-width="1.5"/>
            <text x="195" y="23" text-anchor="middle" fill="#dbeafe" font-size="9.5" font-weight="700">Hoist 7.5kW · 380V</text>
            <text id="el-motor-tel" x="195" y="35" text-anchor="middle" fill="#34d399" font-size="9">BRAKE ON · 0A</text>

            <!-- Elevator Shaft -->
            <rect x="145" y="44" width="100" height="196" fill="#0f172a" stroke="#475569" stroke-width="2"/>
            <line id="el-cable" x1="195" y1="40" x2="195" y2="190" stroke="#94a3b8" stroke-width="2.5"/>

            <!-- Floor Lines & Limit Switches LS0..LS3 -->
            ${[3, 2, 1, 0].map((fl) => {
              const y = 48 + (3 - fl) * 48;
              const lbl = fl === 0 ? 'G' : String(fl);
              return `
                <line x1="65" y1="${y + 44}" x2="145" y2="${y + 44}" stroke="#334155" stroke-dasharray="4 4"/>
                <text x="92" y="${y + 28}" fill="#cbd5e1" font-size="12" font-weight="700">طابق ${lbl}</text>
                <circle id="el-ls-${fl}" cx="136" cy="${y + 24}" r="5" fill="#475569" stroke="#94a3b8"/>
                <text x="115" y="${y + 28}" fill="#94a3b8" font-size="9">LS${fl}</text>
              `;
            }).join('')}

            <!-- Moving Cabin -->
            <g id="el-cabin" transform="translate(155, 192)">
              <rect x="0" y="0" width="80" height="44" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
              <rect id="el-door-l" x="6" y="4" width="33" height="36" fill="#64748b"/>
              <rect id="el-door-r" x="41" y="4" width="33" height="36" fill="#64748b"/>
              <text id="el-cabin-dir" x="40" y="26" text-anchor="middle" fill="#facc15" font-size="11" font-weight="700">●</text>
            </g>

            <!-- Control Contactors Status Panel -->
            <rect x="275" y="48" width="166" height="186" rx="8" fill="#111c30" stroke="#334155"/>
            <text x="358" y="70" text-anchor="middle" fill="#93c5fd" font-size="11" font-weight="700">لوحة كنترول المصعد</text>
            <g id="el-panel-status" font-size="10.5" fill="#e2e8f0">
              <text id="el-km-up" x="358" y="96" text-anchor="middle">KM_UP (صعود): OFF</text>
              <text id="el-km-dn" x="358" y="118" text-anchor="middle">KM_DN (هبوط): OFF</text>
              <text id="el-brake-txt" x="358" y="140" text-anchor="middle">الفرملة (Brake): ممسكة</text>
              <text id="el-door-txt" x="358" y="162" text-anchor="middle">أمان الباب: سليم (NC)</text>
              <text id="el-weight-txt" x="358" y="184" text-anchor="middle">الحمولة: 240 / 650 kg</text>
              <text id="el-queue-txt" x="358" y="208" text-anchor="middle" fill="#fbbf24">الطلبات: —</text>
            </g>
          </svg>
          <div class="sys-log" id="el-log"></div>
        </div>

        <div class="sys-controls-card">
          <h4>🎛️ أزرار الطوابق وحماية المصعد</h4>
          <div class="sys-btn-row">
            ${[0, 1, 2, 3].map((fl) => `<button type="button" class="btn btn-sm btn-primary" data-call-floor="${fl}">${fl === 0 ? 'G (أرضي)' : `طابق ${fl}`}</button>`).join('')}
          </div>
          <div class="sys-slider-row">
            <label>وزن الحمولة (Overload > 650kg): <strong id="el-kg-val" class="mono">${e.weightKg} kg</strong></label>
            <input type="range" id="el-weight-slider" min="0" max="800" step="20" value="${e.weightKg}">
          </div>
          <label class="sys-check-row">
            <input type="checkbox" id="el-door-safe" ${e.doorSafetyOk ? 'checked' : ''}>
            <span>دائرة أمان الباب مغلقة (Door Interlock NC)</span>
          </label>
          <div class="sys-fault-box">
            <strong>🔧 محاكاة أعطال المصعد:</strong>
            <div class="sys-btn-row" style="margin-top:6px;">
              <button type="button" class="btn btn-sm btn-outline" id="el-fault-door">فتح أمان الباب</button>
              <button type="button" class="btn btn-sm btn-outline" id="el-fault-brake">عطل ملف الفرملة</button>
              <button type="button" class="btn btn-sm btn-primary" id="el-repair">إصلاح الأعطال</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.rootEl.querySelectorAll('[data-call-floor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fl = Number(btn.dataset.callFloor);
        if (!e.targetQueue.includes(fl) && Math.abs(e.currentFloor - fl) > 0.06) {
          e.targetQueue.push(fl);
          soundEngine.playButtonClick();
          e.log = `تم تسجيل طلب الطابق (${fl === 0 ? 'G' : fl}) — جاري فحص أمان الباب وتحرير الفرملة.`;
        }
      });
    });
    document.getElementById('el-weight-slider').addEventListener('input', (ev) => {
      e.weightKg = Number(ev.target.value);
      document.getElementById('el-kg-val').textContent = `${e.weightKg} kg`;
      if (e.weightKg > 650) {
        soundEngine.playAlarmPulse();
        e.log = 'تحذير حمولة زائدة (Overload > 650kg) — تم منع إغلاق الباب وحركة المصعد!';
      }
    });
    document.getElementById('el-door-safe').addEventListener('change', (ev) => {
      e.doorSafetyOk = ev.target.checked;
      e.log = e.doorSafetyOk ? 'دائرة أمان الباب مغلقة وسليمة.' : 'تم فتح دائرة أمان الباب — توقف المصعد فورًا!';
    });
    document.getElementById('el-fault-door').addEventListener('click', () => {
      e.fault = 'door_fault';
      soundEngine.playBreakerSnap();
      e.log = 'عطل محقون: كالون/أمان الباب مفتوح — يمنع تغذية KM_UP و KM_DN!';
    });
    document.getElementById('el-fault-brake').addEventListener('click', () => {
      e.fault = 'brake_fault';
      soundEngine.playBreakerSnap();
      e.log = 'عطل محقون: تلف ملف فرملة الماكينة (24V DC) — توقف المصعد للأمان!';
    });
    document.getElementById('el-repair').addEventListener('click', () => {
      e.fault = null;
      e.doorSafetyOk = true;
      if (e.weightKg > 650) e.weightKg = 240;
      const chk = document.getElementById('el-door-safe');
      if (chk) chk.checked = true;
      const sl = document.getElementById('el-weight-slider');
      if (sl) sl.value = String(e.weightKg);
      document.getElementById('el-kg-val').textContent = `${e.weightKg} kg`;
      soundEngine.playButtonClick();
      e.log = 'تم إصلاح أعطال المصعد بنجاح — جاهز لتلقي الطلبات.';
    });
  }

  _renderFire() {
    const f = this.fire;
    this.rootEl.innerHTML = `
      <div class="sys-grid">
        <div class="sys-panel">
          <div class="sys-panel-head">
            <h3>🚨 لوحة إنذار الحريق والحماية (24V DC · EOL 4.7kΩ)</h3>
            <span class="sys-badge" id="fire-master-badge">مراقبة طبيعية</span>
          </div>
          <div class="fire-strobe-bar" id="fire-strobe-bar">
            <span class="fire-strobe-dot" id="fire-strobe-dot"></span>
            <span id="fire-strobe-text">السرينة والفلاشر في وضع الاستعداد (Standby · 24V DC)</span>
          </div>
          <div class="fire-zones-grid">
            ${f.zones.map((z, idx) => `
              <div class="fire-zone-card" id="fire-zone-${z.id}">
                <div class="fire-zone-top">
                  <strong>${z.name}</strong>
                  <span class="fire-zone-pill" id="fire-pill-${z.id}">سليم</span>
                </div>
                <div class="fire-zone-tel mono" id="fire-tel-${z.id}">R_loop: 4.70 kΩ · I: 5.1 mA</div>
                <div class="sys-btn-row" style="margin-top:8px;">
                  <button type="button" class="btn btn-sm btn-danger" data-fire-act="alarm" data-zidx="${idx}">🔥 اختبار إنذار</button>
                  <button type="button" class="btn btn-sm btn-outline" data-fire-act="open_fault" data-zidx="${idx}">✂ قطع سلك (EOL)</button>
                  <button type="button" class="btn btn-sm btn-outline" data-fire-act="normal" data-zidx="${idx}">✔ طبيعي</button>
                </div>
              </div>
            `).join('')}
          </div>
          <div class="sys-log" id="fire-log"></div>
        </div>

        <div class="sys-controls-card">
          <h4>🎛️ أزرار لوحة الإنذار الرئيسية</h4>
          <div class="sys-btn-row" style="flex-direction:column;">
            <button type="button" class="btn btn-sm btn-outline" id="fire-silence">🔇 كتم السرينة (Silence Buzzer)</button>
            <button type="button" class="btn btn-sm btn-primary" id="fire-reset">🔄 إعادة ضبط اللوحة (System Reset)</button>
            <button type="button" class="btn btn-sm btn-outline" id="fire-lamptest">💡 اختبار المصابيح (Lamp Test)</button>
          </div>
          <div class="sys-fault-box" style="margin-top:12px;">
            <strong>📘 مبدأ مقاومة نهاية الخط (EOL 4.7 kΩ):</strong>
            <ul style="margin:6px 0 0; padding-inline-start:18px; font-size:12px; line-height:1.65; color:var(--text-muted);">
              <li><strong>طبيعي (Normal):</strong> التيار يمر في مقاومة <code>4.7 kΩ</code> ← <code>5.1 mA</code>.</li>
              <li><strong>إنذار حريق (Alarm):</strong> الحساس يغلق على مقاومة <code>470 Ω</code> ← التيار يرتفع إلى <code>51 mA</code> فيعمل الريلاي والسرينة!</li>
              <li><strong>قطع سلك (Open Fault):</strong> المقاومة <code>OL (∞)</code> ← التيار <code>0.0 mA</code> فتكشف اللوحة عطل الكابل فورًا!</li>
            </ul>
          </div>
        </div>
      </div>
    `;

    this.rootEl.querySelectorAll('[data-fire-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.zidx);
        const act = btn.dataset.fireAct;
        f.zones[idx].state = act;
        if (act === 'alarm') {
          f.silenced = false;
          soundEngine.playAlarmPulse();
          f.log = `إنذار حريق نشط في ${f.zones[idx].name}! المقاومة انخفضت إلى 470Ω (51mA) وتم تفعيل الريلاي والسرينة.`;
        } else if (act === 'open_fault') {
          soundEngine.playBreakerSnap();
          f.log = `عطل خط (Open-Wire Fault) في ${f.zones[idx].name}! تيار المراقبة = 0mA (فقدان مقاومة EOL 4.7kΩ).`;
        } else {
          soundEngine.playButtonClick();
          f.log = `عادت ${f.zones[idx].name} إلى الوضع الطبيعي (4.70 kΩ · 5.1 mA).`;
        }
      });
    });

    document.getElementById('fire-silence').addEventListener('click', () => {
      f.silenced = !f.silenced;
      soundEngine.playButtonClick();
      f.log = f.silenced ? 'تم كتم السرينة (Silenced) مع بقاء لمبة الإنذار نشطة حتى الإصلاح.' : 'تم إعادة تفعيل صوت السرينة.';
    });
    document.getElementById('fire-reset').addEventListener('click', () => {
      f.zones.forEach((z) => { z.state = 'normal'; });
      f.silenced = false;
      soundEngine.playButtonClick();
      f.log = 'تم عمل System Reset للوحة — جميع المناطق في وضع المراقبة الطبيعية (4.7kΩ).';
    });
    document.getElementById('fire-lamptest').addEventListener('click', () => {
      f.lampTest = true;
      soundEngine.playContinuityBeep();
      f.log = 'اختبار المصابيح والبازر (Lamp Test)...';
      setTimeout(() => { f.lampTest = false; }, 1200);
    });
  }

  /* ==================== Live DOM Sync (10Hz) ==================== */
  _updateLiveDom() {
    if (!this.rootEl) return;

    if (this.activeTab === 'factory') {
      const f = this.factory;
      const badge = document.getElementById('fac-status-badge');
      if (badge) {
        badge.textContent = f.estop ? 'E-STOP' : f.fault ? 'عطل نشط!' : f.running ? 'يعمل (RUN)' : 'متوقف';
        badge.className = `sys-badge ${f.estop || f.fault ? 'fault' : f.running ? 'ok' : ''}`;
      }
      document.getElementById('fac-belt-dashes')?.setAttribute('stroke-dashoffset', String(-f.beltOffset));
      document.getElementById('fac-box')?.setAttribute('transform', `translate(${f.boxX}, 110)`);
      const boxRect = document.getElementById('fac-box-rect');
      const boxLbl = document.getElementById('fac-box-lbl');
      const boxFill = document.getElementById('fac-box-fill');
      if (boxRect) boxRect.setAttribute('fill', f.boxMetal ? '#dc2626' : '#d97706');
      if (boxLbl) boxLbl.textContent = f.boxMetal ? 'MET' : (f.boxFilled ? 'FULL' : 'BOX');
      if (boxFill) boxFill.setAttribute('opacity', f.boxFilled ? '0.9' : '0');
      document.getElementById('fac-valve-stream')?.setAttribute('opacity', f.fillingTimer > 0 ? '1' : '0');
      document.getElementById('fac-s1-led')?.setAttribute('fill', f.s1Active ? '#ef4444' : '#475569');
      document.getElementById('fac-s2-led')?.setAttribute('fill', f.s2Active ? '#38bdf8' : '#475569');
      document.getElementById('fac-pusher')?.setAttribute('height', f.rejectActive ? '34' : '14');
      const mTel = document.getElementById('fac-motor-tel');
      if (mTel) mTel.textContent = f.running && f.fillingTimer === 0 ? '1440 RPM · 5.8A' : '0 RPM · 0.0A';
      const goodEl = document.getElementById('fac-good');
      const rejEl = document.getElementById('fac-rej');
      if (goodEl) goodEl.textContent = String(f.goodCount);
      if (rejEl) rejEl.textContent = String(f.rejectCount);
      const logEl = document.getElementById('fac-log');
      if (logEl) logEl.textContent = f.log;
      const plcEl = document.getElementById('fac-plc-leds');
      if (plcEl) {
        const leds = [
          ['I0.0 RUN', f.running],
          ['I0.2 S1', f.s1Active],
          ['I0.3 S2', f.s2Active],
          ['I0.4 OL', f.fault !== 'motor_ol'],
          ['Q0.0 KM1', f.running && f.fillingTimer === 0],
          ['Q0.1 FILL', f.fillingTimer > 0],
          ['Q0.2 REJ', f.rejectActive],
          ['Q0.3 ERR', Boolean(f.fault || f.estop)]
        ];
        plcEl.innerHTML = leds.map(([k, on]) => `<span class="plc-led ${on ? 'on' : ''}">${k}</span>`).join('');
      }
    } else if (this.activeTab === 'generator') {
      const g = this.gen;
      const effV = g.fault === 'avr_drop' ? 240 : g.genV;
      const badge = document.getElementById('gen-stage-badge');
      if (badge) {
        const map = { MAINS: 'الشبكة العمومية', STARTING: 'تشغيل المولد...', GEN: 'الحمل على المولد', SYNC_PARALLEL: 'تزامن متوازي ✓', TRIPPED: 'فصل حماية!' };
        badge.textContent = map[g.atsStage] || g.atsStage;
        badge.className = `sys-badge ${g.atsStage === 'TRIPPED' ? 'fault' : 'ok'}`;
      }
      const mTxt = document.getElementById('gen-mains-txt');
      if (mTxt) mTxt.textContent = g.mainsOk ? `${g.mainsV}V · ${g.mainsHz.toFixed(1)}Hz` : '0V · انقطاع!';
      const mBrk = document.getElementById('gen-mains-brk');
      if (mBrk) { mBrk.textContent = g.mainsBreaker ? 'CB_MAINS: CLOSED' : 'CB_MAINS: OPEN'; mBrk.setAttribute('fill', g.mainsBreaker ? '#34d399' : '#ef4444'); }
      const gTxt = document.getElementById('gen-unit-txt');
      if (gTxt) gTxt.textContent = g.genRunning ? `${effV}V · ${g.genHz.toFixed(2)}Hz` : '0V · متوقف';
      const gBrk = document.getElementById('gen-unit-brk');
      if (gBrk) { gBrk.textContent = g.genBreaker ? 'CB_GEN: CLOSED' : 'CB_GEN: OPEN'; gBrk.setAttribute('fill', g.genBreaker ? '#34d399' : '#94a3b8'); }

      document.getElementById('gen-sync-needle')?.setAttribute('transform', `rotate(${g.syncAngleDeg.toFixed(1)})`);
      document.getElementById('gen-bus-left')?.setAttribute('stroke', g.mainsOk && g.mainsBreaker ? '#34d399' : '#475569');
      document.getElementById('gen-bus-right')?.setAttribute('stroke', g.genRunning && g.genBreaker ? '#fbbf24' : '#475569');
      const loadLive = (g.mainsOk && g.mainsBreaker) || (g.genRunning && g.genBreaker);
      document.getElementById('gen-bus-main')?.setAttribute('stroke', loadLive ? '#34d399' : '#dc2626');
      const lTxt = document.getElementById('gen-load-txt');
      if (lTxt) lTxt.textContent = loadLive ? 'أحمال المصنع (LIVE)' : 'أحمال المصنع (BLACKOUT)';

      const dv = g.genRunning && g.mainsOk ? Math.abs(effV - g.mainsV) : 0;
      const df = g.genRunning && g.mainsOk ? Math.abs(g.genHz - g.mainsHz) : 0;
      const angErr = Math.min(g.syncAngleDeg, 360 - g.syncAngleDeg);
      const dvEl = document.getElementById('gen-dv');
      const dfEl = document.getElementById('gen-df');
      const dpEl = document.getElementById('gen-dphi');
      if (dvEl) dvEl.textContent = `${dv} V`;
      if (dfEl) dfEl.textContent = `${df.toFixed(2)} Hz`;
      if (dpEl) dpEl.textContent = `${angErr.toFixed(0)}°`;
      const logEl = document.getElementById('gen-log');
      if (logEl) logEl.textContent = g.log;
    } else if (this.activeTab === 'elevator') {
      const e = this.elev;
      const flRound = Math.round(e.currentFloor);
      const badge = document.getElementById('el-floor-badge');
      if (badge) {
        badge.textContent = `الطابق ${flRound === 0 ? 'G' : flRound}`;
        badge.className = `sys-badge ${e.fault || e.weightKg > 650 || !e.doorSafetyOk ? 'fault' : 'ok'}`;
      }
      const cabinY = 48 + (3 - e.currentFloor) * 48;
      document.getElementById('el-cabin')?.setAttribute('transform', `translate(155, ${cabinY.toFixed(1)})`);
      document.getElementById('el-cable')?.setAttribute('y2', String(cabinY.toFixed(1)));
      const doorW = e.doorOpen ? 10 : 33;
      document.getElementById('el-door-l')?.setAttribute('width', String(doorW));
      document.getElementById('el-door-r')?.setAttribute('x', String(74 - doorW));
      document.getElementById('el-door-r')?.setAttribute('width', String(doorW));
      const cDir = document.getElementById('el-cabin-dir');
      if (cDir) cDir.textContent = e.direction === 'UP' ? '▲' : e.direction === 'DN' ? '▼' : (e.doorOpen ? 'OPEN' : '●');

      for (let fl = 0; fl <= 3; fl++) {
        const hit = Math.abs(e.currentFloor - fl) < 0.15;
        document.getElementById(`el-ls-${fl}`)?.setAttribute('fill', hit ? '#10b981' : '#475569');
      }
      const mTel = document.getElementById('el-motor-tel');
      if (mTel) mTel.textContent = e.direction !== 'IDLE' ? `RUN ${e.direction} · 13.8A` : 'BRAKE ON · 0A';
      const setT = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
      setT('el-km-up', `KM_UP (صعود): ${e.direction === 'UP' ? 'ON ●' : 'OFF'}`);
      setT('el-km-dn', `KM_DN (هبوط): ${e.direction === 'DN' ? 'ON ●' : 'OFF'}`);
      setT('el-brake-txt', `الفرملة (Brake): ${e.fault === 'brake_fault' ? 'عطل!' : e.brakeReleased ? 'محررة (ON)' : 'ممسكة'}`);
      setT('el-door-txt', `أمان الباب: ${e.doorSafetyOk && e.fault !== 'door_fault' ? 'سليم (NC)' : 'مفتوح!'}`);
      setT('el-weight-txt', `الحمولة: ${e.weightKg} / 650 kg ${e.weightKg > 650 ? '⚠️' : ''}`);
      setT('el-queue-txt', `الطلبات: ${e.targetQueue.length ? e.targetQueue.map((x) => (x === 0 ? 'G' : x)).join(' ← ') : '—'}`);
      const logEl = document.getElementById('el-log');
      if (logEl) logEl.textContent = e.log;
    } else if (this.activeTab === 'fire') {
      const f = this.fire;
      const anyAlarm = f.zones.some((z) => z.state === 'alarm');
      const anyFault = f.zones.some((z) => z.state === 'open_fault');
      const badge = document.getElementById('fire-master-badge');
      if (badge) {
        badge.textContent = anyAlarm ? '🔥 إنذار حريق نشط!' : anyFault ? '⚠️ عطل كابل EOL' : 'مراقبة طبيعية';
        badge.className = `sys-badge ${anyAlarm || anyFault ? 'fault' : 'ok'}`;
      }
      const strobeBar = document.getElementById('fire-strobe-bar');
      const strobeTxt = document.getElementById('fire-strobe-text');
      if (strobeBar) strobeBar.classList.toggle('alarming', anyAlarm || f.lampTest);
      if (strobeTxt) {
        strobeTxt.textContent = anyAlarm
          ? (f.silenced ? 'إنذار حريق نشط — السرينة مكتومة (Silenced)' : '🚨 إنذار حريق! الفلاشر والسرينة يعملان الآن!')
          : anyFault
            ? '⚠️ عطل خط مراقبة (Open-Wire Fault) — افحص مقاومة EOL 4.7kΩ!'
            : 'السرينة والفلاشر في وضع الاستعداد (Standby · 24V DC)';
      }

      for (const z of f.zones) {
        const card = document.getElementById(`fire-zone-${z.id}`);
        const pill = document.getElementById(`fire-pill-${z.id}`);
        const tel = document.getElementById(`fire-tel-${z.id}`);
        if (card) {
          card.classList.toggle('is-alarm', z.state === 'alarm' || f.lampTest);
          card.classList.toggle('is-fault', z.state === 'open_fault');
        }
        if (pill) {
          pill.textContent = z.state === 'alarm' ? 'إنذار 🔥' : z.state === 'open_fault' ? 'قطع سلك ⚠️' : 'سليم ✔';
        }
        if (tel) {
          tel.textContent =
            z.state === 'alarm'
              ? 'R_loop: 470 Ω · I: 51.0 mA (ALARM)'
              : z.state === 'open_fault'
                ? 'R_loop: OL (∞ Ω) · I: 0.0 mA (OPEN)'
                : 'R_loop: 4.70 kΩ · I: 5.1 mA (EOL OK)';
        }
      }
      const logEl = document.getElementById('fire-log');
      if (logEl) logEl.textContent = f.log;
    }
  }
}
