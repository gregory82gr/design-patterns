/* LABS: multi-sprint projects that combine the teaching sections.
   A sprint page (kind 'sprint') has six tabs: Brief, Diagnose, Design, Refactor, Tests, Reflect.
   A project page (kind 'labproject') introduces the story and the roadmap.
   Code shown here comes from DPS.labCode (generated from the real .NET solutions in labs/). */
(function () {
  const h = DPS.h;
  const REPO = 'https://github.com/gregory82gr/design-patterns';
  const TABS = [['brief', 'Brief'], ['diagnose', 'Diagnose'], ['design', 'Design'], ['refactor', 'Refactor'], ['tests', 'Tests'], ['reflect', 'Reflect']];

  const code = proj => DPS.labCode[proj];
  const loading = {};
  function loadCode(proj) {
    if (!loading[proj]) loading[proj] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `js/labs/code-${proj}.js`;
      s.onload = () => (DPS.labCode && DPS.labCode[proj] ? resolve() : reject());
      s.onerror = () => { delete loading[proj]; s.remove(); reject(); };
      document.head.append(s);
    });
    return loading[proj];
  }
  const stage = (proj, st) => code(proj).stages[st] || {};
  const text = (proj, hash) => code(proj).files[hash];
  const human = name => name.replace(/_/g, ' ');
  const section = (title, ...kids) => h('section', { class: 'panel prose' }, title ? h('h2', null, title) : null, ...kids);
  const list = (items, cls) => h(cls === 'ol' ? 'ol' : 'ul', { class: cls === 'ol' ? null : cls }, ...items.map(x => h('li', { html: x })));
  const reveal = (summary, ...kids) => h('details', { class: 'reveal' }, h('summary', null, summary), h('div', { class: 'reveal-body' }, ...kids));

  /* A code box whose lines containing any of `find` are highlighted. */
  function codeBox(src, find) {
    const box = h('div', { class: 'code-box lab-code' });
    DPS.renderCode(box, src);
    if (find) mark(box, find);
    return box;
  }
  function mark(box, find) {
    const needles = [].concat(find || []);
    let first = null;
    box.querySelectorAll('.ln').forEach(n => {
      const on = needles.some(s => n.textContent.includes(s));
      n.classList.toggle('hl', on);
      if (on && !first) first = n;
    });
    box.classList.toggle('has-hl', !!first);
    const pre = box.querySelector('pre');
    if (first && pre) pre.scrollTop = Math.max(0, first.getBoundingClientRect().top - pre.getBoundingClientRect().top + pre.scrollTop - 60);
  }

  /* File chips plus one code box. `base` marks files as new or changed compared with another stage. */
  function fileBrowser(proj, st, opts) {
    opts = opts || {};
    const files = opts.files || stage(proj, st);
    const base = opts.base ? stage(proj, opts.base) : null;
    let paths = Object.keys(files);
    if (opts.only) paths = paths.filter(p => opts.only.some(o => p.endsWith(o)));
    if (opts.changedOnly && base) paths = paths.filter(p => base[p] !== files[p]);
    const order = opts.first || [];
    paths.sort((a, b) => (order.indexOf(a) === -1 ? 99 : order.indexOf(a)) - (order.indexOf(b) === -1 ? 99 : order.indexOf(b)) || a.localeCompare(b));
    const holder = h('div', { class: 'fb-code' });
    const chips = paths.map(p => {
      const badge = base ? (!base[p] ? 'new' : base[p] !== files[p] ? 'changed' : null) : null;
      return h('button', { class: 'chip fb-chip', 'data-p': p, 'aria-pressed': 'false', onclick: () => show(p) }, p.split('/').pop(), badge ? h('span', { class: 'fb-badge fb-' + badge }, badge) : null);
    });
    function show(p) {
      chips.forEach(c => c.setAttribute('aria-pressed', c.dataset.p === p));
      holder.innerHTML = '';
      holder.append(h('div', { class: 'fb-path muted small' }, p), codeBox(text(proj, files[p]), opts.find && opts.find[p]));
    }
    const el = h('div', { class: 'file-browser' }, h('div', { class: 'chips fb-chips', role: 'group', 'aria-label': 'Files' }, ...chips), holder);
    if (paths.length) show(paths[0]);
    el.show = show;
    return el;
  }

  function meter(level) {
    return h('span', { class: 'meter', title: `Difficulty ${level} of 10`, 'aria-label': `Difficulty ${level} of 10` },
      ...Array.from({ length: 10 }, (_, i) => h('i', { class: i < level ? 'on' + (level >= 8 ? ' hot' : level >= 5 ? ' warm' : '') : '' })));
  }

  function practiceChips(ids) {
    return h('div', { class: 'chips' }, ...(ids || []).map(id => {
      const c = DPS.findCatalogEntry(id);
      return c ? h('a', { class: 'chip on', href: `#/${c.section.id}/${id}` }, c.name) : h('span', { class: 'chip' }, id);
    }));
  }

  function commands(S) {
    const dir = S.folder;
    const pre = h('pre', { class: 'code cmd' }, h('code', null,
      `git clone ${REPO}.git\ncd design-patterns/${dir}/starter\n\ndotnet test ${S.prefix}.Tests   # the regression suite: green now, must stay green\ndotnet test ${S.prefix}.Spec    # this sprint's spec: red (does not even compile) until you are done`));
    return h('div', { class: 'get-code' },
      pre,
      h('p', { class: 'small muted' }, 'Work in ', h('code', null, 'starter/'), '. The folder ', h('code', null, 'solution/'), ' next to it is the reference solution: open it only after you have tried. ',
        h('a', { href: `${REPO}/tree/main/${dir}`, target: '_blank', rel: 'noopener' }, 'Browse the sprint on GitHub \u2197')));
  }

  /* Spec test names, read from the test source. */
  function testNames(src) {
    const out = [];
    const re = /\[(Fact|Theory)[^\]]*\][\s\S]*?public\s+(?:async\s+Task|void)\s+(\w+)/g;
    let m;
    while ((m = re.exec(src))) out.push([m[2], m[1] === 'Theory']);
    return out;
  }

  /* ---------- tabs ---------- */
  function brief(p) {
    const S = p.sprint, B = S.brief;
    return [
      h('section', { class: 'panel ticket' },
        h('div', { class: 'ticket-head' },
          h('span', { class: 'ticket-id' }, B.id),
          h('span', { class: 'ticket-from' }, 'From: ', h('b', null, B.from)),
          h('span', { class: 'ticket-meta' }, meter(S.difficulty), h('span', { class: 'muted small' }, ' ' + S.hours))),
        h('h2', null, B.subject),
        h('div', { class: 'prose', html: B.body })),
      section('Acceptance criteria', h('p', { class: 'muted small' }, 'Each line is checked by a test in the Spec project.'), list(B.acceptance, 'checks criteria')),
      B.constraints ? section('Constraints', list(B.constraints)) : null,
      section('You will practice', practiceChips(S.practices), S.prereq ? h('p', { class: 'muted small', html: S.prereq }) : null),
      section('Get the code', commands(S))
    ];
  }

  function diagnose(p) {
    const S = p.sprint, D = S.diagnose;
    const prev = 's' + (S.n - 1);
    const src = text(S.proj, stage(S.proj, prev)[D.file]);
    const box = codeBox(src);
    const items = D.smells.map((s, i) => {
      const btn = h('button', { class: 'smell', 'aria-pressed': 'false', onclick: () => {
        items.forEach(b => b.setAttribute('aria-pressed', b === btn));
        mark(box, s.find); info.innerHTML = s.html;
      } }, h('span', { class: 'smell-n' }, String(i + 1)), s.t);
      return btn;
    });
    const info = h('div', { class: 'smell-info prose' }, h('span', { class: 'muted' }, 'Pick a smell to see where it lives in the code.'));
    return [
      section('Before you touch anything', h('div', { html: D.intro })),
      h('section', { class: 'panel' }, h('h2', null, 'The code you inherit'), h('p', { class: 'muted small' }, D.file + ' in starter/. ', D.note || ''),
        h('div', { class: 'diag-grid' }, h('div', { class: 'smells' }, ...items), h('div', null, box, info))),
      section('Ask yourself', h('p', { class: 'muted small' }, 'Answer in your own words first, then open the answer.'),
        ...D.questions.map(([q, a]) => reveal(q, h('div', { html: a }))))
    ];
  }

  function design(p) {
    const S = p.sprint, D = S.design;
    return [
      section('The design', h('div', { html: D.intro })),
      ...D.figures.map(f => h('section', { class: 'panel' }, DPS.figureEl(f))),
      section('Decisions and their alternatives', ...D.decisions.map(([t, x]) => h('div', { class: 'decision' }, h('h3', null, t), h('div', { html: x })))),
      D.hints ? section('Stuck? Hints, one at a time', h('p', { class: 'muted small' }, 'Open the next hint only after trying with the previous one for ten minutes.'),
        ...D.hints.map((x, i) => reveal(`Hint ${i + 1}`, h('div', { html: x })))) : null
    ];
  }

  function refactor(p) {
    const S = p.sprint, R = S.refactor;
    const st = 's' + S.n, prev = 's' + (S.n - 1);
    return [
      section('Refactor in small, safe steps', h('div', { html: R.intro }), list(R.steps, 'ol'),
        h('p', { class: 'note', html: 'After <b>every</b> step: <code>dotnet test ' + S.prefix + '.Tests</code>. If it goes red, undo the step instead of debugging forward.' })),
      section('Mistakes students make here', list(R.mistakes)),
      h('section', { class: 'panel' }, h('h2', null, 'Reference solution'),
        h('p', { class: 'muted small' }, 'This is one good solution, not the only one. Compare after you have a green Spec of your own.'),
        reveal('Show the files that changed in this sprint',
          fileBrowser(S.proj, st, { base: prev, changedOnly: true, first: R.first }),
          R.after ? h('div', { class: 'prose', html: R.after }) : null))
    ];
  }

  function tests(p) {
    const S = p.sprint, T = S.tests;
    const specFiles = code(S.proj).tests['s' + S.n] || {};
    const specPaths = Object.keys(specFiles).filter(f => !f.includes('/'));
    const mainSpec = specPaths.find(f => f !== 'TestDoubles.cs');
    const names = mainSpec ? testNames(text(S.proj, specFiles[mainSpec])) : [];
    const browser = fileBrowser(S.proj, null, { files: Object.fromEntries(specPaths.map(f => [f, specFiles[f]])), first: [mainSpec] });
    return [
      section('The tests are the specification', h('div', { html: T.intro })),
      h('section', { class: 'panel' }, h('h2', null, `This sprint\u2019s spec (${names.length} tests)`),
        h('ol', { class: 'spec-list' }, ...names.map(([n, theory]) => h('li', null, h('button', { class: 'linkish', onclick: () => { browser.show(mainSpec); mark(browser.querySelector('.code-box'), 'void ' + n + '('); } }, human(n)), theory ? h('span', { class: 'pill' }, 'theory') : null))),
        browser),
      section('Red, then green', h('div', { html: T.run || '' }), commands(S)),
      T.challenge ? section('Write one more test yourself', h('div', { html: T.challenge })) : null
    ];
  }

  function reflect(p, ctx) {
    const S = p.sprint, R = S.reflect;
    const key = 'dps-lab-' + p.id;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) { saved = {}; }
    const boxes = R.rubric.map((r, i) => {
      const cb = h('input', { type: 'checkbox', checked: !!saved[i], onchange: () => { saved[i] = cb.checked; localStorage.setItem(key, JSON.stringify(saved)); update(); } });
      return h('label', { class: 'rubric-item' }, cb, h('span', { html: r }));
    });
    const doneBtn = h('button', { class: 'btn btn-primary', onclick: () => { ctx.markDone(p.id); update(); } }, 'Mark this sprint complete');
    const status = h('p', { class: 'muted small' });
    function update() {
      const all = R.rubric.every((_, i) => saved[i]);
      doneBtn.disabled = !all || ctx.isDone(p.id);
      status.textContent = ctx.isDone(p.id) ? 'Completed \u2713' : all ? 'Every box is ticked: well done.' : 'Tick every box honestly to complete the sprint.';
    }
    update();
    return [
      section('Look back', ...R.questions.map(([q, a]) => reveal(q, h('div', { html: a })))),
      h('section', { class: 'panel' }, h('h2', null, 'Code review from a senior'), h('p', { class: 'muted small' }, 'Typical student submissions for this sprint, and what a reviewer would say.'),
        ...R.review.map(r => h('div', { class: 'review' }, r.code ? h('pre', { class: 'code q-code', html: r.code.split('\n').map(DPS.highlightLine).join('\n') }) : null,
          h('div', { class: 'review-comment' }, h('span', { class: 'review-who' }, 'Reviewer'), h('div', { html: r.comment }))))),
      h('section', { class: 'panel' }, h('h2', null, 'Self-check'), h('div', { class: 'rubric' }, ...boxes), h('div', { class: 'rubric-actions' }, doneBtn, status)),
      R.next ? section('Next', h('div', { html: R.next })) : null
    ];
  }

  DPS.labs = {
    tabs: TABS,
    renderTab(panel, p, tab, ctx) {
      const f = { brief, diagnose, design, refactor, tests, reflect }[tab];
      if (!f) return;
      const proj = p.sprint.proj;
      if (DPS.labCode && DPS.labCode[proj]) { panel.append(...f(p, ctx).filter(Boolean)); return; }
      // The solution sources are large, so they are loaded on first use (the service worker still precaches them).
      const wait = h('p', { class: 'panel muted', role: 'status' }, 'Loading the code\u2026');
      panel.append(wait);
      loadCode(proj).then(() => { wait.remove(); panel.append(...f(p, ctx).filter(Boolean)); },
        () => { wait.textContent = 'The lab code could not be loaded. Check your connection and reload the page.'; });
    },

    renderProject(root, p, ctx) {
      const P = p.project;
      const sec = DPS.sections.find(s => s.id === 'labs');
      const group = sec.groups.find(g => g.patterns.some(([id]) => id === p.id));
      const sprints = group.patterns.map(([id]) => DPS.patterns[id]).filter(x => x && x.kind === 'sprint');
      root.append(
        section('The story', h('div', { html: P.story })),
        P.cast ? section('Who you work with', h('dl', { class: 'cast' }, ...P.cast.flatMap(([n, r]) => [h('dt', null, n), h('dd', { html: r })]))) : null,
        section('Where you start', h('div', { html: P.start })),
        h('section', { class: 'panel' }, h('h2', null, 'Roadmap'),
          h('ol', { class: 'roadmap' }, ...sprints.map(s => h('li', null,
            h('div', { class: 'rm-head' },
              h('a', { class: 'rm-title', href: `#/labs/${s.id}` }, s.name), ctx.isDone(s.id) ? h('span', { class: 'tick' }, ' \u2713') : null,
              h('span', { class: 'rm-meta' }, meter(s.sprint.difficulty), h('span', { class: 'muted small' }, s.sprint.hours))),
            h('p', { class: 'muted small rm-goal' }, s.tagline),
            practiceChips(s.sprint.practices))))),
        P.figure ? h('section', { class: 'panel' }, DPS.figureEl(P.figure)) : null,
        section('How to work', h('div', { html: P.howto })),
        P.shock ? section('What will hurt (on purpose)', h('div', { html: P.shock })) : null,
        sprints.length ? h('a', { class: 'btn btn-primary btn-lg', href: `#/labs/${sprints[0].id}` }, 'Start sprint 1 \u2192') : null
      );
    }
  };
})();
