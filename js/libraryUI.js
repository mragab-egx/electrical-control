import { getElectricalSymbolSvg } from './symbols.js';

export class LibraryUI {
  constructor(gridEl, { onOpenLesson, onAddToWorkbench, onOpenDetails }) {
    this.gridEl = gridEl;
    this.onOpenLesson = onOpenLesson;
    this.onAddToWorkbench = onAddToWorkbench;
    this.onOpenDetails = onOpenDetails;
    this.components = [];
    this.filter = 'all';
  }

  setComponents(components) {
    this.components = components || [];
    this.render();
  }

  setFilter(filter) {
    this.filter = filter;
    this.render();
  }

  render() {
    if (!this.gridEl) return;

    const list = this.components.filter((c) => {
      if (this.filter === 'phase1') return c.phase === 1;
      if (this.filter === 'phase2') return c.phase > 1;
      return true;
    });

    if (list.length === 0) {
      this.gridEl.innerHTML = `<div class="loading-state">لا توجد عناصر مطابقة في ملف البيانات JSON.</div>`;
      return;
    }

    this.gridEl.innerHTML = list.map((c) => {
      const phaseBadge = c.availableInSim
        ? `<span class="tag tag-ready">جاهز للمحاكاة · م1</span>`
        : `<span class="tag tag-phase2">المرحلة ${c.phase} · قريبًا</span>`;

      const terminalsHtml = (c.terminals || []).map((t) => `
        <div class="terminal-row">
          <span class="terminal-pin">${t.pin}</span>
          <span class="terminal-label">${t.labelAr}</span>
        </div>
      `).join('');

      const specsHtml = (c.specs || []).slice(0, 4).map((s) => `
        <div class="spec-cell">
          <span>${s.label}</span>
          <strong>${s.value}</strong>
        </div>
      `).join('');

      const actionBtn = c.availableInSim
        ? `<button type="button" class="btn btn-sm btn-primary" data-action="add" data-id="${c.id}">جرّبه في اللوحة</button>`
        : `<button type="button" class="btn btn-sm" data-action="details" data-id="${c.id}">التفاصيل والدرس</button>`;

      return `
        <article class="comp-card" data-comp-id="${c.id}">
          <div class="comp-card-top">
            <div class="comp-symbol-box">${getElectricalSymbolSvg(c.symbolType)}</div>
            <div class="comp-title-wrap">
              <div class="comp-meta-row">
                <span class="tag-code">${c.code}</span>
                ${phaseBadge}
              </div>
              <h2 class="comp-name-ar">${c.nameAr}</h2>
              <span class="comp-name-en">${c.nameEn}</span>
            </div>
          </div>

          <div class="comp-card-body">
            <p class="comp-func">${c.shortFunction}</p>

            <div class="terminals-list">
              <div class="terminals-heading">أطراف التوصيل (Terminals)</div>
              ${terminalsHtml}
            </div>

            <div class="specs-mini">
              ${specsHtml}
            </div>
          </div>

          <div class="comp-card-foot">
            <button type="button" class="btn btn-sm btn-ghost" data-action="lesson" data-lesson="${c.lessonId}" data-id="${c.id}">الدرس القصير</button>
            ${actionBtn}
          </div>
        </article>
      `;
    }).join('');

    this.gridEl.querySelectorAll('button[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        const comp = this.components.find((c) => c.id === btn.dataset.id);
        if (!comp) return;
        if (action === 'add') {
          this.onAddToWorkbench(comp);
        } else if (action === 'lesson') {
          this.onOpenLesson(comp.lessonId, comp);
        } else {
          this.onOpenDetails(comp);
        }
      });
    });
  }
}
