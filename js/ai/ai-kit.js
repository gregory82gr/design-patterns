/* AI Patterns: the lesson page (kind 'lesson') and its interactive widgets.
   A lesson is a list of concepts. Each concept is taught in three steps:
   Picture it (an everyday comparison), See it (a figure or a widget you can play with)
   and Name it (the real term). Math lives only in the optional "Under the hood" boxes. */
window.DPS = window.DPS || {};
(function () {
  const h = (...a) => DPS.h(...a);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pct = p => (p >= 0.995 ? '100%' : p < 0.005 && p > 0 ? '<1%' : Math.round(p * 100) + '%');
  const NS = 'http://www.w3.org/2000/svg';
  const W = {};
  DPS.ai = { widgets: W };

  /* ---------- lesson page ---------- */
  DPS.ai.figs = DPS.ai.figs || {};
  /* Level 0 is taught in concentric circles: an inner core that everything else builds on. */
  const CIRCLES = [
    { n: 0, name: 'The core: thinking in numbers', cls: 'c-amber', short: 'numbers, vectors, similarity, probabilities' },
    { n: 1, name: 'Text becomes numbers', cls: 'c-green', short: 'tokens and embeddings' },
    { n: 2, name: 'The model', cls: 'c-blue', short: 'prediction, attention, sampling' },
    { n: 3, name: 'Training and limits', cls: 'c-violet', short: 'training, context, hallucinations, variations' }
  ];
  DPS.ai.CIRCLES = CIRCLES;
  /* Level 1 grows the same way: each step is a ring around Level 0. */
  const L1 = [
    { name: 'Talking to a model', cls: 'c-amber', short: 'messages, roles, options, streaming' },
    { name: 'Prompt patterns', cls: 'c-green', short: 'instructions, format, examples, delimiters' },
    { name: 'Structured output', cls: 'c-blue', short: 'JSON that matches a C# type' },
    { name: 'Function calling', cls: 'c-violet', short: 'the model asks, your code acts' }
  ];
  DPS.ai.L1 = L1;
  const L2 = [
    { name: 'Basic RAG', cls: 'c-amber', short: 'look it up, cut it up, find the closest' },
    { name: 'Better retrieval', cls: 'c-green', short: 'hybrid search, reranking, graphs' },
    { name: 'Choosing and running', cls: 'c-blue', short: 'RAG or fine-tuning, caching, routing' },
    { name: 'Safe answers', cls: 'c-violet', short: 'guardrails on the way in and out' }
  ];
  DPS.ai.L2 = L2;
  const L3 = [
    { name: 'The agent loop', cls: 'c-amber', short: 'act, look at the result, decide again' },
    { name: 'Memory and planning', cls: 'c-green', short: 'remember, plan, check your own work' },
    { name: 'Workflows and teams', cls: 'c-blue', short: 'five workflows, several agents' },
    { name: 'Safe autonomy', cls: 'c-violet', short: 'people approve, agents look things up' }
  ];
  DPS.ai.L3 = L3;
  const L4 = [
    { name: 'Measure', cls: 'c-amber', short: 'test sets, metrics and model judges' },
    { name: 'See', cls: 'c-green', short: 'traces of every step' },
    { name: 'Afford', cls: 'c-blue', short: 'cost and waiting time' },
    { name: 'Defend', cls: 'c-violet', short: 'attacks, and layers against them' }
  ];
  DPS.ai.L4 = L4;
  function hereMark(level, c) {
    const R = level === 1 ? L1 : level === 2 ? L2 : level === 3 ? L3 : level === 4 ? L4 : CIRCLES, C = R[c];
    const rings = [44, 33, 22, 11].map((r, i) => { const k = 3 - i; return `<circle cx="48" cy="48" r="${r}" class="here-ring${k === c ? ' on ' + R[k].cls : ''}${k < c ? ' done' : ''}"/>`; }).join('');
    const title = level === 1 ? `Level 1 \u00B7 Step ${c + 1} of 4 \u00B7 ${C.name}` : level >= 2 ? `Level ${level} \u00B7 Ring ${c + 1} of 4 \u00B7 ${C.name}` : `Circle ${c} \u00B7 ${C.name}`;
    const sub = level >= 1
      ? (c === 0 ? `Builds on ${level === 1 ? 'all of Level 0' : 'Levels 0\u2013' + (level - 1)}. The center of Level ${level}: everything after it extends it.` : `Builds on Level${level === 1 ? ' 0' : 's 0\u2013' + (level - 1)} and ${R.slice(0, c).map(x => x.name).join(', ')}.`)
      : (c === 0 ? 'The center. Everything outside builds on it.' : `Builds on circle${c > 1 ? 's 0\u2013' + (c - 1) : ' 0'}: ${CIRCLES.slice(0, c).map(x => x.short).join('; ')}.`);
    return h('div', { class: 'here' },
      h('span', { class: 'here-svg', html: `<svg viewBox="0 0 96 96" aria-hidden="true">${rings}</svg>` }),
      h('div', null, h('div', { class: 'small-label muted' }, 'You are here'), h('b', null, title), h('div', { class: 'muted small' }, sub)));
  }
  DPS.ai.figs.circles = {
    w: 480, h: 470, title: 'Level 0 in four circles',
    svg: `<circle data-k="c3" class="fs c-violet" cx="240" cy="240" r="222"/><circle data-k="c2" class="fs c-blue" cx="240" cy="240" r="166"/>` +
      `<circle data-k="c1" class="fs c-green" cx="240" cy="240" r="112"/><circle data-k="c0" class="fs c-amber" cx="240" cy="240" r="58"/>` +
      DPS.fig.T(240, 40, 'Circle 3', { cls: 'fbold' }) + DPS.fig.T(240, 58, 'Training and limits', { cls: 'fsm fmuted' }) +
      DPS.fig.T(240, 96, 'Circle 2', { cls: 'fbold' }) + DPS.fig.T(240, 114, 'The model', { cls: 'fsm fmuted' }) +
      DPS.fig.T(240, 152, 'Circle 1', { cls: 'fbold' }) + DPS.fig.T(240, 170, 'Text becomes numbers', { cls: 'fsm fmuted' }) +
      DPS.fig.T(240, 236, 'Circle 0', { cls: 'fbold' }) + DPS.fig.T(240, 254, 'Numbers', { cls: 'fsm fmuted' }),
    parts: {
      c0: ['Circle 0 \u00B7 The core: thinking in numbers', 'No AI yet. Describing things with numbers in 1D, 2D and an interactive 3D space; vectors as arrows; distance, angle, dot product and cosine similarity; many dimensions; scores to probabilities. Everything else is built on this.'],
      c1: ['Circle 1 \u00B7 Text becomes numbers', 'Tokens (how text is cut into pieces with ids) and embeddings (how each piece becomes a vector whose direction carries meaning).'],
      c2: ['Circle 2 \u00B7 The model', 'What a language model is and its one trick, predicting the next token; attention, which uses dot products to link words; and sampling, a spin of the probability wheel.'],
      c3: ['Circle 3 \u00B7 Training and limits', 'How the numbers inside a model are learned, the context window, why models make things up, the variations you will hear about, and a checkpoint for all of Level 0.']
    },
    caption: 'Start in the center and move outward. Each circle uses only ideas from the circles inside it. Tap a circle to read what it holds.'
  };

  /* Other sections that reuse the lesson page can draw their own "you are here" marker. */
  DPS.ai.hereTracks = {};
  DPS.ai.hereRings = function (R, c, title, sub) {
    const rings = [44, 33, 22, 11].map((r, i) => { const k = 3 - i; return `<circle cx="48" cy="48" r="${r}" class="here-ring${k === c ? ' on ' + R[k].cls : ''}${k < c ? ' done' : ''}"/>`; }).join('');
    return h('div', { class: 'here' },
      h('span', { class: 'here-svg', html: `<svg viewBox="0 0 96 96" aria-hidden="true">${rings}</svg>` }),
      h('div', null, h('div', { class: 'small-label muted' }, 'You are here'), h('b', null, title), h('div', { class: 'muted small' }, sub)));
  };
  DPS.ai.renderLesson = function (root, p, ctx) {
    const L = p.lesson;
    const depthLinks = DPS.depth ? DPS.depth.linksPanel(p.id) : null; // null: nothing under the hood grows out of this page
    const jump = id => e => { e.preventDefault(); const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    const link = id => { const c = DPS.findCatalogEntry(id); return c ? (ctx.available(id) ? h('a', { href: `#/${c.section.id}/${id}` }, c.name) : h('span', null, c.name)) : null; };
    root.append(h('div', { class: 'learn lesson' },
      h('section', { class: 'panel prose intro' },
        p.circle != null ? (DPS.ai.hereTracks[p.section] ? DPS.ai.hereTracks[p.section](p) : hereMark(p.level, p.circle)) : null,
        h('div', { class: 'chips lesson-meta' }, p.level != null ? h('span', { class: 'chip' }, `Level ${p.level}`) : null, h('span', { class: 'chip' }, `About ${p.minutes} minutes`), h('span', { class: 'chip' }, `${L.concepts.length} ideas`)),
        h('h2', null, 'Why this matters'),
        h('div', { html: L.why }),
        h('h3', null, 'In this lesson'),
        h('ol', { class: 'lesson-toc' }, ...L.concepts.map((c, i) => h('li', null, h('a', { href: '#', onclick: jump(`${p.id}-c${i + 1}`) }, c.title)))),
        L.before && L.before.length ? h('p', { class: 'muted small' }, 'Read first: ', ...L.before.flatMap((id, i) => [i ? ', ' : '', link(id)])) : null),
      L.pattern && DPS.ai.patternCard ? DPS.ai.patternCard(p, ctx) : null,
      h('aside', { class: 'lesson-legend', 'aria-label': 'How each idea is taught' },
        h('span', { class: 'stage-tag t-picture' }, '1 Picture it'), h('span', null, 'an everyday comparison'),
        h('span', { class: 'stage-tag t-see' }, '2 See it'), h('span', null, 'something to look at or play with'),
        h('span', { class: 'stage-tag t-name' }, '3 Name it'), h('span', null, 'the real term')),
      ...L.concepts.map((c, i) => concept(c, i, p)),
      L.hood && L.hood.length ? h('section', { class: 'panel hood-panel', id: `${p.id}-hood` },
        h('h2', null, 'Under the hood (optional)'),
        h('p', { class: 'muted small' }, 'A little math for the curious. You can skip these boxes: nothing later in the course needs them.'),
        ...L.hood.map(x => h('details', { class: 'hood' }, h('summary', null, x.title),
          h('div', { class: 'prose', html: x.html }), x.widget ? W[x.widget](x.opts || {}) : null, x.after ? h('div', { class: 'prose', html: x.after }) : null)),
        depthLinks) : depthLinks ? h('section', { class: 'panel hood-panel' }, h('h2', null, 'Under the hood (optional)'), depthLinks) : null,
      (L.dev && L.dev.length) || L.codes ? h('section', { class: 'panel prose' }, h('h2', null, 'What it means for your code'),
        h('ul', null, ...L.dev.map(x => h('li', { html: x }))),
        L.code ? h('pre', { class: 'code', html: L.code.split('\n').map(DPS.highlightLine).join('\n') }) : null,
        ...(L.codes || []).flatMap(c => [h('h3', { class: 'code-title' }, c.title), c.note ? h('p', { class: 'muted small', html: c.note }) : null,
          c.fig ? h('div', { class: 'code-fig', html: c.fig }) : null,
          h('pre', { class: 'code', html: c.code.split('\n').map(DPS.highlightLine).join('\n') })]),
        L.codeNote ? h('p', { class: 'muted small', html: L.codeNote }) : null) : null,
      L.myths && L.myths.length ? h('section', { class: 'panel prose avoid' }, h('h2', null, 'Common misunderstandings'),
        h('dl', { class: 'smells' }, ...L.myths.flatMap(([m, t]) => [h('dt', { html: m }), h('dd', { html: t })]))) : null,
      h('section', { class: 'panel keep' }, h('h2', null, 'What to keep'), h('ul', { class: 'checks' }, ...L.keep.map(x => h('li', { html: x })))),
      ctx.keyTermsPanel(p.id),
      h('div', { class: 'btn-row' },
        p.quiz ? h('a', { class: 'btn btn-primary', href: `#/${p.section}/${p.id}/quiz` }, 'Check your understanding: take the quiz \u2192') : null,
        L.next ? h('a', { class: 'btn', href: `#/${p.section}/${L.next}` }, 'Next lesson \u2192') : null)));
  };

  function concept(c, i, p) {
    return h('section', { class: 'panel concept', id: `${p.id}-c${i + 1}` },
      h('header', { class: 'concept-head' }, h('span', { class: 'concept-n', 'aria-hidden': 'true' }, String(i + 1)), h('h2', null, c.title)),
      h('div', { class: 'stage s-picture' }, h('div', { class: 'stage-tag t-picture' }, 'Picture it'), h('div', { class: 'prose', html: c.picture })),
      h('div', { class: 'stage s-see' }, h('div', { class: 'stage-tag t-see' }, 'See it'),
        c.seeText ? h('div', { class: 'prose', html: c.seeText }) : null,
        c.guide ? guideEl(c.guide) : null,
        visual(c.see),
        c.seeAfter ? h('div', { class: 'prose', html: c.seeAfter }) : null),
      h('div', { class: 'stage s-name' }, h('div', { class: 'stage-tag t-name' }, 'Name it'), h('div', { class: 'prose', html: c.name })));
  }

  /* "How to read this" box above an interactive tool: what you see, how to play, what to understand. */
  function guideEl(g) {
    return h('details', { class: 'reveal emb-guide', open: true },
      h('summary', null, g.title || 'How to use this (start here)'),
      h('div', { class: 'prose small' },
        h('p', { html: '<b>What you see.</b> ' + g.see }),
        h('p', null, h('b', null, 'How to play.')),
        h('ol', null, ...g.play.map(x => h('li', { html: x }))),
        h('p', { html: '<b>What to understand.</b> ' + g.keep })));
  }
  DPS.ai.guideEl = guideEl;
  DPS.ai.visual = visual;

  function visual(s) {
    if (!s) return null;
    if (s.widget && s.figure) return h('div', null, DPS.figureEl(s.figure), W[s.widget](s.opts || {}));
    if (s.widget && s.html) return h('div', null, h('div', { class: 'ai-html', html: s.html }), W[s.widget](s.opts || {}));
    if (s.widget) return W[s.widget](s.opts || {});
    if (s.figure) return DPS.figureEl(s.figure);
    if (s.html || s.bars) return h('div', { class: 'ai-html' }, s.html ? h('div', { html: s.html }) : null,
      s.bars ? bars(s.bars.map(([label, v]) => ({ label, p: Math.max(0, v), text: v.toFixed(2), hl: v > 0.8 })), { scale: 1, cls: 'wide-labels' }) : null,
      s.after ? h('div', { html: s.after }) : null);
    return null;
  }

  /* ---------- shared pieces ---------- */
  const btn = (label, fn, cls) => h('button', { type: 'button', class: 'btn btn-sm' + (cls ? ' ' + cls : ''), onclick: fn }, label);
  function bars(items, o = {}) {
    const max = o.scale || Math.max(...items.map(i => i.p), 1e-6);
    return h('div', { class: 'ai-bars' + (o.cls ? ' ' + o.cls : '') }, ...items.map(it => h(it.onclick ? 'button' : 'div',
      { class: 'ai-bar' + (it.off ? ' off' : '') + (it.hl ? ' hl' : ''), type: it.onclick ? 'button' : null, onclick: it.onclick || null },
      h('span', { class: 'ai-bar-label' }, it.label),
      h('span', { class: 'ai-bar-track' }, h('span', { class: 'ai-bar-fill', style: `width:${Math.max(0, Math.min(100, it.p / max * 100)).toFixed(1)}%` })),
      h('span', { class: 'ai-bar-val' }, it.text != null ? it.text : pct(it.p)))));
  }
  DPS.ai.bars = bars;
  const box = (...kids) => h('div', { class: 'ai-widget' }, ...kids);
  const slider = (label, min, max, step, value, fn, fmt) => {
    const out = h('output', null, fmt(value));
    const inp = h('input', { type: 'range', min, max, step, value, 'aria-label': label, oninput: e => { out.textContent = fmt(+e.target.value); fn(+e.target.value); } });
    return h('label', { class: 'ai-slider' }, h('span', null, label), inp, out);
  };
  const softmax = (zs, T) => {
    if (T <= 0) { const m = Math.max(...zs); const k = zs.indexOf(m); return zs.map((_, i) => (i === k ? 1 : 0)); }
    const m = Math.max(...zs); const e = zs.map(z => Math.exp((z - m) / T)); const s = e.reduce((a, b) => a + b, 0);
    return e.map(x => x / s);
  };
  DPS.ai.softmax = softmax;
  const pick = ps => { let r = Math.random(), i = 0; for (; i < ps.length - 1; i++) { r -= ps[i]; if (r < 0) break; } return i; };

  /* ---------- next-word prediction ---------- */
  W.nextword = o => {
    let path = [];
    const text = h('p', { class: 'nw-text', 'aria-live': 'polite' });
    const list = h('div');
    const note = h('p', { class: 'muted small' });
    const join = ws => ws.map(w => (/^[.,!?]$/.test(w) ? w : ' ' + w)).join('');
    function render() {
      const dist = o.tree[path.join('|')];
      text.innerHTML = esc(o.start) + (path.length ? `<mark>${esc(join(path))}</mark>` : '') + (dist ? ' <span class="nw-caret">\u2026?</span>' : '');
      list.innerHTML = '';
      autoBtn.disabled = !dist;
      if (!dist) { note.textContent = o.endText || 'The model would keep going. Press Start over to try a different path.'; return; }
      note.textContent = 'Tap a word to choose it yourself, or let the model take the most likely one.';
      list.append(h('p', { class: 'small-label muted' }, 'What the model thinks comes next:'),
        bars(dist.map(([w, p]) => ({ label: w, p, onclick: () => { path.push(w); render(); } }))));
    }
    const autoBtn = btn('Let the model pick', () => { const d = o.tree[path.join('|')]; if (d) { path.push(d.reduce((a, b) => (b[1] > a[1] ? b : a))[0]); render(); } }, 'btn-primary');
    const el = box(text, list, note, h('div', { class: 'btn-row' }, autoBtn, btn('Start over', () => { path = []; render(); })));
    render();
    return el;
  };

  /* ---------- toy tokenizer ---------- */
  const WORDS = ('the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us is are was were has had did said cat sat mat dog floor sofa learn learning model models language large word words text token pattern patterns design hello world code var int string class public return true false data computer machine read write program programmer question answer chat please thank thanks help coffee tea school book store shop name city good great small big very more less believe able total price order user count list item value').split(' ');
  const PIECES = ['ing', 'ed', 'er', 'ers', 'ly', 's', 'es', 'tion', 'ation', 'ization', 'ize', 'izer', 'able', 'ible', 'ness', 'ment', 'ful', 'less', 'est', 'al', 'ic', 'ist', 'ous', 'believ', 'un', 're', 'pre', 'dis', 'token', 'pattern', 'Hello', 'str', 'aw', 'berry'];
  const VOCAB = [...new Set([...WORDS.map(w => ' ' + w), ...WORDS, ' un', ' re', ' pre', ' dis', ...PIECES, ' =', ' ==', ' +', ' {', ' }', '();', ');', '(', ')', ';', '.', ',', '!', '?', ':', '#', '"', '\'', ' -', '\n'])];
  const SORTED = VOCAB.slice().sort((a, b) => b.length - a.length);
  const idOf = t => { const k = VOCAB.indexOf(t.toLowerCase()); return k >= 0 ? 100 + k : 50000 + t.codePointAt(t.length - 1); };
  function tokenize(text) {
    const out = [];
    let i = 0;
    while (i < text.length) {
      const sp = text[i] === ' ' && /\d/.test(text[i + 1] || '') ? 1 : 0;
      if (/\d/.test(text[i + sp])) { let j = i + sp; while (j < text.length && j - i - sp < 3 && /\d/.test(text[j])) j++; out.push(text.slice(i, j)); i = j; continue; }
      const low = text.slice(i, i + 16).toLowerCase();
      const v = SORTED.find(x => low.startsWith(x.toLowerCase()));
      if (v) { out.push(text.slice(i, i + v.length)); i += v.length; continue; }
      const ch = String.fromCodePoint(text.codePointAt(i));
      out.push(ch); i += ch.length;
    }
    return out;
  }
  DPS.ai.tokenize = tokenize;
  W.tokenizer = o => {
    const input = h('textarea', { class: 'tok-input', rows: 2, 'aria-label': 'Text to split into tokens', spellcheck: 'false' });
    input.value = o.text || 'Hello world! Tokenization is unbelievable.';
    const chips = h('div', { class: 'tok-chips', 'aria-live': 'polite' });
    const stats = h('div', { class: 'tok-stats' });
    let showIds = false;
    const idsBtn = btn('Show what the model receives (ids)', () => { showIds = !showIds; idsBtn.textContent = showIds ? 'Show the pieces of text' : 'Show what the model receives (ids)'; render(); });
    function render() {
      const toks = tokenize(input.value);
      chips.innerHTML = '';
      toks.forEach((t, k) => chips.append(h('span', { class: 'tok c' + (k % 5), title: `token ${k + 1}: id ${idOf(t)}` },
        showIds ? String(idOf(t)) : (t === '\n' ? '\u21B5' : t.replace(/ /g, '\u2423')))));
      const words = input.value.trim() ? input.value.trim().split(/\s+/).length : 0;
      stats.innerHTML = `<span><b>${[...input.value].length}</b> characters</span><span><b>${words}</b> words</span><span><b>${toks.length}</b> tokens</span>` +
        (words ? `<span><b>${(toks.length / words).toFixed(1)}</b> tokens per word</span>` : '');
    }
    input.addEventListener('input', render);
    const presets = (o.presets || []).map(t => h('button', { type: 'button', class: 'chip', onclick: () => { input.value = t; render(); } }, t.length > 22 ? t.slice(0, 20) + '\u2026' : t));
    render();
    return box(h('div', { class: 'chips' }, h('span', { class: 'muted small-label' }, 'Try:'), ...presets), input, chips, stats,
      h('div', { class: 'btn-row' }, idsBtn),
      h('p', { class: 'muted small' }, '\u2423 marks a space. In real tokenizers, a word usually carries the space in front of it, so \u201C\u2423cat\u201D and \u201Ccat\u201D are different tokens. This is a toy with a few hundred pieces; real ones learn 50,000 to 200,000.'));
  };

  /* ---------- embedding map ---------- */
  const EMB = [
    ['dog', 110, 90, 'a'], ['puppy', 85, 78, 'a'], ['cat', 122, 58, 'a'], ['kitten', 96, 46, 'a'],
    ['apple', -100, 96, 'f'], ['banana', -70, 112, 'f'], ['bread', -124, 62, 'f'], ['pizza', -88, 52, 'f'],
    ['car', -112, -80, 'v'], ['bus', -84, -104, 'v'], ['train', -132, -52, 'v'], ['bicycle', -66, -58, 'v'],
    ['man', 60, -100, 'p'], ['woman', 100, -60, 'p'], ['king', 90, -140, 'p'], ['queen', 130, -100, 'p']
  ];
  DPS.ai.emb = EMB;
  const cos = (a, b) => (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b));
  DPS.ai.cos = cos;
  const simWord = s => (s > 0.9 ? 'very similar' : s > 0.5 ? 'related' : s > -0.2 ? 'unrelated' : 'pointing the other way');
  let embN = 0;
  W.embedmap = o => {
    const mid = 'embah' + (++embN);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '-175 -175 350 350');
    svg.setAttribute('class', 'emb-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'A map of 16 words: animals, food, vehicles and people, each group in its own area');
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' });
    const near = h('p', { class: 'emb-out muted small' });
    let sel = [], probe = [40, 150], showMath = false;
    const Y = y => -y;
    function draw() {
      let s = `<defs><marker id="${mid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="emb-head"/></marker></defs>` +
        `<line class="emb-axis" x1="-170" y1="0" x2="170" y2="0"/><line class="emb-axis" x1="0" y1="-170" x2="0" y2="170"/>` +
        `<text class="emb-grp" x="105" y="-150">animals</text><text class="emb-grp" x="-105" y="-150">food</text><text class="emb-grp" x="-105" y="160">vehicles</text><text class="emb-grp" x="105" y="160">people</text>`;
      sel.forEach(k => { const [, x, y] = EMB[k]; s += `<line class="emb-vec" x1="0" y1="0" x2="${x}" y2="${Y(y)}" marker-end="url(#${mid})"/>`; });
      if (showMath) {
        const g = n => EMB.find(e => e[0] === n);
        const [k, m, w] = [g('king'), g('man'), g('woman')];
        const r = [k[1] - m[1] + w[1], k[2] - m[2] + w[2]];
        s += `<line class="emb-vec math" x1="${k[1]}" y1="${Y(k[2])}" x2="${k[1] - m[1]}" y2="${Y(k[2] - m[2])}" marker-end="url(#${mid})"/>` +
          `<line class="emb-vec math" x1="${k[1] - m[1]}" y1="${Y(k[2] - m[2])}" x2="${r[0]}" y2="${Y(r[1])}" marker-end="url(#${mid})"/>` +
          `<circle class="emb-res" cx="${r[0]}" cy="${Y(r[1])}" r="9"/>`;
      }
      EMB.forEach(([w, x, y, g], k) => {
        s += `<g class="emb-pt g-${g}${sel.includes(k) ? ' on' : ''}" data-k="${k}" tabindex="0" role="button" aria-label="${w}"><circle cx="${x}" cy="${Y(y)}" r="6"/><text x="${x}" y="${Y(y) - 10}">${w}</text></g>`;
      });
      s += `<g class="emb-probe" tabindex="0" role="slider" aria-label="Draggable question mark: move it with the arrow keys"><circle cx="${probe[0]}" cy="${Y(probe[1])}" r="13"/><text x="${probe[0]}" y="${Y(probe[1]) + 5}">?</text></g>`;
      svg.innerHTML = s;
      if (sel.length === 2) {
        const a = EMB[sel[0]], b = EMB[sel[1]], c = cos([a[1], a[2]], [b[1], b[2]]);
        const ang = Math.round(Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI);
        const meaning = c > 0.9 ? 'The two arrows point almost the same way, so the model treats these words as close in meaning.'
          : c > 0.5 ? 'The arrows point in roughly the same direction: related, but not the same kind of thing.'
          : c > -0.2 ? 'The arrows are close to a right angle: as far as the model is concerned, these words have little to do with each other.'
          : 'The arrows point to opposite sides. In this tiny 2-number toy that just means “unrelated”; real models rarely go this low.';
        out.innerHTML = `<b>${a[0]}</b> (${a[1]}, ${a[2]}) and <b>${b[0]}</b> (${b[1]}, ${b[2]}): similarity <b>${c.toFixed(2)}</b>, ${simWord(c)}. The angle between the arrows is about ${ang}°. ${meaning}`;
      } else if (sel.length === 1) { const e = EMB[sel[0]]; out.innerHTML = `<b>${e[0]}</b> is stored as two numbers: <b>(${e[1]}, ${e[2]})</b>, that is, ${Math.abs(e[1])} steps ${e[1] >= 0 ? 'right' : 'left'} and ${Math.abs(e[2])} steps ${e[2] >= 0 ? 'up' : 'down'} from the center. Those two numbers are its embedding. Tap a second word to compare.`; }
      else out.innerHTML = showMath ? '<b>king \u2212 man + woman</b> lands right on <b>queen</b>. The step from man to woman is the same arrow as the step from king to queen.' : 'Tap two words to compare them.';
      const ranked = EMB.map(e => [e[0], cos(probe, [e[1], e[2]])]).sort((a, b) => b[1] - a[1]).slice(0, 3);
      near.innerHTML = 'The purple <b>?</b> is closest in meaning to: ' + ranked.map(([w, c]) => `<b>${w}</b> (${c.toFixed(2)})`).join(', ') + '. Drag it into another group and watch the list change.';
    }
    const ptFromEvent = e => { const m = svg.getScreenCTM().inverse(); const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(m); return [Math.max(-165, Math.min(165, q.x)), Math.max(-165, Math.min(165, -q.y))]; };
    let dragging = false;
    svg.addEventListener('pointerdown', e => {
      if (e.target.closest('.emb-probe')) { dragging = true; svg.setPointerCapture(e.pointerId); e.preventDefault(); return; }
      const g = e.target.closest('.emb-pt');
      if (g) toggle(+g.dataset.k);
    });
    svg.addEventListener('pointermove', e => { if (dragging) { probe = ptFromEvent(e); if (Math.hypot(...probe) < 8) probe = [8, 8]; draw(); } });
    svg.addEventListener('pointerup', () => { dragging = false; });
    svg.addEventListener('keydown', e => {
      const g = e.target.closest('.emb-pt');
      if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(+g.dataset.k); return; }
      if (e.target.closest('.emb-probe')) {
        const d = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[e.key];
        if (d) { e.preventDefault(); probe = [probe[0] + d[0], probe[1] + d[1]]; draw(); svg.querySelector('.emb-probe').focus(); }
      }
    });
    function toggle(k) { showMath = false; sel = sel.includes(k) ? sel.filter(x => x !== k) : sel.length >= 2 ? [k] : [...sel, k]; draw(); const f = svg.querySelector(`.emb-pt[data-k="${k}"]`); if (f) f.focus(); }
    draw();
    const pair = (a, b) => { showMath = false; sel = [EMB.findIndex(e => e[0] === a), EMB.findIndex(e => e[0] === b)]; draw(); };
    const guide = o.math ? null : h('details', { class: 'reveal emb-guide', open: true },
      h('summary', null, 'How to read this map (start here)'),
      h('div', { class: 'prose small', html: `<p><b>What you see.</b> Each dot is one word. Its place on the map is given by just <b>two numbers</b>: how far right or left, and how far up or down from the center. Those two numbers <em>are</em> the word’s embedding in this toy. The colors only help your eye: orange animals, green food, blue vehicles, pink people. The model itself knows nothing about colors or group names.</p>
<p><b>How to play.</b></p><ol><li>Tap one word: you see its two numbers and an arrow from the center to it.</li><li>Tap a second word: a second arrow appears, and below the map you get their <b>similarity</b>, a number from −1 to 1.</li><li>Drag the purple <b>?</b> anywhere: it is a new “meaning”, and the text under the map lists the words closest to it.</li></ol>
<p><b>What to understand.</b> Words used in similar sentences get similar numbers, so they end up as neighbors, pointing the same way from the center. The smaller the angle between two arrows, the higher the similarity. That is all “meaning as numbers” is: closeness on a map. A search engine that works by meaning does exactly this: it finds the dots nearest to your question’s dot.</p>` }));
    const tries = o.math ? null : h('div', { class: 'chips' }, h('span', { class: 'muted small-label' }, 'Try these pairs:'),
      ...[['dog', 'puppy'], ['apple', 'banana'], ['dog', 'apple'], ['dog', 'car']].map(([a, b]) => h('button', { type: 'button', class: 'chip', onclick: () => pair(a, b) }, `${a} + ${b}`)));
    return box(guide, tries, h('div', { class: 'emb-wrap' }, svg), out, near,
      h('div', { class: 'btn-row' }, o.math ? btn('Try king \u2212 man + woman', () => { sel = []; showMath = true; draw(); }) : null, btn('Clear', () => { sel = []; showMath = false; draw(); })),
      h('p', { class: 'muted small' }, 'Why only two numbers? So the map fits on a screen. A real model gives every word hundreds or thousands of numbers, a map with that many directions. You can\u2019t draw it, but the idea is the same: neighbors in meaning are neighbors on the map. With only two numbers some groups are forced onto opposite sides, which is why a few pairs score below zero here.'));
  };

  /* ---------- attention ---------- */
  W.attention = o => {
    const versions = o.versions;
    let v = 0, focus = o.focus;
    const words = h('div', { class: 'att-words' });
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' });
    const rowFor = (ws, i) => {
      const custom = versions[v].rows[ws[i]];
      if (custom) return ws.map(w => custom[w] || 0.01);
      const r = ws.map((_, j) => Math.exp(-Math.abs(i - j) * 0.9) * (i === j ? 1.6 : 1));
      return r;
    };
    function render() {
      const ws = versions[v].words;
      const raw = rowFor(ws, focus), s = raw.reduce((a, b) => a + b, 0), wts = raw.map(x => x / s);
      words.innerHTML = '';
      ws.forEach((w, j) => {
        const on = j === focus;
        words.append(h('button', { type: 'button', class: 'att-w' + (on ? ' focus' : ''), style: on ? null : `--w:${Math.min(1, wts[j] * 1.8).toFixed(2)}`, 'aria-pressed': on, 'aria-label': `${w}: ${pct(wts[j])} of the attention`, onclick: () => { focus = j; render(); } },
          h('span', { class: 'att-txt' }, w), h('span', { class: 'att-pct' }, on ? 'looking' : pct(wts[j]))));
      });
      const best = wts.map((x, j) => [x, j]).filter(([, j]) => j !== focus).sort((a, b) => b[0] - a[0])[0];
      out.innerHTML = `While reading <b>${esc(ws[focus])}</b>, the model pays the most attention to <b>${esc(ws[best[1]])}</b> (${pct(best[0])}).` + (versions[v].note && ws[focus] === o.key ? ' ' + versions[v].note : '');
    }
    const swap = btn(o.swapLabel, () => { v = 1 - v; render(); }, 'btn-primary');
    render();
    return box(words, out, h('div', { class: 'btn-row' }, swap),
      h('p', { class: 'muted small' }, 'Tap any word to see where it looks. Darker means more attention. The numbers are illustrative: a real model has many attention \u201Cheads\u201D in every layer, each looking for something different.'));
  };

  /* Q, K, V on a 3-word example, computed live. */
  W.attentionMath = () => {
    const words = ['the', 'cat', 'sat'];
    const Q = [[1, 0], [1, 1], [0, 2]], K = [[1, 0], [0, 2], [1, 1]], V = [[1, 0], [0, 1], [0.5, 0.5]];
    const d = 2, dot = (a, b) => a[0] * b[0] + a[1] * b[1];
    const S = Q.map(q => K.map(k => dot(q, k)));
    const Ss = S.map(r => r.map(x => x / Math.sqrt(d)));
    const A = Ss.map(r => softmax(r, 1));
    const O = A.map(r => [0, 1].map(c => r.reduce((s, w, j) => s + w * V[j][c], 0)));
    const f = x => (Number.isInteger(x) ? String(x) : x.toFixed(2));
    const vec = v => `[${v.map(f).join(', ')}]`;
    const tbl = (title, rows, cols, cell) => h('div', { class: 'table-scroll' }, h('table', { class: 'notation am' },
      h('caption', null, title),
      h('thead', null, h('tr', null, h('th', null, ''), ...cols.map(c => h('th', null, c)))),
      h('tbody', null, ...rows.map((r, i) => h('tr', null, h('th', null, words[i]), ...r.map((x, j) => h('td', { class: cell ? cell(x, i, j) : null }, typeof x === 'string' ? x : f(x))))))));
    return box(
      tbl('Each word starts with three small vectors', words.map((_, i) => [vec(Q[i]), vec(K[i]), vec(V[i])]), ['Query Q', 'Key K', 'Value V']),
      tbl('Step 1 \u00B7 score = Q \u00B7 K (how well my question matches your label)', S, words),
      tbl('Step 2 \u00B7 divide by \u221Ad = \u221A2 \u2248 1.41 (keeps numbers tame)', Ss, words),
      tbl('Step 3 \u00B7 softmax each row (weights that add up to 1)', A, words, x => (x > 0.5 ? 'am-hi' : null)),
      tbl('Step 4 \u00B7 output = weights \u00D7 V (a blend of the values)', O.map(o => [vec(o)]), ['new vector']),
      h('p', { class: 'muted small' }, 'Read the \u201Csat\u201D row in step 3: it puts most of its weight on \u201Ccat\u201D. In a sentence, the verb has found who did the sitting.'));
  };

  /* ---------- context window ---------- */
  W.context = o => {
    const msgs = o.messages, reserve = o.reserve || 20;
    let size = o.start || 120;
    const list = h('div', { class: 'ctx-list' });
    const meter = h('div', { class: 'ctx-meter' }, h('span'));
    const info = h('p', { class: 'muted small', 'aria-live': 'polite' });
    const reply = h('div', { class: 'ctx-reply', 'aria-live': 'polite' });
    function render() {
      let used = reserve; const inside = new Set();
      for (let k = msgs.length - 1; k >= 0; k--) { if (used + msgs[k].t > size) break; used += msgs[k].t; inside.add(k); }
      list.innerHTML = '';
      msgs.forEach((m, k) => list.append(h('div', { class: `ctx-msg ${m.r}${inside.has(k) ? '' : ' out'}` },
        h('span', { class: 'ctx-who' }, m.r === 'user' ? 'You' : 'Model'), h('span', { class: 'ctx-text' }, m.text), h('span', { class: 'ctx-t' }, inside.has(k) ? `${m.t} tokens` : 'outside the window'))));
      meter.firstChild.style.width = Math.min(100, used / size * 100) + '%';
      info.textContent = `Window: ${size} tokens. Used: ${used} (including ${reserve} kept free for the reply). Messages that do not fit are simply not sent to the model.`;
      const ok = inside.has(o.keyMsg);
      reply.className = 'ctx-reply ' + (ok ? 'good' : 'bad');
      reply.innerHTML = `<b>Model:</b> ${esc(ok ? o.good : o.bad)}<br><span class="small">${ok ? o.goodNote : o.badNote}</span>`;
    }
    render();
    return box(slider('Context window size', o.min || 40, o.max || 260, 10, size, v => { size = v; render(); }, v => v + ' tokens'), meter, info,
      h('p', { class: 'small-label muted' }, 'The model\u2019s answer to the last question:'), reply, h('p', { class: 'small-label muted' }, 'What gets sent, oldest first:'), list);
  };

  /* ---------- temperature and top-p ---------- */
  W.sampling = o => {
    const toks = o.tokens.map(t => t[0]), zs = o.tokens.map(t => t[1]);
    let T = o.T != null ? o.T : 1, P = 1;
    const barsBox = h('div'), samples = h('p', { class: 'samp-out', 'aria-live': 'polite' }), table = h('div');
    const probs = () => {
      const p = softmax(zs, T);
      if (!o.topP || P >= 1) return { p, keep: p.map(() => true) };
      const order = p.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]);
      const keep = p.map(() => false); let c = 0;
      for (const [x, i] of order) { keep[i] = true; c += x; if (c >= P) break; }
      const s = p.reduce((a, x, i) => a + (keep[i] ? x : 0), 0);
      return { p: p.map((x, i) => (keep[i] ? x / s : 0)), keep };
    };
    function render() {
      const { p, keep } = probs();
      barsBox.innerHTML = '';
      barsBox.append(bars(toks.map((t, i) => ({ label: t, p: p[i], off: !keep[i], text: keep[i] ? null : 'cut' })), { scale: 1 }));
      if (o.table) {
        table.innerHTML = '';
        table.append(h('div', { class: 'table-scroll' }, h('table', { class: 'notation am' },
          h('thead', null, h('tr', null, h('th', null, 'word'), h('th', null, 'score z'), h('th', null, 'z \u00F7 T'), h('th', null, 'e^(z\u00F7T)'), h('th', null, 'share p'))),
          h('tbody', null, ...toks.map((t, i) => h('tr', null, h('th', null, t), h('td', null, zs[i].toFixed(1)),
            h('td', null, T > 0 ? (zs[i] / T).toFixed(2) : '\u2014'), h('td', null, T > 0 ? Math.exp(zs[i] / T).toFixed(2) : '\u2014'), h('td', null, pct(p[i])))))),
          h('p', { class: 'muted small' }, T > 0 ? `Add up the e^(z\u00F7T) column and divide each entry by the total: that is the share column. (The bars above are computed the same way.)` : 'At T = 0 there is nothing to divide: the model simply takes the highest score.')));
      }
    }
    const sample = () => { const { p } = probs(); const got = Array.from({ length: 10 }, () => toks[pick(p)]); samples.innerHTML = `<b>10 tries:</b> ${got.map(esc).join(', ')}`; };
    render();
    return box(h('p', { class: 'nw-text' }, o.prompt, ' ', h('span', { class: 'nw-caret' }, '___')),
      slider('Temperature', 0, 2, 0.1, T, v => { T = v; render(); samples.textContent = ''; }, v => (v === 0 ? '0 (always the top word)' : v.toFixed(1))),
      o.topP ? slider('Top-p', 0.1, 1, 0.05, 1, v => { P = v; render(); samples.textContent = ''; }, v => (v >= 1 ? '1.0 (keep all)' : v.toFixed(2))) : null,
      barsBox, o.table ? table : null,
      o.noSample ? null : h('div', { class: 'btn-row' }, btn('Generate 10 times', sample, 'btn-primary')), samples);
  };

  /* ---------- gradient descent on a hill ---------- */
  W.descent = () => {
    const f = w => 0.12 * (w - 6.5) ** 2 + 0.45 * Math.sin(1.7 * w) + 1.2;
    const df = w => (f(w + 1e-4) - f(w - 1e-4)) / 2e-4;
    const X = w => 20 + w * 32, Yp = l => 200 - l * 30;
    let w = 0.8, lr = 0.5, n = 0, timer = null, trail = [];
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 360 220'); svg.setAttribute('class', 'gd-svg'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'A curve of the error against one knob, with a ball that rolls down it');
    const info = h('p', { class: 'emb-out', 'aria-live': 'polite' });
    let curve = '';
    for (let k = 0; k <= 100; k++) { const ww = k / 10; curve += `${k ? 'L' : 'M'}${X(ww).toFixed(1)},${Yp(f(ww)).toFixed(1)}`; }
    function draw(msg) {
      const off = w < 0 || w > 10;
      const bw = Math.max(0, Math.min(10, w));
      svg.innerHTML = `<path class="gd-curve" d="${curve}"/>` + `<line class="emb-axis" x1="20" y1="205" x2="345" y2="205"/>` +
        `<text class="gd-lab" x="345" y="218" text-anchor="end">knob setting \u2192</text><text class="gd-lab" x="22" y="14">error \u2191</text>` +
        trail.map(t => `<circle class="gd-trail" cx="${X(t).toFixed(1)}" cy="${Yp(f(t)).toFixed(1)}" r="3"/>`).join('') +
        `<circle class="gd-ball${off ? ' off' : ''}" cx="${X(bw).toFixed(1)}" cy="${(Yp(f(bw)) - 8).toFixed(1)}" r="8"/>`;
      info.innerHTML = msg || (off ? '<b>Overshot!</b> The step was so big the ball flew off the hill. Lower the step size and press Start over.' :
        `Step ${n}. Error: <b>${f(w).toFixed(2)}</b>. Slope here: ${df(w) > 0 ? 'uphill to the right, so move left' : 'uphill to the left, so move right'}.`);
    }
    const step = () => { if (w < 0 || w > 10) return stop(); trail.push(w); w = w - lr * df(w); n++; draw(); };
    const stop = () => { clearInterval(timer); timer = null; };
    const run = () => { stop(); let k = 0; timer = setInterval(() => { step(); if (++k >= 25 || w < 0 || w > 10) stop(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 140); };
    const reset = start => { stop(); w = start; n = 0; trail = []; draw(); };
    draw('Press Step to take one step downhill, or Run for 25 steps.');
    return box(h('div', { class: 'emb-wrap' }, svg), info,
      slider('Step size (learning rate)', 0.1, 6, 0.1, lr, v => { lr = v; }, v => v.toFixed(1)),
      h('div', { class: 'btn-row' }, btn('Step', step, 'btn-primary'), btn('Run', run), btn('Start over', () => reset(0.8)), btn('Start on the right', () => reset(9.6))));
  };

  /* ---------- hallucination: what the model "knows" ---------- */
  W.confidence = o => {
    let k = 0;
    const tabs = h('div', { class: 'chips' });
    const body = h('div', { 'aria-live': 'polite' });
    function render() {
      tabs.innerHTML = '';
      o.cases.forEach((c, i) => tabs.append(h('button', { type: 'button', class: 'chip' + (i === k ? ' on' : ''), 'aria-pressed': i === k, onclick: () => { k = i; render(); } }, c.label)));
      const c = o.cases[k];
      body.innerHTML = '';
      body.append(h('p', { class: 'nw-text' }, h('b', null, 'You: '), c.q),
        h('p', { class: 'small-label muted' }, c.distLabel || 'What the model thinks the key word of the answer is:'),
        bars(c.dist.map(([w, p]) => ({ label: w, p })), { scale: 1 }),
        h('p', { class: 'nw-text' }, h('b', null, 'Model: '), c.a),
        h('details', { class: 'reveal' }, h('summary', null, 'Check the facts'), h('p', { html: c.truth })));
    }
    render();
    return box(tabs, body);
  };

  /* ---------- mixture of experts ---------- */
  W.moe = o => {
    let k = 0;
    const toks = h('div', { class: 'att-words' });
    const grid = h('div', { class: 'moe-grid' });
    const out = h('p', { class: 'muted small', 'aria-live': 'polite' });
    function render() {
      toks.innerHTML = '';
      o.tokens.forEach(([t], i) => toks.append(h('button', { type: 'button', class: 'att-w' + (i === k ? ' focus' : ''), 'aria-pressed': i === k, onclick: () => { k = i; render(); } }, h('span', { class: 'att-txt' }, t))));
      const [, picks] = o.tokens[k];
      grid.innerHTML = '';
      for (let e = 1; e <= 8; e++) {
        const w = picks[e];
        grid.append(h('div', { class: 'moe-e' + (w ? ' on' : '') }, h('b', null, 'Expert ' + e), h('span', null, w ? `works: ${pct(w)}` : 'resting')));
      }
      out.textContent = `For \u201C${o.tokens[k][0]}\u201D the router woke up 2 of the 8 experts. The other 6 did no work, which is what makes the model cheap to run for its size.`;
    }
    render();
    return box(h('p', { class: 'small-label muted' }, 'Tap a token to see which experts the router picks:'), toks, h('div', { class: 'moe-router' }, 'Router \u2193'), grid, out);
  };

  /* ---------- diffusion: from noise to picture ---------- */
  W.diffusion = o => {
    const art = o.art, n = art.length, m = art[0].length;
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const noise = art.map(r => [...r].map(() => rnd()));
    const grid = h('div', { class: 'dif-grid', style: `grid-template-columns:repeat(${m},1fr)`, role: 'img', 'aria-label': 'A small picture that slowly appears out of random noise' });
    const cells = [];
    art.forEach(r => [...r].forEach(() => { const c = h('span'); cells.push(c); grid.append(c); }));
    const pal = { '.': [247, 248, 252], '#': [79, 70, 229], 'r': [225, 29, 72], 'g': [22, 163, 74], 'y': [245, 158, 11], 'b': [14, 165, 233] };
    const label = h('p', { class: 'muted small', 'aria-live': 'polite' });
    let step = 10, timer = null;
    function render() {
      const a = step / 10;
      let i = 0;
      art.forEach((r, y) => [...r].forEach((ch, x) => {
        const c = pal[ch] || pal['.'], g = noise[y][x] * 255;
        cells[i++].style.background = `rgb(${c.map(v => Math.round(v * (1 - a) + g * a)).join(',')})`;
      }));
      label.textContent = step === 10 ? 'Step 10: pure noise. The prompt says: \u201Ca small house under the sun\u201D.' : step === 0 ? 'Step 0: the finished picture.' : `Step ${step}: the model removed a little more noise, guided by the prompt.`;
      sl.querySelector('input').value = step; sl.querySelector('output').textContent = String(step);
    }
    const sl = slider('Noise left', 0, 10, 1, 10, v => { step = v; render(); }, v => String(v));
    const play = () => { clearInterval(timer); step = 10; render(); timer = setInterval(() => { step--; render(); if (step <= 0) clearInterval(timer); }, 320); };
    render();
    return box(h('div', { class: 'dif-wrap' }, grid), label, sl, h('div', { class: 'btn-row' }, btn('Denoise step by step', play, 'btn-primary')));
  };

  /* ---------- reveal two answers ---------- */
  W.think = o => {
    const out = h('div', { class: 'two-col think' },
      h('div', { class: 'think-col bad' }, h('h4', null, 'Answer straight away'), h('p', { html: o.fast })),
      h('div', { class: 'think-col good' }, h('h4', null, 'Think first, then answer'), h('ol', null, ...o.steps.map(s => h('li', { html: s }))), h('p', { html: o.slow })));
    out.hidden = true;
    const b = btn('Show both answers', () => { out.hidden = !out.hidden; b.textContent = out.hidden ? 'Show both answers' : 'Hide the answers'; }, 'btn-primary');
    return box(h('p', { class: 'nw-text' }, h('b', null, 'Question: '), o.q), h('p', { class: 'muted small' }, 'Try it yourself first, in your head, quickly.'), h('div', { class: 'btn-row' }, b), out);
  };
})();
