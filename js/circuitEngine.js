import { MNANetwork, cSub, cAbs, cScale } from './mnaSolver.js';

/**
 * Parameterized Numerical Circuit Engine v4.0
 * - Built on Complex Modified Nodal Analysis (mnaSolver.js)
 * - Every node has a real/complex voltage V, every branch has resistance R, current I = ΔV / R
 * - Supports Industrial Classic Control (6-terminal Motor U1/V1/W1 + U2/V2/W2, On-Delay Timer KT,
 *   Contactors KM, Overload OL, MCB 3P/1P) AND all 10 Electronic Components (Resistor, Capacitor,
 *   Diode, LED, NPN Transistor, Relay, IC 7805/7812, Inductor, Fuse, Potentiometer + DC Source)
 * - Supports 2-Probe Multimeter (Voltmeter + De-energized 1V-Test-Source Ohmmeter/Continuity)
 * - Supports Parametric Fault Injection (open resistor, shorted capacitor, reversed diode, burned coil, blown fuse, open wire, tripped OL)
 */

const PHASE_L1 = { re: 220, im: 0 };
const PHASE_L2 = { re: -110, im: -190.5255888 }; // 220 ∠ -120° -> |L1-L2| = 381.05 V
const PHASE_L3 = { re: -110, im: 190.5255888 };  // 220 ∠ +120°
const PHASE_L_CTRL = { re: 220, im: 0 };
const ZERO_C = { re: 0, im: 0 };

const R_CLOSED = 0.05;
const R_OPEN = 1e8;
const R_WIRE = 0.02;

export const NODE_CATALOG = {
  // === Industrial Power & Sources ===
  power_3p: {
    type: 'power_3p', zone: 'power', category: 'sources',
    nameAr: 'مصدر 3 فاز', nameEn: '3Ø Supply (380V)',
    defaultPrefix: '3Ø', width: 174, topPins: [], bottomPins: ['L1', 'L2', 'L3'],
    defaultParams: { voltageLL: 380 }
  },
  rail_l: {
    type: 'rail_l', zone: 'control', category: 'sources',
    nameAr: 'مصدر 1 فاز L', nameEn: '1Ø Source (220V L)',
    defaultPrefix: 'L', width: 128, topPins: [], bottomPins: ['L'],
    defaultParams: { voltage: 220 }
  },
  rail_n: {
    type: 'rail_n', zone: 'control', category: 'sources',
    nameAr: 'نيوترال N', nameEn: 'Neutral N (0V)',
    defaultPrefix: 'N', width: 128, topPins: ['N'], bottomPins: [],
    defaultParams: {}
  },
  dc_source: {
    type: 'dc_source', zone: 'control', category: 'sources',
    nameAr: 'مصدر جهد DC', nameEn: 'DC Supply (+V / GND)',
    defaultPrefix: 'DC', width: 140, topPins: ['+'], bottomPins: ['-'],
    defaultParams: { voltage: 12 }
  },

  // === Breakers & Protection ===
  mcb_3p: {
    type: 'mcb_3p', zone: 'power', category: 'breakers',
    nameAr: 'قاطع 3 فاز iC60N', nameEn: 'MCB 3P iC60N',
    defaultPrefix: 'Q', width: 174, topPins: ['1', '3', '5'], bottomPins: ['2', '4', '6'],
    defaultParams: { ratedCurrent: 32 }
  },
  mcb_1p: {
    type: 'mcb_1p', zone: 'control', category: 'breakers',
    nameAr: 'قاطع تحكم 1P', nameEn: 'MCB 1P C10',
    defaultPrefix: 'QF', width: 136, topPins: ['1'], bottomPins: ['2'],
    defaultParams: { ratedCurrent: 10 }
  },
  ol_power: {
    type: 'ol_power', zone: 'power', category: 'breakers',
    nameAr: 'أوفرلود قوى', nameEn: 'Overload Thermal 1-6',
    defaultPrefix: 'OL', defaultTag: 'OL1', width: 174, topPins: ['1', '3', '5'], bottomPins: ['2', '4', '6'],
    defaultParams: { tripCurrent: 28, heaterResistance: 0.08 }
  },
  ol_contact: {
    type: 'ol_contact', zone: 'control', category: 'breakers',
    nameAr: 'أوفرلود 95/96', nameEn: 'Overload NC 95/96',
    defaultPrefix: 'OL', defaultTag: 'OL1', width: 146, topPins: ['95'], bottomPins: ['96'],
    defaultParams: {}
  },

  // === Contactors & Timers ===
  km_power: {
    type: 'km_power', zone: 'power', category: 'contactors',
    nameAr: 'قوى كونتاكتور 3P', nameEn: 'LC1D Power 3P',
    defaultPrefix: 'KM', defaultTag: 'KM1', width: 174, topPins: ['L1', 'L2', 'L3'], bottomPins: ['T1', 'T2', 'T3'],
    defaultParams: { contactResistance: 0.05 }
  },
  km_coil: {
    type: 'km_coil', zone: 'control', category: 'contactors',
    nameAr: 'ملف كونتاكتور', nameEn: 'LC1D Coil A1/A2',
    defaultPrefix: 'KM', defaultTag: 'KM1', width: 146, topPins: ['A1'], bottomPins: ['A2'],
    defaultParams: { coilResistance: 1200, ratedVoltage: 220 }
  },
  aux_no: {
    type: 'aux_no', zone: 'control', category: 'contactors',
    nameAr: 'مساعدة سيلف هولد', nameEn: 'Aux NO 13-14',
    defaultPrefix: 'KM', defaultTag: 'KM1', width: 148, topPins: ['13'], bottomPins: ['14'],
    defaultParams: {}
  },
  aux_nc: {
    type: 'aux_nc', zone: 'control', category: 'contactors',
    nameAr: 'مساعدة إنترلك', nameEn: 'Aux NC 21-22',
    defaultPrefix: 'KM', defaultTag: 'KM2', width: 148, topPins: ['21'], bottomPins: ['22'],
    defaultParams: {}
  },
  timer_coil: {
    type: 'timer_coil', zone: 'control', category: 'contactors',
    nameAr: 'ملف تايمر On-Delay', nameEn: 'Timer Coil KT (TON)',
    defaultPrefix: 'KT', defaultTag: 'KT1', width: 152, topPins: ['A1'], bottomPins: ['A2'],
    defaultParams: { delaySec: 3.5, coilResistance: 2200, ratedVoltage: 220 }
  },
  timer_nc: {
    type: 'timer_nc', zone: 'control', category: 'contactors',
    nameAr: 'نقطة تايمر NC 15/16', nameEn: 'Timer NC 15-16',
    defaultPrefix: 'KT', defaultTag: 'KT1', width: 148, topPins: ['15'], bottomPins: ['16'],
    defaultParams: {}
  },
  timer_no: {
    type: 'timer_no', zone: 'control', category: 'contactors',
    nameAr: 'نقطة تايمر NO 15/18', nameEn: 'Timer NO 15-18',
    defaultPrefix: 'KT', defaultTag: 'KT1', width: 148, topPins: ['15'], bottomPins: ['18'],
    defaultParams: {}
  },

  // === Controls & 6-Terminal Motor ===
  pb_start: {
    type: 'pb_start', zone: 'control', category: 'controls',
    nameAr: 'بوش تشغيل NO', nameEn: 'Start PB (NO)',
    defaultPrefix: 'START', width: 128, topPins: ['3'], bottomPins: ['4'],
    defaultParams: {}
  },
  pb_stop: {
    type: 'pb_stop', zone: 'control', category: 'controls',
    nameAr: 'بوش إيقاف NC', nameEn: 'Stop PB (NC)',
    defaultPrefix: 'STOP', width: 128, topPins: ['1'], bottomPins: ['2'],
    defaultParams: {}
  },
  motor: {
    type: 'motor', zone: 'power', category: 'controls',
    nameAr: 'موتور 3 فاز (6 أطراف)', nameEn: '3~ Motor (U1-W2)',
    defaultPrefix: 'M', width: 192, topPins: ['U1', 'V1', 'W1'], bottomPins: ['U2', 'V2', 'W2'],
    defaultParams: { windingResistance: 25, ratedVoltage: 380, powerKw: 5.5, ratedCurrent: 11.2, cosPhi: 0.85 }
  },
  estop: {
    type: 'estop', zone: 'control', category: 'controls',
    nameAr: 'إيقاف طوارئ E-Stop', nameEn: 'Emergency Stop (NC)',
    defaultPrefix: 'ES', width: 132, topPins: ['11'], bottomPins: ['12'],
    defaultParams: {}
  },
  lamp: {
    type: 'lamp', zone: 'control', category: 'controls',
    nameAr: 'لمبة بيان (Pilot Lamp)', nameEn: 'Pilot Lamp (X1/X2)',
    defaultPrefix: 'H', width: 126, topPins: ['X1'], bottomPins: ['X2'],
    defaultParams: { color: 'green', lampResistance: 2400, ratedVoltage: 220 }
  },
  selector: {
    type: 'selector', zone: 'control', category: 'controls',
    nameAr: 'سلكتور MAN/0/AUTO', nameEn: 'Selector Switch',
    defaultPrefix: 'SA', width: 152, topPins: ['COM'], bottomPins: ['MAN', 'AUTO'],
    defaultParams: { mode: 'MAN' }
  },
  sensor_prox: {
    type: 'sensor_prox', zone: 'control', category: 'controls',
    nameAr: 'سينسور تقاربي (Prox)', nameEn: 'Proximity Sensor NO',
    defaultPrefix: 'S', width: 146, topPins: ['1'], bottomPins: ['4'],
    defaultParams: {}
  },
  float_sw: {
    type: 'float_sw', zone: 'control', category: 'controls',
    nameAr: 'عوامة خزان ميه', nameEn: 'Tank Float Switch',
    defaultPrefix: 'FS', width: 158, topPins: ['COM'], bottomPins: ['NO', 'NC'],
    defaultParams: { waterLevel: 35 }
  },
  vfd: {
    type: 'vfd', zone: 'power', category: 'contactors',
    nameAr: 'إنفرتر VFD (سرعة متغيرة)', nameEn: 'VFD Inverter (Hz)',
    defaultPrefix: 'VFD', width: 204, topPins: ['L1', 'L2', 'L3', 'RUN'], bottomPins: ['U', 'V', 'W'],
    defaultParams: { freqHz: 50, maxFreqHz: 50, runEnabled: true, dir: 'FWD' }
  },
  ammeter: {
    type: 'ammeter', zone: 'power', category: 'breakers',
    nameAr: 'أميتر قياس تيار (A)', nameEn: 'Panel Ammeter (A)',
    defaultPrefix: 'A', width: 140, topPins: ['IN'], bottomPins: ['OUT'],
    defaultParams: { maxScaleA: 30 }
  },
  voltmeter: {
    type: 'voltmeter', zone: 'power', category: 'breakers',
    nameAr: 'فولتميتر رقمي (V)', nameEn: 'Panel Voltmeter (V)',
    defaultPrefix: 'V', width: 144, topPins: ['V+'], bottomPins: ['V-'],
    defaultParams: { maxScaleV: 450 }
  },
  generator_3p: {
    type: 'generator_3p', zone: 'power', category: 'sources',
    nameAr: 'مولد كهرباء 3 فاز (ديزل + AVR)', nameEn: '3Ø Diesel Generator + AVR',
    defaultPrefix: 'GEN', width: 214, topPins: [], bottomPins: ['L1', 'L2', 'L3', 'N'],
    defaultParams: { voltageLL: 380, freqHz: 50, running: true }
  },
  ats_switch: {
    type: 'ats_switch', zone: 'power', category: 'sources',
    nameAr: 'مفتاح تحويل أوتوماتيك ATS', nameEn: 'Auto Transfer Switch (ATS)',
    defaultPrefix: 'ATS', width: 236, topPins: ['M1', 'M2', 'M3', 'G1', 'G2', 'G3'], bottomPins: ['T1', 'T2', 'T3'],
    defaultParams: { mode: 'AUTO' }
  },
  transformer: {
    type: 'transformer', zone: 'power', category: 'sources',
    nameAr: 'محول تحكم وخفض (TR)', nameEn: 'Control Transformer',
    defaultPrefix: 'TR', width: 162, topPins: ['P1', 'P2'], bottomPins: ['S1', 'S2'],
    defaultParams: { primaryV: 380, secondaryV: 220 }
  },
  rccb: {
    type: 'rccb', zone: 'power', category: 'breakers',
    nameAr: 'قاطع تسريب أرضي RCCB', nameEn: 'RCCB / ELCB (30mA)',
    defaultPrefix: 'RCCB', width: 184, topPins: ['1', '3', '5', 'N'], bottomPins: ['2', '4', '6', 'N2'],
    defaultParams: { ratedCurrent: 40, sensitivityMa: 30 }
  },
  phase_relay: {
    type: 'phase_relay', zone: 'power', category: 'breakers',
    nameAr: 'ريلاي حماية فازات (PSR)', nameEn: 'Phase Failure Relay',
    defaultPrefix: 'PSR', width: 172, topPins: ['L1', 'L2', 'L3'], bottomPins: ['11', '14'],
    defaultParams: {}
  },
  soft_starter: {
    type: 'soft_starter', zone: 'power', category: 'contactors',
    nameAr: 'بادئ حركة ناعم Soft Starter', nameEn: 'Soft Starter (Ramp)',
    defaultPrefix: 'SS', width: 196, topPins: ['L1', 'L2', 'L3', 'RUN'], bottomPins: ['T1', 'T2', 'T3'],
    defaultParams: { runEnabled: true, rampSec: 3.0 }
  },
  limit_sw: {
    type: 'limit_sw', zone: 'control', category: 'controls',
    nameAr: 'ليمت سويتش (Limit Switch)', nameEn: 'Limit Switch (NO/NC)',
    defaultPrefix: 'LS', width: 150, topPins: ['COM'], bottomPins: ['NC', 'NO'],
    defaultParams: {}
  },
  buzzer: {
    type: 'buzzer', zone: 'control', category: 'controls',
    nameAr: 'سارينة / جرس إنذار', nameEn: 'Alarm Buzzer / Horn',
    defaultPrefix: 'BZ', width: 138, topPins: ['X1'], bottomPins: ['X2'],
    defaultParams: { ratedVoltage: 220, resistance: 1800 }
  },
  plc_mini: {
    type: 'plc_mini', zone: 'control', category: 'controls',
    nameAr: 'وحدة PLC مصغّرة (2I/2Q)', nameEn: 'Mini PLC Controller',
    defaultPrefix: 'PLC', width: 198, topPins: ['L', 'N', 'I1', 'I2'], bottomPins: ['Q1', 'Q2'],
    defaultParams: { program: 'LATCH' }
  },

  // === 10 Electronic Components (Item 4) ===
  resistor: {
    type: 'resistor', zone: 'control', category: 'electronics',
    nameAr: 'مقاومة (Resistor)', nameEn: 'Resistor (Ω)',
    defaultPrefix: 'R', width: 136, topPins: ['1'], bottomPins: ['2'],
    defaultParams: { resistance: 470 }
  },
  capacitor: {
    type: 'capacitor', zone: 'control', category: 'electronics',
    nameAr: 'مكثف (Capacitor)', nameEn: 'Capacitor (µF)',
    defaultPrefix: 'C', width: 136, topPins: ['+'], bottomPins: ['-'],
    defaultParams: { capacitanceUf: 100, ratedVoltage: 25 }
  },
  diode: {
    type: 'diode', zone: 'control', category: 'electronics',
    nameAr: 'دايود (Diode)', nameEn: 'Diode (1N4007)',
    defaultPrefix: 'D', width: 136, topPins: ['A'], bottomPins: ['K'],
    defaultParams: { vf: 0.7, reversed: false }
  },
  led: {
    type: 'led', zone: 'control', category: 'electronics',
    nameAr: 'ليد (LED)', nameEn: 'LED Indicator',
    defaultPrefix: 'LED', width: 136, topPins: ['A'], bottomPins: ['K'],
    defaultParams: { vf: 2.0, maxCurrentMa: 30, color: 'green', reversed: false }
  },
  transistor: {
    type: 'transistor', zone: 'control', category: 'electronics',
    nameAr: 'ترانزستور NPN', nameEn: 'NPN Transistor (BJT)',
    defaultPrefix: 'Q', width: 152, topPins: ['C', 'B'], bottomPins: ['E'],
    defaultParams: { hfe: 100, vbe: 0.7 }
  },
  relay: {
    type: 'relay', zone: 'control', category: 'electronics',
    nameAr: 'ريلاي تحكم', nameEn: 'Control Relay (12V)',
    defaultPrefix: 'CR', width: 168, topPins: ['A1', '11'], bottomPins: ['A2', '12', '14'],
    defaultParams: { coilResistance: 400, ratedVoltage: 12 }
  },
  ic: {
    type: 'ic', zone: 'control', category: 'electronics',
    nameAr: 'آي سي منظم 7805', nameEn: 'IC Regulator (7805/7812)',
    defaultPrefix: 'U', width: 156, topPins: ['IN'], bottomPins: ['GND', 'OUT'],
    defaultParams: { model: 'LM7805', vOut: 5 }
  },
  inductor: {
    type: 'inductor', zone: 'control', category: 'electronics',
    nameAr: 'بوبينة / ملف', nameEn: 'Inductor (mH)',
    defaultPrefix: 'L', width: 136, topPins: ['1'], bottomPins: ['2'],
    defaultParams: { inductanceMh: 100, dcResistance: 12 }
  },
  fuse: {
    type: 'fuse', zone: 'control', category: 'electronics',
    nameAr: 'فيوز حماية', nameEn: 'Fuse (A)',
    defaultPrefix: 'F', width: 136, topPins: ['1'], bottomPins: ['2'],
    defaultParams: { ratedCurrent: 2 }
  },
  potentiometer: {
    type: 'potentiometer', zone: 'control', category: 'electronics',
    nameAr: 'بوتنشيومتر', nameEn: 'Potentiometer (Ω)',
    defaultPrefix: 'VR', width: 156, topPins: ['1', '3'], bottomPins: ['W'],
    defaultParams: { resistance: 10000, position: 0.5 }
  }
};

