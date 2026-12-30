/**
 * ElectroDoc-style Reference & Tools UI
 * 1) Connectors & Cable Pinouts (RS-232 DB9, USB-A, USB-C, VGA, HDMI, RJ45) from pinouts.json
 * 2) Resistor Color Code (4/5 Band + Reverse Value Lookup) + SMD & Capacitor Code Decoders
 * 3) Component Camera Inspector + Quick Code Lookup + Saved Parts Notebook (localStorage)
 * 4) Electronic Components & Resistor Types Guide from electronics.json
 */

const SAVED_PARTS_KEY = 'ec_sim_saved_parts_v1';

const COLOR_BANDS = [
  { key: 'black', nameAr: 'أسود', hex: '#111827', digit: 0, mult: 1, tol: null },
  { key: 'brown', nameAr: 'بني', hex: '#78350f', digit: 1, mult: 10, tol: '±1%' },
  { key: 'red', nameAr: 'أحمر', hex: '#dc2626', digit: 2, mult: 100, tol: '±2%' },
  { key: 'orange', nameAr: 'برتقالي', hex: '#ea580c', digit: 3, mult: 1e3, tol: null },
  { key: 'yellow', nameAr: 'أصفر', hex: '#eab308', digit: 4, mult: 1e4, tol: null },
  { key: 'green', nameAr: 'أخضر', hex: '#16a34a', digit: 5, mult: 1e5, tol: '±0.5%' },
  { key: 'blue', nameAr: 'أزرق', hex: '#2563eb', digit: 6, mult: 1e6, tol: '±0.25%' },
  { key: 'violet', nameAr: 'بنفسجي', hex: '#7c3aed', digit: 7, mult: 1e7, tol: '±0.1%' },
  { key: 'gray', nameAr: 'رمادي', hex: '#64748b', digit: 8, mult: 1e8, tol: null },
  { key: 'white', nameAr: 'أبيض', hex: '#f8fafc', digit: 9, mult: 1e9, tol: null },
  { key: 'gold', nameAr: 'ذهبي', hex: '#d4af37', digit: null, mult: 0.1, tol: '±5%' },
  { key: 'silver', nameAr: 'فضي', hex: '#94a3b8', digit: null, mult: 0.01, tol: '±10%' }
];

const EIA96_TABLE = [
  100,102,105,107,110,113,115,118,121,124,127,130,133,137,140,143,147,150,154,158,162,165,169,174,
  178,182,187,191,196,200,205,210,215,221,226,232,237,243,249,255,261,267,274,280,287,294,301,309,
  316,324,332,340,348,357,365,374,383,392,402,412,422,432,442,453,464,475,487,499,511,523,536,549,
  562,576,590,604,619,634,649,665,681,698,715,732,750,768,787,806,825,845,866,887,909,931,953,976
];
const EIA96_MULT = { Z: 0.001, Y: 0.01, R: 0.01, X: 0.1, S: 0.1, A: 1, B: 10, H: 10, C: 100, D: 1000, E: 10000, F: 100000 };

function formatOhms(ohms) {
  if (!Number.isFinite(ohms)) return '--';
  if (ohms >= 1e6) return `${+(ohms / 1e6).toFixed(2)} MΩ`;
  if (ohms >= 1e3) return `${+(ohms / 1e3).toFixed(2)} kΩ`;
  return `${+ohms.toFixed(2)} Ω`;
}

function decodeSmdCode(raw) {
  const code = (raw || '').trim().toUpperCase();
  if (!code) return null;
  if (/^0+$/.test(code)) return { ohms: 0, text: '0 Ω (Jumper — قصر توصيل)', rule: 'مقاومة صفرية تعمل ككوبري توصيل' };

  // R / K / M decimal notation e.g. 4R7, R22, 4K7, 2M2
  const rkm = code.match(/^(\d*)([RKM])(\d+)$/);
  if (rkm) {
    const val = parseFloat(`${rkm[1] || '0'}.${rkm[3]}`);
    const mult = rkm[2] === 'M' ? 1e6 : rkm[2] === 'K' ? 1e3 : 1;
    const ohms = val * mult;
    return { ohms, text: formatOhms(ohms), rule: `الحرف ${rkm[2]} يمثل الفاصلة العشرية` };
  }

  // 3-digit standard e.g. 103 -> 10 * 10^3 = 10 kΩ
  if (/^\d{3}$/.test(code)) {
    const sig = parseInt(code.slice(0, 2), 10);
    const exp = parseInt(code[2], 10);
    const ohms = sig * Math.pow(10, exp);
    return { ohms, text: `${formatOhms(ohms)} (±5%)`, rule: `${sig} × 10^${exp} Ω (نظام 3 أرقام)` };
  }

  // 4-digit precision e.g. 4702 -> 470 * 10^2 = 47 kΩ
  if (/^\d{4}$/.test(code)) {
    const sig = parseInt(code.slice(0, 3), 10);
    const exp = parseInt(code[3], 10);
    const ohms = sig * Math.pow(10, exp);
    return { ohms, text: `${formatOhms(ohms)} (±1%)`, rule: `${sig} × 10^${exp} Ω (نظام 4 أرقام دقيق)` };
  }

  // EIA-96 e.g. 01C -> 100 * 100 = 10 kΩ
  const eia = code.match(/^(\d{2})([A-Z])$/);
  if (eia) {
    const idx = parseInt(eia[1], 10) - 1;
    const mult = EIA96_MULT[eia[2]];
    if (idx >= 0 && idx < EIA96_TABLE.length && mult !== undefined) {
      const ohms = EIA96_TABLE[idx] * mult;
      return { ohms, text: `${formatOhms(ohms)} (±1%)`, rule: `EIA-96: ${EIA96_TABLE[idx]} × ${mult} Ω` };
    }
  }
  return null;
}

function decodeCapacitorCode(raw) {
  const code = (raw || '').trim().toUpperCase();
  if (!/^\d{3}$/.test(code)) return null;
  const sig = parseInt(code.slice(0, 2), 10);
  const exp = parseInt(code[2], 10);
  const pf = sig * Math.pow(10, exp);
  const nf = pf / 1000;
  const uf = pf / 1e6;
  let main = `${pf} pF`;
  if (uf >= 1) main = `${+uf.toFixed(3)} µF`;
  else if (nf >= 1) main = `${+nf.toFixed(3)} nF (${+uf.toFixed(4)} µF)`;
  return { pf, nf, uf, text: main, rule: `${sig} × 10^${exp} pF` };
}

