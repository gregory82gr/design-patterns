/* Search dialog (Ctrl+K, "/" or the magnifying glass) and the Index page (#/index).
   Both are built in the browser from the catalog, the pages, the glossary and the help, so they
   work offline and need no upkeep when a page is added. Extra words people look for go in ALIASES. */
window.DPS = window.DPS || {};

(function () {
  const h = DPS.h;

  /* Abbreviations and everyday words that don't appear in a page's title. */
  const ALIASES = {
    srp: 'one reason to change god class', ocp: 'extend without modifying', lsp: 'subtype inheritance contract', isp: 'fat interface role interface', dip: 'inversion of control ioc', 'dependency-injection': 'di container ioc inversion of control lifetime transient scoped singleton addscoped addsingleton addtransient service provider captive dependency composition root',
    'abstract-factory': 'families of objects theme kit', builder: 'fluent step by step construction telescoping constructor', 'factory-method': 'virtual constructor create objects', prototype: 'clone copy deep copy', singleton: 'single instance global',
    adapter: 'wrapper convert interface legacy third-party', bridge: 'two dimensions class explosion', composite: 'tree hierarchy part-whole', decorator: 'wrapper add behavior stack layers', facade: 'simplify subsystem', flyweight: 'share memory cache intrinsic', proxy: 'wrapper lazy loading access control stand-in',
    'chain-of-responsibility': 'handlers pipeline middleware approval', command: 'undo redo queue action', interpreter: 'grammar dsl language rules', iterator: 'loop traverse foreach yield enumerable', mediator: 'hub mediatr coordinate', memento: 'snapshot undo restore', observer: 'pub/sub publish subscribe event listener notify', state: 'state machine status', strategy: 'algorithm policy interchangeable if switch', 'template-method': 'skeleton hook base class', visitor: 'double dispatch operations on a tree',
    'combo-undo': 'undo redo', 'combo-pipeline': 'middleware asp.net', 'combo-event-bus': 'pub/sub publish subscribe',
    mvc: 'model view controller', mvp: 'model view presenter winforms', mvvm: 'model view viewmodel binding wpf maui', layered: 'three tier n-tier', aggregates: 'ddd domain-driven design invariant aggregate root entity value object boundary consistency business rules', clean: 'onion', hexagonal: 'ports adapters', 'vertical-slice': 'feature folders', cqrs: 'command query responsibility segregation read model', 'event-sourcing': 'event store audit log history', repository: 'unit of work ef core data access',
    'saga-orchestration': 'distributed transaction compensation', 'saga-choreography': 'distributed transaction events', 'monolith-to-services': 'monolith monolithic distributed system modular monolith distributed monolith split why microservices scaling deployment load balancer partial failure', 'api-gateway': 'bff backend for frontend yarp reverse proxy', 'messaging-basics': 'queue topic broker message bus rabbitmq kafka service bus sqs pub/sub publish subscribe ack acknowledgement redelivery asynchronous async duplicate', outbox: 'dual write lost messages', inbox: 'idempotency idempotent duplicate deduplicate', 'dead-letter': 'dlq poison message', retry: 'backoff jitter polly transient', 'circuit-breaker': 'polly fail fast', bulkhead: 'isolation thread pool', timeout: 'deadline fallback degrade',
    'cache-aside': 'caching lazy loading redis hybridcache memory ttl invalidation stampede', sidecar: 'service mesh envoy istio linkerd dapr kubernetes pod helper container ambassador', 'strangler-fig': 'legacy migration modernization rewrite monolith to microservices incremental replace',
    'ai-rag': 'rag', 'ai-llm': 'llm gpt chatgpt claude', 'ai-calling': 'chat api streaming ichatclient', 'ai-structured': 'json schema', 'ai-function-calling': 'tools tool calling', 'ai-vector-search': 'cosine nearest neighbor hnsw vector database', 'ai-hybrid-search': 'bm25 rerank', 'ai-tool-use': 'agent mcp', 'ai-hitl': 'approval hitl', 'ai-security': 'prompt injection jailbreak', 'ai-evaluation': 'evals judge tests', 'ai-tracing': 'opentelemetry logging', 'ai-cost': 'price tokens latency', 'ai-hallucination': 'hallucination wrong answers', 'ai-context': 'memory window',
    'q-math-space': 'math mathematics hilbert space complex numbers imaginary dirac bra ket inner product wave function', 'q-math-measure': 'math mathematics born rule wave function collapse projection uncertainty heisenberg interpretation copenhagen many worlds', 'q-math-gates': 'math mathematics matrix matrices unitary linear algebra dagger', 'q-math-bell': 'math mathematics bell theorem inequality chsh tensor product hidden variables epr nonlocality concurrence', 'q-math-teleport': 'math mathematics teleport no-cloning faster than light', 'q-math-grover': 'math mathematics rotation reflection square root', 'q-math-shor': 'math mathematics fourier period continued fraction factoring rsa', 'q-math-security': 'math mathematics cryptography encryption rsa ecc elliptic curve aes post-quantum pqc ml-kem kyber ml-dsa dilithium lattice qkd bb84 nist quantum key distribution', 'q-math-noise': 'math mathematics density matrix mixed state decoherence eigenvalue hamiltonian vqe',
    'ai-math-vectors': 'math mathematics linear algebra matrix embedding table relu activation', 'ai-math-probability': 'math mathematics exponential odds chain rule of probability', 'ai-math-attention': 'math mathematics query key value qkv mask kv cache transformer', 'ai-math-learning': 'math mathematics derivative gradient cross-entropy perplexity learning rate', 'ai-math-backprop': 'math mathematics chain rule derivative residual connection vanishing gradient', 'ai-math-search': 'math mathematics idf bm25 hnsw confidence interval margin of error kappa statistics',
    'q-bits': 'qubit superposition', 'q-entanglement': 'bell pair', 'q-amplification': 'grover search', 'q-qft': 'shor period fourier', 'q-verify': 'shor factoring rsa', 'q-vqe': 'chemistry hydrogen molecule', 'q-qaoa': 'maxcut optimization', 'q-noise': 'decoherence error correction', 'q-kernel': 'machine learning svm', 'q-loading': 'qram',
    'lab-cafe': 'project exercise', 'lab-quill': 'project exercise', 'lab-shop': 'project exercise', 'lab-assistant': 'project exercise', 'lab-qsim': 'project exercise'
  };
  const STOP = new Set('a an and are do does for how i in is it of on or pattern patterns the to what when which why with'.split(' '));
  const TYPES = [['page', 'Patterns and lessons'], ['idea', 'Ideas inside lessons'], ['term', 'Glossary'], ['lab', 'Labs'], ['guide', 'Overviews and help']];
  const TYPE_NAME = Object.fromEntries(TYPES);

  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\u2018\u2019']/g, '').replace(/[^\p{L}\p{N}#+.]+/gu, ' ').replace(/\.(?=\s|$)/g, '').trim();
  const strip = s => { const t = document.createElement('template'); t.innerHTML = s.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<\/(p|li|td|th|dt|dd|h\d)>/g, ' $&'); return t.content.textContent.replace(/\s+/g, ' ').trim(); };
  const glossPlain = def => strip(def.replace(/(?:\[\[|\{\{)([^\]|}]+)(?:\|([^\]}]+))?(?:\]\]|\}\})/g, (_, id, text) => {
    if (text) return text;
    const t = DPS.glossary.find(x => x.id === id), c = !t && DPS.findCatalogEntry(id);
    return t ? t.term : c ? c.name : id;
  }));

  /* Every readable string of a page's content, without code and drawings. */
  const SKIP = new Set(['code', 'codes', 'uml', 'fig', 'figure', 'svg', 'see', 'id', 'href', 'related', 'relatedPatterns', 'also', 'seenIn', 'before', 'next', 'widget', 'files', 'practices']);
  function prose(x, out) {
    if (typeof x === 'string') out.push(x);
    else if (Array.isArray(x)) x.forEach(v => prose(v, out));
    else if (x && typeof x === 'object') for (const k in x) if (!SKIP.has(k)) prose(x[k], out);
    return out;
  }
  const slug = t => 'th-' + t.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  /* Where a page sits: "Gang of Four · Behavioral", "Labs · Lab 1 · Brew & Byte café". */
  const place = c => c.section.title + ' \u00B7 ' + c.group.name.replace(/ \((?:start here|junior|intermediate|advanced)\)$/, '');
  const pages = () => DPS.sections.flatMap(s => s.groups.flatMap(g => g.patterns.map(p => p[0]))).filter(id => DPS.patterns[id]).map(id => ({ id, p: DPS.patterns[id], c: DPS.findCatalogEntry(id) }));

  /* Titles can be searched at once. The glossary, the help and the text of the pages join when all files
     have been loaded, which the first search asks for. */
  let index = null, state = 'titles'; // then 'loading', 'full' or 'failed'
  function loadAll() {
    if (state === 'loading' || state === 'full') return;
    state = 'loading';
    DPS.loader.load(DPS.loader.everything()).then(() => { state = 'full'; }, () => { state = 'failed'; }).then(() => { index = null; if (dlg && dlg.open) render(); });
  }
  function build() {
    if (index) return index;
    index = [];
    const add = e => { e.t = norm(e.title); e.tw = e.t.split(' '); e.a = norm(e.alias || ''); e.d = norm(e.desc || ''); e.w = norm(e.where || ''); index.push(e); };
    for (const { id, p, c } of pages()) {
      const lab = p.section === 'labs';
      add({ type: lab ? 'lab' : 'page', title: c.name, alias: `${p.name !== c.name ? p.name : ''} ${p.short || ''} ${(p.lesson && p.lesson.pattern && p.lesson.pattern.aka) || ''} ${ALIASES[id] || ''}`, desc: p.tagline, extra: c.intent, where: place(c), color: c.section.color, href: `#/${p.section}/${id}`, src: p });
      if (p.lesson) p.lesson.concepts.forEach((k, i) => add({ type: 'idea', title: k.title, desc: strip(k.name || ''), where: 'In: ' + c.name, color: c.section.color, href: `#/${p.section}/${id}/learn`, anchor: `${id}-c${i + 1}` }));
    }
    const cats = Object.fromEntries(DPS.glossaryCategories || []);
    for (const g of DPS.glossary || []) add({ type: 'term', title: g.term, alias: g.id.replace(/-/g, ' '), desc: glossPlain(g.def), where: 'Glossary \u00B7 ' + cats[g.cat], href: '#/glossary/' + g.id });
    for (const s of DPS.sections) {
      add({ type: 'guide', title: s.title + ' overview', desc: s.subtitle, where: 'Section', color: s.color, href: '#/' + s.id });
      for (const b of (DPS.theory && DPS.theory[s.id]) || []) add({ type: 'guide', title: b.title, desc: b.html ? strip(b.html).slice(0, 400) : b.scope ? strip([b.scope.intro, ...b.scope.learn, ...b.scope.later].join(' ')) : '', where: s.title + ' overview', color: s.color, href: '#/' + s.id, anchor: slug(b.title) });
    }
    for (const s of DPS.sections) if (DPS.challenges[s.id]) add({ type: 'guide', title: DPS.challenges[s.id].title, desc: DPS.challenges[s.id].lead, alias: `challenge quiz exercise scenarios ${s.title}`, where: s.title + ' challenge', color: s.color, href: `#/${s.id}/challenge` });
    for (const s of DPS.sections) if (s.id !== 'labs') add({ type: 'guide', title: s.title + ' mixed test', desc: 'Ten random questions from all the quizzes of the section.', alias: 'exam quiz exercise random questions', where: s.title, color: s.color, href: `#/${s.id}/test` });
    for (const x of DPS.help || []) add({ type: 'guide', title: x.title, alias: x.id === 'transfer' ? 'export import sync backup phone' : '', desc: strip(x.html).slice(0, 400), where: 'Help', href: '#/help/' + x.id });
    add({ type: 'guide', title: 'Index', desc: 'Every page, by section or from A to Z.', where: 'Menu', alias: 'contents list all pages', href: '#/index' });
    add({ type: 'guide', title: 'About', desc: 'Who made the app, its sources and its license.', where: 'Menu', alias: 'author creator books license version', href: '#/about' });
    return index;
  }
  /* The full text of a page is prepared on the first search only. */
  const bodyOf = e => {
    if (e.b == null) {
      e.raw = e.src ? strip(prose([e.extra, e.src.learn, e.src.lesson, e.src.sprint, e.src.project], []).join(' ')) : '';
      e.b = ' ' + norm(e.raw);
    }
    return e.b;
  };

  const startsWord = (text, w) => text.startsWith(w) || text.includes(' ' + w);
  function scoreWord(e, w) {
    if (e.tw.includes(w)) return 12;
    if (startsWord(e.t, w)) return 9;
    if (startsWord(e.a, w)) return 8;
    if (w.length > 2 && e.t.includes(w)) return 5;
    if (startsWord(e.d, w)) return 3;
    if (startsWord(e.w, w)) return 2;
    if (w.length > 2 && bodyOf(e).includes(' ' + w)) return 1;
    return 0;
  }
  /* Edit distance, with a swap of two neighbors counting as one mistake. */
  function distance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  function nearWord(e, w) {
    const max = w.length >= 7 ? 2 : w.length >= 4 ? 1 : 0;
    if (!max) return 0;
    let best = 0;
    for (const x of e.tw.concat(e.a.split(' '))) if (Math.abs(x.length - w.length) <= max) { const k = distance(x, w); if (k <= max) best = Math.max(best, 7 - 2 * k); }
    return best;
  }

  /* Returns { list, fuzzy, words }: entries that match every word of the query, best first. */
  function search(q) {
    const n = norm(q), all = n.split(' ').filter(Boolean);
    if (!all.length) return { list: [], words: [] };
    const words = all.some(w => !STOP.has(w)) ? all.filter(w => !STOP.has(w)) : all;
    const phrase = words.join(' ');
    const run = score => build().map(e => {
      let s = 0;
      for (const w of words) { const x = score(e, w); if (!x) return null; s += x; }
      s /= words.length;
      if (e.t === n || e.t === phrase) s += 40;
      else if (e.t.startsWith(phrase + ' ')) s += 5;
      else if (words.length > 1 && e.t.includes(phrase)) s += 8;
      else if (words.length > 1 && e.a.includes(phrase)) s += 6;
      if (e.type !== 'term' && (' ' + e.a + ' ').includes(' ' + phrase + ' ')) s += 10;
      return { e, s: s < 3 ? s : s + (e.type === 'page' ? 2.5 : e.type === 'term' ? 1 : 0) };
    }).filter(Boolean).sort((a, b) => b.s - a.s);
    let list = run(scoreWord), fuzzy = false;
    if (!list.length) { list = run((e, w) => scoreWord(e, w) || nearWord(e, w)); fuzzy = list.length > 0; }
    return { list, fuzzy, words };
  }

  /* Text with the matching word starts marked. Works on the original text, so accents stay. */
  function marked(text, words) {
    const out = [];
    text.split(/([^\p{L}\p{N}#+.]+)/u).forEach(part => {
      const n = norm(part), w = n && words.find(x => n.startsWith(x));
      if (w) out.push(h('mark', null, part.slice(0, w.length)), part.slice(w.length)); else out.push(part);
    });
    return out;
  }
  function snippet(e, words) {
    const cut = (t, at) => { const from = Math.max(0, at - 50); const a = from ? t.indexOf(' ', from) + 1 : 0; return (a ? '\u2026' : '') + t.slice(a, a + 150) + (a + 150 < t.length ? '\u2026' : ''); };
    const desc = e.desc || '';
    const hits = t => words.map(w => { const m = [...t.matchAll(/[\p{L}\p{N}#+.]+/gu)].find(x => norm(x[0]).startsWith(w)); return m ? m.index : -1; }).filter(i => i >= 0);
    const inDesc = hits(desc);
    const elsewhere = words.some(w => startsWord(e.t, w) || startsWord(e.a, w) || startsWord(e.w, w));
    if (!inDesc.length && !elsewhere && e.raw) { const b = hits(e.raw); if (b.length) return cut(e.raw, b[0]); }
    return cut(desc, inDesc.length ? Math.min(...inDesc) : 0);
  }

  /* ---------- navigation to a page and, optionally, a part of it ---------- */
  function go(e) {
    const jump = () => {
      const el = e.anchor && document.getElementById(e.anchor);
      if (!el) return;
      window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - 76));
      el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    };
    if (location.hash === e.href) { if (e.anchor) jump(); else window.dispatchEvent(new HashChangeEvent('hashchange')); return; }
    if (e.anchor) document.addEventListener('dps:shown', () => setTimeout(jump, 60), { once: true });
    location.hash = e.href;
  }

  /* ---------- dialog ---------- */
  let dlg, input, listEl, countEl, chips, type = 'all', active = -1, shown = [];
  function create() {
    input = h('input', { type: 'text', class: 'search-input', placeholder: 'Search patterns, lessons, terms\u2026', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'searchList', 'aria-autocomplete': 'list', 'aria-label': 'Search the whole app', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'go' });
    listEl = h('div', { class: 'search-list', id: 'searchList', role: 'listbox', 'aria-label': 'Search results' });
    countEl = h('p', { class: 'search-count muted small', 'aria-live': 'polite' });
    chips = h('div', { class: 'chips search-types' });
    dlg = h('dialog', { class: 'search-dlg', 'aria-label': 'Search' },
      h('div', { class: 'search-box' },
        h('div', { class: 'search-row' }, input, h('button', { type: 'button', class: 'btn btn-sm', onclick: () => dlg.close() }, 'Close')),
        chips, countEl, listEl,
        h('p', { class: 'search-foot muted small' }, h('span', { class: 'search-keys' }, h('kbd', null, '\u2191'), ' ', h('kbd', null, '\u2193'), ' to move, ', h('kbd', null, 'Enter'), ' to open, ', h('kbd', null, 'Esc'), ' to close'),
          h('a', { href: '#/index', onclick: () => dlg.close() }, 'Browse the index \u2192'))));
    document.body.append(dlg);
    input.addEventListener('input', () => { active = 0; render(); });
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', e => {
      e.stopPropagation(); // the page behind also listens to the arrow keys
      if (e.target !== input || e.isComposing) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (shown.length) setActive((active + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length, true); }
      else if (e.key === 'Enter' && shown[active]) { e.preventDefault(); openResult(shown[active].e); }
    });
    window.addEventListener('hashchange', () => { if (dlg.open) dlg.close(); });
  }
  const openResult = e => { dlg.close(); go(e); };
  function setActive(i, scroll) {
    active = i;
    shown.forEach((r, k) => { r.el.classList.toggle('on', k === i); r.el.setAttribute('aria-selected', k === i); });
    if (shown[i]) { input.setAttribute('aria-activedescendant', shown[i].el.id); if (scroll) shown[i].el.scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant');
  }
  function render() {
    const q = input.value, { list, fuzzy, words } = search(q);
    listEl.innerHTML = ''; chips.innerHTML = ''; shown = [];
    listEl.scrollTop = 0;
    if (!norm(q)) {
      type = 'all'; countEl.textContent = '';
      listEl.append(h('div', { class: 'search-empty' }, h('p', { class: 'muted' }, 'Try one of these:'),
        h('div', { class: 'chips' }, ...['strategy', 'undo', 'pub/sub', 'circuit breaker', 'RAG', 'prompt injection', 'Grover', 'dependency injection'].map(x => h('button', { type: 'button', class: 'chip', onclick: () => { input.value = x; active = 0; render(); input.focus(); } }, x)))));
      setActive(-1); return;
    }
    const by = Object.fromEntries(TYPES.map(([t]) => [t, list.filter(r => r.e.type === t)]));
    if (type !== 'all' && !by[type].length) type = 'all';
    if (list.length) [['all', 'All', list.length], ...TYPES.filter(([t]) => by[t].length).map(([t, n]) => [t, n, by[t].length])].forEach(([t, n, c]) =>
      chips.append(h('button', { type: 'button', class: 'chip' + (t === type ? ' on' : ''), 'aria-pressed': String(t === type), onclick: () => { type = t; active = 0; render(); input.focus(); } }, `${n} (${c})`)));
    const partial = state === 'loading' ? 'Loading the text of all pages: more results in a moment.' : state === 'failed' ? 'No connection: only titles are searched.' : '';
    countEl.textContent = !list.length ? partial : [fuzzy ? `No exact match for \u201C${q.trim()}\u201D. Closest results:` : '', partial].filter(Boolean).join(' ');
    if (!list.length && state === 'loading') { setActive(-1); return; }
    if (!list.length) {
      listEl.append(h('p', { class: 'search-empty muted' }, `Nothing found for \u201C${q.trim()}\u201D. Try fewer or simpler words, or browse the index.`));
      setActive(-1); return;
    }
    const groups = type === 'all' ? TYPES.map(([t]) => t).filter(t => by[t].length).sort((a, b) => by[b][0].s - by[a][0].s) : [type];
    for (const t of groups) {
      const max = type === 'all' ? 5 : 50, rows = by[t].slice(0, max);
      const g = h('div', { role: 'group', 'aria-label': TYPE_NAME[t] }, h('div', { class: 'search-group', 'aria-hidden': 'true' }, TYPE_NAME[t]));
      for (const { e } of rows) {
        const r = { e }, k = shown.length;
        r.el = h('a', { class: 'search-hit' + (e.color ? ' c-' + e.color : ''), id: 'sr-' + k, role: 'option', tabindex: '-1', href: e.href, onclick: ev => { if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return; ev.preventDefault(); openResult(e); }, onmousemove: () => { if (active !== k) setActive(k); } },
          h('span', { class: 'search-top' }, h('b', null, ...marked(e.title, words)), h('small', null, e.where)),
          h('span', { class: 'search-desc' }, ...marked(snippet(e, words), words)));
        shown.push(r); g.append(r.el);
      }
      if (type === 'all' && by[t].length > max) g.append(h('button', { type: 'button', class: 'search-more', onclick: () => { type = t; active = 0; render(); input.focus(); } }, `Show all ${by[t].length}`));
      listEl.append(g);
    }
    setActive(Math.min(Math.max(active, 0), shown.length - 1));
  }
  function open() {
    if (!dlg) create();
    if (dlg.open) return;
    loadAll();
    active = 0; dlg.showModal(); render(); input.focus(); input.select();
  }

  const btn = document.getElementById('searchBtn');
  if (btn) {
    btn.addEventListener('click', open);
    if (/Mac|iPhone|iPad/.test(navigator.platform)) { btn.querySelector('kbd').textContent = '\u2318K'; btn.title = 'Search (\u2318K)'; }
  }
  document.addEventListener('keydown', e => {
    const k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && k === 'k') { e.preventDefault(); if (dlg && dlg.open) dlg.close(); else open(); return; }
    if (k === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !(dlg && dlg.open) && !e.target.closest('input, textarea, select, [contenteditable]')) { e.preventDefault(); open(); }
  }, true);

  /* ---------- Index page ---------- */
  /* A sprint is filed under its subject, not under "S" for Sprint. */
  const indexName = (p, c) => p.kind === 'sprint' ? c.name.replace(/^(Sprint \d+): (.+)$/, '$2') : c.name;
  const byName = (a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base', ignorePunctuation: true });
  const VIEW_KEY = 'dps.index';
  function viewIndex(main, { isDone }) {
    let view = 'section', terms = false;
    try { view = localStorage.getItem(VIEW_KEY) === 'az' ? 'az' : 'section'; } catch { /* private mode */ }
    const items = pages().map(({ id, p, c }) => ({ name: indexName(p, c), href: `#/${p.section}/${id}`, sec: c.section, group: c.group, done: isDone(id), note: p.kind === 'sprint' ? `${c.group.name.split(' \u00B7 ')[0]}, ${c.name.split(':')[0].toLowerCase()}` : /^Level \d/.test(c.group.name) ? c.group.name.split(' \u00B7 ')[0] : c.group.optional ? 'Optional' : '' }));
    const glossary = DPS.glossary.map(g => ({ name: g.term, href: '#/glossary/' + g.id, term: true }));
    const body = h('div');
    const row = (x, withSec) => h('li', null, h('a', { href: x.href }, x.name), x.done ? h('span', { class: 'tick', 'aria-label': 'completed' }, '\u2713') : null,
      h('small', { class: 'muted' }, x.term ? 'Glossary' : [withSec ? x.sec.title : '', x.note].filter(Boolean).join(' \u00B7 ')));
    const jump = id => e => { e.preventDefault(); const t = document.getElementById(id); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 76 }); };
    const views = [['section', 'By section'], ['az', 'A to Z']].map(([v, label]) => h('button', { type: 'button', class: 'chip', 'data-v': v, onclick: () => { view = v; try { localStorage.setItem(VIEW_KEY, v); } catch { /* private mode */ } draw(); } }, label));
    const box = h('input', { type: 'checkbox', onchange: e => { terms = e.target.checked; draw(); } });
    const boxLabel = h('label', { class: 'index-terms small' }, box, ' Include the glossary terms');
    const nav = h('nav', { class: 'gloss-az', 'aria-label': 'Jump to' });
    const count = h('span', { class: 'muted small', 'aria-live': 'polite' });
    function draw() {
      views.forEach(b => { const on = b.dataset.v === view; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      boxLabel.hidden = view !== 'az';
      body.innerHTML = ''; nav.innerHTML = '';
      nav.classList.toggle('index-secs', view === 'section');
      if (view === 'section') {
        for (const s of DPS.sections) {
          const mine = items.filter(x => x.sec === s);
          nav.append(h('a', { href: '#/index', onclick: jump('ix-' + s.id) }, s.title));
          // Labs keep their order: sprints only make sense one after the other.
          const lists = s.id === 'labs' ? s.groups.map(g => [g.name, mine.filter(x => x.group === g)]) : [['', mine.slice().sort(byName)]];
          body.append(h('section', { class: 'panel index-sec c-' + s.color, id: 'ix-' + s.id },
            h('h2', null, h('a', { href: '#/' + s.id }, s.title), h('small', { class: 'muted' }, ` ${mine.length} pages`)),
            ...lists.flatMap(([n, xs]) => [n ? h('h3', null, n) : null, h('ul', { class: 'index-list' }, ...xs.map(x => row(x, false)))])));
        }
        count.textContent = `${items.length} pages`;
      } else {
        const all = items.concat(terms ? glossary : []).sort(byName);
        const letter = x => { const c = (norm(x.name)[0] || '#').toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };
        const letters = [...new Set(all.map(letter))].sort();
        for (const L of letters) {
          const id = 'ix-' + (L === '#' ? 'num' : L);
          nav.append(h('a', { href: '#/index', onclick: jump(id) }, L));
          body.append(h('section', { class: 'index-letter', id }, h('h2', { class: 'gloss-L' }, L), h('ul', { class: 'index-list' }, ...all.filter(x => letter(x) === L).map(x => row(x, true)))));
        }
        count.textContent = terms ? `${items.length} pages and ${glossary.length} terms` : `${items.length} pages`;
      }
    }
    main.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Home'), ' / ', h('span', null, 'Index')),
      h('header', { class: 'pattern-head' }, h('h1', null, 'Index'),
        h('p', { class: 'lead' }, 'Every page of the school in one place. Looking for something specific? ', h('button', { type: 'button', class: 'link-btn', onclick: open }, 'Search'), ' is faster.')),
      h('div', { class: 'panel gloss-tools' }, h('div', { class: 'gloss-search-row' }, h('div', { class: 'chips' }, ...views), boxLabel, count), nav),
      body);
    draw();
  }

  DPS.search = { open, query: search, viewIndex };
})();
