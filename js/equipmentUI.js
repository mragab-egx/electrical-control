/**
 * Equipment library UI — 12 industrial equipment pages with 5 structured tabs
 * (Terminals, Ratings, Parameters, Common Faults, Multimeter Tests) plus 3 extra
 * tool cards (Connectors Pinouts, PDF Manuals & OCR, Camera Reader).
 */

import { EQUIPMENT, GROUPS, EXTRA_PAGES, findEquipment } from './equipmentData.js';
import { EQUIPMENT_ANATOMY } from './equipmentAnatomy.js';
import { faultsForEquipment } from './faultsData.js';
import { getElectricalSymbolSvg } from './symbols.js';
import { p, t, S, isRtl } from './i18n.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class EquipmentUI {
  constructor({
    gridEl,
    detailEl,
    groupsEl,
    searchEl,
    countEl,
    onOpenFault,
    onOpenFaultDetail,
    onTryInBench,
    onOpenLesson,
    onShowExtra
  }) {
    this.gridEl = gridEl;
    this.detailEl = detailEl;
    this.groupsEl = groupsEl;
    this.searchEl = searchEl;
    this.countEl = countEl;
    this.onOpenFault = onOpenFault;
    this.onOpenFaultDetail = onOpenFaultDetail;
    this.onTryInBench = onTryInBench;
    this.onOpenLesson = onOpenLesson;
    this.onShowExtra = onShowExtra;

    this.filter = 'all';
    this.query = '';
    this.openId = null;
    this.activeTab = 'terminals';
    this.components = [];

    this.searchEl?.addEventListener('input', () => {
      this.query = this.searchEl.value.trim().toLowerCase();
      this.renderGrid();
    });
  }

  setComponents(components) {
    this.components = Array.isArray(components) ? components : [];
  }

  render() {
    this.renderGroups();
    this.renderGrid();
    if (this.openId) {
      this.renderDetail();
    }
  }

  renderGroups() {
    if (!this.groupsEl) return;
    this.groupsEl.innerHTML = GROUPS.map((g) => `
      <button type="button" class="filter-btn ${this.filter === g.id ? 'active' : ''}" data-eq-group="${g.id}">
        ${esc(p(g.name))}
      </button>
    `).join('');

    this.groupsEl.querySelectorAll('[data-eq-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.filter = btn.dataset.eqGroup;
        this.renderGroups();
        this.renderGrid();
      });
    });
  }

  _matchesQuery(item) {
    if (!this.query) return true;
    const hay = [
      item.id,
      item.code,
      item.name?.ar,
      item.name?.en,
      item.tag?.ar,
      item.tag?.en
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return hay.includes(this.query);
  }

  renderGrid() {
    if (!this.gridEl) return;
    const items = EQUIPMENT.filter(
      (eq) => (this.filter === 'all' || eq.group === this.filter) && this._matchesQuery(eq)
    );
    const extras = this.filter === 'all'
      ? EXTRA_PAGES.filter((x) => this._matchesQuery(x))
      : [];

    const total = items.length + extras.length;
    if (this.countEl) {
      this.countEl.textContent = `${total} ${p(S.results)}`;
    }

    const arrow = isRtl() ? '‹' : '›';

    const eqCards = items.map((eq) => {
      const fc = faultsForEquipment(eq.id).length;
      const badge = fc > 0
        ? `<span class="eq-badge">${fc} ${t(fc === 1 ? 'عطل' : 'أعطال', fc === 1 ? 'fault' : 'faults')}</span>`
        : '';
      return `
        <button type="button" class="eq-card" data-eq-id="${esc(eq.id)}">
          <div class="eq-card-symbol">${getElectricalSymbolSvg(eq.symbol)}</div>
          <div class="eq-card-body">
            <div class="eq-card-top">
              <span class="tag-code">${esc(eq.code)}</span>
              ${badge}
            </div>
            <div class="eq-card-name">${esc(p(eq.name))}</div>
            <div class="eq-card-tag">${esc(p(eq.tag))}</div>
          </div>
          <span class="eq-card-arrow" aria-hidden="true">${arrow}</span>
        </button>
      `;
    });

    const extraCards = extras.map((x) => {
      const icon = x.extra === 'pinouts' ? '⌗' : x.extra === 'manuals' ? '▤' : '◉';
      return `
        <button type="button" class="eq-card eq-card-extra" data-eq-extra="${esc(x.extra)}">
          <div class="eq-card-symbol eq-extra-symbol" aria-hidden="true">${icon}</div>
          <div class="eq-card-body">
            <div class="eq-card-top">
              <span class="tag-code">${esc(x.code)}</span>
            </div>
            <div class="eq-card-name">${esc(p(x.name))}</div>
            <div class="eq-card-tag">${esc(p(x.tag))}</div>
          </div>
          <span class="eq-card-arrow" aria-hidden="true">${arrow}</span>
        </button>
      `;
    });

    if (total === 0) {
      this.gridEl.innerHTML = `<div class="loading-state">${esc(t('مفيش معدات مطابقة للبحث.', 'No matching equipment.'))}</div>`;
      return;
    }

    this.gridEl.innerHTML = [...eqCards, ...extraCards].join('');

    this.gridEl.querySelectorAll('[data-eq-id]').forEach((card) => {
      card.addEventListener('click', () => this.open(card.dataset.eqId));
    });
    this.gridEl.querySelectorAll('[data-eq-extra]').forEach((card) => {
      card.addEventListener('click', () => this.onShowExtra?.(card.dataset.eqExtra));
    });
  }

  open(id) {
    const eq = findEquipment(id);
    if (!eq) return;
    this.openId = id;
    this.activeTab = EQUIPMENT_ANATOMY[id] ? 'anatomy' : 'terminals';

    const sec = document.getElementById('section-equipment');
    sec?.classList.add('detail-open');
    const controls = sec?.querySelector('.eq-controls');
    if (controls) controls.setAttribute('hidden', '');
    if (this.gridEl) this.gridEl.hidden = true;
    ['eq-extra-pinouts', 'eq-extra-manuals', 'eq-extra-reader'].forEach((eid) => {
      const el = document.getElementById(eid);
      if (el) el.hidden = true;
    });
    if (this.detailEl) this.detailEl.hidden = false;

    const hash = `#/equipment/${id}`;
    if (location.hash !== hash) {
      history.replaceState(null, '', hash);
    }

    this.renderDetail();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  close() {
    this.openId = null;
    const sec = document.getElementById('section-equipment');
    sec?.classList.remove('detail-open');
    const controls = sec?.querySelector('.eq-controls');
    if (controls) controls.removeAttribute('hidden');
    if (this.detailEl) {
      this.detailEl.hidden = true;
      this.detailEl.innerHTML = '';
    }
    if (this.gridEl) this.gridEl.hidden = false;
    if (location.hash.startsWith('#/equipment/')) {
      history.replaceState(null, '', '#/equipment');
    }
  }

  renderDetail() {
    if (!this.detailEl || !this.openId) return;
    const eq = findEquipment(this.openId);
    if (!eq) {
      this.close();
      return;
    }

    const linkedFaults = faultsForEquipment(eq.id);
    const matchingComp = this.components.find(
      (c) => c.id === eq.id || c.symbolType === eq.symbol || c.code === eq.code
    );
    const backArrow = isRtl() ? '→' : '←';

    const tabs = [
      ...(EQUIPMENT_ANATOMY[eq.id] ? [{ id: 'anatomy', label: t('كيف يعمل ومكوناته', 'How it works & parts') }] : []),
      { id: 'terminals', label: p(S.terminals) },
      { id: 'ratings', label: p(S.ratings) },
      { id: 'params', label: p(S.params) },
      { id: 'faults', label: `${p(S.faults)}${linkedFaults.length ? ` (${linkedFaults.length})` : ''}` },
      { id: 'test', label: p(S.test) }
    ];

    this.detailEl.innerHTML = `
      <div class="eq-detail-head">
        <button type="button" class="btn btn-sm" id="eq-back">${backArrow} ${esc(p(S.back))}</button>
        <div class="eq-detail-title">
          <div class="eq-detail-symbol">${getElectricalSymbolSvg(eq.symbol)}</div>
          <div>
            <span class="tag-code">${esc(eq.code)}</span>
            <h2>${esc(p(eq.name))}</h2>
            <div class="eq-card-tag">${esc(p(eq.tag))}</div>
          </div>
        </div>
      </div>

      <div class="eq-role">
        <p>${esc(p(eq.role))}</p>
        ${eq.work ? `<p>${esc(p(eq.work))}</p>` : ''}
      </div>

      <div class="filter-group eq-tabs" role="tablist">
        ${tabs.map((tb) => `
          <button type="button" class="filter-btn ${this.activeTab === tb.id ? 'active' : ''}" data-eq-tab="${tb.id}">
            ${esc(tb.label)}
          </button>
        `).join('')}
      </div>

      <div id="eq-tab-body">${this._tabHtml(eq, this.activeTab, linkedFaults)}</div>

      <div class="eq-actions">
        ${eq.sim ? `<button type="button" class="btn btn-sm btn-primary" id="eq-try">${esc(p(S.tryInBench))}</button>` : ''}
        ${linkedFaults.length ? `<button type="button" class="btn btn-sm" id="eq-open-faults">${esc(p(S.openFaults))} (${linkedFaults.length})</button>` : ''}
        ${matchingComp?.lessonId ? `<button type="button" class="btn btn-sm" id="eq-lesson">${esc(t('درس العنصر', 'Component lesson'))}</button>` : ''}
      </div>
    `;

    this.detailEl.querySelector('#eq-back')?.addEventListener('click', () => this.close());

    this.detailEl.querySelectorAll('[data-eq-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.dataset.eqTab;
        this.detailEl.querySelectorAll('[data-eq-tab]').forEach((b) =>
          b.classList.toggle('active', b.dataset.eqTab === this.activeTab)
        );
        const body = this.detailEl.querySelector('#eq-tab-body');
        if (body) {
          body.innerHTML = this._tabHtml(eq, this.activeTab, linkedFaults);
          this._bindFaultLinks();
        }
      });
    });

    this.detailEl.querySelector('#eq-try')?.addEventListener('click', () => {
      this.onTryInBench?.(eq);
    });

    this.detailEl.querySelector('#eq-open-faults')?.addEventListener('click', () => {
      this.onOpenFault?.(eq.id);
    });

    this.detailEl.querySelector('#eq-lesson')?.addEventListener('click', () => {
      if (matchingComp) this.onOpenLesson?.(matchingComp.lessonId, matchingComp);
    });

    this._bindFaultLinks();
  }

  _bindFaultLinks() {
    this.detailEl?.querySelectorAll('[data-fault]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.onOpenFaultDetail?.(btn.dataset.fault);
      });
    });
    const spinBtn = this.detailEl?.querySelector('#anat-demo-spin');
    if (spinBtn) {
      spinBtn.addEventListener('click', () => {
        const box = this.detailEl.querySelector('.anat-diagram-card');
        if (!box) return;
        const on = box.classList.toggle('is-running');
        spinBtn.textContent = on
          ? t('⏹ إيقاف التجربة (OFF)', '⏹ Stop demo (OFF)')
          : t('▶ تشغيل تجريبي (ON)', '▶ Run live demo (ON)');
      });
    }
  }

  _tabHtml(eq, tabId, linkedFaults) {
    if (tabId === 'anatomy') {
      const a = EQUIPMENT_ANATOMY[eq.id];
      if (!a) return '';
      const partsHtml = (a.parts || []).map((pt) => `
        <div class="eq-row eq-row-2">
          <div class="eq-row-label" style="font-weight:700; color:var(--ink-primary);">${esc(p(pt.name))}</div>
          <div class="eq-row-note" style="margin-top:2px; font-size:13px; color:var(--ink-secondary);">${esc(p(pt.desc))}</div>
        </div>
      `).join('');
      const stepsHtml = (a.howSteps || []).map((st) => `
        <li><div class="eq-step-do">${esc(p(st))}</div></li>
      `).join('');
      return `
        <div class="anat-wrap">
          <div class="anat-diagram-card ${a.demoSpin ? 'is-running' : ''}">
            ${a.svg}
            ${a.demoSpin ? `
              <div class="anat-demo-bar">
                <span class="anat-demo-badge mono">LIVE CUTAWAY</span>
                <button type="button" class="btn btn-sm btn-primary" id="anat-demo-spin">${esc(t('⏹ إيقاف التجربة (OFF)', '⏹ Stop demo (OFF)'))}</button>
              </div>
            ` : ''}
          </div>

          <h4 class="anat-subhead">${esc(t('المكونات الداخلية', 'Internal components'))}</h4>
          <div class="eq-table">${partsHtml}</div>

          <h4 class="anat-subhead">${esc(t('كيف يعمل خطوة بخطوة؟', 'How it works step by step'))}</h4>
          <ol class="eq-steps">${stepsHtml}</ol>

          ${a.wiringNote ? `
            <div class="fault-block fault-block-safety" style="margin-top:14px;">
              <h3>⚡ ${esc(t('قاعدة التوصيل والتشغيل المهمة', 'Important wiring & operation rule'))}</h3>
              <p>${esc(p(a.wiringNote))}</p>
            </div>
          ` : ''}
        </div>
      `;
    }

    if (tabId === 'terminals') {
      const rows = (eq.terminals || []).map((row) => `
        <div class="eq-row">
          <div class="eq-pin mono">${esc(row.pin)}</div>
          <div class="eq-row-text">${esc(p(row))}</div>
        </div>
      `).join('');
      return `<div class="eq-table">${rows}</div>`;
    }

    if (tabId === 'ratings') {
      const rows = (eq.ratings || []).map((r) => `
        <div class="eq-row eq-row-2">
          <div class="eq-row-label">${esc(p(r.label))}</div>
          <div class="eq-row-value mono">${esc(p(r.value))}</div>
          ${p(r.note) ? `<div class="eq-row-note">${esc(p(r.note))}</div>` : ''}
        </div>
      `).join('');
      return `<div class="eq-table">${rows}</div>`;
    }

    if (tabId === 'params') {
      const rows = (eq.params || []).map((pr) => `
        <div class="eq-row eq-row-2">
          <div class="eq-row-label">
            <span class="eq-param-code mono">${esc(pr.name)}</span>
            ${esc(p(pr.label))}
          </div>
          <div class="eq-row-value mono">${esc(p(pr.typical))}</div>
          ${p(pr.note) ? `<div class="eq-row-note">${esc(p(pr.note))}</div>` : ''}
        </div>
      `).join('');
      return `
        <div class="eq-table">${rows}</div>
        <p class="eq-foot">${esc(t('القيم تقريبية وتختلف حسب الموديل واللوحة — راجع كتيّب الشركة المصنّعة قبل التعديل.', 'Values are typical and vary by model — check the manufacturer manual before changing settings.'))}</p>
      `;
    }

    if (tabId === 'faults') {
      const linkedHtml = linkedFaults.map((f) => `
        <button type="button" class="eq-fault-item" data-fault="${esc(f.id)}">
          <strong>${esc(p(f.name))} · <span style="color:var(--brand-navy); font-weight:600;">${esc(p(S.openFault))}</span></strong>
          <span>${esc(p(f.symptom))}</span>
        </button>
      `).join('');

      const quickHtml = (eq.faults || []).map((f) => `
        <div class="eq-fault-item" style="cursor:default;">
          <strong>${esc(p(f.name))}</strong>
          <span>${esc(p(f.cause))}</span>
        </div>
      `).join('');

      return `
        <div class="eq-fault-list">
          ${linkedHtml}
          ${quickHtml}
        </div>
      `;
    }

    if (tabId === 'test') {
      const steps = (eq.tests || []).map((st) => `
        <li>
          <div class="eq-step-do">${esc(p(st.do))}</div>
          <div class="eq-step-expect"><span>${esc(p(S.expect))}:</span> ${esc(p(st.expect))}</div>
        </li>
      `).join('');
      return `<ol class="eq-steps">${steps}</ol>`;
    }

    return '';
  }
}
