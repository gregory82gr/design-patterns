/* Under the hood: the optional pages at the end of a section, with the math behind its lessons.
   A page is a lesson (kind 'lesson') with `depth: true`, in a catalog group marked `optional: true`.
   Every idea must grow out of a page of the section. Its fields:
     title, from: [page id, the question that page left open (HTML)],
     picture, guide + see (as in the lessons), formula: [lines], parts: [[symbol, meaning]],
     numbers (an example small enough to check by hand), name (what it explains about the page in `from`).
     also: [other pages of the section that the idea explains], optional.
   tools/build-pages.mjs reads `from` and `also` and writes DPS.depthLinks in js/pages.js, so that each of
   those pages links back here. To add such a part to another section: a catalog group, the pages, their widgets in a kit
   named in js/loader.js. */
window.DPS = window.DPS || {};
(function () {
  const h = (...a) => DPS.h(...a);

  function link(id) {
    const c = DPS.findCatalogEntry(id);
    return h('a', { href: `#/${c.section.id}/${id}` }, c.name);
  }
  const stage = (cls, tag, ...kids) => h('div', { class: 'stage ' + cls }, h('div', { class: 'stage-tag t-' + cls.slice(2) }, tag), ...kids);

  /* The pages of this part in order, with the current one marked. */
  function route(p) {
    const pages = DPS.findCatalogEntry(p.id).group.patterns;
    return h('ol', { class: 'depth-route', 'aria-label': 'The pages of this part' }, ...pages.map(([id, name]) => h('li', id === p.id ? { class: 'on', 'aria-current': 'page' } : null,
      id === p.id ? h('b', null, name) : h('a', { href: `#/${p.section}/${id}` }, name))));
  }

  function idea(c, i, p) {
    return h('section', { class: 'panel concept', id: `${p.id}-c${i + 1}` },
      h('header', { class: 'concept-head' }, h('span', { class: 'concept-n', 'aria-hidden': 'true' }, String(i + 1)), h('h2', null, c.title)),
      h('div', { class: 'depth-from' }, h('div', { class: 'small-label muted' }, 'You met this in ', link(c.from[0])), h('div', { class: 'prose', html: c.from[1] })),
      stage('s-picture', 'Picture it', h('div', { class: 'prose', html: c.picture })),
      c.see ? stage('s-see', 'See it', c.guide ? DPS.ai.guideEl(c.guide) : null, DPS.ai.visual(c.see)) : null,
      stage('s-formula', 'The formula',
        h('p', { class: 'formula' }, ...c.formula.map(x => h('span', { html: x }))),
        h('dl', { class: 'depth-parts' }, ...c.parts.flatMap(([s, t]) => [h('dt', { html: s }), h('dd', { html: t })]))),
      stage('s-numbers', 'With small numbers', h('div', { class: 'prose', html: c.numbers })),
      stage('s-name', 'What it explains', h('div', { class: 'prose', html: c.name })));
  }

  function render(root, p, ctx) {
    const L = p.lesson;
    const jump = id => e => { e.preventDefault(); const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    root.append(h('div', { class: 'learn lesson depth' },
      h('section', { class: 'panel prose intro' },
        h('p', { class: 'note' }, h('b', null, 'Optional, for the curious. '), 'Nothing else in the app needs this page, and it doesn’t count in your progress.'),
        route(p),
        h('div', { class: 'chips lesson-meta' }, h('span', { class: 'chip' }, `About ${p.minutes} minutes`), h('span', { class: 'chip' }, `${L.concepts.length} ideas`)),
        h('h2', null, 'Where this fits'),
        h('div', { html: L.why }),
        h('h3', null, 'On this page'),
        h('ol', { class: 'lesson-toc' }, ...L.concepts.map((c, i) => h('li', null, h('a', { href: '#', onclick: jump(`${p.id}-c${i + 1}`) }, c.title), h('span', { class: 'muted small' }, ' from ', link(c.from[0])))))),
      ...L.concepts.map((c, i) => idea(c, i, p)),
      h('section', { class: 'panel keep' }, h('h2', null, 'What to keep'), h('ul', { class: 'checks' }, ...L.keep.map(x => h('li', { html: x })))),
      ctx.keyTermsPanel(p.id),
      h('section', { class: 'panel prose' }, h('h2', null, 'Where it leads'), h('div', { html: L.leads })),
      h('div', { class: 'btn-row' },
        h('a', { class: 'btn btn-primary', href: `#/${p.section}/${p.id}/quiz` }, 'Check your understanding: take the quiz →'),
        L.next ? h('a', { class: 'btn', href: `#/${p.section}/${L.next}` }, `Next: ${DPS.findCatalogEntry(L.next).name} →`) : null)));
  }

  /* Opens the page at the idea, below the top bar (as js/search.js does). */
  function jumpWhenShown(anchor) {
    document.addEventListener('dps:shown', () => setTimeout(() => {
      const el = document.getElementById(anchor);
      if (el) window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - 76));
    }, 60), { once: true });
  }

  /* On a page of the section: the ideas under the hood that grow out of it. */
  function linksPanel(id) {
    const links = DPS.depthLinks[id];
    if (!links) return null;
    return h('div', { class: 'depth-links' }, h('p', null, h('b', null, 'Curious about the math behind this page?'), ' These optional pages continue from here:'),
      h('ul', null, ...links.map(([page, n, title]) => { const c = DPS.findCatalogEntry(page); return h('li', null, h('a', { href: `#/${c.section.id}/${page}`, onclick: () => jumpWhenShown(`${page}-c${n}`) }, title), h('span', { class: 'muted small' }, ` in ${c.name}`)); })));
  }

  /* ---------- small tools for the widgets ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const btn = (label, onclick, cls) => h('button', { type: 'button', class: 'btn btn-sm' + (cls ? ' ' + cls : ''), onclick }, label);
  const box = (...kids) => h('div', { class: 'ai-widget' }, ...kids);
  const says = () => h('p', { class: 'emb-out', 'aria-live': 'polite' });
  function slider(label, min, max, step, value, fn, fmt = String) {
    const out = h('output', null, fmt(value));
    const input = h('input', { type: 'range', min, max, step, value, 'aria-label': label, oninput: e => { out.textContent = fmt(+e.target.value); fn(+e.target.value); } });
    return h('label', { class: 'ai-slider' }, h('span', null, label), input, out);
  }
  /* A row of choices; items are [key, label]. */
  function choice(label, items, key, fn) {
    const el = h('div', { class: 'chips', role: 'group', 'aria-label': label }, h('span', { class: 'muted small-label' }, label));
    const all = items.map(([k, text]) => h('button', { type: 'button', class: 'chip', onclick: () => { mark(k); fn(k); } }, text));
    const mark = k => all.forEach((b, i) => { const on = items[i][0] === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    el.append(...all);
    mark(key);
    return el;
  }
  const table = (caption, head, rows, mark) => h('div', { class: 'table-scroll' }, h('table', { class: 'notation am' }, caption ? h('caption', null, caption) : null,
    h('thead', null, h('tr', null, ...head.map(x => h('th', { scope: 'col' }, x)))),
    h('tbody', null, ...rows.map((r, i) => h('tr', null, h('th', { scope: 'row' }, r[0]), ...r.slice(1).map((x, j) => h('td', { class: (mark && mark(i, j)) || null }, x)))))));
  function svg(w, height, label) {
    const el = document.createElementNS(NS, 'svg');
    el.setAttribute('viewBox', `0 0 ${w} ${height}`); el.setAttribute('class', 'gd-svg dp-svg'); el.setAttribute('role', 'img'); el.setAttribute('aria-label', label);
    return el;
  }
  /* A number for people: at most `d` decimals, a real minus sign, thousands separated. */
  const num = (x, d = 2) => { const s = (+x.toFixed(d) + 0).toLocaleString('en-US', { maximumFractionDigits: d }); return s.replace('-', '−'); };

  DPS.depth = { render, linksPanel, btn, box, says, slider, choice, table, svg, num };
})();