function getConnectorSvg(diagramType) {
  switch (diagramType) {
    case 'db9':
      return `<svg viewBox="0 0 320 130" class="pinout-svg" aria-label="RS-232 DB9 Pinout">
        <path d="M24 22 H296 Q308 22 305 36 L290 102 Q287 114 274 114 H46 Q33 114 30 102 L15 36 Q12 22 24 22Z" fill="#e2e8f0" stroke="#13293d" stroke-width="3"/>
        <path d="M40 32 H280 L269 102 H51 Z" fill="#1e293b"/>
        ${[1, 2, 3, 4, 5].map((n, i) => `
          <circle cx="${76 + i * 42}" cy="54" r="12" fill="${n === 2 ? '#2563eb' : n === 3 ? '#dc2626' : n === 5 ? '#0f172a' : '#f8fafc'}" stroke="#fbbf24" stroke-width="2"/>
          <text x="${76 + i * 42}" y="58" text-anchor="middle" font-size="11" font-weight="700" font-family="JetBrains Mono,monospace" fill="${n === 2 || n === 3 || n === 5 ? '#fff' : '#0f172a'}">${n}</text>
        `).join('')}
        ${[6, 7, 8, 9].map((n, i) => `
          <circle cx="${97 + i * 42}" cy="84" r="12" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
          <text x="${97 + i * 42}" y="88" text-anchor="middle" font-size="11" font-weight="700" font-family="JetBrains Mono,monospace" fill="#0f172a">${n}</text>
        `).join('')}
      </svg>`;

    case 'usba':
      return `<svg viewBox="0 0 320 120" class="pinout-svg" aria-label="USB Type-A Pinout">
        <rect x="28" y="18" width="264" height="84" rx="8" fill="#cbd5e1" stroke="#13293d" stroke-width="3"/>
        <rect x="44" y="30" width="232" height="60" rx="4" fill="#1e293b"/>
        <rect x="52" y="36" width="216" height="24" rx="2" fill="#f8fafc"/>
        ${[
          { n: 1, x: 74, c: '#dc2626', lbl: '+5V' },
          { n: 2, x: 132, c: '#e2e8f0', lbl: 'D−' },
          { n: 3, x: 190, c: '#16a34a', lbl: 'D+' },
          { n: 4, x: 248, c: '#0f172a', lbl: 'GND' }
        ].map((p) => `
          <rect x="${p.x - 16}" y="42" width="32" height="16" rx="2" fill="${p.c}" stroke="#13293d" stroke-width="1.5"/>
          <text x="${p.x}" y="82" text-anchor="middle" font-size="11" font-weight="700" font-family="JetBrains Mono,monospace" fill="#f8fafc">${p.n} (${p.lbl})</text>
        `).join('')}
      </svg>`;

    case 'usbc':
      return `<svg viewBox="0 0 340 124" class="pinout-svg" aria-label="USB Type-C Pinout">
        <rect x="14" y="16" width="312" height="92" rx="44" fill="#cbd5e1" stroke="#13293d" stroke-width="3"/>
        <rect x="28" y="28" width="284" height="68" rx="34" fill="#1e293b"/>
        <rect x="44" y="57" width="252" height="10" rx="4" fill="#64748b"/>
        ${['A1','A2','A3','A4','A5','A6','A7','A8','A9','A10','A11','A12'].map((lbl, i) => {
          const isVbus = lbl === 'A4' || lbl === 'A9';
          const isGnd = lbl === 'A1' || lbl === 'A12';
          const isCC = lbl === 'A5';
          const col = isVbus ? '#dc2626' : isGnd ? '#0f172a' : isCC ? '#f59e0b' : '#e2e8f0';
          return `<rect x="${48 + i * 20.5}" y="38" width="14" height="16" rx="2" fill="${col}" stroke="#94a3b8" stroke-width="0.9"/>
            <text x="${55 + i * 20.5}" y="34" text-anchor="middle" font-size="7.5" font-family="JetBrains Mono,monospace" fill="#cbd5e1">${lbl}</text>`;
        }).join('')}
        ${['B12','B11','B10','B9','B8','B7','B6','B5','B4','B3','B2','B1'].map((lbl, i) => {
          const isVbus = lbl === 'B4' || lbl === 'B9';
          const isGnd = lbl === 'B1' || lbl === 'B12';
          const isCC = lbl === 'B5';
          const col = isVbus ? '#dc2626' : isGnd ? '#0f172a' : isCC ? '#f59e0b' : '#e2e8f0';
          return `<rect x="${48 + i * 20.5}" y="70" width="14" height="16" rx="2" fill="${col}" stroke="#94a3b8" stroke-width="0.9"/>
            <text x="${55 + i * 20.5}" y="98" text-anchor="middle" font-size="7.8" font-weight="700" font-family="JetBrains Mono,monospace" fill="#f8fafc">${lbl}</text>`;
        }).join('')}
      </svg>`;

    case 'vga':
      return `<svg viewBox="0 0 320 134" class="pinout-svg" aria-label="VGA DE-15 Pinout">
        <path d="M26 16 H294 Q306 16 303 30 L288 108 Q285 120 272 120 H48 Q35 120 32 108 L17 30 Q14 16 26 16Z" fill="#2563eb" stroke="#13293d" stroke-width="3"/>
        <path d="M40 26 H280 L269 110 H51 Z" fill="#1e3a8a"/>
        ${[1,2,3,4,5].map((n, i) => `
          <circle cx="${74 + i * 43}" cy="44" r="10.5" fill="${n===1?'#dc2626':n===2?'#16a34a':n===3?'#38bdf8':'#f8fafc'}" stroke="#fff" stroke-width="1.5"/>
          <text x="${74 + i * 43}" y="48" text-anchor="middle" font-size="9.5" font-weight="700" font-family="JetBrains Mono,monospace" fill="${n<=3?'#fff':'#0f172a'}">${n}</text>
        `).join('')}
        ${[6,7,8,9,10].map((n, i) => `
          <circle cx="${86 + i * 40}" cy="69" r="10.5" fill="${n===9?'#f59e0b':'#cbd5e1'}" stroke="#fff" stroke-width="1.3"/>
          <text x="${86 + i * 40}" y="73" text-anchor="middle" font-size="9" font-weight="700" font-family="JetBrains Mono,monospace" fill="#0f172a">${n}</text>
        `).join('')}
        ${[11,12,13,14,15].map((n, i) => `
          <circle cx="${74 + i * 43}" cy="94" r="10.5" fill="${n===13?'#d97706':n===14?'#7c3aed':'#f8fafc'}" stroke="#fff" stroke-width="1.5"/>
          <text x="${74 + i * 43}" y="98" text-anchor="middle" font-size="9" font-weight="700" font-family="JetBrains Mono,monospace" fill="${n===13||n===14?'#fff':'#0f172a'}">${n}</text>
        `).join('')}
      </svg>`;

    case 'hdmi':
      return `<svg viewBox="0 0 340 120" class="pinout-svg" aria-label="HDMI 19-Pin Pinout">
        <path d="M22 24 H318 V72 L292 98 H48 L22 72 Z" fill="#cbd5e1" stroke="#13293d" stroke-width="3"/>
        <path d="M34 34 H306 V68 L286 88 H54 L34 68 Z" fill="#0f172a"/>
        <rect x="52" y="55" width="236" height="9" rx="2" fill="#475569"/>
        ${[1,3,5,7,9,11,13,15,17,19].map((n, i) => `
          <rect x="${56 + i * 23}" y="42" width="14" height="12" rx="2" fill="${n===19?'#f59e0b':'#fbbf24'}"/>
          <text x="${63 + i * 23}" y="39" text-anchor="middle" font-size="8" font-family="JetBrains Mono,monospace" fill="#e2e8f0">${n}</text>
        `).join('')}
        ${[2,4,6,8,10,12,14,16,18].map((n, i) => `
          <rect x="${67 + i * 23}" y="66" width="14" height="12" rx="2" fill="${n===18?'#ef4444':'#94a3b8'}"/>
          <text x="${74 + i * 23}" y="87" text-anchor="middle" font-size="8" font-family="JetBrains Mono,monospace" fill="#e2e8f0">${n}</text>
        `).join('')}
      </svg>`;

    case 'rj45':
    default:
      return `<svg viewBox="0 0 320 126" class="pinout-svg" aria-label="RJ45 T568B Pinout">
        <rect x="44" y="18" width="232" height="90" rx="8" fill="#e2e8f0" stroke="#13293d" stroke-width="3"/>
        <rect x="122" y="8" width="76" height="16" rx="3" fill="#94a3b8" stroke="#13293d" stroke-width="2"/>
        ${[
          { n: 1, c: '#fdba74' }, { n: 2, c: '#ea580c' }, { n: 3, c: '#86efac' }, { n: 4, c: '#2563eb' },
          { n: 5, c: '#93c5fd' }, { n: 6, c: '#16a34a' }, { n: 7, c: '#d6b89c' }, { n: 8, c: '#78350f' }
        ].map((p, i) => `
          <rect x="${60 + i * 25}" y="34" width="18" height="46" rx="3" fill="${p.c}" stroke="#13293d" stroke-width="1.4"/>
          <text x="${69 + i * 25}" y="97" text-anchor="middle" font-size="11" font-weight="700" font-family="JetBrains Mono,monospace" fill="#0f172a">${p.n}</text>
        `).join('')}
      </svg>`;
  }
}

