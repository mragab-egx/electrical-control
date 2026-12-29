import { NODE_CATALOG, formatValueOhms } from './circuitEngine.js';
import { soundEngine } from './soundEngine.js';

const SAVED_PROJECTS_KEY = 'ec_sim_v6_saved_projects';

/**
 * Studio Pro Engineering Features (v6.0.0)
 * 1) Auto Bill of Materials (BOM) & Printable Engineering Sheet
 * 2) Smart Pre-Run Circuit Safety Audit (missing N, missing OL, interlock check, blown parts)
 * 3) Save / Load / Export / Import User Circuits (localStorage + JSON file)
 * 4) Floating Industrial HMI Operator Desk (tactile mobile-friendly START/STOP/FWD/REV/E-STOP)
 * 5) Live Power Analyzer (kW, kVA, kVAR, cosPhi, peak current)
 */
export class ProFeaturesUI {
  constructor(engine, workbenchUI, { onToast } = {}) {
    this.engine = engine;
    this.wb = workbenchUI;
    this.onToast = onToast || (() => {});

    this.proModalEl = document.getElementById('pro-modal');
    this.proModalTitle = document.getElementById('pro-modal-title');
    this.proModalBody = document.getElementById('pro-modal-body');

    this.hmiDeskEl = document.getElementById('hmi-desk');
    this.hmiButtonsEl = document.getElementById('hmi-buttons');
    this.hmiTelemetryEl = document.getElementById('hmi-telemetry');
    this.powerStripEl = document.getElementById('wb-power-strip');

    this.hmiOpen = false;
    this._bindControls();
  }

  _bindControls() {
    document.getElementById('pro-modal-close')?.addEventListener('click', () => {
      this.proModalEl?.classList.remove('open');
    });
    this.proModalEl?.addEventListener('click', (e) => {
      if (e.target === this.proModalEl) this.proModalEl.classList.remove('open');
    });

    document.getElementById('btn-bom-report')?.addEventListener('click', () => this.openBomAndProjectsModal('bom'));
    document.getElementById('btn-projects-io')?.addEventListener('click', () => this.openBomAndProjectsModal('projects'));
    document.getElementById('btn-circuit-audit')?.addEventListener('click', () => this.openSafetyAuditModal());

    document.getElementById('btn-toggle-hmi')?.addEventListener('click', () => this.toggleHmiDesk());
    document.getElementById('btn-close-hmi')?.addEventListener('click', () => this.setHmiDesk(false));
  }

  /* ==================== 1. Live Power Analyzer Strip ==================== */
  updateLivePowerAndHmi() {
    // Compute total active power, apparent power, peak current across active circuit
    let totalW = 0;
    let totalVA = 0;
    let maxA = 0;
    let activeMotor = null;

    for (const n of this.engine.nodes) {
      if (n.type === 'motor') {
        activeMotor = n;
        if (n.motorState === 'RUNNING_DELTA' || n.motorState === 'RUNNING_STAR') {
          const v = n.motorWindingV || 0;
          const i = n.motorCurrentA || 0;
          const cosphi = Number(n.params?.cosPhi) || 0.85;
          const sVA = 3 * v * i;
          totalVA += sVA;
          totalW += sVA * cosphi;
          maxA = Math.max(maxA, i);
        }
      } else if (n.branchCurrentA > 0 && n.branchVoltageV > 0) {
        const p = n.branchCurrentA * n.branchVoltageV;
        totalW += p;
        totalVA += p;
        maxA = Math.max(maxA, n.branchCurrentA);
      }
    }

    const totalKVar = Math.sqrt(Math.max(0, totalVA * totalVA - totalW * totalW)) / 1000;
    const pf = totalVA > 1 ? (totalW / totalVA) : 0;

    if (this.powerStripEl) {
      const pStr = totalW >= 1000 ? `${(totalW / 1000).toFixed(2)} kW` : `${totalW.toFixed(1)} W`;
      const sStr = totalVA >= 1000 ? `${(totalVA / 1000).toFixed(2)} kVA` : `${totalVA.toFixed(1)} VA`;
      const rpmStr = activeMotor ? `${activeMotor.motorRpm} RPM` : '--';
      this.powerStripEl.innerHTML = `
        <span class="pwr-metric"><small>P</small><strong>${pStr}</strong></span>
        <span class="pwr-metric"><small>S</small><strong>${sStr}</strong></span>
        <span class="pwr-metric"><small>Q</small><strong>${totalKVar.toFixed(2)} kVAR</strong></span>
        <span class="pwr-metric"><small>cosφ</small><strong>${pf > 0 ? pf.toFixed(2) : '--'}</strong></span>
        <span class="pwr-metric"><small>I_max</small><strong>${maxA.toFixed(2)} A</strong></span>
        <span class="pwr-metric"><small>RPM</small><strong>${rpmStr}</strong></span>
      `;
    }

    if (this.hmiOpen) {
      this._renderHmiDeskContent(activeMotor, maxA, totalW);
    }
  }

