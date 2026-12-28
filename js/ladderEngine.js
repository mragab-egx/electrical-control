/**
 * Simple Live Ladder Logic Engine
 * Syncs bidirectionally with the active circuit on the Workbench:
 *  - Shows energized Left Power Rail (L) -> Contacts (NO/NC) -> Parallel Latch -> Coil -> Neutral Rail (N)
 *  - Clicking a contact directly operates the corresponding button/overload on the Workbench!
 */

export class LadderEngine {
  constructor(containerEl, titleEl, engine, onMutate) {
    this.containerEl = containerEl;
    this.titleEl = titleEl;
    this.engine = engine;
    this.onMutate = onMutate;
    this.activePresetLadder = null;
  }

  setPresetLadder(ladderDef) {
    this.activePresetLadder = ladderDef || null;
    this.render();
  }

  _buildDynamicRungs() {
    const contactors = this.engine.nodes.filter((n) => n.type === 'contactor');
    const overloads = this.engine.nodes.filter((n) => n.type === 'overload');
    const stops = this.engine.nodes.filter((n) => n.type === 'pb_stop');
    const starts = this.engine.nodes.filter((n) => n.type === 'pb_start');

    if (contactors.length === 0) {
      return [];
    }

    return contactors.map((km, idx) => {
      const series = [];
      if (overloads[0]) {
        series.push({
          type: 'NC',
          tag: `${overloads[0].label}_95_96`,
          label: 'OL Trip',
          bindNode: overloads[0].id,
          bindProp: 'tripped'
        });
      }
      if (stops[0]) {
        series.push({
          type: 'NC',
          tag: stops[0].label,
          label: 'Stop',
          bindNode: stops[0].id,
          bindProp: 'pressed'
        });
      }
      const parallel = [];
      if (starts[idx] || starts[0]) {
        const st = starts[idx] || starts[0];
        parallel.push({
          type: 'NO',
          tag: st.label,
          label: 'Start',
          bindNode: st.id,
          bindProp: 'pressed'
        });
      }
      parallel.push({
        type: 'NO',
        tag: `${km.label}_13_14`,
        label: 'Self-Hold',
        bindNode: km.id,
        bindProp: 'energized'
      });

      return {
        label: `Rung ${idx} — منطق الكونتاكتور ${km.label}`,
        series,
        parallel,
        coil: { tag: km.label, label: `${km.label} Coil`, bindNode: km.id }
      };
    });
  }

  _evalContact(contact) {
    const node = this.engine.nodes.find((n) => n.id === contact.bindNode);
    if (!node) return { active: false, conducting: contact.type === 'NC', node: null };
    const state = Boolean(node[contact.bindProp]);
    const conducting = contact.type === 'NO' ? state : !state;
    return { active: state, conducting, node };
  }