export class ToolsUI {
  constructor({ onToast }) {
    this.onToast = onToast;
    this.connectors = [];
    this.electronics = { resistorTypes: [], electronicParts: [], quickLookup: [] };
    this.activeSubTab = 'pinouts';
    this.activeConnectorId = null;

    // Resistor calculator state (default: 4.7kΩ ±5% = Yellow, Violet, Red, Gold)
    this.bandCount = 4;
    this.bands = { b1: 'yellow', b2: 'violet', b3: 'black', mult: 'red', tol: 'gold' };

    // Camera / photo state
    this.mediaStream = null;
    this.capturedDataUrl = '';
    this.photoZoom = 1;

    this._bindSubTabs();
  }

  setData({ connectors, electronics }) {
    this.connectors = connectors || [];
    this.electronics = electronics || { resistorTypes: [], electronicParts: [], quickLookup: [] };
    if (!this.activeConnectorId && this.connectors.length > 0) {
      this.activeConnectorId = this.connectors[0].id;
    }
    this.render();
  }

  _bindSubTabs() {
    // Tab groups are scoped: the calculators section and the equipment extras each
    // own their own panes, so one tab bar never hides another section's pane.
    document.querySelectorAll('[data-tools-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const group = btn.closest('[data-tabgroup]') || document;
        this.activeSubTab = btn.dataset.toolsTab;
        group.querySelectorAll('[data-tools-tab]').forEach((b) =>
          b.classList.toggle('active', b.dataset.toolsTab === this.activeSubTab)
        );
        group.querySelectorAll('.tools-pane').forEach((p) =>
          p.classList.toggle('active', p.id === `tools-pane-${this.activeSubTab}`)
        );
        if (this.activeSubTab !== 'reader') this._stopCamera();
      });
    });
  }

  render() {
    this._renderPinouts();
    this._renderPowerSizingSuite();
    this._renderResistorCalc();
    this._renderReader();
    this._renderElectronicsGuide();
  }

  /* ==================== 1. Connectors & Pinouts ==================== */

  _renderPinouts() {
    const chipsEl = document.getElementById('pinout-chips');
    const viewEl = document.getElementById('pinout-detail');
    if (!chipsEl || !viewEl) return;

    if (this.connectors.length === 0) {
      viewEl.innerHTML = `<div class="loading-state">جاري تحميل بيانات السوكتس والكابلات...</div>`;
      return;
    }

    chipsEl.innerHTML = this.connectors.map((c) => `
      <button type="button" class="chip-btn ${c.id === this.activeConnectorId ? 'active' : ''}" data-conn="${c.id}">
        ${c.nameAr}
      </button>
    `).join('');

    chipsEl.querySelectorAll('[data-conn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeConnectorId = btn.dataset.conn;
        this._renderPinouts();
      });
    });

    const conn = this.connectors.find((c) => c.id === this.activeConnectorId) || this.connectors[0];
    viewEl.innerHTML = `
      <div class="pinout-card">
        <div class="pinout-visual-col">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <div>
              <h3 style="margin:0; font-size:18px;">${conn.nameAr}</h3>
              <span class="en-term">${conn.nameEn}</span>
            </div>
            <span class="tag tag-ready">${conn.category}</span>
          </div>
          <div class="pinout-diagram-frame">${getConnectorSvg(conn.diagramType)}</div>
          <p style="margin:0; font-size:13.6px; color:var(--ink-secondary);">${conn.summary}</p>
          <div class="lesson-tip"><strong>ملاحظة توصيل مهمة:</strong> ${conn.wiringNote}</div>
        </div>

        <div class="pinout-table-col">
          <h4 style="margin:0 0 8px; font-size:14.5px;">جدول الأطراف والألوان (Pinout Table)</h4>
          <div class="pinout-table">
            ${(conn.pins || []).map((p) => `
              <div class="pinout-row">
                <span class="pin-swatch" style="background:${p.color};"></span>
                <span class="terminal-pin">${p.num}</span>
                <span class="pin-sig mono">${p.name}</span>
                <span class="pin-desc">${p.descAr}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* ==================== 2. Resistor & SMD Calculator ==================== */

  _renderResistorCalc() {
    const root = document.getElementById('tools-pane-calc');
    if (!root) return;

    const getC = (k) => COLOR_BANDS.find((c) => c.key === k) || COLOR_BANDS[0];
    const c1 = getC(this.bands.b1);
    const c2 = getC(this.bands.b2);
    const c3 = getC(this.bands.b3);
    const cm = getC(this.bands.mult);
    const ct = getC(this.bands.tol);

    const digits = this.bandCount === 5
      ? c1.digit * 100 + c2.digit * 10 + c3.digit
      : c1.digit * 10 + c2.digit;
    const ohms = digits * cm.mult;
    const formatted = `${formatOhms(ohms)} ${ct.tol || '±5%'}`;

    const digitColors = COLOR_BANDS.filter((c) => c.digit !== null);
    const multColors = COLOR_BANDS.filter((c) => c.mult !== null);
    const tolColors = COLOR_BANDS.filter((c) => c.tol !== null);

    const makeOptions = (list, selected) =>
      list.map((c) => `<option value="${c.key}" ${c.key === selected ? 'selected' : ''}>${c.nameAr} (${c.digit !== null ? c.digit : ''}${c.tol ? ' ' + c.tol : ''})</option>`).join('');

    root.innerHTML = `
      <div class="calc-grid">
        <div class="tool-card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <div>
              <h3 style="margin:0; font-size:17px;">حاسبة ألوان المقاومات</h3>
              <span class="en-term">Resistor Color Code (4 / 5 Bands)</span>
            </div>
            <div class="filter-group">
              <button type="button" class="filter-btn ${this.bandCount === 4 ? 'active' : ''}" data-bands="4">4 ألوان</button>
              <button type="button" class="filter-btn ${this.bandCount === 5 ? 'active' : ''}" data-bands="5">5 ألوان</button>
            </div>
          </div>

          <div class="resistor-preview">
            <svg viewBox="0 0 340 96" width="100%" height="90" aria-label="Resistor Color Bands">
              <line x1="12" y1="48" x2="68" y2="48" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>
              <line x1="272" y1="48" x2="328" y2="48" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>
              <rect x="66" y="18" width="208" height="60" rx="22" fill="${this.bandCount === 5 ? '#bfdbfe' : '#f3d5a5'}" stroke="#78350f" stroke-width="2.5"/>
              <rect x="96" y="19" width="16" height="58" fill="${c1.hex}"/>
              <rect x="128" y="19" width="16" height="58" fill="${c2.hex}"/>
              ${this.bandCount === 5 ? `<rect x="160" y="19" width="16" height="58" fill="${c3.hex}"/>` : ''}
              <rect x="${this.bandCount === 5 ? 192 : 168}" y="19" width="16" height="58" fill="${cm.hex}"/>
              <rect x="234" y="19" width="16" height="58" fill="${ct.hex}"/>
            </svg>
            <div class="resistor-result mono">${formatted}</div>
          </div>

          <div class="band-selectors">
            <div class="form-field">
              <label>اللون 1 (الرقم الأول)</label>
              <select id="sel-b1">${makeOptions(digitColors.filter((c) => c.digit !== 0), this.bands.b1)}</select>
            </div>
            <div class="form-field">
              <label>اللون 2 (الرقم الثاني)</label>
              <select id="sel-b2">${makeOptions(digitColors, this.bands.b2)}</select>
            </div>
            ${this.bandCount === 5 ? `
              <div class="form-field">
                <label>اللون 3 (الرقم الثالث)</label>
                <select id="sel-b3">${makeOptions(digitColors, this.bands.b3)}</select>
              </div>
            ` : ''}
            <div class="form-field">
              <label>معامل الضرب (Multiplier)</label>
              <select id="sel-mult">${multColors.map((c) => `<option value="${c.key}" ${c.key === this.bands.mult ? 'selected' : ''}>${c.nameAr} (×${c.mult >= 1e6 ? (c.mult/1e6)+'M' : c.mult >= 1e3 ? (c.mult/1e3)+'k' : c.mult})</option>`).join('')}</select>
            </div>
            <div class="form-field">
              <label>نسبة الخطأ (Tolerance)</label>
              <select id="sel-tol">${tolColors.map((c) => `<option value="${c.key}" ${c.key === this.bands.tol ? 'selected' : ''}>${c.nameAr} (${c.tol})</option>`).join('')}</select>
            </div>
          </div>

          <div class="reverse-lookup">
            <label for="input-rev-ohm" style="font-size:12.5px; font-weight:700;">أو ابحث بالعكس — اكتب القيمة لتظهر ألوانها (مثل <span class="mono">220</span> أو <span class="mono">4.7k</span> أو <span class="mono">10k</span>):</label>
            <div style="display:flex; gap:8px; margin-top:6px;">
              <input type="text" id="input-rev-ohm" placeholder="4.7k" style="flex:1; padding:8px 10px; border:1px solid var(--border-strong); border-radius:6px; font-family:var(--font-mono); direction:ltr;">
              <button type="button" class="btn btn-sm btn-primary" id="btn-rev-ohm">اعرض الألوان</button>
            </div>
          </div>
        </div>

        <div style="display:flex; flex-direction:column; gap:16px;">
          <div class="tool-card">
            <h3 style="margin:0 0 2px; font-size:17px;">قارئ أكواد مقاومات SMD</h3>
            <span class="en-term">SMD Code Decoder (3-Digit · 4-Digit · R · EIA-96)</span>
            <p style="margin:8px 0 10px; font-size:13px; color:var(--ink-secondary);">اكتب الكود المطبوع على المقاومة السطحية مثل <span class="mono">103</span> أو <span class="mono">4R7</span> أو <span class="mono">4702</span> أو <span class="mono">01C</span>:</p>
            <div style="display:flex; gap:8px;">
              <input type="text" id="input-smd" value="103" placeholder="103 / 4R7 / 01C" style="flex:1; padding:9px 12px; border:1px solid var(--border-strong); border-radius:7px; font-family:var(--font-mono); font-size:15px; direction:ltr;">
              <button type="button" class="btn btn-sm" data-smd-sample="4R7">4R7</button>
              <button type="button" class="btn btn-sm" data-smd-sample="103">103</button>
              <button type="button" class="btn btn-sm" data-smd-sample="472">472</button>
            </div>
            <div class="decoder-output" id="smd-output"></div>
          </div>

          <div class="tool-card">
            <h3 style="margin:0 0 2px; font-size:17px;">قارئ أكواد المكثف السيراميك</h3>
            <span class="en-term">Capacitor 3-Digit Code (e.g. 104 · 103 · 472)</span>
            <div style="display:flex; gap:8px; margin-top:10px;">
              <input type="text" id="input-cap" value="104" placeholder="104" style="flex:1; padding:9px 12px; border:1px solid var(--border-strong); border-radius:7px; font-family:var(--font-mono); font-size:15px; direction:ltr;">
              <button type="button" class="btn btn-sm" data-cap-sample="104">104</button>
              <button type="button" class="btn btn-sm" data-cap-sample="103">103</button>
              <button type="button" class="btn btn-sm" data-cap-sample="472">472</button>
            </div>
            <div class="decoder-output" id="cap-output"></div>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-bands]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.bandCount = Number(btn.dataset.bands);
        this._renderResistorCalc();
      });
    });

    ['b1', 'b2', 'b3', 'mult', 'tol'].forEach((id) => {
      root.querySelector(`#sel-${id}`)?.addEventListener('change', (e) => {
        this.bands[id] = e.target.value;
        this._renderResistorCalc();
      });
    });

    root.querySelector('#btn-rev-ohm')?.addEventListener('click', () => {
      const raw = root.querySelector('#input-rev-ohm').value.trim().toLowerCase();
      const m = raw.match(/^([\d.]+)\s*([km]?)/);
      if (!m) return this.onToast('اكتب قيمة صحيحة مثل 220 أو 4.7k أو 1M');
      let val = parseFloat(m[1]);
      if (m[2] === 'k') val *= 1e3;
      if (m[2] === 'm') val *= 1e6;
      if (!val || val <= 0) return;

      let exp = Math.floor(Math.log10(val)) - 1;
      let sig = Math.round(val / Math.pow(10, exp));
      if (sig >= 100) { sig = Math.round(sig / 10); exp += 1; }
      const d1 = Math.floor(sig / 10);
      const d2 = sig % 10;
      const b1c = COLOR_BANDS.find((c) => c.digit === d1);
      const b2c = COLOR_BANDS.find((c) => c.digit === d2);
      const multVal = Math.pow(10, exp);
      const mc = COLOR_BANDS.find((c) => c.mult !== null && Math.abs(c.mult - multVal) / multVal < 0.05);
      if (b1c && b2c && mc) {
        this.bandCount = 4;
        this.bands.b1 = b1c.key;
        this.bands.b2 = b2c.key;
        this.bands.mult = mc.key;
        this._renderResistorCalc();
      } else {
        this.onToast('القيمة خارج نطاق الألوان القياسي.');
      }
    });

    const updateSmd = () => {
      const val = root.querySelector('#input-smd').value;
      const res = decodeSmdCode(val);
      const out = root.querySelector('#smd-output');
      out.innerHTML = res
        ? `<strong class="mono" style="font-size:18px; color:var(--brand-navy);">${res.text}</strong><div class="mono" style="font-size:12.5px; color:var(--ink-secondary); margin-top:3px;">${res.rule}</div>`
        : `<span style="color:var(--ink-muted);">اكتب كود SMD صحيح مثل 103 أو 4R7</span>`;
    };
    root.querySelector('#input-smd').addEventListener('input', updateSmd);
    root.querySelectorAll('[data-smd-sample]').forEach((b) => {
      b.addEventListener('click', () => {
        root.querySelector('#input-smd').value = b.dataset.smdSample;
        updateSmd();
      });
    });
    updateSmd();

    const updateCap = () => {
      const val = root.querySelector('#input-cap').value;
      const res = decodeCapacitorCode(val);
      const out = root.querySelector('#cap-output');
      out.innerHTML = res
        ? `<strong class="mono" style="font-size:18px; color:var(--brand-navy);">${res.text}</strong><div class="mono" style="font-size:12.5px; color:var(--ink-secondary); margin-top:3px;">${res.rule}</div>`
        : `<span style="color:var(--ink-muted);">اكتب 3 أرقام مثل 104</span>`;
    };
    root.querySelector('#input-cap').addEventListener('input', updateCap);
    root.querySelectorAll('[data-cap-sample]').forEach((b) => {
      b.addEventListener('click', () => {
        root.querySelector('#input-cap').value = b.dataset.capSample;
        updateCap();
      });
    });
    updateCap();
  }

  /* ==================== 3. Camera Inspector & Component Reader ==================== */

  _renderReader() {
    const root = document.getElementById('tools-pane-reader');
    if (!root) return;

    const saved = this._loadSavedParts();

    root.innerHTML = `
      <div class="calc-grid">
        <div class="tool-card">
          <h3 style="margin:0 0 3px; font-size:17px;">تصوير وفحص العنصر بالكاميرا</h3>
          <span class="en-term">Camera Magnifier & Part Snapshot</span>
          <p style="margin:6px 0 12px; font-size:13px; color:var(--ink-secondary);">
            صوّر المقاومة أو العنصر الإلكتروني بكاميرا الموبايل أو ارفع صورته، ثم كبّر الصورة لقراءة الألوان أو الكود المطبوع عليه واحفظه في سجل قطعك.
          </p>

          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
            <label class="btn btn-sm btn-primary" style="cursor:pointer;">
              التقاط صورة بالكاميرا / المعرض
              <input type="file" id="input-part-photo" accept="image/*" capture="environment" style="display:none;">
            </label>
            <button type="button" class="btn btn-sm" id="btn-live-cam">فتح الكاميرا المباشرة</button>
            <button type="button" class="btn btn-sm btn-amber" id="btn-snap-cam" style="display:none;">التقط اللقطة</button>
          </div>

          <div class="camera-stage" id="camera-stage">
            <video id="live-video" playsinline autoplay muted style="display:none; width:100%; max-height:240px; border-radius:8px; object-fit:cover;"></video>
            ${this.capturedDataUrl
              ? `<div class="photo-zoom-box"><img id="captured-img" src="${this.capturedDataUrl}" alt="صورة العنصر" style="transform:scale(${this.photoZoom});"></div>`
              : `<div class="camera-placeholder">لا توجد صورة بعد — التقط صورة للمقاومة أو الترانزستور أو الكونتاكتور لتكبيرها وقراءة بياناتها هنا.</div>`
            }
          </div>

          ${this.capturedDataUrl ? `
            <div style="display:flex; align-items:center; gap:10px; margin-top:10px;">
              <label style="font-size:12.5px; font-weight:600;">تكبير الصورة (<span id="zoom-val">${this.photoZoom}×</span>):</label>
              <input type="range" id="photo-zoom-range" min="1" max="4" step="0.25" value="${this.photoZoom}" style="flex:1;">
            </div>
          ` : ''}
        </div>

        <div class="tool-card">
          <h3 style="margin:0 0 3px; font-size:17px;">قارئ الرموز الفوري (إزاي أقرأ العنصر؟)</h3>
          <span class="en-term">Quick Marking & Part Lookup</span>
          <p style="margin:6px 0 10px; font-size:13px; color:var(--ink-secondary);">
            اكتب الكود المكتوب على القطعة (<span class="mono">103 · 4R7 · 104 · 1N4007 · BC547 · LM7805 · PC817 · 95/96</span>):
          </p>
          <div style="display:flex; gap:8px;">
            <input type="text" id="input-part-code" placeholder="مثال: BC547 أو 103 أو 1N4007" style="flex:1; padding:9px 11px; border:1px solid var(--border-strong); border-radius:7px; font-family:var(--font-mono); direction:ltr;">
            <button type="button" class="btn btn-sm btn-primary" id="btn-lookup-part">اقرأ البيانات</button>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:8px;">
            ${['103', '4R7', '104', '1N4007', 'BC547', 'LM7805', 'PC817', '95/96'].map((s) =>
              `<button type="button" class="btn btn-sm btn-ghost" data-quick-code="${s}" style="border:1px solid var(--border-light); font-family:var(--font-mono);">${s}</button>`
            ).join('')}
          </div>

          <div class="decoder-output" id="part-lookup-result" style="margin-top:12px;">
            <span style="color:var(--ink-muted);">اكتب رمز العنصر أو اختر مثالًا بالأعلى لعرض بياناته وطريقة فحصه بالأفوميتر.</span>
          </div>

          <div style="border-top:1px solid var(--border-light); margin-top:14px; padding-top:12px;">
            <div style="display:flex; gap:8px;">
              <input type="text" id="input-save-note" placeholder="ملاحظة لحفظ القطعة في سجلّك (اختياري)..." style="flex:1; padding:7px 10px; border:1px solid var(--border-strong); border-radius:6px; font-size:13px;">
              <button type="button" class="btn btn-sm btn-primary" id="btn-save-part">حفظ في سجلّي</button>
            </div>
          </div>
        </div>
      </div>

      ${saved.length > 0 ? `
        <div class="tool-card" style="margin-top:16px;">
          <h4 style="margin:0 0 10px;">سجل قطعي المحفوظة (${saved.length})</h4>
          <div class="saved-parts-grid">
            ${saved.map((item) => `
              <div class="saved-part-item">
                ${item.photo ? `<img src="${item.photo}" alt="${item.code}">` : ''}
                <div style="flex:1;">
                  <strong class="mono">${item.code}</strong>
                  <div style="font-size:12.5px; color:var(--ink-secondary);">${item.summary}</div>
                  ${item.note ? `<div style="font-size:12px; color:var(--ink-muted);">${item.note}</div>` : ''}
                </div>
                <button type="button" class="btn btn-sm btn-ghost" data-del-saved="${item.id}">حذف</button>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;

    // File/Camera picker
    root.querySelector('#input-part-photo')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        this.capturedDataUrl = reader.result;
        this.photoZoom = 1;
        this._stopCamera();
        this._renderReader();
      };
      reader.readAsDataURL(file);
    });

    // Live camera
    const videoEl = root.querySelector('#live-video');
    const snapBtn = root.querySelector('#btn-snap-cam');
    root.querySelector('#btn-live-cam')?.addEventListener('click', async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        this.onToast('استخدم زر "التقاط صورة بالكاميرا" على هذا المتصفح.');
        return;
      }
      try {
        this.mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        videoEl.srcObject = this.mediaStream;
        videoEl.style.display = 'block';
        snapBtn.style.display = 'inline-flex';
      } catch {
        this.onToast('تعذّر فتح الكاميرا المباشرة — يمكنك استخدام زر التقاط صورة / المعرض.');
      }
    });

    snapBtn?.addEventListener('click', () => {
      const c = document.createElement('canvas');
      c.width = videoEl.videoWidth || 640;
      c.height = videoEl.videoHeight || 480;
      c.getContext('2d').drawImage(videoEl, 0, 0, c.width, c.height);
      this.capturedDataUrl = c.toDataURL('image/jpeg', 0.78);
      this.photoZoom = 1;
      this._stopCamera();
      this._renderReader();
    });

    root.querySelector('#photo-zoom-range')?.addEventListener('input', (e) => {
      this.photoZoom = parseFloat(e.target.value);
      const img = root.querySelector('#captured-img');
      if (img) img.style.transform = `scale(${this.photoZoom})`;
      const zv = root.querySelector('#zoom-val');
      if (zv) zv.textContent = `${this.photoZoom}×`;
    });

    // Quick lookup
    const runLookup = () => {
      const q = root.querySelector('#input-part-code').value.trim();
      const out = root.querySelector('#part-lookup-result');
      if (!q) return;

      const upper = q.toUpperCase();
      const dbMatch = (this.electronics.quickLookup || []).find(
        (x) => x.code.toUpperCase() === upper || x.code.toUpperCase().includes(upper)
      );
      if (dbMatch) {
        out.innerHTML = `
          <div><strong class="mono" style="font-size:16px;">${dbMatch.code}</strong> — <strong>${dbMatch.typeAr}</strong></div>
          <div style="font-size:13px; margin-top:4px;"><strong>البيانات:</strong> ${dbMatch.value}</div>
          <div style="font-size:13px;"><strong>الأطراف:</strong> ${dbMatch.pins}</div>
          <div style="font-size:12.5px; color:#065f46; margin-top:4px;"><strong>الفحص بالأفوميتر:</strong> ${dbMatch.test}</div>
        `;
        return;
      }

      const smd = decodeSmdCode(q);
      const cap = decodeCapacitorCode(q);
      if (smd || cap) {
        out.innerHTML = `
          ${smd ? `<div><strong>كمقاومة SMD:</strong> <span class="mono" style="font-weight:700;">${smd.text}</span> (${smd.rule})</div>` : ''}
          ${cap ? `<div style="margin-top:4px;"><strong>كمكثف سيراميك:</strong> <span class="mono" style="font-weight:700;">${cap.text}</span> (${cap.rule})</div>` : ''}
        `;
        return;
      }

      out.innerHTML = `<span style="color:#92400e;">لم يتم العثور على "${q}" في قاعدة البيانات المحلية — يمكنك إضافته بسهولة في ملف <span class="mono">electronics.json</span> على Google Drive!</span>`;
    };

    root.querySelector('#btn-lookup-part')?.addEventListener('click', runLookup);
    root.querySelector('#input-part-code')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runLookup();
    });
    root.querySelectorAll('[data-quick-code]').forEach((b) => {
      b.addEventListener('click', () => {
        root.querySelector('#input-part-code').value = b.dataset.quickCode;
        runLookup();
      });
    });

    root.querySelector('#btn-save-part')?.addEventListener('click', () => {
      const code = root.querySelector('#input-part-code').value.trim() || 'قطعة بدون رمز';
      const note = root.querySelector('#input-save-note').value.trim();
      const summary = root.querySelector('#part-lookup-result').innerText.slice(0, 120);
      const list = this._loadSavedParts();
      list.unshift({ id: Date.now().toString(36), code, note, summary, photo: this.capturedDataUrl || '' });
      try {
        localStorage.setItem(SAVED_PARTS_KEY, JSON.stringify(list.slice(0, 20)));
        this.onToast('تم حفظ القطعة في سجلّك بنجاح.');
        this._renderReader();
      } catch {
        this.onToast('مساحة التخزين ممتلئة — احذف بعض القطع القديمة أولًا.');
      }
    });

    root.querySelectorAll('[data-del-saved]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const list = this._loadSavedParts().filter((x) => x.id !== btn.dataset.delSaved);
        localStorage.setItem(SAVED_PARTS_KEY, JSON.stringify(list));
        this._renderReader();
      });
    });
  }

  _loadSavedParts() {
    try {
      return JSON.parse(localStorage.getItem(SAVED_PARTS_KEY) || '[]');
    } catch {
      return [];
    }
  }

  _stopCamera() {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((t) => t.stop());
      this.mediaStream = null;
    }
  }

  /* ==================== 4. Resistor Types & Electronic Parts Guide ==================== */

  _renderElectronicsGuide() {
    const root = document.getElementById('tools-pane-guide');
    if (!root) return;

    const resistors = this.electronics.resistorTypes || [];
    const parts = this.electronics.electronicParts || [];

    root.innerHTML = `
      <h3 style="margin:0 0 12px; font-size:17px;">أنواع المقاومات وكيفية قراءتها</h3>
      <div class="lessons-grid" style="margin-bottom:26px;">
        ${resistors.map((r) => `
          <article class="lesson-card">
            <div>
              <h3>${r.nameAr}</h3>
              <span class="en-term">${r.nameEn}</span>
            </div>
            <div class="specs-mini">
              <div class="spec-cell"><span>شكل / لون الجسم</span><strong>${r.bodyColor}</strong></div>
              <div class="spec-cell"><span>نسبة الخطأ</span><strong>${r.tolerance}</strong></div>
            </div>
            <p style="margin:0; font-size:13.3px; color:var(--ink-secondary);"><strong>طريقة القراءة:</strong> ${r.howToRead}</p>
            <div class="lesson-tip"><strong>الاستخدام:</strong> ${r.uses}</div>
          </article>
        `).join('')}
      </div>

      <h3 style="margin:0 0 12px; font-size:17px;">العناصر الإلكترونية وطريقة قراءتها وفحصها بالأفوميتر</h3>
      <div class="lessons-grid">
        ${parts.map((p) => `
          <article class="lesson-card">
            <div>
              <h3>${p.nameAr}</h3>
              <span class="en-term">${p.nameEn}</span>
            </div>
            <p style="margin:0; font-size:13.3px; color:var(--ink-secondary);"><strong>كيف تقرأه:</strong> ${p.howToRead}</p>
            <div class="lesson-tip"><strong>الفحص بالأفوميتر:</strong> ${p.howToTest}</div>
          </article>
        `).join('')}
      </div>
    `;
  }

  /* ==================== 5. IEC Motor Starter, Cable & PFC Sizing Suite (v6.0.0) ==================== */

  _renderPowerSizingSuite() {
    const root = document.getElementById('tools-pane-sizing');
    if (!root) return;

    root.innerHTML = `
      <div class="calc-grid">
        <!-- Calculator 1: Motor FLA, MCB, Contactor AC-3, Overload & Cable Voltage Drop -->
        <div class="tool-card">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:10px;">
            <div>
              <h3 style="margin:0 0 2px; font-size:17px;">حاسبة المحركات والقواطع والكابلات (IEC 60364)</h3>
              <span class="en-term">Motor FLA · MCB/MCCB · Contactor AC-3 · Overload · Cable mm²</span>
            </div>
            <span class="tag tag-ready">IEC</span>
          </div>

          <div class="sizing-form-grid">
            <div class="form-field">
              <label for="sz-phase">النظام والجهد</label>
              <select id="sz-phase">
                <option value="3p380">3 فاز — 380V AC</option>
                <option value="3p400">3 فاز — 400V AC</option>
                <option value="1p220">1 فاز — 220V AC</option>
              </select>
            </div>
            <div class="form-field">
              <label for="sz-power">قدرة الموتور</label>
              <div style="display:flex; gap:6px;">
                <input type="number" id="sz-power" value="7.5" min="0.25" max="400" step="0.25" style="flex:1;">
                <select id="sz-unit" style="width:74px;">
                  <option value="kw">kW</option>
                  <option value="hp">HP</option>
                </select>
              </div>
            </div>
            <div class="form-field">
              <label for="sz-pf">معامل القدرة cos φ</label>
              <input type="number" id="sz-pf" value="0.85" min="0.5" max="1" step="0.01">
            </div>
            <div class="form-field">
              <label for="sz-eff">الكفاءة η (%)</label>
              <input type="number" id="sz-eff" value="88" min="50" max="99" step="1">
            </div>
            <div class="form-field">
              <label for="sz-len">طول الكابل (متر)</label>
              <input type="number" id="sz-len" value="35" min="1" max="500" step="5">
            </div>
            <div class="form-field">
              <label for="sz-mat">معدن الكابل / طريقة البدء</label>
              <div style="display:flex; gap:6px;">
                <select id="sz-mat" style="flex:1;">
                  <option value="cu">نحاس (Cu)</option>
                  <option value="al">ألمنيوم (Al)</option>
                </select>
                <select id="sz-start" style="flex:1;">
                  <option value="dol">مباشر DOL</option>
                  <option value="sd">ستار-دلتا ★△</option>
                </select>
              </div>
            </div>
          </div>

          <div class="sizing-results-grid" id="sz-motor-out"></div>
        </div>

        <!-- Calculator 2: Power Factor Correction (PFC Capacitor Bank kVAR) -->
        <div class="tool-card">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:10px;">
            <div>
              <h3 style="margin:0 0 2px; font-size:17px;">حاسبة تحسين معامل القدرة (PFC Bank)</h3>
              <span class="en-term">Power Factor Correction · Required kVAR &amp; Capacitor µF</span>
            </div>
            <span class="tag tag-ready">50Hz</span>
          </div>

          <div class="sizing-form-grid">
            <div class="form-field">
              <label for="pfc-kw">القدرة الفعالة للحمل P (kW)</label>
              <input type="number" id="pfc-kw" value="50" min="1" max="5000" step="5">
            </div>
            <div class="form-field">
              <label for="pfc-v">جهد الخط (V)</label>
              <input type="number" id="pfc-v" value="380" min="220" max="690" step="10">
            </div>
            <div class="form-field">
              <label for="pfc-pf1">معامل القدرة الحالي cos φ₁</label>
              <input type="number" id="pfc-pf1" value="0.72" min="0.4" max="0.98" step="0.01">
            </div>
            <div class="form-field">
              <label for="pfc-pf2">معامل القدرة المستهدف cos φ₂</label>
              <input type="number" id="pfc-pf2" value="0.95" min="0.75" max="0.99" step="0.01">
            </div>
          </div>

          <div class="sizing-results-grid" id="sz-pfc-out"></div>
        </div>
      </div>
    `;

    const IEC_BREAKERS = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 630];
    const CONTACTORS = [
      { maxA: 9, name: 'LC1D09 (9A)' }, { maxA: 12, name: 'LC1D12 (12A)' },
      { maxA: 18, name: 'LC1D18 (18A)' }, { maxA: 25, name: 'LC1D25 (25A)' },
      { maxA: 32, name: 'LC1D32 (32A)' }, { maxA: 40, name: 'LC1D40A (40A)' },
      { maxA: 50, name: 'LC1D50A (50A)' }, { maxA: 65, name: 'LC1D65A (65A)' },
      { maxA: 80, name: 'LC1D80 (80A)' }, { maxA: 95, name: 'LC1D95 (95A)' },
      { maxA: 115, name: 'LC1D115 (115A)' }, { maxA: 150, name: 'LC1D150 (150A)' },
      { maxA: 999, name: 'LC1F185+ (Heavy)' }
    ];
    const CABLES_CU = [
      { mm2: 1.5, amp: 15 }, { mm2: 2.5, amp: 21 }, { mm2: 4, amp: 28 },
      { mm2: 6, amp: 36 }, { mm2: 10, amp: 50 }, { mm2: 16, amp: 68 },
      { mm2: 25, amp: 89 }, { mm2: 35, amp: 110 }, { mm2: 50, amp: 134 },
      { mm2: 70, amp: 171 }, { mm2: 95, amp: 207 }, { mm2: 120, amp: 239 },
      { mm2: 150, amp: 275 }, { mm2: 185, amp: 314 }, { mm2: 240, amp: 370 }
    ];

    const pickContactor = (amps) => (CONTACTORS.find((c) => c.maxA >= amps) || CONTACTORS[CONTACTORS.length - 1]).name;

    const recalcMotor = () => {
      const phaseMode = root.querySelector('#sz-phase').value;
      const rawP = Math.max(0.1, parseFloat(root.querySelector('#sz-power').value) || 7.5);
      const unit = root.querySelector('#sz-unit').value;
      const pKw = unit === 'hp' ? rawP * 0.746 : rawP;
      const pf = Math.max(0.4, Math.min(1, parseFloat(root.querySelector('#sz-pf').value) || 0.85));
      const eff = Math.max(0.5, Math.min(0.99, (parseFloat(root.querySelector('#sz-eff').value) || 88) / 100));
      const len = Math.max(1, parseFloat(root.querySelector('#sz-len').value) || 35);
      const isCu = root.querySelector('#sz-mat').value === 'cu';
      const isSD = root.querySelector('#sz-start').value === 'sd';

      const is3p = phaseMode !== '1p220';
      const V = phaseMode === '3p400' ? 400 : phaseMode === '3p380' ? 380 : 220;
      const pInW = (pKw * 1000) / eff;
      const fla = is3p ? pInW / (Math.sqrt(3) * V * pf) : pInW / (V * pf);

      const mcbReq = fla * 1.25;
      const mcbVal = IEC_BREAKERS.find((b) => b >= mcbReq) || Math.ceil(mcbReq / 50) * 50;

      // Cable selection with ampacity & 3% Vdrop check
      const sigma = isCu ? 56 : 35; // m/(Ω·mm²)
      const ampFactor = isCu ? 1.0 : 0.78;
      let chosenCable = CABLES_CU[CABLES_CU.length - 1];
      let vDropV = 0;
      let vDropPct = 0;
      for (const c of CABLES_CU) {
        const cap = c.amp * ampFactor;
        const dv = is3p
          ? (Math.sqrt(3) * len * fla * pf) / (sigma * c.mm2)
          : (2 * len * fla * pf) / (sigma * c.mm2);
        const pct = (dv / V) * 100;
        chosenCable = c;
        vDropV = dv;
        vDropPct = pct;
        if (cap >= fla * 1.15 && pct <= 3.0) break;
      }

      const kmLine = isSD ? pickContactor(fla * 0.58 * 1.15) : pickContactor(fla * 1.15);
      const kmStar = isSD ? pickContactor(fla * 0.34 * 1.15) : null;
      const olSet = isSD ? `${(fla * 0.58).toFixed(1)} A (داخل الدلتا)` : `${fla.toFixed(1)} A (مباشر)`;

      root.querySelector('#sz-motor-out').innerHTML = `
        <div class="sizing-kpi"><span>تيار الحمل الكامل (FLA)</span><strong class="mono">${fla.toFixed(2)} A</strong></div>
        <div class="sizing-kpi"><span>القاطع المقترح (MCB/MCCB)</span><strong class="mono">${mcbVal} A (${is3p ? '3P' : '1P'})</strong></div>
        <div class="sizing-kpi"><span>${isSD ? 'كونتاكتور KM1 & KM2' : 'كونتاكتور AC-3'}</span><strong class="mono">${kmLine}</strong></div>
        ${isSD ? `<div class="sizing-kpi"><span>كونتاكتور ستار KM3</span><strong class="mono">${kmStar}</strong></div>` : ''}
        <div class="sizing-kpi"><span>ضبط الأوفرلود (LRD)</span><strong class="mono">${olSet}</strong></div>
        <div class="sizing-kpi"><span>مقطع الكابل (${isCu ? 'Cu' : 'Al'})</span><strong class="mono">${chosenCable.mm2} mm²</strong></div>
        <div class="sizing-kpi ${vDropPct <= 3 ? 'kpi-ok' : 'kpi-warn'}">
          <span>هبوط الجهد ΔV (${len}m)</span>
          <strong class="mono">${vDropV.toFixed(1)}V (${vDropPct.toFixed(2)}%) ${vDropPct <= 3 ? '✓ IEC' : '⚠️ عالٍ'}</strong>
        </div>
      `;
    };

    const recalcPfc = () => {
      const pKw = Math.max(1, parseFloat(root.querySelector('#pfc-kw').value) || 50);
      const V = Math.max(100, parseFloat(root.querySelector('#pfc-v').value) || 380);
      const pf1 = Math.max(0.4, Math.min(0.98, parseFloat(root.querySelector('#pfc-pf1').value) || 0.72));
      const pf2 = Math.max(pf1 + 0.01, Math.min(0.995, parseFloat(root.querySelector('#pfc-pf2').value) || 0.95));

      const tan1 = Math.tan(Math.acos(pf1));
      const tan2 = Math.tan(Math.acos(pf2));
      const kvar = Math.max(0, pKw * (tan1 - tan2));
      const stdKvar = Math.ceil(kvar / 2.5) * 2.5;
      // Delta connected per-phase capacitance: C = Q / (3 * 2*pi*50 * V^2)
      const capUf = (kvar * 1000) / (3 * 2 * Math.PI * 50 * V * V) * 1e6;
      const i1 = (pKw * 1000) / (Math.sqrt(3) * V * pf1);
      const i2 = (pKw * 1000) / (Math.sqrt(3) * V * pf2);
      const savePct = ((i1 - i2) / i1) * 100;

      root.querySelector('#sz-pfc-out').innerHTML = `
        <div class="sizing-kpi kpi-ok"><span>قدرة المكثف المطلوبة (Q_c)</span><strong class="mono">${kvar.toFixed(2)} kVAR</strong></div>
        <div class="sizing-kpi"><span>البنك القياسي المقترح</span><strong class="mono">${stdKvar.toFixed(1)} kVAR</strong></div>
        <div class="sizing-kpi"><span>سعة كل فازة (دلتا 50Hz)</span><strong class="mono">${capUf.toFixed(1)} µF</strong></div>
        <div class="sizing-kpi"><span>التيار قبل ← بعد</span><strong class="mono">${i1.toFixed(1)}A → ${i2.toFixed(1)}A</strong></div>
        <div class="sizing-kpi kpi-ok"><span>خفض تيار الكابل والمحول</span><strong class="mono">−${savePct.toFixed(1)}%</strong></div>
      `;
    };

    ['sz-phase', 'sz-power', 'sz-unit', 'sz-pf', 'sz-eff', 'sz-len', 'sz-mat', 'sz-start'].forEach((id) => {
      root.querySelector(`#${id}`)?.addEventListener('input', recalcMotor);
      root.querySelector(`#${id}`)?.addEventListener('change', recalcMotor);
    });
    ['pfc-kw', 'pfc-v', 'pfc-pf1', 'pfc-pf2'].forEach((id) => {
      root.querySelector(`#${id}`)?.addEventListener('input', recalcPfc);
    });

    recalcMotor();
    recalcPfc();
  }
}