export function formatValueOhms(val) {
  if (!Number.isFinite(val) || val >= 5e6) return 'OL';
  if (val >= 1e6) return `${(val / 1e6).toFixed(2)} MΩ`;
  if (val >= 1e3) return `${(val / 1e3).toFixed(2)} kΩ`;
  if (val >= 10) return `${val.toFixed(1)} Ω`;
  return `${val.toFixed(2)} Ω`;
}

export class CircuitEngine {
  constructor() {
    this.nodes = [];
    this.wires = [];
    this.pinVoltages = new Map(); // pinKey -> {re, im}
    this.pinNetKind = new Map();  // pinKey -> 'L1'|'L2'|'L3'|'L'|'N'|'DC'|null
    this.wireStates = new Map();  // wireId -> { live, net, currentA, voltageV, flowing, faultOpen }
    this.tagEnergized = new Map();
    this.tagTripped = new Map();
    this.tagTimerDone = new Map();
    this.activeFault = null;      // { kind, targetType: 'node'|'wire', targetId, label, summaryAr }
    this.idCounter = 1;
  }

  clear() {
    this.nodes = [];
    this.wires = [];
    this.pinVoltages.clear();
    this.pinNetKind.clear();
    this.wireStates.clear();
    this.tagEnergized.clear();
    this.tagTripped.clear();
    this.tagTimerDone.clear();
    this.activeFault = null;
  }