  /* ==================== 2. Floating HMI Operator Desk ==================== */
  toggleHmiDesk() {
    this.setHmiDesk(!this.hmiOpen);
  }

  setHmiDesk(open) {
    this.hmiOpen = open;
    this.hmiDeskEl?.classList.toggle('visible', open);
    document.getElementById('btn-toggle-hmi')?.classList.toggle('is-active', open);
    if (open) {
      this.updateLivePowerAndHmi();
    }
  }

  _renderHmiDeskContent(motor, maxA, totalW) {
    if (!this.hmiButtonsEl || !this.hmiTelemetryEl) return;

    const controls = this.engine.nodes.filter((n) =>
      ['mcb_3p', 'mcb_1p', 'pb_start', 'pb_stop', 'estop', 'vfd'].includes(n.type)
    );
    const lamps = this.engine.nodes.filter((n) => n.type === 'lamp' || n.type === 'led');

    const rpm = motor ? motor.motorRpm : 0;
    const dir = motor && (motor.motorState === 'RUNNING_DELTA' || motor.motorState === 'RUNNING_STAR')
      ? (motor.motorDir === 'CCW' ? 'CCW ↺' : 'CW ↻')
      : 'STOP';

    this.hmiTelemetryEl.innerHTML = `
      <div class="hmi-screen mono">
        <div><span>SPEED</span><strong>${rpm} RPM (${dir})</strong></div>
        <div><span>LOAD</span><strong>${maxA.toFixed(1)} A · ${(totalW / 1000).toFixed(2)} kW</strong></div>
      </div>
      ${lamps.length ? `
        <div class="hmi-lamps-row">
          ${lamps.map((l) => {
            const lit = l.energized || l.ledBrightness > 0.1;
            const col = l.params?.color || 'green';
            return `<span class="hmi-lamp-pill ${lit ? `lit-${col}` : ''}">${l.label}</span>`;
          }).join('')}
        </div>
      ` : ''}
    `;

    this.hmiButtonsEl.innerHTML = controls.map((n) => {
      if (n.type === 'mcb_3p' || n.type === 'mcb_1p') {
        return `<button type="button" class="hmi-btn ${n.closed ? 'is-on' : ''}" data-hmi-id="${n.id}" data-hmi-act="mcb">
          <span>${n.label}</span><small class="mono">${n.closed ? 'ON' : 'OFF'}</small>
        </button>`;
      }
      if (n.type === 'pb_start') {
        return `<button type="button" class="hmi-btn hmi-start" data-hmi-id="${n.id}" data-hmi-act="pb">
          <span>${n.label}</span><small class="mono">NO</small>
        </button>`;
      }
      if (n.type === 'pb_stop') {
        return `<button type="button" class="hmi-btn hmi-stop" data-hmi-id="${n.id}" data-hmi-act="pb">
          <span>${n.label}</span><small class="mono">NC</small>
        </button>`;
      }
      if (n.type === 'estop') {
        return `<button type="button" class="hmi-btn hmi-estop ${n.pressed ? 'is-latched' : ''}" data-hmi-id="${n.id}" data-hmi-act="estop">
          <span>E-STOP</span><small class="mono">${n.pressed ? 'LOCKED' : 'READY'}</small>
        </button>`;
      }
      if (n.type === 'vfd') {
        return `<button type="button" class="hmi-btn ${n.params?.runEnabled ? 'is-on' : ''}" data-hmi-id="${n.id}" data-hmi-act="vfd">
          <span>VFD ${n.params?.freqHz || 50}Hz</span><small class="mono">${n.params?.runEnabled ? 'RUN' : 'OFF'}</small>
        </button>`;
      }
      return '';
    }).join('') || `<div style="font-size:12px; color:#94a3b8;">لا توجد مفاتيح تحكم على اللوحة الحالية.</div>`;

    this.hmiButtonsEl.querySelectorAll('[data-hmi-id]').forEach((btn) => {
      const id = btn.dataset.hmiId;
      const act = btn.dataset.hmiAct;
      const node = this.engine.nodes.find((x) => x.id === id);
      if (!node) return;

      if (act === 'pb') {
        btn.addEventListener('click', () => {
          soundEngine.playButtonClick();
          this.engine.setNodeProp(node.id, 'pressed', true);
          this.wb.refreshSimulationView();
          setTimeout(() => {
            this.engine.setNodeProp(node.id, 'pressed', false);
            this.wb.refreshSimulationView();
          }, 220);
        });
      } else if (act === 'mcb') {
        btn.addEventListener('click', () => {
          soundEngine.playBreakerSnap();
          this.engine.setNodeProp(node.id, 'closed', !node.closed);
          this.wb.refreshSimulationView();
        });
      } else if (act === 'estop') {
        btn.addEventListener('click', () => {
          soundEngine.playBreakerSnap();
          this.engine.setNodeProp(node.id, 'pressed', !node.pressed);
          this.wb.refreshSimulationView();
        });
      } else if (act === 'vfd') {
        btn.addEventListener('click', () => {
          soundEngine.playButtonClick();
          this.engine.setNodeParam(node.id, 'runEnabled', !node.params.runEnabled);
          this.wb.refreshSimulationView();
        });
      }
    });
  }

