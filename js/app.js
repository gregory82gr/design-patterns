/* App shell: routing, navigation, views, quizzes, progress, theme, PWA. */
(function () {
  const h = DPS.h;
  const $ = s => document.querySelector(s);
  const main = $('#main');
  const sidebar = $('#sidebar');
  let currentLab = null;

  /* ---------- progress (localStorage) ---------- */
  const KEY = 'dps.progress.v1';
  const progress = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
  progress.visited = progress.visited || {};
  progress.quiz = progress.quiz || {};
  const save = () => localStorage.setItem(KEY, JSON.stringify(progress));
  const isDone = id => (progress.quiz[id] && progress.quiz[id].best >= 0.8);
  const available = id => !!DPS.patterns[id];
  function sectionStats(sec) {
    const ids = sec.groups.flatMap(g => g.patterns.map(p => p[0]));
    const av = ids.filter(available);
    return { total: ids.length, available: av.length, done: av.filter(isDone).length };
  }

  /* ---------- toast ---------- */
  let toastTimer;
  DPS.toast = (msg, action) => {
    const t = $('#toast');
    t.innerHTML = '';
    t.append(h('span', null, msg));
    if (action) t.append(h('button', { class: 'btn btn-sm btn-primary', onclick: () => { action.fn(); t.hidden = true; } }, action.label));
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, action ? 12000 : 2600);
  };

  /* ---------- theme ---------- */
  $('#themeBtn').addEventListener('click', () => {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    localStorage.setItem('dps.theme', t);
  });

  /* ---------- mobile nav ---------- */
  const menuBtn = $('#menuBtn'), scrim = $('#scrim');
  const setNav = open => {
    document.body.classList.toggle('nav-open', open);
    menuBtn.setAttribute('aria-expanded', open);
    scrim.hidden = !open;
  };
  menuBtn.addEventListener('click', () => setNav(!document.body.classList.contains('nav-open')));
  scrim.addEventListener('click', () => setNav(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setNav(false); });

  /* ---------- sidebar ---------- */
  function renderSidebar(route) {
    sidebar.innerHTML = '';
    sidebar.append(h('a', { class: 'side-link home' + (route.view === 'home' ? ' active' : ''), href: '#/' }, 'Home'));
    for (const sec of DPS.sections) {
      const st = sectionStats(sec);
      const open = route.section === sec.id || (route.view === 'home' && sec.id === 'gof');
      const d = h('details', { class: 'side-sec c-' + sec.color, open });
      d.append(h('summary', null, h('span', null, sec.title), h('span', { class: 'side-count' }, st.available ? `${st.done}/${st.available}` : 'soon')));
      d.append(h('a', { class: 'side-link overview' + (route.view === 'section' && route.section === sec.id ? ' active' : ''), href: `#/${sec.id}` }, 'Overview'));
      if (sec.id === 'gof') d.append(h('a', { class: 'side-link overview' + (route.view === 'challenge' ? ' active' : ''), href: '#/gof/challenge' }, 'Which pattern fits?'));
      for (const g of sec.groups) {
        d.append(h('div', { class: 'side-group' }, g.name));
        for (const [id, name] of g.patterns) {
          if (available(id)) d.append(h('a', { class: 'side-link' + (route.pattern === id ? ' active' : ''), href: `#/${sec.id}/${id}` }, name, isDone(id) ? h('span', { class: 'tick', 'aria-label': 'completed' }, '\u2713') : null));
          else d.append(h('span', { class: 'side-link soon', title: 'Coming soon' }, name));
        }
      }
      sidebar.append(d);
    }
  }

  /* ---------- routing ---------- */
  function parse() {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (!parts.length) return { view: 'home' };
    const sec = DPS.sections.find(s => s.id === parts[0]);
    if (!sec) return { view: 'home' };
    if (parts[1] === 'challenge') return { view: 'challenge', section: sec.id };
    if (!parts[1]) return { view: 'section', section: sec.id };
    if (!available(parts[1])) return { view: 'section', section: sec.id };
    return { view: 'pattern', section: sec.id, pattern: parts[1], tab: ['learn', 'lab', 'quiz'].includes(parts[2]) ? parts[2] : 'learn' };
  }

  let lastKey = '';
  function route() {
    const r = parse();
    const key = [r.view, r.section, r.pattern].join('/');
    renderSidebar(r);
    setNav(false);
    if (key === lastKey && r.view === 'pattern') { showTab(r.tab); return; }
    lastKey = key;
    if (currentLab) { currentLab.destroy(); currentLab = null; }
    main.innerHTML = '';
    main._pattern = null;
    document.body.classList.remove('lab-mode');
    if (r.view === 'home') viewHome();
    else if (r.view === 'section') viewSection(DPS.sections.find(s => s.id === r.section));
    else if (r.view === 'challenge') viewChallenge();
    else viewPattern(DPS.patterns[r.pattern], r.tab);
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  /* ---------- views ---------- */
  function viewHome() {
    const av = Object.keys(DPS.patterns);
    const lastId = progress.last && DPS.patterns[progress.last] ? progress.last : null;
    main.append(
      h('section', { class: 'hero' },
        h('p', { class: 'eyebrow' }, 'Interactive \u00B7 C# \u00B7 Works offline'),
        h('h1', null, 'Learn design patterns by ', h('span', { class: 'grad' }, 'watching them run')),
        h('p', { class: 'lead' }, 'Every pattern comes with a clear problem and solution, an animated UML diagram you can step through, modern C# (.NET 8+) that lights up line by line, and a quiz to lock it in.'),
        h('div', { class: 'hero-actions' },
          h('a', { class: 'btn btn-primary btn-lg', href: lastId ? `#/${DPS.patterns[lastId].section}/${lastId}` : '#/gof/strategy' }, lastId ? `Continue: ${DPS.patterns[lastId].name}` : 'Start with Strategy'),
          h('a', { class: 'btn btn-lg', href: '#/gof/challenge' }, 'Which pattern fits?'))),
      h('section', { class: 'cards sections' }, ...DPS.sections.map(sec => {
        const st = sectionStats(sec);
        return h('a', { class: 'card sec-card c-' + sec.color, href: `#/${sec.id}` },
          h('div', { class: 'sec-card-top' }, h('h2', null, sec.title), h('span', { class: 'pill' }, st.available ? `${st.available} of ${st.total} ready` : 'Coming soon')),
          h('p', null, sec.subtitle),
          h('div', { class: 'meter', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': st.total, 'aria-valuenow': st.done, 'aria-label': `${sec.title} progress` }, h('span', { style: `width:${(st.done / st.total) * 100}%` })),
          h('small', null, `${st.done} completed`));
      })),
      h('section', { class: 'features' },
        feature('\u25B6', 'Step-through animations', 'Press play and watch calls travel between objects. Step back and forth at your own pace.'),
        feature('{ }', 'Code that follows along', 'The C# line that runs is highlighted at every step, and the code updates as you change the scenario.'),
        feature('\u2713', 'Quizzes and progress', 'Score 80% or more on a quiz to mark a pattern complete. Progress is saved on this device.'),
        feature('\u21E9', 'Install and go offline', 'Install the app from your browser and study anywhere, without a connection.')),
      h('section', { class: 'panel available-list' },
        h('h2', null, 'Ready now'),
        h('div', { class: 'cards mini' }, ...av.map(id => patternCard(DPS.patterns[id])))));
  }
  const feature = (icon, title, text) => h('div', { class: 'feature' }, h('div', { class: 'feature-icon', 'aria-hidden': 'true' }, icon), h('h3', null, title), h('p', null, text));

  function patternCard(p) {
    const done = isDone(p.id);
    return h('a', { class: 'card pat-card', href: `#/${p.section}/${p.id}` },
      h('span', { class: 'badge-cat cat-' + p.category.toLowerCase() }, p.category),
      h('h3', null, p.name, done ? h('span', { class: 'tick' }, ' \u2713') : null),
      h('p', null, p.tagline));
  }

  function viewSection(sec) {
    const st = sectionStats(sec);
    main.append(h('header', { class: 'page-head c-' + sec.color },
      h('p', { class: 'eyebrow' }, sec.subtitle),
      h('h1', null, sec.title),
      h('p', { class: 'lead' }, sec.blurb),
      st.available ? null : h('p', { class: 'note' }, 'This section is planned. The list below shows what is coming; let me know which ones you want first.')));
    const blocks = (DPS.theory && DPS.theory[sec.id]) || [];
    if (blocks.length) {
      const slug = t => 'th-' + t.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const jump = id => e => { e.preventDefault(); const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: 'smooth' }); };
      main.append(h('nav', { class: 'toc', 'aria-label': 'On this page' }, h('span', { class: 'muted small-label' }, 'On this page:'),
        ...blocks.map(b => h('a', { class: 'chip', href: '#', onclick: jump(slug(b.title)) }, b.title)),
        h('a', { class: 'chip on', href: '#', onclick: jump('patterns-list') }, 'The patterns \u2193')));
      main.append(h('div', { class: 'theory' }, ...blocks.map(b => theoryBlock(b, slug(b.title), sec))));
    }
    main.append(h('h2', { class: 'example-title', id: 'patterns-list' }, h('span', { class: 'eyebrow' }, sec.title), h('br'), 'The patterns'));
    if (sec.id === 'gof') main.append(h('a', { class: 'card callout-card', href: '#/gof/challenge' }, h('strong', null, 'Which pattern fits?'), h('span', null, ' Read a real-world scenario and pick the right pattern. \u2192')));
    for (const g of sec.groups) {
      main.append(h('h2', { class: 'group-title' }, g.name));
      main.append(h('div', { class: 'cards grid' }, ...g.patterns.map(([id, name, intent]) => {
        if (available(id)) return patternCard(DPS.patterns[id]);
        return h('div', { class: 'card pat-card soon', 'aria-disabled': 'true' }, h('span', { class: 'pill soon-pill' }, 'Coming soon'), h('h3', null, name), h('p', null, intent));
      })));
    }
  }

  function theoryBlock(b, id, sec) {
    const body = h('div');
    if (b.html) body.innerHTML = b.html;
    if (b.timeline) body.append(h('ol', { class: 'timeline' }, ...b.timeline.map(([y, t]) => h('li', null, h('span', { class: 'tl-year' }, y), h('span', { class: 'tl-text', html: t })))));
    if (b.reading) body.append(h('ul', { class: 'reading' }, ...b.reading.map(([r, n]) => h('li', null, h('span', { html: r }), h('span', { class: 'muted' }, ' ' + n)))));
    if (b.classification) body.append(classificationTable(sec));
    return h('section', { class: 'panel prose theory-block', id }, h('h2', null, b.title), body);
  }

  function classificationTable(sec) {
    const cell = (group, scope) => {
      const g = sec.groups.find(x => x.name === group);
      const items = g.patterns.filter(([id]) => (scope === 'Class' ? DPS.classScope.has(id) : (!DPS.classScope.has(id) || id === 'adapter')));
      return h('td', null, ...items.map(([id, name]) => {
        const label = id === 'adapter' ? `${name} (${scope.toLowerCase()})` : name;
        return available(id) ? h('a', { class: 'cls-item on', href: `#/gof/${id}` }, label) : h('span', { class: 'cls-item' }, label);
      }));
    };
    const groups = ['Creational', 'Structural', 'Behavioral'];
    return h('div', { class: 'table-scroll' }, h('table', { class: 'cls-table' },
      h('thead', null, h('tr', null, h('th', null, 'Scope \\ Purpose'), ...groups.map(g => h('th', { class: 'cat-' + g.toLowerCase() }, g)))),
      h('tbody', null, ...['Class', 'Object'].map(scope => h('tr', null, h('th', null, scope, h('small', null, scope === 'Class' ? 'inheritance, fixed at compile time' : 'composition, can change at runtime')), ...groups.map(g => cell(g, scope)))))),
      h('p', { class: 'muted small' }, 'Highlighted patterns are ready to study. Adapter appears twice: the book describes a class version (multiple inheritance) and an object version (composition).'));
  }

  function viewPattern(p, tab) {
    progress.visited[p.id] = true; progress.last = p.id; save();
    const cat = DPS.findCatalogEntry(p.id);
    const list = Object.values(DPS.patterns).filter(x => x.section === p.section);
    const i = list.indexOf(p);
    const tabs = h('div', { class: 'tabs', role: 'tablist' },
      ...[['learn', 'Learn'], ['lab', 'Interactive lab'], ['quiz', 'Quiz']].map(([id, label]) =>
        h('a', { class: 'tab', role: 'tab', 'data-tab': id, href: `#/${p.section}/${p.id}/${id}` }, label)));
    main.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Home'), ' / ', h('a', { href: `#/${p.section}` }, cat.section.title), ' / ', h('span', null, p.name)),
      h('header', { class: 'pattern-head' },
        h('span', { class: 'badge-cat cat-' + p.category.toLowerCase() }, p.category),
        h('h1', null, p.name),
        h('p', { class: 'lead' }, p.tagline),
        h('p', { class: 'intent' }, h('b', null, 'Intent: '), cat.intent)),
      tabs,
      h('div', { class: 'tab-panel', 'data-panel': 'learn' }),
      h('div', { class: 'tab-panel', 'data-panel': 'lab' }),
      h('div', { class: 'tab-panel', 'data-panel': 'quiz' }),
      h('nav', { class: 'pager' },
        i > 0 ? h('a', { class: 'btn', href: `#/${p.section}/${list[i - 1].id}` }, '\u2190 ' + list[i - 1].name) : h('span'),
        i < list.length - 1 ? h('a', { class: 'btn', href: `#/${p.section}/${list[i + 1].id}` }, list[i + 1].name + ' \u2192') : h('a', { class: 'btn', href: '#/gof/challenge' }, 'Which pattern fits? \u2192')));
    main._pattern = p;
    showTab(tab);
  }

  function showTab(tab) {
    const p = main._pattern;
    document.body.classList.toggle('lab-mode', !!p && tab === 'lab');
    if (!p) return;
    main.querySelectorAll('.tab').forEach(t => { const on = t.dataset.tab === tab; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); });
    main.querySelectorAll('.tab-panel').forEach(panel => {
      const on = panel.dataset.panel === tab;
      panel.hidden = !on;
      if (on && !panel.dataset.ready) {
        panel.dataset.ready = '1';
        if (tab === 'learn') renderLearn(panel, p);
        if (tab === 'lab') currentLab = DPS.mountLab(panel, p);
        if (tab === 'quiz') renderQuiz(panel, p);
      }
    });
  }

  function renderLearn(root, p) {
    const L = p.learn;
    const relatedLinks = (L.related || []).map(id => {
      const c = DPS.findCatalogEntry(id);
      if (!c) return null;
      return available(id) ? h('a', { class: 'chip on', href: `#/${c.section.id}/${id}` }, c.name) : h('span', { class: 'chip', title: 'Coming soon' }, c.name);
    });
    const I = L.intro;
    root.append(
      h('div', { class: 'learn' },
        I ? h('section', { class: 'panel prose intro' },
          h('h2', null, 'Introduction'),
          h('div', { html: I.text }),
          h('div', { class: 'key-idea' }, h('b', null, 'Key idea: '), I.idea),
          h('h3', null, 'How it works'),
          h('ol', { class: 'how' }, ...I.how.map(x => h('li', null, x))),
          h('div', { class: 'chips principles' }, h('span', { class: 'muted small-label' }, 'Builds on:'), ...I.principles.map(x => h('span', { class: 'chip' }, x)))) : null,
        p.principle ? principlePanel(p) : null,
        h('h2', { class: 'example-title' }, h('span', { class: 'eyebrow' }, 'Real-world example'), h('br'), L.exampleTitle || 'In practice'),
        h('section', { class: 'panel prose' }, h('h2', null, 'The problem'), h('div', { html: L.problem })),
        h('section', { class: 'panel prose' }, h('h2', null, 'The solution'), h('div', { html: L.solution }),
          h('div', { class: 'analogy' }, h('b', null, 'Real-world analogy: '), L.analogy),
          h('a', { class: 'btn btn-primary', href: `#/${p.section}/${p.id}/lab` }, 'See it run in the interactive lab \u2192')),
        h('section', { class: 'panel' }, h('h2', null, 'Participants'),
          h('dl', { class: 'participants' }, ...L.participants.flatMap(([n, d]) => [h('dt', null, n), h('dd', null, d)]))),
        h('div', { class: 'two-col' },
          h('section', { class: 'panel use' }, h('h2', null, 'Use it when'), h('ul', { class: 'checks' }, ...L.whenUse.map(x => h('li', { html: x })))),
          h('section', { class: 'panel avoid' }, h('h2', null, 'Don\u2019t use it when'), h('ul', { class: 'crosses' }, ...L.whenNot.map(x => h('li', { html: x }))))),
        h('section', { class: 'panel prose' }, h('h2', null, 'In .NET and C#'), h('ul', null, ...L.dotnet.map(x => h('li', { html: x })))),
        h('div', { class: 'two-col' },
          h('section', { class: 'panel' }, h('h2', null, 'Pros'), h('ul', { class: 'checks' }, ...L.pros.map(x => h('li', null, x)))),
          h('section', { class: 'panel' }, h('h2', null, 'Cons'), h('ul', { class: 'crosses' }, ...L.cons.map(x => h('li', null, x))))),
        relatedLinks.length ? h('section', { class: 'panel' }, h('h2', null, 'Related patterns'), h('div', { class: 'chips' }, ...relatedLinks)) : null));
  }

  /* Canonical GoF structure, with a hoverable mapping to the example's classes. */
  function principlePanel(p) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'diagram uml principle');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `${p.name} structure: canonical UML class diagram`);
    const draw = id => DPS.renderUml(svg, p.principle.uml, id ? { nodes: [id], edges: p.principle.uml.edges.filter(e => e.from === id || e.to === id).map(e => e.id) } : {});
    draw(null);
    const rows = p.principle.map.map(([id, role, ex]) => h('tr', { tabindex: 0, onmouseenter: () => draw(id), onfocus: () => draw(id), onmouseleave: () => draw(null), onblur: () => draw(null) },
      h('td', null, h('b', null, role)), h('td', null, h('code', null, ex))));
    return h('section', { class: 'panel principle-panel' },
      h('header', { class: 'panel-head' }, h('h2', null, 'Structure (principle UML)'), DPS.umlLegend()),
      h('p', { class: 'muted small' }, 'The canonical participants from the GoF book. Hover or tap a row to see where each role sits in the diagram.'),
      h('div', { class: 'principle-grid' },
        h('div', { class: 'diagram-scroll' }, svg),
        h('table', { class: 'role-map' }, h('thead', null, h('tr', null, h('th', null, 'Role'), h('th', null, 'In our example'))), h('tbody', null, ...rows))));
  }

  /* ---------- quiz ---------- */
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function quizRunner(root, questions, opts) {
    let i = 0, score = 0;
    const qs = questions.map(q => ({ ...q, order: shuffle(q.options.map((_, k) => k)) }));
    const answers = [];
    function show() {
      root.innerHTML = '';
      if (i >= qs.length) return finish();
      const q = qs[i];
      const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
      const nextBtn = h('button', { class: 'btn btn-primary', hidden: true, onclick: () => { i++; show(); } }, i === qs.length - 1 ? 'See results' : 'Next question');
      const opts2 = h('div', { class: 'options' }, ...q.order.map(k => h('button', { class: 'option', onclick: e => pick(k, e.currentTarget) }, q.options[k])));
      function pick(k, btn) {
        if (answers[i] != null) return;
        answers[i] = k;
        const ok = k === q.answer;
        if (ok) score++;
        opts2.querySelectorAll('.option').forEach((b, idx) => {
          b.disabled = true;
          if (q.order[idx] === q.answer) b.classList.add('correct');
        });
        if (!ok) btn.classList.add('wrong');
        fb.className = 'feedback ' + (ok ? 'ok' : 'bad');
        fb.innerHTML = `<b>${ok ? 'Correct.' : 'Not quite.'}</b> ${DPS.esc(q.explain)}`;
        nextBtn.hidden = false; nextBtn.focus();
      }
      root.append(h('div', { class: 'panel quiz' },
        h('div', { class: 'quiz-top' }, h('span', null, `Question ${i + 1} of ${qs.length}`), h('div', { class: 'meter thin' }, h('span', { style: `width:${(i / qs.length) * 100}%` }))),
        q.pattern ? null : null,
        h('h3', { class: 'q' }, q.q), opts2, fb, h('div', { class: 'quiz-actions' }, nextBtn)));
    }
    function finish() {
      const pct = score / qs.length;
      if (opts.onDone) opts.onDone(pct);
      root.append(h('div', { class: 'panel quiz result' },
        h('div', { class: 'score ' + (pct >= 0.8 ? 'ok' : 'bad') }, `${Math.round(pct * 100)}%`),
        h('h3', null, pct >= 0.8 ? (opts.passText || 'Great job! Pattern completed.') : 'Keep going: 80% marks it complete.'),
        h('p', null, `${score} of ${qs.length} correct.` + (opts.best != null ? ` Best: ${Math.round(Math.max(opts.best(), pct) * 100)}%` : '')),
        h('div', { class: 'btn-row center' },
          h('button', { class: 'btn btn-primary', onclick: () => quizRunner(root, questions, opts) }, 'Try again'),
          opts.extra || null)));
    }
    show();
  }

  function renderQuiz(root, p) {
    const prev = progress.quiz[p.id];
    const intro = h('div', { class: 'panel quiz-intro' },
      h('h2', null, `${p.name} quiz`),
      h('p', null, `${p.quiz.length} questions. Score 80% or more to mark ${p.name} as complete.`),
      prev ? h('p', { class: 'muted' }, `Your best: ${Math.round(prev.best * 100)}%`) : null,
      h('button', { class: 'btn btn-primary', onclick: () => { intro.remove(); quizRunner(box, p.quiz, {
        best: () => (progress.quiz[p.id] ? progress.quiz[p.id].best : 0),
        onDone: pct => {
          const q = progress.quiz[p.id] || { best: 0 };
          q.best = Math.max(q.best, pct); q.last = pct; q.at = Date.now();
          progress.quiz[p.id] = q; save(); renderSidebar(parse());
        },
        extra: h('a', { class: 'btn', href: `#/${p.section}/${p.id}/lab` }, 'Back to the lab')
      }); } }, 'Start quiz'));
    const box = h('div');
    root.append(intro, box);
  }

  /* ---------- "Which pattern fits?" ---------- */
  const SCENARIOS = [
    ['Your checkout must support PayPal, card and bank transfer, and the user chooses one at payment time. The checkout flow is the same for all.', 'strategy'],
    ['When an order is placed, the inventory view, the e-mail sender and the analytics tracker must all react, and plugins can register their own listeners.', 'observer'],
    ['You need to add caching and metrics to an existing IProductRepository without changing its code, and switch caching off in development.', 'decorator'],
    ['A document editor framework has an Open() workflow in a base class; each app (text, spreadsheet) should decide which Document type gets created.', 'factory-method'],
    ['An HttpClient must log every request and retry transient failures, stacking these behaviors in a configurable order.', 'decorator'],
    ['A route planner can compute the fastest, the shortest or the most scenic route, and you want to add new algorithms without editing the planner.', 'strategy'],
    ['A WPF view model must tell the UI to refresh whenever a property changes.', 'observer'],
    ['A reporting base class generates and exports a report; PdfReporter and ExcelReporter override one method to provide the right IExporter.', 'factory-method'],
    ['A game character\u2019s AI can switch between aggressive, defensive and stealth behavior, chosen by the game director at runtime.', 'strategy'],
    ['A GZip compression layer should be added on top of any Stream, and encryption on top of that.', 'decorator']
  ];

  function viewChallenge() {
    const ids = Object.keys(DPS.patterns);
    const names = ids.map(id => DPS.patterns[id].name);
    const qs = shuffle(SCENARIOS.filter(s => available(s[1]))).slice(0, 8).map(([text, id]) => ({ q: text, options: names, answer: ids.indexOf(id), explain: `${DPS.patterns[id].name}: ${DPS.patterns[id].tagline}` }));
    main.append(h('header', { class: 'page-head c-indigo' },
      h('p', { class: 'eyebrow' }, 'Challenge'),
      h('h1', null, 'Which pattern fits?'),
      h('p', { class: 'lead' }, 'Real-world scenarios. Pick the pattern that solves each one best. More patterns join the challenge as they are added.')));
    const box = h('div');
    main.append(box);
    const best = () => progress.challenge || 0;
    quizRunner(box, qs, { best, passText: 'You can tell these patterns apart!', onDone: pct => { progress.challenge = Math.max(best(), pct); save(); } });
  }

  /* ---------- online / offline ---------- */
  const pill = $('#offlinePill');
  const updateOnline = () => { pill.hidden = navigator.onLine; };
  addEventListener('online', updateOnline); addEventListener('offline', updateOnline); updateOnline();

  /* ---------- install prompt ---------- */
  let deferred = null;
  const installBtn = $('#installBtn');
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; installBtn.hidden = false; });
  installBtn.addEventListener('click', async () => {
    if (!deferred) return;
    deferred.prompt();
    await deferred.userChoice;
    deferred = null; installBtn.hidden = true;
  });
  addEventListener('appinstalled', () => { installBtn.hidden = true; DPS.toast('Installed. You can now study offline.'); });

  /* ---------- service worker ---------- */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').then(reg => {
        reg.addEventListener('updatefound', () => {
          const w = reg.installing;
          w && w.addEventListener('statechange', () => {
            if (w.state === 'installed' && navigator.serviceWorker.controller)
              DPS.toast('A new version is available.', { label: 'Reload', fn: () => location.reload() });
          });
        });
      }).catch(() => {});
    });
  }

  route();
})();