  addNode(type, x, y, customLabel = null, customId = null, customTag = null, customParams = null) {
    const spec = NODE_CATALOG[type];
    if (!spec) return null;
    const countOfType = this.nodes.filter((n) => n.type === type).length + 1;
    const id = customId || `${type}_${Date.now().toString(36)}_${this.idCounter++}`;
    const tag = customTag !== undefined && customTag !== null ? customTag : (spec.defaultTag || null);
    const label = customLabel || (tag || `${spec.defaultPrefix}${countOfType}`);

    const node = {
      id,
      type,
      label,
      tag,
      x,
      y,
      params: { ...(spec.defaultParams || {}), ...(customParams || {}) },
      pressed: false,
      closed: true,
      tripped: false,
      energized: false,
      blown: false,
      triggered: false,
      fault: null,
      elapsedSec: 0,
      timerDone: false,
      capVoltage: 0,
      indCurrent: 0,
      branchCurrentA: 0,
      branchVoltageV: 0,
      ledBrightness: 0,
      ledBurned: false,
      motorState: 'STOPPED',
      motorDir: 'CW',
      motorRpm: 0,
      motorWindingV: 0,
      motorCurrentA: 0,
      activeSource: 'NONE',
      rampPct: 0,
      plcLatch: false,
      plcI1: false,
      plcI2: false,
      plcQ1: false,
      plcQ2: false
    };
    this.nodes.push(node);
    this.solve(0.05);
    return node;
  }

  removeNode(nodeId) {
    this.nodes = this.nodes.filter((n) => n.id !== nodeId);
    this.wires = this.wires.filter((w) => !w.from.startsWith(`${nodeId}:`) && !w.to.startsWith(`${nodeId}:`));
    if (this.activeFault && this.activeFault.targetId === nodeId) this.activeFault = null;
    this.solve(0.05);
  }

  addWire(fromPin, toPin, kind = 'control', customId = null) {
    if (!fromPin || !toPin || fromPin === toPin) return null;
    const exists = this.wires.some(
      (w) => (w.from === fromPin && w.to === toPin) || (w.from === toPin && w.to === fromPin)
    );
    if (exists) return null;
    const wire = {
      id: customId || `w_${Date.now().toString(36)}_${this.idCounter++}`,
      from: fromPin,
      to: toPin,
      kind,
      faultOpen: false
    };
    this.wires.push(wire);
    this.solve(0.05);
    return wire;
  }

  removeWire(wireId) {
    this.wires = this.wires.filter((w) => w.id !== wireId);
    if (this.activeFault && this.activeFault.targetId === wireId) this.activeFault = null;
    this.solve(0.05);
  }

  loadCircuitDefinition(circuitDef) {
    this.clear();
    if (!circuitDef) return;
    for (const n of circuitDef.nodes || []) {
      this.addNode(n.type, n.x, n.y, n.label, n.id, n.tag ?? null, n.params || null);
    }
    for (const w of circuitDef.wires || []) {
      this.addWire(w.from, w.to, w.kind || 'control', w.id);
    }
    this.solve(0.05);
  }

  setNodeProp(nodeId, prop, value) {
    const node = this.nodes.find((n) => n.id === nodeId);
    if (!node) return;
    if (prop === 'tripped' && node.tag) {
      this.setTagTripped(node.tag, value);
      return;
    }
    node[prop] = value;
    this.solve(0.05);
  }

  setNodeParam(nodeId, paramKey, value) {
    const node = this.nodes.find((n) => n.id === nodeId);
    if (!node) return;
    node.params[paramKey] = value;
    if (paramKey === 'model') {
      node.params.vOut = value === 'LM7812' ? 12 : 5;
      node.label = value;
    }
    this.solve(0.05);
  }

  setTagTripped(tag, value) {
    this.tagTripped.set(tag, Boolean(value));
    for (const n of this.nodes) {
      if (n.tag === tag && (n.type === 'ol_power' || n.type === 'ol_contact')) {
        n.tripped = Boolean(value);
      }
    }
    this.solve(0.05);
  }

  cycleNodeTag(nodeId) {
    const node = this.nodes.find((n) => n.id === nodeId);
    if (!node || !node.tag) return;
    const kmTags = ['KM1', 'KM2', 'KM3'];
    const olTags = ['OL1', 'OL2'];
    const ktTags = ['KT1', 'KT2'];
    if (kmTags.includes(node.tag)) {
      const next = kmTags[(kmTags.indexOf(node.tag) + 1) % kmTags.length];
      node.tag = next;
      node.label = next;
    } else if (olTags.includes(node.tag)) {
      const next = olTags[(olTags.indexOf(node.tag) + 1) % olTags.length];
      node.tag = next;
      node.label = next;
    } else if (ktTags.includes(node.tag)) {
      const next = ktTags[(ktTags.indexOf(node.tag) + 1) % ktTags.length];
      node.tag = next;
      node.label = next;
    }
    this.solve(0.05);
  }

  isTagEnergized(tag) { return Boolean(this.tagEnergized.get(tag)); }
  isTagTripped(tag) { return Boolean(this.tagTripped.get(tag)); }
  isTagTimerDone(tag) { return Boolean(this.tagTimerDone.get(tag)); }

  clearFaults() {
    this.activeFault = null;
    this.tagTripped.clear();
    for (const n of this.nodes) {
      n.fault = null;
      n.tripped = false;
      n.blown = false;
      n.ledBurned = false;
    }
    for (const w of this.wires) {
      w.faultOpen = false;
    }
    this.solve(0.05);
  }

  /**
   * Item 5: Parametric Fault Injection — mutates real physical component parameters
   * so the Multimeter reads genuinely abnormal values.
   */
  injectParametricFault() {
    this.clearFaults();

    const candidates = [];
    for (const n of this.nodes) {
      if (n.type === 'resistor') {
        candidates.push({
          targetType: 'node', targetId: n.id, kind: 'open', label: n.label,
          apply: () => { n.fault = 'open'; },
          summaryAr: `المقاومة ${n.label} مفتوحة داخليًا (المقاومة الفعلية OL بدل ${formatValueOhms(n.params.resistance)})`
        });
      } else if (n.type === 'capacitor') {
        candidates.push({
          targetType: 'node', targetId: n.id, kind: 'short', label: n.label,
          apply: () => { n.fault = 'short'; },
          summaryAr: `المكثف ${n.label} به قصر داخلي Short (يقيس 0.2 Ω بدل OL)`
        });
      } else if (n.type === 'diode' || n.type === 'led') {
        candidates.push({
          targetType: 'node', targetId: n.id, kind: 'reversed', label: n.label,
          apply: () => { n.fault = 'reversed'; },
          summaryAr: `${n.label} معكوس القطبية (Reversed) فيمنع مرور التيار في الاتجاه الأمامي`
        });
      } else if (n.type === 'km_coil' || n.type === 'relay' || n.type === 'timer_coil') {
        candidates.push({
          targetType: 'node', targetId: n.id, kind: 'burned', label: n.label,
          apply: () => { n.fault = 'burned'; },
          summaryAr: `ملف ${n.label} محروق/مقطوع (يقيس OL بدل ${formatValueOhms(n.params.coilResistance || 1200)})`
        });
      } else if (n.type === 'ol_contact') {
        candidates.push({
          targetType: 'node', targetId: n.id, kind: 'tripped', label: n.tag || n.label,
          apply: () => { n.fault = 'tripped'; this.setTagTripped(n.tag || 'OL1', true); },
          summaryAr: `الأوفرلود ${n.tag || n.label} فاصل (النقطة 95/96 تقيس OL بدل 0.05 Ω)`
        });
      } else if (n.type === 'fuse') {
        candidates.push({
          targetType: 'node', targetId: n.id, kind: 'blown', label: n.label,
          apply: () => { n.fault = 'blown'; n.blown = true; },
          summaryAr: `الفيوز ${n.label} محروق/مقطوع (يقيس OL بدل 0.05 Ω)`
        });
      }
    }

    // Also include a control wire open fault if control wires exist
    const ctrlWires = this.wires.filter((w) => w.kind === 'control');
    if (ctrlWires.length > 0) {
      const targetWire = ctrlWires.find((w) => w.to.endsWith(':A1') || w.from.endsWith(':96')) || ctrlWires[0];
      candidates.push({
        targetType: 'wire', targetId: targetWire.id, kind: 'open_wire', label: `${targetWire.from} → ${targetWire.to}`,
        apply: () => { targetWire.faultOpen = true; },
        summaryAr: `سلك مقطوع داخليًا بين ${targetWire.from} و ${targetWire.to} (استمرارية OL)`
      });
    }

    if (candidates.length === 0) return null;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    picked.apply();
    this.activeFault = {
      targetType: picked.targetType,
      targetId: picked.targetId,
      kind: picked.kind,
      label: picked.label,
      summaryAr: picked.summaryAr
    };
    this.solve(0.05);
    return this.activeFault;
  }

