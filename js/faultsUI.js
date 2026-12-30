/**
 * Fault library UI — 26 real field faults searchable by symptom/equipment with
 * safety warning, likely causes, step-by-step multimeter diagnosis, fix & prevention.
 */

import { FAULTS, findFault } from './faultsData.js';
import { EQUIPMENT, findEquipment } from './equipmentData.js';
import { p, t, S, isRtl } from './i18n.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const EXTRA_EQ_LABELS = {
  crane: { ar: 'ونش وسبريدر', en: 'Crane & spreader' },
  ats: { ar: 'لوحة ATS', en: 'ATS panel' },
  general: { ar: 'عام', en: 'General' }
};

function equipTitle(eqId) {
  const eq = findEquipment(eqId);
  if (eq) return p(eq.name);
  if (EXTRA_EQ_LABELS[eqId]) return p(EXTRA_EQ_LABELS[eqId]);
  return eqId || '';
}

export class FaultsUI {
  constructor({
    listEl,
    detailEl,
    chipsEl,
    searchEl,
    countEl,
    onOpenEquipment,
    onTryInBench
  }) {
    this.listEl = listEl;
    this.detailEl = detailEl;
    this.chipsEl = chipsEl;
    this.searchEl = searchEl;
    this.countEl = countEl;
    this.onOpenEquipment = onOpenEquipment;
    this.onTryInBench = onTryInBench;

    this.filter = 'all';
    this.query = '';
    this.openId = null;

    this.searchEl?.addEventListener('input', () => {
      this.query = this.searchEl.value.trim().toLowerCase();
      this.renderList();
    });
  }

  render() {
    this.renderChips();
    this.renderList();
    if (this.openId) {
      this.renderDetail();
    }
  }

