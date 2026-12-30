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
    case 'generator_3p':
      return `<svg viewBox="0 0 64 56" width="46" height="42" aria-hidden="true">
        <rect x="6" y="10" width="52" height="36" rx="6" fill="#0f766e" stroke="#2dd4bf" stroke-width="2"/>
        <circle cx="24" cy="28" r="11" fill="#0f172a" stroke="#fbbf24" stroke-width="2"/>
        <text x="24" y="32" text-anchor="middle" font-size="10" font-weight="700" font-family="JetBrains Mono,monospace" fill="#fbbf24">G</text>
        <rect x="39" y="16" width="14" height="10" rx="2" fill="#052e16" stroke="#34d399"/>
        <text x="46" y="23" text-anchor="middle" font-size="5.5" font-weight="700" fill="#34d399">380V</text>
        <circle cx="46" cy="36" r="4" fill="#10b981"/>
      </svg>`;
    case 'ats_switch':
      return `<svg viewBox="0 0 64 56" width="46" height="42" aria-hidden="true">
        <rect x="6" y="8" width="52" height="40" rx="6" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
        <text x="32" y="24" text-anchor="middle" font-size="9" font-weight="700" font-family="JetBrains Mono,monospace" fill="#fbbf24">ATS</text>
        <text x="20" y="39" text-anchor="middle" font-size="6.5" fill="#38bdf8">M</text>
        <text x="32" y="39" text-anchor="middle" font-size="8" fill="#cbd5e1">⇄</text>
        <text x="44" y="39" text-anchor="middle" font-size="6.5" fill="#34d399">G</text>
      </svg>`;
    case 'transformer':
      return `<svg viewBox="0 0 60 56" width="44" height="42" aria-hidden="true">
        <rect x="8" y="8" width="44" height="40" rx="5" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>
        <circle cx="24" cy="28" r="10" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
        <circle cx="36" cy="28" r="10" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
      </svg>`;
    case 'rccb':
      return `<svg viewBox="0 0 60 56" width="44" height="42" aria-hidden="true">
        <rect x="8" y="6" width="44" height="44" rx="5" fill="#f8fafc" stroke="#334155" stroke-width="2"/>
        <rect x="14" y="14" width="18" height="10" rx="2" fill="#0284c7"/>
        <rect x="36" y="14" width="10" height="10" rx="2" fill="#eab308"/>
        <text x="41" y="22" text-anchor="middle" font-size="7" font-weight="700" fill="#0f172a">T</text>
        <text x="30" y="42" text-anchor="middle" font-size="7.5" font-weight="700" font-family="JetBrains Mono,monospace" fill="#0f172a">30mA</text>
      </svg>`;
    case 'phase_relay':
      return `<svg viewBox="0 0 60 56" width="44" height="42" aria-hidden="true">
        <rect x="10" y="8" width="40" height="40" rx="5" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
        <circle cx="20" cy="20" r="3.5" fill="#ef4444"/><circle cx="30" cy="20" r="3.5" fill="#eab308"/><circle cx="40" cy="20" r="3.5" fill="#3b82f6"/>
        <text x="30" y="38" text-anchor="middle" font-size="7.5" font-weight="700" font-family="JetBrains Mono,monospace" fill="#34d399">PSR</text>
      </svg>`;
    case 'soft_starter':
      return `<svg viewBox="0 0 60 60" width="46" height="46" aria-hidden="true">
        <rect x="8" y="6" width="44" height="48" rx="5" fill="#172554" stroke="#60a5fa" stroke-width="2"/>
        <path d="M16 36 L34 18 L46 18" fill="none" stroke="#34d399" stroke-width="2.6" stroke-linecap="round"/>
        <text x="30" y="48" text-anchor="middle" font-size="7" font-weight="700" font-family="JetBrains Mono,monospace" fill="#bfdbfe">SOFT</text>
      </svg>`;
    case 'limit_sw':
      return `<svg viewBox="0 0 60 56" width="44" height="42" aria-hidden="true">
        <rect x="14" y="20" width="28" height="28" rx="4" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
        <line x1="28" y1="20" x2="44" y2="9" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
        <circle cx="45" cy="9" r="4" fill="#fbbf24"/>
      </svg>`;
    case 'buzzer':
      return `<svg viewBox="0 0 56 56" width="42" height="42" aria-hidden="true">
        <circle cx="28" cy="28" r="17" fill="#450a0a" stroke="#ef4444" stroke-width="2.2"/>
        <circle cx="28" cy="28" r="9" fill="#f59e0b"/>
        <path d="M10 14 q-4 14 0 28 M46 14 q4 14 0 28" fill="none" stroke="#fbbf24" stroke-width="2"/>
      </svg>`;
    case 'voltmeter':
      return `<svg viewBox="0 0 56 56" width="42" height="42" aria-hidden="true">
        <rect x="6" y="8" width="44" height="40" rx="7" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
        <rect x="11" y="14" width="34" height="16" rx="2" fill="#052e16" stroke="#10b981"/>
        <text x="28" y="25" text-anchor="middle" font-size="8" font-weight="700" font-family="JetBrains Mono,monospace" fill="#34d399">380V</text>
        <text x="28" y="42" text-anchor="middle" font-size="7" font-weight="700" fill="#7dd3fc">VOLT</text>
      </svg>`;
    case 'plc_mini':
      return `<svg viewBox="0 0 64 56" width="46" height="42" aria-hidden="true">
        <rect x="6" y="8" width="52" height="40" rx="5" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
        <rect x="12" y="14" width="22" height="16" rx="2" fill="#052e16" stroke="#10b981"/>
        <text x="23" y="25" text-anchor="middle" font-size="7" font-weight="700" font-family="JetBrains Mono,monospace" fill="#34d399">PLC</text>
        <circle cx="44" cy="18" r="2.5" fill="#10b981"/><circle cx="51" cy="18" r="2.5" fill="#38bdf8"/>
        <circle cx="44" cy="36" r="2.5" fill="#f59e0b"/><circle cx="51" cy="36" r="2.5" fill="#ef4444"/>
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
    const isRev = p.dir === 'REV';
    const outV = node.energized ? Math.round(380 * Math.max(0.25, hz / 50)) : 0;
    return `
      <div class="hw-vfd-face">
        <div class="hw-vfd-screen mono">
          <span data-role="vfd-hz">${hz.toFixed(1)} Hz</span>
          <span data-role="vfd-v" style="font-size:10px; color:#7dd3fc;">${outV}V</span>
          <span data-role="vfd-st" style="color:${node.energized ? '#34d399' : '#94a3b8'};">${node.energized ? (isRev ? 'REV' : 'RUN') : 'STOP'}</span>
        </div>
        <input type="range" class="hw-pot-slider" data-role="vfd-slider" min="5" max="50" step="1" value="${hz}" title="تغيير التردد (Hz)">
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px; margin-top:3px;">
          <button type="button" class="ol-btn ${p.runEnabled ? 'reset' : 'trip'}" data-role="vfd-run">
            ${p.runEnabled ? '▶ ON' : '⏹ OFF'}
          </button>
          <button type="button" class="ol-btn" data-role="vfd-dir" style="background:#1e3a8a; color:#bfdbfe; border-color:#3b82f6;">
            ${isRev ? '↺ REV' : '↻ FWD'}
          </button>
        </div>
      </div>
    `;
  }
  if (node.type === 'generator_3p') {
    const running = Boolean(p.running) && node.fault !== 'burned';
    const vOut = running ? (Number(p.voltageLL) || 380) : 0;
    const hz = running ? (Number(p.freqHz) || 50) : 0;
    return `
      <div class="hw-gen-face">
        <div class="hw-gen-top">
          <div class="hw-gen-rotor ${running ? 'spinning' : ''}" data-role="gen-rotor">
            <svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true">
              <circle cx="32" cy="32" r="28" fill="#0f172a" stroke="#2dd4bf" stroke-width="3"/>
              <g stroke="#fbbf24" stroke-width="3.5" stroke-linecap="round">
                <line x1="32" y1="10" x2="32" y2="54"/>
                <line x1="10" y1="32" x2="54" y2="32"/>
                <line x1="16" y1="16" x2="48" y2="48" stroke="#38bdf8" stroke-width="2.5"/>
                <line x1="48" y1="16" x2="16" y2="48" stroke="#38bdf8" stroke-width="2.5"/>
              </g>
              <circle cx="32" cy="32" r="7" fill="#0f766e" stroke="#f8fafc" stroke-width="2"/>
            </svg>
          </div>
          <div class="hw-gen-lcd mono">
            <div data-role="gen-v" style="font-size:12px; font-weight:700; color:${running ? '#34d399' : '#94a3b8'};">${vOut}V · ${hz.toFixed(0)}Hz</div>
            <div data-role="gen-rpm" style="font-size:9.5px; color:#7dd3fc;">${running ? '1500 RPM · AVR OK' : '0 RPM · STANDBY'}</div>
          </div>
        </div>
        <button type="button" class="ol-btn ${running ? 'reset' : 'trip'}" data-role="gen-toggle" style="width:100%; margin-top:4px; font-weight:700;">
          ${running ? '● تشغيل المولد (ON) — اضغط للإيقاف' : '○ المولد متوقف (OFF) — اضغط للتشغيل'}
        </button>
      </div>
    `;
  }
  if (node.type === 'ats_switch') {
    const mode = p.mode || 'AUTO';
    const src = node.activeSource || 'NONE';
    return `
      <div class="hw-ats-face">
        <div class="hw-ats-status mono" data-role="ats-src">
          ${src === 'MAINS' ? '⚡ الشبكة MAINS' : src === 'GEN' ? '⚙ المولد GEN' : '○ لا يوجد مصدر'}
        </div>
        <div class="hw-sel-row">
          <button type="button" class="hw-sel-btn ${mode === 'MAINS' ? 'active' : ''}" data-ats-mode="MAINS">MAINS</button>
          <button type="button" class="hw-sel-btn ${mode === 'AUTO' ? 'active' : ''}" data-ats-mode="AUTO">AUTO</button>
          <button type="button" class="hw-sel-btn ${mode === 'GEN' ? 'active' : ''}" data-ats-mode="GEN">GEN</button>
        </div>
      </div>
    `;
  }
  if (node.type === 'transformer') {
    return `
      <div class="hw-elec-box">
        <div class="mono" style="font-size:10.5px; font-weight:700; color:#fbbf24;">${p.primaryV || 380}V → ${p.secondaryV || 220}V</div>
        <div class="hw-elec-tel mono" data-role="tr-out">SEC: ${(node.branchVoltageV || 0).toFixed(0)}V</div>
      </div>
    `;
  }
  if (node.type === 'rccb') {
    return `
      <div class="hw-mcb-face">
        <div class="hw-mcb-brand">
          <span>RCCB ${p.ratedCurrent || 40}A · ${p.sensitivityMa || 30}mA</span>
          <span class="hw-mcb-flag ${node.closed ? 'on' : 'off'}" data-role="mcb-flag">${node.closed ? 'I-ON' : 'TRIP'}</span>
        </div>
        <div style="display:flex; gap:5px; align-items:center; width:100%;">
          <button type="button" class="hw-mcb-lever ${node.closed ? 'on' : 'off'}" data-role="mcb-toggle" style="flex:1;"><span class="hw-lever-bar"></span></button>
          <button type="button" class="ol-btn trip" data-role="rccb-test" title="اختبار فصل التسريب الأرضي 30mA">T</button>
        </div>
      </div>
    `;
  }
  if (node.type === 'phase_relay') {
    return `
      <div class="hw-contactor-body">
        <div class="hw-brand-strip"><span>Phase Relay</span><span class="hw-tag-mini">L1-L2-L3</span></div>
        <div class="hw-plunger-row">
          <span class="hw-plunger-light ${node.energized ? 'on' : ''}" data-role="psr-led"></span>
          <div class="armature-indicator ${node.energized ? 'pulled' : ''}" data-role="psr-st">${node.energized ? '3Ø OK' : 'FAULT'}</div>
        </div>
      </div>
    `;
  }
  if (node.type === 'soft_starter') {
    const pct = Math.round(node.rampPct || 0);
    return `
      <div class="hw-vfd-face">
        <div class="hw-vfd-screen mono">
          <span data-role="ss-pct">${pct}% V</span>
          <span data-role="ss-st" style="color:${node.energized ? '#34d399' : '#94a3b8'};">${!node.energized ? 'STOP' : (pct >= 100 ? 'BYPASS' : 'RAMP')}</span>
        </div>
        <div class="timer-bar"><div class="timer-bar-fill" data-role="ss-bar" style="width:${pct}%"></div></div>
        <button type="button" class="ol-btn ${p.runEnabled ? 'reset' : 'trip'}" data-role="ss-run" style="width:100%; margin-top:3px;">
          ${p.runEnabled ? '▶ SOFT START ON' : '⏹ SOFT START OFF'}
        </button>
      </div>
    `;
  }
  if (node.type === 'limit_sw') {
    return `
      <div class="hw-elec-box">
        <button type="button" class="hw-prox-btn ${node.triggered ? 'active' : ''}" data-role="limit-toggle">
          <span>${node.triggered ? '● ذراع مضغوط (NO)' : '○ في الراحة (NC)'}</span>
        </button>
      </div>
    `;
  }
  if (node.type === 'buzzer') {
    return `
      <div class="hw-elec-box">
        <div class="hw-buzzer-beacon ${node.energized ? 'ringing' : ''}" data-role="buzzer-beacon">🔔</div>
        <div class="hw-elec-tel mono" data-role="elec-tel">${node.energized ? 'ALARM ON!' : 'SILENT'}</div>
      </div>
    `;
  }
  if (node.type === 'voltmeter') {
    return `
      <div class="hw-vfd-face" style="padding:5px 7px;">
        <div class="hw-vfd-screen mono" style="justify-content:center;">
          <span data-role="volt-val" style="font-size:13px; color:#38bdf8;">${(node.branchVoltageV || 0).toFixed(1)} V</span>
        </div>
      </div>
    `;
  }
  if (node.type === 'plc_mini') {
    const prog = p.program || 'LATCH';
    return `
      <div class="hw-plc-face">
        <div class="hw-plc-leds mono">
          <span class="plc-led ${node.energized ? 'on' : ''}" data-role="plc-pwr">PWR</span>
          <span class="plc-led ${node.plcI1 ? 'in' : ''}" data-role="plc-i1">I1</span>
          <span class="plc-led ${node.plcI2 ? 'in' : ''}" data-role="plc-i2">I2</span>
          <span class="plc-led ${node.plcQ1 ? 'out' : ''}" data-role="plc-q1">Q1</span>
          <span class="plc-led ${node.plcQ2 ? 'out' : ''}" data-role="plc-q2">Q2</span>
        </div>
        <div class="hw-sel-row">
          <button type="button" class="hw-sel-btn ${prog === 'LATCH' ? 'active' : ''}" data-plc-prog="LATCH">LATCH</button>
          <button type="button" class="hw-sel-btn ${prog === 'AND' ? 'active' : ''}" data-plc-prog="AND">AND</button>
          <button type="button" class="hw-sel-btn ${prog === 'OR' ? 'active' : ''}" data-plc-prog="OR">OR</button>
        </div>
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
            <svg viewBox="0 0 110 110" width="76" height="76" aria-hidden="true">
              <!-- Ribbed cast-iron industrial motor housing -->
              <circle cx="55" cy="55" r="50" fill="#1e293b" stroke="#64748b" stroke-width="4" stroke-dasharray="6 3"/>
              <!-- Copper Stator Windings Ring -->
              <circle cx="55" cy="55" r="41" fill="#0f172a" stroke="#d97706" stroke-width="4.5"/>
              <circle cx="55" cy="55" r="34" fill="#0b1220" stroke="#334155" stroke-width="1.5"/>
              <!-- Spinning Squirrel-Cage Cooling Fan & Shaft -->
              <g class="motor-rotor-blades" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round">
                <line x1="55" y1="22" x2="55" y2="88"/>
                <line x1="22" y1="55" x2="88" y2="55"/>
                <line x1="31" y1="31" x2="79" y2="79" stroke="#38bdf8" stroke-width="3"/>
                <line x1="79" y1="31" x2="31" y2="79" stroke="#38bdf8" stroke-width="3"/>
                <circle cx="55" cy="55" r="12" fill="#f59e0b" stroke="#0f172a" stroke-width="2.5"/>
                <circle cx="55" cy="55" r="4" fill="#0f172a"/>
              </g>
            </svg>
          </div>
          <div class="motor-readout" data-role="motor-readout">0 RPM · متوقف</div>
          <div class="hw-elec-tel mono" data-role="motor-vi">0V/ملف · 0.0A</div>
          <div class="motor-nameplate mono">${p.powerKw || 5.5}kW · ${p.ratedVoltage || 380}V · ${p.ratedCurrent || 11.2}A · R=${p.windingResistance || 25}Ω</div>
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