  /**
   * Builds and solves the MNA network for the current circuit state.
   * @param {object} opts { dt, testMode, testPinA, testPinB, nonlinearState }
   */
  _stampAndSolveMNA({ dt = 0.05, testMode = false, testPinA = null, testPinB = null, nonlinearState = null, isolateComponent = false }) {
    const net = new MNANetwork();
    const nl = nonlinearState || new Map();

    // Stamp all wires as 0.02 Ω copper paths (skip wires when measuring an isolated component!)
    if (!isolateComponent) {
      for (const w of this.wires) {
        if (!w.faultOpen) {
          net.addResistor(w.from, w.to, R_WIRE);
        }
      }
    }

    // In live mode, stamp independent voltage sources; in Ohmmeter test mode, leave sources off
    // and inject a 1.0 V DC test source across (testPinA, testPinB).
    if (testMode && testPinA && testPinB) {
      net.addResistor(testPinB, 'GND_REF', 0.001);
      net.addVoltageSource('__OHM_TEST__', testPinA, testPinB, { re: 1.0, im: 0 });
    }

    for (const n of this.nodes) {
      const p = n.params || {};

      if (n.type === 'power_3p') {
        if (!testMode) {
          const scale = (p.voltageLL || 380) / 380;
          net.addVoltageSource(`${n.id}:L1`, `${n.id}:L1`, 'GND_REF', cScale(PHASE_L1, scale));
          net.addVoltageSource(`${n.id}:L2`, `${n.id}:L2`, 'GND_REF', cScale(PHASE_L2, scale));
          net.addVoltageSource(`${n.id}:L3`, `${n.id}:L3`, 'GND_REF', cScale(PHASE_L3, scale));
        }
      } else if (n.type === 'rail_l') {
        if (!testMode) {
          net.addVoltageSource(`${n.id}:L`, `${n.id}:L`, 'GND_REF', { re: p.voltage || 220, im: 0 });
        }
      } else if (n.type === 'rail_n') {
        if (!testMode) {
          net.addVoltageSource(`${n.id}:N`, `${n.id}:N`, 'GND_REF', ZERO_C);
        }
      } else if (n.type === 'dc_source') {
        if (!testMode) {
          net.addVoltageSource(`${n.id}:GND`, `${n.id}:-`, 'GND_REF', ZERO_C);
          net.addVoltageSource(`${n.id}:DC`, `${n.id}:+`, `${n.id}:-`, { re: p.voltage || 12, im: 0 });
        }
      } else if (n.type === 'mcb_3p') {
        const r = n.closed ? R_CLOSED : R_OPEN;
        net.addResistor(`${n.id}:1`, `${n.id}:2`, r);
        net.addResistor(`${n.id}:3`, `${n.id}:4`, r);
        net.addResistor(`${n.id}:5`, `${n.id}:6`, r);
      } else if (n.type === 'mcb_1p') {
        net.addResistor(`${n.id}:1`, `${n.id}:2`, n.closed ? R_CLOSED : R_OPEN);
      } else if (n.type === 'pb_stop') {
        net.addResistor(`${n.id}:1`, `${n.id}:2`, !n.pressed ? R_CLOSED : R_OPEN);
      } else if (n.type === 'estop') {
        net.addResistor(`${n.id}:11`, `${n.id}:12`, !n.pressed ? R_CLOSED : R_OPEN);
      } else if (n.type === 'pb_start') {
        net.addResistor(`${n.id}:3`, `${n.id}:4`, n.pressed ? R_CLOSED : R_OPEN);
      } else if (n.type === 'lamp') {
        const r = n.fault === 'burned' ? R_OPEN : (Number(p.lampResistance) || 2400);
        net.addResistor(`${n.id}:X1`, `${n.id}:X2`, r);
      } else if (n.type === 'selector') {
        const mode = p.mode || 'MAN';
        net.addResistor(`${n.id}:COM`, `${n.id}:MAN`, mode === 'MAN' ? R_CLOSED : R_OPEN);
        net.addResistor(`${n.id}:COM`, `${n.id}:AUTO`, mode === 'AUTO' ? R_CLOSED : R_OPEN);
      } else if (n.type === 'sensor_prox') {
        const closed = Boolean(n.triggered) && n.fault !== 'open';
        net.addResistor(`${n.id}:1`, `${n.id}:4`, closed ? R_CLOSED : R_OPEN);
      } else if (n.type === 'float_sw') {
        // Water level < 40% -> Tank low -> NC closed (pump ON), Water level >= 80% -> Full -> NO closed
        const lvl = Number(p.waterLevel ?? 35);
        const lowWater = lvl < 75;
        net.addResistor(`${n.id}:COM`, `${n.id}:NC`, lowWater ? R_CLOSED : R_OPEN);
        net.addResistor(`${n.id}:COM`, `${n.id}:NO`, !lowWater ? R_CLOSED : R_OPEN);
      } else if (n.type === 'ammeter') {
        net.addResistor(`${n.id}:IN`, `${n.id}:OUT`, 0.04);
      } else if (n.type === 'voltmeter') {
        net.addResistor(`${n.id}:V+`, `${n.id}:V-`, 1e6);
      } else if (n.type === 'generator_3p') {
        // 3-Phase Diesel Generator + AVR: live when running && not faulted
        if (!testMode && Boolean(p.running) && n.fault !== 'burned') {
          const scale = (Number(p.voltageLL) || 380) / 380;
          net.addVoltageSource(`${n.id}:N`, `${n.id}:N`, 'GND_REF', ZERO_C);
          net.addVoltageSource(`${n.id}:L1`, `${n.id}:L1`, 'GND_REF', cScale(PHASE_L1, scale));
          net.addVoltageSource(`${n.id}:L2`, `${n.id}:L2`, 'GND_REF', cScale(PHASE_L2, scale));
          net.addVoltageSource(`${n.id}:L3`, `${n.id}:L3`, 'GND_REF', cScale(PHASE_L3, scale));
        } else {
          // Stator winding resistance to Neutral when OFF (realistic for Ohmmeter checks!)
          net.addResistor(`${n.id}:L1`, `${n.id}:N`, 1.8);
          net.addResistor(`${n.id}:L2`, `${n.id}:N`, 1.8);
          net.addResistor(`${n.id}:L3`, `${n.id}:N`, 1.8);
        }
      } else if (n.type === 'ats_switch') {
        // Automatic Transfer Switch: sensing coils (10 kΩ) + motorized Mains/Gen power poles
        net.addResistor(`${n.id}:M1`, `${n.id}:M2`, 10000);
        net.addResistor(`${n.id}:M2`, `${n.id}:M3`, 10000);
        net.addResistor(`${n.id}:G1`, `${n.id}:G2`, 10000);
        net.addResistor(`${n.id}:G2`, `${n.id}:G3`, 10000);
        const src = nl.get(n.id)?.activeSource ?? 'NONE';
        const rM = src === 'MAINS' ? R_CLOSED : R_OPEN;
        const rG = src === 'GEN' ? R_CLOSED : R_OPEN;
        net.addResistor(`${n.id}:M1`, `${n.id}:T1`, rM);
        net.addResistor(`${n.id}:M2`, `${n.id}:T2`, rM);
        net.addResistor(`${n.id}:M3`, `${n.id}:T3`, rM);
        net.addResistor(`${n.id}:G1`, `${n.id}:T1`, rG);
        net.addResistor(`${n.id}:G2`, `${n.id}:T2`, rG);
        net.addResistor(`${n.id}:G3`, `${n.id}:T3`, rG);
      } else if (n.type === 'transformer') {
        // Step-down Control Transformer (P1/P2 -> S1/S2)
        net.addResistor(`${n.id}:P1`, `${n.id}:P2`, n.fault === 'burned' ? R_OPEN : 800);
        if (!testMode && n.fault !== 'burned') {
          const vSec = nl.get(n.id)?.vSec || 0;
          net.addVoltageSource(`${n.id}:S2`, `${n.id}:S2`, 'GND_REF', ZERO_C);
          if (vSec > 1) {
            net.addVoltageSource(`${n.id}:S1`, `${n.id}:S1`, `${n.id}:S2`, { re: vSec, im: 0 });
          } else {
            net.addResistor(`${n.id}:S1`, `${n.id}:S2`, 2.5);
          }
        } else {
          net.addResistor(`${n.id}:S1`, `${n.id}:S2`, n.fault === 'burned' ? R_OPEN : 2.5);
        }
      } else if (n.type === 'rccb') {
        const r = n.closed ? R_CLOSED : R_OPEN;
        net.addResistor(`${n.id}:1`, `${n.id}:2`, r);
        net.addResistor(`${n.id}:3`, `${n.id}:4`, r);
        net.addResistor(`${n.id}:5`, `${n.id}:6`, r);
        net.addResistor(`${n.id}:N`, `${n.id}:N2`, r);
      } else if (n.type === 'phase_relay') {
        net.addResistor(`${n.id}:L1`, `${n.id}:L2`, 18000);
        net.addResistor(`${n.id}:L2`, `${n.id}:L3`, 18000);
        const ok = Boolean(nl.get(n.id)?.phasesOk);
        net.addResistor(`${n.id}:11`, `${n.id}:14`, ok ? R_CLOSED : R_OPEN);
      } else if (n.type === 'limit_sw') {
        const trig = Boolean(n.triggered);
        net.addResistor(`${n.id}:COM`, `${n.id}:NC`, !trig ? R_CLOSED : R_OPEN);
        net.addResistor(`${n.id}:COM`, `${n.id}:NO`, trig ? R_CLOSED : R_OPEN);
      } else if (n.type === 'buzzer') {
        const r = n.fault === 'burned' ? R_OPEN : (Number(p.resistance) || 1800);
        net.addResistor(`${n.id}:X1`, `${n.id}:X2`, r);
      } else if (n.type === 'soft_starter') {
        net.addResistor(`${n.id}:L1`, `${n.id}:L2`, 6000);
        net.addResistor(`${n.id}:L2`, `${n.id}:L3`, 6000);
        net.addResistor(`${n.id}:RUN`, 'GND_REF', 10000);
        if (!testMode) {
          const st = nl.get(n.id);
          if (st?.ssRunning) {
            const ratio = Math.max(0.45, Math.min(1.0, (n.rampPct || 100) / 100));
            net.addVoltageSource(`${n.id}:T1`, `${n.id}:T1`, 'GND_REF', cScale(PHASE_L1, ratio));
            net.addVoltageSource(`${n.id}:T2`, `${n.id}:T2`, 'GND_REF', cScale(PHASE_L2, ratio));
            net.addVoltageSource(`${n.id}:T3`, `${n.id}:T3`, 'GND_REF', cScale(PHASE_L3, ratio));
          } else {
            net.addResistor(`${n.id}:T1`, 'GND_REF', R_OPEN);
            net.addResistor(`${n.id}:T2`, 'GND_REF', R_OPEN);
            net.addResistor(`${n.id}:T3`, 'GND_REF', R_OPEN);
          }
        }
      } else if (n.type === 'plc_mini') {
        net.addResistor(`${n.id}:L`, `${n.id}:N`, 4000);
        net.addResistor(`${n.id}:I1`, `${n.id}:N`, 15000);
        net.addResistor(`${n.id}:I2`, `${n.id}:N`, 15000);
        const st = nl.get(n.id) || {};
        if (!testMode && st.powered) {
          if (st.q1) net.addVoltageSource(`${n.id}:Q1`, `${n.id}:Q1`, `${n.id}:N`, { re: 220, im: 0 });
          else net.addResistor(`${n.id}:Q1`, `${n.id}:N`, R_OPEN);
          if (st.q2) net.addVoltageSource(`${n.id}:Q2`, `${n.id}:Q2`, `${n.id}:N`, { re: 220, im: 0 });
          else net.addResistor(`${n.id}:Q2`, `${n.id}:N`, R_OPEN);
        } else {
          net.addResistor(`${n.id}:Q1`, `${n.id}:N`, R_OPEN);
          net.addResistor(`${n.id}:Q2`, `${n.id}:N`, R_OPEN);
        }
      } else if (n.type === 'vfd') {
        // Input bridge draws small quiescent load; if powered & enabled, synthesizes V/f-scaled 3-phase output on U/V/W!
        net.addResistor(`${n.id}:L1`, `${n.id}:L2`, 5000);
        net.addResistor(`${n.id}:L2`, `${n.id}:L3`, 5000);
        net.addResistor(`${n.id}:RUN`, 'GND_REF', 10000);
        if (!testMode) {
          const st = nl.get(n.id);
          if (st?.vfdRunning) {
            const hz = Math.max(5, Math.min(50, Number(p.freqHz) || 50));
            const ratio = Math.max(0.25, hz / 50);
            const isRev = p.dir === 'REV';
            net.addVoltageSource(`${n.id}:U`, `${n.id}:U`, 'GND_REF', cScale(PHASE_L1, ratio));
            net.addVoltageSource(`${n.id}:V`, `${n.id}:V`, 'GND_REF', cScale(isRev ? PHASE_L3 : PHASE_L2, ratio));
            net.addVoltageSource(`${n.id}:W`, `${n.id}:W`, 'GND_REF', cScale(isRev ? PHASE_L2 : PHASE_L3, ratio));
          } else {
            net.addResistor(`${n.id}:U`, 'GND_REF', R_OPEN);
            net.addResistor(`${n.id}:V`, 'GND_REF', R_OPEN);
            net.addResistor(`${n.id}:W`, 'GND_REF', R_OPEN);
          }
        }
      } else if (n.type === 'ol_power') {
        const r = p.heaterResistance || 0.08;
        net.addResistor(`${n.id}:1`, `${n.id}:2`, r);
        net.addResistor(`${n.id}:3`, `${n.id}:4`, r);
        net.addResistor(`${n.id}:5`, `${n.id}:6`, r);
      } else if (n.type === 'ol_contact') {
        const isTripped = this.isTagTripped(n.tag || 'OL1') || n.tripped || n.fault === 'tripped';
        net.addResistor(`${n.id}:95`, `${n.id}:96`, !isTripped ? R_CLOSED : R_OPEN);
      } else if (n.type === 'km_power') {
        const closed = this.isTagEnergized(n.tag);
        const r = closed ? (p.contactResistance || R_CLOSED) : R_OPEN;
        net.addResistor(`${n.id}:L1`, `${n.id}:T1`, r);
        net.addResistor(`${n.id}:L2`, `${n.id}:T2`, r);
        net.addResistor(`${n.id}:L3`, `${n.id}:T3`, r);
      } else if (n.type === 'km_coil') {
        const r = n.fault === 'burned' ? R_OPEN : (p.coilResistance || 1200);
        net.addResistor(`${n.id}:A1`, `${n.id}:A2`, r);
      } else if (n.type === 'aux_no') {
        net.addResistor(`${n.id}:13`, `${n.id}:14`, this.isTagEnergized(n.tag) ? R_CLOSED : R_OPEN);
      } else if (n.type === 'aux_nc') {
        net.addResistor(`${n.id}:21`, `${n.id}:22`, !this.isTagEnergized(n.tag) ? R_CLOSED : R_OPEN);
      } else if (n.type === 'timer_coil') {
        const r = n.fault === 'burned' ? R_OPEN : (p.coilResistance || 2200);
        net.addResistor(`${n.id}:A1`, `${n.id}:A2`, r);
      } else if (n.type === 'timer_nc') {
        const done = this.isTagTimerDone(n.tag);
        net.addResistor(`${n.id}:15`, `${n.id}:16`, !done ? R_CLOSED : R_OPEN);
      } else if (n.type === 'timer_no') {
        const done = this.isTagTimerDone(n.tag);
        net.addResistor(`${n.id}:15`, `${n.id}:18`, done ? R_CLOSED : R_OPEN);
      } else if (n.type === 'motor') {
        // Real 6-terminal 3-phase motor: 3 distinct stator windings U1-U2, V1-V2, W1-W2!
        const rw = p.windingResistance || 25;
        net.addResistor(`${n.id}:U1`, `${n.id}:U2`, rw);
        net.addResistor(`${n.id}:V1`, `${n.id}:V2`, rw);
        net.addResistor(`${n.id}:W1`, `${n.id}:W2`, rw);
      } else if (n.type === 'resistor') {
        const r = n.fault === 'open' ? R_OPEN : n.fault === 'short' ? 0.1 : Math.max(0.1, Number(p.resistance) || 470);
        net.addResistor(`${n.id}:1`, `${n.id}:2`, r);
      } else if (n.type === 'potentiometer') {
        const total = n.fault === 'open' ? R_OPEN : Math.max(10, Number(p.resistance) || 10000);
        const pos = Math.max(0.02, Math.min(0.98, Number(p.position ?? 0.5)));
        net.addResistor(`${n.id}:1`, `${n.id}:W`, total * pos);
        net.addResistor(`${n.id}:W`, `${n.id}:3`, total * (1 - pos));
      } else if (n.type === 'capacitor') {
        if (n.fault === 'short') {
          net.addResistor(`${n.id}:+`, `${n.id}:-`, 0.2);
        } else if (testMode) {
          // DC steady-state ohmmeter sees open circuit (high insulation resistance)
          net.addResistor(`${n.id}:+`, `${n.id}:-`, 5e7);
        } else {
          // Companion Backward-Euler capacitor model: G = C/dt, I_eq = G * V_prev
          const C = Math.max(1e-9, (Number(p.capacitanceUf) || 100) * 1e-6);
          const gEq = C / Math.max(0.01, dt);
          net.addResistor(`${n.id}:+`, `${n.id}:-`, 1 / gEq);
          // Current source from - to + of magnitude gEq * capVoltage
          net.addCurrentSource(`${n.id}:-`, `${n.id}:+`, { re: gEq * n.capVoltage, im: 0 });
        }
      } else if (n.type === 'inductor') {
        const rDc = n.fault === 'open' ? R_OPEN : Math.max(0.1, Number(p.dcResistance) || 12);
        if (testMode) {
          net.addResistor(`${n.id}:1`, `${n.id}:2`, rDc);
        } else {
          const L = Math.max(1e-6, (Number(p.inductanceMh) || 100) * 1e-3);
          const rEq = rDc + L / Math.max(0.01, dt);
          net.addResistor(`${n.id}:1`, `${n.id}:2`, rEq);
        }
      } else if (n.type === 'fuse') {
        const open = n.blown || n.fault === 'blown';
        net.addResistor(`${n.id}:1`, `${n.id}:2`, open ? R_OPEN : R_CLOSED);
      } else if (n.type === 'diode' || n.type === 'led') {
        const isRev = Boolean(p.reversed) !== (n.fault === 'reversed');
        const anode = isRev ? `${n.id}:K` : `${n.id}:A`;
        const cathode = isRev ? `${n.id}:A` : `${n.id}:K`;
        const vf = Number(p.vf) || (n.type === 'led' ? 2.0 : 0.7);

        if (n.fault === 'open' || n.ledBurned) {
          net.addResistor(anode, cathode, R_OPEN);
        } else if (n.fault === 'short') {
          net.addResistor(anode, cathode, 0.2);
        } else if (testMode) {
          // On Ohmmeter test (1V), Silicon diode conducts forward ~500 Ω, blocks reverse OL; LED ~1.8kΩ forward
          const forwardCheck = testPinA === anode && testPinB === cathode;
          net.addResistor(anode, cathode, forwardCheck ? (n.type === 'led' ? 1800 : 520) : R_OPEN);
        } else {
          const conducting = nl.get(n.id)?.conducting || false;
          if (conducting) {
            const rOn = n.type === 'led' ? 15 : 5;
            // Thevenin Vf (+ at anode) in series with rOn -> Norton current Vf/rOn pushed cathode -> anode
            net.addResistor(anode, cathode, rOn);
            net.addCurrentSource(cathode, anode, { re: vf / rOn, im: 0 });
          } else {
            net.addResistor(anode, cathode, R_OPEN);
          }
        }
      } else if (n.type === 'transistor') {
        if (n.fault === 'open') {
          net.addResistor(`${n.id}:B`, `${n.id}:E`, R_OPEN);
          net.addResistor(`${n.id}:C`, `${n.id}:E`, R_OPEN);
        } else if (testMode) {
          const beForward = testPinA === `${n.id}:B` && testPinB === `${n.id}:E`;
          const bcForward = testPinA === `${n.id}:B` && testPinB === `${n.id}:C`;
          net.addResistor(`${n.id}:B`, `${n.id}:E`, beForward ? 650 : R_OPEN);
          net.addResistor(`${n.id}:B`, `${n.id}:C`, bcForward ? 650 : R_OPEN);
          net.addResistor(`${n.id}:C`, `${n.id}:E`, R_OPEN);
        } else {
          const st = nl.get(n.id) || { beOn: false, rCe: R_OPEN };
          if (st.beOn) {
            const rBe = 80;
            const vbe = Number(p.vbe) || 0.7;
            net.addResistor(`${n.id}:B`, `${n.id}:E`, rBe);
            net.addCurrentSource(`${n.id}:E`, `${n.id}:B`, { re: vbe / rBe, im: 0 });
          } else {
            net.addResistor(`${n.id}:B`, `${n.id}:E`, R_OPEN);
          }
          net.addResistor(`${n.id}:C`, `${n.id}:E`, st.rCe || R_OPEN);
        }
      } else if (n.type === 'relay') {
        const rCoil = n.fault === 'burned' ? R_OPEN : (Number(p.coilResistance) || 400);
        net.addResistor(`${n.id}:A1`, `${n.id}:A2`, rCoil);
        net.addResistor(`${n.id}:11`, `${n.id}:12`, !n.energized ? R_CLOSED : R_OPEN);
        net.addResistor(`${n.id}:11`, `${n.id}:14`, n.energized ? R_CLOSED : R_OPEN);
      } else if (n.type === 'ic') {
        // Linear Voltage Regulator LM7805 (5V) / LM7812 (12V)
        net.addResistor(`${n.id}:IN`, `${n.id}:GND`, 2000); // quiescent draw
        if (!testMode && n.fault !== 'burned') {
          const regOn = nl.get(n.id)?.regOn || false;
          if (regOn) {
            const vOut = Number(p.vOut) || 5;
            net.addVoltageSource(`${n.id}:REG`, `${n.id}:OUT`, `${n.id}:GND`, { re: vOut, im: 0 });
          } else {
            net.addResistor(`${n.id}:OUT`, `${n.id}:GND`, 10000);
          }
        } else {
          net.addResistor(`${n.id}:OUT`, `${n.id}:GND`, n.fault === 'short' ? 0.3 : 12000);
        }
      }
    }

    return net.solve();
  }