  /* ==================== 3. Smart Pre-Run Circuit Safety Audit ==================== */
  runSafetyAudit() {
    const issues = [];
    const passes = [];
    const nodes = this.engine.nodes;
    const wires = this.engine.wires;

    if (nodes.length === 0) {
      return {
        score: 0,
        issues: [{ level: 'warn', title: 'اللوحة فارغة', detail: 'أضف عناصر أو اختر دائرة جاهزة لإجراء الفحص الهندسي.' }],
        passes: []
      };
    }

    const wiredPins = new Set();
    for (const w of wires) {
      wiredPins.add(w.from);
      wiredPins.add(w.to);
    }

    // 1. Check open MCBs
    const openMcbs = nodes.filter((n) => (n.type === 'mcb_3p' || n.type === 'mcb_1p') && !n.closed);
    if (openMcbs.length) {
      issues.push({
        level: 'info',
        title: `يوجد ${openMcbs.length} قاطع مفتوح (OFF)`,
        detail: `القواطع المفتوحة: ${openMcbs.map((x) => x.label).join('، ')}. ارفعها لتغذية الدائرة.`
      });
    } else if (nodes.some((n) => n.type === 'mcb_3p' || n.type === 'mcb_1p')) {
      passes.push('جميع القواطع الرئيسية (MCB) في وضع التوصيل I-ON.');
    }

    // 2. Check Neutral Return for AC coils/lamps
    const acLoads = nodes.filter((n) => ['km_coil', 'timer_coil', 'lamp'].includes(n.type));
    const hasNeutral = nodes.some((n) => n.type === 'rail_n');
    if (acLoads.length > 0 && !hasNeutral) {
      issues.push({
        level: 'error',
        title: 'غياب خط النيوترال (Neutral N)',
        detail: 'توجد ملفات كونتاكتور أو لمبات 220V بدون مصدر نيوترال (N) لإغلاق دائرة التحكم.'
      });
    } else if (acLoads.length > 0) {
      const unwiredA2 = acLoads.filter((n) => !wiredPins.has(`${n.id}:${n.type === 'lamp' ? 'X2' : 'A2'}`));
      if (unwiredA2.length) {
        issues.push({
          level: 'error',
          title: 'أطراف راجع (A2 / X2) غير موصولة',
          detail: `القطع التالية غير مكتملة التوصيل للنيوترال: ${unwiredA2.map((x) => x.label).join('، ')}.`
        });
      } else {
        passes.push('جميع ملفات التحكم واللمبات موصولة بمسار راجع للنيوترال.');
      }
    }

    // 3. Motor thermal overload protection check
    const hasMotor = nodes.some((n) => n.type === 'motor');
    const hasOl = nodes.some((n) => n.type === 'ol_power' || n.type === 'ol_contact');
    const hasVfd = nodes.some((n) => n.type === 'vfd');
    if (hasMotor && !hasOl && !hasVfd) {
      issues.push({
        level: 'warn',
        title: 'الموتور بدون حماية حرارية (Overload)',
        detail: 'يُوصى بإضافة أوفرلود حراري (OL) ونقطته المغلقة 95/96 لحماية الموتور من زيادة الحمل.'
      });
    } else if (hasMotor) {
      passes.push(hasVfd ? 'الموتور محمي إلكترونيًا عبر الإنفرتر VFD.' : 'توجد حماية أوفرلود حراري للموتور.');
    }

    // 4. Interlock check when >=2 power contactors exist
    const kmCoils = nodes.filter((n) => n.type === 'km_coil');
    const auxNcs = nodes.filter((n) => n.type === 'aux_nc');
    if (kmCoils.length >= 2) {
      if (auxNcs.length === 0) {
        issues.push({
          level: 'error',
          title: 'خطر قصر فازات: غياب الإنترلك الكهربي (NC 21/22)',
          detail: 'يوجد أكثر من كونتاكتور في الدائرة بدون نقاط مساعدة مغلقة (NC 21/22) للإنترلك لمنع الجذب المتزامن!'
        });
      } else {
        passes.push(`الإنترلك الكهربي مُفعّل (${auxNcs.length} نقطة NC 21/22 لمنع التداخل).`);
      }
    }

    // 5. Blown fuse / burned LED / E-Stop locked / Tripped OL
    const tripped = nodes.filter((n) => n.tripped);
    if (tripped.length) {
      issues.push({
        level: 'warn',
        title: 'الأوفرلود في حالة فصل (Tripped)',
        detail: `اضغط Reset على ${tripped.map((x) => x.label).join('، ')} لإعادة تشغيل دائرة التحكم.`
      });
    }
    const estops = nodes.filter((n) => n.type === 'estop' && n.pressed);
    if (estops.length) {
      issues.push({
        level: 'warn',
        title: 'مفتاح الطوارئ (E-Stop) مضغوط/مقفول',
        detail: 'حرّر زر الطوارئ E-Stop لاستعادة تغذية دائرة التحكم.'
      });
    }
    const blown = nodes.filter((n) => n.blown || n.ledBurned);
    if (blown.length) {
      issues.push({
        level: 'error',
        title: 'قطعة محروقة أو فيوز منصهر',
        detail: `القطع المتضررة: ${blown.map((x) => x.label).join('، ')}. استبدلها أو خفّض التيار.`
      });
    }

    // 6. Floating disconnected nodes
    const disconnected = nodes.filter((n) => {
      const spec = NODE_CATALOG[n.type];
      if (!spec) return false;
      const allPins = [...spec.topPins, ...spec.bottomPins];
      return !allPins.some((p) => wiredPins.has(`${n.id}:${p}`));
    });
    if (disconnected.length) {
      issues.push({
        level: 'warn',
        title: `توجد ${disconnected.length} قطعة غير موصولة بالأسلاك`,
        detail: disconnected.map((x) => x.label).join('، ')
      });
    } else {
      passes.push('جميع العناصر على اللوحة موصولة بالدائرة (لا توجد عناصر معزولة).');
    }

    const errCount = issues.filter((i) => i.level === 'error').length;
    const warnCount = issues.filter((i) => i.level === 'warn').length;
    const score = Math.max(20, 100 - errCount * 25 - warnCount * 10);

    return { score, issues, passes };
  }

