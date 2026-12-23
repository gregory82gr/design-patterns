/* Widgets of the optional "Under the hood" pages of AI Patterns (js/ai/ai-math-*.js).
   They continue the examples of the lessons: "The cat sat on the mat", the breakfast scores, the judge of the
   lamp shop. Building blocks: js/depth-kit.js. */
(function () {
  const h = (...a) => DPS.h(...a);
  const W = DPS.ai.widgets, { btn, box, says, slider, choice, table, svg, num } = DPS.depth;
  const softmax = zs => DPS.ai.softmax(zs, 1);
  const pct = (p, d = 0) => (p > 0 && p < 0.5 / 10 ** (d + 2) ? '<' + (1 / 10 ** d) + '%' : num(p * 100, d) + '%');
  const mul = (v, M) => M[0].map((_, j) => v.reduce((s, x, i) => s + x * M[i][j], 0)); // row vector times matrix
  const vec = v => `(${v.map(x => num(x)).join(', ')})`;
  const line = (cls, x1, y1, x2, y2) => `<line class="${cls}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  const text = (x, y, s, cls = '') => `<text class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${s}</text>`;

  /* Toy embeddings of the running sentence, and the three matrices that give the Q, K and V of the attention lesson. */
  const WORDS = ['the', 'cat', 'sat'], E = [[1, 0, 0], [0, 1, 0], [0, 1, 1]];
  const WQ = [[1, 0], [1, 1], [-1, 1]], WK = [[1, 0], [0, 2], [1, -1]], WV = [[1, 0], [0, 1], [0.5, -0.5]];

  /* ---------- 1. vectors and matrices ---------- */
  W.unitArrows = () => {
    const pic = svg(300, 190, 'Two arrows of length 1, the angle between them and the straight line between their tips'), out = says();
    let deg = 53;
    function draw() {
      const t = deg * Math.PI / 180, R = 120, ox = 150, oy = 160, c = Math.cos(t);
      const bx = ox + R * c, by = oy - R * Math.sin(t);
      pic.innerHTML = line('emb-axis', 20, oy, 280, oy) + line('gap', ox + R, oy, bx, by) + line('vec a', ox, oy, ox + R, oy) + line('vec b', ox, oy, bx, by) +
        `<path class="ring" d="M${ox + 26},${oy} A26,26 0 0 0 ${(ox + 26 * c).toFixed(1)},${(oy - 26 * Math.sin(t)).toFixed(1)}"/>` + text(ox + R + 4, oy + 16, 'a') + text(bx - 4, by - 8, 'b');
      const d2 = 2 - 2 * c;
      out.innerHTML = `Dot product (cosine): <b>${num(c)}</b>. Distance between the tips: <b>${num(Math.sqrt(d2))}</b>. Distance squared: <b>${num(d2)}</b> = 2 − 2 × ${num(c)}.`;
    }
    draw();
    return box(pic, slider('Angle between the arrows', 0, 180, 1, deg, v => { deg = v; draw(); }, v => v + '°'), out);
  };

  W.matrixGrid = () => {
    const pic = svg(300, 250, 'A square on a grid, and the same square after the matrix has moved every point'), out = says();
    const PRE = { same: [1, 0, 0, 1], stretch: [2, 0, 0, 1], turn: [0, 1, -1, 0], lean: [1, 0, 1, 1], flat: [1, 0.5, 1, 0.5] };
    let M = PRE.stretch;
    const S = 30, ox = 150, oy = 125, P = ([x, y]) => [ox + x * S, oy - y * S], go = (x, y) => mul([x, y], [[M[0], M[1]], [M[2], M[3]]]);
    function draw() {
      let s = '';
      for (let k = -4; k <= 4; k++) s += line('grid', ox + k * S, 5, ox + k * S, 245) + line('grid', 30, oy + k * S, 270, oy + k * S);
      for (let k = -3; k <= 3; k++) s += line('grid2', ...P(go(k, -3)), ...P(go(k, 3))) + line('grid2', ...P(go(-3, k)), ...P(go(3, k)));
      const sq = [[0, 0], [1, 0], [1, 1], [0, 1]], pts = q => q.map(p => P(p).map(x => x.toFixed(1)).join()).join(' ');
      s += `<polygon class="ghost" points="${pts(sq)}"/><polygon class="shape" points="${pts(sq.map(p => go(...p)))}"/>`;
      s += line('vec a', ...P([0, 0]), ...P(go(1, 0))) + line('vec b', ...P([0, 0]), ...P(go(0, 1)));
      pic.innerHTML = s;
      const r = go(2, 1);
      out.innerHTML = `(1, 0) lands on the first row, <b>${vec(M.slice(0, 2))}</b>; (0, 1) lands on the second, <b>${vec(M.slice(2))}</b>. So (2, 1) = twice the first plus the second = <b>${vec(r)}</b>.`;
    }
    draw();
    const names = [['same', 'Change nothing'], ['stretch', 'Stretch'], ['turn', 'Quarter turn'], ['lean', 'Lean'], ['flat', 'Flatten']];
    return box(choice('Matrix:', names, 'stretch', k => { M = PRE[k]; draw(); }), pic, out);
  };

  W.lookup = () => {
    let at = 1;
    const show = h('div'), out = says();
    function draw() {
      const one = WORDS.map((_, i) => (i === at ? 1 : 0));
      show.replaceChildren(table('The embedding table: one row per token', ['', '1', '2', '3'], WORDS.map((w, i) => [`${i} · ${w}`, ...E[i].map(x => num(x))]), i => (i === at ? 'am-hi' : null)));
      out.innerHTML = `“${WORDS[at]}” has id ${at}, written as ${vec(one)}. Multiply: ${one.map((x, i) => `${x} × ${vec(E[i])}`).join(' + ')} = <b>${vec(E[at])}</b>, exactly row ${at}.`;
    }
    draw();
    return box(choice('Token:', WORDS.map((w, i) => [i, w]), at, i => { at = i; draw(); }), show, out);
  };

  W.bends = () => {
    const f = x => 0.55 + 0.38 * Math.sin(2.4 * x - 0.5) + 0.05 * x; // the curve to imitate, x from 0 to 4
    const pic = svg(320, 180, 'A dashed curve and a line with a few bends that tries to follow it'), out = says();
    let n = 0;
    const X = x => 20 + x * 70, Y = y => 160 - y * 125;
    function draw() {
      let aim = '';
      for (let k = 0; k <= 80; k++) aim += `${k ? 'L' : 'M'}${X(k / 20).toFixed(1)},${Y(f(k / 20)).toFixed(1)}`;
      const xs = Array.from({ length: n + 2 }, (_, i) => 4 * i / (n + 1));
      const at = x => { const w = 4 / (n + 1), i = Math.min(n, Math.floor(x / w)), t = x / w - i; return f(xs[i]) * (1 - t) + f(xs[i + 1]) * t; };
      let worst = 0;
      for (let k = 0; k <= 400; k++) worst = Math.max(worst, Math.abs(f(k / 100) - at(k / 100)));
      pic.innerHTML = `<path class="aim" d="${aim}"/><path class="gd-curve" d="${xs.map((x, i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`).join('')}"/>` + xs.slice(1, -1).map(x => `<circle class="knot" cx="${X(x).toFixed(1)}" cy="${Y(f(x)).toFixed(1)}" r="4"/>`).join('');
      out.innerHTML = n ? `<b>${n}</b> bend${n > 1 ? 's' : ''}: the largest miss is <b>${num(worst)}</b>.` : `No bend: a straight line, however many matrices you multiply. The largest miss is <b>${num(worst)}</b>.`;
    }
    draw();
    return box(pic, slider('Bends', 0, 16, 1, n, v => { n = v; draw(); }), out);
  };

  /* ---------- 2. probability ---------- */
  W.gapRatio = o => {
    let a = 3, b = 2, T = 1;
    const bars = h('div'), out = says();
    function draw() {
      const p = softmax([a / T, b / T]), r = Math.exp((a - b) / T);
      bars.replaceChildren(DPS.ai.bars([{ label: 'eggs', p: p[0] }, { label: 'toast', p: p[1] }], { scale: 1 }));
      out.innerHTML = o.temperature ? `Gap ${num(a - b)} ÷ temperature ${num(T, 1)} = <b>${num((a - b) / T)}</b>. Eggs are <b>${num(r, r < 100 ? 2 : 0)} times</b> as likely as toast.`
        : `Scores ${num(a)} and ${num(b)}: the gap is <b>${num(a - b)}</b>, so eggs are e<sup>${num(a - b)}</sup> = <b>${num(r)} times</b> as likely as toast.`;
    }
    draw();
    return o.temperature
      ? box(slider('Temperature', 0.2, 3, 0.1, T, v => { T = v; draw(); }, v => v.toFixed(1)), bars, out)
      : box(slider('Gap between the scores', -3, 4, 0.5, 1, v => { a = b + v; draw(); }, v => num(v)), bars, out,
        h('div', { class: 'btn-row' }, btn('Add 100 to both scores', () => { a += 100; b += 100; draw(); }), btn('Take 100 off both', () => { a -= 100; b -= 100; draw(); })));
  };

  W.chainOdds = () => {
    let p = 0.95, n = 10;
    const bars = h('div'), out = says();
    function draw() {
      const all = p ** n;
      bars.replaceChildren(DPS.ai.bars([{ label: 'one step', p }, { label: `all ${n}`, p: all }], { scale: 1 }));
      out.innerHTML = `${num(p)}<sup>${n}</sup> = <b>${num(all, 3)}</b>: all ${n} steps go right about <b>${num(all * 100, all < 0.1 ? 1 : 0)}</b> times in 100.`;
    }
    draw();
    return box(slider('Chance that one step goes right', 0.8, 1, 0.01, p, v => { p = v; draw(); }, v => Math.round(v * 100) + '%'), slider('Steps in a row', 1, 40, 1, n, v => { n = v; draw(); }), bars, out);
  };

  /* ---------- 3. attention ---------- */
  W.makeQKV = () => {
    let at = 2;
    const show = h('div'), out = says();
    const row = (v, M) => v.map((x, i) => (x ? `${x === 1 ? '' : num(x) + ' × '}${vec(M[i])}` : null)).filter(Boolean).join(' + ');
    function draw() {
      const e = E[at];
      show.replaceChildren(table(`“${WORDS[at]}” is ${vec(e)}. Three matrices, three new vectors`, ['', 'add up the rows', 'result'],
        [['Query', row(e, WQ), vec(mul(e, WQ))], ['Key', row(e, WK), vec(mul(e, WK))], ['Value', row(e, WV), vec(mul(e, WV))]], (i, j) => (j === 1 ? 'am-hi' : null)));
      out.innerHTML = 'The green column is the first table of the box in the attention lesson. The word is always the same; only the matrix it is multiplied by changes.';
    }
    draw();
    return box(choice('Word:', WORDS.map((w, i) => [i, w]), at, i => { at = i; draw(); }), show, out);
  };

  W.whyScale = () => {
    let k = 6, scaled = false;
    const bars = h('div'), out = says();
    function draw() {
      const d = 2 ** k, s = Math.sqrt(d), z = [1, 0, -1].map(x => (scaled ? x : x * s)), p = softmax(z);
      bars.replaceChildren(DPS.ai.bars(['cat', 'sat', 'the'].map((w, i) => ({ label: `${w}: ${num(z[i], 1)}`, p: p[i] })), { scale: 1 }));
      out.innerHTML = scaled ? `Divided by √${d} = ${num(s, 1)}, the scores are 1, 0 and −1 again. The weights stay the same for every length.`
        : `With ${d} numbers per vector, typical scores are about √${d} = <b>${num(s, 1)}</b> away from zero. ` + (p[0] > 0.99 ? 'One word takes everything and the others are ignored.' : 'All three words still get a share.');
    }
    draw();
    return box(slider('Numbers in each vector (d)', 0, 9, 1, k, v => { k = v; draw(); }, v => String(2 ** v)), choice('Scores:', [[false, 'as they are'], [true, 'divided by √d']], scaled, v => { scaled = v; draw(); }), bars, out);
  };

  W.causalMask = () => {
    let on = false;
    const show = h('div'), out = says();
    const Q = E.map(e => mul(e, WQ)), K = E.map(e => mul(e, WK));
    const S = Q.map(q => K.map(key => (q[0] * key[0] + q[1] * key[1]) / Math.SQRT2));
    function draw() {
      const A = S.map((r, i) => { const p = softmax(r.filter((_, j) => !on || j <= i)); return r.map((_, j) => (j < p.length ? p[j] : 0)); });
      show.replaceChildren(table('Who looks at whom (rows look at columns)', ['', ...WORDS], A.map((r, i) => [WORDS[i], ...r.map((x, j) => (on && j > i ? 'hidden' : num(x)))]), (i, j) => (on && j > i ? 'am-cut' : A[i][j] > 0.5 ? 'am-hi' : null)));
      out.innerHTML = on ? 'Each row still adds up to 1, but only over the words already written. “cat” now shares its attention between “the” and itself.' : 'Without the mask, “cat” gives 0.40 of its attention to “sat”, a word that comes later. While learning to guess the next word, that would be reading the answer.';
    }
    draw();
    return box(choice('The words that come later are:', [[false, 'visible'], [true, 'hidden']], on, v => { on = v; draw(); }), show, out);
  };

  W.pairCount = () => {
    let k = 3;
    const N = [10, 100, 500, 1000, 2000, 4000, 8000, 100000], out = says(), bars = h('div');
    function draw() {
      const n = N[k];
      bars.replaceChildren(table(null, ['', 'this prompt', 'twice as long'], [['tokens', num(n), num(2 * n)], ['pairs to score', num(n * n), num(4 * n * n)]]));
      out.innerHTML = `Twice the text, <b>four times</b> the pairs. This is per head and per layer. With the mask about half of them are skipped, but the growth is the same.`;
    }
    draw();
    return box(slider('Length of the prompt', 0, N.length - 1, 1, k, v => { k = v; draw(); }, v => num(N[v]) + ' tokens'), bars, out);
  };

  /* ---------- 4. learning ---------- */
  W.surprise = () => {
    const WORD = [['mat', 0.38], ['floor', 0.21], ['sofa', 0.15], ['windowsill', 0.11], ['keyboard', 0.08], ['moon', 0.01]];
    const pic = svg(320, 190, 'The curve of minus log p: close to zero when p is 1, very high when p is close to 0'), out = says();
    let p = 0.38, name = 'mat';
    const X = v => 30 + v * 270, Y = l => 165 - l * 30;
    let curve = '';
    for (let k = 1; k <= 100; k++) curve += `${k > 1 ? 'L' : 'M'}${X(k / 100).toFixed(1)},${Y(-Math.log(k / 100)).toFixed(1)}`;
    function draw() {
      const l = -Math.log(p);
      pic.innerHTML = line('emb-axis', 30, 165, 305, 165) + line('emb-axis', 30, 15, 30, 165) + `<path class="gd-curve" d="${curve}"/><circle class="gd-ball" cx="${X(p).toFixed(1)}" cy="${Y(l).toFixed(1)}" r="7"/>` +
        text(302, 182, 'chance it gave to that word →', 'gd-lab end') + text(36, 20, 'loss ↑', 'gd-lab');
      out.innerHTML = `The text says “The cat sat on the <b>${name}</b>”. The model had given it ${num(p * 100)}%, so the loss is −ln(${num(p)}) = <b>${num(l)}</b>. That is as unsure as choosing blindly among <b>${num(1 / p, 1)}</b> equally likely words.`;
    }
    draw();
    return box(choice('The word that really came:', WORD.map(([w]) => [w, w]), name, w => { name = w; p = WORD.find(x => x[0] === w)[1]; draw(); }), pic, out);
  };

  W.nudge = () => {
    const f = w => (w - 3) ** 2;
    const pic = svg(320, 190, 'The curve (w − 3) squared, a point on it and a straight line through two close points'), out = says();
    let w = 5, k = 0;
    const H = [1, 0.5, 0.1, 0.01], X = v => 20 + v * 46, Y = l => 170 - l * 16;
    let curve = '';
    for (let i = 0; i <= 60; i++) curve += `${i ? 'L' : 'M'}${X(i / 10).toFixed(1)},${Y(f(i / 10)).toFixed(1)}`;
    function draw() {
      const d = H[k], s = (f(w + d) - f(w)) / d, T = x => f(w) + s * (x - w), a = Math.max(0, w - 1.4), b = Math.min(6.2, w + 1.4);
      pic.innerHTML = line('emb-axis', 20, 170, 305, 170) + `<path class="gd-curve" d="${curve}"/>` + line('gap', X(a), Y(T(a)), X(b), Y(T(b))) +
        `<circle class="knot" cx="${X(w + d).toFixed(1)}" cy="${Y(f(w + d)).toFixed(1)}" r="5"/><circle class="gd-ball" cx="${X(w).toFixed(1)}" cy="${Y(f(w)).toFixed(1)}" r="6"/>` + text(302, 185, 'knob w →', 'gd-lab end');
      out.innerHTML = `Loss at ${num(w)}: ${num(f(w))}. Loss at ${num(w + d)}: ${num(f(w + d), 4)}. Change ÷ nudge = <b>${num(s)}</b>. The exact slope, 2 × (${num(w)} − 3), is <b>${num(2 * (w - 3))}</b>.`;
    }
    draw();
    return box(pic, slider('Knob w', 0, 6, 0.5, w, v => { w = v; draw(); }, v => num(v)), slider('Size of the nudge', 0, 3, 1, k, v => { k = v; draw(); }, v => String(H[v])), out);
  };

  W.twoKnobs = () => {
    const f = ([a, b]) => a * a + 4 * b * b;
    const pic = svg(320, 230, 'A valley seen from above, with rings of equal loss and the path walked so far'), out = says();
    let at = [2, 1], lr = 0.1, walk = [at];
    const X = a => 160 + a * 58, Y = b => 115 - b * 58, inside = p => Math.abs(p[0]) < 2.7 && Math.abs(p[1]) < 1.9;
    function draw() {
      const g = [2 * at[0], 8 * at[1]];
      pic.innerHTML = [0.4, 1.5, 4, 8, 13].map(l => `<ellipse class="ring" cx="160" cy="115" rx="${(58 * Math.sqrt(l)).toFixed(1)}" ry="${(29 * Math.sqrt(l)).toFixed(1)}"/>`).join('') +
        `<path class="walk" d="${walk.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('')}"/>` + walk.map(p => `<circle class="gd-trail" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3"/>`).join('') +
        `<circle class="gd-ball" cx="${X(at[0]).toFixed(1)}" cy="${Y(at[1]).toFixed(1)}" r="6"/>` + text(312, 226, 'knob 1 →', 'gd-lab end') + text(6, 14, 'knob 2 ↑', 'gd-lab');
      out.innerHTML = inside(at) ? `Step ${walk.length - 1}: knobs ${vec(at)}, loss <b>${num(f(at))}</b>. Slopes ${vec(g)}, so the next step moves by ${vec(g.map(x => -lr * x))}.`
        : `<b>Out of the valley.</b> Each step jumped to the other side, higher than before. Choose a smaller learning rate and start over.`;
      next.disabled = !inside(at);
    }
    const next = btn('One step', () => { at = [at[0] - lr * 2 * at[0], at[1] - lr * 8 * at[1]]; walk.push(at); draw(); }, 'btn-primary');
    draw();
    return box(pic, slider('Learning rate', 0.02, 0.3, 0.01, lr, v => { lr = v; draw(); }, v => v.toFixed(2)), out,
      h('div', { class: 'btn-row' }, next, btn('Start over', () => { at = [2, 1]; walk = [at]; draw(); })));
  };

  /* ---------- 5. backpropagation ---------- */
  W.lastError = () => {
    const names = ['mat', 'sofa', 'moon'], z = [2, 1, 0];
    let real = 1;
    const rows = h('div', { class: 'dp-err' }), out = says();
    function draw() {
      const p = softmax(z), e = p.map((x, i) => x - (i === real ? 1 : 0));
      rows.replaceChildren(...names.flatMap((w, i) => [h('b', null, w),
        h('span', { class: 'track' }, h('span', { class: 'fill' + (e[i] < 0 ? ' up' : ''), style: `${e[i] < 0 ? 'left' : 'right'}:50%;width:${Math.abs(e[i]) * 50}%` })), h('span', { class: 'val' }, num(-e[i]))]));
      out.innerHTML = `Chances: ${names.map((w, i) => `${w} ${num(p[i])}`).join(', ')}. The text said <b>${names[real]}</b>, so its score is pushed up by 1 − ${num(p[real])} = <b>${num(1 - p[real])}</b> and the others are pushed down by what they were given. The pushes add up to zero.`;
    }
    draw();
    return box(choice('The word that really came:', names.map((w, i) => [i, w]), real, i => { real = i; draw(); }), ...names.map((w, i) => slider(`Score of ${w}`, -3, 5, 1, z[i], v => { z[i] = v; draw(); }, v => num(v))),
      h('p', { class: 'small-label muted' }, 'Push on each score (green up, red down)'), rows, out);
  };

  W.backwardPass = () => {
    let w1 = 0.5, w2 = 2, at = 0;
    const x = 2, t = 1, lr = 0.02, chain = h('div', { class: 'dp-chain' }), out = says();
    function draw() {
      const hid = Math.max(0, w1 * x), y = w2 * hid, L = (y - t) ** 2, dy = 2 * (y - t), dw2 = dy * hid, dh = dy * w2, dw1 = dh * x;
      const cell = (name, v, k) => h('span', { class: k === at ? 'on' : null }, name, h('b', null, num(v)));
      chain.replaceChildren(cell('input x', x), h('i', null, '×'), cell('weight 1', w1, 4), h('i', null, '→'), cell('neuron h', hid, 3), h('i', null, '×'), cell('weight 2', w2, 2), h('i', null, '→'), cell('output y', y, 1), h('i', null, '→'), cell('loss', L, 0));
      out.innerHTML = [
        `<b>Forward.</b> 2 × ${num(w1)} = ${num(hid)}, then × ${num(w2)} = ${num(y)}. The right answer was 1, so the loss is (${num(y)} − 1)² = <b>${num(L)}</b>.`,
        `<b>The output.</b> Slope of the loss: 2 × (${num(y)} − 1) = <b>${num(dy)}</b>.`,
        `<b>Weight 2.</b> It was multiplied by h = ${num(hid)}, so its slope is ${num(dy)} × ${num(hid)} = <b>${num(dw2)}</b>.`,
        `<b>The neuron.</b> It was multiplied by weight 2, so its slope is ${num(dy)} × ${num(w2)} = <b>${num(dh)}</b>. Nothing before it needs the output again: this one number is enough.`,
        `<b>Weight 1.</b> It was multiplied by x = 2, so its slope is ${num(dh)} × 2 = <b>${num(dw1)}</b>. Now both weights know which way to move.`][at];
      next.textContent = at < 4 ? 'One step back' : 'Turn both weights a little';
    }
    const next = btn('', () => {
      if (at < 4) at++;
      else { const hid = Math.max(0, w1 * x), dy = 2 * (w2 * hid - t); [w1, w2] = [w1 - lr * dy * w2 * x, w2 - lr * dy * hid]; at = 0; }
      draw();
    }, 'btn-primary');
    draw();
    return box(chain, out, h('div', { class: 'btn-row' }, next, btn('Start over', () => { w1 = 0.5; w2 = 2; at = 0; draw(); })), h('p', { class: 'muted small' }, 'Learning rate 0.02.'));
  };

  W.depthFade = () => {
    let L = 12, s = 0.1, cut = false;
    const sup = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
    const show = v => (v >= 0.001 && v < 10000 ? num(v, 3) : v < 0.001 || v >= 1e6 ? v.toExponential(0).replace(/^1e/, 'e').replace(/e([+-])(\d+)/, (_, g, n) => ' × 10' + [...(g === '-' ? '-' : '') + n].map(c => sup[c]).join('')).replace(/^ × /, '') : num(v, 0));
    const pic = h('div'), out = says();
    function draw() {
      const k = cut ? 1 + s : s, v = k ** L;
      pic.replaceChildren(DPS.ai.bars([0, 1, 2, 3].map(i => Math.round(L - L * i / 3)).filter((x, i, a) => a.indexOf(x) === i).map(layer => { const r = k ** (L - layer); return { label: layer === L ? 'last layer' : layer ? `layer ${layer}` : 'first input', p: Math.min(1, r), text: r < 0.001 ? '≈ 0' : show(r) }; }), { scale: 1 }));
      out.innerHTML = `${num(k)}<sup>${L}</sup> = <b>${show(v)}</b> of the signal reaches the first input. ` + (v < 0.01 ? 'The early layers learn almost nothing.' : v > 100 ? 'Now it is too strong, which is a problem of its own: real models also normalize the numbers in every layer.' : 'The early layers can still learn.');
    }
    draw();
    return box(choice('Layers:', [[false, 'without a shortcut'], [true, 'with a shortcut']], cut, v => { cut = v; draw(); }), slider('Layers', 2, 96, 1, L, v => { L = v; draw(); }), slider('Slope of one layer', 0.02, 0.9, 0.02, s, v => { s = v; draw(); }, v => num(v)), pic, out);
  };

  /* ---------- 6. search and statistics ---------- */
  W.rareWords = () => {
    const N = 1000, WORD = [['the', 990], ['lamp', 500], ['blinking', 20], ['E-1047', 2]];
    let n = 2, at = 'E-1047';
    const bars = h('div'), out = says();
    const idf = k => Math.log(N / k);
    function draw() {
      bars.replaceChildren(DPS.ai.bars(WORD.map(([w, k]) => ({ label: w, p: idf(k), text: num(idf(k)), hl: w === at })), { scale: Math.log(N) }));
      out.innerHTML = `“${at}” is in <b>${n}</b> of ${num(N)} chunks: ln(1,000 ÷ ${n}) = <b>${num(idf(n))}</b>. ` + (n > 900 ? 'Finding it tells you nothing.' : n > 100 ? 'Finding it helps a little.' : 'Finding it says a lot about the chunk.');
    }
    draw();
    return box(choice('Word:', WORD.map(([w]) => [w, w]), at, w => { at = w; n = WORD.find(x => x[0] === w)[1]; draw(); }), bars, out);
  };

  W.halving = () => {
    let k = 6;
    const out = says(), show = h('div');
    function draw() {
      const n = 10 ** k;
      show.replaceChildren(table(null, ['', 'comparisons'], [['check every vector', num(n)], ['halve what is left, again and again', String(Math.ceil(Math.log2(n)))]], (i, j) => (i === 1 && j === 0 ? 'am-hi' : null)));
      out.innerHTML = `Ten times more vectors add only 3 or 4 halvings.`;
    }
    draw();
    return box(slider('Vectors in the index', 2, 9, 1, k, v => { k = v; draw(); }, v => num(10 ** v)), show, out);
  };

  W.margin = () => {
    const S = [8, 20, 50, 100, 200, 500, 1000, 2000], A = 0.75, B = 0.625;
    let k = 0;
    const pic = svg(320, 130, 'Two bars that show the range in which the true pass rate of each version probably lies'), out = says();
    const m = (p, n) => 1.96 * Math.sqrt(p * (1 - p) / n), X = p => 40 + p * 260;
    function draw() {
      const n = S[k], r = [A, B].map(p => [Math.max(0, p - m(p, n)), Math.min(1, p + m(p, n))]);
      pic.innerHTML = [0, 0.25, 0.5, 0.75, 1].map(p => line('grid', X(p), 14, X(p), 104) + text(X(p), 120, pct(p), 'gd-lab mid')).join('') +
        r.map(([lo, hi], i) => `<rect class="band${i ? ' b' : ''}" x="${X(lo).toFixed(1)}" y="${28 + i * 42}" width="${(X(hi) - X(lo)).toFixed(1)}" height="20" rx="5"/>` + line('vec ' + 'ab'[i], X([A, B][i]), 26 + i * 42, X([A, B][i]), 50 + i * 42) + text(8, 43 + i * 42, i ? 'v2' : 'v1')).join('');
      // Two versions differ clearly when the gap is larger than the margin of the difference.
      const gap = 1.96 * Math.sqrt((A * (1 - A) + B * (1 - B)) / n);
      out.innerHTML = `${n} questions: v1 is at 75% ± ${num(100 * m(A, n), 0)} points, v2 at 63% ± ${num(100 * m(B, n), 0)}. The gap is about 13 points; luck alone could make a gap of up to ${num(100 * gap, 0)}. ` + (gap < A - B ? '<b>v1 is probably better.</b>' : '<b>You can’t tell yet.</b>');
    }
    draw();
    return box(slider('Questions in the test set', 0, S.length - 1, 1, k, v => { k = v; draw(); }, v => String(S[v])), pic, out);
  };

  W.kappa = () => {
    // Verdicts on the six answers of the evaluation lesson: agreements, and how many each side called good.
    const RUN = { bare: ['Just “Rate 1–5”', 2, 3], rubric: ['+ a rubric', 4, 5], sources: ['+ rubric and sources', 6, 3] };
    let at = 'rubric';
    const show = h('div'), out = says();
    function draw() {
      const [, agree, good] = RUN[at], po = agree / 6, a = 3 / 6, b = good / 6, pe = a * b + (1 - a) * (1 - b), k = (po - pe) / (1 - pe);
      show.replaceChildren(table(null, ['', ''], [['agreement seen', `${agree} of 6 = ${num(po)}`], ['agreement by luck', `½ × ${good}/6 + ½ × ${6 - good}/6 = ${num(pe)}`], ['kappa', num(k)]], i => (i === 2 ? 'am-hi' : null)));
      out.innerHTML = k < 0 ? 'Below zero: tossing a coin would agree with people more often.' : k > 0.99 ? 'Full agreement. On six answers that is encouraging, not proof: the idea above about small test sets applies here too.' : '67% agreement sounds fine, but half of it comes for free. The judge covers only a third of the way from luck to full agreement.';
    }
    draw();
    return box(choice('The judge gets:', Object.entries(RUN).map(([k, [l]]) => [k, l]), at, k => { at = k; draw(); }), show, out);
  };
})();
