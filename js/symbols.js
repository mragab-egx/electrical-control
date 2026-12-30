/**
 * Standard IEC 60617 Electrical SVG Symbols (pure geometric graphics)
 */

export function getElectricalSymbolSvg(type) {
  switch (type) {
    case 'contactor':
      return `<svg viewBox="0 0 80 80" fill="none" stroke="#13293d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="16" y1="10" x2="16" y2="26"/>
        <rect x="8" y="26" width="16" height="28" rx="2" fill="#fffbeb" stroke="#d97706"/>
        <line x1="16" y1="54" x2="16" y2="70"/>
        <text x="16" y="44" text-anchor="middle" font-size="9" font-family="JetBrains Mono,monospace" font-weight="700" fill="#92400e" stroke="none">KM</text>
        <line x1="25" y1="40" x2="46" y2="40" stroke-dasharray="3 3" stroke="#64748b" stroke-width="1.6"/>
        <line x1="48" y1="12" x2="48" y2="28"/>
        <line x1="48" y1="52" x2="48" y2="68"/>
        <line x1="48" y1="52" x2="41" y2="30"/>
        <line x1="65" y1="12" x2="65" y2="28"/>
        <line x1="65" y1="52" x2="65" y2="68"/>
        <line x1="65" y1="52" x2="58" y2="30"/>
      </svg>`;

    case 'overload':
      return `<svg viewBox="0 0 80 80" fill="none" stroke="#13293d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="22" y1="10" x2="22" y2="24"/>
        <polyline points="22,24 14,24 14,38 22,38 22,52 14,52 14,56 22,56" stroke="#dc2626"/>
        <line x1="22" y1="56" x2="22" y2="70"/>
        <line x1="24" y1="40" x2="46" y2="40" stroke-dasharray="3 3" stroke="#64748b" stroke-width="1.6"/>
        <line x1="56" y1="12" x2="56" y2="30"/>
        <line x1="56" y1="30" x2="63" y2="30"/>
        <line x1="56" y1="52" x2="61" y2="27" stroke="#059669"/>
        <line x1="56" y1="52" x2="56" y2="68"/>
        <text x="64" y="21" font-size="8.5" font-family="JetBrains Mono,monospace" font-weight="700" fill="#13293d" stroke="none">95</text>
        <text x="64" y="65" font-size="8.5" font-family="JetBrains Mono,monospace" font-weight="700" fill="#13293d" stroke="none">96</text>
      </svg>`;

    case 'pushbutton':
    case 'pb_start':
      return `<svg viewBox="0 0 80 80" fill="none" stroke="#13293d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="48" y1="10" x2="48" y2="28"/>
        <line x1="48" y1="54" x2="48" y2="70"/>
        <line x1="48" y1="54" x2="36" y2="29" stroke="#059669" stroke-width="2.8"/>
        <line x1="16" y1="41" x2="41" y2="41" stroke-dasharray="3 3" stroke="#64748b" stroke-width="1.7"/>
        <path d="M16 32 L11 32 L11 50 L16 50" stroke="#059669" stroke-width="2.6"/>
        <text x="58" y="22" font-size="9" font-family="JetBrains Mono,monospace" font-weight="700" fill="#059669" stroke="none">NO</text>
      </svg>`;

    case 'pb_stop':
      return `<svg viewBox="0 0 80 80" fill="none" stroke="#13293d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="48" y1="10" x2="48" y2="30"/>
        <line x1="48" y1="30" x2="56" y2="30"/>
        <line x1="48" y1="54" x2="48" y2="70"/>
        <line x1="48" y1="54" x2="54" y2="27" stroke="#dc2626" stroke-width="2.8"/>
        <line x1="16" y1="41" x2="49" y2="41" stroke-dasharray="3 3" stroke="#64748b" stroke-width="1.7"/>
        <path d="M16 32 L11 32 L11 50 L16 50" stroke="#dc2626" stroke-width="2.6"/>
        <text x="58" y="22" font-size="9" font-family="JetBrains Mono,monospace" font-weight="700" fill="#dc2626" stroke="none">NC</text>
      </svg>`;

    case 'motor':
      return `<svg viewBox="0 0 80 80" fill="none" stroke="#13293d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="28" y1="8" x2="28" y2="22" stroke="#dc2626"/>
        <line x1="40" y1="8" x2="40" y2="18" stroke="#d97706"/>
        <line x1="52" y1="8" x2="52" y2="22" stroke="#2563eb"/>
        <circle cx="40" cy="44" r="24" fill="#f8fafc" stroke="#13293d" stroke-width="2.6"/>
        <text x="40" y="45" text-anchor="middle" font-size="18" font-family="JetBrains Mono,monospace" font-weight="700" fill="#13293d" stroke="none">M</text>
        <text x="40" y="59" text-anchor="middle" font-size="10.5" font-family="JetBrains Mono,monospace" font-weight="700" fill="#059669" stroke="none">3~</text>
      </svg>`;

    case 'sensor':
      return `<svg viewBox="0 0 80 80" fill="none" stroke="#13293d" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polygon points="40,12 68,40 40,68 12,40" fill="#f8fafc"/>
        <line x1="26" y1="40" x2="54" y2="40" stroke="#0284c7" stroke-width="2.4"/>
        <line x1="33" y1="31" x2="33" y2="49" stroke="#0284c7"/>
        <line x1="47" y1="31" x2="47" y2="49" stroke="#0284c7"/>
        <text x="40" y="28" text-anchor="middle" font-size="8" font-family="JetBrains Mono,monospace" font-weight="700" fill="#13293d" stroke="none">PNP</text>
      </svg>`;

    case 'relay':
      return `<svg viewBox="0 0 80 80" fill="none" stroke="#13293d" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="18" y1="10" x2="18" y2="26"/>
        <rect x="9" y="26" width="18" height="28" rx="2" fill="#f1f5f9"/>
        <line x1="18" y1="54" x2="18" y2="70"/>
        <text x="18" y="44" text-anchor="middle" font-size="9" font-family="JetBrains Mono,monospace" font-weight="700" fill="#13293d" stroke="none">CR</text>
        <line x1="28" y1="40" x2="47" y2="40" stroke-dasharray="3 3" stroke="#64748b"/>
        <line x1="56" y1="54" x2="56" y2="68"/>
        <line x1="49" y1="14" x2="49" y2="30"/>
        <line x1="65" y1="14" x2="65" y2="30"/>
        <line x1="56" y1="54" x2="50" y2="29" stroke="#0284c7"/>
      </svg>`;

    case 'timer':
      return `<svg viewBox="0 0 80 80" fill="none" stroke="#13293d" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="22" y1="10" x2="22" y2="24"/>
        <rect x="10" y="24" width="24" height="32" rx="2" fill="#fffbeb"/>
        <line x1="10" y1="24" x2="34" y2="56" stroke="#d97706"/>
        <line x1="34" y1="24" x2="10" y2="56" stroke="#d97706"/>
        <line x1="22" y1="56" x2="22" y2="70"/>
        <circle cx="56" cy="40" r="14" fill="#f8fafc"/>
        <polyline points="56,32 56,40 62,43" stroke="#d97706" stroke-width="2.2"/>
      </svg>`;

    case 'vfd':
      return `<svg viewBox="0 0 80 80" fill="none" stroke="#13293d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="10" y="12" width="60" height="56" rx="5" fill="#eef6ff" stroke="#1d4ed8"/>
        <line x1="20" y1="12" x2="20" y2="4"/><line x1="40" y1="12" x2="40" y2="4"/><line x1="60" y1="12" x2="60" y2="4"/>
        <line x1="20" y1="68" x2="20" y2="76"/><line x1="40" y1="68" x2="40" y2="76"/><line x1="60" y1="68" x2="60" y2="76"/>
        <rect x="18" y="24" width="44" height="16" rx="2" fill="#dbeafe" stroke="#1d4ed8"/>
        <text x="40" y="36" text-anchor="middle" font-size="10" font-family="JetBrains Mono,monospace" font-weight="700" fill="#1d4ed8" stroke="none">VFD</text>
        <path d="M24 54 q6 -10 12 0 t12 0 t10 0" stroke="#059669" stroke-width="2"/>
        <circle cx="24" cy="62" r="2.2" fill="#059669" stroke="none"/>
      </svg>`;

    case 'encoder':
      return `<svg viewBox="0 0 80 80" fill="none" stroke="#13293d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="34" cy="40" r="18" fill="#f1f5f9"/>
        <circle cx="34" cy="40" r="4" fill="#13293d" stroke="none"/>
        <line x1="34" y1="22" x2="34" y2="30"/>
        <line x1="34" y1="50" x2="34" y2="58"/>
        <line x1="16" y1="40" x2="24" y2="40"/>
        <line x1="44" y1="40" x2="52" y2="40"/>
        <line x1="54" y1="30" x2="74" y2="30" stroke="#2563eb"/>
        <line x1="54" y1="40" x2="74" y2="40" stroke="#dc2626"/>
        <line x1="54" y1="50" x2="74" y2="50" stroke="#059669"/>
        <text x="60" y="26" font-size="7" font-family="JetBrains Mono,monospace" fill="#2563eb" stroke="none">A</text>
        <text x="60" y="56" font-size="7" font-family="JetBrains Mono,monospace" fill="#059669" stroke="none">B</text>
      </svg>`;

    case 'generator':
      return `<svg viewBox="0 0 80 80" fill="none" stroke="#13293d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="40" cy="42" r="20" fill="#fff7ed" stroke="#d97706"/>
        <text x="40" y="49" text-anchor="middle" font-size="15" font-family="JetBrains Mono,monospace" font-weight="700" fill="#d97706" stroke="none">G</text>
        <path d="M22 18 h36" stroke="#d97706"/>
        <path d="M28 18 v-6 M52 18 v-6"/>
        <line x1="40" y1="62" x2="40" y2="72"/>
        <line x1="20" y1="42" x2="8" y2="42"/>
        <path d="M60 34 l4 4 l-4 4" stroke="#059669"/>
      </svg>`;

    case 'plc':
      return `<svg viewBox="0 0 80 80" fill="none" stroke="#13293d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="12" y="18" width="56" height="44" rx="4" fill="#eef2f6" stroke="#2c4f6e"/>
        <rect x="18" y="24" width="18" height="32" rx="2" fill="#dbeafe" stroke="#2563eb"/>
        <rect x="44" y="24" width="18" height="32" rx="2" fill="#dcfce7" stroke="#059669"/>
        <line x1="22" y1="30" x2="32" y2="30" stroke="#2563eb"/>
        <line x1="22" y1="36" x2="32" y2="36" stroke="#2563eb"/>
        <line x1="22" y1="42" x2="32" y2="42" stroke="#2563eb"/>
        <line x1="22" y1="48" x2="32" y2="48" stroke="#2563eb"/>
        <line x1="48" y1="30" x2="58" y2="30" stroke="#059669"/>
        <line x1="48" y1="36" x2="58" y2="36" stroke="#059669"/>
        <line x1="48" y1="42" x2="58" y2="42" stroke="#059669"/>
        <line x1="48" y1="48" x2="58" y2="48" stroke="#059669"/>
        <text x="33" y="72" font-size="8" font-family="JetBrains Mono,monospace" fill="#2c4f6e" stroke="none">PLC</text>
      </svg>`;

    case 'breaker':
    case 'mcb':
      return `<svg viewBox="0 0 80 80" fill="none" stroke="#13293d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="24" y="10" width="32" height="60" rx="4" fill="#f8fafc" stroke="#dc2626"/>
        <line x1="40" y1="2" x2="40" y2="10"/>
        <line x1="40" y1="70" x2="40" y2="78"/>
        <line x1="40" y1="20" x2="40" y2="34"/>
        <line x1="40" y1="34" x2="52" y2="22" stroke="#dc2626" stroke-width="2.8"/>
        <circle cx="40" cy="34" r="2.2" fill="#13293d" stroke="none"/>
        <text x="40" y="58" text-anchor="middle" font-size="9" font-family="JetBrains Mono,monospace" font-weight="700" fill="#dc2626" stroke="none">QF</text>
      </svg>`;

    case 'prox':
    case 'proximity':
      return `<svg viewBox="0 0 80 80" fill="none" stroke="#13293d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="22" y="14" width="16" height="52" rx="4" fill="#ecfdf5" stroke="#059669"/>
        <line x1="30" y1="14" x2="30" y2="4"/>
        <line x1="30" y1="66" x2="30" y2="76"/>
        <path d="M42 26 q10 8 0 16" stroke="#059669" stroke-width="2"/>
        <path d="M48 22 q16 14 0 28" stroke="#059669" stroke-width="1.6" stroke-dasharray="3 3"/>
        <rect x="60" y="30" width="10" height="16" rx="1.5" fill="#cbd5e1" stroke="#475569"/>
      </svg>`;

    case 'power':
    default:
      return `<svg viewBox="0 0 80 80" fill="none" stroke="#13293d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="10" y="16" width="60" height="48" rx="7" fill="#fef3c7" stroke="#d97706"/>
        <path d="M43 24 L31 43 H41 L37 56 L49 37 H39 L43 24Z" fill="#d97706" stroke="none"/>
      </svg>`;
  }
}