  openSafetyAuditModal() {
    if (!this.proModalEl) return;
    const { score, issues, passes } = this.runSafetyAudit();
    this.proModalTitle.textContent = 'فاحص أمان وجودة الدائرة (Smart Safety Audit)';
    this.proModalBody.innerHTML = `
      <div class="audit-score-bar">
        <div>
          <div style="font-size:12px; color:var(--ink-muted);">تقييم السلامة الهندسية للدائرة الحالية</div>
          <strong style="font-size:24px;" class="mono">${score}%</strong>
        </div>
        <span class="sys-badge ${score >= 85 ? 'ok' : 'fault'}">${score >= 85 ? 'دائرة آمنة ومعتمدة' : 'تحتاج مراجعة هندسية'}</span>
      </div>
      ${issues.length ? `
        <div class="audit-list">
          ${issues.map((it) => `
            <div class="audit-item level-${it.level}">
              <strong>${it.title}</strong>
              <p>${it.detail}</p>
            </div>
          `).join('')}
        </div>
      ` : ''}
      ${passes.length ? `
        <div class="audit-pass-box">
          <strong>نقاط السلامة المتحققة:</strong>
          <ul>${passes.map((p) => `<li>${p}</li>`).join('')}</ul>
        </div>
      ` : ''}
    `;
    this.proModalEl.classList.add('open');
  }