  /**
   * Advances timers by dt seconds (called on interval when timers are active) and re-solves MNA.
   */
  stepTime(dt = 0.1) {
    let anyTimerRunning = false;
    for (const n of this.nodes) {
      if (n.type === 'soft_starter') {
        if (n.energized) {
          const rampSec = Math.max(0.5, Number(n.params.rampSec) || 3.0);
          if (n.rampPct < 100) {
            n.rampPct = Math.min(100, (n.rampPct || 40) + (60 / rampSec) * dt);
            anyTimerRunning = true;
          }
        } else {
          n.rampPct = 0;
        }
        continue;
      }
      if (n.type !== 'timer_coil') continue;
      if (n.energized && n.fault !== 'burned') {
        const delay = Math.max(0.5, Number(n.params.delaySec) || 3.5);
        if (n.elapsedSec < delay) {
          n.elapsedSec = Math.min(delay, n.elapsedSec + dt);
          anyTimerRunning = true;
        }
        const done = n.elapsedSec >= delay;
        if (done !== n.timerDone) {
          n.timerDone = done;
          if (n.tag) this.tagTimerDone.set(n.tag, done);
        }
      } else {
        if (n.elapsedSec !== 0 || n.timerDone) {
          n.elapsedSec = 0;
          n.timerDone = false;
          if (n.tag) this.tagTimerDone.set(n.tag, false);
        }
      }
    }

    this.solve(dt);
    return anyTimerRunning;
  }

