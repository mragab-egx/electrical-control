/**
 * Smart Workbench Electrical Assistant (المساعد الذكي جوه المحاكي) — v8.0.0
 * 100% offline engineering helper integrated with the live CircuitEngine & WiringGuard:
 * - Shows live wiring mistakes/warnings with 1-click "Delete bad wire"
 * - Diagnoses in real time why the motor/generator/VFD isn't running
 * - Loads ready-made circuits (Generator+ATS, VFD+Motor, Star-Delta, DOL) in 1 click
 * - Answers Arabic & English electrical questions about wiring, anatomy, faults & testing
 */

import { analyzeCircuitWiring } from './wiringGuard.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const KB = [
  {
    keys: ['مولد', 'generator', 'ديزل', 'avr', 'ats'],
    answer:
      '<strong>المولد الكهربي 3 فاز (Generator):</strong> يتكون من محرك ديزل (1500 RPM) + العضو الدوار (Rotor) + العضو الثابت (Stator U/V/W) + منظم الجهد (AVR) + حساس السرعة (MPU) + قاطع MCCB.<br>' +
      '<strong>التوصيل الصحيح:</strong> L1/L2/L3 من المولد تدخل على أطراف G1/G2/G3 في مفتاح التحويل <b>ATS</b> (والشبكة على M1/M2/M3) وخرج الـ ATS (T1/T2/T3) يغذي اللوحة والموتور. ممنوع ربط المولد مباشرة مع الشبكة!<br>' +
      'اضغط زر <b>«دائرة المولد + ATS»</b> بالأسفل لتجربته لايف بضغطة واحدة.'
  },
  {
    keys: ['انفرتر', 'إنفرتر', 'vfd', 'تردد', 'hz', 'سرعة'],
    answer:
      '<strong>توصيل الإنفرتر (VFD) مع الموتور:</strong><br>' +
      '1) دخل الكهرباء 3 فاز (L1/L2/L3) عبر قاطع MCB يدخل على <b>L1/L2/L3</b> في الإنفرتر.<br>' +
      '2) خرج الإنفرتر <b>U/V/W</b> يذهب مباشرة إلى أطراف الموتور <b>U1/V1/W1</b> (بدون كونتاكتور بينهما!).<br>' +
      '3) حرّك شريط التردد (5–50Hz) لتغيير السرعة (RPM) واضغط زر <b>FWD / REV</b> لعكس الاتجاه فورًا.'
  },
  {
    keys: ['موتور', 'motor', 'ستار', 'دلتا', 'نجمة', 'عكس', 'لف'],
    answer:
      '<strong>الموتور 3 فاز (6 أطراف U1/V1/W1 · U2/V2/W2):</strong><br>' +
      '• <b>توصيلة النجمة (★ Star):</b> اقصر U2-V2-W2 معًا وغذّي U1/V1/W1 (جهد الملف 220V وتيار بدء منخفض).<br>' +
      '• <b>توصيلة الدلتا (△ Delta):</b> اربط U1-W2 و V1-U2 و W1-V2 (جهد الملف 380V وعزم كامل 1480 RPM).<br>' +
      '• <b>عكس الاتجاه:</b> بدّل أي فازتين (مثلاً L1 مع L2) مع وجود إنترلك 21/22 بين الكونتاكتورين.'
  },
  {
    keys: ['افوميتر', 'أفوميتر', 'قياس', 'أوم', 'فولت', 'عطل', 'اختبار', 'dmm'],
    answer:
      '<strong>الاختبار بالأفوميتر (V / Ω):</strong><br>' +
      '1) اضغط زر <b>«الأفوميتر (V/Ω)»</b> في الشريط العلوي.<br>' +
      '2) لقياس <b>الفولت (V)</b>: ضع المجس الأحمر (+) على النقطة والأسود (−) على النيوترال N أو فازة أخرى (380V بين فازتين، 220V بين فازة ونيوترال).<br>' +
      '3) لقياس <b>الأوم والاستمرارية (Ω + بازر)</b>: اختر وضع Ω وفعّل خيار «عزل القطعة» لقياس مقاومة ملف الكونتاكتور (≈1.2kΩ) أو ملف الموتور (≈25Ω) أو نقطة 95/96 (≈0.05Ω).'
  },
  {
    keys: ['اوفرلود', 'أوفرلود', 'overload', '95', '96', 'يفصل'],
    answer:
      '<strong>الأوفرلود الحراري (OL):</strong> يحمي الموتور من زيادة الحمل وسقوط الفازة. اضبطه على تيار اللوحة (FLA × 1.0).<br>' +
      'النقطة المغلقة <b>95/96</b> توصل على التوالي في دائرة التحكم لتفصل ملف الكونتاكتور عند الفصل، واضغط <b>RESET</b> بعد إزالة السبب.'
  },
  {
    keys: ['كونتاكتور', 'contactor', 'سيلف', 'انترلك', 'إنترلك', 'a1', 'a2'],
    answer:
      '<strong>الكونتاكتور (KM):</strong> الملف <b>A1/A2</b> يأخذ 220V (فازة على A1 ونيوترال N على A2).<br>' +
      '• <b>السيلف هولد (Self-Hold):</b> نقطة مفتوحة <b>13/14</b> توصل بالتوازي مع زر START.<br>' +
      '• <b>الإنترلك (Interlock):</b> نقطة مغلقة <b>21/22</b> من كل كونتاكتور توضع في سكة ملف الكونتاكتور المقابل لمنع القصر.'
  },
  {
    keys: ['غلط', 'خطأ', 'قصر', 'short', 'تحذير', 'فحص'],
    answer:
      'اضغط على <b>«فحص توصيلاتي الآن»</b> وسأراجع كل الأسلاك على اللوحة فورًا وأحدد أي قصر أو توصيل خاطئ مع زر لحذفه بضغطة واحدة.'
  }
];

