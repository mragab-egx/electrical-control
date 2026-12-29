import { soundEngine } from './soundEngine.js';

/**
 * Interactive 3D DIN-Rail WebGL Electrical Cabinet (v5.0.0)
 * Auto-generates a 3D steel cabinet with brushed aluminum DIN rails, clickable
 * MCBs/Pushbuttons/E-Stop, moving Contactor armatures, glowing Pilot Lamps,
 * curved 3D cables, and a spinning 3D Motor directly from CircuitEngine!
 * Falls back gracefully to an interactive 2.5D Isometric Canvas if offline/no WebGL.
 */
export class Cabinet3DUI {
  constructor(engine, { onMutate, onToast } = {}) {
    this.engine = engine;
    this.onMutate = onMutate || (() => {});
    this.onToast = onToast || (() => {});

    this.modalEl = document.getElementById('cabinet-3d-modal');
    this.mountEl = document.getElementById('cabinet-3d-viewport');
    this.statusEl = document.getElementById('cabinet-3d-status');

    this.THREE = null;
    this.isOpen = false;
    this.autoRotate = false;
    this.rafId = null;

    // Three.js scene state
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.cabinetGroup = null;
    this.nodeMeshes = new Map(); // nodeId -> { group, parts, type }
    this.wireMeshes = [];
    this.interactiveTargets = [];
    this.motorRotors = [];

    // Spherical orbit camera state
    this.orbit = { theta: 0.25, phi: 1.38, radius: 13.5, targetY: 0 };
    this.pointer = { down: false, moved: false, x: 0, y: 0 };
    this.fallbackCanvas = null;

    this._bindControls();
  }

  _bindControls() {
    document.getElementById('btn-close-3d')?.addEventListener('click', () => this.close());
    document.getElementById('btn-3d-reset')?.addEventListener('click', () => {
      this.orbit = { theta: 0.25, phi: 1.38, radius: 13.5, targetY: 0 };
      this._updateCamera();
    });
    document.getElementById('btn-3d-autorotate')?.addEventListener('click', (e) => {
      this.autoRotate = !this.autoRotate;
      e.currentTarget.classList.toggle('active', this.autoRotate);
    });
    document.getElementById('btn-3d-start')?.addEventListener('click', () => {
      const pb = this.engine.nodes.find((n) => n.type === 'pb_start');
      if (!pb) {
        this.onToast('لا يوجد زر تشغيل (START) في الدائرة الحالية.');
        return;
      }
      soundEngine.playButtonClick();
      this.engine.setNodeProp(pb.id, 'pressed', true);
      this.onMutate();
      setTimeout(() => {
        this.engine.setNodeProp(pb.id, 'pressed', false);
        this.onMutate();
      }, 220);
    });
    document.getElementById('btn-3d-stop')?.addEventListener('click', () => {
      const pb = this.engine.nodes.find((n) => n.type === 'pb_stop');
      if (!pb) {
        this.onToast('لا يوجد زر إيقاف (STOP) في الدائرة الحالية.');
        return;
      }
      soundEngine.playButtonClick();
      this.engine.setNodeProp(pb.id, 'pressed', true);
      this.onMutate();
      setTimeout(() => {
        this.engine.setNodeProp(pb.id, 'pressed', false);
        this.onMutate();
      }, 220);
    });
    this.modalEl?.addEventListener('click', (e) => {
      if (e.target === this.modalEl) this.close();
    });
  }

  async open() {
    if (!this.modalEl || !this.mountEl) return;
    this.isOpen = true;
    this.modalEl.classList.add('open');
    if (this.statusEl) this.statusEl.textContent = 'جارٍ بناء كابينة الـ DIN Rail ثلاثية الأبعاد...';

    try {
      if (!this.THREE) {
        this.THREE = await import('https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js');
      }
      this._initWebGL();
      this.rebuildFromCircuit();
      this._startLoop();
      if (this.statusEl) {
        this.statusEl.textContent = 'WebGL 3D نشط · اسحب للتدوير 360° · اضغط على القواطع والأزرار للتشغيل الحي';
      }
    } catch {
      this._initFallback25D();
      if (this.statusEl) {
        this.statusEl.textContent = 'وضع العرض ثلاثي الأبعاد المدمج (Offline 2.5D DIN-Rail) · اضغط أزرار التحكم للتجربة';
      }
    }
  }