  solve(dt = 0.05) {
    // Clean stale tag keys
    const activeKmTags = new Set(this.nodes.filter((n) => n.type === 'km_coil' && n.tag).map((n) => n.tag));
    for (const t of [...this.tagEnergized.keys()]) {
      if (!activeKmTags.has(t)) this.tagEnergized.delete(t);
    }
    const activeKtTags = new Set(this.nodes.filter((n) => n.type === 'timer_coil' && n.tag).map((n) => n.tag));
    for (const t of [...this.tagTimerDone.keys()]) {
      if (!activeKtTags.has(t)) this.tagTimerDone.delete(t);
    }

    const nl = new Map();
    let result = { voltages: new Map(), sourceCurrents: new Map() };

    // Outer fixed-point loop stabilizes contactor/relay coils & nonlinear diodes/transistors/regulators
    for (let iter = 0; iter < 12; iter++) {
      result = this._stampAndSolveMNA({ dt, testMode: false, nonlinearState: nl });
      const V = (pin) => result.voltages.get(pin) || ZERO_C;

      let changed = false;

      // Update nonlinear diodes, LEDs, transistors, voltage regulators
      for (const n of this.nodes) {
        const p = n.params || {};
        if (n.type === 'diode' || n.type === 'led') {
          const isRev = Boolean(p.reversed) !== (n.fault === 'reversed');
          const anode = isRev ? `${n.id}:K` : `${n.id}:A`;
          const cathode = isRev ? `${n.id}:A` : `${n.id}:K`;
          const vDrop = V(anode).re - V(cathode).re;
          const vf = Number(p.vf) || (n.type === 'led' ? 2.0 : 0.7);
          const nextCond = vDrop > vf - 0.05;
          const prevCond = nl.get(n.id)?.conducting || false;
          if (nextCond !== prevCond) {
            nl.set(n.id, { conducting: nextCond });
            changed = true;
          }
        } else if (n.type === 'transistor') {
          const vbe = V(`${n.id}:B`).re - V(`${n.id}:E`).re;
          const thresh = Number(p.vbe) || 0.7;
          const beOn = vbe > thresh - 0.05;
          let rCe = R_OPEN;
          if (beOn) {
            const ib = Math.max(0, (vbe - thresh) / 80);
            const hfe = Number(p.hfe) || 100;
            const icTarget = ib * hfe;
            const vce = Math.max(0.2, V(`${n.id}:C`).re - V(`${n.id}:E`).re);
            rCe = icTarget > 1e-4 ? Math.max(2, Math.min(R_OPEN, vce / icTarget)) : R_OPEN;
          }
          const prev = nl.get(n.id);
          if (!prev || prev.beOn !== beOn || Math.abs((prev.rCe || R_OPEN) - rCe) > rCe * 0.15 + 1) {
            nl.set(n.id, { beOn, rCe });
            changed = true;
          }
        } else if (n.type === 'ic') {
          const vin = V(`${n.id}:IN`).re - V(`${n.id}:GND`).re;
          const vOut = Number(p.vOut) || 5;
          const regOn = vin >= vOut + 1.5;
          const prev = nl.get(n.id)?.regOn || false;
          if (regOn !== prev) {
            nl.set(n.id, { regOn });
            changed = true;
          }
        } else if (n.type === 'vfd') {
          const v12 = cAbs(cSub(V(`${n.id}:L1`), V(`${n.id}:L2`)));
          const v23 = cAbs(cSub(V(`${n.id}:L2`), V(`${n.id}:L3`)));
          const runConnected = this.wires.some((w) => w.from === `${n.id}:RUN` || w.to === `${n.id}:RUN`);
          const runV = cAbs(V(`${n.id}:RUN`));
          const vfdRunning = v12 > 280 && v23 > 280 && Boolean(p.runEnabled) && (!runConnected || runV > 120) && n.fault !== 'burned';
          const prev = nl.get(n.id)?.vfdRunning || false;
          if (vfdRunning !== prev) {
            nl.set(n.id, { vfdRunning });
            changed = true;
          }
        } else if (n.type === 'ats_switch') {
          const mOk = cAbs(cSub(V(`${n.id}:M1`), V(`${n.id}:M2`))) > 280 && cAbs(cSub(V(`${n.id}:M2`), V(`${n.id}:M3`))) > 280;
          const gOk = cAbs(cSub(V(`${n.id}:G1`), V(`${n.id}:G2`))) > 280 && cAbs(cSub(V(`${n.id}:G2`), V(`${n.id}:G3`))) > 280;
          const mode = p.mode || 'AUTO';
          let activeSource = 'NONE';
          if (mode === 'MAINS') activeSource = mOk ? 'MAINS' : 'NONE';
          else if (mode === 'GEN') activeSource = gOk ? 'GEN' : 'NONE';
          else activeSource = mOk ? 'MAINS' : (gOk ? 'GEN' : 'NONE');
          if (nl.get(n.id)?.activeSource !== activeSource) {
            nl.set(n.id, { activeSource });
            changed = true;
          }
        } else if (n.type === 'transformer') {
          const vPri = cAbs(cSub(V(`${n.id}:P1`), V(`${n.id}:P2`)));
          const ratio = (Number(p.secondaryV) || 220) / Math.max(1, Number(p.primaryV) || 380);
          const vSec = vPri * ratio;
          const prev = nl.get(n.id)?.vSec || 0;
          if (Math.abs(vSec - prev) > 1.0) {
            nl.set(n.id, { vSec });
            changed = true;
          }
        } else if (n.type === 'phase_relay') {
          const v12 = cAbs(cSub(V(`${n.id}:L1`), V(`${n.id}:L2`)));
          const v23 = cAbs(cSub(V(`${n.id}:L2`), V(`${n.id}:L3`)));
          const v31 = cAbs(cSub(V(`${n.id}:L3`), V(`${n.id}:L1`)));
          const phasesOk = v12 > 290 && v23 > 290 && v31 > 290 && n.fault !== 'burned';
          if (Boolean(nl.get(n.id)?.phasesOk) !== phasesOk) {
            nl.set(n.id, { phasesOk });
            changed = true;
          }
        } else if (n.type === 'soft_starter') {
          const v12 = cAbs(cSub(V(`${n.id}:L1`), V(`${n.id}:L2`)));
          const v23 = cAbs(cSub(V(`${n.id}:L2`), V(`${n.id}:L3`)));
          const runConnected = this.wires.some((w) => w.from === `${n.id}:RUN` || w.to === `${n.id}:RUN`);
          const runV = cAbs(V(`${n.id}:RUN`));
          const ssRunning = v12 > 280 && v23 > 280 && Boolean(p.runEnabled) && (!runConnected || runV > 120) && n.fault !== 'burned';
          if (Boolean(nl.get(n.id)?.ssRunning) !== ssRunning) {
            nl.set(n.id, { ssRunning });
            changed = true;
          }
        } else if (n.type === 'plc_mini') {
          const vPwr = cAbs(cSub(V(`${n.id}:L`), V(`${n.id}:N`)));
          const powered = vPwr > 150 && n.fault !== 'burned';
          const i1 = powered && cAbs(cSub(V(`${n.id}:I1`), V(`${n.id}:N`))) > 110;
          const i2 = powered && cAbs(cSub(V(`${n.id}:I2`), V(`${n.id}:N`))) > 110;
          const prog = p.program || 'LATCH';
          let q1 = false;
          let q2 = false;
          if (powered) {
            if (prog === 'LATCH') {
              if (i2) n.plcLatch = false;
              else if (i1) n.plcLatch = true;
              q1 = Boolean(n.plcLatch);
              q2 = !q1;
            } else if (prog === 'AND') {
              q1 = i1 && i2;
              q2 = i1 || i2;
            } else if (prog === 'OR') {
              q1 = i1 || i2;
              q2 = i1 && i2;
            } else {
              q1 = i1 && !i2;
              q2 = i2 && !i1;
            }
          } else {
            n.plcLatch = false;
          }
          const prev = nl.get(n.id) || {};
          if (prev.powered !== powered || prev.q1 !== q1 || prev.q2 !== q2) {
            nl.set(n.id, { powered, i1, i2, q1, q2 });
            changed = true;
          }
        }
      }

      // Update coils (KM, KT, Relay) from real computed voltage across A1/A2
      for (const n of this.nodes) {
        if (n.type !== 'km_coil' && n.type !== 'timer_coil' && n.type !== 'relay') continue;
        const vCoil = cAbs(cSub(V(`${n.id}:A1`), V(`${n.id}:A2`)));
        const vRated = Number(n.params.ratedVoltage) || (n.type === 'relay' ? 12 : 220);
        const nextEn = vCoil >= vRated * 0.7 && n.fault !== 'burned';
        if (nextEn !== n.energized) {
          n.energized = nextEn;
          changed = true;
        }
        if (n.type === 'km_coil' && n.tag) {
          if (Boolean(this.tagEnergized.get(n.tag)) !== nextEn) {
            this.tagEnergized.set(n.tag, nextEn);
            changed = true;
          }
        }
        if (n.type === 'timer_coil' && !nextEn) {
          n.elapsedSec = 0;
          if (n.timerDone) {
            n.timerDone = false;
            if (n.tag) this.tagTimerDone.set(n.tag, false);
            changed = true;
          }
        }
      }

      if (!changed) break;
    }

    this.pinVoltages = result.voltages;
    const V = (pin) => this.pinVoltages.get(pin) || ZERO_C;

    // Mirror tag states and update physical telemetry for every node
    for (const n of this.nodes) {
      const p = n.params || {};
      if (n.type === 'km_power' || n.type === 'aux_no' || n.type === 'aux_nc') {
        n.energized = this.isTagEnergized(n.tag);
      }
      if (n.type === 'timer_nc' || n.type === 'timer_no') {
        n.timerDone = this.isTagTimerDone(n.tag);
      }
      if (n.type === 'ol_power' || n.type === 'ol_contact') {
        n.tripped = this.isTagTripped(n.tag || 'OL1');
      }

      // Update Capacitor charge state
      if (n.type === 'capacitor' && n.fault !== 'short') {
        const dv = V(`${n.id}:+`).re - V(`${n.id}:-`).re;
        n.capVoltage = dv;
        n.branchVoltageV = dv;
      }

      // Compute branch voltage & Ohm's law current for 2-pin components
      if (n.type === 'resistor') {
        const dv = cAbs(cSub(V(`${n.id}:1`), V(`${n.id}:2`)));
        const r = n.fault === 'open' ? R_OPEN : n.fault === 'short' ? 0.1 : Math.max(0.1, Number(p.resistance) || 470);
        n.branchVoltageV = dv;
        n.branchCurrentA = dv / r;
      } else if (n.type === 'inductor') {
        const dv = cAbs(cSub(V(`${n.id}:1`), V(`${n.id}:2`)));
        const r = n.fault === 'open' ? R_OPEN : Math.max(0.1, Number(p.dcResistance) || 12);
        n.branchVoltageV = dv;
        n.branchCurrentA = dv / r;
      } else if (n.type === 'fuse') {
        const dv = cAbs(cSub(V(`${n.id}:1`), V(`${n.id}:2`)));
        const open = n.blown || n.fault === 'blown';
        const cur = open ? 0 : dv / R_CLOSED;
        n.branchCurrentA = cur;
        if (!open && cur > (Number(p.ratedCurrent) || 2) * 1.05) {
          n.blown = true;
        }
      } else if (n.type === 'km_coil' || n.type === 'timer_coil' || n.type === 'relay') {
        const dv = cAbs(cSub(V(`${n.id}:A1`), V(`${n.id}:A2`)));
        const r = n.fault === 'burned' ? R_OPEN : (Number(p.coilResistance) || 1200);
        n.branchVoltageV = dv;
        n.branchCurrentA = dv / r;
      } else if (n.type === 'diode' || n.type === 'led') {
        const isRev = Boolean(p.reversed) !== (n.fault === 'reversed');
        const anode = isRev ? `${n.id}:K` : `${n.id}:A`;
        const cathode = isRev ? `${n.id}:A` : `${n.id}:K`;
        const dv = V(anode).re - V(cathode).re;
        const vf = Number(p.vf) || (n.type === 'led' ? 2.0 : 0.7);
        const rOn = n.type === 'led' ? 15 : 5;
        const cur = (n.fault === 'open' || n.ledBurned) ? 0 : (dv > vf ? (dv - vf) / rOn : 0);
        n.branchVoltageV = dv;
        n.branchCurrentA = cur;
        if (n.type === 'led') {
          if (cur > 0.08) {
            n.ledBurned = true;
            n.ledBrightness = 0;
          } else {
            n.ledBrightness = Math.min(1, cur / 0.015);
          }
        }
      } else if (n.type === 'ic') {
        n.branchVoltageV = V(`${n.id}:OUT`).re - V(`${n.id}:GND`).re;
      } else if (n.type === 'potentiometer') {
        n.branchVoltageV = V(`${n.id}:W`).re;
      } else if (n.type === 'ammeter') {
        const dv = cAbs(cSub(V(`${n.id}:IN`), V(`${n.id}:OUT`)));
        n.branchCurrentA = dv / 0.04;
      } else if (n.type === 'lamp') {
        const dv = cAbs(cSub(V(`${n.id}:X1`), V(`${n.id}:X2`)));
        n.branchVoltageV = dv;
        const r = n.fault === 'burned' ? R_OPEN : (Number(p.lampResistance) || 2400);
        n.branchCurrentA = dv / r;
        n.energized = dv >= (Number(p.ratedVoltage) || 220) * 0.45 && n.fault !== 'burned';
      } else if (n.type === 'voltmeter') {
        n.branchVoltageV = cAbs(cSub(V(`${n.id}:V+`), V(`${n.id}:V-`)));
      } else if (n.type === 'generator_3p') {
        n.energized = Boolean(p.running) && n.fault !== 'burned';
        n.branchVoltageV = n.energized ? (Number(p.voltageLL) || 380) : 0;
      } else if (n.type === 'ats_switch') {
        n.activeSource = nl.get(n.id)?.activeSource || 'NONE';
        n.energized = n.activeSource !== 'NONE';
      } else if (n.type === 'transformer') {
        n.branchVoltageV = nl.get(n.id)?.vSec || 0;
        n.energized = n.branchVoltageV > 5;
      } else if (n.type === 'phase_relay') {
        n.energized = Boolean(nl.get(n.id)?.phasesOk);
      } else if (n.type === 'soft_starter') {
        n.energized = Boolean(nl.get(n.id)?.ssRunning);
        if (n.energized && n.rampPct === 0) n.rampPct = 45;
        if (!n.energized) n.rampPct = 0;
      } else if (n.type === 'buzzer') {
        const dv = cAbs(cSub(V(`${n.id}:X1`), V(`${n.id}:X2`)));
        n.branchVoltageV = dv;
        const r = n.fault === 'burned' ? R_OPEN : (Number(p.resistance) || 1800);
        n.branchCurrentA = dv / r;
        n.energized = dv >= (Number(p.ratedVoltage) || 220) * 0.45 && n.fault !== 'burned';
      } else if (n.type === 'plc_mini') {
        const st = nl.get(n.id) || {};
        n.energized = Boolean(st.powered);
        n.plcI1 = Boolean(st.i1);
        n.plcI2 = Boolean(st.i2);
        n.plcQ1 = Boolean(st.q1);
        n.plcQ2 = Boolean(st.q2);
      } else if (n.type === 'vfd') {
        n.energized = Boolean(nl.get(n.id)?.vfdRunning);
      } else if (n.type === 'motor') {
        const vUvec = cSub(V(`${n.id}:U1`), V(`${n.id}:U2`));
        const vVvec = cSub(V(`${n.id}:V1`), V(`${n.id}:V2`));
        const vWvec = cSub(V(`${n.id}:W1`), V(`${n.id}:W2`));
        const vU = cAbs(vUvec);
        const vV = cAbs(vVvec);
        const vW = cAbs(vWvec);
        const rw = Number(p.windingResistance) || 25;
        const avgV = (vU + vV + vW) / 3;
        const minV = Math.min(vU, vV, vW);
        const maxV = Math.max(vU, vV, vW);

        // Determine physical CW vs CCW phase sequence using 2D cross product of U and V phasors!
        const crossUV = vUvec.re * vVvec.im - vUvec.im * vVvec.re;
        n.motorDir = crossUV > 0 ? 'CCW' : 'CW';

        // Check if fed by an active VFD to scale RPM smoothly with Hz!
        const activeVfd = this.nodes.find((x) => x.type === 'vfd' && x.energized);
        const vfdHz = activeVfd ? Math.max(5, Math.min(50, Number(activeVfd.params.freqHz) || 50)) : 50;

        n.motorWindingV = avgV;
        n.motorCurrentA = avgV / rw;

        if (minV >= 310) {
          n.motorState = 'RUNNING_DELTA';
          n.motorRpm = Math.round(1480 * (vfdHz / 50));
        } else if (minV >= 45) {
          n.motorState = activeVfd ? 'RUNNING_DELTA' : 'RUNNING_STAR';
          n.motorRpm = activeVfd ? Math.round(1480 * (vfdHz / 50)) : 980;
        } else if (maxV >= 45) {
          n.motorState = 'PHASE_LOSS';
          n.motorRpm = 0;
        } else {
          n.motorState = 'STOPPED';
          n.motorRpm = 0;
        }
      }
    }

    // Classify pin visual phase/net coloring directly from complex voltage phasor!
    this.pinNetKind.clear();
    for (const [pinKey, vc] of this.pinVoltages.entries()) {
      const mag = cAbs(vc);
      if (mag > 120) {
        const ang = Math.atan2(vc.im, vc.re) * (180 / Math.PI);
        if (ang < -60 && ang > -160) this.pinNetKind.set(pinKey, 'L2');
        else if (ang > 60 && ang < 160) this.pinNetKind.set(pinKey, 'L3');
        else {
          // Distinguish L1 (power) vs Control L by pin/node zone
          const nodeId = pinKey.split(':')[0];
          const node = this.nodes.find((x) => x.id === nodeId);
          const isPower = node && NODE_CATALOG[node.type]?.zone === 'power';
          this.pinNetKind.set(pinKey, isPower ? 'L1' : 'L');
        }
      } else if (mag > 1.5) {
        this.pinNetKind.set(pinKey, 'DC');
      } else {
        this.pinNetKind.set(pinKey, null);
      }
    }

    // Compute exact current & live flow state for every wire using Ohm's law!
    this.wireStates.clear();
    for (const w of this.wires) {
      if (w.faultOpen) {
        this.wireStates.set(w.id, { live: false, net: null, currentA: 0, voltageV: 0, flowing: false, faultOpen: true });
        continue;
      }
      const va = V(w.from);
      const vb = V(w.to);
      const curA = cAbs(cSub(va, vb)) / R_WIRE;
      const vMag = Math.max(cAbs(va), cAbs(vb));

      let net = this.pinNetKind.get(w.from) || this.pinNetKind.get(w.to) || null;
      if (!net && w.kind === 'neutral') net = 'N';

      const live = vMag > 1.5 || (net === 'N' && curA > 0.01);
      const flowing = curA > 0.005 || (vMag > 120 && net !== 'N');

      this.wireStates.set(w.id, {
        live,
        net,
        currentA: curA,
        voltageV: vMag,
        flowing,
        faultOpen: false
      });
    }
  }