  renderChips() {
    if (!this.chipsEl) return;
    const eqIds = [];
    EQUIPMENT.forEach((e) => {
      if (FAULTS.some((f) => f.equipment === e.id)) eqIds.push(e.id);
    });
    FAULTS.forEach((f) => {
      if (f.equipment && !eqIds.includes(f.equipment)) eqIds.push(f.equipment);
    });

    const chips = [
      { id: 'all', label: p(S.all) },
      ...eqIds.map((id) => ({ id, label: equipTitle(id) }))
    ];

    this.chipsEl.innerHTML = chips.map((c) => `
      <button type="button" class="filter-btn ${this.filter === c.id ? 'active' : ''}" data-fault-group="${esc(c.id)}">
        ${esc(c.label)}
      </button>
    `).join('');

    this.chipsEl.querySelectorAll('[data-fault-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.filter = btn.dataset.faultGroup;
        this.renderChips();
        this.renderList();
      });
    });
  }

  _matchesQuery(fault) {
    if (!this.query) return true;
    const hay = [
      fault.id,
      fault.equipment,
      equipTitle(fault.equipment),
      fault.name?.ar,
      fault.name?.en,
      fault.symptom?.ar,
      fault.symptom?.en,
      ...(fault.causes || []).flatMap((c) => [c.ar, c.en])
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return hay.includes(this.query);
  }

  renderList() {
    if (!this.listEl) return;
    const items = FAULTS.filter(
      (f) => (this.filter === 'all' || f.equipment === this.filter) && this._matchesQuery(f)
    );

    if (this.countEl) {
      this.countEl.textContent = `${items.length} ${p(S.results)}`;
    }

    if (items.length === 0) {
      this.listEl.innerHTML = `<div class="loading-state">${esc(t('مفيش أعطال مطابقة للبحث.', 'No matching faults.'))}</div>`;
      return;
    }

    this.listEl.innerHTML = items.map((f) => {
      const nSteps = (f.steps || []).length;
      const nCauses = (f.causes || []).length;
      return `
        <button type="button" class="fault-card" data-fault-id="${esc(f.id)}">
          <div class="fault-card-head">
            <strong>${esc(p(f.name))}</strong>
            <span class="fault-eq">${esc(equipTitle(f.equipment))}</span>
          </div>
          <div class="fault-card-symptom">${esc(p(f.symptom))}</div>
          <div class="fault-card-meta mono">
            ${nCauses} ${esc(t('أسباب', 'causes'))} · ${nSteps} ${esc(t('خطوات فحص', 'check steps'))}
          </div>
        </button>
      `;
    }).join('');

    this.listEl.querySelectorAll('[data-fault-id]').forEach((card) => {
      card.addEventListener('click', () => this.open(card.dataset.faultId));
    });
  }

  open(id) {
    const fault = findFault(id);
    if (!fault) return;
    this.openId = id;

    const sec = document.getElementById('section-faults');
    sec?.classList.add('detail-open');
    const controls = sec?.querySelector('.fault-controls');
    if (controls) controls.setAttribute('hidden', '');
    if (this.listEl) this.listEl.hidden = true;
    if (this.detailEl) this.detailEl.hidden = false;

    const hash = `#/faults/${id}`;
    if (location.hash !== hash) {
      history.replaceState(null, '', hash);
    }

    this.renderDetail();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  close() {
    this.openId = null;
    const sec = document.getElementById('section-faults');
    sec?.classList.remove('detail-open');
    const controls = sec?.querySelector('.fault-controls');
    if (controls) controls.removeAttribute('hidden');
    if (this.detailEl) {
      this.detailEl.hidden = true;
      this.detailEl.innerHTML = '';
    }
    if (this.listEl) this.listEl.hidden = false;
    if (location.hash.startsWith('#/faults/')) {
      history.replaceState(null, '', '#/faults');
    }
  }

  renderDetail() {
    if (!this.detailEl || !this.openId) return;
    const f = findFault(this.openId);
    if (!f) {
      this.close();
      return;
    }

    const eq = findEquipment(f.equipment);
    const backArrow = isRtl() ? '→' : '←';

    this.detailEl.innerHTML = `
      <div class="eq-detail-head">
        <button type="button" class="btn btn-sm" id="fault-back">${backArrow} ${esc(p(S.back))}</button>
        <div class="eq-detail-title">
          <div>
            <span class="fault-eq">${esc(equipTitle(f.equipment))}</span>
            <h2>${esc(p(f.name))}</h2>
          </div>
        </div>
      </div>

      <div class="fault-block fault-block-symptom">
        <h3>${esc(p(S.symptom))}</h3>
        <p>${esc(p(f.symptom))}</p>
      </div>

      ${f.safety ? `
        <div class="fault-block fault-block-safety">
          <h3>⚠ ${esc(p(S.safety))}</h3>
          <p>${esc(p(f.safety))}</p>
        </div>
      ` : ''}

      <div class="fault-block">
        <h3>${esc(p(S.causes))}</h3>
        <ul class="fault-causes">
          ${(f.causes || []).map((c) => `<li>${esc(p(c))}</li>`).join('')}
        </ul>
      </div>

      <div class="fault-block">
        <h3>${esc(p(S.openFault))}</h3>
        <ol class="eq-steps">
          ${(f.steps || []).map((st) => `
            <li>
              <div class="eq-step-do">${esc(p(st.do))}</div>
              <div class="eq-step-expect"><span>${esc(p(S.expect))}:</span> ${esc(p(st.expect))}</div>
            </li>
          `).join('')}
        </ol>
      </div>

      ${f.fix ? `
        <div class="fault-block fault-block-fix">
          <h3>${esc(p(S.fix))}</h3>
          <p>${esc(p(f.fix))}</p>
        </div>
      ` : ''}

      ${f.prevention ? `
        <div class="fault-block">
          <h3>${esc(p(S.prevention))}</h3>
          <p>${esc(p(f.prevention))}</p>
        </div>
      ` : ''}

      <div class="eq-actions">
        ${eq ? `<button type="button" class="btn btn-sm" id="fault-open-eq">${esc(t('صفحة المعدة', 'Equipment page'))}: ${esc(p(eq.name))}</button>` : ''}
        ${eq?.sim ? `<button type="button" class="btn btn-sm btn-primary" id="fault-try">${esc(p(S.tryInBench))}</button>` : ''}
      </div>
    `;

    this.detailEl.querySelector('#fault-back')?.addEventListener('click', () => this.close());
    this.detailEl.querySelector('#fault-open-eq')?.addEventListener('click', () => {
      if (eq) this.onOpenEquipment?.(eq.id);
    });
    this.detailEl.querySelector('#fault-try')?.addEventListener('click', () => {
      if (eq) this.onTryInBench?.(eq);
    });
  }
}
