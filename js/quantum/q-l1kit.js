/* Quantum Patterns, Level 1: the algorithm patterns. Rings of the level, the "pattern at a
   glance" card, the program-skeleton strip and the widgets of the Level 1 lessons. */
(function () {
  const h = (...a) => DPS.h(...a);
  const W = DPS.ai.widgets;
  const Q = DPS.q, C = Q.C;
  const NS = 'http://www.w3.org/2000/svg';
  const esc = DPS.fig.esc;
  const S2 = Math.SQRT1_2;
  const pct = p => (p >= 0.9995 ? '100%' : p < 0.0005 ? '0%' : p < 0.01 ? '<1%' : Math.round(p * 100) + '%');
  const btn = (label, fn, cls, title) => h('button', { type: 'button', class: 'btn btn-sm' + (cls ? ' ' + cls : ''), onclick: fn, title: title || null }, label);
  const chip = (label, fn, on) => h('button', { type: 'button', class: 'chip' + (on ? ' on' : ''), onclick: fn }, label);
  const box = (...kids) => h('div', { class: 'ai-widget q-widget' }, ...kids);
  const slider = (label, min, max, step, value, fn, fmt) => {
    const out = h('output', null, (fmt || String)(value));
    const inp = h('input', { type: 'range', min, max, step, value, 'aria-label': label, oninput: e => { out.textContent = (fmt || String)(+e.target.value); fn(+e.target.value); } });
    const el = h('label', { class: 'ai-slider' }, h('span', null, label), inp, out);
    el.set = v => { inp.value = v; out.textContent = (fmt || String)(v); };
    return el;
  };
  const svgEl = (vb, cls, aria) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('class', cls); s.setAttribute('role', 'img'); s.setAttribute('aria-label', aria); return s; };
  const bin = (x, n) => x.toString(2).padStart(n, '0');
  const ket = (x, n) => '|' + bin(x, n) + '\u27E9';
  const uniform = n => Array.from({ length: 1 << n }, () => [1 / Math.sqrt(1 << n), 0]);
  const hAll = (st, n, qs) => (qs || [...Array(n).keys()]).reduce((s, k) => Q.apply1(s, n, k, Q.GATES.H), st);
  const mini = (...a) => h('div', { class: 'q-mini', html: Q.miniCircuit(...a) });

  /* ---------- rings of Level 1 ---------- */
  const L1 = [
    { name: 'Preparing states', cls: 'c-amber', short: 'initialization, uniform superposition, entanglement' },
    { name: 'Asking the question', cls: 'c-green', short: 'oracle, function table, uncompute' },
    { name: 'Steering amplitudes', cls: 'c-blue', short: 'phase shift, amplitude amplification' },
    { name: 'Reading the answer', cls: 'c-violet', short: 'Fourier transform, verifying, checkpoint' }
  ];
  Q.L1 = L1;
  const base = DPS.ai.hereTracks.quantum;
  DPS.ai.hereTracks.quantum = p => {
    if (p.level !== 1) return base(p);
    const c = p.circle;
    const sub = c === 0 ? 'Builds on all of Level 0. The center of Level 1: every algorithm starts by preparing a state.' : `Builds on Level 0 and ${L1.slice(0, c).map(x => x.name.toLowerCase()).join(', ')}.`;
    return DPS.ai.hereRings(L1, c, `Quantum Level 1 \u00B7 Ring ${c + 1} of 4 \u00B7 ${L1[c].name}`, sub);
  };

  /* ---------- where a pattern sits in the skeleton of a quantum program ---------- */
  const STAGES = [['prepare', 'Prepare'], ['superpose', 'Superpose'], ['entangle', 'Entangle'], ['mark', 'Mark (oracle)'], ['interfere', 'Interfere'], ['measure', 'Measure'], ['check', 'Check classically']];
  Q.stageStrip = on => `<ol class="q-stages" aria-label="The steps of a quantum program; the highlighted ones are where this pattern works">${STAGES.map(([k, l]) => `<li class="${on.includes(k) ? 'on' : ''}">${l}</li>`).join('')}</ol>`;

  const LAYERS = [['design', 'Design'], ['build', 'Build'], ['compile', 'Compile'], ['run', 'Run'], ['results', 'Results'], ['operate', 'Operate']];
  Q.layerStrip = on => `<ol class="q-stages" aria-label="The stages of building and running quantum software; the highlighted ones are where this pattern works">${LAYERS.map(([k, l]) => `<li class="${on.includes(k) ? 'on' : ''}">${l}</li>`).join('')}</ol>`;

  /* ---------- the pattern card ---------- */
  DPS.ai.patternCard = function (p, ctx) {
    const P = p.lesson.pattern;
    const link = id => { const c = DPS.findCatalogEntry(id); return c ? (ctx.available(id) ? `<a href="#/${c.section.id}/${id}">${esc(c.name)}</a>` : esc(c.name)) : esc(id); };
    const row = (k, v) => (v ? [h('dt', null, k), h('dd', { html: v })] : []);
    return h('section', { class: 'panel q-pcard c-cyan', 'aria-label': 'The pattern at a glance' },
      h('div', { class: 'q-pcard-head' }, h('span', { class: 'pill' }, 'Pattern'), h('h2', null, P.name || p.name), P.aka ? h('span', { class: 'muted small' }, 'also known as ' + P.aka) : null),
      h('p', { class: 'q-intent', html: '<b>Intent.</b> ' + P.intent }),
      P.figure ? h('div', { class: 'q-pcard-fig', html: P.figure }) : null,
      P.figureCaption ? h('p', { class: 'muted small', html: P.figureCaption }) : null,
      P.stages ? h('div', { class: 'q-stage-wrap', html: '<div class="small-label muted">Where it works in a quantum program</div>' + Q.stageStrip(P.stages) }) : null,
      P.layer ? h('div', { class: 'q-stage-wrap', html: '<div class="small-label muted">Where it works in the software stack</div>' + Q.layerStrip(P.layer) }) : null,
      h('dl', { class: 'q-pdl' }, ...row('Problem', P.problem), ...row('Solution', P.solution), ...row('Use it when', P.when), ...row('Consequences', P.consequences), ...row('Known uses', P.known),
        ...row('Related', (P.related || []).map(link).join(', '))),
      h('p', { class: 'muted small' }, P.source || 'Source: F. Leymann, Towards a Pattern Language for Quantum Algorithms (2019), and the Quantum Computing Patterns Atlas.'));
  };

  /* ---------- Initialization ---------- */
  W.qprepangle = () => {
    let p = 0.25;
    const out = h('div'), circ = h('div', { class: 'q-mini' });
    const sl = slider('Wanted chance of 1', 0, 100, 1, 25, v => { p = v / 100; render(); }, v => v + '%');
    function render() {
      const th = 2 * Math.asin(Math.sqrt(p)), deg = th * 180 / Math.PI;
      circ.innerHTML = Q.miniCircuit(['q |0\u27E9'], [[{ q: 0, g: `Ry ${Math.round(deg)}\u00B0` }], [{ q: 0, g: 'M' }]], 'One Ry rotation, then a measurement');
      out.innerHTML = '';
      out.append(DPS.ai.bars([{ label: 'chance of 0', p: 1 - p }, { label: 'chance of 1', p }], { scale: 1, cls: 'wide-labels' }),
        h('p', { class: 'emb-out', html: `Rotate by <b>\u03B8 = 2 \u00B7 arcsin(\u221A${p.toFixed(2)}) \u2248 ${deg.toFixed(1)}\u00B0</b> (${th.toFixed(3)} radians). The amplitudes become cos(\u03B8/2) = ${Math.cos(th / 2).toFixed(2)} and sin(\u03B8/2) = ${Math.sin(th / 2).toFixed(2)}. In Q#: <code>Ry(${th.toFixed(3)}, q);</code>` }));
    }
    render();
    return box(sl, circ, out);
  };
  W.qprepbasis = () => {
    let x = 5;
    const out = h('div'), circ = h('div', { class: 'q-mini' }), pick = h('div', { class: 'chips' });
    function render() {
      pick.innerHTML = '';
      pick.append(h('span', { class: 'muted small-label' }, 'Number to load:'), ...Array.from({ length: 8 }, (_, k) => chip(String(k), () => { x = k; render(); }, k === x)));
      const b = bin(x, 3), col = [...b].map((d, q) => (d === '1' ? { q, g: 'X' } : null)).filter(Boolean);
      circ.innerHTML = Q.miniCircuit(['q0 |0\u27E9', 'q1 |0\u27E9', 'q2 |0\u27E9'], [col.length ? col : [], [0, 1, 2].map(q => ({ q, g: 'M' }))], `X gates that load the number ${x}`);
      let st = Q.zero(3); [...b].forEach((d, q) => { if (d === '1') st = Q.apply1(st, 3, q, Q.GATES.X); });
      out.innerHTML = '';
      out.append(Q.ampBars(st, 3, { noAmp: true, hideZero: true }), h('p', { class: 'emb-out', html: `${x} in binary is <b>${b}</b>. Put an X on every qubit whose digit is 1 (${col.length ? col.map(c => 'q' + c.q).join(', ') : 'none'}), and the register reads <b>${ket(x, 3)}</b> with certainty. This is the basis encoding of Level 2.` }));
    }
    render();
    return box(pick, circ, out);
  };

  /* ---------- Uniform superposition ---------- */
  W.quniform = () => {
    let n = 3;
    const out = h('div'), circ = h('div', { class: 'q-mini' });
    const sl = slider('Qubits', 1, 10, 1, 3, v => { n = v; render(); });
    function render() {
      const k = Math.min(n, 4), wires = Array.from({ length: k }, (_, q) => (n > 4 && q === 3 ? `\u2026 q${n - 1}` : `q${q}`));
      circ.innerHTML = Q.miniCircuit(wires, [wires.map((_, q) => ({ q, g: 'H' }))], `${n} Hadamard gates, one per qubit`);
      out.innerHTML = '';
      const N = 1 << n;
      if (n <= 4) out.append(Q.ampBars(uniform(n), n));
      out.append(h('p', { class: 'emb-out', html: `<b>${n}</b> H gate${n > 1 ? 's' : ''}, all in one time step, give all <b>${N.toLocaleString('en-US')}</b> inputs the same amplitude 1/\u221A${N} \u2248 ${(1 / Math.sqrt(N)).toFixed(3)} and the same chance ${N > 100 ? (100 / N).toFixed(2) + '%' : pct(1 / N)}.` + (n > 4 ? ' (Too many bars to draw: the pattern doesn\u2019t care.)' : '') }));
    }
    render();
    return box(sl, circ, out);
  };

  /* ---------- Oracle ---------- */
  W.qoracle = () => {
    let secret = 5, asked = [], mode = 'phase';
    const out = h('div'), game = h('div'), circ = h('div', { class: 'q-mini' });
    const f = x => (x === secret ? 1 : 0);
    const modes = h('div', { class: 'chips' });
    function render() {
      modes.innerHTML = '';
      modes.append(h('span', { class: 'muted small-label' }, 'Oracle type:'), chip('Phase oracle', () => { mode = 'phase'; render(); }, mode === 'phase'), chip('Bit-flip oracle', () => { mode = 'bit'; render(); }, mode === 'bit'));
      circ.innerHTML = mode === 'phase'
        ? Q.miniCircuit(['x0', 'x1', 'x2'], [[0, 1, 2].map(q => ({ q, g: 'H' })), [{ box: 'O\u209A', from: 0, to: 2, cls: 'or' }]], 'H on all three, then the phase oracle')
        : Q.miniCircuit(['x0', 'x1', 'x2', 'y |0\u27E9'], [[0, 1, 2].map(q => ({ q, g: 'H' })), [{ box: 'U_f', from: 0, to: 3, cls: 'or' }]], 'H on the inputs, then the bit-flip oracle writes f(x) into y');
      out.innerHTML = '';
      if (mode === 'phase') {
        const st = Q.phaseWhere(uniform(3), i => f(i));
        out.append(Q.ampBars(st, 3), h('p', { class: 'emb-out', html: `After the phase oracle, every input still has a 12.5% chance. Only the sign of <b>${ket(secret, 3)}</b> flipped. A measurement can\u2019t see it, but the next pattern (amplitude amplification) can.` }));
      } else {
        const rows = Array.from({ length: 8 }, (_, x) => `<tr class="${f(x) ? 'on' : ''}"><td><span class="q-ket">${ket(x, 3)}</span></td><td>${f(x)}</td><td><span class="q-ket">${ket(x, 3).slice(0, -1)}${f(x)}\u27E9</span></td></tr>`).join('');
        out.append(h('div', { class: 'table-scroll', html: `<table class="notation q-ftab"><thead><tr><th>input x</th><th>f(x)</th><th>after U_f: x, then y = f(x)</th></tr></thead><tbody>${rows}</tbody></table>` }),
          h('p', { class: 'emb-out', html: 'The bit-flip oracle leaves x alone and flips the extra qubit y where f(x) = 1. Fed with a superposition, it does this for all eight rows in one call.' }));
      }
      game.innerHTML = '';
      const found = asked.includes(secret);
      game.append(h('p', { class: 'small', html: `<b>Play the classical computer.</b> The oracle hides one marked input. Ask f(x) for one input at a time. Questions so far: <b>${asked.length}</b>.` + (found ? ` \u2705 Found it: ${ket(secret, 3)}. On average a classical search needs about 4 questions here; Grover needs 2 oracle calls.` : '') }),
        h('div', { class: 'chips' }, ...Array.from({ length: 8 }, (_, x) => { const b = chip(`f(${bin(x, 3)})` + (asked.includes(x) ? ' = ' + f(x) : ''), () => { if (!asked.includes(x)) asked.push(x); render(); }, asked.includes(x)); b.disabled = found && !asked.includes(x); return b; })),
        h('div', { class: 'btn-row' }, btn('New secret', () => { secret = Math.floor(Math.random() * 8); asked = []; render(); })));
    }
    render();
    return box(modes, circ, out, h('hr'), game);
  };

  /* ---------- Function table ---------- */
  const FUNCS = { 'x0 AND x1': x => (x >> 1) & x & 1, 'x0 OR x1': x => ((x >> 1) | x) & 1, 'x0 XOR x1': x => ((x >> 1) ^ x) & 1, 'just x0': x => (x >> 1) & 1, 'always 1': () => 1 };
  W.qftable = () => {
    let name = 'x0 AND x1';
    const out = h('div'), pick = h('div', { class: 'chips' }), circ = h('div', { class: 'q-mini' });
    function render() {
      pick.innerHTML = '';
      pick.append(h('span', { class: 'muted small-label' }, 'f(x) ='), ...Object.keys(FUNCS).map(k => chip(k, () => { name = k; render(); }, k === name)));
      const fx = FUNCS[name];
      const gate = name === 'x0 AND x1' ? [{ c: [0, 1], t: 2 }] : name === 'x0 XOR x1' ? null : name === 'just x0' ? [{ c: 0, t: 2 }] : name === 'always 1' ? [{ q: 2, g: 'X' }] : [{ box: 'U_f', from: 0, to: 2, cls: 'or' }];
      const steps = [[{ q: 0, g: 'H' }, { q: 1, g: 'H' }]].concat(gate ? [gate] : [[{ c: 0, t: 2 }], [{ c: 1, t: 2 }]]);
      circ.innerHTML = Q.miniCircuit(['x0', 'x1', 'y |0\u27E9'], steps, `The function table circuit for ${name}`);
      const st = Array.from({ length: 8 }, () => [0, 0]);
      for (let x = 0; x < 4; x++) st[(x << 1) | fx(x)] = [0.5, 0];
      out.innerHTML = '';
      out.append(h('div', { class: 'table-scroll', html: `<table class="notation q-ftab"><thead><tr><th>x0 x1</th><th>f(x)</th><th>row in the register</th><th>chance</th></tr></thead><tbody>${[0, 1, 2, 3].map(x => `<tr><td>${bin(x, 2)}</td><td>${fx(x)}</td><td><span class="q-ket">|${bin(x, 2)}${fx(x)}\u27E9</span></td><td>25%</td></tr>`).join('')}</tbody></table>` }),
        Q.ampBars(st, 3, { hideZero: true }),
        h('p', { class: 'emb-out', html: `One run of the circuit writes the whole table of <b>${esc(name)}</b> into the register: four rows, each with amplitude 0.5. Measuring gives <em>one</em> random row. The table is only useful if later patterns make the rows interfere.` }));
    }
    render();
    return box(pick, circ, out);
  };

  /* ---------- Uncompute ---------- */
  function grover2(useUncompute) {
    // qubits: x0, x1, helper a. Oracle marks |11> through the helper.
    let st = Q.zero(3), n = 3;
    st = hAll(st, n, [0, 1]);
    st = Q.mcx(st, n, [0, 1], 2);            // compute a = x0 AND x1
    st = Q.apply1(st, n, 2, Q.GATES.Z);      // use it: flip the sign where a = 1
    if (useUncompute) st = Q.mcx(st, n, [0, 1], 2); // uncompute: a back to 0
    // diffusion on x0, x1: H H, X X, CZ, X X, H H
    st = hAll(st, n, [0, 1]);
    st = [0, 1].reduce((s, k) => Q.apply1(s, n, k, Q.GATES.X), st);
    st = Q.phaseWhere(st, i => (i & 4) && (i & 2));
    st = [0, 1].reduce((s, k) => Q.apply1(s, n, k, Q.GATES.X), st);
    st = hAll(st, n, [0, 1]);
    return st;
  }
  W.quncompute = () => {
    let use = true;
    const out = h('div'), circ = h('div', { class: 'q-mini' });
    function render() {
      const steps = [[{ q: 0, g: 'H' }, { q: 1, g: 'H' }], [{ c: [0, 1], t: 2 }], [{ q: 2, g: 'Z' }]].concat(use ? [[{ c: [0, 1], t: 2, cls: 'un' }]] : [[]]).concat([[{ box: 'D', from: 0, to: 1, cls: 'or' }], [{ q: 0, g: 'M' }, { q: 1, g: 'M' }]]);
      circ.innerHTML = Q.miniCircuit(['x0', 'x1', 'a |0\u27E9'], steps, 'Compute into a helper, use it, then uncompute', { regions: [{ from: 1, to: 1, label: 'compute', cls: 'c-amber' }, { from: 2, to: 2, label: 'use', cls: 'c-blue' }].concat(use ? [{ from: 3, to: 3, label: 'uncompute', cls: 'c-green' }] : []) });
      const st = grover2(use), ps = Q.probs(st);
      const marg = [0, 1, 2, 3].map(x => ps[x << 1] + ps[(x << 1) | 1]);
      const helper1 = ps.filter((_, i) => i & 1).reduce((a, b) => a + b, 0);
      out.innerHTML = '';
      out.append(h('p', { class: 'small-label muted' }, 'Chances of the two input qubits at the end'),
        DPS.ai.bars(marg.map((p, x) => ({ label: '|' + bin(x, 2) + '\u27E9', p, hl: x === 3 && p > 0.99 })), { scale: 1 }),
        h('p', { class: 'emb-out', html: use
          ? `With uncompute, the helper is back to |0\u27E9 for every input (chance it reads 1: ${pct(helper1)}). The two inputs interfere freely and the marked answer <b>|11\u27E9</b> comes out with <b>${pct(marg[3])}</b>.`
          : `Without uncompute, the helper still holds x0 AND x1 (chance it reads 1: ${pct(helper1)}). It is entangled with the inputs and acts like a spy that recorded the answer: the paths no longer interfere, and |11\u27E9 comes out only <b>${pct(marg[3])}</b> of the time.` }));
    }
    const tog = h('label', { class: 'q-tog' }, h('input', { type: 'checkbox', checked: true, onchange: e => { use = e.target.checked; render(); } }), ' Uncompute the helper (untick to skip it)');
    render();
    return box(tog, circ, out);
  };

  /* ---------- Phase shift / phase kickback: Deutsch's problem ---------- */
  const DF = { 'f(x) = 0': [0, 0], 'f(x) = 1': [1, 1], 'f(x) = x': [0, 1], 'f(x) = NOT x': [1, 0] };
  W.qdeutsch = () => {
    let name = 'f(x) = x', kick = true;
    const out = h('div'), pick = h('div', { class: 'chips' }), circ = h('div', { class: 'q-mini' });
    function run(f) {
      let st = Q.zero(2);
      if (kick) st = Q.apply1(st, 2, 1, Q.GATES.X);   // helper |1>
      st = Q.apply1(st, 2, 0, Q.GATES.H);
      st = Q.apply1(st, 2, 1, Q.GATES.H);             // helper |-> (or |+>)
      // U_f: y ^= f(x)
      const out2 = st.map(() => [0, 0]);
      st.forEach((a, i) => { const x = i >> 1, y = i & 1; out2[(x << 1) | (y ^ f[x])] = C.add(out2[(x << 1) | (y ^ f[x])], a); });
      const mid = out2;
      const end = Q.apply1(mid, 2, 0, Q.GATES.H);
      return { mid, end };
    }
    function render() {
      pick.innerHTML = '';
      pick.append(h('span', { class: 'muted small-label' }, 'Hidden function:'), ...Object.keys(DF).map(k => chip(k, () => { name = k; render(); }, k === name)));
      circ.innerHTML = Q.miniCircuit(['x |0\u27E9', kick ? 'y |1\u27E9' : 'y |0\u27E9'], [[{ q: 0, g: 'H' }, { q: 1, g: 'H' }], [{ box: 'U_f', from: 0, to: 1, cls: 'or' }], [{ q: 0, g: 'H' }], [{ q: 0, g: 'M' }]], 'Deutsch\u2019s algorithm');
      const f = DF[name], { mid, end } = run(f), ps = Q.probs(end), p1 = ps[2] + ps[3];
      const balanced = f[0] !== f[1];
      out.innerHTML = '';
      out.append(h('p', { class: 'small-label muted' }, 'After the oracle (before the last H): the phase kicked back onto x'), Q.ampBars(mid, 2),
        h('p', { class: 'small-label muted' }, 'Chance that x reads 1 at the end'), DPS.ai.bars([{ label: 'x reads 1', p: p1, hl: p1 > 0.99 }], { scale: 1, cls: 'wide-labels' }),
        h('p', { class: 'emb-out', html: kick
          ? `${esc(name)} is <b>${balanced ? 'balanced' : 'constant'}</b>, and x reads <b>${p1 > 0.5 ? 1 : 0}</b> every time: 0 means constant, 1 means balanced. <b>One</b> call of the oracle answered a question that classically needs <b>two</b> (f(0) and f(1)).`
          : `With the helper at |0\u27E9 instead of |1\u27E9, nothing is kicked back: x reads ${p1 > 0.5 ? 1 : p1 < 0.01 ? 0 : '0 or 1'} and tells you nothing about f. The minus sign in |\u2212\u27E9 is what makes the trick work.` }));
    }
    const tog = h('label', { class: 'q-tog' }, h('input', { type: 'checkbox', checked: true, onchange: e => { kick = e.target.checked; render(); } }), ' Prepare the helper y in |1\u27E9, so H makes it |\u2212\u27E9');
    render();
    return box(pick, tog, circ, out);
  };

  /* ---------- Amplitude amplification (Grover) ---------- */
  W.qgrover = o => {
    let n = o.n || 3, marked = 5, st, steps, last = '';
    const bars = svgEl('0 0 380 190', 'q-svg q-gbars', 'Amplitudes of every input as bars above or below the zero line, with the average as a dashed line');
    const wheel = svgEl('-110 -110 220 220', 'q-svg q-wheel', 'The state as an arrow between the marked direction (up) and all the others (right)');
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' }), pick = h('div', { class: 'chips' });
    const N = () => 1 << n;
    const best = () => Math.floor(Math.PI / 4 * Math.sqrt(N()));
    function reset() { st = uniform(n); steps = 0; last = ''; render(); }
    const oracle = () => { st = Q.phaseWhere(st, i => i === marked); last = 'oracle'; render(); };
    const diffuse = () => { const m = st.reduce((s, a) => s + a[0], 0) / N(); st = st.map(a => [2 * m - a[0], 0]); last = 'diffusion'; steps++; render(); };
    function render() {
      const M = N(), amps = st.map(a => a[0]), mean = amps.reduce((a, b) => a + b, 0) / M;
      const bw = 320 / M, Y = 95, K = 80;
      let g = `<line class="q-zero" x1="20" y1="${Y}" x2="345" y2="${Y}"/><line class="q-mean" x1="20" y1="${(Y - mean * K).toFixed(1)}" x2="345" y2="${(Y - mean * K).toFixed(1)}"/><text class="q-meanlab" x="348" y="${(Y - mean * K + 4).toFixed(1)}">avg</text>`;
      amps.forEach((a, i) => {
        const x = 22 + i * bw, hh = a * K;
        g += `<rect class="q-gbar${i === marked ? ' mk' : ''}${a < 0 ? ' neg' : ''}" x="${(x + bw * 0.15).toFixed(1)}" y="${(hh >= 0 ? Y - hh : Y).toFixed(1)}" width="${(bw * 0.7).toFixed(1)}" height="${Math.max(0.5, Math.abs(hh)).toFixed(1)}" rx="2"/>`;
        if (M <= 8) g += `<text class="q-gl" x="${(x + bw / 2).toFixed(1)}" y="186">${bin(i, n)}</text>`;
      });
      bars.innerHTML = g;
      // the 2D picture: amplitude of the marked item (up) vs the rest together (right)
      const am = amps[marked], ar = Math.sign(amps[(marked + 1) % M]) * Math.sqrt(Math.max(0, 1 - am * am));
      const R = 90, th0 = Math.asin(1 / Math.sqrt(M));
      const px = ar * R, py = -am * R;
      wheel.innerHTML = `<defs><marker id="gwh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="q-head"/></marker></defs>` +
        `<circle class="q-ring" cx="0" cy="0" r="${R}"/><line class="q-axis" x1="-100" y1="0" x2="100" y2="0"/><line class="q-axis" x1="0" y1="100" x2="0" y2="-100"/>` +
        `<text class="q-axlab" x="0" y="-96" style="font-size:12px!important">marked</text><text class="q-axlab" x="80" y="-6" style="font-size:12px!important">others</text>` +
        `<line class="q-start" x1="0" y1="0" x2="${(Math.cos(th0) * R).toFixed(1)}" y2="${(-Math.sin(th0) * R).toFixed(1)}"/>` +
        `<line class="q-arrow" x1="0" y1="0" x2="${(px * 0.96).toFixed(1)}" y2="${(py * 0.96).toFixed(1)}" marker-end="url(#gwh)"/>`;
      const p = am * am;
      out.innerHTML = `Grover steps done: <b>${steps}</b> (best for ${M} items: <b>${best()}</b>). Chance of reading the marked item <b>${ket(marked, n)}</b>: <b>${pct(p)}</b>. ` +
        (last === 'oracle' ? 'The oracle flipped the marked bar below zero, which pulled the average down a little.' : last === 'diffusion' ? 'Diffusion flipped every bar around the average line: the marked one, far below it, lands far above it.' : 'All bars start equal: the uniform superposition.') +
        (steps > best() ? ' You went past the best number of steps: the arrow turned beyond \u201Cmarked\u201D and the chance falls again.' : '');
    }
    function renderPick() {
      pick.innerHTML = '';
      pick.append(h('span', { class: 'muted small-label' }, 'Marked item:'), ...Array.from({ length: Math.min(N(), 8) }, (_, i) => chip(bin(i, n), () => { marked = i; renderPick(); reset(); }, i === marked)));
      if (N() > 8) pick.append(h('span', { class: 'muted small' }, `(16 items: marked ${bin(marked, n)})`));
    }
    renderPick(); reset();
    return box(pick, h('div', { class: 'q-grover' }, h('div', { class: 'emb-wrap' }, bars), h('div', { class: 'emb-wrap q-wheelwrap' }, wheel)),
      h('div', { class: 'btn-row' }, btn('1. Oracle: flip the sign', oracle), btn('2. Diffusion: flip around the average', diffuse), btn('Whole step (1 + 2)', () => { oracle(); diffuse(); }, 'btn-primary'), btn('Reset', reset)),
      h('div', { class: 'chips' }, h('span', { class: 'muted small-label' }, 'Items:'), chip('8 (3 qubits)', e => { n = 3; marked = Math.min(marked, 7); renderPick(); reset(); }, n === 3), chip('16 (4 qubits)', () => { n = 4; renderPick(); reset(); }, n === 4)),
      out, h('p', { class: 'muted small q-legend' }, h('span', null, h('span', { class: 'q-sw mk' }), ' marked item'), h('span', null, h('span', { class: 'q-sw' }), ' other items'), h('span', null, 'dashed line: the average')), h('p', { class: 'muted small' }, 'Right: the same state as one arrow between \u201Cmarked\u201D and \u201Call others\u201D. The dashed line is where it started.'));
  };

  /* ---------- Quantum Fourier transform ---------- */
  W.qqftclock = () => {
    let x = 1;
    const svg = svgEl('0 0 360 70', 'q-svg q-clocks', 'Eight small dials: the phase of each output amplitude');
    const out = h('p', { class: 'emb-out' });
    const sl = slider('Input number x', 0, 7, 1, 1, v => { x = v; render(); });
    function render() {
      let g = '';
      for (let k = 0; k < 8; k++) {
        const cx = 24 + k * 44, cy = 30, t = 2 * Math.PI * x * k / 8;
        g += `<circle class="q-ring" cx="${cx}" cy="${cy}" r="17"/><line class="q-hand" x1="${cx}" y1="${cy}" x2="${(cx + 15 * Math.sin(t)).toFixed(1)}" y2="${(cy - 15 * Math.cos(t)).toFixed(1)}"/><text class="q-gl" x="${cx}" y="64">${bin(k, 3)}</text>`;
      }
      svg.innerHTML = g;
      out.innerHTML = `QFT of <b>${ket(x, 3)}</b>: all 8 outputs get the same chance, 12.5%, but each dial is turned a little more than the one before, by ${x}/8 of a turn. ` + (x === 0 ? 'With x = 0 nothing turns.' : `Over the 8 outputs the hands make <b>${x}</b> full turn${x > 1 ? 's' : ''}. The input number has become a <em>speed of rotation</em>.`);
    }
    render();
    return box(sl, h('div', { class: 'emb-wrap' }, svg), out);
  };
  W.qperiod = () => {
    let r = 4, off = 1;
    const N = 16, out = h('div');
    const rs = slider('Repeats every r steps', 2, 8, 1, 4, v => { r = v; render(); });
    const os = slider('Starting at', 0, 3, 1, 1, v => { off = v; render(); });
    function render() {
      const xs = []; for (let x = off; x < N; x += r) xs.push(x);
      const a = 1 / Math.sqrt(xs.length);
      const outp = Array.from({ length: N }, (_, k) => { let re = 0, im = 0; xs.forEach(x => { const t = 2 * Math.PI * x * k / N; re += a * Math.cos(t) / 4; im += a * Math.sin(t) / 4; }); return re * re + im * im; });
      out.innerHTML = '';
      out.append(h('p', { class: 'small-label muted' }, 'Input: equal amplitudes on ' + xs.join(', ')),
        DPS.ai.bars(Array.from({ length: N }, (_, x) => ({ label: String(x), p: xs.includes(x) ? 1 / xs.length : 0 })), { scale: 1 / xs.length, cls: 'q-tiny' }),
        h('p', { class: 'small-label muted' }, 'After the QFT: chances of each output'),
        DPS.ai.bars(outp.map((p, k) => ({ label: String(k), p, hl: p > 0.05 })), { scale: Math.max(...outp), cls: 'q-tiny' }),
        h('p', { class: 'emb-out', html: N % r === 0
          ? `Period ${r} divides 16, so the output has sharp peaks exactly at multiples of 16 / ${r} = <b>${N / r}</b>. The starting point (${off}) changes only the phases, not the peaks. Measuring gives a multiple of ${N / r}, and from it you can work out r.`
          : `Period ${r} doesn\u2019t divide 16, so the peaks are near multiples of 16 / ${r} \u2248 ${(N / r).toFixed(2)}, smeared over neighbors. More qubits make them sharper; Shor\u2019s algorithm uses a continued-fraction trick (and a classical check) to find r anyway.` }));
    }
    render();
    return box(rs, os, out);
  };

  /* ---------- Speedup via verifying: Shor for 15 ---------- */
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const modpow = (a, e, m) => { let r = 1; for (let i = 0; i < e; i++) r = (r * a) % m; return r; };
  W.qshor15 = () => {
    let a = 7, log = [];
    const out = h('div'), pick = h('div', { class: 'chips' }), table = h('div'), logEl = h('div', { class: 'q-log' });
    const period = () => { let r = 1; while (modpow(a, r, 15) !== 1) r++; return r; };
    function render() {
      pick.innerHTML = '';
      pick.append(h('span', { class: 'muted small-label' }, 'Pick a:'), ...[2, 4, 7, 8, 11, 13, 14].map(k => chip(String(k), () => { a = k; log = []; render(); }, k === a)));
      const r = period();
      table.innerHTML = `<div class="table-scroll"><table class="notation q-ptab"><thead><tr><th>x</th>${[0, 1, 2, 3, 4, 5, 6, 7].map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody><tr><th>${a}<sup>x</sup> mod 15</th>${[0, 1, 2, 3, 4, 5, 6, 7].map(x => `<td class="pc${x % r}">${modpow(a, x, 15)}</td>`).join('')}</tr></tbody></table></div>`;
      logEl.innerHTML = '';
      log.slice(-6).forEach(l => logEl.append(h('p', { class: 'small', html: l })));
    }
    function attempt() {
      const r = period(), y = Math.floor(Math.random() * r) * (16 / r);   // the QFT peaks at multiples of 16/r
      let msg = `Quantum step: measured <b>y = ${y}</b>, so y/16 = ${y}/16`;
      if (y === 0) { log.push(msg + ' = 0. No information about r. \u274C Try again.'); render(); return; }
      const g = gcd(y, 16), cand = 16 / g;
      msg += ` = ${y / g}/${cand}, candidate <b>r = ${cand}</b>. Classical check: ${a}<sup>${cand}</sup> mod 15 = ${modpow(a, cand, 15)}`;
      if (modpow(a, cand, 15) !== 1) { log.push(msg + '. \u274C Not 1: the guess is wrong (a divisor of the real period). Try again.'); render(); return; }
      if (cand % 2) { log.push(msg + '. \u2705 But r is odd, so it can\u2019t split 15. Pick another a.'); render(); return; }
      const h1 = modpow(a, cand / 2, 15), f1 = gcd(h1 - 1, 15), f2 = gcd(h1 + 1, 15);
      if (f1 === 1 || f1 === 15) { log.push(msg + `. \u2705 r is right, but gcd gives only the trivial factors ${f1} and ${f2}. Pick another a.`); render(); return; }
      log.push(msg + `. \u2705 Then gcd(${a}<sup>${cand / 2}</sup> \u2212 1, 15) = <b>${f1}</b> and gcd(${a}<sup>${cand / 2}</sup> + 1, 15) = <b>${f2}</b>: 15 = ${f1} \u00D7 ${f2}. Verified by multiplying.`);
      render();
    }
    render();
    return box(pick, table, h('p', { class: 'muted small' }, 'The colors repeat with the period r. A quantum computer finds r with the QFT; here the measurement is simulated with the right chances.'),
      h('div', { class: 'btn-row' }, btn('Run the quantum step and check', attempt, 'btn-primary'), btn('Clear', () => { log = []; render(); })), logEl, out);
  };

  /* ---------- Deutsch-Jozsa for the checkpoint ---------- */
  const DJ = { 'constant 0': () => 0, 'constant 1': () => 1, 'balanced: x0': x => (x >> 2) & 1, 'balanced: x0 XOR x2': x => ((x >> 2) ^ x) & 1, 'balanced: parity': x => ((x >> 2) ^ (x >> 1) ^ x) & 1 };
  W.qdj = () => {
    let name = 'balanced: x0';
    const out = h('div'), pick = h('div', { class: 'chips' });
    function render() {
      pick.innerHTML = '';
      pick.append(h('span', { class: 'muted small-label' }, 'Hidden f:'), ...Object.keys(DJ).map(k => chip(k, () => { name = k; render(); }, k === name)));
      const f = DJ[name];
      let st = Q.phaseWhere(uniform(3), i => f(i));
      const mid = st;
      st = hAll(st, 3);
      const p0 = Q.probs(st)[0];
      out.innerHTML = '';
      out.append(h('p', { class: 'small-label muted' }, 'After the phase oracle'), Q.ampBars(mid, 3),
        h('p', { class: 'small-label muted' }, 'After the last H gates: chance of reading 000'), DPS.ai.bars([{ label: '000', p: p0, hl: p0 > 0.99 }], { scale: 1 }),
        h('p', { class: 'emb-out', html: p0 > 0.99 ? `All signs equal: the H gates add every path into <b>000</b>. Constant, found with <b>one</b> oracle call (classically up to 5 of the 8 inputs).` : `Half the signs are flipped: the paths to 000 cancel exactly, and you never read 000. Balanced, with <b>one</b> oracle call.` }));
    }
    render();
    return box(pick, out);
  };
})();