  render() {
    if (!this.containerEl) return;

    const ladder = this.activePresetLadder;
    const rungs = ladder && Array.isArray(ladder.rungs) ? ladder.rungs : this._buildDynamicRungs();
    if (this.titleEl) {
      this.titleEl.textContent = (ladder && ladder.title) || 'محرك اللدّر البسيط — Simple Ladder Logic';
    }

    if (rungs.length === 0) {
      this.containerEl.innerHTML = `<div style="text-align:center; direction:rtl; color:var(--ink-muted); font-size:13px; padding:12px;">
        أضف كونتاكتور وأزرار تشغيل أو حمّل دائرة جاهزة (<span class="mono">DOL</span> أو <span class="mono">Star-Delta</span>) لعرض منطق اللدّر الحي هنا.
      </div>`;
      return;
    }

    const html = rungs.map((rung, rIdx) => {
      let powerFlow = true;
      const parts = [];

      parts.push(`<div class="ladder-rail hot" title="L (220V)"></div>`);
      parts.push(`<div class="ladder-wire hot"></div>`);

      // Series contacts
      for (const c of rung.series || []) {
        const res = this._evalContact(c);
        const isHotAfter = powerFlow && res.conducting;
        const symbol = c.type === 'NC' ? '[/]' : '[ ]';
        const clickable = c.bindProp === 'pressed' || c.bindProp === 'tripped';
        parts.push(`
          <button type="button" class="ladder-el ${res.conducting ? 'conducting' : ''}"
            data-node="${c.bindNode}" data-prop="${c.bindProp}" ${clickable ? '' : 'disabled'}>
            <span>${symbol} ${c.tag}</span>
            <small style="font-weight:500; opacity:0.8;">${c.label}</small>
          </button>
        `);
        powerFlow = isHotAfter;
        parts.push(`<div class="ladder-wire ${powerFlow ? 'hot' : ''}"></div>`);
      }

      // Parallel branch (e.g. Start || Self-Hold)
      if (rung.parallel && rung.parallel.length > 0) {
        let anyBranchConducting = false;
        const branchItems = rung.parallel.map((c) => {
          const res = this._evalContact(c);
          if (res.conducting) anyBranchConducting = true;
          const symbol = c.type === 'NC' ? '[/]' : '[ ]';
          const clickable = c.bindProp === 'pressed' || c.bindProp === 'tripped';
          return `
            <button type="button" class="ladder-el ${res.conducting ? 'conducting' : ''}"
              data-node="${c.bindNode}" data-prop="${c.bindProp}" ${clickable ? '' : 'disabled'}>
              <span>${symbol} ${c.tag}</span>
              <small style="font-weight:500; opacity:0.8;">${c.label}</small>
            </button>
          `;
        }).join('');

        const branchHot = powerFlow && anyBranchConducting;
        parts.push(`<div class="ladder-branch-box ${branchHot ? 'hot' : ''}">${branchItems}</div>`);
        powerFlow = branchHot;
        parts.push(`<div class="ladder-wire ${powerFlow ? 'hot' : ''}"></div>`);
      }

      // Coil
      const coilNode = this.engine.nodes.find((n) => n.id === rung.coil.bindNode);
      const coilOn = Boolean(coilNode && coilNode.energized);
      const coilFault = Boolean(coilNode && coilNode.faultCoilBurned);
      parts.push(`
        <div class="ladder-el coil ${coilOn ? 'energized' : ''}" title="${coilFault ? 'ملف تالف' : ''}">
          <span>( ${rung.coil.tag} )</span>
          <small>${coilFault ? 'FAULT' : coilOn ? 'ON' : 'OFF'}</small>
        </div>
      `);
      parts.push(`<div class="ladder-wire ${coilOn ? 'hot' : ''}"></div>`);
      parts.push(`<div class="ladder-rail" title="N (0V)"></div>`);

      return `
        <div class="ladder-rung" data-rung="${rIdx}">
          <div class="ladder-rung-label">${rung.label}</div>
          <div class="ladder-diagram">${parts.join('')}</div>
        </div>
      `;
    }).join('');

    this.containerEl.innerHTML = html;

    // Bind interactive press/toggle actions from Ladder contacts directly to circuit engine
    this.containerEl.querySelectorAll('.ladder-el[data-node]').forEach((btn) => {
      const nodeId = btn.dataset.node;
      const prop = btn.dataset.prop;
      if (prop === 'tripped') {
        btn.addEventListener('click', () => {
          const node = this.engine.nodes.find((n) => n.id === nodeId);
          if (!node) return;
          this.engine.setNodeProp(nodeId, 'tripped', !node.tripped);
          this.onMutate();
        });
      } else if (prop === 'pressed') {
        const down = (e) => {
          e.preventDefault();
          this.engine.setNodeProp(nodeId, 'pressed', true);
          this.onMutate();
        };
        const up = () => {
          this.engine.setNodeProp(nodeId, 'pressed', false);
          this.onMutate();
        };
        btn.addEventListener('pointerdown', down);
        btn.addEventListener('pointerup', up);
        btn.addEventListener('pointerleave', up);
        btn.addEventListener('pointercancel', up);
      }
    });
  }
}
