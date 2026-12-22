/* The Practice tab: short exercises between reading a page and its quiz, from easy to hard.
   The content of a page is in js/practice/<page id>.js: DPS.practice['strategy'] = [step, step, ...].
   Kinds of steps:
     draw      connect boxes with the right arrows: { task, missing: [edge ids], why?: { edge id: text }, code? }.
               The diagram is `uml`, or the structure of the page (principle.uml) when `uml` is left out.
               Other diagrams than class diagrams bring a palette of [key, label, edge type]; an edge names its
               key in `pick`, and `both` when it has no direction. For the structure of the page, `picks`
               gives the keys instead: { edge id: [key, hint] }.
     sequence  send the messages in the right order: { task, lifelines: [[id, name]], messages: [[from, to, text, 'reply'?]], hint }
     sort      put every item in its group: { task, groups: [[key, label]], items: [[html, key, why]] }
     order     tap what comes next: { task, items: [[html, hint that leads to it]] }
     timeline  draw the line of a timing diagram, one stretch of time after the other: { task, name, states: [top, ..., bottom],
               unit, items: [[from, to, state, hint]] }
     circuit   build a quantum circuit until its state is the goal: { task, qubits, start?: [gate, ...], palette: ['H', 'CNOT', ...],
               solution: [gate, ...] }. A gate is [name, qubit] or [name, control, ..., target]; see GATE_SIZE.
     gaps      complete C#: { task, code with [[answer|other answer]], hints: [one per gap] }; notation: true when it is
               not code (UML, a prompt, a sum), qsharp: true when it is Q#. With bank: [wrong words] the answers are
               tapped from a list of words instead of typed.
     write     write C#: { task, given?, start, checks: [[what, regex, hint]], solution }
   The app has no compiler, so a write step looks for the parts of the answer in the text (see clean()).
   Other correct answers exist: the learner can always open a solution, compare, and mark the step as done.
   tools/check-exercises.mjs checks the content, and compiles all of its C# when given --emit. */
window.DPS = window.DPS || {};
DPS.practice = DPS.practice || {};

