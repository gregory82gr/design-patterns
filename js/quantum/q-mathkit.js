/* Widgets of the optional "Under the hood" pages of Quantum Patterns (js/quantum/q-math-*.js).
   One example runs through all of them: the arrow at 30° of the first lesson, with the shadows 0.87 and 0.5.
   Simulator and bars: js/quantum/q-kit.js. Building blocks: js/depth-kit.js. */
(function () {
  const h = (...a) => DPS.h(...a);
  const W = DPS.ai.widgets, Q = DPS.q, { btn, says, slider, choice, table, svg, num } = DPS.depth;
  const box = (...kids) => h('div', { class: 'ai-widget q-widget' }, ...kids);
  const rad = d => d * Math.PI / 180, degs = v => num(v, 1) + '°', pct = (p, d = 0) => num(p * 100, d) + '%';
  const real = (...xs) => xs.map(x => [x, 0]);
  const line = (cls, x1, y1, x2, y2) => `<line class="${cls}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  const text = (x, y, s, cls = 'mid') => `<text class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${s}</text>`;
  const S2 = Math.SQRT1_2, note = s => h('p', { class: 'muted small' }, s), cap = s => h('p', { class: 'small-label muted' }, s);
  const count = (n, p) => { let k = 0; for (let i = 0; i < n; i++) if (Math.random() < p) k++; return k; };

  /* The circle of the first lesson: |0> up, |1> right, angles measured from "up".
     arrows: [angle, class, label, length]; axes: [angle, class, label]. */
  function dial(pic, arrows, axes = [[0, 'emb-axis', '|0⟩'], [90, 'emb-axis', '|1⟩']]) {
    const X = 130, Y = 112, R = 80, at = (a, r) => [X + r * Math.sin(rad(a)), Y - r * Math.cos(rad(a))];
    pic.innerHTML = `<circle class="ring" cx="${X}" cy="${Y}" r="${R}"/>` +
      axes.map(([a, cls, l]) => line(cls, ...at(a + 180, R), ...at(a, R)) + text(at(a, R + (l.length > 4 && a === 90 ? 28 : 15))[0], at(a, R + 15)[1] + 4, l)).join('') +
      arrows.map(([a, cls, l, r = 1]) => { const p = at(a, R * r); return line('vec ' + cls, X, Y, ...p) + `<circle class="tip ${cls}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5"/>` + (l ? text(at(a, R * r * 0.6)[0] + 14, at(a, R * r * 0.6)[1] - 4, l) : ''); }).join('');
  }
  const dialPic = label => svg(260, 224, label);

  /* ---------- 1. the space of a qubit ---------- */
  W.qmTurn = () => {
    const pic = svg(260, 224, 'One amplitude drawn as an arrow in the plane of complex numbers'), out = says();
    let t = 0;
    const cplx = (x, y) => (Math.abs(y) < 0.005 ? num(x) : Math.abs(x) < 0.005 ? num(y) + 'i' : `${num(x)} ${y < 0 ? '−' : '+'} ${num(Math.abs(y))}i`);
    function draw() {
      const x = S2 * Math.cos(rad(t)), y = S2 * Math.sin(rad(t)), px = 130 + 100 * x, py = 112 - 100 * y;
      pic.innerHTML = line('emb-axis', 25, 112, 235, 112) + line('emb-axis', 130, 14, 130, 210) + `<circle class="ring" cx="130" cy="112" r="70.7"/>` +
        line('gap', px, 112, px, py) + line('gap', 130, py, px, py) + line('vec a', 130, 112, px, py) + `<circle class="tip a" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.5"/>` +
        text(236, 104, 'ordinary numbers', 'gd-lab end') + text(137, 20, 'multiples of i', 'gd-lab');
      out.innerHTML = `Turned by ${t}°, the amplitude is <b>${cplx(x, y)}</b>. Its length squared: ${num(x)}² + ${num(y)}² = <b>${num(x * x + y * y)}</b>. The chance is always 50%.`;
    }
    const s = h('div');
    const setSlider = () => s.replaceChildren(slider('Direction of the amplitude', 0, 345, 15, t, v => { t = v; draw(); }, v => v + '°'));
    setSlider(); draw();
    return box(pic, s, h('div', { class: 'btn-row' }, btn('Multiply by i', () => { t = (t + 90) % 360; setSlider(); draw(); }, 'btn-primary'), btn('Multiply by −1', () => { t = (t + 180) % 360; setSlider(); draw(); })), out);
  };

  const KETS = { 0: ['|0⟩', 0], 1: ['|1⟩', 90], '+': ['|+⟩', 45], '-': ['|−⟩', -45] };
  W.qmOverlap = () => {
    const pic = dialPic('Two states as arrows of length 1, and the angle between them'), out = says();
    let a = 30, k = '+';
    function draw() {
      const [l, b] = KETS[k], c = [Math.cos(rad(a)), Math.sin(rad(a))], d = [Math.cos(rad(b)), Math.sin(rad(b))], o = c[0] * d[0] + c[1] * d[1];
      dial(pic, [[b, 'b', ''], [a, 'a', 'ψ']]);
      out.innerHTML = `Overlap of ${l} with ψ: ${num(d[0])} × ${num(c[0])} + ${num(d[1]).replace(/^−(.*)/, '(−$1)')} × ${num(c[1])} = <b>${num(o)}</b>. Squared: <b>${pct(o * o)}</b>. ` + (Math.abs(o) > 0.999 ? 'The same direction.' : Math.abs(o) < 0.001 ? 'A right angle: nothing in common.' : '');
    }
    draw();
    return box(choice('Compare ψ (violet) with:', Object.entries(KETS).map(([k, [l]]) => [k, l]), k, x => { k = x; draw(); }), pic, slider('Angle of ψ, from |0⟩', -90, 90, 5, a, v => { a = v; draw(); }, v => num(v) + '°'), out);
  };

  W.qmDims = () => {
    let n = 1;
    const show = h('div'), out = says();
    function draw() {
      const d = 2 ** n;
      show.replaceChildren(table(null, ['', ''], [['qubits', num(n)], ['directions at right angles', num(d)], ['a list of values that fits', n < 3 ? `${d} numbers` : n === 6 ? 'an 8 × 8 image' : n === 10 ? 'a 32 × 32 image' : n === 20 ? 'a 1,024 × 1,024 image' : `${num(d)} numbers`]], i => (i === 1 ? 'am-hi' : null)));
      out.innerHTML = n === 1 ? 'Two directions: the circle of the first lesson, plus the turns of the amplitudes.' : n < 4 ? `The directions are ${Array.from({ length: d }, (_, i) => Q.label(n, i)).join(', ')}. Each one is at a right angle to all the others.` : 'Nobody can draw this. The rules are the same as in the plane: arrows, lengths and angles.';
    }
    draw();
    return box(slider('Qubits', 1, 20, 1, n, v => { n = v; draw(); }), show, out);
  };

  /* ---------- 2. measurement ---------- */
  W.qmBasis = () => {
    const pic = dialPic('The arrow of the qubit and the two directions the measurement asks about'), bars = h('div'), out = says();
    let a = 30, b = 0;
    function draw() {
      dial(pic, [[a, 'a', 'ψ']], [[b, 'gap', 'A'], [b + 90, 'gap', 'B']]);
      const p = Math.cos(rad(a - b)) ** 2;
      bars.replaceChildren(DPS.ai.bars([{ label: 'answer A', p }, { label: 'answer B', p: 1 - p }], { scale: 1 }));
      out.innerHTML = `Shadow on A: cos(${num(a)}° − ${num(b)}°) = ${num(Math.cos(rad(a - b)))}, squared <b>${pct(p, 1)}</b>. ` + (b === 0 ? 'A is |0⟩ and B is |1⟩: the usual question.' : b === 45 ? 'A is |+⟩ and B is |−⟩: this is “H, then measure”.' : 'Any pair of directions at a right angle is a possible question.');
    }
    draw();
    return box(pic, slider('Direction of the question', 0, 90, 5, b, v => { b = v; draw(); }, v => v + '°'), slider('Angle of the arrow', 0, 90, 5, a, v => { a = v; draw(); }, v => v + '°'), bars, out);
  };

  W.qmPartial = () => {
    const ST = { some: ['a little linked', [S2, 0, 0.5, 0.5]], bell: ['a Bell pair', [S2, 0, 0, S2]], free: ['not linked', [0.75, Math.sqrt(3) / 4, Math.sqrt(3) / 4, 0.25]] };
    let k = 'some', m = null;
    const show = h('div'), out = says();
    function draw() {
      const s = ST[k][1];
      if (m == null) { show.replaceChildren(cap('Before anyone looks'), Q.ampBars(real(...s), 2)); out.innerHTML = 'Read only q0, the left digit. q1 is not touched.'; return; }
      const keep = s.map((x, i) => (i >> 1 === m ? x : 0)), p = keep.reduce((t, x) => t + x * x, 0), after = keep.map(x => x / Math.sqrt(p));
      show.replaceChildren(cap(`q0 answered ${m}: cross out everything that says otherwise`), Q.ampBars(real(...keep), 2), cap(`Divide by √${num(p)}: length 1 again`), Q.ampBars(real(...after), 2));
      const before = s[1] ** 2 + s[3] ** 2, now = after[2 * m + 1] ** 2;
      out.innerHTML = `This answer had a chance of <b>${pct(p)}</b>. The chance that q1 reads 1 was ${pct(before)} and is now <b>${pct(now)}</b>. ` + (Math.abs(before - now) < 0.001 ? 'Nothing changed for q1: the two were not linked.' : 'What we know about q0 changed what q1 can answer.');
    }
    draw();
    return box(choice('The two qubits are:', Object.entries(ST).map(([k, [l]]) => [k, l]), k, x => { k = x; m = null; draw(); }), h('div', { class: 'btn-row' }, btn('q0 reads 0', () => { m = 0; draw(); }), btn('q0 reads 1', () => { m = 1; draw(); }), btn('Start over', () => { m = null; draw(); })), show, out);
  };

  W.qmOrder = () => {
    let a = 0, log = [];
    const pic = dialPic('The arrow of one qubit after each question'), seq = h('p', { class: 'q-seq' }), out = says();
    function draw(msg) {
      dial(pic, [[a, 'a', '']], [[0, 'emb-axis', '|0⟩'], [90, 'emb-axis', '|1⟩'], [45, 'gap', '|+⟩'], [-45, 'gap', '|−⟩']]);
      seq.innerHTML = 'So far: ' + (log.length ? log.slice(-7).map(x => `<b class="q-g">${x}</b>`).join(' → ') : '<span class="muted">a fresh qubit in |0⟩</span>');
      out.innerHTML = msg;
    }
    const ask = (name, b, l0, l1) => () => {
      const p = Math.cos(rad(a - b)) ** 2, first = Math.random() < p;
      a = first ? b : b === 45 ? -45 : 90;
      log.push(`${name}: ${first ? l0 : l1}`);
      draw(`The answer <b>${first ? l0 : l1}</b> had a chance of ${pct(first ? p : 1 - p)}. The arrow is now there.` + (Math.max(p, 1 - p) > 0.99 ? ' It was already there, so the answer was certain.' : ' What the previous question had settled is lost.'));
    };
    draw('Ask the same question twice, then ask the other one in between.');
    return box(pic, h('div', { class: 'btn-row' }, btn('Ask: 0 or 1?', ask('0/1', 0, '0', '1'), 'btn-primary'), btn('Ask: + or −?', ask('+/−', 45, '+', '−'), 'btn-primary'), btn('Fresh qubit', () => { a = 0; log = []; draw('A fresh qubit in |0⟩.'); })), seq, out);
  };

  /* ---------- 3. gates ---------- */
  const M = { X: [[0, 1], [1, 0]], Z: [[1, 0], [0, -1]], H: [[S2, S2], [S2, -S2]] };
  const mul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
  const on = (A, v) => A.map(r => r.reduce((s, x, k) => s + x * v[k], 0));
  const grid = (caption, A) => table(caption, ['', 'from |0⟩', 'from |1⟩'], A.map((r, i) => [`to |${i}⟩`, ...r.map(x => num(x))]));

  W.qmColumns = () => {
    let g = 'H', a = 30;
    const pic = dialPic('The arrow before and after the gate'), show = h('div'), out = says();
    function draw() {
      const v = [Math.cos(rad(a)), Math.sin(rad(a))], r = on(M[g], v), par = x => (x < -0.004 ? `(${num(x)})` : num(x));
      show.replaceChildren(grid(`The table of ${g}`, M[g]));
      dial(pic, [[a, 'b', ''], [Math.atan2(r[1], r[0]) * 180 / Math.PI, 'a', '']]);
      out.innerHTML = M[g].map((row, i) => `New amplitude of |${i}⟩: ${par(row[0])} × ${num(v[0])} + ${par(row[1])} × ${num(v[1])} = <b>${num(r[i])}</b>.`).join('<br>');
    }
    draw();
    return box(choice('Gate:', ['X', 'Z', 'H'].map(x => [x, x]), g, x => { g = x; draw(); }), show, pic, slider('Angle of the arrow before', 0, 90, 5, a, v => { a = v; draw(); }, v => v + '°'), out);
  };

  W.qmUnitary = () => {
    const T = { H: ['H', M.H], turn: ['a turn by 30°', [[Math.cos(rad(30)), -0.5], [0.5, Math.cos(rad(30))]]], erase: ['“always become 0”', [[1, 1], [0, 0]]], lean: ['a lean', [[1, 1], [0, 1]]] };
    let k = 'H';
    const show = h('div'), out = says();
    function draw() {
      const A = T[k][1], c = [0, 1].map(j => A.map(r => r[j])), len = c.map(v => v[0] ** 2 + v[1] ** 2), dot = c[0][0] * c[1][0] + c[0][1] * c[1][1], p = on(A, [S2, S2]).map(x => x * x);
      const good = len.every(x => Math.abs(x - 1) < 1e-9) && Math.abs(dot) < 1e-9;
      show.replaceChildren(grid('The table', A), table('The test', ['', 'needed', 'here'], [['length² of column 1', '1', num(len[0])], ['length² of column 2', '1', num(len[1])], ['overlap of the columns', '0', num(dot)], ['chances after |+⟩', '100%', pct(p[0] + p[1])]]));
      out.innerHTML = good ? '<b>A gate.</b> Its columns have length 1 and stand at a right angle, so every arrow keeps its length.' : '<b>Not a gate.</b> ' + (k === 'erase' ? 'Both |0⟩ and |1⟩ land on |0⟩. Nobody could tell afterwards where they came from.' : '|1⟩ gets longer on the way.');
    }
    draw();
    return box(choice('Table:', Object.entries(T).map(([k, [l]]) => [k, l]), k, x => { k = x; draw(); }), show, out);
  };

  W.qmProduct = () => {
    let list = ['H', 'Z', 'H'];
    const show = h('div'), circ = h('div', { class: 'q-mini' }), out = says();
    const same = (A, B, s) => A.every((r, i) => r.every((x, j) => Math.abs(x - s * B[i][j]) < 1e-9)), KNOWN = [['I (nothing)', [[1, 0], [0, 1]]], ...Object.entries(M)];
    function draw() {
      const P = list.reduce((A, g) => mul(M[g], A), [[1, 0], [0, 1]]), hit = KNOWN.map(([n, B]) => (same(P, B, 1) ? n : same(P, B, -1) ? '−' + n : null)).find(Boolean);
      circ.innerHTML = list.length ? Q.miniCircuit(['q0'], list.map(g => [{ q: 0, g }]), 'The circuit, read from left to right') : '';
      show.replaceChildren(grid(list.length ? `One table for the whole circuit: ${[...list].reverse().join(' · ')}` : 'No gate: nothing changes', P));
      out.innerHTML = hit ? `This is exactly <b>${hit}</b>.` + (hit[0] === '−' ? ' The minus sign in front is a global phase: no measurement can see it.' : '') : 'A gate without a name of its own, but still one 2 × 2 table.';
    }
    draw();
    return box(circ, h('div', { class: 'btn-row' }, ...['H', 'X', 'Z'].map(g => btn('Add ' + g, () => { list = [...list, g].slice(-6); draw(); })), btn('Remove last', () => { list = list.slice(0, -1); draw(); }), btn('H Z H', () => { list = ['H', 'Z', 'H']; draw(); })), show, out);
  };

  W.qmHalf = () => {
    let t = 60;
    const a = dialPic('The arrow of amplitudes on the circle'), b = dialPic('The same state on a slice of the Bloch sphere'), out = says();
    function draw() {
      dial(a, [[t / 2, 'a', '']]);
      dial(b, [[t, 'b', '']], [[0, 'emb-axis', '|0⟩'], [90, 'emb-axis', '|+⟩'], [180, 'emb-axis', '|1⟩'], [270, 'emb-axis', '|−⟩']]);
      const c = Math.cos(rad(t / 2)), s = Math.sin(rad(t / 2));
      out.innerHTML = `Ry(${t}°) on |0⟩ gives (${num(c)}, ${num(s)}), so the chance of 1 is <b>${pct(s * s)}</b>. ` + (t === 60 ? 'This is the arrow at 30° of the first lesson.' : t === 180 ? 'Opposite poles on the ball, a right angle on the circle.' : t === 360 ? 'A full turn of the ball: the amplitude is −1, not 1. The chances are those of |0⟩.' : t === 720 ? 'Only now are both arrows back.' : '');
    }
    draw();
    return box(h('div', { class: 'dp-pair' }, h('div', null, cap('Amplitudes: angle θ/2'), a), h('div', null, cap('Bloch sphere, from the side: angle θ'), b)), slider('Rotation θ', 0, 720, 15, t, v => { t = v; draw(); }, v => v + '°'), out);
  };

  /* ---------- 4. two qubits ---------- */
  W.qmTensor = () => {
    const G = { none: ['nothing yet', null], h0: ['H on q0', [[S2, 0, S2, 0], [0, S2, 0, S2], [S2, 0, -S2, 0], [0, S2, 0, -S2]]], h1: ['H on q1', [[S2, S2, 0, 0], [S2, -S2, 0, 0], [0, 0, S2, S2], [0, 0, S2, -S2]]], cx: ['CNOT', [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]]] };
    let v = [1, 0, 0, 0], last = 'none', log = [];
    const L = [0, 1, 2, 3].map(i => Q.label(2, i)), show = h('div'), out = says();
    function draw() {
      const A = G[last][1];
      show.replaceChildren(...(A ? [table(`The table of ${G[last][0]}`, ['', ...L], A.map((r, i) => [L[i], ...r.map(x => num(x))]), (i, j) => (Math.abs(A[i][j]) > 0.01 ? 'am-hi' : null))] : []), cap('The state now'), Q.ampBars(real(...v), 2));
      const c = 2 * Math.abs(v[0] * v[3] - v[1] * v[2]);
      out.innerHTML = (log.length ? `Applied: <b>${log.join(', then ')}</b>. ` : 'Both qubits are |0⟩. ') + (c > 0.99 ? 'A Bell pair.' : 'Still two separate qubits.');
    }
    const go = k => () => { v = on(G[k][1], v); last = k; log = [...log, G[k][0]].slice(-5); draw(); };
    draw();
    return box(h('div', { class: 'btn-row' }, btn('H on q0', go('h0'), 'btn-primary'), btn('H on q1', go('h1')), btn('CNOT', go('cx'), 'btn-primary'), btn('Start over', () => { v = [1, 0, 0, 0]; last = 'none'; log = []; draw(); })), show, out);
  };

  W.qmLinked = () => {
    let a = 45;
    const bars = h('div'), out = says();
    function draw() {
      const c = Math.cos(rad(a)), s = Math.sin(rad(a)), C = 2 * c * s;
      bars.replaceChildren(Q.ampBars(real(c, 0, 0, s), 2), cap('How linked are they?'), DPS.ai.bars([{ label: '0 to 1', p: C, text: num(C) }], { scale: 1 }));
      out.innerHTML = `2 × |${num(c)} × ${num(s)} − 0 × 0| = <b>${num(C)}</b>. ` + (C > 0.99 ? 'The largest possible: a Bell pair.' : C < 0.01 ? 'No link: this is a plain list of two separate qubits.' : 'Linked, but less than a Bell pair.');
    }
    draw();
    return box(slider('Share of |11⟩', 0, 90, 5, a, v => { a = v; draw(); }, v => pct(Math.sin(rad(v)) ** 2)), bars, out);
  };

  W.qmChsh = () => {
    let plan = [0, 0, 0, 0], quantum = false, res = null;
    const names = ['Ann, card 0', 'Ann, card 1', 'Ben, card 0', 'Ben, card 1'], A = [0, 45], B = [22.5, -22.5];
    const show = h('div'), pick = h('div', { class: 'chips' }), out = says();
    const wins = (x, y) => (quantum ? (x && y ? Math.sin(rad(A[x] - B[y])) ** 2 : Math.cos(rad(A[x] - B[y])) ** 2) : ((plan[x] ^ plan[2 + y]) === (x & y) ? 1 : 0));
    function draw() {
      const cs = [[0, 0], [0, 1], [1, 0], [1, 1]], ps = cs.map(([x, y]) => wins(x, y)), avg = ps.reduce((a, b) => a + b, 0) / 4;
      pick.replaceChildren(...(quantum ? [] : names.map((n, i) => h('button', { type: 'button', class: 'chip', onclick: () => { plan[i] ^= 1; res = null; draw(); } }, `${n}: says ${plan[i]}`))));
      show.replaceChildren(table(null, ['Cards', 'to win they must', 'they win'], cs.map(([x, y], i) => [`${x} and ${y}`, x && y ? 'answer differently' : 'answer the same', quantum ? pct(ps[i], 1) : ps[i] ? 'yes' : 'no']), (i, j) => (j === 1 && ps[i] > 0.5 ? 'am-hi' : null)));
      out.innerHTML = `On average they win <b>${pct(avg, 1)}</b> of the rounds.` + (res != null ? ` In 1,000 rounds just played: <b>${res}</b> wins.` : '') + (quantum ? ' No plan made in advance reaches this.' : avg > 0.7 ? ' Try all 16 plans: none does better than 75%.' : ' Tap the answers to look for a better plan.');
    }
    draw();
    return box(choice('Ann and Ben use:', [[false, 'a plan made in advance'], [true, 'a Bell pair per round']], quantum, v => { quantum = v; res = null; draw(); }), pick, show,
      h('div', { class: 'btn-row' }, btn('Play 1,000 rounds', () => { res = 0; for (let i = 0; i < 1000; i++) if (Math.random() < wins(+(Math.random() < 0.5), +(Math.random() < 0.5))) res++; draw(); }, 'btn-primary')), out);
  };

  W.qmNoSignal = () => {
    let q = 'z';
    const show = h('div'), out = says();
    function draw() {
      const n = 1000, a = count(n, 0.5), b1 = q === 'z' ? a : count(a, 0.5), b2 = q === 'z' ? 0 : count(n - a, 0.5);
      const l = q === 'z' ? ['0', '1'] : ['+', '−'];
      show.replaceChildren(table('1,000 Bell pairs. Ben always asks “0 or 1?”', ['', 'pairs', 'Ben reads 0'], [['All that Ben sees', '1,000', num(b1 + b2)], [`Ann got ${l[0]}`, num(a), num(b1)], [`Ann got ${l[1]}`, num(n - a), num(b2)]], (i) => (i === 0 ? 'am-hi' : null)));
      out.innerHTML = q === 'z' ? 'Sorted by Ann’s answers, the link is perfect. But Ben can sort his list only after Ann has told him her answers. The first row alone is a coin.' : 'Ann asked another question, and the two lower rows changed completely. The first row did not: still a coin. Ben can’t tell what Ann asked, or whether she asked at all.';
    }
    draw();
    return box(choice('Ann asks:', [['z', '0 or 1?'], ['x', '+ or −?']], q, x => { q = x; draw(); }), show, h('div', { class: 'btn-row' }, btn('Another 1,000 pairs', draw)), out);
  };

  /* ---------- 5. teleportation ---------- */
  W.qmTeleport = () => {
    let a = 30, k = 0, st, m;
    const circ = h('div', { class: 'q-mini' }), bars = h('div'), pic = dialPic('The arrow Ann wants to send and the arrow Ben holds'), out = says(), n = 3;
    circ.innerHTML = Q.miniCircuit(['q0 ψ', 'q1 Ann', 'q2 Ben'], [[{ c: 0, t: 1 }], [{ q: 0, g: 'H' }], [{ q: 0, g: 'M' }, { q: 1, g: 'M' }], [{ q: 2, g: 'X?', cls: 'ph' }], [{ q: 2, g: 'Z?', cls: 'ph' }]], 'Teleportation: CNOT and H on Ann’s side, two measurements, then X and Z on Ben’s side if the bits say so');
    const start = () => { const c = Math.cos(rad(a)) * S2, s = Math.sin(rad(a)) * S2; st = real(c, 0, 0, c, s, 0, 0, s); m = null; k = 0; };
    const ben = () => { const i = (m[0] << 2) | (m[1] << 1); return [st[i][0], st[i + 1][0]]; };
    function draw() {
      bars.replaceChildren(cap('Three qubits: q0 and q1 are Ann’s, q2 is Ben’s'), Q.ampBars(st, n, { hideZero: true }));
      const arrows = [[a, 'b', '']];
      if (m) { const b = ben(); arrows.push([Math.atan2(b[1], b[0]) * 180 / Math.PI, 'a', '']); }
      dial(pic, arrows);
      out.innerHTML = [`<b>Start.</b> q0 holds the arrow, (${num(Math.cos(rad(a)))}, ${num(Math.sin(rad(a)))}). q1 and q2 are a Bell pair.`,
        '<b>CNOT.</b> Ann links her message to her half of the pair.',
        '<b>H.</b> Now all eight amplitudes are in play. Look at the last digit in each group of two: it is always the message, turned in one of four ways.',
        m ? `<b>Ann measures</b> and gets <b>${m[0]}${m[1]}</b>. Her arrow is gone. Ben holds (${ben().map(x => num(x)).join(', ')})${m[0] || m[1] ? ', which is not yet the message.' : ', which happens to be the message already. He doesn’t know that yet.'}` : '',
        m ? `<b>Ann phones: “${m[0]}${m[1]}”.</b> ${m[1] ? 'Ben applies X. ' : 'No X. '}${m[0] ? 'Ben applies Z. ' : 'No Z. '}He now holds (${ben().map(x => num(x)).join(', ')}): <b>the arrow Ann had</b>.` : ''][k];
      next.textContent = ['Ann: CNOT', 'Ann: H', 'Ann: measure both', 'Phone the two bits', 'Send another one'][k];
    }
    const next = btn('', () => {
      if (k === 0) st = Q.cnot(st, n, 0, 1);
      else if (k === 1) st = Q.apply1(st, n, 0, Q.GATES.H);
      else if (k === 2) { const i = Q.sample(Q.probs(st)) >> 1; m = [i >> 1, i & 1]; const p = Q.probs(st), t = Math.sqrt(p[2 * i] + p[2 * i + 1]); st = st.map((x, j) => (j >> 1 === i ? [x[0] / t, x[1] / t] : [0, 0])); }
      else if (k === 3) { if (m[1]) st = Q.apply1(st, n, 2, Q.GATES.X); if (m[0]) st = Q.apply1(st, n, 2, Q.GATES.Z); }
      else { start(); draw(); return; }
      k++; draw();
    }, 'btn-primary');
    start(); draw();
    return box(circ, slider('Arrow to send', 0, 90, 5, a, v => { a = v; start(); draw(); }, v => v + '°'), h('div', { class: 'btn-row' }, next, btn('Start over', () => { start(); draw(); })), out, pic, bars);
  };

  W.qmCopy = () => {
    let a = 45;
    const show = h('div'), out = says();
    function draw() {
      const c = Math.cos(rad(a)), s = Math.sin(rad(a));
      show.replaceChildren(cap('What a real copy would be: the same arrow twice'), Q.ampBars(real(c * c, c * s, c * s, s * s), 2), cap('What CNOT gives'), Q.ampBars(real(c, 0, 0, s), 2));
      out.innerHTML = c * s < 0.001 ? 'At |0⟩ and |1⟩ the two agree: ordinary bits can be copied.' : `|01⟩ and |10⟩ should have the amplitude ${num(c)} × ${num(s)} = <b>${num(c * s)}</b>, but CNOT leaves them at <b>0</b>. This is a linked pair, not two copies.`;
    }
    draw();
    return box(slider('Arrow to copy', 0, 90, 15, a, v => { a = v; draw(); }, v => v + '°'), show, out);
  };

  W.qmTwoBits = () => {
    let bits = false, a = 30;
    const bars = h('div'), out = says();
    function draw() {
      const c = Math.cos(rad(a)) ** 2, n = 1000; let k = 0;
      for (let i = 0; i < n; i++) { const flip = Math.random() < 0.5; if (Math.random() < (bits || !flip ? c : 1 - c)) k++; }
      bars.replaceChildren(DPS.ai.bars([{ label: 'reads 0', p: k / n, text: String(k) }, { label: 'reads 1', p: 1 - k / n, text: String(n - k) }], { scale: 1 }));
      out.innerHTML = bits ? `With the two bits, Ben repairs each qubit first. His counts show the arrow Ann sent: about <b>${pct(c)}</b> zeros.` : 'Without the two bits, Ben sees a <b>coin</b>, whatever Ann sent. Move the arrow: nothing changes on his side.';
    }
    draw();
    return box(choice('Ben measures:', [[false, 'before the two bits arrive'], [true, 'after the two bits, with X and Z']], bits, v => { bits = v; draw(); }), slider('Arrow that Ann sends, 1,000 times', 0, 90, 5, a, v => { a = v; draw(); }, v => v + '°'), bars, out);
  };

  /* ---------- 6. Grover ---------- */
  const PLANE = [[0, 'emb-axis', 'marked'], [90, 'emb-axis', 'others']];
  W.qmPlane = () => {
    let n = 2, m = 1;
    const pic = dialPic('The start state between “marked” and “others”'), out = says();
    function draw() {
      const N = 2 ** n, k = Math.min(m, N / 2), s = Math.sqrt(k / N), t = Math.asin(s) * 180 / Math.PI;
      dial(pic, [[90 - t, 'a', '']], PLANE);
      out.innerHTML = `${num(N)} items, ${k} marked: sin θ = √(${k} ÷ ${num(N)}) = ${num(s, 3)}, so θ = <b>${num(t, 2)}°</b>. ` + (N === 4 && k === 1 ? 'The shadows are 0.5 and 0.87. You know this arrow.' : `The chance of a marked item is still only ${pct(k / N, 2)}.`);
    }
    draw();
    return box(pic, slider('Qubits', 2, 16, 1, n, v => { n = v; draw(); }), slider('Marked items', 1, 4, 1, m, v => { m = v; draw(); }), out);
  };

  W.qmMirrors = () => {
    let N = 4, up, half, k;
    const pic = dialPic('The arrow, its mirror line and where the arrow lands'), out = says(), th = () => Math.asin(1 / Math.sqrt(N)) * 180 / Math.PI;
    function reset() { up = th(); half = false; k = 0; draw(null, `The arrow starts ${degs(up)} above “others”.`); }
    function draw(from, msg) {
      dial(pic, [...(from == null ? [] : [[90 - from, 'b', '']]), [90 - up, 'a', '']], [...PLANE, [90 - th(), 'gap', '|s⟩']]);
      out.innerHTML = msg + ` Chance of the marked item: <b>${pct(Math.sin(rad(up)) ** 2, 1)}</b>.`;
      next.textContent = half ? '2. Mirror at |s⟩ (diffusion)' : '1. Mirror at “others” (oracle)';
    }
    const next = btn('', () => {
      const from = up;
      if (!half) { up = -up; half = true; draw(from, `The oracle flips the sign of the marked part: ${degs(from)} becomes ${degs(up)}.`); }
      else { up = 2 * th() - up; half = false; k++; draw(from, `The diffusion mirrors the arrow at |s⟩: 2 × ${degs(th())} − (${degs(from)}) = ${degs(up)}. After ${k} full step${k > 1 ? 's' : ''} the arrow has turned by ${k} × ${degs(2 * th())}.`); }
    }, 'btn-primary');
    reset();
    return box(choice('Items:', [4, 8, 16, 64].map(x => [x, String(x)]), N, x => { N = x; reset(); }), pic, h('div', { class: 'btn-row' }, next, btn('Start over', reset)), out);
  };

  W.qmRace = () => {
    let e = 6, k = 100;
    const show = h('div'), s = h('div'), out = says(), best = () => Math.floor(Math.PI / 4 * Math.sqrt(10 ** e));
    function draw() {
      const N = 10 ** e, t = Math.asin(1 / Math.sqrt(N)), a = Math.sin((2 * k + 1) * t);
      show.replaceChildren(table(`After ${num(k)} calls, among ${num(N)} items`, ['', 'classical', 'Grover'], [['what grows', 'the chance', 'the amplitude'], ['added per call', `1 ÷ ${num(N)}`, `about 2 ÷ ${num(Math.sqrt(N))}`], ['chance of success', pct(k / N, 3), pct(a * a, 3)]], i => (i === 2 ? 'am-hi' : null)));
      out.innerHTML = k === best() ? 'Grover is done. The classical search has only begun.' : `Grover needs about <b>${num(best())}</b> calls here. The amplitude is squared only at the end.`;
    }
    const setS = () => { k = Math.min(k, best()); s.replaceChildren(slider('Calls so far', 1, best(), 1, k, v => { k = v; draw(); }, v => num(v))); };
    setS(); draw();
    return box(choice('Items:', [2, 4, 6].map(x => [x, num(10 ** x)]), e, x => { e = x; setS(); draw(); }), s, show, out);
  };

  /* ---------- 7. Fourier and Shor ---------- */
  W.qmTips = () => {
    let r = 4, k = 1;
    const pic = svg(300, 200, 'The arrows of all inputs, joined head to tail'), out = says();
    function draw() {
      const n = 16 / r, L = 224 / n, pts = [[0, 0]];
      for (let j = 0; j < n; j++) { const t = 2 * Math.PI * k * r * j / 16, p = pts[j]; pts.push([p[0] + L * Math.cos(t), p[1] - L * Math.sin(t)]); }
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), ox = 150 - (Math.min(...xs) + Math.max(...xs)) / 2, oy = 100 - (Math.min(...ys) + Math.max(...ys)) / 2;
      pic.innerHTML = pts.slice(1).map((p, j) => line('vec ' + 'ab'[j % 2], pts[j][0] + ox, pts[j][1] + oy, p[0] + ox, p[1] + oy)).join('') + `<circle class="knot" cx="${(pts[0][0] + ox).toFixed(1)}" cy="${(pts[0][1] + oy).toFixed(1)}" r="5"/>`;
      const turn = k * r / 16, whole = Number.isInteger(turn);
      out.innerHTML = `Output ${k}: from one arrow to the next, ${k} × ${r} ÷ 16 = <b>${num(turn, 3)}</b> of a turn. ` + (whole ? `Whole turns, so all ${n} arrows point the same way. <b>Output ${k} is a peak</b>, with a chance of ${pct(1 / r, 1)}.` : 'The arrows walk in a circle and end where they started. <b>The sum is 0</b>: this output never appears.');
    }
    draw();
    return box(choice('Period r:', [2, 4, 8].map(x => [x, String(x)]), r, x => { r = x; draw(); }), slider('Output k', 0, 15, 1, k, v => { k = v; draw(); }), pic, out, note('The orange dot is where the walk begins.'));
  };

  const gcd = (a, b) => (b ? gcd(b, a % b) : a), pow = (a, e, m) => { let r = 1; for (let i = 0; i < e; i++) r = r * a % m; return r; };
  const order = (a, m) => { let r = 1; while (pow(a, r, m) !== 1) r++; return r; };
  W.qmPowers = () => {
    const C = [[15, 7], [15, 14], [21, 2], [21, 4], [35, 2]];
    let i = 0;
    const show = h('div'), out = says();
    function draw() {
      const [N, a] = C[i], r = order(a, N), half = pow(a, r / 2, N), f = [gcd(half - 1, N), gcd(half + 1, N)];
      show.replaceChildren(h('p', { class: 'q-seq' }, `Powers of ${a}, remainder after dividing by ${N}: `, h('b', null, Array.from({ length: Math.min(r, 12) + 1 }, (_, x) => pow(a, x, N)).join(' → '))));
      out.innerHTML = `Back at 1 after <b>r = ${r}</b> steps. ` + (r % 2 ? 'r is odd, so there is no half way. Pick another a.' : `Half way stands <b>${half}</b>, and ${half}² leaves the remainder 1. So ${N} divides (${half} − 1) × (${half} + 1) = ${half - 1} × ${half + 1}. ` + (f.some(x => x === 1 || x === N) ? `But ${half + 1} is a multiple of ${N} already: no factor found. Pick another a.` : `Common divisors with ${N}: <b>${f[0]}</b> and <b>${f[1]}</b>.`));
    }
    draw();
    return box(choice('Number and a:', C.map(([N, a], j) => [j, `${N}, a = ${a}`]), i, j => { i = j; draw(); }), show, out);
  };

  W.qmFraction = () => {
    let k = 5;
    const show = h('div'), out = says();
    function draw() {
      const y = Math.round(512 * k / 6), rows = [];
      let n = y, d = 512, p = [0, 1], q = [1, 0]; // convergents p/q
      while (d) { const w = Math.floor(n / d); p = [p[1], w * p[1] + p[0]]; q = [q[1], w * q[1] + q[0]]; [n, d] = [d, n - w * d]; if (q[1] > 0) rows.push([p[1], q[1]]); }
      const fit = rows.filter(x => x[1] < 21).pop(), ok = pow(2, fit[1], 21) === 1;
      show.replaceChildren(table(`Simple fractions close to ${y} ÷ 512 = ${num(y / 512, 4)}`, ['fraction', 'value', 'below 21?'], rows.map(x => [`${num(x[0])} / ${num(x[1])}`, num(x[0] / x[1], 4), x[1] < 21 ? 'yes' : 'too large']), i => (rows[i] === fit ? 'am-hi' : null)));
      out.innerHTML = `The last simple one is ${fit[0]}/${fit[1]}, so we try r = <b>${fit[1]}</b>. Check: 2<sup>${fit[1]}</sup> leaves the remainder ${pow(2, fit[1], 21)}. ` + (ok ? '<b>Period found.</b>' : 'Not 1. The fraction was shortened and lost a part of r. Run again.');
    }
    draw();
    return box(choice('The quantum step measured:', [1, 2, 3, 4, 5].map(x => [x, String(Math.round(512 * x / 6))]), k, x => { k = x; draw(); }), show, out);
  };

  /* ---------- 8. security ---------- */
  W.qmRsa = () => {
    let m = 4;
    const show = h('div'), out = says();
    const inv = (e, r) => { let d = 1; while (e * d % r !== 1 % r) d++; return d; };
    function draw() {
      const c = pow(m, 3, 33), r = order(c, 33), d = inv(3, r);
      show.replaceChildren(table(null, ['', 'calculation (remainder by 33)', ''], [['Anyone locks', `${m}³`, String(c)], ['The owner opens, with the secret 7', `${c}⁷`, String(pow(c, 7, 33))], [`An attacker finds the period of ${c}`, `${c} → … → 1`, `r = ${r}`], ['and makes a key from it', `3 × ${d} = 1 more than a multiple of ${r}`, `key ${d}`], ['The attacker opens', `${c}${{ 1: '', 2: '²', 3: '³', 7: '⁷' }[d]}`, String(pow(c, d, 33))]], (i, j) => (j === 1 && i > 2 ? 'am-hi' : null)));
      out.innerHTML = `The attacker never learned the secret 7, and never needed 33 = 3 × 11. <b>The period was enough.</b>`;
    }
    draw();
    return box(choice('Secret message:', [2, 4, 5, 7, 8, 13].map(x => [x, String(x)]), m, x => { m = x; draw(); }), show, out);
  };

  W.qmKeys = () => {
    const R = [[2048, 112], [3072, 128], [7680, 192], [15360, 256]], sup = n => `2<sup>${n}</sup>`;
    let i = 0;
    const show = h('div'), out = says();
    function draw() {
      const [n, s] = R[i], x = (n / 2048) ** 3, A = [[128, 64], [192, 96], [256, 128]];
      const cell = html => h('span', { html });
      show.replaceChildren(
        table('RSA: work compared with a 2,048-bit key', ['', 'this key'], [['classical attack', cell(i ? `${sup(s - 112)} times more` : 'the starting point')], ['Shor', cell(i ? `about ${num(x, 0)} times more` : 'the starting point')]], a => (a ? 'am-hi' : null)),
        table('AES: tries to find the key', ['', 'classical', 'Grover'], A.map(([k, g]) => [`AES-${k}`, cell(sup(k)), cell(sup(g))])));
      out.innerHTML = i ? `A key of ${num(n)} bits stops a classical attacker, but Shor only needs about ${num(x, 0)} times the work. Longer RSA keys are no way out.` : 'Choose a longer RSA key and compare the two rows.';
    }
    draw();
    return box(choice('RSA key, in bits:', R.map(([n], j) => [j, num(n)]), i, j => { i = j; draw(); }), show, out);
  };

  W.qmLattice = () => {
    const a = [3, 11, 6], e = [1, -1, 0], q = 17, s = 5, mod = x => ((x % q) + q) % q, inv = x => { let y = 1; while (x * y % q !== 1) y++; return y; };
    let noise = true, bit = 1;
    const show = h('div'), out = says();
    function draw() {
      const b = a.map((x, i) => mod(x * s + (noise ? e[i] : 0))), guess = a.map((x, i) => mod(b[i] * inv(x)));
      show.replaceChildren(table('The public key: three equations, remainders by 17', ['', 'solved for s'], a.map((x, i) => [`${x} × s ${noise ? '≈' : '='} ${b[i]}`, `s = ${guess[i]}`]), i => (guess[i] === s ? 'am-hi' : null)));
      const u = mod(a[0] + a[2]), v = mod(b[0] + b[2] + 8 * bit), w = mod(v - s * u);
      out.innerHTML = (noise ? 'Small errors, and the three equations point to three different secrets. An attacker can’t tell which to trust. ' : 'Without errors every equation gives the secret away at once. ') +
        `<br><b>To send the bit ${bit}</b>, add two equations and ${bit ? 'add 8 (half of 17)' : 'add nothing'}: (${u}, ${v}). The owner knows s = 5 and computes ${v} − 5 × ${u}, remainder <b>${w}</b>: ${w > 4 && w < 13 ? 'close to 8, so the bit is <b>1</b>' : 'close to 0, so the bit is <b>0</b>'}.`;
    }
    draw();
    return box(choice('Errors in the equations:', [[true, 'small ones'], [false, 'none']], noise, v => { noise = v; draw(); }), choice('Bit to send:', [[0, '0'], [1, '1']], bit, v => { bit = v; draw(); }), show, out, note('A toy with one secret number. ML-KEM-768 hides 768 of them and works with remainders by 3,329.'));
  };

  W.qmBb84 = () => {
    let eve = false;
    const show = h('div'), out = says(), coin = () => +(Math.random() < 0.5), B = ['0/1', '+/−'];
    function draw() {
      let kept = 0, wrong = 0; const rows = [];
      for (let i = 0; i < 400; i++) {
        const bit = coin(), a = coin(), b = coin(); let val = bit, basis = a;
        if (eve) { const g = coin(); if (g !== basis) val = coin(); basis = g; } // she measures and sends on what she saw
        const read = b === basis ? val : coin(), ok = a === b;
        if (ok) { kept++; if (read !== bit) wrong++; }
        if (i < 8) rows.push([String(i + 1), `${bit} as ${B[a]}`, B[b], ok ? String(read) : 'dropped', ok, read !== bit]);
      }
      show.replaceChildren(table('The first 8 of 400 qubits', ['', 'Ann sends', 'Ben asks', 'Ben keeps'], rows.map(r => r.slice(0, 4)), (i, j) => (j === 2 ? (!rows[i][4] ? 'am-cut' : rows[i][5] ? 'am-bad' : 'am-hi') : null)));
      out.innerHTML = `Same question by chance: <b>${kept}</b> of 400 kept. Errors among them: <b>${wrong}</b>, or ${pct(wrong / kept, 1)}. ` + (eve ? 'About a quarter is wrong. Ann and Ben compare a few, see it, and throw the key away.' : 'No errors, so nobody listened. The rest becomes the key.');
    }
    draw();
    return box(choice('On the line:', [[false, 'nobody'], [true, 'Eve measures every qubit']], eve, v => { eve = v; draw(); }), h('div', { class: 'btn-row' }, btn('Send another 400', draw, 'btn-primary')), show, out);
  };

  /* ---------- 9. noise and energy ---------- */
  W.qmMix = () => {
    let k = 100;
    const show = h('div'), out = says();
    function draw() {
      const c = k / 200;
      show.replaceChildren(table('The density matrix', ['', '|0⟩', '|1⟩'], [['|0⟩', '0.5', num(c, 3)], ['|1⟩', num(c, 3), '0.5']], (i, j) => (i !== j ? 'am-hi' : null)),
        DPS.ai.bars([{ label: '0, measured now', p: 0.5 }, { label: '0, after an H', p: 0.5 + c }], { scale: 1, cls: 'wide-labels' }));
      out.innerHTML = k === 100 ? 'The state |+⟩. A second H brings back 0 for certain.' : k === 0 ? 'A coin. H changes nothing: <b>50%</b> before and after. The interference is gone.' : `In between: H gives 0 in <b>${pct(0.5 + c, 1)}</b> of the runs. A plain measurement still shows 50%, so it can’t see the damage.`;
    }
    draw();
    return box(slider('Phase that survives the noise', 0, 100, 5, k, v => { k = v; draw(); }, v => v + '%'), show, out);
  };

  W.qmInside = () => {
    let a = 45;
    const pic = dialPic('A slice of the Bloch ball with the arrow of one qubit inside'), out = says();
    function draw() {
      const z = Math.cos(rad(2 * a)), C = Math.sin(rad(2 * a));
      dial(pic, Math.abs(z) < 0.01 ? [[0, 'a', '', 0]] : [[z > 0 ? 0 : 180, 'a', '', Math.abs(z)]], [[0, 'emb-axis', '|0⟩'], [90, 'emb-axis', '|+⟩'], [180, 'emb-axis', '|1⟩'], [270, 'emb-axis', '|−⟩']]);
      out.innerHTML = `Averages of q0 alone: X 0, Y 0, Z <b>${num(z)}</b>. Link between the two qubits: <b>${num(C)}</b>. Check: ${num(Math.abs(z))}² + ${num(C)}² = 1. ` + (C > 0.99 ? 'Half of a Bell pair has <b>no arrow at all</b>. It sits in the center.' : C < 0.01 ? 'No link: the arrow reaches the surface.' : 'The stronger the link, the shorter the arrow.');
    }
    draw();
    return box(pic, slider('Share of |11⟩ in the pair', 0, 90, 5, a, v => { a = v; draw(); }, v => pct(Math.sin(rad(v)) ** 2)), out);
  };

  // H₂ of the VQE lesson, on the two states its circuit can reach: |01> and |10>.
  const HA = -1.8369, HB = -0.2453, HC = 0.1809, MID = (HA + HB) / 2, GAP = Math.hypot((HA - HB) / 2, HC), E0 = MID - GAP, E1 = MID + GAP, LOW = Math.atan2(HC, (HA - E1)) * 180 / Math.PI;
  const low = ((LOW + 90) % 180 + 180) % 180 - 90; // the angle of the lowest state, between −90° and 90°
  W.qmEnergy = () => {
    let a = 30;
    const pic = dialPic('The state between |01⟩ and |10⟩, with the two energy directions as dashed lines'), bars = h('div'), out = says();
    function draw() {
      const p = Math.cos(rad(a - low)) ** 2, E = p * E0 + (1 - p) * E1;
      dial(pic, [[a, 'a', 'ψ']], [[0, 'emb-axis', '|01⟩'], [90, 'emb-axis', '|10⟩'], [low, 'gap', ''], [low + 90, 'gap', '']]);
      bars.replaceChildren(DPS.ai.bars([{ label: num(E0, 3), p }, { label: num(E1, 3), p: 1 - p }], { scale: 1 }));
      out.innerHTML = `${num(p, 3)} × (${num(E0, 3)}) + ${num(1 - p, 3)} × (${num(E1, 3)}) = <b>${num(E, 3)}</b> hartree. ` + (E - E0 < 0.002 ? 'The lowest possible: this is what VQE looks for.' : 'An average of the two can’t be below the lower one.');
    }
    draw();
    return box(pic, slider('Angle of the state', -45, 90, 1, a, v => { a = v; draw(); }, v => num(v) + '°'), cap('Chance of each energy'), bars, out);
  };

  W.qmLift = () => {
    let k = 10;
    const FLAT = -1.0524, f = p => (1 - p) * E0 + p * FLAT, pic = svg(320, 180, 'Energy against noise: a straight line that rises from the true value'), out = says();
    const X = p => 34 + p * 520, Y = E => 160 - (E + 1.9) * 260;
    function draw() {
      const p = k / 100;
      pic.innerHTML = line('emb-axis', 34, 160, 310, 160) + line('emb-axis', 34, 12, 34, 160) + line('gap', X(0), Y(f(0)), X(3 * p), Y(f(3 * p))) +
        [[p, 'noise ×1'], [3 * p, 'noise ×3']].map(([x, l]) => `<circle class="tip b" cx="${X(x).toFixed(1)}" cy="${Y(f(x)).toFixed(1)}" r="5"/>` + text(X(x) + 4, Y(f(x)) + 20, l, 'gd-lab')).join('') +
        `<circle class="knot" cx="34" cy="${Y(f(0)).toFixed(1)}" r="5"/>` + text(40, 20, 'energy ↑', 'gd-lab') + text(310, 175, 'noise →', 'gd-lab end');
      out.innerHTML = `With ${k}% noise: ${num(1 - p)} × (−1.857) + ${num(p)} × (−1.052) = <b>${num(f(p), 3)}</b>, too high by ${num(f(p) - E0, 3)}. With three times the noise: ${num(f(3 * p), 3)}. The line through both points meets zero noise at (3 × (${num(f(p), 3)}) − (${num(f(3 * p), 3)})) ÷ 2 = <b>${num((3 * f(p) - f(3 * p)) / 2, 3)}</b>.`;
    }
    draw();
    return box(pic, slider('Noise', 1, 16, 1, k, v => { k = v; draw(); }, v => v + '%'), out);
  };
})();
