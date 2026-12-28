/**
 * IEC 60617 Linked Electrical Graph Solver v2
 * Supports clean separation of Power Circuit & Control Circuit blocks
 * linked dynamically by Device Tag (KM1, KM2, KM3, OL1), just like CADe-SIMU & NodeVolt!
 */

export const NODE_CATALOG = {
  power_3p: {
    type: 'power_3p',
    zone: 'power',
    nameAr: 'مصدر 3 فاز',
    nameEn: '3~ Supply',
    defaultPrefix: '3~',
    width: 174,
    topPins: [],
    bottomPins: ['L1', 'L2', 'L3']
  },
  rail_l: {
    type: 'rail_l',
    zone: 'control',
    nameAr: 'فاز تحكم L',
    nameEn: 'Control L (220V)',
    defaultPrefix: 'L',
    width: 122,
    topPins: [],
    bottomPins: ['L']
  },
  rail_n: {
    type: 'rail_n',
    zone: 'control',
    nameAr: 'نيوترال N',
    nameEn: 'Neutral N (0V)',
    defaultPrefix: 'N',
    width: 128,
    topPins: ['N'],
    bottomPins: []
  },
  mcb_3p: {
    type: 'mcb_3p',
    zone: 'power',
    nameAr: 'قاطع 3 فاز',
    nameEn: 'MCB 3P iC60N',
    defaultPrefix: 'Q',
    width: 174,
    topPins: ['1', '3', '5'],
    bottomPins: ['2', '4', '6']
  },
  mcb_1p: {
    type: 'mcb_1p',
    zone: 'control',
    nameAr: 'قاطع تحكم 1P',
    nameEn: 'MCB 1P C10',
    defaultPrefix: 'QF',
    width: 132,
    topPins: ['1'],
    bottomPins: ['2']
  },
  km_power: {
    type: 'km_power',
    zone: 'power',
    nameAr: 'قوى كونتاكتور',
    nameEn: 'KM Main 3P',
    defaultPrefix: 'KM',
    defaultTag: 'KM1',
    width: 174,
    topPins: ['L1', 'L2', 'L3'],
    bottomPins: ['T1', 'T2', 'T3']
  },
  km_coil: {
    type: 'km_coil',
    zone: 'control',
    nameAr: 'ملف كونتاكتور',
    nameEn: 'KM Coil',
    defaultPrefix: 'KM',
    defaultTag: 'KM1',
    width: 146,
    topPins: ['A1'],
    bottomPins: ['A2']
  },
  aux_no: {
    type: 'aux_no',
    zone: 'control',
    nameAr: 'مساعدة NO',
    nameEn: 'Aux 13-14',
    defaultPrefix: 'KM',
    defaultTag: 'KM1',
    width: 148,
    topPins: ['13'],
    bottomPins: ['14']
  },
  aux_nc: {
    type: 'aux_nc',
    zone: 'control',
    nameAr: 'إنترلك NC',
    nameEn: 'Aux 21-22',
    defaultPrefix: 'KM',
    defaultTag: 'KM2',
    width: 148,
    topPins: ['21'],
    bottomPins: ['22']
  },
  ol_power: {
    type: 'ol_power',
    zone: 'power',
    nameAr: 'أوفرلود قوى',
    nameEn: 'OL Thermal',
    defaultPrefix: 'OL',
    defaultTag: 'OL1',
    width: 174,
    topPins: ['1', '3', '5'],
    bottomPins: ['2', '4', '6']
  },
  ol_contact: {
    type: 'ol_contact',
    zone: 'control',
    nameAr: 'أوفرلود 95/96',
    nameEn: 'OL Trip NC',
    defaultPrefix: 'OL',
    defaultTag: 'OL1',
    width: 146,
    topPins: ['95'],
    bottomPins: ['96']
  },
  pb_stop: {
    type: 'pb_stop',
    zone: 'control',
    nameAr: 'بوش إيقاف',
    nameEn: 'Stop NC',
    defaultPrefix: 'STOP',
    width: 122,
    topPins: ['1'],
    bottomPins: ['2']
  },
  pb_start: {
    type: 'pb_start',
    zone: 'control',
    nameAr: 'بوش تشغيل',
    nameEn: 'Start NO',
    defaultPrefix: 'START',
    width: 122,
    topPins: ['3'],
    bottomPins: ['4']
  },
  motor: {
    type: 'motor',
    zone: 'power',
    nameAr: 'موتور 3 فاز',
    nameEn: '3~ Motor',
    defaultPrefix: 'M',
    width: 174,
    topPins: ['U1', 'V1', 'W1'],
    bottomPins: []
  }
};

