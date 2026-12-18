/* Side-by-side "change request" comparison: naive design vs. pattern / principle.
   Used by the "Without the pattern" tab and by the SOLID "Violation vs fix" tab. */
(function () {
  const h = DPS.h;
  const ICON = { err: '\u2717', warn: '!', ok: '\u2713' };
  const PRINCIPLE_NAMES = { srp: 'SRP', ocp: 'OCP', lsp: 'LSP', isp: 'ISP', dip: 'DIP' };
  const STATUS = {
    violated: ['Violated without it', 'bad'],
    restored: ['Restored by it', 'good'],
    supports: ['Supported', 'good'],
    tension: ['Watch out', 'warn']
  };

  function side(def, tone, badge) {
    const codeBox = h('div', { class: 'code-box tone-' + tone });
    DPS.renderCode(codeBox, def.code);
    let svg = null;
    if (def.uml) {
      svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'diagram uml mini tone-' + tone);
      DPS.renderUml(svg, def.uml, {});
    }
    const added = h('div', { class: 'added', hidden: true });
    const verdict = h('div', { class: 'verdict', hidden: true });
    const metrics = h('div', { class: 'metrics' });
    const el = h('section', { class: 'panel cmp-side ' + tone },
      h('header', { class: 'cmp-head' }, h('span', { class: 'cmp-badge ' + tone }, badge), h('h3', null, def.label)),
      svg ? h('div', { class: 'diagram-scroll' }, svg) : null,
      codeBox, added, verdict, metrics);
    return {
      el,
      show(s) {
        DPS.highlightCodeTags(codeBox, s ? s.lines : []);
        if (svg) DPS.renderUml(svg, def.uml, s ? { nodes: s.nodes || [], edges: s.edges || [], show: s.show || [] } : {});
        added.innerHTML = '';
        added.hidden = !(s && s.added);
        if (s && s.added) {
          added.append(h('div', { class: 'added-head' }, '+ New code'));
          const box = h('div', { class: 'code-box' });
          DPS.renderCode(box, s.added);
          box.querySelectorAll('.ln').forEach(n => n.classList.add('new'));
          added.append(box);
        }
        verdict.hidden = !s;
        if (s) {
          verdict.className = 'verdict ' + (s.verdict || 'ok');
          verdict.innerHTML = `<span class="v-icon">${ICON[s.verdict || 'ok']}</span><span>${s.result || ''}</span>`;
        }
        metrics.innerHTML = '';
        if (s && s.metrics) for (const [k, v] of Object.entries(s.metrics)) metrics.append(h('span', { class: 'metric' }, h('b', null, String(v)), ' ' + k));
      }
    };
  }

  function mountCompare(root, def, opts) {
    opts = opts || {};
    const naive = side(def.naive, 'bad', opts.badBadge || 'Without the pattern');
    const good = side(def.pattern, 'good', opts.goodBadge || 'With the pattern');
    const explain = h('div', { class: 'cmp-explain', 'aria-live': 'polite' }, 'Pick a change request above. Lines that must be edited light up in red; new code appears in green.');
    const buttons = h('div', { class: 'scenario-list', role: 'tablist' }, ...def.scenarios.map((s, i) =>
      h('button', { class: 'scenario', role: 'tab', 'data-i': i, onclick: () => pick(i) }, h('span', { class: 'sc-no' }, String(i + 1)), h('span', null, s.label))));
    function pick(i) {
      const s = def.scenarios[i];
      buttons.querySelectorAll('.scenario').forEach(b => { const on = +b.dataset.i === i; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      explain.innerHTML = s.text;
      naive.show(s.naive); good.show(s.pattern);
    }
    root.append(h('div', { class: 'compare' },
      def.intro ? h('section', { class: 'panel prose' }, h('h2', null, def.title || 'Without the pattern'), h('div', { html: def.intro })) : null,
      h('section', { class: 'panel' }, h('h2', null, def.scenarioTitle || 'Change requests'), buttons, explain),
      h('div', { class: 'cmp-grid' }, naive.el, good.el),
      def.smells ? h('section', { class: 'panel prose' }, h('h2', null, def.smellsTitle || 'Code smells in the naive version'),
        h('dl', { class: 'smells' }, ...def.smells.flatMap(([n, t]) => [h('dt', null, n), h('dd', { html: t })]))) : null,
      def.solid ? solidPanel(def.solid, opts.solidTitle) : null,
      def.takeaway ? h('section', { class: 'panel takeaway' }, h('h2', null, 'Takeaway'), h('div', { html: def.takeaway })) : null));
  }

  function solidPanel(list, title) {
    return h('section', { class: 'panel' }, h('h2', null, title || 'SOLID check'),
      h('div', { class: 'solid-list' }, ...list.map(([id, status, text]) => {
        const [label, tone] = STATUS[status];
        const entry = DPS.findCatalogEntry(id);
        return h('div', { class: 'solid-item ' + tone },
          h('a', { class: 'solid-badge ' + tone, href: `#/solid/${id}`, title: entry ? entry.name : id }, PRINCIPLE_NAMES[id] || id),
          h('div', null, h('div', { class: 'solid-status' }, entry ? entry.name : id, ' \u00B7 ', h('span', null, label)), h('div', { class: 'solid-text', html: text })));
      })));
  }

  Object.assign(DPS, { mountCompare, solidPanel });
})();