(function () {
  const h = (...a) => DPS.h(...a);
  const btn = (label, onclick, cls) => h('button', { type: 'button', class: 'btn' + (cls ? ' ' + cls : ''), onclick }, label);

  const TITLES = { draw: 'Draw it', sequence: 'Draw it', sort: 'Sort them', order: 'Put them in order', timeline: 'Draw it', circuit: 'Build the circuit', gaps: 'Fill the gaps', write: 'Write it yourself' };
  const titleOf = s => s.title || TITLES[s.kind];

  /* ---------- drawing: arrows between boxes ---------- */
  /* What the learner picks, and the kinds of edge it stands for. "Keeps" covers association and aggregation:
     both are a field in C#, and the diagram then shows the exact one. */
  const ARROWS = {
    inherit: ['inherits from', ['inherit'], 'Think about what the arrow points at: a base class.'],
    realize: ['implements', ['realize'], 'Think about what the arrow points at: an interface.'],
    keep: ['keeps (a field)', ['assoc', 'aggregate', 'compose'], 'One of the two stores the other in a field.'],
    dep: ['uses or creates', ['dep'], 'It is used for a moment and not stored in a field.']
  };
  /* The diagram of a draw step. */
  function diagram(step, p) {
    const uml = step.uml || (p.principle && p.principle.uml);
    if (!uml || !step.picks) return uml;
    return { ...uml, edges: uml.edges.map(e => (step.picks[e.id] ? { ...e, pick: step.picks[e.id][0], hint: step.picks[e.id][1] } : e)) };
  }
  const SAMPLE = { inherit: 'inherit', realize: 'realize', keep: 'assoc', dep: 'dep' };

  function drawing(step, p, done) {
    const uml = diagram(step, p);
    const palette = step.palette || Object.entries(ARROWS).map(([k, [label]]) => [k, label, SAMPLE[k]]);
    const keyOf = e => e.pick || Object.keys(ARROWS).find(k => ARROWS[k][1].includes(e.type || 'assoc'));
    const nameOf = id => { const n = uml.nodes.find(x => x.id === id); return n.say || n.title; };
    const missing = step.missing.map(id => uml.edges.find(e => e.id === id));
    const drawn = new Set();
    let arrow = palette.length === 1 ? palette[0][0] : null, from = null, wrong = null; // nothing to choose when there is one arrow

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'diagram uml pr-draw');
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', 'Diagram to complete');
    const say = h('p', { class: 'feedback', 'aria-live': 'polite' });
    const tell = (html, cls) => { say.className = 'feedback ' + (cls || ''); say.innerHTML = html; };
    const arrows = h('div', { class: 'pr-arrows', role: 'group', 'aria-label': 'Arrows' }, ...palette.map(([k, label, type]) => {
      const b = h('button', { type: 'button', class: 'pr-arrow', 'data-k': k, 'aria-pressed': 'false', onclick: () => { arrow = k; from = null; wrong = null; show(); prompt(); } }, sample(type), h('span', null, label));
      return b;
    }));

    function prompt() {
      if (!arrow) return tell('<b>1.</b> Choose an arrow. <b>2.</b> Tap the box where it starts. <b>3.</b> Tap the box where it points.');
      const label = palette.find(x => x[0] === arrow)[1];
      tell(from ? `<b>${DPS.esc(nameOf(from))}</b> \u2192 ? Now tap the box the arrow points at.` : `\u201C${DPS.esc(label)}\u201D: tap the box where the arrow starts.`);
    }
    function show(focus) {
      const edges = uml.edges.filter(e => !step.missing.includes(e.id) || drawn.has(e.id));
      if (wrong) edges.push(wrong);
      DPS.renderUml(svg, { ...uml, edges }, { nodes: from ? [from] : [], edges: [...drawn] });
      arrows.querySelectorAll('button').forEach(b => { const on = b.dataset.k === arrow; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      svg.querySelectorAll('.uml-node').forEach(g => {
        const id = g.dataset.id;
        g.setAttribute('tabindex', '0');
        g.setAttribute('role', 'button');
        g.setAttribute('aria-label', nameOf(id));
        g.addEventListener('click', () => tap(id));
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(id); } });
        if (id === focus) g.focus({ preventScroll: true });
      });
      count.textContent = `${drawn.size} of ${missing.length} drawn`;
    }
    function tap(id) {
      if (drawn.size === missing.length) return;
      wrong = null;
      if (!arrow) { tell('Choose an arrow first, then tap this box again.'); return; }
      if (!from) { from = id; show(id); prompt(); return; }
      const a = from, b = id, open = missing.filter(e => !drawn.has(e.id));
      from = null;
      const hit = open.find(e => ((e.from === a && e.to === b) || (e.both && e.from === b && e.to === a)) && keyOf(e) === arrow);
      if (hit) {
        drawn.add(hit.id);
        show(id);
        const why = (step.why && step.why[hit.id]) || `${nameOf(a)} ${step.palette ? '\u2192' : ARROWS[arrow][0]} ${nameOf(b)}.`;
        tell(`<b>Yes.</b> ${why}`, 'ok');
        if (drawn.size === missing.length) { tell(`<b>Yes.</b> ${why} The drawing is complete.`, 'ok'); done(); }
        return;
      }
      const same = open.find(e => e.from === a && e.to === b), back = open.find(e => e.from === b && e.to === a);
      const type = palette.find(x => x[0] === arrow)[2];
      if (a !== b) wrong = { id: 'wrong', from: a, to: b, type, cls: 'is-wrong' };
      show(id);
      tell(same ? `<b>Almost.</b> These two are connected, but with another arrow. ${same.hint || (step.palette ? '' : ARROWS[keyOf(same)][2])}`
        : back ? '<b>Almost.</b> These two are connected, but the arrow goes the other way. Start from the other box.'
        : uml.edges.some(e => e.from === a && e.to === b && !open.includes(e)) ? 'That arrow is already in the diagram. Look for one that is missing.'
        : `<b>Not this one.</b> The task doesn\u2019t ask for an arrow from ${DPS.esc(nameOf(a))} to ${DPS.esc(nameOf(b))}. Read it again, one sentence at a time.`, 'bad');
    }
    const count = h('span', { class: 'muted small' });
    const reveal = btn('Show me the next arrow', () => {
      const e = missing.find(x => !drawn.has(x.id));
      if (!e) return;
      arrow = keyOf(e); from = null; wrong = null;
      show();
      tell(`Choose \u201C${DPS.esc(palette.find(x => x[0] === arrow)[1])}\u201D (done for you), tap <b>${DPS.esc(nameOf(e.from))}</b>, then tap <b>${DPS.esc(nameOf(e.to))}</b>.`);
    });
    show();
    prompt();
    return h('div', null, step.code ? readCode(step.code) : null, arrows, h('div', { class: 'diagram-scroll' }, svg), say, h('div', { class: 'btn-row' }, reveal, count));
  }
  function sample(type) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const big = type === 'ball' || type === 'socket', H = big ? 34 : 14, y = H / 2 - 5; // these two are drawn past the end of the line
    svg.setAttribute('width', '46'); svg.setAttribute('height', H); svg.setAttribute('aria-hidden', 'true');
    DPS.renderUml(svg, { width: 46, height: H, nodes: [{ id: 'a', x: -9, y, w: 10, h: 10, title: '' }, { id: 'b', x: big ? 17 : 45, y, w: 10, h: 10, title: '' }], edges: [{ id: 'e', from: 'a', to: 'b', type }] }, {});
    svg.querySelector('.nodes').remove();
    return svg;
  }

  /* ---------- drawing: a sequence of messages ---------- */
  function sequence(step, p, done) {
    const K = DPS.uk, W = Math.max(330, step.lifelines.length * 170), top = 12, rowH = 42;
    const x = Object.fromEntries(step.lifelines.map(([id], i) => [id, (W / step.lifelines.length) * (i + 0.5)]));
    const name = Object.fromEntries(step.lifelines);
    const H = top + 60 + step.messages.length * rowH;
    let at = 0, chosen = null, from = null;
    const box = h('div', { class: 'diagram-scroll' });
    const say = h('p', { class: 'feedback', 'aria-live': 'polite' });
    const tell = (html, cls) => { say.className = 'feedback ' + (cls || ''); say.innerHTML = html; };
    const order = step.messages.map((_, i) => i).sort((a, b) => step.messages[a][2].localeCompare(step.messages[b][2]));
    const list = h('div', { class: 'pr-arrows', role: 'group', 'aria-label': 'Messages' });
    const count = h('span', { class: 'muted small' });
    const start = () => tell(at ? '' : '<b>1.</b> Choose the message that comes first. <b>2.</b> Tap who sends it. <b>3.</b> Tap who receives it.');
    function show(focus) {
      let s = step.lifelines.map(([id, n]) => `<g class="pr-life${from === id ? ' cur' : ''}" data-id="${id}" tabindex="0" role="button" aria-label="${DPS.esc(n)}"><rect x="${x[id] - 75}" y="0" width="150" height="${H}" fill="transparent"/>${K.lifeline(null, x[id], top, H - 6, n)}</g>`).join('');
      s += `<g style="pointer-events:none">${step.messages.slice(0, at).map(([a, b, t, kind], i) => K.msg(null, x[a], x[b], top + 66 + i * rowH, t, { kind: kind || 'sync' })).join('')}</g>`;
      box.innerHTML = DPS.figSvg({ w: W, h: H, svg: s, title: 'Sequence diagram to complete' });
      const svg = box.querySelector('svg');
      svg.setAttribute('role', 'group');
      svg.setAttribute('aria-label', 'Sequence diagram to complete');
      svg.querySelectorAll('.pr-life').forEach(g => {
        const id = g.dataset.id;
        g.addEventListener('click', () => tap(id));
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(id); } });
        if (id === focus) g.focus({ preventScroll: true });
      });
      list.replaceChildren(...order.filter(i => i >= at).map(i => h('button', { type: 'button', class: 'pr-arrow' + (i === chosen ? ' on' : ''), 'aria-pressed': i === chosen, onclick: () => { chosen = i; from = null; show(); tell(`<code>${DPS.esc(step.messages[i][2])}</code>: tap who sends it.`); } }, h('code', null, step.messages[i][2]), step.messages[i][3] === 'reply' ? h('small', { class: 'muted' }, 'reply') : null)));
      count.textContent = `${at} of ${step.messages.length} sent`;
    }
    function tap(id) {
      if (at === step.messages.length) return;
      if (chosen == null) { tell('Choose a message first.'); return; }
      if (from == null) { from = id; show(id); tell(`<b>${DPS.esc(name[id])}</b> sends <code>${DPS.esc(step.messages[chosen][2])}</code>. Tap who receives it.`); return; }
      const m = step.messages[chosen], next = step.messages[at], a = from;
      from = null;
      if (m[2] !== next[2]) { show(id); return tell('<b>Not yet.</b> Something else has to happen before this message. Which one can be sent now?', 'bad'); }
      if (m[0] !== a || m[1] !== id) {
        show(id);
        return tell(m[0] === id && m[1] === a ? '<b>Almost.</b> The right message, but it goes the other way.' : `<b>Almost.</b> It is the right moment for this message, but not between these two. ${m[3] === 'reply' ? 'A reply goes back to whoever asked.' : 'A call goes to the object that has the method.'}`, 'bad');
      }
      at++; chosen = null;
      show(id);
      if (at === step.messages.length) { tell('<b>Yes.</b> The diagram is complete. Read it from top to bottom, like a story.', 'ok'); done(); } else tell('<b>Yes.</b> What happens next?', 'ok');
    }
    show();
    start();
    return h('div', null, step.code ? readCode(step.code) : null, list, box, say, h('div', { class: 'btn-row' }, btn('Show me the next message', () => {
      const m = step.messages[at];
      if (!m) return;
      chosen = at; from = null; show();
      tell(`<code>${DPS.esc(m[2])}</code> comes next (chosen for you). Tap <b>${DPS.esc(name[m[0]])}</b>, then tap <b>${DPS.esc(name[m[1]])}</b>.`);
    }), count));
  }

  /* ---------- tapping: groups and order ---------- */
  const feedback = () => {
    const say = h('p', { class: 'feedback', 'aria-live': 'polite' });
    return { say, tell: (html, cls) => { say.className = 'feedback ' + (cls || ''); say.innerHTML = html; } };
  };
  function sort(step, p, done) {
    const { say, tell } = feedback(), count = h('span', { class: 'muted small' });
    const rows = step.items.map(([text, key, why]) => {
      const row = h('li', { class: 'pr-item' }), hint = h('p', { class: 'small pr-hint', 'aria-live': 'polite' }), name = h('div', { html: text }), plain = name.textContent;
      const picks = step.groups.map(([k, label]) => h('button', { type: 'button', class: 'pr-arrow', 'data-k': k, 'aria-label': `${label}: ${plain}`, onclick: e => {
        if (k !== key) { e.currentTarget.classList.add('no'); hint.innerHTML = `<b>Not this one.</b> ${why}`; return; }
        const at = rows.findIndex(r => r.row === row);
        rows[at].ok = true;
        row.classList.add('ok');
        row.replaceChildren(name, h('p', { class: 'small' }, h('b', null, `\u2713 ${label}. `), h('span', { html: why })));
        const next = rows.find((r, i) => i > at && !r.ok) || rows.find(r => !r.ok);
        paint();
        if (next) { tell('<b>Yes.</b>', 'ok'); next.picks[0].focus({ preventScroll: true }); } else { tell(`<b>All in place.</b> ${step.after || ''}`, 'ok'); done(); }
      } }, label));
      row.append(name, h('div', { class: 'pr-groups', role: 'group', 'aria-label': plain }, ...picks), hint);
      return { row, picks, key };
    });
    const paint = () => { count.textContent = `${rows.filter(r => r.ok).length} of ${rows.length} sorted`; };
    paint();
    return h('div', null, h('ul', { class: 'pr-items' }, ...rows.map(r => r.row)), say, h('div', { class: 'btn-row' }, btn('Show me the next one', () => {
      const r = rows.find(x => !x.ok);
      if (!r) return;
      const b = r.picks.find(x => x.dataset.k === r.key);
      b.classList.add('tip');
      b.focus();
      tell('The right group is marked. Tap it to read why.');
    }), count));
  }

  function order(step, p, done) {
    const { say, tell } = feedback(), count = h('span', { class: 'muted small' });
    const list = h('ol', { class: 'pr-ordered' }), left = h('div', { class: 'pr-choices', role: 'group', 'aria-label': 'What comes next?' });
    let at = 0;
    const buttons = step.items.map(([text], i) => h('button', { type: 'button', class: 'pr-arrow', html: text, onclick: e => {
      if (i !== at) { e.currentTarget.classList.add('no'); return tell(`<b>Not yet.</b> ${step.items[at][1]}`, 'bad'); }
      at++;
      list.append(h('li', { html: text }));
      buttons[i].remove();
      left.querySelectorAll('.no').forEach(b => b.classList.remove('no'));
      paint();
      if (at === step.items.length) { tell(`<b>That is the order.</b> ${step.after || 'Read it once more from top to bottom.'}`, 'ok'); done(); } else { tell('<b>Yes.</b> What comes next?', 'ok'); left.firstChild.focus({ preventScroll: true }); }
    } }));
    const paint = () => { count.textContent = `${at} of ${step.items.length} in place`; };
    // alphabetical, turned around when that would give the order away
    const mixed = buttons.map((b, i) => i).sort((a, b) => buttons[a].textContent.localeCompare(buttons[b].textContent));
    if (mixed[0] === 0) mixed.reverse();
    left.append(...mixed.map(i => buttons[i]));
    paint();
    tell('Tap what comes first.');
    return h('div', null, list, left, say, h('div', { class: 'btn-row' }, btn('Show me the next one', () => {
      if (at === step.items.length) return;
      buttons[at].classList.add('tip');
      buttons[at].focus();
      tell(`${step.items[at][1]} The right one is marked: tap it.`);
    }), count));
  }

  /* ---------- drawing: the line of a timing diagram ---------- */
  function timeline(step, p, done) {
    const { say, tell } = feedback(), count = h('span', { class: 'muted small' }), box = h('div', { class: 'pr-time' });
    const T = DPS.uk.T, W = 360, left = 106, rowH = 40, top = 34, end = step.items[step.items.length - 1][1];
    const x = t => left + (t - step.items[0][0]) * (W - left - 18) / (end - step.items[0][0]);
    const y = s => top + (step.states.indexOf(s) + 0.5) * rowH, base = top + step.states.length * rowH;
    let at = 0, tip = false;
    const range = i => `${step.items[i][0]} to ${step.items[i][1]} ${step.unit}`;
    const picks = h('div', { class: 'pr-taps', role: 'group', 'aria-label': 'States' }, ...step.states.map(s => h('button', { type: 'button', class: 'pr-arrow', 'data-k': s, onclick: e => {
      if (at === step.items.length) return;
      const [, , state, hint] = step.items[at];
      if (s !== state) { e.currentTarget.classList.add('no'); return tell(`<b>Not this one.</b> ${hint}`, 'bad'); }
      at++; tip = false;
      show();
      if (at === step.items.length) { tell(`<b>Yes, the line is complete.</b> ${step.after || ''}`, 'ok'); done(); } else tell(`<b>Yes.</b> Which state from ${range(at)}?`, 'ok');
    } }, s)));
    function show() {
      const drawn = step.items.slice(0, at), ticks = [...new Set(step.items.flatMap(i => [i[0], i[1]]))];
      const points = drawn.flatMap(([a, b, s]) => [`${x(a)},${y(s)}`, `${x(b)},${y(s)}`]).join(' ');
      let s = `<rect class="flane" x="1" y="${top}" width="${W - 2}" height="${base - top}"/>` + T(8, 20, step.name, { cls: 'fbold', a: 'start' });
      step.states.forEach(n => { s += T(8, y(n) + 5, n, { a: 'start' }) + `<line class="pr-level" x1="${left}" y1="${y(n)}" x2="${x(end)}" y2="${y(n)}"/>`; });
      if (at < step.items.length) { const [a, b] = step.items[at]; s += `<rect class="pr-now" x="${x(a)}" y="${top}" width="${x(b) - x(a)}" height="${base - top}"/>` + T((x(a) + x(b)) / 2, top - 8, '?', { cls: 'fbold' }); }
      s += `<polyline class="fwave" points="${points}"/>`;
      ticks.forEach(t => { s += `<line class="fu" x1="${x(t)}" y1="${base}" x2="${x(t)}" y2="${base + 6}"/>` + T(x(t), base + 22, String(t)); });
      s += T(W - 4, base + 42, step.unit, { cls: 'fmuted', a: 'end' });
      const told = drawn.map((d, i) => `${range(i)}: ${d[2]}`).join('; ') || 'nothing drawn yet';
      box.innerHTML = DPS.figSvg({ w: W, h: base + 50, svg: s, title: DPS.esc(`Timing diagram of ${step.name}. ${told}`) });
      picks.querySelectorAll('button').forEach(b => { b.classList.remove('no'); b.classList.toggle('tip', tip && b.dataset.k === step.items[at][2]); });
      count.textContent = `${at} of ${step.items.length} drawn`;
    }
    show();
    tell(`The marked stretch is ${range(0)}. Tap the state it is in.`);
    return h('div', null, box, picks, say, h('div', { class: 'btn-row' }, btn('Show me the next one', () => {
      if (at === step.items.length) return;
      tip = true;
      show();
      tell(`${step.items[at][3]} The right state is marked: tap it.`);
    }), count));
  }

  /* ---------- quantum circuits ---------- */
  const GATE_SIZE = { CNOT: 2, CZ: 2, CCNOT: 3 }; // every other gate works on one qubit
  const sizeOf = g => GATE_SIZE[g] || 1;
  function applyGate(st, n, [g, ...qs]) {
    const Q = DPS.q, turn = /^Ry\((\u2212?)(\d+)\u00B0\)$/.exec(g);
    if (turn) {
      const t = (turn[1] ? -1 : 1) * turn[2] * Math.PI / 360, c = Math.cos(t), s = Math.sin(t);
      return Q.apply1(st, n, qs[0], [[[c, 0], [-s, 0]], [[s, 0], [c, 0]]]);
    }
    if (g === 'CZ') return Q.phaseWhere(st, i => qs.every(q => i & Q.bit(n, q)));
    if (sizeOf(g) > 1) return Q.mcx(st, n, qs.slice(0, -1), qs[qs.length - 1]);
    return Q.apply1(st, n, qs[0], Q.GATES[g]);
  }
  const stateOf = (n, gates) => gates.reduce((st, g) => applyGate(st, n, g), DPS.q.zero(n));
  /* The same state, also when all of it is turned by one phase: no measurement can tell those apart. */
  function sameState(a, b) {
    let re = 0, im = 0;
    a.forEach(([x, y], i) => { const [u, v] = b[i]; re += x * u + y * v; im += x * v - y * u; });
    return re * re + im * im > 1 - 1e-6;
  }

  function circuit(step, p, done) {
    const n = step.qubits, given = step.start || [], goal = stateOf(n, [...given, ...step.solution]), most = step.solution.length + 4;
    const { say, tell } = feedback(), count = h('span', { class: 'muted small' });
    let mine = [], gate = null, on = [], tip = false, solved = false;
    const drawn = h('div'), now = h('div');
    const gates = h('div', { class: 'pr-taps', role: 'group', 'aria-label': 'Gates' }), wires = h('div', { class: 'pr-taps', role: 'group', 'aria-label': 'Qubits' });
    const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
    /* What to tap next when the learner asks for help. */
    const wanted = () => { const g = step.solution[mine.length]; return !tip || !g ? null : gate !== g[0] ? g[0] : g[on.length + 1]; };
    function show() {
      const all = [...given, ...mine], col = ([g, ...qs]) => qs.length === 1 ? [{ q: qs[0], g }] : [{ c: qs.slice(0, -1), t: qs[qs.length - 1], ...(g === 'CZ' ? { g: 'Z' } : {}) }];
      const columns = all.map(col);
      while (columns.length < given.length + step.solution.length) columns.push([]);
      drawn.innerHTML = DPS.q.miniCircuit(Array.from({ length: n }, (_, i) => `q${i} |0\u27E9`), columns, 'Your circuit: ' + (all.map(([g, ...qs]) => `${g} on ${qs.map(q => 'q' + q).join(', ')}`).join('; ') || 'empty'));
      now.replaceChildren(DPS.q.ampBars(stateOf(n, all), n, { hideZero: true }));
      const w = wanted(), b = (label, value, cls, fn) => h('button', { type: 'button', class: 'pr-arrow' + (cls ? ' on' : '') + (value === w ? ' tip' : ''), 'aria-pressed': !!cls, onclick: fn }, label);
      gates.replaceChildren(...step.palette.map(g => b(g, g, g === gate, () => { gate = g; on = []; if (n === 1) add([g, 0]); else { show(); ask(); } })));
      wires.hidden = n === 1 || !gate || solved;
      wires.replaceChildren(...Array.from({ length: n }, (_, q) => b(`q${q}`, q, on.includes(q), () => tapWire(q))));
      count.textContent = mine.length ? `${mine.length} ${mine.length === 1 ? 'gate' : 'gates'} placed` : '';
    }
    function ask() {
      const k = sizeOf(gate);
      tell(k === 1 ? `<b>${gate}</b>: tap the qubit it works on.` : on.length < k - 1 ? `<b>${gate}</b>: tap the control, the qubit that is only read.` : `<b>${gate}</b>: now tap the target, the qubit that changes.`);
    }
    function tapWire(q) {
      if (on.includes(q)) return tell('Choose two different qubits.', 'bad');
      on.push(q);
      if (on.length < sizeOf(gate)) { show(); ask(); } else add([gate, ...on]);
    }
    function add(g) {
      if (solved) return tell('This circuit is ready. Tap <b>Start again</b> to try another way.', 'ok');
      gate = null; on = [];
      if (mine.length >= most) { show(); return tell('That is a long circuit. Tap <b>Undo</b> a few times, or ask for the next gate.', 'bad'); }
      mine.push(g);
      solved = sameState(stateOf(n, [...given, ...mine]), goal);
      tip = false;
      show();
      if (solved) { tell(`<b>Yes, that is the goal.</b> ${step.after || ''}`, 'ok'); done(); } else tell('Not at the goal yet. Compare the two pictures and add a gate, or undo the last one.');
    }
    const start = () => tell(n === 1 ? 'Tap a gate to place it.' : '<b>1.</b> Tap a gate. <b>2.</b> Tap the qubit it works on.');
    show();
    start();
    return h('div', null, gates, wires, drawn,
      h('div', { class: 'pr-states' }, h('div', null, h('h4', null, 'Your circuit gives'), now), h('div', null, h('h4', null, 'The goal'), DPS.q.ampBars(goal, n, { hideZero: true }))),
      say, h('div', { class: 'btn-row' },
        btn('Show me the next gate', () => {
          if (solved) return;
          let k = 0;
          while (k < mine.length && k < step.solution.length && same(mine[k], step.solution[k])) k++;
          const back = mine.length > k;
          mine = mine.slice(0, k); gate = null; on = []; tip = true;
          show();
          tell(`${back ? 'I took back the gates that lead another way. ' : ''}Tap what is marked${n > 1 ? ', first the gate and then the qubit' : ''}.`);
        }),
        btn('Undo', () => { if (!mine.length) return; mine.pop(); gate = null; on = []; tip = solved = false; show(); start(); }),
        btn('Start again', () => { mine = []; gate = null; on = []; tip = solved = false; show(); start(); }), count));
  }

  /* ---------- code ---------- */
  const readCode = src => { const box = h('div', { class: 'code-wrap pr-given' }); DPS.renderCode(box, src); return box; };
  const GAP = /\[\[(.+?)\]\]/g;
  const tight = s => s.replace(/\s+/g, ' ').replace(/ ?([^\w ]) ?/g, '$1').trim();

  /* The code of a gaps step with its answers in place. */
  const filled = step => step.code.replace(GAP, (_, a) => a.split('|')[0]);

  function gaps(step, p, done) {
    const answers = [];
    const src = step.code.replace(GAP, (_, a) => { answers.push(a.split('|')); return `GAP${answers.length - 1}_`; });
    const box = readCode(src);
    box.classList.add('pr-gaps');
    box.querySelectorAll('.ln').forEach(ln => { ln.innerHTML = ln.innerHTML.replace(/(?:<span class="[\w-]+">)?GAP(\d+)_(?:<\/span>)?/g, '<span data-gap="$1"></span>'); });
    const say = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const inputs = answers.map((a, i) => {
      const inp = h('input', { type: 'text', class: 'pr-gap', 'aria-label': `Gap ${i + 1}`, placeholder: step.bank ? String.fromCharCode(0x2460 + i) : String(i + 1), // circled, so that it doesn't look like an answer
        size: Math.max(...a.map(x => x.length)) + 2, autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false',
        oninput: () => inp.classList.remove('good', 'bad'), onkeydown: e => { if (e.key === 'Enter') check(); } });
      box.querySelector(`[data-gap="${i}"]`).replaceWith(inp);
      return inp;
    });
    let cur = 0;
    const words = step.bank ? [...new Set([...answers.map(a => a[0]), ...step.bank])].sort((a, b) => a.localeCompare(b, 'en', { numeric: true })) : [];
    const choose = i => { cur = i; inputs.forEach((inp, k) => inp.classList.toggle('cur', k === i)); };
    const bank = step.bank ? h('div', { class: 'pr-taps', role: 'group', 'aria-label': 'Words for the gaps' }, ...words.map(w => h('button', { type: 'button', class: 'pr-arrow', onclick: () => {
      inputs[cur].value = w;
      inputs[cur].classList.remove('good', 'bad');
      const open = inputs.findIndex(x => !x.value);
      if (open >= 0) choose(open);
    } }, h('code', null, w)))) : null;
    if (bank) {
      inputs.forEach((inp, i) => { inp.readOnly = true; inp.addEventListener('focus', () => choose(i)); });
      choose(0);
    }
    const right = i => answers[i].some(a => tight(a) === tight(inputs[i].value));
    function check() {
      const open = [];
      inputs.forEach((inp, i) => { const ok = right(i); inp.classList.toggle('good', ok); inp.classList.toggle('bad', !ok && !!inp.value.trim()); if (!ok) open.push(i); });
      if (!open.length) { say.className = 'feedback ok'; say.innerHTML = `<b>All correct.</b> ${step.after || 'Read the code once more from top to bottom.'}`; done(); return; }
      say.className = 'feedback';
      say.replaceChildren(h('p', null, h('b', null, open.length === inputs.length ? 'Take it one gap at a time.' : `${inputs.length - open.length} of ${inputs.length} correct.`)),
        ...open.map(i => h('p', null, h('b', null, `Gap ${i + 1}: `), answers[i].some(a => tight(a).toLowerCase() === tight(inputs[i].value).toLowerCase()) ? 'right word, but C# distinguishes capital and small letters.' : step.hints[i])));
    }
    return h('div', null, bank ? h('p', { class: 'muted small' }, 'Tap a word to put it in the marked gap. Tap a gap to change it.') : null, box, bank, h('div', { class: 'btn-row' }, btn('Check', check, 'btn-primary'), btn('Show the answers', () => { inputs.forEach((inp, i) => { inp.value = answers[i][0]; }); check(); })), say);
  }

  /* C# without comments and without the spaces that make no difference, so that layout never matters to a check. */
  function clean(src) {
    const noComments = src.replace(/(\$?@?"(?:[^"\\\n]|\\.)*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (m, str) => str || ' ');
    return tight(noComments);
  }
  /* A bracket that is never closed is the most common slip, so it is named before anything else. */
  function brackets(src) {
    const code = clean(src).replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)'/g, '""'), pair = { ')': '(', '}': '{', ']': '[' }, stack = [];
    for (const c of code) {
      if ('({['.includes(c)) stack.push(c);
      else if (pair[c] && stack.pop() !== pair[c]) return `There is a ${c} without its opening ${pair[c]}.`;
    }
    return stack.length ? `A ${stack.pop()} is never closed.` : null;
  }
  const passes = (step, src) => step.checks.map(([, re]) => re.test(clean(src)));

  const drafts = {}; // what the learner has typed, kept while the app is open
  function write(step, p, done, key) {
    const area = h('textarea', { class: 'pr-code', 'aria-label': 'Your C# code', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', wrap: 'off', rows: Math.max(7, step.solution.trim().split('\n').length + 2),
      oninput: () => { drafts[key] = area.value; },
      onkeydown: e => { // Enter keeps the indentation of the line; Tab still moves to the next control
        if (e.key !== 'Enter' || e.isComposing) return;
        const upTo = area.value.slice(0, area.selectionStart), line = upTo.slice(upTo.lastIndexOf('\n') + 1);
        e.preventDefault();
        area.setRangeText('\n' + /^\s*/.exec(line)[0] + (/\{\s*$/.test(line) ? '    ' : ''), area.selectionStart, area.selectionEnd, 'end');
        drafts[key] = area.value;
      } });
    area.value = drafts[key] ?? step.start;
    const list = h('ul', { class: 'pr-checks' }), say = h('div', { class: 'feedback', 'aria-live': 'polite' }), sol = h('div');
    const marks = ok => list.replaceChildren(...step.checks.map(([what], i) => h('li', { class: ok && ok[i] ? 'ok' : '' }, h('span', { 'aria-hidden': 'true' }, ok && ok[i] ? '\u2713' : '\u25CB'), h('span', { html: what }), ok ? h('span', { class: 'sr-only' }, ok[i] ? ' (found)' : ' (not found yet)') : null)));
    marks(null);
    function check() {
      const ok = passes(step, area.value), slip = brackets(area.value), first = ok.indexOf(false);
      marks(ok);
      say.className = 'feedback' + (first < 0 && !slip ? ' ok' : '');
      if (first < 0 && !slip) { say.innerHTML = `<b>Well done, you wrote it yourself.</b> ${step.after || 'Open the solution to compare: yours can look different and still be right.'}`; done(); return; }
      say.innerHTML = `${slip ? `<p><b>Check the brackets.</b> ${slip}</p>` : ''}${first >= 0 ? `<p><b>Next:</b> ${step.checks[first][2]}</p>` : ''}`;
    }
    const open = btn('Show a solution', () => {
      open.hidden = true;
      sol.append(h('h4', null, 'One solution'), readCode(step.solution.trim()),
        h('p', { class: 'muted small' }, 'The app has no C# compiler: it only looks for the parts in the list, so it can miss a correct answer that is written in another way.'),
        btn('I compared them, mark as done', done));
    });
    return h('div', null, step.given ? h('h4', null, 'You already have') : null, step.given ? readCode(step.given.trim()) : null,
      h('h4', null, 'Your code'), area, h('h4', null, 'What to look for'), list,
      h('div', { class: 'btn-row' }, btn('Check', check, 'btn-primary'), open, btn('Start again', () => { area.value = step.start; delete drafts[key]; marks(null); say.className = 'feedback'; say.textContent = ''; area.focus(); })), say, sol);
  }

  /* ---------- the tab ---------- */
  const KINDS = { draw: drawing, sequence, sort, order, timeline, circuit, gaps, write };

  /* saved: { step number: true }; onDone(step number) stores a finished step. */
  DPS.mountPractice = function (root, p, { saved, onDone, next }) {
    const steps = DPS.practice[p.id];
    const isDone = i => !!saved()[i];
    const line = h('p', { class: 'muted', 'aria-live': 'polite' });
    const items = steps.map((step, i) => {
      const mark = h('span', { class: 'pr-mark', 'aria-hidden': 'true' }), state = h('span', { class: 'sr-only' });
      const foot = h('div', { class: 'btn-row pr-next', hidden: true }, i < steps.length - 1
        ? btn(`Next: ${titleOf(steps[i + 1]).toLowerCase()} \u2193`, () => { items[i + 1].el.open = true; items[i].el.open = false; items[i + 1].el.querySelector('summary').focus(); items[i + 1].el.scrollIntoView({ block: 'start' }); }, 'btn-primary')
        : h('a', { class: 'btn btn-primary', href: next.href }, next.label));
      const body = h('div', { class: 'pr-body' });
      const el = h('details', { class: 'panel pr-step', ontoggle: () => { if (el.open && !body.firstChild) fill(); } },
        h('summary', null, mark, h('span', { class: 'pr-title' }, titleOf(step)), state), body);
      function fill() {
        body.append(h('p', { class: 'pr-task', html: step.task }), KINDS[step.kind](step, p, () => { onDone(i); foot.hidden = false; paint(); }, `${p.id}/${i}`), foot);
      }
      const show = () => { const d = isDone(i); mark.textContent = d ? '\u2713' : String(i + 1); el.classList.toggle('done', d); state.textContent = d ? ' (done)' : ''; };
      return { el, show, fill };
    });
    function paint() {
      items.forEach(x => x.show());
      const n = steps.filter((_, i) => isDone(i)).length;
      line.textContent = n === steps.length ? 'All steps done. You can repeat them whenever you like.' : n ? `${n} of ${steps.length} steps done.` : `${steps.length} short ${steps.length === 1 ? 'step' : 'steps'}, from easy to harder.`;
    }
    const first = steps.findIndex((_, i) => !isDone(i));
    root.append(h('div', { class: 'practice' },
      h('section', { class: 'panel prose' }, h('h2', null, 'Try it with your own hands'),
        h('p', null, 'There is no score and no time limit, and mistakes are not counted. If you get stuck, every step can show you the way.'), line),
      ...items.map(x => x.el)));
    items[Math.max(0, first)].el.open = true;
    paint();
  };

  /* For the content files: "class X has B after the colon", with or without modifiers and a primary constructor. */
  DPS.practiceKit = {
    is: (name, base) => new RegExp(`\\b(?:class|record|struct|interface) ${name}\\b[^{;]*:[^{;]*\\b${base}\\b`),
    diagram, clean, brackets, passes, filled, sizeOf, stateOf, sameState, gapCount: step => (step.code.match(GAP) || []).length
  };
})();