export class CircuitEngine {
  constructor() {
    this.nodes = [];
    this.wires = [];
    this.pinNets = new Map();
    this.wireStates = new Map();
    this.tagEnergized = new Map(); // KM1 -> boolean
    this.tagTripped = new Map();   // OL1 -> boolean
    this.activeFault = null;
    this.idCounter = 1;
  }

  clear() {
    this.nodes = [];
    this.wires = [];
    this.pinNets.clear();
    this.wireStates.clear();
    this.tagEnergized.clear();
    this.tagTripped.clear();
    this.activeFault = null;
  }

  addNode(type, x, y, customLabel = null, customId = null, customTag = null) {
    const spec = NODE_CATALOG[type];
    if (!spec) return null;
    const countOfType = this.nodes.filter((n) => n.type === type).length + 1;
    const id = customId || `${type}_${Date.now().toString(36)}_${this.idCounter++}`;
    const tag = customTag || spec.defaultTag || null;
    const label = customLabel || (tag || `${spec.defaultPrefix}${countOfType}`);

    const node = {
      id,
      type,
      label,
      tag,
      x,
      y,
      pressed: false,
      closed: true,
      tripped: false,
      energized: false,
      coilHasVoltage: false,
      faultCoilBurned: false,
      motorState: 'STOPPED',
      motorRpm: 0
    };
    this.nodes.push(node);
    this.solve();
    return node;
  }

  removeNode(nodeId) {
    this.nodes = this.nodes.filter((n) => n.id !== nodeId);
    this.wires = this.wires.filter((w) => !w.from.startsWith(`${nodeId}:`) && !w.to.startsWith(`${nodeId}:`));
    this.solve();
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
    this.solve();
    return wire;
  }

  removeWire(wireId) {
    this.wires = this.wires.filter((w) => w.id !== wireId);
    this.solve();
  }

  loadCircuitDefinition(circuitDef) {
    this.clear();
    if (!circuitDef) return;
    for (const n of circuitDef.nodes || []) {
      this.addNode(n.type, n.x, n.y, n.label, n.id, n.tag || null);
    }
    for (const w of circuitDef.wires || []) {
      this.addWire(w.from, w.to, w.kind || 'control', w.id);
    }
    this.solve();
  }

  setNodeProp(nodeId, prop, value) {
    const node = this.nodes.find((n) => n.id === nodeId);
    if (!node) return;
    if (prop === 'tripped' && node.tag) {
      this.setTagTripped(node.tag, value);
      return;
    }
    node[prop] = value;
    this.solve();
  }

  setTagTripped(tag, value) {
    this.tagTripped.set(tag, Boolean(value));
    for (const n of this.nodes) {
      if (n.tag === tag && (n.type === 'ol_power' || n.type === 'ol_contact')) {
        n.tripped = Boolean(value);
      }
    }
    this.solve();
  }

  cycleNodeTag(nodeId) {
    const node = this.nodes.find((n) => n.id === nodeId);
    if (!node || !node.tag) return;
    const kmTags = ['KM1', 'KM2', 'KM3'];
    const olTags = ['OL1', 'OL2'];
    if (kmTags.includes(node.tag)) {
      const next = kmTags[(kmTags.indexOf(node.tag) + 1) % kmTags.length];
      node.tag = next;
      node.label = next;
    } else if (olTags.includes(node.tag)) {
      const next = olTags[(olTags.indexOf(node.tag) + 1) % olTags.length];
      node.tag = next;
      node.label = next;
    }
    this.solve();
  }

  isTagEnergized(tag) {
    return Boolean(this.tagEnergized.get(tag));
  }

  isTagTripped(tag) {
    return Boolean(this.tagTripped.get(tag));
  }

  clearFaults() {
    this.activeFault = null;
    this.tagTripped.clear();
    for (const n of this.nodes) {
      n.faultCoilBurned = false;
      n.tripped = false;
    }
    for (const w of this.wires) {
      w.faultOpen = false;
    }
    this.solve();
  }

  injectFault(faultScenarioId) {
    this.clearFaults();

    if (faultScenarioId === 'tripped_overload') {
      const ol = this.nodes.find((n) => n.type === 'ol_contact' || n.type === 'ol_power');
      if (ol) {
        this.setTagTripped(ol.tag || 'OL1', true);
        this.activeFault = { type: 'tripped_overload', targetId: ol.id, targetLabel: ol.tag || ol.label };
      }
    } else if (faultScenarioId === 'faulty_contactor') {
      const km = this.nodes.find((n) => n.type === 'km_coil');
      if (km) {
        km.faultCoilBurned = true;
        km.energized = false;
        this.activeFault = { type: 'faulty_contactor', targetId: km.id, targetLabel: km.tag || km.label };
      }
    } else if (faultScenarioId === 'open_wire') {
      const candidates = this.wires.filter((w) => w.kind === 'control');
      const preferred =
        candidates.find((w) => w.to.endsWith(':A1') || w.from.endsWith(':4')) ||
        candidates.find((w) => w.from.endsWith(':96')) ||
        candidates[0] ||
        this.wires[0];
      if (preferred) {
        preferred.faultOpen = true;
        this.activeFault = { type: 'open_wire', targetId: preferred.id, targetLabel: `${preferred.from} → ${preferred.to}` };
      }
    }

    this.solve();
    return this.activeFault;
  }

