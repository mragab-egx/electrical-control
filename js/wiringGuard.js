/**
 * Real-Time Smart Wiring Mistake Detector & Live Circuit Diagnostics (v8.0.0)
 * Inspects newly drawn wires and the solved MNA network to catch shorts,
 * VFD backfeeds, overvoltage, single-phasing, missing neutrals, and open coils.
 */

import { cAbs, cSub } from './mnaSolver.js';

const SOURCE_TYPES = new Set(['power_3p', 'generator_3p', 'rail_l', 'rail_n', 'dc_source']);
const DC_ELEC_TYPES = new Set(['led', 'resistor', 'capacitor', 'diode', 'transistor', 'ic', 'potentiometer']);
const PHASE_PINS = new Set(['L1', 'L2', 'L3']);

function splitPin(pinKey) {
  const idx = String(pinKey || '').indexOf(':');
  if (idx === -1) return { nodeId: pinKey, pin: '' };
  return { nodeId: pinKey.slice(0, idx), pin: pinKey.slice(idx + 1) };
}

export function analyzeCircuitWiring(engine, justAddedWire = null) {
  const issues = [];
  const badWireIds = new Set();
  const nodeMap = new Map((engine.nodes || []).map((n) => [n.id, n]));
  const wires = engine.wires || [];
  const V = (pin) => engine.pinVoltages?.get(pin) || { re: 0, im: 0 };

  const addIssue = ({ severity, wireId = null, title, detail, fix }) => {
    // Deduplicate by title + wireId
    if (issues.some((i) => i.title === title && i.wireId === wireId)) return;
    if (wireId) badWireIds.add(wireId);
    issues.push({ severity, wireId, title, detail, fix });
  };

  for (const w of wires) {
    if (w.faultOpen) continue;
    const a = splitPin(w.from);
    const b = splitPin(w.to);
    const nA = nodeMap.get(a.nodeId);
    const nB = nodeMap.get(b.nodeId);
    if (!nA || !nB) continue;

    // 1. Same-component illegal short (except valid Motor Star/Delta bridges)
    if (nA.id === nB.id) {
      const validMotorBridge =
        nA.type === 'motor' &&
        (
          (['U2', 'V2', 'W2'].includes(a.pin) && ['U2', 'V2', 'W2'].includes(b.pin)) ||
          (a.pin === 'U1' && b.pin === 'W2') || (a.pin === 'W2' && b.pin === 'U1') ||
          (a.pin === 'V1' && b.pin === 'U2') || (a.pin === 'U2' && b.pin === 'V1') ||
          (a.pin === 'W1' && b.pin === 'V2') || (a.pin === 'V2' && b.pin === 'W1')
        );
      if (!validMotorBridge) {
        addIssue({
          severity: 'error',
          wireId: w.id,
          title: `توصيل خاطئ على نفس القطعة (${nA.label}: ${a.pin} ↔ ${b.pin})`,
          detail: 'أنت قافل طرفين على نفس القطعة بسلك مباشر — ده بيعمل قصر أو بيلغي وظيفة القطعة!',
          fix: 'احذف السلك ده ووصّل كل طرف بالعنصر التالي في المسار.'
        });
      }
    }

    // 2. Direct source phase-to-phase or phase-to-neutral or DC + to - short
    if (SOURCE_TYPES.has(nA.type) && SOURCE_TYPES.has(nB.type)) {
      const diffPhases = PHASE_PINS.has(a.pin) && PHASE_PINS.has(b.pin) && a.pin !== b.pin;
      const phaseToN =
        ((PHASE_PINS.has(a.pin) || a.pin === 'L') && b.pin === 'N') ||
        ((PHASE_PINS.has(b.pin) || b.pin === 'L') && a.pin === 'N');
      const dcShort = (a.pin === '+' && b.pin === '-') || (a.pin === '-' && b.pin === '+');
      const genToMains =
        (nA.type === 'generator_3p' && nB.type === 'power_3p') ||
        (nB.type === 'generator_3p' && nA.type === 'power_3p');

      if (genToMains) {
        addIssue({
          severity: 'error',
          wireId: w.id,
          title: 'خطر! توصيل المولد مباشرة بالشبكة بدون ATS',
          detail: 'ربط أطراف المولد مباشرة مع الشبكة يسبب تصادم فازات وتدمير المولد فورًا.',
          fix: 'استخدم مفتاح تحويل أوتوماتيك (ATS) للفصل الكامل بين الشبكة والمولد.'
        });
      } else if (diffPhases) {
        addIssue({
          severity: 'error',
          wireId: w.id,
          title: `قصر مباشر بين فازتين (${a.pin} ↔ ${b.pin}) — 380V Short!`,
          detail: 'توصيل فازتين مختلفتين مباشرة بسلك بدون حمل يسبب تيار قصر هائل وانفجار القاطع.',
          fix: 'احذف السلك فورًا؛ كل فازة (L1/L2/L3) تروح لقطب مستقل في القاطع أو الكونتاكتور.'
        });
      } else if (phaseToN || dcShort) {
        addIssue({
          severity: 'error',
          wireId: w.id,
          title: dcShort ? 'قصر مباشر على مصدر الـ DC (+ مع −)!' : 'قصر مباشر بين الفازة والنيوترال (L ↔ N)!',
          detail: 'وصلت الطرف الحي مباشرة بالراجع بدون حمل (لمبة/ملف/مقاومة).',
          fix: 'احذف السلك وضع الحمل (ملف كونتاكتور أو لمبة أو مقاومة) بين الطرفين.'
        });
      }
    }

    // 3. VFD Output U/V/W wired to a power source (destroys VFD IGBTs!)
    const vfdOutA = nA.type === 'vfd' && ['U', 'V', 'W'].includes(a.pin);
    const vfdOutB = nB.type === 'vfd' && ['U', 'V', 'W'].includes(b.pin);
    if ((vfdOutA && SOURCE_TYPES.has(nB.type)) || (vfdOutB && SOURCE_TYPES.has(nA.type))) {
      addIssue({
        severity: 'error',
        wireId: w.id,
        title: 'خطر تدمير الإنفرتر VFD! (دخل الكهرباء على الخرج U/V/W)',
        detail: 'أطراف U/V/W هي خرج للموتور فقط — توصيل الكهرباء عليها يحرق ترانزستورات IGBT فورًا!',
        fix: 'وصّل مصدر 3 فاز على دخل الإنفرتر L1/L2/L3، ووصّل U/V/W بأطراف الموتور U1/V1/W1.'
      });
    }

    // 4. Detected dead-short high current in MNA (> 180 A on a wire)
    const ws = engine.wireStates?.get(w.id);
    if (ws && ws.currentA > 180) {
      addIssue({
        severity: 'error',
        wireId: w.id,
        title: `تيار قصر خطير جدًا (${ws.currentA.toFixed(0)} A) على السلك!`,
        detail: `السلك بين ${nA.label}:${a.pin} و ${nB.label}:${b.pin} يمر به تيار قصر مباشر (Short Circuit).`,
        fix: 'افصل السلك فورًا وتأكد إنك لم تقصر فازتين أو فازة مع نيوترال.'
      });
    }
  }

  // 5. Component-level live checks
  for (const n of engine.nodes || []) {
    const p = n.params || {};
    const connectedPins = new Set();
    for (const w of wires) {
      if (w.faultOpen) continue;
      if (w.from.startsWith(`${n.id}:`)) connectedPins.add(w.from.split(':')[1]);
      if (w.to.startsWith(`${n.id}:`)) connectedPins.add(w.to.split(':')[1]);
    }

    // Overvoltage on 220V coil (connected phase-to-phase 380V)
    if (n.type === 'km_coil' || n.type === 'timer_coil') {
      const vCoil = cAbs(cSub(V(`${n.id}:A1`), V(`${n.id}:A2`)));
      const rated = Number(p.ratedVoltage) || 220;
      if (vCoil > rated * 1.35) {
        addIssue({
          severity: 'error',
          title: `جهد زائد على ملف ${n.label} (${vCoil.toFixed(0)}V على ملف ${rated}V!)`,
          detail: 'الملف واصل بين فازتين 380V بدل فازة ونيوترال 220V — الملف سيسخن ويحترق!',
          fix: 'وصّل الطرف A2 بخط النيوترال N (0V) وليس بفازة أخرى.'
        });
      }
      if (connectedPins.has('A1') && !connectedPins.has('A2')) {
        addIssue({
          severity: 'warn',
          title: `ملف ${n.label} ناقصه سلك النيوترال (A2 مفتوح)`,
          detail: 'وصلت تغذية على A1 لكن A2 غير موصل بالنيوترال N، فالملف لن يجذب أبدًا.',
          fix: `وصّل طرف ${n.label}:A2 بخط النيوترال N.`
        });
      }
    }

    // Overvoltage on DC electronic parts
    if (DC_ELEC_TYPES.has(n.type)) {
      const maxPinV = Math.max(
        ...Array.from(connectedPins).map((pin) => cAbs(V(`${n.id}:${pin}`))),
        0
      );
      if (maxPinV > 60) {
        addIssue({
          severity: 'error',
          title: `جهد 220V/380V واصل لقطعة إلكترونية DC (${n.label})!`,
          detail: `القطعة ${n.label} مصممة لدوائر DC منخفضة الجهد (5–24V) وليس لجهد ${maxPinV.toFixed(0)}V AC.`,
          fix: 'استخدم مصدر DC 12V أو محول خفض قبل القطع الإلكترونية.'
        });
      }
    }

    // Motor checks: single-phasing or unbridged U2/V2/W2
    if (n.type === 'motor') {
      if (n.motorState === 'PHASE_LOSS') {
        addIssue({
          severity: 'error',
          title: `فقدان فازة على الموتور ${n.label} (Single Phasing!)`,
          detail: 'الموتور واصل له فازة أو فازتين فقط؛ سيصدر طنينًا ويسخن بسرعة وقد يحترق ملفه.',
          fix: 'تأكد من توصيل الفازات الثلاث L1/L2/L3 إلى U1/V1/W1 ومن سلامة القاطع والكونتاكتور.'
        });
      } else if (
        (connectedPins.has('U1') || connectedPins.has('V1') || connectedPins.has('W1')) &&
        !connectedPins.has('U2') && !connectedPins.has('V2') && !connectedPins.has('W2')
      ) {
        addIssue({
          severity: 'warn',
          title: `أطراف نهاية الموتور ${n.label} (U2/V2/W2) غير موصلة!`,
          detail: 'ملفات الموتور مفتوحة من الأسفل ولن يمر فيها تيار ولن يدور الموتور.',
          fix: 'للتوصيل نجمة (★ Star): اربط U2 مع V2 ومع W2. أو استخدم دائرة ستار-دلتا الجاهزة.'
        });
      }
    }
  }

  // Highlight if the just-added wire triggered an error
  const justAddedError = justAddedWire
    ? issues.find((i) => i.wireId === justAddedWire.id && i.severity === 'error') || null
    : null;

  const criticalCount = issues.filter((i) => i.severity === 'error').length;
  const warnCount = issues.filter((i) => i.severity === 'warn').length;

  return {
    issues,
    badWireIds,
    criticalCount,
    warnCount,
    justAddedError,
    motorHint: diagnoseStoppedMotor(engine)
  };
}