export class AssistantUI {
  constructor(engine, workbenchUI, { onOpenEquipment, onToast } = {}) {
    this.engine = engine;
    this.workbenchUI = workbenchUI;
    this.onOpenEquipment = onOpenEquipment;
    this.onToast = onToast;

    this.panelEl = document.getElementById('assistant-panel');
    this.toggleBtn = document.getElementById('btn-smart-assistant');
    this.badgeEl = document.getElementById('assistant-badge');
    this.closeBtn = document.getElementById('btn-close-assistant');
    this.healthEl = document.getElementById('assistant-health');
    this.chatEl = document.getElementById('assistant-chat');
    this.formEl = document.getElementById('assistant-form');
    this.inputEl = document.getElementById('assistant-input');
    this.alertBannerEl = document.getElementById('wiring-guard-banner');

    this.isOpen = false;
    this.lastAnalysis = null;

    this._bindEvents();
    this._welcomeMessage();
  }

  _bindEvents() {
    this.toggleBtn?.addEventListener('click', () => this.toggle());
    this.closeBtn?.addEventListener('click', () => this.close());

    this.panelEl?.querySelectorAll('[data-assist-action]').forEach((btn) => {
      btn.addEventListener('click', () => this._runQuickAction(btn.dataset.assistAction));
    });

    this.formEl?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = this.inputEl?.value.trim();
      if (!q) return;
      this.inputEl.value = '';
      this.ask(q);
    });
  }

  _welcomeMessage() {
    if (!this.chatEl) return;
    this.chatEl.innerHTML = `
      <div class="assist-msg bot">
        أهلًا بك في <b>المساعد الذكي للمحاكي</b> ⚡<br>
        أراقب توصيلاتك لحظيًا وأنبهك فورًا لو في أي توصيل غلط أو قصر، وأساعدك في المولد والإنفرتر VFD والموتور واختبار الأعطال. اسألني أي سؤال أو اختر زرًا سريعًا!
      </div>
    `;
  }

  toggle() {
    this.isOpen = !this.isOpen;
    this.panelEl?.classList.toggle('open', this.isOpen);
    this.toggleBtn?.classList.toggle('active', this.isOpen);
    if (this.isOpen) this.updateLive(this.lastAnalysis || analyzeCircuitWiring(this.engine));
  }

  open() {
    this.isOpen = true;
    this.panelEl?.classList.add('open');
    this.toggleBtn?.classList.add('active');
    this.updateLive(this.lastAnalysis || analyzeCircuitWiring(this.engine));
  }

  close() {
    this.isOpen = false;
    this.panelEl?.classList.remove('open');
    this.toggleBtn?.classList.remove('active');
  }

  updateLive(analysis) {
    this.lastAnalysis = analysis || analyzeCircuitWiring(this.engine);
    const { issues, criticalCount, warnCount, motorHint } = this.lastAnalysis;

    // Update toolbar badge
    const total = criticalCount + warnCount;
    if (this.badgeEl) {
      this.badgeEl.textContent = total > 0 ? String(total) : '';
      this.badgeEl.hidden = total === 0;
      this.badgeEl.classList.toggle('is-error', criticalCount > 0);
    }

    // Update live top warning banner on the Workbench whenever there's an error/warning
    if (this.alertBannerEl) {
      if (issues.length === 0) {
        this.alertBannerEl.hidden = true;
        this.alertBannerEl.innerHTML = '';
      } else {
        const top = issues[0];
        this.alertBannerEl.hidden = false;
        this.alertBannerEl.className = `wiring-guard-banner is-${top.severity}`;
        this.alertBannerEl.innerHTML = `
          <div class="wg-main">
            <span class="wg-icon">${top.severity === 'error' ? '⛔' : '⚠'}</span>
            <div>
              <strong>${esc(top.title)}</strong>
              <div class="wg-sub">${esc(top.detail)} <b>الحل:</b> ${esc(top.fix)}</div>
            </div>
          </div>
          <div class="wg-actions">
            ${top.wireId ? `<button type="button" class="btn btn-sm btn-danger" data-wg-del="${esc(top.wireId)}">حذف السلك الغلط</button>` : ''}
            <button type="button" class="btn btn-sm" data-wg-open-assist="1">التفاصيل (${issues.length})</button>
          </div>
        `;
        this.alertBannerEl.querySelector('[data-wg-del]')?.addEventListener('click', (e) => {
          const wid = e.currentTarget.dataset.wgDel;
          this.workbenchUI._pushHistory();
          this.engine.removeWire(wid);
          this.workbenchUI._pushHistory();
          this.workbenchUI.refreshSimulationView();
          this.onToast?.('تم حذف السلك الخاطئ.');
        });
        this.alertBannerEl.querySelector('[data-wg-open-assist]')?.addEventListener('click', () => this.open());
      }
    }

    // Update live diagnostics inside Assistant drawer
    if (!this.healthEl) return;
    const issuesHtml = issues.length
      ? issues.map((iss) => `
          <div class="assist-issue is-${iss.severity}">
            <div class="assist-issue-title">${iss.severity === 'error' ? '⛔' : '⚠'} ${esc(iss.title)}</div>
            <div class="assist-issue-body">${esc(iss.detail)}<br><b>التصحيح:</b> ${esc(iss.fix)}</div>
            ${iss.wireId ? `<button type="button" class="btn btn-sm btn-danger" style="margin-top:6px;" data-assist-del-wire="${esc(iss.wireId)}">حذف السلك الغلط</button>` : ''}
          </div>
        `).join('')
      : `<div class="assist-ok">✅ التوصيلات الحالية سليمة — لا يوجد قصر أو أخطاء توصيل.</div>`;

    const motorHtml = motorHint
      ? `<div class="assist-motor ${motorHint.ok ? 'ok' : 'wait'}">${motorHint.ok ? '🟢' : '💡'} ${esc(motorHint.text)}</div>`
      : '';

    this.healthEl.innerHTML = `${issuesHtml}${motorHtml}`;
    this.healthEl.querySelectorAll('[data-assist-del-wire]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.workbenchUI._pushHistory();
        this.engine.removeWire(btn.dataset.assistDelWire);
        this.workbenchUI._pushHistory();
        this.workbenchUI.refreshSimulationView();
        this.onToast?.('تم حذف السلك الخاطئ.');
      });
    });
  }

  _runQuickAction(action) {
    if (action === 'why-motor') {
      const a = analyzeCircuitWiring(this.engine);
      this.updateLive(a);
      const reply = a.issues.length > 0
        ? `وجدت <b>${a.issues.length}</b> ملاحظة على التوصيل (أهمها: ${esc(a.issues[0].title)}). ${a.motorHint ? '<br>' + esc(a.motorHint.text) : ''}`
        : (a.motorHint ? esc(a.motorHint.text) : 'لا يوجد موتور على اللوحة حاليًا — أضف موتور من قائمة القطع أو اختر دائرة جاهزة.');
      this._appendChat('ليه الموتور مش بيلف؟', reply);
    } else if (action === 'check-wiring') {
      const a = analyzeCircuitWiring(this.engine);
      this.updateLive(a);
      const reply = a.issues.length === 0
        ? '✅ فحصت كل الأسلاك والجهود: التوصيلات سليمة ولا يوجد قصر أو جهد زائد.'
        : a.issues.map((i) => `${i.severity === 'error' ? '⛔' : '⚠'} <b>${esc(i.title)}</b>: ${esc(i.fix)}`).join('<br>');
      this._appendChat('افحص توصيلاتي الآن', reply);
    } else if (action === 'load-gen') {
      this.workbenchUI.loadCircuitById('gen-ats-motor');
      this._appendChat('حمّل دائرة المولد + ATS', '✅ تم تحميل دائرة <b>المولد الديزل + ATS + الموتور</b>! جرّب فصل قاطع الشبكة Q_MAIN أو إيقاف/تشغيل المولد GEN1 من زر ON/OFF.');
    } else if (action === 'load-vfd') {
      this.workbenchUI.loadCircuitById('vfd-motor-direct');
      this._appendChat('حمّل دائرة الإنفرتر VFD', '✅ تم تحميل دائرة <b>الإنفرتر VFD + الموتور 3 فاز</b>! حرّك شريط التردد (Hz) وجرّب زر FWD/REV لعكس اتجاه الدوران.');
    } else if (action === 'open-dmm') {
      document.getElementById('tool-probe')?.click();
      this._appendChat('افتح الأفوميتر', 'تم فتح <b>الأفوميتر الرقمي (V/Ω)</b>. اضغط على أي طرفين في الدائرة لقياس الجهد أو الأوم والاستمرارية.');
    } else if (action === 'open-gen-anatomy') {
      this.close();
      this.onOpenEquipment?.('generator');
    }
  }

  ask(question) {
    const q = question.toLowerCase();
    // Live diagnostic questions
    if (/ليه|مش بيلف|متوقف|شغال|واقف|فحص|غلط|خطأ/.test(q) && !/مولد|انفرتر|إنفرتر|ستار/.test(q)) {
      const a = analyzeCircuitWiring(this.engine);
      this.updateLive(a);
      const parts = [];
      if (a.issues.length) parts.push(`⛔ ${esc(a.issues[0].title)} — ${esc(a.issues[0].fix)}`);
      if (a.motorHint) parts.push(`💡 ${esc(a.motorHint.text)}`);
      if (parts.length) {
        this._appendChat(question, parts.join('<br>'));
        return;
      }
    }

    const hit = KB.find((entry) => entry.keys.some((k) => q.includes(k)));
    if (hit) {
      this._appendChat(question, hit.answer);
      return;
    }

    this._appendChat(
      question,
      'يمكنني مساعدتك في: <b>تشغيل وتوصيل المولد و ATS</b>، <b>توصيل الإنفرتر VFD والموتور</b>، <b>ستار-دلتا وعكس الحركة</b>، <b>القياس بالأفوميتر</b>، و<b>كشف أخطاء التوصيل على اللوحة</b>. اكتب اسم المعدة أو اضغط أحد الأزرار السريعة بالأعلى!'
    );
  }

  _appendChat(userText, botHtml) {
    if (!this.chatEl) return;
    this.chatEl.insertAdjacentHTML(
      'beforeend',
      `<div class="assist-msg user">${esc(userText)}</div><div class="assist-msg bot">${botHtml}</div>`
    );
    this.chatEl.scrollTop = this.chatEl.scrollHeight;
  }
}