  _buildAdjacency() {
    const adj = new Map();
    const link = (a, b) => {
      if (!adj.has(a)) adj.set(a, new Set());
      if (!adj.has(b)) adj.set(b, new Set());
      adj.get(a).add(b);
      adj.get(b).add(a);
    };

    for (const w of this.wires) {
      if (!w.faultOpen) link(w.from, w.to);
    }

    for (const n of this.nodes) {
      if (n.type === 'mcb_3p' && n.closed) {
        link(`${n.id}:1`, `${n.id}:2`);
        link(`${n.id}:3`, `${n.id}:4`);
        link(`${n.id}:5`, `${n.id}:6`);
      } else if (n.type === 'mcb_1p' && n.closed) {
        link(`${n.id}:1`, `${n.id}:2`);
      } else if (n.type === 'pb_stop' && !n.pressed) {
        link(`${n.id}:1`, `${n.id}:2`);
      } else if (n.type === 'pb_start' && n.pressed) {
        link(`${n.id}:3`, `${n.id}:4`);
      } else if (n.type === 'ol_power') {
        link(`${n.id}:1`, `${n.id}:2`);
        link(`${n.id}:3`, `${n.id}:4`);
        link(`${n.id}:5`, `${n.id}:6`);
      } else if (n.type === 'ol_contact') {
        if (!this.isTagTripped(n.tag || 'OL1') && !n.tripped) {
          link(`${n.id}:95`, `${n.id}:96`);
        }
      } else if (n.type === 'km_power') {
        if (this.isTagEnergized(n.tag)) {
          link(`${n.id}:L1`, `${n.id}:T1`);
          link(`${n.id}:L2`, `${n.id}:T2`);
          link(`${n.id}:L3`, `${n.id}:T3`);
        }
      } else if (n.type === 'aux_no') {
        if (this.isTagEnergized(n.tag)) {
          link(`${n.id}:13`, `${n.id}:14`);
        }
      } else if (n.type === 'aux_nc') {
        if (!this.isTagEnergized(n.tag)) {
          link(`${n.id}:21`, `${n.id}:22`);
        }
      }
    }

    return adj;
  }

  _propagateNets(adj) {
    const pinNets = new Map();
    const addNet = (pin, netName) => {
      if (!pinNets.has(pin)) pinNets.set(pin, new Set());
      pinNets.get(pin).add(netName);
    };

    const sources = [];
    for (const n of this.nodes) {
      if (n.type === 'power_3p') {
        for (const net of ['L1', 'L2', 'L3']) {
          sources.push({ pin: `${n.id}:${net}`, net });
        }
      } else if (n.type === 'rail_l') {
        sources.push({ pin: `${n.id}:L`, net: 'L' });
      } else if (n.type === 'rail_n') {
        sources.push({ pin: `${n.id}:N`, net: 'N' });
      }
    }

    for (const src of sources) {
      const visited = new Set([src.pin]);
      const queue = [src.pin];
      addNet(src.pin, src.net);

      while (queue.length > 0) {
        const cur = queue.shift();
        const neighbors = adj.get(cur);
        if (!neighbors) continue;
        for (const nxt of neighbors) {
          if (!visited.has(nxt)) {
            visited.add(nxt);
            addNet(nxt, src.net);
            queue.push(nxt);
          }
        }
      }
    }

    return pinNets;
  }

