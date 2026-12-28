/**
 * Realistic Industrial DIN-Rail Hardware SVGs (Real Parts Mode)
 * + Clean IEC 60617 Symbols (Schematic Mode)
 * Pure vector SVG — razor sharp at any zoom level and 100% offline PWA friendly.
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

    case 'mcb_3p':
      return `<svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true">
        <rect x="8" y="4" width="48" height="56" rx="4" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/>
        <line x1="24" y1="4" x2="24" y2="60" stroke="#cbd5e1" stroke-width="1.5"/>
        <line x1="40" y1="4" x2="40" y2="60" stroke="#cbd5e1" stroke-width="1.5"/>
        <rect x="10" y="12" width="44" height="7" fill="#16a34a" rx="1"/>
        <text x="32" y="17.5" text-anchor="middle" font-size="5.5" font-weight="700" font-family="JetBrains Mono,monospace" fill="#fff">iC60N 3P</text>
        <rect x="13" y="29" width="38" height="11" rx="2" fill="#0f172a"/>
        <rect x="15" y="31" width="34" height="4" rx="1" fill="#334155"/>
        <rect x="16" y="23" width="8" height="4" fill="#16a34a"/>
        <rect x="28" y="23" width="8" height="4" fill="#16a34a"/>
        <rect x="40" y="23" width="8" height="4" fill="#16a34a"/>
      </svg>`;

    case 'mcb_1p':
      return `<svg viewBox="0 0 44 64" width="34" height="46" aria-hidden="true">
        <rect x="10" y="4" width="24" height="56" rx="4" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/>
        <rect x="12" y="12" width="20" height="7" fill="#0284c7" rx="1"/>
        <text x="22" y="17.5" text-anchor="middle" font-size="5.5" font-weight="700" font-family="JetBrains Mono,monospace" fill="#fff">1P C10</text>
        <rect x="15" y="23" width="14" height="4" fill="#16a34a"/>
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
        <circle cx="18" cy="51" r="3" fill="#cbd5e1"/><circle cx="32" cy="51" r="3" fill="#cbd5e1"/><circle cx="46" cy="51" r="3" fill="#cbd5e1"/>
      </svg>`;

    case 'ol_power':
    case 'ol_contact':
      return `<svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true">
        <rect x="8" y="6" width="48" height="52" rx="5" fill="#1e293b" stroke="#475569" stroke-width="2"/>
        <circle cx="24" cy="28" r="9" fill="#f8fafc" stroke="#64748b" stroke-width="1.5"/>
        <line x1="24" y1="28" x2="29" y2="23" stroke="#dc2626" stroke-width="2"/>
        <rect x="38" y="20" width="12" height="8" rx="2" fill="#dc2626"/>
        <rect x="38" y="31" width="12" height="8" rx="2" fill="#0284c7"/>
        <text x="32" y="50" text-anchor="middle" font-size="6.5" font-weight="700" font-family="JetBrains Mono,monospace" fill="#94a3b8">LRD 95/96</text>
      </svg>`;

    case 'pb_start':
      return `<svg viewBox="0 0 56 56" width="42" height="42" aria-hidden="true">
        <rect x="6" y="6" width="44" height="44" rx="9" fill="#334155" stroke="#64748b" stroke-width="2"/>
        <circle cx="28" cy="28" r="16" fill="#cbd5e1"/>
        <circle cx="28" cy="28" r="12.5" fill="#10b981" stroke="#047857" stroke-width="2"/>
        <text x="28" y="31" text-anchor="middle" font-size="8" font-weight="700" font-family="JetBrains Mono,monospace" fill="#fff">I</text>
      </svg>`;

    case 'pb_stop':
      return `<svg viewBox="0 0 56 56" width="42" height="42" aria-hidden="true">
        <rect x="6" y="6" width="44" height="44" rx="9" fill="#334155" stroke="#64748b" stroke-width="2"/>
        <circle cx="28" cy="28" r="16" fill="#cbd5e1"/>
        <circle cx="28" cy="28" r="12.5" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
        <text x="28" y="31" text-anchor="middle" font-size="8" font-weight="700" font-family="JetBrains Mono,monospace" fill="#fff">O</text>
      </svg>`;

    case 'motor':
    default:
      return `<svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true">
        <rect x="10" y="14" width="44" height="36" rx="7" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
        <line x1="16" y1="22" x2="48" y2="22" stroke="#64748b" stroke-width="2"/>
        <line x1="16" y1="30" x2="48" y2="30" stroke="#64748b" stroke-width="2"/>
        <line x1="16" y1="38" x2="48" y2="38" stroke="#64748b" stroke-width="2"/>
        <rect x="22" y="6" width="20" height="10" rx="2" fill="#475569" stroke="#cbd5e1"/>
        <circle cx="32" cy="32" r="11" fill="#0f172a" stroke="#f59e0b" stroke-width="2"/>
        <text x="32" y="36" text-anchor="middle" font-size="10" font-weight="700" font-family="JetBrains Mono,monospace" fill="#fff">M3~</text>
      </svg>`;
  }
}

export function getRealHardwareBody(node, isSchematic) {
  if (isSchematic) {
    return getSchematicBody(node);
  }

  switch (node.type) {
    case 'power_3p':
      return `
        <div class="hw-source-3p">
          <span class="hw-badge-dark">3Ø 380V AC</span>
          <div class="hw-dots">
            <span class="hw-dot" style="background:#dc2626"></span>
            <span class="hw-dot" style="background:#eab308"></span>
            <span class="hw-dot" style="background:#2563eb"></span>
          </div>
        </div>
      `;

    case 'rail_l':
      return `<div class="hw-source-1p live"><span class="hw-socket-ring red"></span><span>1Ø · 220V L</span></div>`;

    case 'rail_n':
      return `<div class="hw-source-1p neutral"><span class="hw-socket-ring blue"></span><span>Neutral N</span></div>`;

    case 'mcb_3p':
    case 'mcb_1p':
      return `
        <div class="hw-mcb-face">
          <div class="hw-mcb-brand">
            <span>${node.type === 'mcb_3p' ? 'iC60N 3P · C16' : 'iC60N 1P · C10'}</span>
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
          <div class="hw-brand-strip"><span>COIL 220V~</span><span class="hw-tag-mini">${node.tag || 'KM1'}</span></div>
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
          <div class="hw-ol-dial" title="ضبط التيار 9–13A"><span>10A</span></div>
          <div class="ol-controls dark">
            <span class="ol-led ${node.tripped ? 'tripped' : ''}" data-role="ol-led"></span>
            <button type="button" class="ol-btn trip" data-role="ol-trip">TEST</button>
            <button type="button" class="ol-btn reset" data-role="ol-reset">RESET</button>
          </div>
        </div>
      `;

    case 'pb_start':
      return `
        <button type="button" class="pb-actuator start realistic" data-role="pb">
          <span>${node.label}</span>
          <small>NO 3-4</small>
        </button>
      `;

    case 'pb_stop':
      return `
        <button type="button" class="pb-actuator stop realistic" data-role="pb">
          <span>${node.label}</span>
          <small>NC 1-2</small>
        </button>
      `;

    case 'motor':
      return `
        <div class="motor-face realistic">
          <div class="motor-rotor-wrap" data-role="motor-rotor">
            <svg viewBox="0 0 100 100" width="72" height="72" aria-hidden="true">
              <circle cx="50" cy="50" r="45" fill="#1e293b" stroke="#64748b" stroke-width="4"/>
              <circle cx="50" cy="50" r="36" fill="#0f172a" stroke="#475569" stroke-width="2"/>
              <g class="motor-rotor-blades" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round">
                <line x1="50" y1="18" x2="50" y2="82"/>
                <line x1="18" y1="50" x2="82" y2="50"/>
                <line x1="27" y1="27" x2="73" y2="73" stroke="#94a3b8" stroke-width="3"/>
                <line x1="73" y1="27" x2="27" y2="73" stroke="#94a3b8" stroke-width="3"/>
                <circle cx="50" cy="50" r="10" fill="#f59e0b" stroke="#0f172a" stroke-width="2.5"/>
              </g>
            </svg>
          </div>
          <div class="motor-readout" data-role="motor-readout">0 RPM · متوقف</div>
        </div>
      `;

    default:
      return '';
  }
}

function getSchematicBody(node) {
  if (node.type === 'mcb_3p' || node.type === 'mcb_1p') {
    return `
      <div class="iec-contact-box">
        <span class="mono" style="font-size:11px;">Q · ${node.type === 'mcb_3p' ? '3P' : '1P'}</span>
        <button type="button" class="btn btn-sm ${node.closed ? 'btn-primary' : ''}" data-role="mcb-toggle" style="padding:2px 8px; font-size:10.5px;">
          <span data-role="mcb-flag">${node.closed ? 'ON' : 'OFF'}</span>
        </button>
      </div>
    `;
  }
  if (node.type === 'power_3p') return `<div class="mod-caption power">L1 · L2 · L3 (380V~)</div>`;
  if (node.type === 'rail_l') return `<div class="mod-caption live">L (220V~)</div>`;
  if (node.type === 'rail_n') return `<div class="mod-caption neutral">N (0V)</div>`;
  if (node.type === 'pb_start') {
    return `<button type="button" class="pb-actuator start" data-role="pb"><span>${node.label}</span><small>NO 3-4</small></button>`;
  }
  if (node.type === 'pb_stop') {
    return `<button type="button" class="pb-actuator stop" data-role="pb"><span>${node.label}</span><small>NC 1-2</small></button>`;
  }
  if (node.type === 'km_power') {
    return `<div class="iec-contact-box"><span class="iec-poles">⏊ ⏊ ⏊</span><span class="armature-indicator ${node.energized ? 'pulled' : ''}" data-role="km-armature">${node.energized ? 'CLOSED' : 'OPEN'}</span></div>`;
  }
  if (node.type === 'km_coil') {
    return `<div class="iec-coil-box"><div class="coil-symbol">A1 ─ [ ${node.tag || node.label} ] ─ A2</div><div class="armature-indicator ${node.energized ? 'pulled' : ''}" data-role="km-armature">${node.energized ? 'ON' : 'OFF'}</div></div>`;
  }
  if (node.type === 'aux_no') {
    return `<div class="iec-aux-box"><span class="mono" style="font-size:10px;">NO 13-14</span><span class="armature-indicator ${node.energized ? 'pulled' : ''}" data-role="aux-state">${node.energized ? 'CLOSED' : 'OPEN'}</span></div>`;
  }
  if (node.type === 'aux_nc') {
    return `<div class="iec-aux-box"><span class="mono" style="font-size:10px;">NC 21-22</span><span class="armature-indicator ${!node.energized ? 'pulled' : ''}" data-role="aux-state">${!node.energized ? 'CLOSED' : 'OPEN'}</span></div>`;
  }
  if (node.type === 'ol_power' || node.type === 'ol_contact') {
    return `<div class="ol-controls"><span class="ol-led ${node.tripped ? 'tripped' : ''}" data-role="ol-led"></span><button type="button" class="ol-btn trip" data-role="ol-trip">TEST</button><button type="button" class="ol-btn reset" data-role="ol-reset">RESET</button></div>`;
  }
  if (node.type === 'motor') {
    return `
      <div class="motor-face">
        <div class="motor-rotor-wrap" data-role="motor-rotor">
          <svg viewBox="0 0 100 100" width="70" height="70" aria-hidden="true">
            <circle cx="50" cy="50" r="44" fill="#f1f5f9" stroke="#13293d" stroke-width="5"/>
            <g class="motor-rotor-blades" stroke="#13293d" stroke-width="4" stroke-linecap="round">
              <line x1="50" y1="18" x2="50" y2="82"/><line x1="18" y1="50" x2="82" y2="50"/>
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
