export class LearnUI {
  constructor(circuitsEl, lessonsEl, { onLoadCircuit }) {
    this.circuitsEl = circuitsEl;
    this.lessonsEl = lessonsEl;
    this.onLoadCircuit = onLoadCircuit;
    this.circuits = [];
    this.lessons = [];
    this.components = [];
  }

  setData({ circuits, lessons, components }) {
    this.circuits = circuits || [];
    this.lessons = lessons || [];
    this.components = components || [];
    this.render();
  }

  render() {
    this._renderCircuits();
    this._renderLessons();
  }

  _renderCircuits() {
    if (!this.circuitsEl) return;
    if (this.circuits.length === 0) {
      this.circuitsEl.innerHTML = `<div class="loading-state">لا توجد دوائر جاهزة في ملف البيانات.</div>`;
      return;
    }

    this.circuitsEl.innerHTML = this.circuits.map((c) => `
      <article class="circuit-card">
        <div class="circuit-card-head">
          <div>
            <h3>${c.titleAr}</h3>
            <span class="en-term">${c.titleEn}</span>
          </div>
          <span class="tag tag-ready">${c.badge || c.difficulty}</span>
        </div>
        <p style="margin:0; font-size:13.8px; color:var(--ink-secondary);">${c.summary}</p>
        <ol class="circuit-steps">
          ${(c.howItWorks || []).map((step) => `<li>${step}</li>`).join('')}
        </ol>
        <div style="margin-top:auto; padding-top:8px; display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" data-load-circuit="${c.id}">افتح الدائرة في اللوحة وجرّبها</button>
        </div>
      </article>
    `).join('');

    this.circuitsEl.querySelectorAll('button[data-load-circuit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.onLoadCircuit(btn.dataset.loadCircuit);
      });
    });
  }

  _renderLessons() {
    if (!this.lessonsEl) return;
    if (this.lessons.length === 0) {
      this.lessonsEl.innerHTML = `<div class="loading-state">لا توجد دروس في ملف البيانات.</div>`;
      return;
    }

    this.lessonsEl.innerHTML = this.lessons.map((lesson) => {
      const comp = this.components.find((c) => c.id === lesson.componentId);
      const q = lesson.quickCheck;
      const quizHtml = q ? `
        <div class="quiz-box" data-lesson-quiz="${lesson.id}">
          <p class="quiz-q">اختبار سريع: ${q.question}</p>
          <div class="quiz-options">
            ${(q.options || []).map((opt, idx) => `
              <button type="button" class="quiz-opt" data-idx="${idx}" data-correct="${q.correctIndex}">${opt}</button>
            `).join('')}
          </div>
          <div class="quiz-explain">${q.explanation}</div>
        </div>
      ` : '';

      return `
        <article class="lesson-card" id="${lesson.id}">
          <div class="lesson-meta">
            <span>${comp ? `${comp.nameAr} (${comp.code})` : lesson.componentId}</span>
            <span>${lesson.level || ''} · ${lesson.duration || ''}</span>
          </div>
          <div>
            <h3>${lesson.titleAr}</h3>
            <span class="en-term">${lesson.titleEn || ''}</span>
          </div>
          <p style="margin:0; font-size:13.5px; color:var(--ink-secondary);">${lesson.summary}</p>
          <ul class="lesson-points">
            ${(lesson.keyPoints || []).map((pt) => `<li>${pt}</li>`).join('')}
          </ul>
          ${lesson.practicalTip ? `<div class="lesson-tip"><strong>نصيحة عملية:</strong> ${lesson.practicalTip}</div>` : ''}
          ${quizHtml}
        </article>
      `;
    }).join('');

    // Wire up interactive quick-check answers
    this.lessonsEl.querySelectorAll('.quiz-box').forEach((box) => {
      const buttons = box.querySelectorAll('.quiz-opt');
      const explain = box.querySelector('.quiz-explain');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.idx);
          const correct = Number(btn.dataset.correct);
          buttons.forEach((b) => {
            b.classList.remove('is-right', 'is-wrong');
            if (Number(b.dataset.idx) === correct) {
              b.classList.add('is-right');
            }
          });
          if (idx !== correct) {
            btn.classList.add('is-wrong');
          }
          if (explain) explain.classList.add('show');
        });
      });
    });
  }
}