  /* ==================== 4. Auto BOM, Print & Save/Load Projects ==================== */
  openBomAndProjectsModal(initialTab = 'bom') {
    if (!this.proModalEl) return;
    this.proModalTitle.textContent = initialTab === 'bom'
      ? 'جدول الكميات والمكونات (Auto BOM) والتقرير الهندسي'
      : 'حفظ واستيراد مشاريعي (Projects & JSON Export)';

    const bomRows = this._buildBomRows();
    const saved = this._getSavedProjects();

    this.proModalBody.innerHTML = `
      <div class="pro-modal-tabs">
        <button type="button" class="filter-btn ${initialTab === 'bom' ? 'active' : ''}" data-pm-tab="bom">جدول الكميات (BOM)</button>
        <button type="button" class="filter-btn ${initialTab === 'projects' ? 'active' : ''}" data-pm-tab="projects">حفظ واستيراد المشاريع (${saved.length})</button>
      </div>

      <div id="pm-pane-bom" style="display:${initialTab === 'bom' ? 'block' : 'none'};">
        <div class="bom-summary-strip mono">
          <span>العناصر: <strong>${this.engine.nodes.length}</strong></span>
          <span>الأسلاك: <strong>${this.engine.wires.length}</strong></span>
          <span>القوى: <strong>${this.engine.nodes.filter((n) => NODE_CATALOG[n.type]?.zone === 'power').length}</strong></span>
          <span>التحكم/الإلكترونيات: <strong>${this.engine.nodes.filter((n) => NODE_CATALOG[n.type]?.zone !== 'power').length}</strong></span>
        </div>
        <div style="overflow-x:auto;">
          <table class="bom-table">
            <thead>
              <tr><th>العنصر</th><th>الكمية</th><th>الرموز (Tags)</th><th>المواصفات الفنية</th></tr>
            </thead>
            <tbody>
              ${bomRows.map((r) => `
                <tr>
                  <td><strong>${r.name}</strong></td>
                  <td class="mono">${r.qty}</td>
                  <td class="mono">${r.labels}</td>
                  <td class="mono">${r.spec}</td>
                </tr>
              `).join('') || '<tr><td colspan="4" style="text-align:center;">اللوحة فارغة.</td></tr>'}
            </tbody>
          </table>
        </div>
        <div style="display:flex; gap:8px; justify-content:flex-end; margin-top:12px; flex-wrap:wrap;">
          <button type="button" class="btn btn-sm" id="btn-export-bom-csv">تصدير جدول CSV</button>
          <button type="button" class="btn btn-sm btn-primary" id="btn-print-bom">طباعة تقرير اللوحة (A4)</button>
        </div>
      </div>

      <div id="pm-pane-projects" style="display:${initialTab === 'projects' ? 'block' : 'none'};">
        <div style="display:flex; gap:8px; margin-bottom:12px; flex-wrap:wrap;">
          <input type="text" id="input-proj-name" class="drawer-search" style="flex:1; min-width:180px;" placeholder="اسم المشروع لحفظه (مثال: لوحة طلمبة مياه 2)...">
          <button type="button" class="btn btn-sm btn-primary" id="btn-save-local-proj">حفظ المشروع</button>
        </div>
        <div style="display:flex; gap:8px; margin-bottom:14px; flex-wrap:wrap;">
          <button type="button" class="btn btn-sm" id="btn-export-json">تصدير الدائرة كملف JSON</button>
          <label class="btn btn-sm" style="cursor:pointer;">
            <span>استيراد ملف JSON</span>
            <input type="file" id="input-import-json" accept=".json" style="display:none;">
          </label>
        </div>
        <div class="saved-proj-list" id="saved-proj-list">
          ${this._renderSavedProjectsHtml(saved)}
        </div>
      </div>
    `;

    // Tabs
    this.proModalBody.querySelectorAll('[data-pm-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        const t = b.dataset.pmTab;
        this.proModalBody.querySelectorAll('[data-pm-tab]').forEach((x) => x.classList.toggle('active', x.dataset.pmTab === t));
        document.getElementById('pm-pane-bom').style.display = t === 'bom' ? 'block' : 'none';
        document.getElementById('pm-pane-projects').style.display = t === 'projects' ? 'block' : 'none';
      });
    });

    // Export CSV
    document.getElementById('btn-export-bom-csv')?.addEventListener('click', () => {
      const csv = ['Component,Qty,Tags,Spec', ...bomRows.map((r) => `"${r.name}",${r.qty},"${r.labels}","${r.spec}"`)].join('\n');
      this._downloadBlob(csv, 'electrical-bom.csv', 'text/csv;charset=utf-8');
      this.onToast('تم تصدير جدول الكميات (CSV).');
    });

    // Print BOM Report
    document.getElementById('btn-print-bom')?.addEventListener('click', () => {
      window.print();
    });

    // Save Project locally
    document.getElementById('btn-save-local-proj')?.addEventListener('click', () => {
      const name = document.getElementById('input-proj-name').value.trim() || `مشروع ${new Date().toLocaleTimeString('ar-EG')}`;
      const list = this._getSavedProjects();
      list.unshift({
        id: `p_${Date.now()}`,
        name,
        savedAt: new Date().toLocaleString('ar-EG'),
        nodes: this.engine.nodes.map((n) => ({
          id: n.id, type: n.type, label: n.label, tag: n.tag, x: n.x, y: n.y,
          closed: n.closed, params: { ...(n.params || {}) }
        })),
        wires: this.engine.wires.map((w) => ({ id: w.id, from: w.from, to: w.to, kind: w.kind }))
      });
      localStorage.setItem(SAVED_PROJECTS_KEY, JSON.stringify(list.slice(0, 20)));
      this.onToast(`تم حفظ المشروع «${name}» بنجاح.`);
      this.openBomAndProjectsModal('projects');
    });

    // Export JSON
    document.getElementById('btn-export-json')?.addEventListener('click', () => {
      const payload = {
        app: 'Electrical Control Simulator v6.0.0',
        exportedAt: new Date().toISOString(),
        nodes: this.engine.nodes,
        wires: this.engine.wires
      };
      this._downloadBlob(JSON.stringify(payload, null, 2), 'circuit-project.json', 'application/json');
      this.onToast('تم تصدير ملف الدائرة (JSON).');
    });

    // Import JSON
    document.getElementById('input-import-json')?.addEventListener('change', (ev) => {
      const file = ev.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!Array.isArray(parsed.nodes)) throw new Error('Invalid');
          this.engine.loadCircuitDefinition({ nodes: parsed.nodes, wires: parsed.wires || [] });
          this.wb.renderAll();
          this.proModalEl.classList.remove('open');
          this.onToast(`تم استيراد الدائرة «${file.name}» بنجاح.`);
        } catch {
          this.onToast('ملف JSON غير صالح.');
        }
      };
      reader.readAsText(file);
    });

    this._bindSavedProjectActions();
    this.proModalEl.classList.add('open');
  }

  _buildBomRows() {
    const groups = new Map();
    for (const n of this.engine.nodes) {
      const spec = NODE_CATALOG[n.type];
      const key = n.type;
      if (!groups.has(key)) {
        groups.set(key, {
          name: spec?.defaultLabel || n.type,
          qty: 0,
          labels: [],
          spec: this._summarizeNodeSpec(n)
        });
      }
      const g = groups.get(key);
      g.qty += 1;
      g.labels.push(n.tag ? `${n.label}(${n.tag})` : n.label);
    }
    return [...groups.values()].map((g) => ({
      ...g,
      labels: g.labels.slice(0, 4).join(', ') + (g.labels.length > 4 ? '...' : '')
    }));
  }

  _summarizeNodeSpec(n) {
    const p = n.params || {};
    if (n.type === 'motor') return `${p.powerKw || 5.5}kW · 380V · ${p.ratedCurrent || 11.2}A · Rw=${p.windingResistance || 25}Ω`;
    if (n.type === 'vfd') return `3Ø 380V · 5–50Hz (Set ${p.freqHz || 50}Hz)`;
    if (n.type === 'resistor') return `${formatValueOhms(Number(p.resistance) || 470)}`;
    if (n.type === 'capacitor') return `${p.capacitanceUf || 100} µF`;
    if (n.type === 'km_coil') return `Coil ${p.ratedVoltage || 220}V · ${p.coilResistance || 1200}Ω`;
    if (n.type === 'timer_coil') return `TON ${p.delaySec || 3.5}s · ${p.ratedVoltage || 220}V`;
    if (n.type === 'mcb_3p' || n.type === 'mcb_1p') return `C${p.ratedCurrent || (n.type === 'mcb_3p' ? 32 : 10)}A`;
    if (n.type === 'ammeter') return `0–${p.maxScaleA || 30} A`;
    return `${NODE_CATALOG[n.type]?.zone === 'power' ? '380V Power' : 'Control / Aux'}`;
  }

  _getSavedProjects() {
    try {
      return JSON.parse(localStorage.getItem(SAVED_PROJECTS_KEY) || '[]');
    } catch {
      return [];
    }
  }

  _renderSavedProjectsHtml(list) {
    if (!list.length) {
      return `<div style="padding:14px; text-align:center; color:var(--ink-muted); font-size:13px;">لا توجد مشاريع محفوظة بعد. اكتب اسمًا واضغط «حفظ المشروع».</div>`;
    }
    return list.map((p) => `
      <div class="saved-proj-item">
        <div>
          <strong>${p.name}</strong>
          <div style="font-size:11.5px; color:var(--ink-muted);">${p.nodes.length} عنصر · ${p.wires.length} سلك · ${p.savedAt}</div>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn btn-sm btn-primary" data-load-proj="${p.id}">فتح</button>
          <button type="button" class="btn btn-sm btn-danger" data-del-proj="${p.id}">حذف</button>
        </div>
      </div>
    `).join('');
  }

  _bindSavedProjectActions() {
    this.proModalBody.querySelectorAll('[data-load-proj]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const proj = this._getSavedProjects().find((x) => x.id === btn.dataset.loadProj);
        if (!proj) return;
        this.engine.loadCircuitDefinition({ nodes: proj.nodes, wires: proj.wires });
        this.wb.renderAll();
        this.proModalEl.classList.remove('open');
        this.onToast(`تم فتح المشروع: ${proj.name}`);
      });
    });
    this.proModalBody.querySelectorAll('[data-del-proj]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = this._getSavedProjects().filter((x) => x.id !== btn.dataset.delProj);
        localStorage.setItem(SAVED_PROJECTS_KEY, JSON.stringify(next));
        this.openBomAndProjectsModal('projects');
      });
    });
  }

  _downloadBlob(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