  solve() {
    let pinNets = new Map();

    // Sync tagEnergized from current coils before fixed-point iteration (preserves Self-Hold!)
    const knownTags = new Set(this.nodes.filter((n) => n.type === 'km_coil' && n.tag).map((n) => n.tag));
    for (const tag of [...this.tagEnergized.keys()]) {
      if (!knownTags.has(tag)) this.tagEnergized.delete(tag);
    }

    for (let iter = 0; iter < 14; iter++) {
      const adj = this._buildAdjacency();
      pinNets = this._propagateNets(adj);

      let changed = false;
      for (const n of this.nodes) {
        if (n.type !== 'km_coil') continue;
        const a1 = pinNets.get(`${n.id}:A1`) || new Set();
        const a2 = pinNets.get(`${n.id}:A2`) || new Set();
        const hasVoltage =
          (a1.has('L') && a2.has('N')) ||
          (a2.has('L') && a1.has('N')) ||
          (a1.has('L1') && a2.has('N')) ||
          (a2.has('L1') && a1.has('N'));

        n.coilHasVoltage = hasVoltage;
        const nextEnergized = hasVoltage && !n.faultCoilBurned;
        if (nextEnergized !== n.energized) {
          n.energized = nextEnergized;
          changed = true;
        }
        if (n.tag) {
          if (Boolean(this.tagEnergized.get(n.tag)) !== nextEnergized) {
            this.tagEnergized.set(n.tag, nextEnergized);
            changed = true;
          }
        }
      }

      if (!changed) break;
    }

    // Mirror tag state to linked visual blocks
    for (const n of this.nodes) {
      if (n.type === 'km_power' || n.type === 'aux_no' || n.type === 'aux_nc') {
        n.energized = this.isTagEnergized(n.tag);
      }
      if (n.type === 'ol_power' || n.type === 'ol_contact') {
        n.tripped = this.isTagTripped(n.tag || 'OL1');
      }
    }

    const finalAdj = this._buildAdjacency();
    this.pinNets = this._propagateNets(finalAdj);

    const starActive = this.nodes.some(
      (n) => n.type === 'km_coil' && n.energized && (/star/i.test(n.label) || n.tag === 'KM3')
    );
    const deltaActive = this.nodes.some(
      (n) => n.type === 'km_coil' && n.energized && (/delta/i.test(n.label) || n.tag === 'KM2')
    );

    for (const n of this.nodes) {
      if (n.type !== 'motor') continue;
      const uNets = this.pinNets.get(`${n.id}:U1`) || new Set();
      const vNets = this.pinNets.get(`${n.id}:V1`) || new Set();
      const wNets = this.pinNets.get(`${n.id}:W1`) || new Set();

      const presentPhases = new Set();
      for (const p of ['L1', 'L2', 'L3']) {
        if (uNets.has(p) || vNets.has(p) || wNets.has(p)) presentPhases.add(p);
      }
      const poweredPins =
        (uNets.has('L1') || uNets.has('L2') || uNets.has('L3') ? 1 : 0) +
        (vNets.has('L1') || vNets.has('L2') || vNets.has('L3') ? 1 : 0) +
        (wNets.has('L1') || wNets.has('L2') || wNets.has('L3') ? 1 : 0);

      if (presentPhases.size === 3 && poweredPins === 3) {
        if (starActive && !deltaActive) {
          n.motorState = 'RUNNING_STAR';
          n.motorRpm = 980;
        } else {
          n.motorState = 'RUNNING';
          n.motorRpm = 1450;
        }
      } else if (presentPhases.size > 0) {
        n.motorState = 'PHASE_LOSS';
        n.motorRpm = 0;
      } else {
        n.motorState = 'STOPPED';
        n.motorRpm = 0;
      }
    }

    const anyCoilEnergized = this.nodes.some((n) => n.type === 'km_coil' && n.energized);
    this.wireStates.clear();
    for (const w of this.wires) {
      if (w.faultOpen) {
        this.wireStates.set(w.id, { live: false, net: null, faultOpen: true, flowing: false });
        continue;
      }
      const fromNets = this.pinNets.get(w.from) || new Set();
      const toNets = this.pinNets.get(w.to) || new Set();
      const combined = new Set([...fromNets, ...toNets]);

      let net = null;
      if (combined.has('L1')) net = 'L1';
      else if (combined.has('L2')) net = 'L2';
      else if (combined.has('L3')) net = 'L3';
      else if (combined.has('L')) net = 'L';
      else if (combined.has('N')) net = 'N';

      const live = net !== null;
      const flowing =
        (net === 'L' || net === 'L1' || net === 'L2' || net === 'L3') ||
        (net === 'N' && anyCoilEnergized);

      this.wireStates.set(w.id, { live, net, faultOpen: false, flowing });
    }
  }

  probePin(pinKey) {
    const nets = this.pinNets.get(pinKey) || new Set();
    if (nets.has('L1')) return { voltage: '380V / 220V', detail: 'فازة L1 نشطة (Live)', isLive: true };
    if (nets.has('L2')) return { voltage: '380V / 220V', detail: 'فازة L2 نشطة (Live)', isLive: true };
    if (nets.has('L3')) return { voltage: '380V / 220V', detail: 'فازة L3 نشطة (Live)', isLive: true };
    if (nets.has('L')) return { voltage: '220V AC', detail: 'خط التحكم L نشط (Live)', isLive: true };
    if (nets.has('N')) return { voltage: '0V (N)', detail: 'خط النيوترال متصل (Neutral)', isLive: false };
    return { voltage: '0V (Open)', detail: 'لا يوجد جهد — مسار مفتوح أو مفصول', isLive: false };
  }
}