/**
 * Inspects the live board to tell the user the EXACT reason their motor isn't running.
 */
export function diagnoseStoppedMotor(engine) {
  const nodes = engine.nodes || [];
  const motor = nodes.find((n) => n.type === 'motor');
  if (!motor) return null;

  if (motor.motorState === 'RUNNING_DELTA' || motor.motorState === 'RUNNING_STAR') {
    const modeTxt = motor.motorState === 'RUNNING_DELTA' ? 'دلتا / كامل السرعة' : 'نجمة ★';
    return {
      ok: true,
      text: `الموتور ${motor.label} يدور بنجاح (${motor.motorRpm} RPM · ${modeTxt} · ${motor.motorCurrentA.toFixed(1)}A · ${motor.motorDir === 'CCW' ? 'عكسي ↺' : 'أمامي ↻'}).`
    };
  }

  if (engine.activeFault) {
    return {
      ok: false,
      text: 'يوجد عطل محقون في الدائرة! افتح الأفوميتر (V/Ω) وقِس الفولت والاستمرارية لتحديد القطعة العاطلة.'
    };
  }

  const offGen = nodes.find((n) => n.type === 'generator_3p' && !n.params?.running);
  const hasMains = nodes.some((n) => n.type === 'power_3p');
  if (offGen && !hasMains) {
    return { ok: false, text: `المولد ${offGen.label} متوقف (OFF) — اضغط زر التشغيل ON على جسم المولد لتوليد 380V.` };
  }

  const openBreaker = nodes.find((n) => (n.type === 'mcb_3p' || n.type === 'mcb_1p' || n.type === 'rccb') && !n.closed);
  if (openBreaker) {
    return { ok: false, text: `القاطع ${openBreaker.label} مفصول (OFF) — اضغط على ذراع القاطع لرفعه إلى ON.` };
  }

  const latchedEstop = nodes.find((n) => n.type === 'estop' && n.pressed);
  if (latchedEstop) {
    return { ok: false, text: `مفتاح الطوارئ ${latchedEstop.label} مضغوط ومقفل — اضغط عليه لتحريره.` };
  }

  const trippedOl = nodes.find((n) => (n.type === 'ol_contact' || n.type === 'ol_power') && n.tripped);
  if (trippedOl) {
    return { ok: false, text: `الأوفرلود ${trippedOl.tag || trippedOl.label} فاصل — اضغط زر RESET لإعادة التعيين.` };
  }

  const stoppedVfd = nodes.find((n) => n.type === 'vfd' && !n.params?.runEnabled);
  if (stoppedVfd) {
    return { ok: false, text: `الإنفرتر ${stoppedVfd.label} في وضع OFF — اضغط زر ▶ ON على وجه الإنفرتر لتشغيل الموتور.` };
  }

  const stoppedSs = nodes.find((n) => n.type === 'soft_starter' && !n.params?.runEnabled);
  if (stoppedSs) {
    return { ok: false, text: `بادئ الحركة ${stoppedSs.label} متوقف — اضغط زر ▶ ON لتبدأ مرحلة التسارع الناعم.` };
  }

  const atsNone = nodes.find((n) => n.type === 'ats_switch' && n.activeSource === 'NONE');
  if (atsNone) {
    return { ok: false, text: `مفتاح التحويل ${atsNone.label} لا يرى مصدر كهرباء — شغّل قاطع الشبكة أو المولد GEN1.` };
  }

  const startBtn = nodes.find((n) => n.type === 'pb_start');
  const kmCoil = nodes.find((n) => n.type === 'km_coil' && !n.energized);
  if (startBtn && kmCoil) {
    return { ok: false, text: `الدائرة جاهزة — اضغط على زر ${startBtn.label} (أو من لوحة HMI) لجذب الكونتاكتور ${kmCoil.tag || kmCoil.label} وتدوير الموتور.` };
  }

  return { ok: false, text: `الموتور ${motor.label} متوقف — تأكد من توصيل الفازات الثلاث L1/L2/L3 إلى U1/V1/W1 وقفل النجمة U2-V2-W2.` };
}
