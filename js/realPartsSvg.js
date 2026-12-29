import { formatValueOhms } from './circuitEngine.js';

/**
 * Realistic Hardware & Schematic SVGs v4.0
 * Covers Industrial Classic Control (MCB, LC1D Contactor, LRD Overload, On-Delay Timer, 6-Pin Motor)
 * AND all 10 Electronic Components (Resistor, Capacitor, Diode, LED, Transistor, Relay, IC, Inductor, Fuse, Potentiometer + DC Source)
 */

export function getPalettePartThumb(type) {
  switch (type) {
    case 'power_3p':
      return `<svg viewBox="0 0 80 56" width="54" height="38" aria-hidden="true">
        <rect x="4" y="6" width="72" height="44" rx="7" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
        <rect x="18" y="10" width="44" height="10" rx="3" fill="#0f172a"/>
        <text x="40" y="17.5" text-anchor="middle" font-size="7" font-weight="700" font-family="JetBrains Mono,monospace" fill="#fff">3Ø SOURCE</text>
        <circle cx="20" cy="34" r="8" fill="#dc2626"/><circle cx="20" cy="34" r="3" fill="#fff"/>
        <circle cx="40" cy="34" r="8" fill="#eab308"/><circle cx="40" cy="34" r="3" fill="#fff"/>
        <circle cx="60" cy="34" r="8" fill="#2563eb"/><circle cx="60" cy="34" r="3" fill="#fff"/>
      </svg>`;
    case 'rail_l':
      return `<svg viewBox="0 0 56 56" width="42" height="42" aria-hidden="true">
        <rect x="6" y="4" width="44" height="48" rx="8" fill="#f8fafc" stroke="#dc2626" stroke-width="2.5"/>
        <rect x="6" y="4" width="44" height="12" rx="6" fill="#dc2626"/>
        <text x="28" y="13" text-anchor="middle" font-size="8" font-weight="700" font-family="JetBrains Mono,monospace" fill="#fff">1Ø L</text>
        <circle cx="28" cy="34" r="11" fill="#dc2626"/><circle cx="28" cy="34" r="4" fill="#fff"/>
      </svg>`;
    case 'rail_n':
      return `<svg viewBox="0 0 56 56" width="42" height="42" aria-hidden="true">
        <rect x="6" y="4" width="44" height="48" rx="8" fill="#f8fafc" stroke="#0284c7" stroke-width="2.5"/>
        <rect x="6" y="4" width="44" height="12" rx="6" fill="#0284c7"/>
        <text x="28" y="13" text-anchor="middle" font-size="8" font-weight="700" font-family="JetBrains Mono,monospace" fill="#fff">N (0V)</text>
        <circle cx="28" cy="34" r="11" fill="#0284c7"/><circle cx="28" cy="34" r="4" fill="#fff"/>
      </svg>`;
    case 'dc_source':
      return `<svg viewBox="0 0 64 56" width="48" height="42" aria-hidden="true">
        <rect x="6" y="6" width="52" height="44" rx="7" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
        <text x="32" y="25" text-anchor="middle" font-size="11" font-weight="700" font-family="JetBrains Mono,monospace" fill="#fbbf24">12V DC</text>
        <text x="19" y="41" text-anchor="middle" font-size="11" font-weight="700" fill="#f87171">+</text>
        <text x="45" y="41" text-anchor="middle" font-size="11" font-weight="700" fill="#38bdf8">−</text>
      </svg>`;
    case 'mcb_3p':
      return `<svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true">
        <rect x="8" y="4" width="48" height="56" rx="4" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/>
        <rect x="10" y="12" width="44" height="7" fill="#16a34a" rx="1"/>
        <text x="32" y="17.5" text-anchor="middle" font-size="5.5" font-weight="700" font-family="JetBrains Mono,monospace" fill="#fff">iC60N 3P</text>
        <rect x="13" y="29" width="38" height="11" rx="2" fill="#0f172a"/>
      </svg>`;
    case 'mcb_1p':
      return `<svg viewBox="0 0 44 64" width="34" height="46" aria-hidden="true">
        <rect x="10" y="4" width="24" height="56" rx="4" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/>
        <rect x="12" y="12" width="20" height="7" fill="#0284c7" rx="1"/>
        <text x="22" y="17.5" text-anchor="middle" font-size="5.5" font-weight="700" font-family="JetBrains Mono,monospace" fill="#fff">1P</text>
        <rect x="14" y="29" width="16" height="11" rx="2" fill="#0f172a"/>
      </svg>`;
    case 'km_power':
    case 'km_coil':
    case 'aux_no':
    case 'aux_nc':
      return `<svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true">
        <rect x="8" y="5" width="48" height="54" rx="5" fill="#1e293b" stroke="#475569" stroke-width="2"/>
        <rect x="13" y="13" width="38" height="10" rx="2" fill="#334155"/>
        <text x="32" y="20" text-anchor="middle" font-size="6.5" font-weight="700" font-family="JetBrains Mono,monospace" fill="#e2e8f0">LC1D KM</text>
        <rect x="20" y="28" width="24" height="13" rx="2" fill="#0f172a" stroke="#64748b"/>
        <rect x="25" y="31" width="14" height="7" rx="1" fill="#f59e0b"/>
      </svg>`;
    case 'timer_coil':
    case 'timer_nc':
    case 'timer_no':
      return `<svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true">
        <rect x="10" y="5" width="44" height="54" rx="5" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
        <circle cx="32" cy="30" r="13" fill="#0f172a" stroke="#fbbf24" stroke-width="2"/>
        <polyline points="32,22 32,30 38,33" fill="none" stroke="#fbbf24" stroke-width="2.2" stroke-linecap="round"/>
        <text x="32" y="53" text-anchor="middle" font-size="6.5" font-weight="700" font-family="JetBrains Mono,monospace" fill="#fde68a">KT TON</text>
      </svg>`;
    case 'ol_power':
    case 'ol_contact':
      return `<svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true">
        <rect x="8" y="6" width="48" height="52" rx="5" fill="#1e293b" stroke="#475569" stroke-width="2"/>
        <circle cx="24" cy="28" r="9" fill="#f8fafc" stroke="#64748b" stroke-width="1.5"/>
        <rect x="38" y="20" width="12" height="8" rx="2" fill="#dc2626"/>
        <rect x="38" y="31" width="12" height="8" rx="2" fill="#0284c7"/>
        <text x="32" y="50" text-anchor="middle" font-size="6.5" font-weight="700" font-family="JetBrains Mono,monospace" fill="#94a3b8">LRD OL</text>
      </svg>`;
    case 'pb_start':
      return `<svg viewBox="0 0 56 56" width="42" height="42" aria-hidden="true">
        <rect x="6" y="6" width="44" height="44" rx="9" fill="#334155" stroke="#64748b" stroke-width="2"/>
        <circle cx="28" cy="28" r="15" fill="#cbd5e1"/><circle cx="28" cy="28" r="12" fill="#10b981"/>
        <text x="28" y="31" text-anchor="middle" font-size="8" font-weight="700" fill="#fff">I</text>
      </svg>`;
    case 'pb_stop':
      return `<svg viewBox="0 0 56 56" width="42" height="42" aria-hidden="true">
        <rect x="6" y="6" width="44" height="44" rx="9" fill="#334155" stroke="#64748b" stroke-width="2"/>
        <circle cx="28" cy="28" r="15" fill="#cbd5e1"/><circle cx="28" cy="28" r="12" fill="#ef4444"/>
        <text x="28" y="31" text-anchor="middle" font-size="8" font-weight="700" fill="#fff">O</text>
      </svg>`;
    case 'motor':
      return `<svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true">
        <rect x="10" y="14" width="44" height="36" rx="7" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
        <circle cx="32" cy="32" r="12" fill="#0f172a" stroke="#f59e0b" stroke-width="2"/>
        <text x="32" y="36" text-anchor="middle" font-size="9.5" font-weight="700" font-family="JetBrains Mono,monospace" fill="#fff">M6P</text>
      </svg>`;
    // === 10 Electronic Components ===
    case 'resistor':
      return `<svg viewBox="0 0 68 40" width="50" height="32" aria-hidden="true">
        <line x1="2" y1="20" x2="14" y2="20" stroke="#94a3b8" stroke-width="3"/>
        <line x1="54" y1="20" x2="66" y2="20" stroke="#94a3b8" stroke-width="3"/>
        <rect x="14" y="10" width="40" height="20" rx="7" fill="#f3d5a5" stroke="#92400e" stroke-width="1.5"/>
        <rect x="21" y="11" width="5" height="18" fill="#eab308"/>
        <rect x="29" y="11" width="5" height="18" fill="#7c3aed"/>
        <rect x="37" y="11" width="5" height="18" fill="#dc2626"/>
        <rect x="46" y="11" width="4" height="18" fill="#d4af37"/>
      </svg>`;
    case 'capacitor':
      return `<svg viewBox="0 0 56 56" width="42" height="42" aria-hidden="true">
        <rect x="14" y="8" width="28" height="34" rx="5" fill="#1d4ed8" stroke="#93c5fd" stroke-width="1.5"/>
        <rect x="34" y="8" width="6" height="34" fill="#cbd5e1"/>
        <text x="23" y="29" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">µF</text>
        <line x1="22" y1="42" x2="22" y2="54" stroke="#94a3b8" stroke-width="2.5"/>
        <line x1="34" y1="42" x2="34" y2="52" stroke="#94a3b8" stroke-width="2.5"/>
      </svg>`;
    case 'diode':
      return `<svg viewBox="0 0 68 40" width="50" height="32" aria-hidden="true">
        <line x1="2" y1="20" x2="14" y2="20" stroke="#94a3b8" stroke-width="3"/>
        <line x1="54" y1="20" x2="66" y2="20" stroke="#94a3b8" stroke-width="3"/>
        <rect x="14" y="10" width="40" height="20" rx="3" fill="#0f172a" stroke="#64748b" stroke-width="1.5"/>
        <rect x="44" y="11" width="6" height="18" fill="#cbd5e1"/>
      </svg>`;
    case 'led':
      return `<svg viewBox="0 0 56 56" width="42" height="42" aria-hidden="true">
        <path d="M16 32 V20 A12 12 0 0 1 40 20 V32 Z" fill="#10b981" stroke="#6ee7b7" stroke-width="2"/>
        <rect x="13" y="32" width="30" height="5" rx="2" fill="#059669"/>
        <line x1="22" y1="37" x2="22" y2="52" stroke="#94a3b8" stroke-width="2.5"/>
        <line x1="34" y1="37" x2="34" y2="49" stroke="#94a3b8" stroke-width="2.5"/>
      </svg>`;
    case 'transistor':
      return `<svg viewBox="0 0 56 56" width="42" height="42" aria-hidden="true">
        <path d="M14 28 A14 14 0 0 1 42 28 V34 H14 Z" fill="#0f172a" stroke="#64748b" stroke-width="2"/>
        <text x="28" y="28" text-anchor="middle" font-size="8" font-weight="700" fill="#cbd5e1">NPN</text>
        <line x1="19" y1="34" x2="19" y2="52" stroke="#94a3b8" stroke-width="2.2"/>
        <line x1="28" y1="34" x2="28" y2="52" stroke="#94a3b8" stroke-width="2.2"/>
        <line x1="37" y1="34" x2="37" y2="52" stroke="#94a3b8" stroke-width="2.2"/>
      </svg>`;
    case 'relay':
      return `<svg viewBox="0 0 60 56" width="44" height="42" aria-hidden="true">
        <rect x="8" y="8" width="44" height="36" rx="4" fill="#0284c7" stroke="#7dd3fc" stroke-width="1.8"/>
        <text x="30" y="25" text-anchor="middle" font-size="7.5" font-weight="700" font-family="JetBrains Mono,monospace" fill="#fff">RELAY</text>
        <text x="30" y="36" text-anchor="middle" font-size="7" font-family="JetBrains Mono,monospace" fill="#bae6fd">12V 10A</text>
      </svg>`;
    case 'ic':
      return `<svg viewBox="0 0 60 56" width="44" height="42" aria-hidden="true">
        <rect x="16" y="4" width="28" height="12" rx="2" fill="#cbd5e1"/>
        <circle cx="30" cy="10" r="3.5" fill="#1e293b"/>
        <rect x="14" y="16" width="32" height="22" rx="2" fill="#0f172a" stroke="#64748b"/>
        <text x="30" y="30" text-anchor="middle" font-size="7.5" font-weight="700" font-family="JetBrains Mono,monospace" fill="#e2e8f0">7805</text>
        <line x1="21" y1="38" x2="21" y2="52" stroke="#94a3b8" stroke-width="2.2"/>
        <line x1="30" y1="38" x2="30" y2="52" stroke="#94a3b8" stroke-width="2.2"/>
        <line x1="39" y1="38" x2="39" y2="52" stroke="#94a3b8" stroke-width="2.2"/>
      </svg>`;
    case 'inductor':
      return `<svg viewBox="0 0 68 40" width="50" height="32" aria-hidden="true">
        <path d="M4 24 H14 A7 7 0 0 1 28 24 A7 7 0 0 1 42 24 A7 7 0 0 1 56 24 H64" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
      </svg>`;
    case 'fuse':
      return `<svg viewBox="0 0 68 40" width="50" height="32" aria-hidden="true">
        <rect x="8" y="12" width="12" height="16" rx="2" fill="#cbd5e1"/>
        <rect x="48" y="12" width="12" height="16" rx="2" fill="#cbd5e1"/>
        <rect x="20" y="13" width="28" height="14" fill="rgba(226,232,240,0.22)" stroke="#94a3b8" stroke-width="1.5"/>
        <line x1="20" y1="20" x2="48" y2="20" stroke="#fbbf24" stroke-width="2"/>
      </svg>`;
    case 'potentiometer':
      return `<svg viewBox="0 0 56 56" width="42" height="42" aria-hidden="true">
        <circle cx="28" cy="24" r="15" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
        <line x1="28" y1="24" x2="37" y2="15" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>
        <line x1="16" y1="40" x2="16" y2="52" stroke="#94a3b8" stroke-width="2.2"/>
        <line x1="28" y1="40" x2="28" y2="52" stroke="#fbbf24" stroke-width="2.2"/>
        <line x1="40" y1="40" x2="40" y2="52" stroke="#94a3b8" stroke-width="2.2"/>
      </svg>`;
    case 'estop':
      return `<svg viewBox="0 0 56 56" width="42" height="42" aria-hidden="true">
        <rect x="6" y="6" width="44" height="44" rx="8" fill="#eab308" stroke="#854d0e" stroke-width="2"/>
        <circle cx="28" cy="28" r="15" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/>
        <text x="28" y="31" text-anchor="middle" font-size="7" font-weight="700" fill="#fff">STOP</text>
      </svg>`;
    case 'lamp':
      return `<svg viewBox="0 0 56 56" width="42" height="42" aria-hidden="true">
        <circle cx="28" cy="28" r="18" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
        <circle cx="28" cy="28" r="12" fill="#10b981" stroke="#a7f3d0" stroke-width="2"/>
      </svg>`;
    case 'selector':
      return `<svg viewBox="0 0 56 56" width="42" height="42" aria-hidden="true">
        <circle cx="28" cy="28" r="17" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>
        <line x1="28" y1="28" x2="17" y2="17" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
    case 'sensor_prox':
      return `<svg viewBox="0 0 60 56" width="44" height="42" aria-hidden="true">
        <rect x="14" y="8" width="32" height="36" rx="4" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>
        <rect x="16" y="8" width="28" height="10" rx="2" fill="#f59e0b"/>
        <text x="30" y="34" text-anchor="middle" font-size="7.5" font-weight="700" fill="#0f172a">PROX</text>
      </svg>`;
    case 'float_sw':
      return `<svg viewBox="0 0 60 56" width="44" height="42" aria-hidden="true">
        <rect x="10" y="10" width="40" height="38" rx="5" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
        <rect x="12" y="28" width="36" height="18" rx="3" fill="#0284c7" opacity="0.75"/>
        <rect x="22" y="22" width="16" height="10" rx="4" fill="#f59e0b"/>
      </svg>`;
    case 'vfd':
      return `<svg viewBox="0 0 60 60" width="46" height="46" aria-hidden="true">
        <rect x="8" y="6" width="44" height="48" rx="5" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
        <rect x="14" y="12" width="32" height="13" rx="2" fill="#052e16" stroke="#10b981"/>
        <text x="30" y="21" text-anchor="middle" font-size="7.5" font-weight="700" font-family="JetBrains Mono,monospace" fill="#34d399">50.0Hz</text>
        <text x="30" y="42" text-anchor="middle" font-size="8" font-weight="700" font-family="JetBrains Mono,monospace" fill="#cbd5e1">VFD</text>
      </svg>`;
    case 'ammeter':
    default:
      return `<svg viewBox="0 0 56 56" width="42" height="42" aria-hidden="true">
        <rect x="6" y="6" width="44" height="44" rx="8" fill="#f8fafc" stroke="#334155" stroke-width="2"/>
        <path d="M14 36 A16 16 0 0 1 42 36" fill="none" stroke="#1e293b" stroke-width="2"/>
        <line x1="28" y1="36" x2="36" y2="21" stroke="#dc2626" stroke-width="2.5" stroke-linecap="round"/>
        <text x="28" y="46" text-anchor="middle" font-size="9" font-weight="700" font-family="JetBrains Mono,monospace" fill="#0f172a">A</text>
      </svg>`;
  }
}

export function getRealHardwareBody(node, isSchematic) {
  const p = node.params || {};

  // === Electronic Components (render consistently rich in both modes) ===
  if (node.type === 'dc_source') {
    return `<div class="hw-source-1p live"><span>⚡ ${p.voltage || 12}V DC</span></div>`;
  }
  if (node.type === 'resistor') {
    const curMa = (node.branchCurrentA * 1000).toFixed(1);
    return `
      <div class="hw-elec-box">
        <div class="hw-resistor-bar"><span></span><span></span><span></span><span></span></div>
        <div class="hw-elec-val mono" data-role="elec-val">${formatValueOhms(Number(p.resistance) || 470)}</div>
        <div class="hw-elec-tel mono" data-role="elec-tel">${node.branchVoltageV.toFixed(1)}V · ${curMa}mA</div>
      </div>
    `;
  }
  if (node.type === 'capacitor') {
    return `
      <div class="hw-elec-box">
        <div class="hw-cap-sym">──||──</div>
        <div class="hw-elec-val mono" data-role="elec-val">${p.capacitanceUf || 100} µF</div>
        <div class="hw-elec-tel mono" data-role="elec-tel">Vc: ${node.capVoltage.toFixed(1)}V</div>
      </div>
    `;
  }
  if (node.type === 'diode') {
    const rev = Boolean(p.reversed);
    return `
      <div class="hw-elec-box">
        <div class="hw-diode-sym">${rev ? '▲ K←A' : '▼ A→K'}</div>
        <div class="hw-elec-val mono">Vf ${p.vf || 0.7}V</div>
        <div class="hw-elec-tel mono" data-role="elec-tel">${(node.branchCurrentA * 1000).toFixed(1)} mA</div>
      </div>
    `;
  }
  if (node.type === 'led') {
    const colMap = { green: '#10b981', red: '#ef4444', amber: '#f59e0b', blue: '#3b82f6' };
    const col = colMap[p.color] || '#10b981';
    return `
      <div class="hw-elec-box">
        <div class="hw-led-bulb" data-role="led-bulb" style="--led-col:${col};"></div>
        <div class="hw-elec-tel mono" data-role="elec-tel">0.0 mA</div>
      </div>
    `;
  }
  if (node.type === 'transistor') {
    return `
      <div class="hw-elec-box">
        <div class="hw-elec-val mono">NPN · β=${p.hfe || 100}</div>
        <div class="hw-elec-tel mono" data-role="elec-tel">B-C-E</div>
      </div>
    `;
  }
  if (node.type === 'relay') {
    return `
      <div class="hw-contactor-body" style="border-color:#0284c7;">
        <div class="hw-brand-strip"><span>RELAY ${p.ratedVoltage || 12}V</span><span class="hw-tag-mini">${p.coilResistance || 400}Ω</span></div>
        <div class="hw-plunger-row">
          <span class="hw-plunger-light ${node.energized ? 'on' : ''}" data-role="km-led"></span>
          <div class="armature-indicator ${node.energized ? 'pulled' : ''}" data-role="km-armature">${node.energized ? 'ON' : 'OFF'}</div>
        </div>
      </div>
    `;
  }
  if (node.type === 'ic') {
    return `
      <div class="hw-elec-box">
        <div class="hw-elec-val mono">${p.model || 'LM7805'}</div>
        <div class="hw-elec-tel mono" data-role="elec-tel">OUT: ${node.branchVoltageV.toFixed(2)}V</div>
      </div>
    `;
  }
  if (node.type === 'inductor') {
    return `
      <div class="hw-elec-box">
        <div class="hw-elec-val mono">${p.inductanceMh || 100} mH</div>
        <div class="hw-elec-tel mono" data-role="elec-tel">Rdc ${p.dcResistance || 12}Ω · ${(node.branchCurrentA*1000).toFixed(0)}mA</div>
      </div>
    `;
  }
  if (node.type === 'fuse') {
    return `
      <div class="hw-elec-box">
        <div class="hw-fuse-tube ${node.blown ? 'blown' : ''}" data-role="fuse-tube">
          <span class="hw-fuse-wire"></span>
        </div>
        <div style="display:flex; align-items:center; justify-content:space-between; width:100%; gap:4px;">
          <span class="hw-elec-tel mono" data-role="elec-tel">${p.ratedCurrent || 2}A</span>
          <button type="button" class="ol-btn reset" data-role="fuse-replace" style="padding:2px 6px; font-size:9px;">استبدال</button>
        </div>
      </div>
    `;
  }
  if (node.type === 'potentiometer') {
    const pct = Math.round((p.position ?? 0.5) * 100);
    return `
      <div class="hw-elec-box">
        <div class="hw-elec-val mono">${formatValueOhms(Number(p.resistance) || 10000)} · <span data-role="pot-pct">${pct}%</span></div>
        <input type="range" class="hw-pot-slider" data-role="pot-slider" min="2" max="98" value="${pct}">
        <div class="hw-elec-tel mono" data-role="elec-tel">Vw: ${node.branchVoltageV.toFixed(2)}V</div>
      </div>
    `;
  }

  // === Timer Blocks ===
  if (node.type === 'timer_coil') {
    const delay = Number(p.delaySec) || 3.5;
    const rem = Math.max(0, delay - (node.elapsedSec || 0));
    const pct = Math.min(100, ((node.elapsedSec || 0) / delay) * 100);
    return `
      <div class="hw-contactor-body" style="border-color:#d97706;">
        <div class="hw-brand-strip"><span>TON · ${delay}s</span><span class="hw-tag-mini" data-role="timer-rem">${node.timerDone ? 'DONE' : rem.toFixed(1) + 's'}</span></div>
        <div class="hw-timer-bar"><div class="hw-timer-fill" data-role="timer-fill" style="width:${pct}%"></div></div>
      </div>
    `;
  }
  if (node.type === 'timer_nc') {
    const closed = !node.timerDone;
    return `
      <div class="hw-aux-body">
        <span class="mono" style="font-size:10px; color:#fbbf24;">T-NC 15-16</span>
        <span class="armature-indicator ${closed ? 'pulled' : ''}" data-role="timer-contact">${closed ? 'CLOSED' : 'OPEN'}</span>
      </div>
    `;
  }
  if (node.type === 'timer_no') {
    const closed = Boolean(node.timerDone);
    return `
      <div class="hw-aux-body">
        <span class="mono" style="font-size:10px; color:#fbbf24;">T-NO 15-18</span>
        <span class="armature-indicator ${closed ? 'pulled' : ''}" data-role="timer-contact">${closed ? 'CLOSED' : 'OPEN'}</span>
      </div>
    `;
  }

  if (node.type === 'estop') {
    return `
      <div class="hw-estop-box">
        <button type="button" class="hw-estop-btn ${node.pressed ? 'latched' : ''}" data-role="estop-toggle" title="اضغط للتشغيل/التحرير">
          <span>${node.pressed ? 'LOCKED' : 'E-STOP'}</span>
        </button>
      </div>
    `;
  }
  if (node.type === 'lamp') {
    const colMap = { green: '#10b981', red: '#ef4444', amber: '#f59e0b', blue: '#3b82f6' };
    const col = colMap[p.color] || '#10b981';
    return `
      <div class="hw-elec-box">
        <div class="hw-pilot-lamp ${node.energized ? 'lit' : ''}" data-role="pilot-lamp" style="--lamp-col:${col};"></div>
        <div class="hw-elec-tel mono" data-role="elec-tel">${node.energized ? 'ON' : 'OFF'} · ${node.branchVoltageV.toFixed(0)}V</div>
      </div>
    `;
  }
  if (node.type === 'selector') {
    const mode = p.mode || 'MAN';
    return `
      <div class="hw-elec-box">
        <div class="hw-sel-row">
          <button type="button" class="hw-sel-btn ${mode==='MAN'?'active':''}" data-sel-mode="MAN">MAN</button>
          <button type="button" class="hw-sel-btn ${mode==='0'?'active':''}" data-sel-mode="0">0</button>
          <button type="button" class="hw-sel-btn ${mode==='AUTO'?'active':''}" data-sel-mode="AUTO">AUTO</button>
        </div>
      </div>
    `;
  }
  if (node.type === 'sensor_prox') {
    return `
      <div class="hw-elec-box">
        <button type="button" class="hw-prox-btn ${node.triggered ? 'active' : ''}" data-role="prox-toggle">
          <span>${node.triggered ? '● جسم معدني (ON)' : '○ بدون هدف (OFF)'}</span>
        </button>
      </div>
    `;
  }
  if (node.type === 'float_sw') {
    const lvl = Number(p.waterLevel ?? 35);
    return `
      <div class="hw-elec-box">
        <div class="hw-tank-vis">
          <div class="hw-tank-water" data-role="tank-water" style="height:${lvl}%"></div>
          <span class="hw-tank-txt mono" data-role="tank-txt">${lvl}%</span>
        </div>
        <input type="range" class="hw-pot-slider" data-role="tank-slider" min="5" max="100" value="${lvl}" title="مستوى المياه في الخزان">
      </div>
    `;
  }
  if (node.type === 'vfd') {
    const hz = Number(p.freqHz) || 50;
    return `
      <div class="hw-vfd-face">
        <div class="hw-vfd-screen mono">
          <span data-role="vfd-hz">${hz.toFixed(1)} Hz</span>
          <span data-role="vfd-st" style="color:${node.energized ? '#34d399' : '#94a3b8'};">${node.energized ? 'RUN' : 'STOP'}</span>
        </div>
        <input type="range" class="hw-pot-slider" data-role="vfd-slider" min="5" max="50" step="1" value="${hz}" title="تغيير التردد (Hz)">
        <button type="button" class="ol-btn ${p.runEnabled ? 'reset' : 'trip'}" data-role="vfd-run" style="width:100%; margin-top:2px;">
          ${p.runEnabled ? 'VFD ENABLED (ON)' : 'VFD STOPPED (OFF)'}
        </button>
      </div>
    `;
  }
  if (node.type === 'ammeter') {
    const cur = node.branchCurrentA || 0;
    const maxA = Number(p.maxScaleA) || 30;
    const deg = -60 + Math.min(1, cur / maxA) * 120;
    return `
      <div class="hw-ammeter-face">
        <svg viewBox="0 0 100 54" width="96" height="48" aria-hidden="true">
          <path d="M12 46 A38 38 0 0 1 88 46" fill="none" stroke="#475569" stroke-width="5"/>
          <path d="M68 15 A38 38 0 0 1 88 46" fill="none" stroke="#dc2626" stroke-width="5"/>
          <g data-role="ammeter-needle" transform="rotate(${deg.toFixed(1)} 50 46)">
            <line x1="50" y1="46" x2="50" y2="12" stroke="#f59e0b" stroke-width="2.6" stroke-linecap="round"/>
          </g>
          <circle cx="50" cy="46" r="4" fill="#e2e8f0"/>
        </svg>
        <div class="hw-elec-val mono" data-role="ammeter-val">${cur.toFixed(2)} A</div>
      </div>
    `;
  }

  if (isSchematic) {
    return getSchematicBody(node);
  }

  // === Realistic Industrial Classic Control Hardware ===
  switch (node.type) {
    case 'power_3p':
      return `
        <div class="hw-source-3p">
          <span class="hw-badge-dark">3Ø ${p.voltageLL || 380}V</span>
          <div class="hw-dots">
            <span class="hw-dot" style="background:#dc2626"></span>
            <span class="hw-dot" style="background:#eab308"></span>
            <span class="hw-dot" style="background:#2563eb"></span>
          </div>
        </div>
      `;
    case 'rail_l':
      return `<div class="hw-source-1p live"><span class="hw-socket-ring red"></span><span>1Ø · ${p.voltage || 220}V L</span></div>`;
    case 'rail_n':
      return `<div class="hw-source-1p neutral"><span class="hw-socket-ring blue"></span><span>Neutral N</span></div>`;
    case 'mcb_3p':
    case 'mcb_1p':
      return `
        <div class="hw-mcb-face">
          <div class="hw-mcb-brand">
            <span>${node.type === 'mcb_3p' ? `iC60N 3P · C${p.ratedCurrent || 32}` : `iC60N 1P · C${p.ratedCurrent || 10}`}</span>
            <span class="hw-mcb-flag ${node.closed ? 'on' : 'off'}" data-role="mcb-flag">${node.closed ? 'I-ON' : 'O-OFF'}</span>
          </div>
          <button type="button" class="hw-mcb-lever ${node.closed ? 'on' : 'off'}" data-role="mcb-toggle" title="اضغط لرفع/إنزال القاطع">
            <span class="hw-lever-bar"></span>
          </button>
        </div>
      `;
    case 'km_power':
      return `
        <div class="hw-contactor-body">
          <div class="hw-brand-strip"><span>TeSys LC1D · 3P</span><span class="hw-tag-mini">${node.tag || 'KM1'}</span></div>
          <div class="hw-plunger-row">
            <span class="hw-plunger-light ${node.energized ? 'on' : ''}" data-role="km-led"></span>
            <div class="armature-indicator ${node.energized ? 'pulled' : ''}" data-role="km-armature">${node.energized ? 'CLOSED' : 'OPEN'}</div>
          </div>
        </div>
      `;
    case 'km_coil':
      return `
        <div class="hw-contactor-body coil">
          <div class="hw-brand-strip"><span>${p.ratedVoltage || 220}V~ · ${formatValueOhms(p.coilResistance || 1200)}</span><span class="hw-tag-mini">${node.tag || 'KM1'}</span></div>
          <div class="hw-plunger-row">
            <span class="hw-plunger-light ${node.energized ? 'on' : ''}" data-role="km-led"></span>
            <div class="armature-indicator ${node.energized ? 'pulled' : ''}" data-role="km-armature">${node.energized ? 'ON' : 'OFF'}</div>
          </div>
        </div>
      `;
    case 'aux_no':
      return `
        <div class="hw-aux-body">
          <span class="mono" style="font-size:10px; color:#94a3b8;">NO 13-14</span>
          <span class="armature-indicator ${node.energized ? 'pulled' : ''}" data-role="aux-state">${node.energized ? 'CLOSED' : 'OPEN'}</span>
        </div>
      `;
    case 'aux_nc':
      return `
        <div class="hw-aux-body">
          <span class="mono" style="font-size:10px; color:#94a3b8;">NC 21-22</span>
          <span class="armature-indicator ${!node.energized ? 'pulled' : ''}" data-role="aux-state">${!node.energized ? 'CLOSED' : 'OPEN'}</span>
        </div>
      `;
    case 'ol_power':
    case 'ol_contact':
      return `
        <div class="hw-ol-body">
          <div class="hw-ol-dial" title="تيار الفصل">${p.tripCurrent || 28}A</div>
          <div class="ol-controls dark">
            <span class="ol-led ${node.tripped ? 'tripped' : ''}" data-role="ol-led"></span>
            <button type="button" class="ol-btn trip" data-role="ol-trip">TEST</button>
            <button type="button" class="ol-btn reset" data-role="ol-reset">RESET</button>
          </div>
        </div>
      `;
    case 'pb_start':
      return `<button type="button" class="pb-actuator start realistic" data-role="pb"><span>${node.label}</span><small>NO 3-4</small></button>`;
    case 'pb_stop':
      return `<button type="button" class="pb-actuator stop realistic" data-role="pb"><span>${node.label}</span><small>NC 1-2</small></button>`;
    case 'motor':
      return `
        <div class="motor-face realistic">
          <div class="motor-rotor-wrap" data-role="motor-rotor">
            <svg viewBox="0 0 100 100" width="66" height="66" aria-hidden="true">
              <circle cx="50" cy="50" r="45" fill="#1e293b" stroke="#64748b" stroke-width="4"/>
              <circle cx="50" cy="50" r="36" fill="#0f172a" stroke="#475569" stroke-width="2"/>
              <g class="motor-rotor-blades" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round">
                <line x1="50" y1="18" x2="50" y2="82"/><line x1="18" y1="50" x2="82" y2="50"/>
                <line x1="27" y1="27" x2="73" y2="73" stroke="#94a3b8" stroke-width="3"/>
                <line x1="73" y1="27" x2="27" y2="73" stroke="#94a3b8" stroke-width="3"/>
                <circle cx="50" cy="50" r="10" fill="#f59e0b" stroke="#0f172a" stroke-width="2.5"/>
              </g>
            </svg>
          </div>
          <div class="motor-readout" data-role="motor-readout">0 RPM · متوقف</div>
          <div class="hw-elec-tel mono" data-role="motor-vi">0V · 0.0A</div>
          <div class="motor-nameplate mono">${p.powerKw || 5.5}kW · ${p.ratedVoltage || 380}V · ${p.ratedCurrent || 11.2}A · cosφ ${p.cosPhi || 0.85}</div>
        </div>
      `;
    default:
      return '';
  }
}

function getSchematicBody(node) {
  const p = node.params || {};
  if (node.type === 'mcb_3p' || node.type === 'mcb_1p') {
    return `<div class="iec-contact-box"><span class="mono" style="font-size:11px;">Q · ${node.type === 'mcb_3p' ? '3P' : '1P'}</span><button type="button" class="btn btn-sm ${node.closed ? 'btn-primary' : ''}" data-role="mcb-toggle" style="padding:2px 8px; font-size:10.5px;"><span data-role="mcb-flag">${node.closed ? 'ON' : 'OFF'}</span></button></div>`;
  }
  if (node.type === 'power_3p') return `<div class="mod-caption power">L1 · L2 · L3 (${p.voltageLL || 380}V~)</div>`;
  if (node.type === 'rail_l') return `<div class="mod-caption live">L (${p.voltage || 220}V~)</div>`;
  if (node.type === 'rail_n') return `<div class="mod-caption neutral">N (0V)</div>`;
  if (node.type === 'pb_start') return `<button type="button" class="pb-actuator start" data-role="pb"><span>${node.label}</span><small>NO 3-4</small></button>`;
  if (node.type === 'pb_stop') return `<button type="button" class="pb-actuator stop" data-role="pb"><span>${node.label}</span><small>NC 1-2</small></button>`;
  if (node.type === 'km_power') return `<div class="iec-contact-box"><span class="iec-poles">⏊ ⏊ ⏊</span><span class="armature-indicator ${node.energized ? 'pulled' : ''}" data-role="km-armature">${node.energized ? 'CLOSED' : 'OPEN'}</span></div>`;
  if (node.type === 'km_coil') return `<div class="iec-coil-box"><div class="coil-symbol">A1 ─ [ ${node.tag || node.label} ] ─ A2</div><div class="armature-indicator ${node.energized ? 'pulled' : ''}" data-role="km-armature">${node.energized ? 'ON' : 'OFF'}</div></div>`;
  if (node.type === 'aux_no') return `<div class="iec-aux-box"><span class="mono" style="font-size:10px;">NO 13-14</span><span class="armature-indicator ${node.energized ? 'pulled' : ''}" data-role="aux-state">${node.energized ? 'CLOSED' : 'OPEN'}</span></div>`;
  if (node.type === 'aux_nc') return `<div class="iec-aux-box"><span class="mono" style="font-size:10px;">NC 21-22</span><span class="armature-indicator ${!node.energized ? 'pulled' : ''}" data-role="aux-state">${!node.energized ? 'CLOSED' : 'OPEN'}</span></div>`;
  if (node.type === 'ol_power' || node.type === 'ol_contact') return `<div class="ol-controls"><span class="ol-led ${node.tripped ? 'tripped' : ''}" data-role="ol-led"></span><button type="button" class="ol-btn trip" data-role="ol-trip">TEST</button><button type="button" class="ol-btn reset" data-role="ol-reset">RESET</button></div>`;
  if (node.type === 'motor') {
    return `
      <div class="motor-face">
        <div class="motor-rotor-wrap" data-role="motor-rotor">
          <svg viewBox="0 0 100 100" width="66" height="66" aria-hidden="true">
            <circle cx="50" cy="50" r="44" fill="#f1f5f9" stroke="#13293d" stroke-width="5"/>
            <g class="motor-rotor-blades" stroke="#13293d" stroke-width="4" stroke-linecap="round">
              <line x1="50" y1="18" x2="50" y2="82"/><line x1="18" y1="50" x2="82" y2="50"/>
              <circle cx="50" cy="50" r="10" fill="#d97706" stroke="#13293d" stroke-width="2.5"/>
            </g>
          </svg>
        </div>
        <div class="motor-readout" data-role="motor-readout">0 RPM · متوقف</div>
        <div class="hw-elec-tel mono" data-role="motor-vi">0V · 0.0A</div>
      </div>
    `;
  }
  return '';
}
