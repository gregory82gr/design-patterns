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
  progress.tests = progress.tests || {};
  progress.rounds = progress.rounds || {}; // "Which pattern fits?": '<section>-<round>' -> { best, last, at }
  progress.practice = progress.practice || {}; // Practice tab: page id -> { step number: true }
  const save = () => localStorage.setItem(KEY, JSON.stringify(progress));
  const isDone = id => (progress.quiz[id] && progress.quiz[id].best >= 0.8);
  const available = id => !!DPS.patterns[id];
  const testPassed = secId => !!progress.tests[secId] && progress.tests[secId].best >= 0.8;
  function sectionStats(sec) {
    const ids = sec.groups.filter(g => !g.optional).flatMap(g => g.patterns.map(p => p[0])).filter(id => !(DPS.patterns[id] && DPS.patterns[id].kind === 'labproject'));
    const av = ids.filter(available);
    // The mixed test of a section is one more step of its progress.
    const test = hasTest(sec) ? 1 : 0, pages = av.filter(isDone).length;
    return { total: ids.length + test, available: av.length, steps: av.length + test, pages, done: pages + (test && testPassed(sec.id) ? 1 : 0) };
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
  // Every section and every group in it starts collapsed on load; what the reader opens stays open while they navigate.
  const openSecs = new Set(), openGroups = new Set();
  const keepOpen = (details, set, key) => details.addEventListener('toggle', () => { if (details.open) set.add(key); else set.delete(key); });
  function renderSidebar(route) {
    sidebar.innerHTML = '';
    sidebar.append(h('a', { class: 'side-link home' + (route.view === 'home' ? ' active' : ''), href: '#/' }, 'Home'));
    for (const sec of DPS.sections) {
      const st = sectionStats(sec);
      const d = h('details', { class: 'side-sec c-' + sec.color, open: openSecs.has(sec.id) });
      keepOpen(d, openSecs, sec.id);
      d.append(h('summary', null, h('span', null, sec.title), h('span', { class: 'side-count' }, st.available ? `${st.done}/${st.steps}` : 'soon')));
      d.append(h('a', { class: 'side-link overview' + (route.view === 'section' && route.section === sec.id ? ' active' : ''), href: `#/${sec.id}` }, 'Overview'));
      const ch = challengeFor(sec.id);
      if (ch) d.append(h('a', { class: 'side-link overview' + (route.view === 'challenge' && route.section === sec.id ? ' active' : ''), href: `#/${sec.id}/challenge` }, ch.title, allRoundsPassed(sec.id) ? h('span', { class: 'tick', 'aria-label': 'passed' }, '\u2713') : null));
      if (hasTest(sec)) d.append(h('a', { class: 'side-link overview' + (route.view === 'test' && route.section === sec.id ? ' active' : ''), href: `#/${sec.id}/test` }, 'Mixed test', testPassed(sec.id) ? h('span', { class: 'tick', 'aria-label': 'passed' }, '\u2713') : null));
      for (const g of sec.groups) {
        const key = sec.id + '/' + g.name;
        const box = h('details', { class: 'side-group', open: openGroups.has(key) });
        keepOpen(box, openGroups, key);
        box.append(h('summary', { class: g.patterns.some(([id]) => id === route.pattern) ? 'current' : '' }, h('span', null, g.name)));
        for (const [id, name] of g.patterns) {
          if (available(id)) box.append(h('a', { class: 'side-link' + (route.pattern === id ? ' active' : ''), href: `#/${sec.id}/${id}` }, name, isDone(id) ? h('span', { class: 'tick', 'aria-label': 'completed' }, '\u2713') : null));
          else box.append(h('span', { class: 'side-link soon', title: 'Coming soon' }, name));
        }
        d.append(box);
      }
      sidebar.append(d);
    }
    sidebar.append(h('div', { class: 'side-guide' },
      ...[['index', 'Index'], ['glossary', 'Glossary'], ['help', 'Help'], ['about', 'About']].map(([v, label]) =>
        h('a', { class: 'side-link' + (route.view === v ? ' active' : ''), href: '#/' + v }, label))));
  }

  /* ---------- phones: fit wide diagrams on demand, show that tab bars scroll ---------- */
  const FIT_KEY = 'dps.fit';
  let fitAll = (() => { try { return localStorage.getItem(FIT_KEY) === '1'; } catch { return false; } })();
  function applyFit(wrap) {
    wrap.classList.toggle('fit', fitAll);
    const b = wrap.previousElementSibling;
    if (b && b.classList.contains('fit-toggle')) {
      b.textContent = fitAll ? '\u2194 Actual size' : '\u2922 Fit to screen';
      b.setAttribute('aria-pressed', fitAll);
    }
  }
  function enhance(root) {
    root.querySelectorAll('.diagram-scroll:not([data-fit])').forEach(wrap => {
      wrap.dataset.fit = '1';
      const btn = h('button', { type: 'button', class: 'fit-toggle', onclick: () => {
        fitAll = !fitAll;
        try { localStorage.setItem(FIT_KEY, fitAll ? '1' : '0'); } catch { /* private mode */ }
        document.querySelectorAll('.diagram-scroll[data-fit]').forEach(applyFit);
      } });
      wrap.before(btn);
      applyFit(wrap);
    });
    root.querySelectorAll('svg:not([role]):not([aria-hidden])').forEach(svg => {
      const box = svg.getBoundingClientRect();
      if (svg.closest('button, a')) { svg.setAttribute('aria-hidden', 'true'); return; } // icons inside labelled controls
      if ((box.width && box.width < 60) || +svg.getAttribute('width') < 60) { svg.setAttribute('aria-hidden', 'true'); return; } // legend samples next to their text
      const head = svg.closest('section, .panel, figure');
      const title = head && head.querySelector('h2, h3, figcaption');
      const names = [...new Set([...svg.querySelectorAll('g[data-id] text')].map(t => t.textContent.trim()).filter(Boolean))].slice(0, 8);
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', (title ? title.textContent.trim() : 'Diagram') + (names.length ? ': ' + names.join(', ') : ''));
    });
    root.querySelectorAll('.tabs:not([data-more])').forEach(tabs => {
      tabs.dataset.more = '1';
      const upd = () => tabs.classList.toggle('more', tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 4);
      tabs.addEventListener('scroll', upd, { passive: true });
      new ResizeObserver(upd).observe(tabs);
      upd();
    });
  }
  new MutationObserver(() => enhance(main)).observe(main, { childList: true, subtree: true });

  /* ---------- routing ---------- */
  function parse() {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (!parts.length) return { view: 'home' };
    if (parts[0] === 'help') return { view: 'help', anchor: parts[1] || null };
    if (parts[0] === 'about') return { view: 'about' };
    if (parts[0] === 'index') return { view: 'index' };
    if (parts[0] === 'glossary') return { view: 'glossary', anchor: parts[1] ? decodeURIComponent(parts[1]) : null };
    const sec = DPS.sections.find(s => s.id === parts[0]);
    if (!sec) return { view: 'home' };
    if (parts[1] === 'challenge' && challengeFor(sec.id)) return { view: 'challenge', section: sec.id };
    if (parts[1] === 'test' && hasTest(sec)) return { view: 'test', section: sec.id };
    if (!parts[1]) return { view: 'section', section: sec.id };
    if (!available(parts[1])) return { view: 'section', section: sec.id };
    if (DPS.patterns[parts[1]].stub) return { view: 'pattern', section: sec.id, pattern: parts[1], tab: null }; // its tabs are known once it is loaded
    const tl = tabsFor(DPS.patterns[parts[1]]);
    return { view: 'pattern', section: sec.id, pattern: parts[1], tab: tl.some(t => t[0] === parts[2]) ? parts[2] : tl[0][0] };
  }

  /* The name of the page in the browser tab, the history and bookmarks. */
  function pageTitle(r) {
    const sec = DPS.sections.find(s => s.id === r.section);
    const name = r.view === 'pattern' ? `${DPS.patterns[r.pattern].name} \u00B7 ${sec.title}` : r.view === 'section' ? sec.title : r.view === 'challenge' ? `${challengeFor(r.section).title} \u00B7 ${sec.title}` : r.view === 'test' ? `${sec.title} mixed test`
      : { index: 'Index', glossary: 'Glossary', help: 'Help', about: 'About' }[r.view];
    return (name ? name + ' \u00B7 ' : '') + 'Design Patterns School';
  }

  let lastKey = '', lastRoute = { view: 'home' };
  function clearMain() {
    if (currentLab) { currentLab.destroy(); currentLab = null; }
    main.innerHTML = '';
    main._pattern = null;
    lastKey = '';
    document.body.classList.remove('lab-mode');
  }

  /* Loads the files a page needs and then shows it, unless the reader has moved on. The previous page
     stays until then; a message appears only when it takes long enough to notice. */
  let visit = 0, failed = false;
  function loadThenRoute(files, mine) {
    const slow = setTimeout(() => {
      clearMain();
      main.append(h('p', { class: 'page-loading muted', role: 'status' }, 'Loading\u2026'));
    }, 200);
    const done = then => () => { clearTimeout(slow); if (mine === visit) then(); };
    DPS.loader.load(files).then(done(route), done(() => {
      failed = true;
      clearMain();
      main.append(h('section', { class: 'panel', role: 'alert' },
        h('h1', null, 'This page could not be loaded'),
        h('p', null, 'It is not saved on this device yet, and there is no connection. After one complete visit online, every page opens offline.'),
        h('button', { type: 'button', class: 'btn btn-primary', onclick: route }, 'Try again')));
    }));
  }
  addEventListener('online', () => { if (failed) route(); });

  function route() {
    const r = parse();
    const key = [r.view, r.section, r.pattern].join('/');
    const mine = ++visit;
    failed = false;
    renderSidebar(r);
    setNav(false);
    document.title = pageTitle(r);
    const navKey = r.view === 'home' ? 'home' : r.section;
    document.querySelectorAll('#bottomNav a').forEach(a => { const on = a.dataset.nav === navKey; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    lastRoute = r;
    const files = DPS.loader.missing(DPS.loader.filesFor(r));
    if (files.length) { loadThenRoute(files, mine); return; }
    if (key === lastKey && (r.view === 'help' || r.view === 'glossary')) { jumpTo(r.anchor); return; }
    if (key === lastKey && r.view === 'pattern') { showTab(r.tab); return; }
    clearMain();
    lastKey = key;
    if (r.view === 'home') viewHome();
    else if (r.view === 'section') viewSection(DPS.sections.find(s => s.id === r.section));
    else if (r.view === 'challenge') viewChallenge(r.section);
    else if (r.view === 'test') viewTest(DPS.sections.find(s => s.id === r.section));
    else if (r.view === 'help') viewHelp();
    else if (r.view === 'about') viewAbout();
    else if (r.view === 'index') DPS.search.viewIndex(main, { isDone });
    else if (r.view === 'glossary') viewGlossary();
    else viewPattern(DPS.patterns[r.pattern], r.tab);
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (r.anchor) jumpTo(r.anchor);
    document.dispatchEvent(new Event('dps:shown'));
  }
  window.addEventListener('hashchange', route);

  /* ---------- views ---------- */
  /* Ids of the pages in some groups of a section (lab project landing pages are not counted). */
  function groupIds(secId, pick) {
    const sec = DPS.sections.find(x => x.id === secId);
    if (!sec) return [];
    return sec.groups.filter(g => !pick || pick(g.name)).flatMap(g => g.patterns.map(p => p[0]))
      .filter(id => available(id) && DPS.patterns[id].kind !== 'labproject');
  }
  /* A learning path: each step links to its first page not yet completed. */
  function pathStep(n, title, sub, secId, ids) {
    if (!ids.length) return h('li', { class: 'path-step soon' },
      h('div', { class: 'path-link' },
        h('span', { class: 'path-num', 'aria-hidden': 'true' }, String(n)),
        h('span', { class: 'path-text' }, h('b', null, title), h('small', null, sub)),
        h('span', { class: 'path-count soon-pill' }, 'Soon')));
    const done = ids.filter(isDone).length, next = ids.find(id => !isDone(id));
    const href = next ? `#/${DPS.patterns[next].section}/${next}` : `#/${secId}`;
    const pct = ids.length ? Math.round((done / ids.length) * 100) : 0;
    return h('li', { class: 'path-step' + (done && done === ids.length ? ' done' : '') },
      h('a', { href },
        h('span', { class: 'path-num', 'aria-hidden': 'true' }, done && done === ids.length ? '\u2713' : String(n)),
        h('span', { class: 'path-text' }, h('b', null, title), h('small', null, sub)),
        h('span', { class: 'path-count', title: `${done} of ${ids.length} completed` }, `${done}/${ids.length}`),
        h('span', { class: 'path-bar', 'aria-hidden': 'true' }, h('i', { style: `width:${pct}%` }))));
  }
  function learningPaths() {
    const lvl = n => name => name.startsWith(`Level ${n} `);
    const lab = (...ns) => name => ns.some(n => name.startsWith(`Lab ${n} `));
    const design = [
      ['UML diagrams', 'The visual language: class and sequence first', 'uml', groupIds('uml')],
      ['SOLID principles', 'Why patterns look the way they do', 'solid', groupIds('solid')],
      ['Gang of Four', '23 classic patterns, then patterns in combination', 'gof', groupIds('gof')],
      ['Architectural', 'MVC, Clean, Hexagonal, CQRS ...', 'architectural', groupIds('architectural')],
      ['Microservices', 'Why systems are split, then gateway, timeouts, messaging and sagas', 'microservices', groupIds('microservices')],
      ['Labs 1 to 3', 'Caf\u00E9, Quill editor, Northwind e-shop', 'labs', groupIds('labs', lab(1, 2, 3))]];
    const ai = [
      ['Level 0 \u00B7 How an LLM works', 'No math needed: numbers, vectors, tokens, attention', 'ai', groupIds('ai', lvl(0))],
      ['Level 1 \u00B7 The LLM as a component', 'Calling a model from C#, prompts, structured output, tools', 'ai', groupIds('ai', lvl(1))],
      ['Level 2 \u00B7 Knowledge with RAG', 'Chunking, vector and hybrid search, caching, guardrails', 'ai', groupIds('ai', lvl(2))],
      ['Level 3 \u00B7 Agents', 'ReAct, memory, workflows, multi-agent, human in the loop', 'ai', groupIds('ai', lvl(3))],
      ['Level 4 \u00B7 In production', 'Evaluation, tracing, cost and security (LLMOps)', 'ai', groupIds('ai', lvl(4))],
      ['Lab 4 \u00B7 Lumen', 'Build a support assistant with AI, test-first', 'labs', groupIds('labs', lab(4))]];
    const quantum = [
      ['Level 0 \u00B7 How a qubit thinks', 'Qubits, measurement, gates, entanglement, interference', 'quantum', groupIds('quantum', lvl(0))],
      ['Level 1 \u00B7 Algorithm patterns', 'Oracle, uncompute, amplitude amplification, QFT', 'quantum', groupIds('quantum', lvl(1))],
      ['Level 2 \u00B7 Data encoding', 'Basis, angle and amplitude encoding', 'quantum', groupIds('quantum', lvl(2))],
      ['Level 3 \u00B7 Hybrid patterns', 'Quantum-classic split, VQE, QAOA, warm start', 'quantum', groupIds('quantum', lvl(3))],
      ['Level 4 \u00B7 Engineering', 'Error mitigation, circuit cutting, orchestration', 'quantum', groupIds('quantum', lvl(4))],
      ['Lab 5 \u00B7 Qubit lab', 'Build a quantum simulator in C#, test-first', 'labs', groupIds('labs', lab(5))]];
    const card = (cls, title, lead, steps) => h('div', { class: 'panel path ' + cls },
      h('h2', null, title), h('p', { class: 'muted' }, lead),
      h('ol', { class: 'path-steps' }, ...steps.map((s, i) => pathStep(i + 1, ...s))));
    return h('section', { class: 'paths', 'aria-label': 'Learning paths' },
      card('c-indigo', 'Design patterns path', 'From the notation to distributed systems. Each step opens the next page you haven\u2019t completed.', design),
      card('c-violet', 'AI path', 'Starts from zero and can be followed on its own. Every idea: picture it, see it, name it.', ai),
      card('c-cyan', 'Quantum path', 'For engineers and students with no physics background. From one qubit to Grover, Shor, data encoding, hybrid algorithms and quantum software engineering.', quantum));
  }

  const UNITS = { uml: 'diagrams', solid: 'pages', gof: 'pages', architectural: 'pages', microservices: 'pages', ai: 'lessons', quantum: 'lessons', labs: 'sprints' };
  function viewHome() {
    const lastId = progress.last && DPS.patterns[progress.last] ? progress.last : null;
    main.append(
      h('section', { class: 'hero' },
        h('p', { class: 'eyebrow' }, 'Interactive \u00B7 C# \u00B7 AI \u00B7 Quantum \u00B7 Works offline'),
        h('h1', null, 'Learn design patterns by ', h('span', { class: 'grad' }, 'watching them run')),
        h('p', { class: 'lead' }, 'Every classic pattern comes with a clear problem and solution, an animated UML diagram you can step through, modern C# (.NET 8+) that lights up line by line, and a quiz to lock it in. New to the notation? Start with the 14 UML diagrams. New to AI? The AI Patterns section starts from zero and goes all the way to agents in production. Curious about quantum computers? Quantum Patterns starts with a single qubit you can turn with your finger.'),
        h('div', { class: 'hero-actions' },
          h('a', { class: 'btn btn-primary btn-lg', href: lastId ? `#/${DPS.patterns[lastId].section}/${lastId}` : '#/uml' }, lastId ? `Continue: ${DPS.patterns[lastId].name}` : 'Start with UML diagrams'),
          h('a', { class: 'btn btn-lg', href: '#/ai' }, 'AI from zero'),
          h('a', { class: 'btn btn-lg', href: '#/quantum' }, 'Quantum from zero'),
          h('a', { class: 'btn btn-lg', href: '#/labs' }, 'Hands-on Labs'),
          h('a', { class: 'btn btn-lg', href: '#/gof/challenge' }, 'Which pattern fits?'),
          h('button', { type: 'button', class: 'btn btn-lg', 'data-install': '', 'aria-haspopup': 'dialog' }, '\u21E9 Install for offline use')),
        h('p', { class: 'muted small hero-help' }, 'New here? Read ', h('a', { href: '#/help' }, 'how to use the app'), ', find a topic in the ', h('a', { href: '#/index' }, 'index'), ', browse the ', h('a', { href: '#/glossary' }, 'glossary'), ' or see ', h('a', { href: '#/about' }, 'who made it'), '.')),
      h('a', { class: 'card news-card c-cyan', href: '#/help/new' },
        h('span', { class: 'pill news-pill' }, 'New in ' + DPS.appInfo.version),
        h('span', null, h('b', null, 'Under the hood of Quantum. '), 'Nine optional pages explain what lies behind the lessons: collapse, Bell\u2019s test, teleportation, Shor and tomorrow\u2019s security, with small numbers. ', h('span', { class: 'news-more' }, 'What\u2019s new \u2192'))),
      h('section', { class: 'cards sections' }, ...DPS.sections.map(sec => {
        const st = sectionStats(sec);
        return h('a', { class: 'card sec-card c-' + sec.color, href: `#/${sec.id}` },
          h('div', { class: 'sec-card-top' }, h('h2', null, sec.title), h('span', { class: 'pill' }, st.available ? `${st.available} ${UNITS[sec.id] || 'pages'}` : 'Coming soon')),
          h('p', null, sec.subtitle),
          h('div', { class: 'meter', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': st.total, 'aria-valuenow': st.done, 'aria-label': `${sec.title} progress` }, h('span', { style: `width:${(st.done / st.total) * 100}%` })),
          h('small', null, `${st.pages} completed` + (progress.tests[sec.id] ? ` \u00B7 mixed test ${Math.round(progress.tests[sec.id].best * 100)}%` : '')));
      })),
      learningPaths(),
      h('section', { class: 'features' },
        feature('\u25B6', 'Step-through animations', 'Press play and watch calls travel between objects. Step back and forth at your own pace.'),
        feature('{ }', 'Code that follows along', 'The C# line that runs is highlighted at every step, and the code updates as you change the scenario.'),
        feature('\u2726', 'AI you can play with', 'Turn a 3D space of word vectors, run a RAG pipeline or try to trick an agent. Everything is simulated: no API key needed.'),
        feature('\u2697', 'Real projects', 'Five Labs with .NET solutions and failing tests: you fix the code until the spec turns green.'),
        feature('\u2713', 'Quizzes and progress', h('span', null, 'Score 80% or more on a quiz to mark a page complete, then take the mixed test of the section. Progress is saved on this device; you can ', h('a', { href: '#/help/transfer' }, 'move it to another one'), '.')),
        feature('\u21E9', 'Install and go offline', 'Press Install app in the top bar and study anywhere, without a connection.')));
  }
  const feature = (icon, title, text) => h('div', { class: 'feature' }, h('div', { class: 'feature-icon', 'aria-hidden': 'true' }, icon), h('h3', null, title), h('p', null, text));

  const badgeClass = p => 'badge-cat cat-' + p.category.toLowerCase().replace(/[^a-z]+/g, '-');
  function patternCard(p) {
    const done = isDone(p.id);
    return h('a', { class: 'card pat-card', href: `#/${p.section}/${p.id}` },
      h('span', { class: badgeClass(p) }, p.category),
      h('h3', null, p.name, done ? h('span', { class: 'tick' }, ' \u2713') : null),
      h('p', null, p.tagline));
  }

  function viewSection(sec) {
    const st = sectionStats(sec);
    main.append(h('header', { class: 'page-head c-' + sec.color },
      h('p', { class: 'eyebrow' }, sec.subtitle),
      h('h1', null, sec.title),
      h('p', { class: 'lead' }, sec.blurb),
      st.available ? null : h('p', { class: 'note' }, 'This section is planned. The list below shows what is coming.')));
    const blocks = (DPS.theory && DPS.theory[sec.id]) || [];
    if (blocks.length) {
      const slug = t => 'th-' + t.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const jump = id => e => { e.preventDefault(); const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: 'smooth' }); };
      main.append(h('nav', { class: 'toc', 'aria-label': 'On this page' }, h('span', { class: 'muted small-label' }, 'On this page:'),
        ...blocks.map(b => h('a', { class: 'chip', href: '#', onclick: jump(slug(b.title)) }, b.title)),
        h('a', { class: 'chip on', href: '#', onclick: jump('patterns-list') }, listTitle(sec) + ' \u2193')));
      main.append(h('div', { class: 'theory' }, ...blocks.map(b => theoryBlock(b, slug(b.title), sec))));
    }
    main.append(h('h2', { class: 'example-title', id: 'patterns-list' }, h('span', { class: 'eyebrow' }, sec.title), h('br'), listTitle(sec)));
    const ch = challengeFor(sec.id);
    if (ch) main.append(h('a', { class: 'card callout-card', href: `#/${sec.id}/challenge` }, h('strong', null, ch.title), h('span', null, ' ' + ch.lead + ' \u2192')));
    if (hasTest(sec)) main.append(h('a', { class: 'card callout-card', href: `#/${sec.id}/test` }, h('strong', null, 'Mixed test'), h('span', null, ` ${TEST_SIZE} random questions from the quizzes of this section.` + (progress.tests[sec.id] ? ` Your best: ${Math.round(progress.tests[sec.id].best * 100)}%.` : '') + ' \u2192')));
    for (const g of sec.groups) {
      main.append(h('h2', { class: 'group-title' }, g.name));
      main.append(h('div', { class: 'cards grid' }, ...g.patterns.map(([id, name, intent]) => {
        if (available(id)) return patternCard(DPS.patterns[id]);
        return h('div', { class: 'card pat-card soon', 'aria-disabled': 'true' }, h('span', { class: 'pill soon-pill' }, 'Coming soon'), h('h3', null, name), h('p', null, intent));
      })));
    }
  }

  const listTitle = sec => (sec.id === 'solid' ? 'The principles' : sec.id === 'uml' ? 'The diagrams' : (sec.id === 'ai' || sec.id === 'quantum') ? 'The lessons' : sec.id === 'labs' ? 'The projects' : 'The patterns');

  function theoryBlock(b, id, sec) {
    const body = h('div');
    if (b.html) body.innerHTML = b.html;
    if (b.timeline) body.append(h('ol', { class: 'timeline' }, ...b.timeline.map(([y, t]) => h('li', null, h('span', { class: 'tl-year' }, y), h('span', { class: 'tl-text', html: t })))));
    if (b.scope) body.append(scopeBox(b.scope));
    if (b.reading) body.append(readingList(b.reading));
    if (b.classification) body.append(classificationTable(sec));
    if (b.matrix) body.append(solidMatrix());
    if (b.usage) body.append(usageTable(b.usage));
    if (b.after) body.append(h('div', { html: b.after }));
    if (b.figure && DPS.figureEl) body.append(DPS.figureEl(b.figure()));
    return h('section', { class: 'panel prose theory-block', id }, h('h2', null, b.title), body);
  }

  const readingList = items => h('ul', { class: 'reading' }, ...items.map(([r, n]) => h('li', null, h('span', { html: r }), h('span', { class: 'muted' }, ' ' + n))));

  /* An honest frame for a section that is only a part of a large field. */
  function scopeBox({ intro, learn, later, read }) {
    const part = (cls, title, ...content) => h('div', { class: 'scope-part ' + cls }, h('h3', null, title), ...content);
    const list = items => h('ul', null, ...items.map(t => h('li', null, t)));
    return h('div', null, h('p', null, intro),
      h('div', { class: 'scope-grid' },
        part('scope-learn', 'What you will learn', list(learn)),
        part('scope-later', 'What we leave out', list(later), h('p', { class: 'muted small' }, 'You don\u2019t need any of it to follow the lessons.')),
        part('scope-read', 'What to read next', readingList(read))));
  }

  /* Share of the developers in a survey who have used each pattern, most used first. */
  function usageTable({ of, counts }) {
    return h('table', { class: 'usage-table' },
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Pattern'), h('th', { scope: 'col' }, 'Have used it'), h('th', { scope: 'col' }, 'Developers'))),
      h('tbody', null, ...counts.map(([id, n]) => {
        const p = DPS.patterns[id];
        const pct = Math.round((n / of) * 100) + '%';
        return h('tr', null,
          h('th', { scope: 'row' }, h('a', { href: `#/gof/${id}` }, p.name), h('small', null, p.category)),
          h('td', null, h('div', { class: 'usage' }, h('b', null, pct), h('span', { class: 'usage-bar', 'aria-hidden': 'true' }, h('span', { style: `width:${pct}` })))),
          h('td', null, `${n} of ${of}`));
      })));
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
      h('p', { class: 'muted small' }, 'Select a pattern to open it. Adapter appears twice: the book describes a class version (multiple inheritance) and an object version (composition).'));
  }

  function tabsFor(p) {
    if (!p) return [['learn', 'Learn']];
    if (p.kind === 'sprint') return DPS.labs.tabs;
    if (p.kind === 'labproject') return [['learn', 'Overview']];
    const t = [['learn', 'Learn']];
    if (p.build) t.push(['build', 'Step by step']);
    if (p.without) t.push(['without', p.kind === 'principle' ? 'Violation vs fix' : 'Without the pattern']);
    if (p.uml) t.push(['lab', 'Interactive lab']);
    if (DPS.pageFiles[p.id].practice) t.push(['practice', 'Practice']);
    if (p.quiz) t.push(['quiz', 'Quiz']);
    return t;
  }

  const challengeFor = sectionId => DPS.challenges[sectionId] || null;

  function solidMatrix() {
    const cols = ['srp', 'ocp', 'lsp', 'isp', 'dip'];
    const SYM = { strong: '\u25CF', partial: '\u25D0', tension: '\u26A0', '': '' };
    const LABEL = { strong: 'direct application', partial: 'partly related', tension: 'tension: can work against it', '': 'not really related' };
    return h('div', null,
      h('div', { class: 'table-scroll' }, h('table', { class: 'solid-matrix' },
        h('thead', null, h('tr', null, h('th', null, 'Pattern'), ...cols.map(c => h('th', null, h('a', { href: `#/solid/${c}` }, c.toUpperCase()))))),
        h('tbody', null, ...DPS.solidMatrix.map(([id, row]) => {
          const c = DPS.findCatalogEntry(id);
          return h('tr', null,
            h('th', null, available(id) ? h('a', { href: `#/gof/${id}/without` }, c.name) : h('span', { class: 'muted' }, c.name + ' (soon)')),
            ...cols.map(k => { const [lvl, txt] = row[k]; return h('td', { class: 'm-' + (lvl || 'none'), title: txt ? `${LABEL[lvl]}: ${txt}` : LABEL[''] }, h('span', { class: 'm-sym' }, SYM[lvl]), txt ? h('span', { class: 'm-txt' }, txt) : null); }));
        })))),
      h('p', { class: 'legend-line muted small' }, '\u25CF direct application \u00A0 \u25D0 partly related \u00A0 \u26A0 tension (the pattern can work against the principle). Click a pattern to see its "Without the pattern" comparison.'));
  }

  /* ---------- help & glossary ---------- */
  function jumpTo(anchor) {
    if (!anchor) { window.scrollTo(0, 0); return; }
    const el = document.getElementById('h-' + anchor) || document.getElementById('g-' + anchor);
    if (!el) return;
    if (el.tagName === 'DETAILS') el.open = true;
    requestAnimationFrame(() => {
      const top = el.getBoundingClientRect().top + window.scrollY - 76;
      const far = Math.abs(top - window.scrollY) > 1500;
      window.scrollTo({ top: Math.max(0, top), behavior: far || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    });
  }

  function helpAnchorFor(r) {
    if (r.view === 'pattern' && r.tab === 'practice') return 'practice';
    if (r.view === 'pattern' && r.section === 'uml') return 'uml';
    if (r.view === 'test') return 'quiz';
    if (r.section === 'labs') return 'labs';
    if (r.section === 'ai') return 'ai';
    if (r.section === 'quantum') return 'quantum';
    if (r.view === 'pattern') return r.tab === 'lab' ? 'lab' : r.tab === 'without' ? 'without' : r.tab === 'quiz' ? 'quiz' : 'learn';
    if (r.view === 'section' || r.view === 'challenge') return 'organize';
    if (r.view === 'glossary') return 'glossary';
    if (r.view === 'index') return 'search';
    return 'start';
  }
  $('#helpBtn').addEventListener('click', () => {
    if (lastRoute.view === 'help') { window.scrollTo(0, 0); return; }
    location.hash = '#/help/' + helpAnchorFor(lastRoute);
  });

  function viewHelp() {
    main.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Home'), ' / ', h('span', null, 'Help')),
      h('header', { class: 'pattern-head' }, h('h1', null, 'Help'),
        h('p', { class: 'lead' }, 'How to get the most out of the app and what every part of a page does. Who made it and why is on the ', h('a', { href: '#/about' }, 'About'), ' page.')),
      h('nav', { class: 'panel help-toc', 'aria-label': 'Help contents' },
        h('ol', null, ...DPS.help.map(s => h('li', null, h('a', { href: '#/help/' + s.id }, h('span', { class: 'toc-ico', 'aria-hidden': 'true' }, s.icon), s.title))))),
      ...DPS.help.map(s => {
        const sec = h('section', { class: 'panel prose help-sec', id: 'h-' + s.id },
          h('h2', null, h('span', { class: 'toc-ico', 'aria-hidden': 'true' }, s.icon), s.title), h('div', { html: s.html }),
          h('p', { class: 'back-top' }, h('a', { href: '#/help' }, 'Back to contents \u2191')));
        const lg = sec.querySelector('[data-legend]');
        if (lg && DPS.umlLegend) { const d = DPS.umlLegend(); d.open = true; lg.replaceWith(d); }
        const rs = sec.querySelector('[data-reset]');
        if (rs) {
          let armed = false;
          const b = h('button', { class: 'btn', onclick: () => {
            if (!armed) { armed = true; b.textContent = 'Click again to erase all progress'; b.classList.add('btn-danger'); setTimeout(() => { armed = false; b.textContent = 'Reset my progress'; b.classList.remove('btn-danger'); }, 4000); return; }
            progress.visited = {}; progress.quiz = {}; progress.tests = {}; progress.rounds = {}; progress.practice = {}; delete progress.last; delete progress.challenge; delete progress.solidChallenge;
            save(); DPS.transfer.clearLabs(); renderSidebar(lastRoute);
            b.textContent = 'Progress erased'; b.disabled = true; DPS.toast('Your progress has been reset.');
          } }, 'Reset my progress');
          rs.replaceWith(h('div', { class: 'btn-row' }, b));
        }
        const tr = sec.querySelector('[data-transfer]');
        if (tr) tr.replaceWith(transferTools());
        return sec;
      }));
  }

  /* Export and Import buttons (#/help/transfer). The merge rules are in js/progress.js. */
  function transferTools() {
    const status = h('p', { class: 'transfer-status', role: 'status' });
    const say = (msg, kind) => { status.textContent = msg; status.className = 'transfer-status note ' + kind; };
    const file = () => new File([DPS.transfer.pack(progress)], `design-patterns-progress-${new Date().toLocaleDateString('sv')}.json`, { type: 'application/json' }); // sv: YYYY-MM-DD, local time
    function download() {
      const f = file(), url = URL.createObjectURL(f);
      const a = h('a', { href: url, download: f.name });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      say(`Saved as ${f.name}. Send it to your other device and import it there.`, 'ok');
    }
    // No accept filter: phones gray out .json attachments whose type they don't recognize. The content is checked instead.
    const input = h('input', { type: 'file', hidden: true, 'aria-label': 'Progress file', onchange: async () => {
      const f = input.files[0];
      input.value = ''; // so the same file can be chosen again
      if (!f) return;
      try {
        const g = DPS.transfer.merge(progress, DPS.transfer.read(await f.text()));
        save(); renderSidebar(lastRoute);
        const n = (k, one, many) => (k ? `${k} ${k === 1 ? one : many}` : null);
        const parts = [n(g.completed, 'more page completed', 'more pages completed'), n(g.better, 'better score', 'better scores')].filter(Boolean);
        say(parts.length ? `Imported: ${parts.join(' and ')}.` : g.other ? 'Imported: the pages you opened and the lab boxes you ticked were added.' : 'Nothing to add: this device already has everything in the file.', 'ok');
      } catch (e) { say(e.message, 'bad'); }
    } });
    const canShare = (() => { try { return !!navigator.canShare && navigator.canShare({ files: [file()] }); } catch { return false; } })();
    return h('div', null,
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn btn-primary', onclick: download }, 'Export progress'),
        canShare ? h('button', { type: 'button', class: 'btn', onclick: () => navigator.share({ files: [file()] }).catch(() => {}) }, 'Share the file') : null,
        h('button', { type: 'button', class: 'btn', onclick: () => input.click() }, 'Import progress'), input),
      status);
  }

  function viewAbout() {
    const I = DPS.appInfo;
    const totals = DPS.sections.map(sec => [sec, sectionStats(sec).available]);
    const initials = I.author.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    const body = h('section', { class: 'panel prose about-body', html: DPS.about });
    const st = body.querySelector('[data-stats]');
    if (st) {
      const n = Object.keys(DPS.patterns).length; // the same count as the index
      st.append(...totals.map(([sec, c]) => h('li', null, h('a', { href: '#/' + sec.id }, h('b', null, String(c)), ` ${UNITS[sec.id]} in ${sec.title}`))),
        h('li', null, h('b', null, String(n)), ' pages in total'),
        h('li', null, h('a', { href: '#/glossary' }, h('b', null, String(DPS.glossary.length)), ' glossary terms')));
    }
    body.querySelectorAll('[data-repo]').forEach(a => { a.href = I.repo; });
    const v = body.querySelector('[data-version]');
    if (v) v.textContent = `Version ${I.version} \u00B7 ${I.updated}`;
    const books = DPS.authorBooks || [];
    main.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Home'), ' / ', h('span', null, 'About')),
      h('header', { class: 'pattern-head' }, h('h1', null, 'About Design Patterns School'),
        h('p', { class: 'lead' }, 'A free course in software patterns, from UML and SOLID to microservices, AI and quantum computing, with modern C# and diagrams you can run step by step.')),
      h('section', { class: 'panel creator' },
        h('span', { class: 'creator-mark', 'aria-hidden': 'true' }, initials),
        h('div', null, h('p', { class: 'eyebrow' }, 'Created by'), h('p', { class: 'creator-name' }, I.author),
          h('p', { class: 'creator-note muted' }, 'Author and creator of Design Patterns School: the lessons, the C# examples, the diagrams and the app.'))),
      books.length ? h('section', { class: 'panel prose', id: 'books' },
        h('h2', null, 'Books by the author'),
        h('p', null, `${I.author} also writes books for engineers, on subjects from software systems to nuclear power. They are published on Leanpub, where you can read a free sample of each.`),
        h('ul', { class: 'books' }, ...books.map(b => h('li', null, h('a', { href: 'https://leanpub.com/' + b.slug, target: '_blank', rel: 'noopener' },
          h('span', { class: 'book-title' }, b.title), b.sub ? h('span', { class: 'book-sub' }, b.sub) : null)))),
        h('p', null, h('a', { class: 'btn', href: I.authorPage, target: '_blank', rel: 'noopener' }, `All ${books.length} books on Leanpub`))) : null,
      body,
      h('footer', { class: 'about-foot muted small' }, `Design Patterns School \u00B7 Created by ${I.author} \u00B7 \u00A9 2026`));
  }

  const glossName = id => { const t = DPS.glossary.find(x => x.id === id); return t ? t.term : id; };
  function glossHtml(def) {
    return def
      .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, id, text) => `<a class="gloss-link" href="#/glossary/${id}">${text || glossName(id)}</a>`)
      .replace(/\{\{([^}|]+)(?:\|([^}]+))?\}\}/g, (_, id, text) => { const c = DPS.findCatalogEntry(id); return c ? `<a class="pat-link" href="#/${c.section.id}/${id}">${text || c.name}</a>` : (text || id); });
  }

  function viewGlossary() {
    const G = DPS.glossary.slice().sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
    const letterOf = t => t.term[0].toUpperCase();
    const letters = [...new Set(G.map(letterOf))];
    let cat = 'all';
    const input = h('input', { type: 'search', class: 'gloss-search', placeholder: 'Search terms and definitions\u2026', 'aria-label': 'Search the glossary' });
    const count = h('span', { class: 'muted small', 'aria-live': 'polite' });
    const catBtns = [['all', 'All topics']].concat(DPS.glossaryCategories).map(([id, label]) =>
      h('button', { class: 'chip' + (id === 'all' ? ' on' : ''), 'data-cat': id, 'aria-pressed': id === 'all', onclick: () => { cat = id; catBtns.forEach(b => { const on = b.dataset.cat === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); filter(); } }, label));
    const catName = id => (DPS.glossaryCategories.find(c => c[0] === id) || [0, ''])[1];
    const entries = G.map(t => h('article', { class: 'gloss-entry', id: 'g-' + t.id, 'data-cat': t.cat, 'data-text': (t.term + ' ' + t.def.replace(/<[^>]+>|\[\[|\]\]|\{\{|\}\}/g, ' ')).toLowerCase() },
      h('div', { class: 'gloss-head' }, h('h3', null, h('a', { href: '#/glossary/' + t.id, class: 'gloss-anchor' }, t.term)), h('span', { class: 'gloss-cat' }, catName(t.cat))),
      h('p', { html: glossHtml(t.def) }),
      t.see.length ? h('div', { class: 'chips gloss-see' }, h('span', { class: 'muted small-label' }, 'See also:'), ...t.see.map(id => h('a', { class: 'chip', href: '#/glossary/' + id }, glossName(id)))) : null,
      t.patterns.length ? h('div', { class: 'chips gloss-pats' }, h('span', { class: 'muted small-label' }, 'Where it matters:'), ...t.patterns.map(id => { const c = DPS.findCatalogEntry(id); return c && available(id) ? h('a', { class: 'chip on', href: `#/${c.section.id}/${id}` }, c.name) : null; })) : null));
    const groups = letters.map(L => h('section', { class: 'gloss-letter', 'data-letter': L }, h('h2', { class: 'gloss-L', id: 'gl-' + L }, L), ...entries.filter(e => letterOf(G[entries.indexOf(e)]) === L)));
    const az = h('nav', { class: 'gloss-az', 'aria-label': 'Jump to letter' }, ...letters.map(L => h('a', { href: '#gl-' + L, onclick: e => { e.preventDefault(); window.scrollTo({ top: document.getElementById('gl-' + L).getBoundingClientRect().top + window.scrollY - 76 }); } }, L)));
    const empty = h('p', { class: 'panel muted', hidden: true }, 'No terms match your search.');
    function filter() {
      const q = input.value.trim().toLowerCase();
      let n = 0;
      entries.forEach(e => { const show = (cat === 'all' || e.dataset.cat === cat) && (!q || e.dataset.text.includes(q)); e.hidden = !show; if (show) n++; });
      groups.forEach(g => { g.hidden = ![...g.querySelectorAll('.gloss-entry')].some(e => !e.hidden); });
      [...az.children].forEach(a => a.classList.toggle('off', document.getElementById('gl-' + a.textContent).parentElement.hidden));
      count.textContent = `${n} of ${G.length} terms`;
      empty.hidden = n > 0;
    }
    input.addEventListener('input', filter);
    main.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Home'), ' / ', h('span', null, 'Glossary')),
      h('header', { class: 'pattern-head' }, h('h1', null, 'Glossary'),
        h('p', { class: 'lead' }, 'The vocabulary of the whole school: design patterns, architecture, distributed systems, AI and quantum computing. Every term links to related terms and to the pages where it matters.')),
      h('div', { class: 'panel gloss-tools' }, h('div', { class: 'gloss-search-row' }, input, count), h('div', { class: 'chips gloss-cats' }, ...catBtns), az),
      empty, ...groups);
    filter();
  }

  /* After the last page of a section: its challenge, and the next step of the learning path. */
  const NEXT_STEP = { uml: ['solid'], solid: ['gof'], gof: ['architectural'], architectural: ['microservices'], microservices: ['labs', 'lab-cafe'], ai: ['labs', 'lab-assistant'], quantum: ['labs', 'lab-qsim'] };
  function sectionEnd(secId, optional) {
    const more = !optional && DPS.sections.find(x => x.id === secId).groups.find(g => g.optional);
    const ch = challengeFor(secId), [sec, page] = NEXT_STEP[secId] || [];
    const name = page ? DPS.patterns[page].name : sec && DPS.sections.find(x => x.id === sec).title;
    return h('span', { class: 'pager-end' },
      more ? h('a', { class: 'btn', href: `#/${secId}/${more.patterns[0][0]}` }, 'Optional: under the hood') : null,
      ch ? h('a', { class: 'btn', href: `#/${secId}/challenge` }, ch.title) : null,
      hasTest(DPS.sections.find(x => x.id === secId)) ? h('a', { class: 'btn', href: `#/${secId}/test` }, 'Mixed test') : null,
      sec ? h('a', { class: 'btn btn-primary', href: `#/${sec}${page ? '/' + page : ''}` }, `Next: ${name} \u2192`) : h('a', { class: 'btn', href: '#/' }, 'Back to Home'));
  }

  function viewPattern(p, tab) {
    progress.visited[p.id] = true; progress.last = p.id; save();
    const cat = DPS.findCatalogEntry(p.id);
    const list = cat.section.groups.filter(g => !g.optional === !cat.group.optional).flatMap(g => g.patterns).map(x => DPS.patterns[x[0]]).filter(Boolean); // the order of the menu
    const i = list.indexOf(p);
    const tabList = tabsFor(p);
    const tabs = h('div', { class: 'tabs', role: 'tablist' },
      ...tabList.map(([id, label]) =>
        h('a', { class: 'tab', role: 'tab', 'data-tab': id, href: `#/${p.section}/${p.id}/${id}` }, label)));
    main.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Home'), ' / ', h('a', { href: `#/${p.section}` }, cat.section.title), ' / ', h('span', null, p.name)),
      h('header', { class: 'pattern-head' },
        h('span', { class: badgeClass(p) }, p.category),
        h('h1', null, p.name),
        h('p', { class: 'lead' }, p.tagline),
        cat.intent.replace(/\.$/, '') === p.tagline.replace(/\.$/, '') ? null : h('p', { class: 'intent' }, h('b', null, p.kind === 'principle' ? 'Statement: ' : p.kind === 'diagram' ? 'Shows: ' : p.kind === 'combo' ? 'Combines: ' : p.kind === 'sprint' ? 'Goal: ' : p.kind === 'labproject' ? 'You will: ' : p.kind === 'lesson' ? 'You will learn: ' : 'Intent: '), cat.intent)),
      tabs,
      ...tabList.map(([id]) => h('div', { class: 'tab-panel', 'data-panel': id })),
      h('nav', { class: 'pager' },
        i > 0 ? h('a', { class: 'btn', href: `#/${p.section}/${list[i - 1].id}` }, '\u2190 ' + list[i - 1].name) : h('span'),
        i < list.length - 1 ? h('a', { class: 'btn', href: `#/${p.section}/${list[i + 1].id}` }, list[i + 1].name + ' \u2192') : sectionEnd(p.section, cat.group.optional)));
    main._pattern = p;
    showTab(tab);
  }

  const labCtx = { isDone, markDone: id => { progress.quiz[id] = { best: 1 }; save(); renderSidebar(parse()); } };

  function showTab(tab) {
    const p = main._pattern;
    document.body.classList.toggle('lab-mode', !!p && tab === 'lab');
    if (!p) return;
    main.querySelectorAll('.tab').forEach(t => { const on = t.dataset.tab === tab; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); if (on && t.parentElement.scrollWidth > t.parentElement.clientWidth) t.parentElement.scrollLeft = t.offsetLeft - 16; });
    main.querySelectorAll('.tab-panel').forEach(panel => {
      const on = panel.dataset.panel === tab;
      panel.hidden = !on;
      if (on && !panel.dataset.ready) {
        panel.dataset.ready = '1';
        if (p.kind === 'sprint') DPS.labs.renderTab(panel, p, tab, labCtx);
        else if (tab === 'learn') renderLearn(panel, p);
        if (tab === 'lab') currentLab = DPS.mountLab(panel, p);
        if (tab === 'build') currentLab = DPS.mountBuild(panel, p);
        if (tab === 'practice') DPS.mountPractice(panel, p, {
          saved: () => progress.practice[p.id] || {},
          onDone: n => { progress.practice[p.id] = { ...progress.practice[p.id], [n]: true }; save(); },
          next: { href: `#/${p.section}/${p.id}/quiz`, label: 'Next: the quiz \u2192' }
        });
        if (tab === 'quiz') renderQuiz(panel, p);
        if (tab === 'without') DPS.mountCompare(panel, p.without, p.kind === 'principle'
          ? { badBadge: `Violates ${p.short}`, goodBadge: `Follows ${p.short}`, solidTitle: 'Related principles' }
          : { badBadge: 'Without the pattern', goodBadge: `With ${p.name}` });
      }
    });
  }

  function renderLearn(root, p) {
    if (p.kind === 'labproject') return DPS.labs.renderProject(root, p, labCtx);
    if (p.kind === 'lesson') return (p.depth ? DPS.depth.render : DPS.ai.renderLesson)(root, p, { keyTermsPanel, available });
    const L = p.learn;
    const relatedLinks = (L.related || []).map(id => {
      const c = DPS.findCatalogEntry(id);
      if (!c) return null;
      return available(id) ? h('a', { class: 'chip on', href: `#/${c.section.id}/${id}` }, c.name) : h('span', { class: 'chip', title: 'Coming soon' }, c.name);
    });
    const I = L.intro;
    if (p.kind === 'diagram') return renderDiagramLearn(root, p, relatedLinks);
    if (p.kind === 'combo') return renderComboLearn(root, p, relatedLinks);
    root.append(
      h('div', { class: 'learn' },
        I ? h('section', { class: 'panel prose intro' },
          h('h2', null, p.kind === 'principle' ? 'What it means' : 'Introduction'),
          h('div', { html: I.text }),
          h('div', { class: 'key-idea' }, h('b', null, 'Key idea: '), I.idea),
          h('h3', null, p.kind === 'principle' ? 'How to apply it' : 'How it works'),
          h('ol', { class: 'how' }, ...I.how.map(x => h('li', null, x))),
          h('div', { class: 'chips principles' }, h('span', { class: 'muted small-label' }, 'Builds on:'), ...I.principles.map(x => h('span', { class: 'chip' }, x)))) : null,
        p.section === 'microservices' ? monolithPanel(p.id) : null,
        DPS.renderFigures ? DPS.renderFigures(p.id) : null,
        p.principle ? principlePanel(p) : null,
        p.kind === 'principle' ? principleLearn(p) : null,
        p.kind === 'principle' ? null : h('h2', { class: 'example-title' }, h('span', { class: 'eyebrow' }, 'Real-world example'), h('br'), L.exampleTitle || 'In practice'),
        L.problem ? h('section', { class: 'panel prose' }, h('h2', null, 'The problem'), h('div', { html: L.problem })) : null,
        L.solution ? h('section', { class: 'panel prose' }, h('h2', null, 'The solution'), h('div', { html: L.solution }),
          h('div', { class: 'analogy' }, h('b', null, 'Real-world analogy: '), L.analogy),
          h('div', { class: 'btn-row' },
            h('a', { class: 'btn btn-primary', href: `#/${p.section}/${p.id}/lab` }, 'See it run in the interactive lab \u2192'),
            p.without ? h('a', { class: 'btn', href: `#/${p.section}/${p.id}/without` }, 'Compare with the code without it') : null)) : null,
        L.participants ? h('section', { class: 'panel' }, h('h2', null, 'Participants'),
          h('dl', { class: 'participants' }, ...L.participants.flatMap(([n, d]) => [h('dt', null, n), h('dd', null, d)]))) : null,
        L.whenUse ? h('div', { class: 'two-col' },
          h('section', { class: 'panel use' }, h('h2', null, 'Use it when'), h('ul', { class: 'checks' }, ...L.whenUse.map(x => h('li', { html: x })))),
          h('section', { class: 'panel avoid' }, h('h2', null, 'Don\u2019t use it when'), h('ul', { class: 'crosses' }, ...L.whenNot.map(x => h('li', { html: x }))))) : null,
        h('section', { class: 'panel prose' }, h('h2', null, 'In .NET and C#'), h('ul', null, ...L.dotnet.map(x => h('li', { html: x })))),
        L.pros ? h('div', { class: 'two-col' },
          h('section', { class: 'panel' }, h('h2', null, 'Pros'), h('ul', { class: 'checks' }, ...L.pros.map(x => h('li', null, x)))),
          h('section', { class: 'panel' }, h('h2', null, 'Cons'), h('ul', { class: 'crosses' }, ...L.cons.map(x => h('li', null, x))))) : null,
        p.kind !== 'principle' && p.without && p.without.solid ? DPS.solidPanel(p.without.solid, 'How it relates to SOLID') : null,
        L.relatedPatterns ? h('section', { class: 'panel' }, h('h2', null, 'Patterns that apply this principle'),
          h('dl', { class: 'smells' }, ...L.relatedPatterns.flatMap(([id, t]) => { const c = DPS.findCatalogEntry(id); return [h('dt', null, available(id) ? h('a', { href: `#/${c.section.id}/${id}` }, c.name) : h('span', null, c.name, h('span', { class: 'muted' }, ' (coming soon)'))), h('dd', { html: t })]; }))) : null,
        keyTermsPanel(p.id),
        relatedLinks.length ? h('section', { class: 'panel' }, h('h2', null, 'Related patterns'), h('div', { class: 'chips' }, ...relatedLinks)) : null));
  }

  /* Why one program does not need this pattern, or when it does (js/in-monolith.js). */
  function monolithPanel(id) {
    const m = DPS.inMonolith[id];
    return h('section', { class: 'panel prose in-mono' },
      h('div', { class: 'in-mono-head' }, h('h2', null, 'In a monolith'), h('span', { class: 'need need-' + m.need }, DPS.monolithLabels[m.need])),
      h('div', { html: m.why }),
      h('pre', { class: 'code', html: m.code.split('\n').map(DPS.highlightLine).join('\n') }),
      h('p', null, h('b', null, (m.butTitle || 'When a monolith needs it too') + '. '), h('span', { html: m.but })),
      h('p', { class: 'muted small' }, 'The shop is the one from ', h('a', { href: '#/microservices/monolith-to-services' }, 'From monolith to services'), '. To see what goes wrong between services when this is missing, open ', h('a', { href: `#/microservices/${id}/without` }, 'Without the pattern'), '.'));
  }

  /* Learn tab for a UML diagram page. */
  function renderDiagramLearn(root, p, relatedLinks) {
    const L = p.learn, I = L.intro;
    const ex = DPS.figures[p.id + ':example'];
    root.append(h('div', { class: 'learn' },
      h('section', { class: 'panel prose intro' },
        h('h2', null, 'Introduction'),
        h('div', { html: I.text }),
        h('div', { class: 'key-idea' }, h('b', null, 'Key idea: '), I.idea),
        h('h3', null, 'How to read it'),
        h('ol', { class: 'how' }, ...I.how.map(x => h('li', { html: x }))),
        h('div', { class: 'chips principles' }, h('span', { class: 'muted small-label' }, 'Used for:'), ...I.principles.map(x => h('span', { class: 'chip' }, x)))),
      DPS.renderFigures(p.id, { title: 'The notation, piece by piece', sub: 'Click or tap any part of the diagram, or a button below it, to read what it means.' }),
      L.notation ? h('section', { class: 'panel prose' }, h('h2', null, 'Notation at a glance'),
        h('div', { class: 'table-scroll' }, h('table', { class: 'notation' },
          h('thead', null, h('tr', null, h('th', null, 'Element'), h('th', null, 'Looks like'), h('th', null, 'Means'))),
          h('tbody', null, ...L.notation.map(([n, look, mean]) => h('tr', null, h('td', null, h('b', null, n)), h('td', { html: look }), h('td', { html: mean }))))))) : null,
      ex ? h('h2', { class: 'example-title' }, h('span', { class: 'eyebrow' }, 'Real-world example'), h('br'), L.exampleTitle || 'In practice') : null,
      ex ? DPS.renderFigures(p.id, { list: ex, title: false, sub: L.exampleSub || 'Click any part to see what it says about the system.' }) : null,
      p.build ? h('div', { class: 'btn-row' }, h('a', { class: 'btn btn-primary', href: `#/${p.section}/${p.id}/build` }, 'Build this diagram step by step \u2192')) : null,
      L.mapping ? h('section', { class: 'panel prose' }, h('h2', null, L.mappingTitle || 'From C# to the diagram'),
        L.mappingIntro ? h('p', { html: L.mappingIntro }) : null,
        h('div', { class: 'table-scroll' }, h('table', { class: 'notation mapping' },
          h('thead', null, h('tr', null, h('th', null, 'In the diagram'), h('th', null, 'In C#'))),
          h('tbody', null, ...L.mapping.map(([u, c]) => h('tr', null, h('td', { html: u }), h('td', null, h('pre', { class: 'code mini-code', html: c.split('\n').map(DPS.highlightLine).join('\n') })))))))) : null,
      L.mistakes ? h('section', { class: 'panel prose avoid' }, h('h2', null, 'Common mistakes'), h('ul', { class: 'crosses' }, ...L.mistakes.map(x => h('li', { html: x })))) : null,
      L.whenUse ? h('div', { class: 'two-col' },
        h('section', { class: 'panel use' }, h('h2', null, 'Draw it when'), h('ul', { class: 'checks' }, ...L.whenUse.map(x => h('li', { html: x })))),
        h('section', { class: 'panel avoid' }, h('h2', null, 'Skip it when'), h('ul', { class: 'crosses' }, ...L.whenNot.map(x => h('li', { html: x }))))) : null,
      L.dotnet ? h('section', { class: 'panel prose' }, h('h2', null, 'Tools and .NET'), h('ul', null, ...L.dotnet.map(x => h('li', { html: x })))) : null,
      L.history ? h('section', { class: 'panel prose' }, h('h2', null, 'Origins'), h('div', { html: L.history })) : null,
      L.seenIn ? h('section', { class: 'panel' }, h('h2', null, 'Where you meet it in this app'),
        h('dl', { class: 'smells' }, ...L.seenIn.flatMap(([id, t]) => { const c = DPS.findCatalogEntry(id); return c ? [h('dt', null, available(id) ? h('a', { href: `#/${c.section.id}/${id}` }, c.name) : c.name), h('dd', { html: t })] : []; }))) : null,
      keyTermsPanel(p.id),
      relatedLinks.length ? h('section', { class: 'panel' }, h('h2', null, 'Related diagrams'), h('div', { class: 'chips' }, ...relatedLinks)) : null));
  }

  /* "Patterns in combination": several patterns working together in one design. */
  function renderComboLearn(root, p, relatedLinks) {
    const L = p.learn, I = L.intro;
    const pname = id => { const c = DPS.findCatalogEntry(id); return c ? c.name : id; };
    const badge = (id, c, role) => h('a', { class: 'pbadge pc-' + c, href: '#/gof/' + id }, pname(id) + (role ? ': ' + role : ''));
    const colorOf = id => (p.combo.find(x => x.id === id) || { c: 'blue' }).c;
    root.append(h('div', { class: 'learn' },
      h('section', { class: 'panel prose intro' },
        h('h2', null, 'Introduction'),
        h('div', { html: I.text }),
        h('div', { class: 'key-idea' }, h('b', null, 'Key idea: '), I.idea),
        h('h3', null, 'Why one pattern is not enough'),
        h('ol', { class: 'how' }, ...I.why.map(x => h('li', { html: x })))),
      h('section', { class: 'panel' }, h('h2', null, 'The patterns in this combination'),
        h('p', { class: 'muted small' }, 'Each pattern keeps its color in the diagram below. Click a name to revisit the pattern on its own.'),
        h('div', { class: 'combo-cards' }, ...p.combo.map(x => h('div', { class: 'combo-card pc-' + x.c },
          h('h3', null, h('a', { href: '#/gof/' + x.id }, pname(x.id))), h('p', { html: x.job }))))),
      DPS.renderFigures(p.id, { title: 'Who plays which role', sub: 'A class is colored by the pattern it mainly belongs to; the tags above its name list every role it plays. Classes with two tags are where the patterns meet. Click any part to read what it does.' }),
      h('section', { class: 'panel prose' }, h('h2', null, 'Role map'),
        h('div', { class: 'table-scroll' }, h('table', { class: 'notation roles' },
          h('thead', null, h('tr', null, h('th', null, 'Class'), h('th', null, 'Roles'), h('th', null, 'What it does here'))),
          h('tbody', null, ...L.roles.map(([n, rs, t]) => h('tr', null, h('td', null, n), h('td', null, ...rs.map(([id, role]) => badge(id, colorOf(id), role))), h('td', { html: t }))))))),
      p.build ? h('div', { class: 'btn-row' }, h('a', { class: 'btn btn-primary', href: `#/${p.section}/${p.id}/build` }, 'Assemble it step by step, with the C# \u2192')) : null,
      h('section', { class: 'panel prose' }, h('h2', null, 'How the patterns interlock'), h('div', { html: L.interplay })),
      L.flow ? h('section', { class: 'panel prose' }, h('h2', null, L.flowTitle || 'One request, from start to end'), h('ol', { class: 'how' }, ...L.flow.map(x => h('li', { html: x })))) : null,
      h('div', { class: 'two-col' },
        h('section', { class: 'panel use' }, h('h2', null, 'Use the combination when'), h('ul', { class: 'checks' }, ...L.whenUse.map(x => h('li', { html: x })))),
        h('section', { class: 'panel avoid' }, h('h2', null, 'It is overkill when'), h('ul', { class: 'crosses' }, ...L.whenNot.map(x => h('li', { html: x }))))),
      h('section', { class: 'panel prose avoid' }, h('h2', null, 'Traps'), h('ul', { class: 'crosses' }, ...L.mistakes.map(x => h('li', { html: x })))),
      h('section', { class: 'panel prose' }, h('h2', null, 'In .NET'), h('ul', null, ...L.dotnet.map(x => h('li', { html: x })))),
      L.senior ? h('section', { class: 'panel prose' }, h('h2', null, 'How a senior developer thinks about it'), h('div', { html: L.senior })) : null,
      keyTermsPanel(p.id),
      relatedLinks.length ? h('section', { class: 'panel' }, h('h2', null, 'Related'), h('div', { class: 'chips' }, ...relatedLinks)) : null));
  }

  function keyTermsPanel(id) {
    const terms = (DPS.glossary || []).filter(t => t.patterns.includes(id));
    if (!terms.length) return null;
    return h('section', { class: 'panel' }, h('h2', null, 'Key terms'),
      h('p', { class: 'muted small' }, 'Short definitions in the glossary, linked to the other patterns where they matter.'),
      h('div', { class: 'chips' }, ...terms.map(t => h('a', { class: 'chip on gloss-chip', href: '#/glossary/' + t.id }, t.term))));
  }

  /* Extra Learn sections for SOLID principles: before/after diagrams, history, smells, misconceptions. */
  function principleLearn(p) {
    const L = p.learn;
    const diag = (u, cls) => { const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'diagram uml mini ' + cls); DPS.renderUml(svg, u, {}); return h('div', { class: 'diagram-scroll' }, svg); };
    const W = p.without;
    return h('div', { class: 'learn' },
      W && W.naive.uml ? h('section', { class: 'panel' }, h('h2', null, 'Picture it: before and after'),
        h('div', { class: 'cmp-grid cmp-stack' },
          h('div', { class: 'cmp-side bad' }, h('header', { class: 'cmp-head' }, h('span', { class: 'cmp-badge bad' }, `Violates ${p.short}`), h('h3', null, W.naive.label)), diag(W.naive.uml, 'tone-bad')),
          h('div', { class: 'cmp-side good' }, h('header', { class: 'cmp-head' }, h('span', { class: 'cmp-badge good' }, `Follows ${p.short}`), h('h3', null, W.pattern.label)), diag(W.pattern.uml, 'tone-good'))),
        h('a', { class: 'btn btn-primary', href: `#/${p.section}/${p.id}/without` }, 'Try the change requests \u2192')) : null,
      L.history ? h('section', { class: 'panel prose' }, h('h2', null, 'Origins'), h('div', { html: L.history })) : null,
      L.smells ? h('section', { class: 'panel prose' }, h('h2', null, 'How to spot a violation'), h('dl', { class: 'smells' }, ...L.smells.flatMap(([n, t]) => [h('dt', { html: n }), h('dd', { html: t })]))) : null,
      L.misconceptions ? h('section', { class: 'panel prose avoid' }, h('h2', null, 'Common misconceptions'), h('ul', { class: 'crosses' }, ...L.misconceptions.map(x => h('li', { html: x })))) : null);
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
      h('p', { class: 'muted small' }, p.section === 'gof' ? 'The canonical participants from the GoF book. ' : p.section === 'microservices' ? 'The canonical participants of this pattern and how they depend on each other. ' : 'The canonical parts of this architecture and the rules between them. ',
        'Hover or tap a row to see where each role sits in the diagram. New to the notation? Read ', h('a', { href: '#/uml/uml-class' }, 'the class diagram'), ' first.'),
      h('div', { class: 'principle-grid' },
        h('div', { class: 'diagram-scroll' }, svg),
        h('table', { class: 'role-map' }, h('thead', null, h('tr', null, h('th', null, 'Role'), h('th', null, 'In our example'))), h('tbody', null, ...rows))));
  }

  /* ---------- quiz ---------- */
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* `questions` is a list, or a function that draws a new list for every attempt.
     A question can name the page it comes from (from); hideFrom keeps the name back until it is answered.
     It can also have a hint, and for each wrong option the reason it doesn't fit (whyNot, in the order of options). */
  function quizRunner(root, questions, opts) {
    let i = 0, score = 0;
    const qs = (typeof questions === 'function' ? questions() : questions).map(q => ({ ...q, order: shuffle(q.options.map((_, k) => k)) }));
    const answers = [];
    function show() {
      root.innerHTML = '';
      if (i >= qs.length) return finish();
      const q = qs[i];
      const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
      const from = q.from ? h('p', { class: 'eyebrow q-from' }, q.hideFrom ? 'Which page is this from? You\u2019ll see after you answer' : q.from) : null;
      const hint = q.hint ? h('div', { class: 'q-hint' }, h('button', { type: 'button', class: 'btn btn-sm', onclick: () => { hint.replaceChildren(h('p', { tabindex: '-1' }, h('b', null, 'Hint: '), q.hint)); hint.firstChild.focus(); } }, 'Show a hint')) : null;
      const nextBtn = h('button', { class: 'btn btn-primary', hidden: true, onclick: () => { i++; show(); } }, i === qs.length - 1 ? 'See results' : 'Next question');
      const opts2 = h('div', { class: 'options' }, ...q.order.map(k => h('button', { class: 'option', onclick: e => pick(k, e.currentTarget) }, q.options[k])));
      function pick(k, btn) {
        if (answers[i] != null) return;
        answers[i] = k;
        const ok = k === q.answer;
        if (ok) score++;
        if (from) from.textContent = q.from;
        opts2.querySelectorAll('.option').forEach((b, idx) => {
          b.disabled = true;
          if (q.order[idx] === q.answer) b.classList.add('correct');
        });
        if (!ok) btn.classList.add('wrong');
        fb.className = 'feedback ' + (ok ? 'ok' : 'bad');
        if (hint) hint.hidden = true;
        fb.innerHTML = !ok && q.whyNot ? `<p><b>Not quite.</b> ${DPS.esc(q.whyNot[k])}</p><p><b>${DPS.esc(q.options[q.answer])}</b> fits better. ${DPS.esc(q.explain)}</p>`
          : `<b>${ok ? 'Correct.' : 'Not quite.'}</b> ${DPS.esc(q.explain)}`;
        nextBtn.hidden = false; nextBtn.focus();
      }
      root.append(h('div', { class: 'panel quiz' },
        h('div', { class: 'quiz-top' }, h('span', null, `Question ${i + 1} of ${qs.length}`), h('div', { class: 'meter thin' }, h('span', { style: `width:${(i / qs.length) * 100}%` }))),
        from,
        h('h3', { class: 'q' }, q.q), q.code ? h('pre', { class: 'code q-code', html: q.code.split('\n').map(DPS.highlightLine).join('\n') }) : null, opts2, hint, fb, h('div', { class: 'quiz-actions' }, nextBtn)));
    }
    function finish() {
      const pct = score / qs.length;
      if (opts.onDone) opts.onDone(pct);
      root.append(h('div', { class: 'panel quiz result' },
        h('div', { class: 'score ' + (pct >= 0.8 ? 'ok' : 'bad') }, `${Math.round(pct * 100)}%`),
        h('h3', null, pct >= 0.8 ? (opts.passText || 'Great job! Pattern completed.') : (opts.failText || 'Keep going: 80% marks it complete.')),
        h('p', null, `${score} of ${qs.length} correct.` + (opts.best != null ? ` Best: ${Math.round(Math.max(opts.best(), pct) * 100)}%` : '')),
        h('div', { class: 'btn-row center' },
          h('button', { class: 'btn btn-primary', onclick: () => quizRunner(root, questions, opts) }, opts.again || 'Try again'),
          opts.extra || null)));
      if (opts.after) root.append(opts.after(qs.filter((q, k) => answers[k] !== q.answer)));
    }
    show();
  }

  function renderQuiz(root, p) {
    const prev = progress.quiz[p.id];
    const intro = h('div', { class: 'panel quiz-intro' },
      h('h2', null, `${p.name} quiz`),
      h('p', null, `${p.quiz.length} questions. Score 80% or more to mark ${p.name} as complete.` + (p.depth ? ' This page is optional, so it doesn\u2019t change the progress of the section.' : '')),
      prev ? h('p', { class: 'muted' }, `Your best: ${Math.round(prev.best * 100)}%`) : null,
      h('button', { class: 'btn btn-primary', onclick: () => { intro.remove(); quizRunner(box, p.quiz, {
        best: () => (progress.quiz[p.id] ? progress.quiz[p.id].best : 0),
        passText: `Great job! ${{ lesson: 'Lesson', diagram: 'Diagram', principle: 'Principle', combo: 'Combination' }[p.kind] || 'Pattern'} completed.`,
        onDone: pct => {
          const q = progress.quiz[p.id] || { best: 0 };
          q.best = Math.max(q.best, pct); q.last = pct; q.at = Date.now();
          progress.quiz[p.id] = q; save(); renderSidebar(parse());
        },
        extra: tabsFor(p).some(t => t[0] === 'lab') ? h('a', { class: 'btn', href: `#/${p.section}/${p.id}/lab` }, 'Back to the lab') : h('a', { class: 'btn', href: `#/${p.section}/${p.id}` }, p.kind === 'lesson' ? 'Back to the lesson' : 'Back to Learn')
      }); } }, 'Start quiz'));
    const box = h('div');
    root.append(intro, box);
  }

  /* ---------- mixed test of a section ---------- */
  const TEST_SIZE = 10;
  const quizPages = sec => sec.groups.filter(g => !g.optional).flatMap(g => g.patterns.map(x => DPS.patterns[x[0]])).filter(p => p && (p.quiz || p.quizCount));
  const quizSize = sec => quizPages(sec).reduce((n, p) => n + (p.quiz ? p.quiz.length : p.quizCount), 0);
  const hasTest = sec => quizSize(sec) >= TEST_SIZE; // Labs have no quizzes
  const asked = {}; // questions of each section already drawn since the app was opened

  /* Draws from as many different pages as possible, and repeats a question only when the section has run out of new ones. */
  function drawTest(sec) {
    const seen = asked[sec.id] || (asked[sec.id] = new Set());
    const drawn = [];
    const round = fresh => {
      const piles = shuffle(quizPages(sec)).map(p => ({ p, qs: shuffle(p.quiz.filter(q => !drawn.some(d => d.src === q) && (!fresh || !seen.has(q)))) }));
      while (drawn.length < TEST_SIZE && piles.some(x => x.qs.length)) {
        for (const { p, qs } of piles) if (qs.length && drawn.length < TEST_SIZE) drawn.push({ src: qs.pop(), p });
      }
    };
    round(true);
    if (drawn.length < TEST_SIZE) { seen.clear(); round(false); }
    drawn.forEach(d => seen.add(d.src));
    // Most questions need the name of their page to make sense; for a few it would give the answer away.
    const givesAway = (p, q) => (p.kind === 'combo' && !!q.code) || (!!p.short && q.options[q.answer].includes(p.short));
    return shuffle(drawn).map(({ src, p }) => ({ ...src, page: p, from: p.name, hideFrom: givesAway(p, src) }));
  }

  function toReview(missed, allRight = 'Every answer was right. The next test draws other questions.') {
    if (!missed.length) return h('div', { class: 'panel test-review' }, h('h2', null, 'Nothing to read again'), h('p', null, allRight));
    const pages = [...new Set(missed.map(q => q.page))];
    return h('div', { class: 'panel test-review' }, h('h2', null, 'Read these pages again'),
      h('ul', null, ...pages.map(p => h('li', null, h('a', { href: `#/${p.section}/${p.id}` }, p.name),
        ...missed.filter(q => q.page === p).map(q => h('small', { class: 'muted' }, q.q))))));
  }

  function viewTest(sec) {
    const best = () => (progress.tests[sec.id] ? progress.tests[sec.id].best : 0);
    const total = quizSize(sec);
    const box = h('div');
    const intro = h('div', { class: 'panel quiz-intro' },
      h('h2', null, `${TEST_SIZE} questions from the whole section`),
      h('p', null, `Drawn at random from the ${total} questions in the quizzes of this section, so every test is different. At the end you see which pages to read again. Score 80% or more to pass; it counts as one more step in your progress.`),
      progress.tests[sec.id] ? h('p', { class: 'muted' }, `Your best: ${Math.round(best() * 100)}%`) : null,
      h('button', { class: 'btn btn-primary', onclick: () => { intro.remove(); quizRunner(box, () => drawTest(sec), {
        best,
        passText: 'Passed! You know this section.',
        failText: 'Keep going: 80% passes the test.',
        again: 'New test',
        onDone: pct => { progress.tests[sec.id] = { best: Math.max(best(), pct), last: pct, at: Date.now() }; save(); renderSidebar(parse()); },
        extra: h('a', { class: 'btn', href: `#/${sec.id}` }, 'Back to the section'),
        after: toReview
      }); } }, 'Start test'));
    main.append(h('header', { class: 'page-head c-' + sec.color },
      h('p', { class: 'eyebrow' }, sec.title),
      h('h1', null, 'Mixed test'),
      h('p', { class: 'lead' }, 'Check what stayed with you across the section, not just one page at a time.')), intro, box);
  }

  /* ---------- "Which pattern fits?" ---------- */
  /* [scenario, right pattern, three patterns that look tempting but don't fit] */
  const SCENARIOS = [
    ['Your checkout must support PayPal, card and bank transfer, and the user chooses one at payment time. The checkout flow is the same for all.', 'strategy', ['state', 'template-method', 'command']],
    ['A route planner can compute the fastest, the shortest or the most scenic route, and you want to add new algorithms without editing the planner.', 'strategy', ['visitor', 'factory-method', 'bridge']],
    ['When an order is placed, the inventory view, the email sender and the analytics tracker must all react, and plugins can register their own listeners.', 'observer', ['chain-of-responsibility', 'command', 'facade']],
    ['A WPF view model must tell the UI to refresh whenever a property changes.', 'observer', ['memento', 'proxy', 'state']],
    ['You need to add caching and metrics to an existing IProductRepository without changing its code, and stack them in any order.', 'decorator', ['adapter', 'facade', 'template-method']],
    ['A GZip compression layer should be added on top of any Stream, and encryption on top of that.', 'decorator', ['composite', 'bridge', 'adapter']],
    ['A document editor framework has an Open() workflow in a base class; each app (text, spreadsheet) should decide which Document type gets created.', 'factory-method', ['prototype', 'builder', 'strategy']],
    ['A UI toolkit must create matching buttons, menus and dialogs for Windows or for macOS, and never mix the two looks.', 'abstract-factory', ['builder', 'prototype', 'bridge']],
    ['A report has a dozen optional parts. Constructors with many nullable parameters are unreadable, and an incomplete report must never exist.', 'builder', ['abstract-factory', 'composite', 'facade']],
    ['Level designers configure a monster once, with dozens of settings, and the game then needs hundreds of independent copies with small differences.', 'prototype', ['singleton', 'builder', 'flyweight']],
    ['A legacy printer driver keeps one spooler per process. Two spooler objects would corrupt the queue, so the class itself must guarantee there is only one.', 'singleton', ['flyweight', 'facade', 'prototype']],
    ['Your code expects IPaymentGateway, but the new provider\u2019s SDK has different method names and amounts in cents. You can\u2019t change the SDK.', 'adapter', ['decorator', 'proxy', 'mediator']],
    ['Reports can be daily or weekly, and are sent by email, SMS or Teams. Both lists keep growing, and you don\u2019t want a class for every combination.', 'bridge', ['adapter', 'decorator', 'abstract-factory']],
    ['A file explorer shows the size of a file or of a whole folder, however deeply nested, and the calling code should not care which of the two it has.', 'composite', ['decorator', 'flyweight', 'iterator']],
    ['Placing an order takes calls to stock, payment, shipping and email in the right sequence. Three controllers repeat it; they should make one simple call.', 'facade', ['mediator', 'proxy', 'chain-of-responsibility']],
    ['A map draws a million trees. Species, texture and color repeat; only the position differs. The program runs out of memory.', 'flyweight', ['prototype', 'proxy', 'composite']],
    ['Opening a high-resolution scan is slow. The gallery needs an object with the same interface that loads the image only when it is first displayed.', 'proxy', ['facade', 'adapter', 'memento']],
    ['An expense goes to the team lead, then the manager, then the director. The first one with enough authority approves it, and the steps differ per company.', 'chain-of-responsibility', ['observer', 'mediator', 'command']],
    ['Toolbar buttons, menu items and shortcuts trigger the same editor actions, which must also be queued, logged and undone.', 'command', ['strategy', 'observer', 'state']],
    ['Marketing writes small discount rules such as \u201Ctotal > 100 and country = GR\u201D, and the shop must evaluate them at runtime.', 'interpreter', ['strategy', 'visitor', 'template-method']],
    ['A playlist can be played in order, shuffled or by artist. Callers should loop over it the same way, without knowing how the songs are stored.', 'iterator', ['composite', 'visitor', 'memento']],
    ['In a sign-up form, changing the country affects the VAT field, the phone prefix and the Save button. The controls now all reference each other.', 'mediator', ['facade', 'command', 'chain-of-responsibility']],
    ['A drawing app must return to an earlier version of a picture, but the canvas should not expose its private fields to the code that keeps the history.', 'memento', ['prototype', 'proxy', 'iterator']],
    ['An order allows Ship() only when it is paid and Cancel() only before it ships. Every method starts with the same switch on Status.', 'state', ['strategy', 'template-method', 'memento']],
    ['CSV, Excel and XML imports all open, read, validate, save and close, in that order. Only the reading differs, and the order must not change.', 'template-method', ['builder', 'chain-of-responsibility', 'state']],
    ['The node types of a syntax tree rarely change, but every month someone needs a new operation on them: print, count, check, optimize.', 'visitor', ['iterator', 'decorator', 'observer']]
  ];

  function viewChallenge(sectionId) {
    if (sectionId === 'solid') return viewSolidChallenge();
    if (sectionId !== 'gof') return viewRounds(DPS.sections.find(s => s.id === sectionId));
    const nameOf = id => DPS.patterns[id].name;
    const qs = shuffle(SCENARIOS).slice(0, 10).map(([text, id, others]) => ({ q: text, options: [id, ...others].map(nameOf), answer: 0, explain: `${nameOf(id)}: ${DPS.patterns[id].tagline}` }));
    main.append(h('header', { class: 'page-head c-indigo' },
      h('p', { class: 'eyebrow' }, 'Challenge'),
      h('h1', null, 'Which pattern fits?'),
      h('p', { class: 'lead' }, 'Real-world scenarios. Pick the pattern that solves each one best. Each round draws 10 scenarios from all 23 Gang of Four patterns.')));
    const box = h('div');
    main.append(box);
    const best = () => progress.challenge || 0;
    quizRunner(box, qs, { best, passText: 'You can tell these patterns apart!', onDone: pct => { progress.challenge = Math.max(best(), pct); save(); } });
  }

  /* The same challenge for Architectural and Microservices, in three rounds from easy to hard (js/challenges.js).
     The scenarios keep their order, so each round climbs slowly too. All rounds are open: the order is advice, not a lock. */
  const ROUNDS = [
    ['One clear clue', 'Three choices. Each situation has one clue that points to the answer.'],
    ['Close neighbors', 'Four choices, and some of them look alike. Read what makes this situation different.'],
    ['Weigh it up', 'Several choices would help a little. Pick the one that solves the problem without extra weight.']
  ];
  const roundScore = (secId, n) => progress.rounds[`${secId}-${n + 1}`];
  const roundPassed = (secId, n) => !!roundScore(secId, n) && roundScore(secId, n).best >= 0.8;
  const allRoundsPassed = secId => ROUNDS.every((_, n) => roundPassed(secId, n));

  function viewRounds(sec) {
    const rounds = DPS.challenges[sec.id].rounds;
    const nameOf = id => (id === 'aggregates' ? 'Aggregate' : DPS.patterns[id].name); // the lesson has a longer title
    const box = h('div');
    const question = s => {
      const ids = [s.answer, ...Object.keys(s.not)];
      return { q: s.q, hint: s.hint, options: ids.map(nameOf), answer: 0, explain: s.why, whyNot: ids.map(id => s.not[id]), page: DPS.patterns[s.answer] };
    };
    function choose() {
      const next = ROUNDS.findIndex((_, n) => !roundPassed(sec.id, n));
      box.replaceChildren(h('ol', { class: 'rounds' }, ...ROUNDS.map(([title, lead], n) => {
        const got = roundScore(sec.id, n);
        return h('li', { class: 'card round-card' },
          h('p', { class: 'eyebrow' }, `Round ${n + 1}`),
          h('h2', null, title, roundPassed(sec.id, n) ? h('span', { class: 'tick', 'aria-label': 'passed' }, ' \u2713') : null),
          h('p', null, lead),
          h('p', { class: 'muted small' }, `${rounds[n].length} situations` + (got ? ` \u00B7 your best: ${Math.round(got.best * 100)}%` : '')),
          h('button', { class: 'btn' + (n === next ? ' btn-primary' : ''), onclick: () => play(n) }, `Start round ${n + 1}`));
      })));
    }
    function play(n) {
      const best = () => (roundScore(sec.id, n) ? roundScore(sec.id, n).best : 0);
      quizRunner(box, rounds[n].map(question), {
        best,
        passText: n < ROUNDS.length - 1 ? 'Well done! You are ready for the next round.' : 'Well done! You can tell these patterns apart.',
        failText: 'Good practice. Read the pages below, then try again whenever you like.',
        onDone: pct => { progress.rounds[`${sec.id}-${n + 1}`] = { best: Math.max(best(), pct), last: pct, at: Date.now() }; save(); renderSidebar(parse()); },
        extra: h('span', { class: 'btn-row center' },
          n < ROUNDS.length - 1 ? h('button', { class: 'btn', onclick: () => play(n + 1) }, `Go to round ${n + 2}`) : null,
          h('button', { class: 'btn', onclick: choose }, 'All rounds')),
        after: missed => toReview(missed, 'Every answer was right.')
      });
      box.scrollIntoView({ block: 'nearest' });
    }
    main.append(h('header', { class: 'page-head c-' + sec.color },
      h('p', { class: 'eyebrow' }, sec.title + ' challenge'),
      h('h1', null, 'Which pattern fits?'),
      h('p', { class: 'lead' }, 'Read a real situation and pick the pattern that fits best. Start with round 1 after you have read the section. You can ask for a hint at any time; it doesn\u2019t lower your score.')), box);
    choose();
  }

  function viewSolidChallenge() {
    const C = DPS.challenges.solid;
    const names = C.options.map(id => DPS.patterns[id].name);
    const qs = shuffle(C.items).slice(0, 8).map(([text, id, why]) => ({ q: text, options: names, answer: C.options.indexOf(id), explain: why }));
    main.append(h('header', { class: 'page-head c-rose' },
      h('p', { class: 'eyebrow' }, 'Challenge'),
      h('h1', null, C.title),
      h('p', { class: 'lead' }, C.lead)));
    const box = h('div');
    main.append(box);
    const best = () => progress.solidChallenge || 0;
    quizRunner(box, qs, { best, passText: 'You can spot SOLID violations!', onDone: pct => { progress.solidChallenge = Math.max(best(), pct); save(); } });
  }

  /* ---------- online / offline ---------- */
  const pill = $('#offlinePill');
  const updateOnline = () => { pill.hidden = navigator.onLine; };
  addEventListener('online', updateOnline); addEventListener('offline', updateOnline); updateOnline();

  /* ---------- install ---------- */
  // The Install buttons ([data-install]) are always there in a browser. Where the browser offers its own
  // prompt (Chrome, Edge) they open it; everywhere else they explain the steps for this device.
  // Inside the installed app they are hidden.
  const runsAsApp = () => navigator.standalone === true || ['standalone', 'minimal-ui', 'window-controls-overlay'].some(m => matchMedia(`(display-mode: ${m})`).matches);
  const markInstalled = () => document.documentElement.classList.add('is-app');
  if (runsAsApp()) markInstalled();
  addEventListener('appinstalled', () => { window.dpsInstallPrompt = null; markInstalled(); DPS.toast('Installed. You can now study offline.'); });

  function installSteps() {
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1); // iPads report themselves as Macs
    if (ios) return ['On iPhone and iPad', ['Tap <b>Share</b> (a square with an arrow pointing up). In newer versions of Safari it is under the <b>\u22EF</b> button next to the address.', 'Scroll down and tap <b>Add to Home Screen</b>.', 'If you see <b>Open as Web App</b>, leave it on. Tap <b>Add</b>, then open the app from its new icon.'], 'No such option? Open this page in <b>Safari</b>.'];
    if (/Android/.test(ua)) return /Firefox/.test(ua)
      ? ['In Firefox on Android', ['Open the browser menu <b>\u22EE</b>.', 'Tap <b>Add to Home screen</b> or <b>Install</b>.', 'Confirm. Open the app from its new icon.'], '']
      : ['On Android', ['Open the browser menu <b>\u22EE</b>.', 'Tap <b>Install app</b> or <b>Add to Home screen</b>.', 'Confirm. Open the app from its new icon.'], 'No such option? Open this page in <b>Chrome</b>.'];
    if (/Edg\//.test(ua)) return ['In Edge', ['Open the browser menu <b>\u22EF</b>.', 'Choose <b>More tools</b>, <b>Apps</b>, then <b>Install this site as an app</b>.', 'Confirm with <b>Install</b>.'], ''];
    if (/Chrome\//.test(ua)) return ['In Chrome', ['Click the install icon at the right end of the address bar, or open the menu <b>\u22EE</b>.', 'In the menu, choose <b>Cast, save, and share</b>, then <b>Install page as app</b>.', 'Confirm with <b>Install</b>.'], ''];
    if (/Macintosh/.test(ua) && /Safari\//.test(ua) && !/Firefox/.test(ua)) return ['In Safari on Mac', ['Open the <b>File</b> menu.', 'Choose <b>Add to Dock</b>.', 'Click <b>Add</b>.'], ''];
    return ['On this computer', ['Open this page in <b>Chrome</b> or <b>Edge</b>.', 'Click <b>Install app</b> in the top bar.', 'Confirm with <b>Install</b>.'], ''];
  }
  let installDlg;
  function showInstallSteps() {
    if (!installDlg) {
      const [where, steps, note] = installSteps();
      const notes = [note, 'Opened the link inside another app, such as Viber or Messenger? Open it in your normal browser first.',
        'Already installed? Open it from its icon; your browser may not offer to install it twice.',
        'You can also study offline without installing: after the first complete visit, this page opens in the same browser with no connection.'].filter(Boolean);
      installDlg = h('dialog', { class: 'install-dlg', 'aria-labelledby': 'installTitle' });
      installDlg.innerHTML = `<h2 id="installTitle">Install for offline use</h2><h3>${where}</h3>
        <ol>${steps.map(x => `<li>${x}</li>`).join('')}</ol>
        <ul class="muted small">${notes.map(x => `<li>${x}</li>`).join('')}</ul>`;
      installDlg.append(h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn btn-primary', onclick: () => installDlg.close() }, 'Got it')));
      installDlg.addEventListener('click', e => { if (e.target === installDlg) installDlg.close(); });
      window.addEventListener('hashchange', () => { if (installDlg.open) installDlg.close(); });
      document.body.append(installDlg);
    }
    installDlg.showModal();
  }
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-install]')) return;
    const prompt = window.dpsInstallPrompt;
    window.dpsInstallPrompt = null; // a prompt can be shown only once
    if (prompt) prompt.prompt().catch(showInstallSteps); else showInstallSteps();
  });

  /* ---------- service worker ---------- */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener('load', () => {
      // The page is reloaded once when a new service worker takes over, so a deploy is picked up
      // without the user having to clear anything.
      let reloading = false;
      const hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController || reloading) return;
        reloading = true;
        location.reload();
      });
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
        reg.update();
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update(); });
      }).catch(() => {});
    });
  }

  route();
})();