  /**
   * Item 3: 2-Probe Multimeter Measurement
   * - mode = 'V': measures exact |V(pinRed) - V(pinBlack)| from live MNA solution
   * - mode = 'OHM': checks for live voltage (>5V warning), otherwise injects 1V test source
   *   and solves MNA to compute exact R = 1.0 / |I_test| + Continuity Buzzer (<50 Ω)
   * - Also derives nominal expected reading directly from component's own parameters!
   */
  measureWithMultimeter(pinRed, pinBlack, mode = 'V', isolateComponent = false) {
    const vRed = this.pinVoltages.get(pinRed) || ZERO_C;
    const vBlack = this.pinVoltages.get(pinBlack) || ZERO_C;
    const diff = cSub(vRed, vBlack);
    const vMag = cAbs(diff);
    const expected = this.getExpectedComponentReading(pinRed, pinBlack);

    if (mode === 'V') {
      const isAc = Math.abs(diff.im) > 1 || vMag > 60;
      return {
        mode: 'V',
        valueNum: vMag,
        display: vMag >= 100 ? `${vMag.toFixed(1)} V` : `${vMag.toFixed(2)} V`,
        unitTag: isAc ? 'AC RMS' : 'DC',
        beep: false,
        warning: '',
        expected
      };
    }

    // OHM / Continuity mode
    if (!isolateComponent && vMag > 5.0) {
      return {
        mode: 'OHM',
        valueNum: NaN,
        display: 'LIVE !',
        unitTag: `${vMag.toFixed(0)}V`,
        beep: false,
        warning: 'يوجد جهد حي على النقطتين! افصل القاطع أو فعّل خيار «عزل القطعة» لقياس الأوم.',
        expected
      };
    }

    const res = this._stampAndSolveMNA({ dt: 0.05, testMode: true, testPinA: pinRed, testPinB: pinBlack, isolateComponent });
    const iTest = cAbs(res.sourceCurrents.get('__OHM_TEST__') || ZERO_C);
    const ohms = iTest > 1e-11 ? 1.0 / iTest : Infinity;
    const isContinuity = ohms < 50;

    return {
      mode: 'OHM',
      valueNum: ohms,
      display: formatValueOhms(ohms),
      unitTag: isContinuity ? '🔊 استمرارية' : (ohms >= 5e6 ? 'مفتوح' : 'Ω'),
      beep: isContinuity,
      warning: '',
      expected
    };
  }