  close() {
    this.isOpen = false;
    this.modalEl?.classList.remove('open');
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _initWebGL() {
    if (this.renderer) {
      this._resize();
      return;
    }
    const THREE = this.THREE;
    const w = Math.max(320, this.mountEl.clientWidth);
    const h = Math.max(320, this.mountEl.clientHeight);

    this.mountEl.innerHTML = '';
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(0x091322, 1);
    this.mountEl.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    this._updateCamera();

    // Industrial studio lighting
    this.scene.add(new THREE.AmbientLight(0xdbeafe, 0.65));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(6, 10, 11);
    this.scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.5);
    rimLight.position.set(-8, -4, 6);
    this.scene.add(rimLight);

    this.cabinetGroup = new THREE.Group();
    this.scene.add(this.cabinetGroup);

    this._bindCanvasPointerEvents(this.renderer.domElement);
    window.addEventListener('resize', () => {
      if (this.isOpen) this._resize();
    });
  }

  _resize() {
    if (!this.renderer || !this.mountEl) return;
    const w = Math.max(320, this.mountEl.clientWidth);
    const h = Math.max(320, this.mountEl.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  _updateCamera() {
    if (!this.camera) return;
    const { theta, phi, radius, targetY } = this.orbit;
    const sinPhi = Math.sin(phi);
    this.camera.position.set(
      radius * sinPhi * Math.sin(theta),
      targetY + radius * Math.cos(phi),
      radius * sinPhi * Math.cos(theta)
    );
    this.camera.lookAt(0, targetY, 0);
  }

  _bindCanvasPointerEvents(domEl) {
    domEl.addEventListener('pointerdown', (e) => {
      this.pointer = { down: true, moved: false, x: e.clientX, y: e.clientY };
      domEl.setPointerCapture(e.pointerId);
    });

    domEl.addEventListener('pointermove', (e) => {
      if (!this.pointer.down) return;
      const dx = e.clientX - this.pointer.x;
      const dy = e.clientY - this.pointer.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) this.pointer.moved = true;
      this.pointer.x = e.clientX;
      this.pointer.y = e.clientY;
      this.orbit.theta -= dx * 0.008;
      this.orbit.phi = Math.max(0.45, Math.min(2.35, this.orbit.phi - dy * 0.008));
      this._updateCamera();
    });

    domEl.addEventListener('pointerup', (e) => {
      const wasClick = this.pointer.down && !this.pointer.moved;
      this.pointer.down = false;
      if (wasClick) this._handle3DClick(e, domEl);
    });

    domEl.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.orbit.radius = Math.max(6.5, Math.min(22, this.orbit.radius + e.deltaY * 0.008));
      this._updateCamera();
    }, { passive: false });
  }

  _handle3DClick(e, domEl) {
    if (!this.THREE || !this.camera) return;
    const THREE = this.THREE;
    const rect = domEl.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, this.camera);
    const hits = raycaster.intersectObjects(this.interactiveTargets, true);
    if (!hits.length) return;

    let obj = hits[0].object;
    while (obj && !obj.userData?.nodeId) obj = obj.parent;
    const nodeId = obj?.userData?.nodeId;
    if (!nodeId) return;

    const node = this.engine.nodes.find((n) => n.id === nodeId);
    if (!node) return;

    if (node.type === 'mcb_3p' || node.type === 'mcb_1p') {
      this.engine.setNodeProp(node.id, 'closed', !node.closed);
      soundEngine.playBreakerSnap();
      this.onMutate();
    } else if (node.type === 'pb_start' || node.type === 'pb_stop') {
      soundEngine.playButtonClick();
      this.engine.setNodeProp(node.id, 'pressed', true);
      this.onMutate();
      setTimeout(() => {
        this.engine.setNodeProp(node.id, 'pressed', false);
        this.onMutate();
      }, 220);
    } else if (node.type === 'estop') {
      this.engine.setNodeProp(node.id, 'pressed', !node.pressed);
      soundEngine.playBreakerSnap();
      this.onMutate();
    } else if (node.type === 'ol_power' || node.type === 'ol_contact') {
      this.engine.setTagTripped(node.tag || 'OL1', !node.tripped);
      soundEngine.playBreakerSnap();
      this.onMutate();
    }
  }

  rebuildFromCircuit() {
    if (!this.THREE || !this.cabinetGroup) {
      if (this.fallbackCanvas) this._drawFallback25D();
      return;
    }
    const THREE = this.THREE;
    while (this.cabinetGroup.children.length > 0) {
      this.cabinetGroup.remove(this.cabinetGroup.children[0]);
    }
    this.nodeMeshes.clear();
    this.wireMeshes = [];
    this.interactiveTargets = [];
    this.motorRotors = [];

    // 1. Industrial Steel Enclosure Backplate + Frame
    const backMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.45, roughness: 0.55 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.4 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.25 });
    const ductMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 });

    const backPlate = new THREE.Mesh(new THREE.BoxGeometry(11.6, 7.6, 0.25), backMat);
    backPlate.position.set(0, 0, -0.5);
    this.cabinetGroup.add(backPlate);

    // Steel rim borders
    const topRim = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.28, 1.4), frameMat);
    topRim.position.set(0, 3.85, 0.05);
    const botRim = topRim.clone(); botRim.position.y = -3.85;
    const leftRim = new THREE.Mesh(new THREE.BoxGeometry(0.28, 7.9, 1.4), frameMat);
    leftRim.position.set(-5.86, 0, 0.05);
    const rightRim = leftRim.clone(); rightRim.position.x = 5.86;
    this.cabinetGroup.add(topRim, botRim, leftRim, rightRim);

    // Two 35mm Brushed Aluminum DIN Rails + PVC Slotted Cable Ducts
    for (const ry of [1.85, -0.75]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.36, 0.14), railMat);
      rail.position.set(0, ry, -0.32);
      this.cabinetGroup.add(rail);
    }
    for (const dy of [3.1, 0.55, -2.0]) {
      const duct = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.34, 0.42), ductMat);
      duct.position.set(0, dy, -0.18);
      this.cabinetGroup.add(duct);
    }

    // Group active nodes into top DIN rail (power/breakers/contactors/VFD), bottom DIN rail (control/relays/timers/electronics), and door/motor bay
    const railTop = [];
    const railBot = [];
    const doorRow = [];
    const motors = [];

    for (const n of this.engine.nodes) {
      if (n.type === 'motor') motors.push(n);
      else if (['pb_start', 'pb_stop', 'estop', 'lamp', 'selector', 'ammeter'].includes(n.type)) doorRow.push(n);
      else if (['power_3p', 'mcb_3p', 'mcb_1p', 'km_power', 'ol_power', 'vfd'].includes(n.type)) railTop.push(n);
      else railBot.push(n);
    }

    const placeRow = (arr, yPos, maxSpan = 9.6) => {
      if (!arr.length) return;
      const step = Math.min(1.55, maxSpan / Math.max(1, arr.length));
      const startX = -((arr.length - 1) * step) / 2;
      arr.forEach((node, i) => {
        const meshObj = this._buildNodeMesh(node);
        meshObj.group.position.set(startX + i * step, yPos, 0.02);
        this.cabinetGroup.add(meshObj.group);
        this.nodeMeshes.set(node.id, meshObj);
      });
    };

    placeRow(railTop, 1.85, 9.8);
    placeRow(railBot, -0.75, 9.8);
    placeRow(doorRow, -2.95, 9.2);

    // Place 3D Industrial Motors on right exterior shelf
    motors.forEach((m, idx) => {
      const mObj = this._buildMotorMesh(m);
      mObj.group.position.set(7.4, -0.8 + idx * 3.0, 0.4);
      this.cabinetGroup.add(mObj.group);
      this.nodeMeshes.set(m.id, mObj);
    });

    // Build 3D curved tubes for circuit wires
    this._buildWireTubes();
    this.syncLiveState();
  }

  _buildNodeMesh(node) {
    const THREE = this.THREE;
    const group = new THREE.Group();
    group.userData = { nodeId: node.id };
    const parts = {};

    if (node.type === 'mcb_3p' || node.type === 'mcb_1p') {
      const w = node.type === 'mcb_3p' ? 1.05 : 0.56;
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(w, 1.35, 0.72),
        new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 })
      );
      group.add(body);
      const leverPivot = new THREE.Group();
      leverPivot.position.set(0, 0.05, 0.36);
      const lever = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.72, 0.2, 0.32),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 })
      );
      lever.position.set(0, 0, 0.12);
      leverPivot.add(lever);
      group.add(leverPivot);
      parts.leverPivot = leverPivot;
      this.interactiveTargets.push(group);
    } else if (node.type === 'km_power' || node.type === 'km_coil' || node.type === 'relay' || node.type === 'timer_coil') {
      const col = node.type === 'timer_coil' ? 0xd97706 : node.type === 'relay' ? 0x0284c7 : 0x334155;
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.12, 1.45, 0.85),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.45, metalness: 0.2 })
      );
      group.add(body);
      const plunger = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.32, 0.22),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 })
      );
      plunger.position.set(0, 0.15, 0.46);
      group.add(plunger);
      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0x475569, emissive: 0x000000 })
      );
      led.position.set(0.32, 0.45, 0.44);
      group.add(led);
      parts.plunger = plunger;
      parts.led = led;
    } else if (node.type === 'pb_start' || node.type === 'pb_stop' || node.type === 'estop') {
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.75, 0.35),
        new THREE.MeshStandardMaterial({ color: node.type === 'estop' ? 0xfacc15 : 0x1e293b, roughness: 0.5 })
      );
      group.add(base);
      const capColor = node.type === 'pb_start' ? 0x16a34a : 0xdc2626;
      const radius = node.type === 'estop' ? 0.3 : 0.22;
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius * 0.9, 0.28, 20),
        new THREE.MeshStandardMaterial({ color: capColor, roughness: 0.3 })
      );
      cap.rotation.x = Math.PI / 2;
      cap.position.set(0, 0, 0.26);
      group.add(cap);
      parts.cap = cap;
      this.interactiveTargets.push(group);
    } else if (node.type === 'lamp' || node.type === 'led') {
      const colorMap = { green: 0x10b981, red: 0xef4444, amber: 0xf59e0b, blue: 0x3b82f6 };
      const c = colorMap[node.params?.color] || 0x10b981;
      const bezel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.3, 0.2, 20),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6 })
      );
      bezel.rotation.x = Math.PI / 2;
      group.add(bezel);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 18, 18),
        new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.1, roughness: 0.2 })
      );
      dome.position.set(0, 0, 0.12);
      group.add(dome);
      parts.dome = dome;
      parts.lampColor = c;
    } else if (node.type === 'vfd') {
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 1.8, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.4, metalness: 0.3 })
      );
      group.add(body);
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.36, 0.05),
        new THREE.MeshStandardMaterial({ color: 0x064e3b, emissive: 0x10b981, emissiveIntensity: 0.5 })
      );
      screen.position.set(0, 0.4, 0.49);
      group.add(screen);
      parts.screen = screen;
    } else if (node.type === 'ol_power' || node.type === 'ol_contact') {
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, 1.15, 0.72),
        new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5 })
      );
      group.add(body);
      const tripLed = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x000000 })
      );
      tripLed.position.set(0, 0.25, 0.38);
      group.add(tripLed);
      parts.tripLed = tripLed;
      this.interactiveTargets.push(group);
    } else {
      // Standard DIN module (power block, aux contact, ammeter, sensor, electronic part)
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.88, 1.1, 0.62),
        new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.5, metalness: 0.2 })
      );
      group.add(body);
    }

    return { group, parts, type: node.type };
  }

  _buildMotorMesh(node) {
    const THREE = this.THREE;
    const group = new THREE.Group();
    group.userData = { nodeId: node.id };

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.55, roughness: 0.35 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });

    // Cast-iron stator cylinder
    const stator = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 2.2, 24), bodyMat);
    stator.rotation.z = Math.PI / 2;
    group.add(stator);

    // Terminal box on top
    const tbox = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.75), bodyMat);
    tbox.position.set(0, 1.15, 0);
    group.add(tbox);

    // Spinning rotor shaft + cooling fan blades
    const rotorGroup = new THREE.Group();
    rotorGroup.position.set(1.25, 0, 0);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.9, 16), steelMat);
    shaft.rotation.z = Math.PI / 2;
    rotorGroup.add(shaft);

    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 });
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.25, 0.16), bladeMat);
      blade.position.set(0.32, 0, 0);
      blade.rotation.x = (i * Math.PI) / 4;
      rotorGroup.add(blade);
    }
    group.add(rotorGroup);
    this.motorRotors.push({ nodeId: node.id, rotorGroup });

    return { group, parts: { rotorGroup }, type: 'motor' };
  }

  _buildWireTubes() {
    const THREE = this.THREE;
    const maxWires = Math.min(28, this.engine.wires.length);
    for (let i = 0; i < maxWires; i++) {
      const w = this.engine.wires[i];
      const nA = this.nodeMeshes.get(w.from.split(':')[0]);
      const nB = this.nodeMeshes.get(w.to.split(':')[0]);
      if (!nA || !nB) continue;

      const pA = nA.group.position.clone().add(new THREE.Vector3(0, 0.55, 0.25));
      const pB = nB.group.position.clone().add(new THREE.Vector3(0, -0.55, 0.25));
      const midZ = 0.55 + (i % 4) * 0.08;
      const mid = new THREE.Vector3((pA.x + pB.x) / 2, (pA.y + pB.y) / 2, midZ);

      const curve = new THREE.CatmullRomCurve3([pA, mid, pB]);
      const geo = new THREE.TubeGeometry(curve, 14, 0.035, 6, false);
      const mat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.5 });
      const tube = new THREE.Mesh(geo, mat);
      this.cabinetGroup.add(tube);
      this.wireMeshes.push({ wireId: w.id, mat });
    }
  }

  syncLiveState() {
    if (!this.isOpen) return;
    if (!this.THREE) {
      if (this.fallbackCanvas) this._drawFallback25D();
      return;
    }

    const colorMap = { L: 0xfb923c, L1: 0xf87171, L2: 0xfacc15, L3: 0x60a5fa, DC: 0x34d399, N: 0x38bdf8 };

    for (const node of this.engine.nodes) {
      const item = this.nodeMeshes.get(node.id);
      if (!item) continue;
      const { parts } = item;

      if (parts.leverPivot) {
        parts.leverPivot.rotation.x = node.closed ? -0.55 : 0.55;
      }
      if (parts.plunger) {
        parts.plunger.position.z = node.energized ? 0.34 : 0.48;
      }
      if (parts.led) {
        parts.led.material.emissive.setHex(node.energized ? 0x10b981 : 0x000000);
        parts.led.material.emissiveIntensity = node.energized ? 1.4 : 0;
      }
      if (parts.cap) {
        parts.cap.position.z = node.pressed ? 0.17 : 0.27;
      }
      if (parts.dome) {
        const lit = Boolean(node.energized || node.ledBrightness > 0.1);
        parts.dome.material.emissiveIntensity = lit ? 1.6 : 0.08;
      }
      if (parts.tripLed) {
        parts.tripLed.material.emissive.setHex(node.tripped ? 0xef4444 : 0x000000);
        parts.tripLed.material.emissiveIntensity = node.tripped ? 1.6 : 0;
      }
      if (parts.screen) {
        parts.screen.material.emissiveIntensity = node.energized ? 1.2 : 0.25;
      }
    }

    for (const wm of this.wireMeshes) {
      const st = this.engine.wireStates.get(wm.wireId);
      const hex = st && st.live ? (colorMap[st.net] || 0xfb923c) : 0x475569;
      wm.mat.color.setHex(hex);
    }
  }

  _startLoop() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    let last = performance.now();

    const tick = (now) => {
      if (!this.isOpen) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (this.autoRotate) {
        this.orbit.theta += dt * 0.45;
        this._updateCamera();
      }

      // Spin 3D motor rotors physically at scaled RPM & CW/CCW direction!
      for (const mr of this.motorRotors) {
        const node = this.engine.nodes.find((n) => n.id === mr.nodeId);
        if (node && (node.motorState === 'RUNNING_DELTA' || node.motorState === 'RUNNING_STAR')) {
          const speed = (node.motorRpm / 1480) * 14;
          const dir = node.motorDir === 'CCW' ? -1 : 1;
          mr.rotorGroup.rotation.x += dt * speed * dir;
        }
      }

      this.renderer?.render(this.scene, this.camera);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  /* ==================== Offline 2.5D Fallback ==================== */
  _initFallback25D() {
    this.mountEl.innerHTML = '';
    const c = document.createElement('canvas');
    c.width = 800;
    c.height = 460;
    c.style.width = '100%';
    c.style.height = '100%';
    this.mountEl.appendChild(c);
    this.fallbackCanvas = c;
    this._drawFallback25D();
  }

  _drawFallback25D() {
    const c = this.fallbackCanvas;
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#091322';
    ctx.fillRect(0, 0, c.width, c.height);

    // Enclosure box
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    ctx.fillRect(70, 40, 660, 380);
    ctx.strokeRect(70, 40, 660, 380);

    // DIN Rails
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(95, 130, 610, 14);
    ctx.fillRect(95, 280, 610, 14);

    // Draw nodes as 3D-extruded blocks
    this.engine.nodes.slice(0, 14).forEach((n, i) => {
      const col = i % 7;
      const row = Math.floor(i / 7);
      const x = 110 + col * 84;
      const y = row === 0 ? 96 : 246;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x + 6, y + 6, 68, 82);
      ctx.fillStyle = n.energized || n.motorState?.startsWith('RUNNING') ? '#065f46' : '#334155';
      ctx.fillRect(x, y, 68, 82);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, 68, 82);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(n.label.slice(0, 9), x + 5, y + 20);
      ctx.fillStyle = n.energized ? '#34d399' : '#94a3b8';
      ctx.fillText(n.type === 'motor' ? `${n.motorRpm}RPM` : (n.energized ? 'ON' : 'OFF'), x + 5, y + 65);
    });
  }
}
