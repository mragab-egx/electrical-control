/**
 * Genuine Electrical Graph Solver for Classic Control Circuits
 * Supports:
 *  - Power Supply (Control L/N 220V AC + 3-Phase L1/L2/L3)
 *  - Push Buttons (Stop NC 1/2, Start NO 3/4)
 *  - Contactor (Coil A1/A2, Main Power L1-T1/L2-T2/L3-T3, Aux NO 13/14 Self-Hold, Aux NC 21/22 Interlock)
 *  - Overload Relay (Power 1-2/3-4/5-6, NC Trip 95/96, NO Alarm 97/98)
 *  - 3-Phase Induction Motor (U1/V1/W1, normal spin, Star reduced speed, Phase-Loss stall)
 *  - Fault Injection (Open Wire, Burned Contactor Coil, Tripped Overload)
 */

export const NODE_CATALOG = {
  power: {
    type: 'power',
    nameAr: 'مصدر الطاقة',
    nameEn: 'Power Supply',
    defaultPrefix: 'PWR',
    width: 176,
    topPins: ['L', 'N'],
    bottomPins: ['L1', 'L2', 'L3']
  },
  pb_stop: {
    type: 'pb_stop',
    nameAr: 'بوش إيقاف (NC)',
    nameEn: 'Stop PB (NC)',
    defaultPrefix: 'STOP',
    width: 132,
    topPins: ['1'],
    bottomPins: ['2']
  },
  pb_start: {
    type: 'pb_start',
    nameAr: 'بوش تشغيل (NO)',
    nameEn: 'Start PB (NO)',
    defaultPrefix: 'START',
    width: 132,
    topPins: ['3'],
    bottomPins: ['4']
  },
  contactor: {
    type: 'contactor',
    nameAr: 'كونتاكتور',
    nameEn: 'Contactor',
    defaultPrefix: 'KM',
    width: 196,
    topPins: ['L1', 'L2', 'L3', '13', '21', 'A1'],
    bottomPins: ['T1', 'T2', 'T3', '14', '22', 'A2']
  },
  overload: {
    type: 'overload',
    nameAr: 'أوفرلود',
    nameEn: 'Overload',
    defaultPrefix: 'OL',
    width: 176,
    topPins: ['1', '3', '5', '95', '97'],
    bottomPins: ['2', '4', '6', '96', '98']
  },
  motor: {
    type: 'motor',
    nameAr: 'موتور 3 فاز',
    nameEn: '3-Phase Motor',
    defaultPrefix: 'M',
    width: 156,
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
    this.activeFault = null;
    this.idCounter = 1;
  }

  clear() {
    this.nodes = [];
    this.wires = [];
    this.pinNets.clear();
    this.wireStates.clear();
    this.activeFault = null;
  }

  addNode(type, x, y, customLabel = null, customId = null) {
    const spec = NODE_CATALOG[type];
    if (!spec) return null;
    const countOfType = this.nodes.filter((n) => n.type === type).length + 1;
    const id = customId || `${type}_${Date.now().toString(36)}_${this.idCounter++}`;
    const label = customLabel || `${spec.defaultPrefix}${countOfType}`;
    const node = {
      id,
      type,
      label,
      x,
      y,
      pressed: false,
      tripped: false,
      energized: false,
      coilHasVoltage: false,
      faultCoilBurned: false,
      motorState: 'STOPPED', // STOPPED | RUNNING | RUNNING_STAR | PHASE_LOSS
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
      this.addNode(n.type, n.x, n.y, n.label, n.id);
    }
    for (const w of circuitDef.wires || []) {
      this.addWire(w.from, w.to, w.kind || 'control', w.id);
    }
    this.solve();
  }

  setNodeProp(nodeId, prop, value) {
    const node = this.nodes.find((n) => n.id === nodeId);
    if (!node) return;
    node[prop] = value;
    this.solve();
  }

  clearFaults() {
    this.activeFault = null;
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
      const ol = this.nodes.find((n) => n.type === 'overload');
      if (ol) {
        ol.tripped = true;
        this.activeFault = { type: 'tripped_overload', targetId: ol.id, targetLabel: ol.label };
      }
    } else if (faultScenarioId === 'faulty_contactor') {
      const km = this.nodes.find((n) => n.type === 'contactor');
      if (km) {
        km.faultCoilBurned = true;
        km.energized = false;
        this.activeFault = { type: 'faulty_contactor', targetId: km.id, targetLabel: km.label };
      }
    } else if (faultScenarioId === 'open_wire') {
      // Pick an important control wire (e.g., feed to stop/start/A1)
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

    // External wires
    for (const w of this.wires) {
      if (!w.faultOpen) {
        link(w.from, w.to);
      }
    }

    // Internal conductive paths
    for (const n of this.nodes) {
      if (n.type === 'pb_stop' && !n.pressed) {
        link(`${n.id}:1`, `${n.id}:2`);
      } else if (n.type === 'pb_start' && n.pressed) {
        link(`${n.id}:3`, `${n.id}:4`);
      } else if (n.type === 'overload') {
        link(`${n.id}:1`, `${n.id}:2`);
        link(`${n.id}:3`, `${n.id}:4`);
        link(`${n.id}:5`, `${n.id}:6`);
        if (!n.tripped) {
          link(`${n.id}:95`, `${n.id}:96`);
        } else {
          link(`${n.id}:97`, `${n.id}:98`);
        }
      } else if (n.type === 'contactor') {
        if (n.energized) {
          link(`${n.id}:L1`, `${n.id}:T1`);
          link(`${n.id}:L2`, `${n.id}:T2`);
          link(`${n.id}:L3`, `${n.id}:T3`);
          link(`${n.id}:13`, `${n.id}:14`);
        } else {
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
      if (n.type === 'power') {
        for (const net of ['L', 'N', 'L1', 'L2', 'L3']) {
          sources.push({ pin: `${n.id}:${net}`, net });
        }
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

    // Fixed-point iteration to stabilize coils (Self-Hold & Interlock)
    for (let iter = 0; iter < 14; iter++) {
      const adj = this._buildAdjacency();
      pinNets = this._propagateNets(adj);

      let changed = false;
      for (const n of this.nodes) {
        if (n.type !== 'contactor') continue;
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
      }

      if (!changed) break;
    }

    // Final propagation with stabilized contactor states
    const finalAdj = this._buildAdjacency();
    this.pinNets = this._propagateNets(finalAdj);

    // Check if Star contactor is running without Delta
    const starActive = this.nodes.some(
      (n) => n.type === 'contactor' && n.energized && /star/i.test(n.label)
    );
    const deltaActive = this.nodes.some(
      (n) => n.type === 'contactor' && n.energized && /delta/i.test(n.label)
    );

    // Update motors
    for (const n of this.nodes) {
      if (n.type !== 'motor') continue;
      const uNets = this.pinNets.get(`${n.id}:U1`) || new Set();
      const vNets = this.pinNets.get(`${n.id}:V1`) || new Set();
      const wNets = this.pinNets.get(`${n.id}:W1`) || new Set();

      const presentPhases = new Set();
      for (const p of ['L1', 'L2', 'L3']) {
        if (uNets.has(p) || vNets.has(p) || wNets.has(p)) {
          presentPhases.add(p);
        }
      }

      const pinCountPowered =
        (uNets.has('L1') || uNets.has('L2') || uNets.has('L3') ? 1 : 0) +
        (vNets.has('L1') || vNets.has('L2') || vNets.has('L3') ? 1 : 0) +
        (wNets.has('L1') || wNets.has('L2') || wNets.has('L3') ? 1 : 0);

      if (presentPhases.size === 3 && pinCountPowered === 3) {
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

    // Determine energized color & flow state for every wire
    const anyCoilEnergized = this.nodes.some((n) => n.type === 'contactor' && n.energized);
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
    if (nets.has('L1')) return { voltage: '220V / 380V', detail: 'فازة L1 نشطة (Live)', isLive: true };
    if (nets.has('L2')) return { voltage: '220V / 380V', detail: 'فازة L2 نشطة (Live)', isLive: true };
    if (nets.has('L3')) return { voltage: '220V / 380V', detail: 'فازة L3 نشطة (Live)', isLive: true };
    if (nets.has('L')) return { voltage: '220V AC', detail: 'خط التحكم L نشط (Live)', isLive: true };
    if (nets.has('N')) return { voltage: '0V (N)', detail: 'خط النيوترال متصل (Neutral)', isLive: false };
    return { voltage: '0V (Open)', detail: 'لا يوجد جهد — مسار مفتوح أو مفصول', isLive: false };
  }
}