  /**
   * Computes the nominal expected resistance / behavior directly from the component's own params
   * when both probes touch terminals of the same component (Requirement 3).
   */
  getExpectedComponentReading(pinA, pinB) {
    const [nodeA, termA] = (pinA || '').split(':');
    const [nodeB, termB] = (pinB || '').split(':');
    if (!nodeA || nodeA !== nodeB) return null;

    const node = this.nodes.find((n) => n.id === nodeA);
    if (!node) return null;
    const p = node.params || {};

    if (node.type === 'resistor') {
      return `${node.label}: القيمة الاسمية ${formatValueOhms(Number(p.resistance) || 470)}`;
    }
    if (node.type === 'km_coil' || node.type === 'timer_coil' || node.type === 'relay') {
      if ((termA === 'A1' && termB === 'A2') || (termA === 'A2' && termB === 'A1')) {
        return `${node.label} (A1-A2): ملف اسمي ${formatValueOhms(Number(p.coilResistance) || 1200)} @ ${p.ratedVoltage || 220}V`;
      }
      if (node.type === 'relay') {
        return `${node.label}: 11-12 مغلقة (≈0.05 Ω) · 11-14 مفتوحة (OL)`;
      }
    }
    if (node.type === 'motor') {
      return `${node.label} (ملف): مقاومة اسمية ${formatValueOhms(Number(p.windingResistance) || 25)}`;
    }
    if (node.type === 'capacitor') {
      return `${node.label} (${p.capacitanceUf || 100} µF): عزل DC اسمي = OL (مفتوح)`;
    }
    if (node.type === 'diode' || node.type === 'led') {
      return `${node.label} (Vf=${p.vf || 0.7}V): أمامي A→K موصل · عكسي K→A = OL`;
    }
    if (node.type === 'ol_contact') {
      return `${node.label} (95-96): سليم = 0.05 Ω (استمرارية) · فاصل = OL`;
    }
    if (node.type === 'fuse') {
      return `${node.label} (${p.ratedCurrent || 2}A): سليم = 0.05 Ω · محروق = OL`;
    }
    if (node.type === 'inductor') {
      return `${node.label} (${p.inductanceMh || 100}mH): مقاومة DC اسمية ${formatValueOhms(Number(p.dcResistance) || 12)}`;
    }
    if (node.type === 'potentiometer') {
      const rTot = Number(p.resistance) || 10000;
      const pos = Number(p.position ?? 0.5);
      if ((termA === '1' && termB === '3') || (termA === '3' && termB === '1')) {
        return `${node.label} (1-3): مقاومة كلية ${formatValueOhms(rTot)}`;
      }
      return `${node.label} (الزالق ${Math.round(pos * 100)}%): 1-W=${formatValueOhms(rTot * pos)} · W-3=${formatValueOhms(rTot * (1 - pos))}`;
    }
    if (node.type === 'pb_stop') return `${node.label} (NC 1-2): طبيعي مغلق ≈ 0.05 Ω`;
    if (node.type === 'pb_start') return `${node.label} (NO 3-4): طبيعي مفتوح OL · عند الضغط ≈ 0.05 Ω`;
    if (node.type === 'estop') return `${node.label} (E-Stop NC 1-2): محرر ≈ 0.05 Ω · مضغوط/مقفول = OL`;
    if (node.type === 'lamp') return `${node.label} (X1-X2): لمبة بيان ${p.ratedVoltage || 220}V · مقاومة ≈ ${formatValueOhms(Number(p.lampResistance) || 2400)}`;
    if (node.type === 'selector') return `${node.label} (COM-MAN/AUTO): موصل حسب وضع المفتاح (≈0.05 Ω)`;
    if (node.type === 'sensor_prox') return `${node.label} (NO 1-2): بدون هدف = OL · عند استشعار معدن ≈ 0.05 Ω`;
    if (node.type === 'float_sw') return `${node.label} (عوامة ${p.waterLevel ?? 35}%): <85% COM-LO مغلق · ≥85% COM-HI مغلق`;
    if (node.type === 'vfd') return `${node.label} (VFD ${p.freqHz || 50}Hz): دخل 380V (L1-L3) · خرج متغير V/f (U-V-W)`;
    if (node.type === 'ammeter') return `${node.label} (IN-OUT): شنط أميتر ≈ 0.04 Ω (مقياس ${p.maxScaleA || 30}A)`;
    if (node.type === 'mcb_3p' || node.type === 'mcb_1p') return `${node.label}: ON ≈ 0.05 Ω · OFF = OL`;
    if (node.type === 'transistor') return `${node.label} (NPN hFE=${p.hfe || 100}): B→E و B→C ≈ 650 Ω · العكس OL`;
    if (node.type === 'ic') return `${node.label}: جهد الخرج المقنن ${p.vOut || 5}V DC`;
    if (node.type === 'generator_3p') return `${node.label} (مولد ${p.voltageLL || 380}V · 50Hz): في التشغيل 380V L-L / 220V L-N · في الإيقاف ملف الثابت ≈ 1.8 Ω`;
    if (node.type === 'ats_switch') return `${node.label} (ATS ${p.mode || 'AUTO'}): يربط الشبكة M1-M3 أو المولد G1-G3 إلى الحمل T1-T3 تلقائيًا`;
    if (node.type === 'transformer') return `${node.label} (${p.primaryV || 380}V → ${p.secondaryV || 220}V): الابتدائي ≈ 800 Ω · الثانوي ≈ 2.5 Ω`;
    if (node.type === 'rccb') return `${node.label} (RCCB ${p.sensitivityMa || 30}mA): ON ≈ 0.05 Ω · OFF/Trip = OL`;
    if (node.type === 'phase_relay') return `${node.label} (حماية فازات): 11-14 مغلقة عند سلامة 3 فاز (≈0.05 Ω) · مفتوحة عند فقد فازة`;
    if (node.type === 'soft_starter') return `${node.label} (Soft Starter): رفع ناعم للجهد 45%→100% خلال ${p.rampSec || 3}s`;
    if (node.type === 'limit_sw') return `${node.label}: في الراحة COM-NC مغلق · عند الضغط COM-NO مغلق`;
    if (node.type === 'buzzer') return `${node.label} (سارينة ${p.ratedVoltage || 220}V): مقاومة الملف ≈ ${formatValueOhms(Number(p.resistance) || 1800)}`;
    if (node.type === 'voltmeter') return `${node.label} (فولتميتر): ممانعة داخلية عالية 1 MΩ (يقيس الجهد على التوازي)`;
    if (node.type === 'plc_mini') return `${node.label} (PLC ${p.program || 'LATCH'}): تغذية L-N 220V · مداخل I1/I2 · مخارج Q1/Q2`;

    return null;
  }
}
