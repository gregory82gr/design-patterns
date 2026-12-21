/* Quantum Patterns, Level 3: hybrid quantum-classical patterns. Rings of the level and the
   widgets of the Level 3 lessons (quantum-classic split, VQA, VQE, QAOA, warm start, kernels). */
(function () {
  const h = (...a) => DPS.h(...a);
  const W = DPS.ai.widgets;
  const Q = DPS.q, C = Q.C;
  const NS = 'http://www.w3.org/2000/svg';
  const pct = p => (p >= 0.9995 ? '100%' : p < 0.0005 ? '0%' : p < 0.01 ? '<1%' : Math.round(p * 100) + '%');
  const btn = (label, fn, cls) => h('button', { type: 'button', class: 'btn btn-sm' + (cls ? ' ' + cls : ''), onclick: fn }, label);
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
  const RY = t => { const c = Math.cos(t / 2), s = Math.sin(t / 2); return [[[c, 0], [-s, 0]], [[s, 0], [c, 0]]]; };
  const RZ = t => [[C.exp(-t / 2), [0, 0]], [[0, 0], C.exp(t / 2)]];
  const RX = t => { const c = Math.cos(t / 2), s = Math.sin(t / 2); return [[[c, 0], [0, -s]], [[0, -s], [c, 0]]]; };
  const mm = (A, B) => [0, 1].map(i => [0, 1].map(j => C.add(C.mul(A[i][0], B[0][j]), C.mul(A[i][1], B[1][j]))));
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  // A measured average of +1/-1 outcomes with true mean m, from a number of shots (0 = exact).
  const sampleMean = (m, shots) => {
    if (!shots) return m;
    const p = (1 + m) / 2;
    const k = shots > 200 ? Math.round(shots * p + Math.sqrt(shots * p * (1 - p)) * gauss()) : Array.from({ length: shots }, () => Math.random() < p).filter(Boolean).length;
    return (2 * Math.max(0, Math.min(shots, k)) - shots) / shots;
  };

  /* ---------- rings of Level 3 ---------- */
  const L3 = [
    { name: 'Splitting the work', cls: 'c-amber', short: 'quantum-classic split' },
    { name: 'Circuits that learn', cls: 'c-green', short: 'variational algorithms, VQE' },
    { name: 'Optimizing', cls: 'c-blue', short: 'QAOA, warm start' },
    { name: 'Learning from data', cls: 'c-violet', short: 'quantum kernels, checkpoint' }
  ];
  Q.L3 = L3;
  const base = DPS.ai.hereTracks.quantum;
  DPS.ai.hereTracks.quantum = p => {
    if (p.level !== 3) return base(p);
    const c = p.circle;
    const sub = c === 0 ? 'Builds on Levels 0 to 2. The center of Level 3: every hybrid algorithm splits the work between a CPU and a QPU.' : `Builds on Levels 0 to 2 and ${L3.slice(0, c).map(x => x.name.toLowerCase()).join(', ')}.`;
    return DPS.ai.hereRings(L3, c, `Quantum Level 3 \u00B7 Ring ${c + 1} of 4 \u00B7 ${L3[c].name}`, sub);
  };
  Q.hybSource = 'Source: M. Weigold, J. Barzen, F. Leymann and D. Vietz, Patterns for Hybrid Quantum Algorithms (SummerSOC 2021); F. Leymann, Towards a Pattern Language for Quantum Algorithms (2019); Quantum Computing Patterns Atlas.';

  /* A small reusable picture of the hybrid loop: classical optimizer <-> quantum circuit. */
  Q.loopFig = (top, bottom, aria) => `<svg class="q-svg q-loopfig" viewBox="0 0 390 172" role="img" aria-label="${aria || 'A loop between a classical computer and a quantum computer'}"><defs><marker id="hla" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="q-head"/></marker></defs>
<rect class="mc-box" x="14" y="50" width="140" height="60" rx="8"/><text class="mc-t" x="84" y="74">CPU</text><text class="mc-s" x="84" y="93">${top[0]}</text>
<rect class="mc-box or" x="236" y="50" width="140" height="60" rx="8"/><text class="mc-t" x="306" y="74">QPU</text><text class="mc-s" x="306" y="93">${top[1]}</text>
<path class="q-flowline" d="M100,48 C120,8 270,8 290,46" marker-end="url(#hla)"/><text class="mc-s" x="195" y="11">${bottom[0]}</text>
<path class="q-flowline" d="M290,112 C270,155 120,155 100,114" marker-end="url(#hla)"/><text class="mc-s" x="195" y="166">${bottom[1]}</text></svg>`;

  /* ---------- Quantum-classic split: who does what? ---------- */
  const SPLITS = [
    { name: 'Shor\u2019s factoring', steps: [['Pick a random a and check gcd(a, N)', 'cpu'], ['Function table of a\u02E3 mod N', 'qpu'], ['Inverse QFT and measurement', 'qpu'], ['Continued fractions: a candidate period r', 'cpu'], ['gcd(a^(r/2) \u00B1 1, N) and the check', 'cpu']] },
    { name: 'VQE for a molecule', steps: [['Turn the molecule into a qubit Hamiltonian', 'cpu'], ['Prepare the ansatz with the current angles', 'qpu'], ['Measure every Pauli term many times', 'qpu'], ['Add up the energy from the counts', 'cpu'], ['Choose better angles (optimizer)', 'cpu']] },
    { name: 'Quantum kernel classifier', steps: [['Scale the features', 'cpu'], ['Run the feature-map circuit for each pair of points', 'qpu'], ['Estimate each kernel value from the counts', 'cpu'], ['Train a support vector machine on the kernel', 'cpu'], ['Classify new points', 'cpu']] }
  ];
  W.qsplit = () => {
    let k = 0, ans = {};
    const out = h('div'), pick = h('div', { class: 'chips' });
    function render() {
      pick.innerHTML = '';
      pick.append(h('span', { class: 'muted small-label' }, 'Algorithm:'), ...SPLITS.map((s, i) => chip(s.name, () => { k = i; ans = {}; render(); }, i === k)));
      const S = SPLITS[k];
      out.innerHTML = '';
      const rows = S.steps.map(([t, where], i) => {
        const a = ans[i];
        return h('div', { class: 'q-splitrow' + (a ? (a === where ? ' ok' : ' bad') : '') },
          h('span', { class: 'q-splitstep' }, `${i + 1}. ${t}`),
          h('span', { class: 'chips' }, chip('CPU', () => { ans[i] = 'cpu'; render(); }, a === 'cpu'), chip('QPU', () => { ans[i] = 'qpu'; render(); }, a === 'qpu')),
          a ? h('span', { class: 'q-splitmark' }, a === where ? '\u2705' : '\u274C ' + where.toUpperCase()) : null);
      });
      const done = Object.keys(ans).length, right = S.steps.filter(([, w], i) => ans[i] === w).length, q = S.steps.filter(([, w]) => w === 'qpu').length;
      out.append(...rows, h('p', { class: 'emb-out', html: done < S.steps.length ? 'Decide for every step: does it need a quantum computer, or is a CPU enough (and faster, cheaper, exact)?' : `${right} of ${S.steps.length} right. Only <b>${q}</b> of ${S.steps.length} steps run on the QPU; everything else is ordinary code. That is the Quantum-classic split: keep the quantum part as small as possible.` }));
    }
    render();
    return box(pick, out);
  };

  /* ---------- Variational loop on one qubit ---------- */
  function curveSvg(svg, f, lo, hi, ymin, ymax, pts, cur, extra) {
    const X = t => 30 + (t - lo) / (hi - lo) * 320, Y = e => 10 + (ymax - e) / (ymax - ymin) * 150;
    let d = '';
    for (let i = 0; i <= 120; i++) { const t = lo + (hi - lo) * i / 120; d += (i ? 'L' : 'M') + X(t).toFixed(1) + ',' + Y(f(t)).toFixed(1); }
    let g = `<line class="q-axis" x1="30" y1="160" x2="350" y2="160"/><line class="q-axis" x1="30" y1="10" x2="30" y2="160"/><path class="q-curve" d="${d}"/>` + (extra ? extra(X, Y) : '');
    pts.forEach((p, i) => { g += `<circle class="q-trail" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="${i === pts.length - 1 ? 0 : 3}"/>`; });
    if (cur) g += `<circle class="q-cur" cx="${X(cur[0]).toFixed(1)}" cy="${Y(cur[1]).toFixed(1)}" r="7"/>`;
    svg.innerHTML = g;
  }
  W.qvqaloop = () => {
    let th = 0.3, shots = 100, trail = [], calls = 0, steps = 0;
    const lr = 0.4;
    const svg = svgEl('0 0 360 185', 'q-svg q-land', 'The cost as a curve over the angle, with the optimizer\u2019s steps as dots');
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' }), shotPick = h('div', { class: 'chips' });
    const E = t => Math.cos(t);
    function step() {
      const plus = sampleMean(E(th + Math.PI / 2), shots), minus = sampleMean(E(th - Math.PI / 2), shots);
      calls += shots ? 2 * shots : 2;
      trail.push([th, E(th)]);
      th = th - lr * (plus - minus) / 2;
      steps++;
    }
    function render() {
      curveSvg(svg, E, 0, 2 * Math.PI, -1.1, 1.1, trail.slice(-25), [((th % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), E(th)],
        (X, Y) => `<text class="q-gl" x="${X(Math.PI)}" y="176">\u03B8 = \u03C0</text><text class="q-gl" x="${X(0) + 6}" y="176">0</text><text class="q-gl" x="${X(2 * Math.PI) - 6}" y="176">2\u03C0</text><text class="q-gl" x="16" y="${Y(1) + 4}">+1</text><text class="q-gl" x="16" y="${Y(-1) + 4}">\u22121</text>`);
      shotPick.innerHTML = '';
      shotPick.append(h('span', { class: 'muted small-label' }, 'Shots per estimate:'), ...[[10, '10'], [100, '100'], [1000, '1,000'], [0, 'exact (simulator)']].map(([v, l]) => chip(l, () => { shots = v; render(); }, v === shots)));
      out.innerHTML = `Steps: <b>${steps}</b>. Angle \u03B8 = <b>${(((th % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)).toFixed(3)}</b>, cost \u27E8Z\u27E9 = <b>${E(th).toFixed(3)}</b> (best possible: \u22121 at \u03B8 = \u03C0). Circuit runs so far: <b>${calls.toLocaleString('en-US')}</b>. ` +
        (shots && shots <= 10 ? 'With 10 shots the gradient is so noisy that the dots wander.' : steps && Math.abs(E(th) + 1) < 0.01 ? 'Converged: the classical optimizer found the angle using only measurement results.' : 'Each step: the QPU estimates the cost at \u03B8 \u00B1 \u03C0/2, the CPU turns the difference into a step downhill.');
    }
    render();
    return box(h('div', { class: 'q-mini', html: Q.miniCircuit(['q |0\u27E9'], [[{ q: 0, g: 'Ry \u03B8' }], [{ q: 0, g: 'M' }]], 'The parameterized circuit: one Ry(theta), then measure') }),
      h('div', { class: 'emb-wrap' }, svg), shotPick,
      h('div', { class: 'btn-row' }, btn('One optimizer step', () => { step(); render(); }, 'btn-primary'), btn('10 steps', () => { for (let i = 0; i < 10; i++) step(); render(); }), btn('Reset', () => { th = 0.3 + Math.random() * 0.4; trail = []; calls = 0; steps = 0; render(); })), out);
  };

  /* ---------- VQE for H2 ---------- */
  const H2 = { I: -1.052373245772859, Z0: -0.39793742484318045, Z1: 0.39793742484318045, ZZ: -0.01128010425623538, XX: 0.18093119978423156, ground: -1.8572750, nuc: 0.7199689944 };
  // Ansatz cos(t/2)|01> + sin(t/2)|10>: <Z0> = cos t, <Z1> = -cos t, <Z0Z1> = -1, <X0X1> = sin t.
  const terms = t => ({ Z0: Math.cos(t), Z1: -Math.cos(t), ZZ: -1, XX: Math.sin(t) });
  const energy = t => { const m = terms(t); return H2.I + H2.Z0 * m.Z0 + H2.Z1 * m.Z1 + H2.ZZ * m.ZZ + H2.XX * m.XX; };
  W.qvqe = () => {
    let th = 1.2, shots = 1000, trail = [];
    const svg = svgEl('0 0 360 185', 'q-svg q-land', 'The energy of the H2 molecule over the ansatz angle, with the exact ground energy as a dashed line');
    const out = h('div'), circ = h('div', { class: 'q-mini' });
    const sl = slider('Ansatz angle \u03B8', -180, 180, 1, Math.round(th * 180 / Math.PI), v => { th = v * Math.PI / 180; trail = []; render(); }, v => v + '\u00B0');
    function measured() {
      const m = terms(th), r = {};
      Object.keys(m).forEach(k => { r[k] = sampleMean(m[k], shots); });
      return r;
    }
    function render() {
      curveSvg(svg, energy, -Math.PI, Math.PI, -1.95, -0.2, trail, [th, energy(th)],
        (X, Y) => `<line class="q-mean" x1="30" x2="350" y1="${Y(H2.ground)}" y2="${Y(H2.ground)}"/><text class="q-meanlab" x="346" y="${Y(H2.ground) - 6}" style="text-anchor:end!important">exact ground energy \u22121.857</text><text class="q-gl" x="${X(0)}" y="176">0\u00B0</text><text class="q-gl" x="${X(-Math.PI) + 10}" y="176">\u2212180\u00B0</text><text class="q-gl" x="${X(Math.PI) - 10}" y="176">180\u00B0</text>`);
      circ.innerHTML = Q.miniCircuit(['q0 |0\u27E9', 'q1 |0\u27E9'], [[{ q: 1, g: 'X' }], [{ q: 0, g: `Ry ${Math.round(th * 180 / Math.PI)}\u00B0` }], [{ c: 0, t: 1 }], [{ q: 0, g: 'M' }, { q: 1, g: 'M' }]], 'The ansatz: X, Ry(theta), CNOT, then measure', { regions: [{ from: 0, to: 2, label: 'ansatz', cls: 'c-green' }] });
      const r = measured(), m = terms(th);
      const E = H2.I + H2.Z0 * r.Z0 + H2.Z1 * r.Z1 + H2.ZZ * r.ZZ + H2.XX * r.XX;
      out.innerHTML = `<div class="table-scroll"><table class="notation q-terms"><thead><tr><th>Pauli term</th><th>Weight</th><th>Measured with ${shots.toLocaleString('en-US')} shots</th><th>How</th></tr></thead><tbody>
<tr><td>I (constant)</td><td>${H2.I.toFixed(4)}</td><td>1</td><td>no measurement</td></tr>
<tr><td>Z on q0</td><td>${H2.Z0.toFixed(4)}</td><td>${r.Z0.toFixed(3)}</td><td>measure as is</td></tr>
<tr><td>Z on q1</td><td>${H2.Z1.toFixed(4)}</td><td>${r.Z1.toFixed(3)}</td><td>same shots</td></tr>
<tr><td>Z0\u00B7Z1</td><td>${H2.ZZ.toFixed(4)}</td><td>${r.ZZ.toFixed(3)}</td><td>same shots</td></tr>
<tr><td>X0\u00B7X1</td><td>${H2.XX.toFixed(4)}</td><td>${r.XX.toFixed(3)}</td><td>H on both, then measure</td></tr>
</tbody></table></div>` +
        `<p class="emb-out">Estimated energy: <b>${E.toFixed(3)}</b> hartree (exact for this angle: ${energy(th).toFixed(3)}). ` +
        (Math.abs(energy(th) - H2.ground) < 0.002 ? `\u2705 At the minimum. Add the repulsion of the two nuclei (+${H2.nuc.toFixed(3)}) and you get <b>${(H2.ground + H2.nuc).toFixed(3)}</b> hartree, the known ground-state energy of H\u2082 at 0.735 \u00C5.` : 'Move the angle, or let the optimizer do it, until the energy is as low as it goes.') + '</p>';
    }
    function optimize() {
      trail = [];
      for (let i = 0; i < 25; i++) {
        trail.push([th, energy(th)]);
        const g = (energy(th + Math.PI / 2) - energy(th - Math.PI / 2)) / 2 + (shots ? gauss() * 0.4 / Math.sqrt(shots) : 0);
        th -= 1.6 * g;
        th = Math.atan2(Math.sin(th), Math.cos(th));
      }
      sl.set(Math.round(th * 180 / Math.PI));
      render();
    }
    render();
    return box(circ, sl, h('div', { class: 'emb-wrap' }, svg), h('div', { class: 'btn-row' }, btn('Run the optimizer (25 steps)', optimize, 'btn-primary'), btn('Measure again', render)), out);
  };

  /* ---------- QAOA for MaxCut ---------- */
  const G = { n: 4, edges: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]], pos: [[60, 30], [150, 30], [150, 120], [60, 120]] };
  const bitOf = (i, q, n) => (i >> (n - 1 - q)) & 1;
  const cutOf = i => G.edges.filter(([a, b]) => bitOf(i, a, G.n) !== bitOf(i, b, G.n)).length;
  const CUTS = Array.from({ length: 16 }, (_, i) => cutOf(i)), ZZ = CUTS.map(c => G.edges.length - 2 * c), MAXCUT = Math.max(...CUTS);
  function qaoaState(g, b, init) {
    // init: per-qubit preparation angles (warm start) or null for the uniform superposition
    const n = G.n;
    let st = Q.zero(n);
    for (let q = 0; q < n; q++) st = Q.apply1(st, n, q, init ? RY(init[q]) : Q.GATES.H);
    st = st.map((a, i) => C.mul(a, C.exp(-g * ZZ[i])));
    for (let q = 0; q < n; q++) st = Q.apply1(st, n, q, init ? mm(mm(RY(init[q]), RZ(-2 * b)), RY(-init[q])) : RX(2 * b));
    return Q.probs(st);
  }
  const expCut = p => p.reduce((s, x, i) => s + x * CUTS[i], 0);
  const pOpt = p => p.reduce((s, x, i) => s + (CUTS[i] === MAXCUT ? x : 0), 0);
  function graphSvg(colors) {
    let g = G.edges.map(([a, b]) => { const cut = colors && colors[a] !== colors[b]; return `<line class="q-gedge${cut ? ' cut' : ''}" x1="${G.pos[a][0]}" y1="${G.pos[a][1]}" x2="${G.pos[b][0]}" y2="${G.pos[b][1]}"/>`; }).join('');
    g += G.pos.map(([x, y], i) => `<circle class="q-gnode${colors ? ' s' + colors[i] : ''}" cx="${x}" cy="${y}" r="15"/><text x="${x}" y="${y + 5}">q${i}</text>`).join('');
    return `<svg class="q-svg q-graph" viewBox="20 0 170 150" role="img" aria-label="The graph: four nodes, five edges; cut edges are drawn in green">${g}</svg>`;
  }
  W.qqaoa = () => {
    const GN = 36, BN = 18, GMAX = Math.PI, BMAX = Math.PI / 2;
    const grid = [];
    for (let j = 0; j < BN; j++) for (let i = 0; i < GN; i++) grid.push(expCut(qaoaState((i + 0.5) * GMAX / GN, (j + 0.5) * BMAX / BN)));
    const lo = Math.min(...grid), hi = Math.max(...grid);
    let gi = 6, bi = 4;
    const heat = svgEl(`0 0 ${GN * 8 + 40} ${BN * 8 + 30}`, 'q-svg q-heat', 'A heat map of the expected cut over the two angles gamma and beta; click a cell to try those angles');
    const left = h('div', { class: 'q-graphwrap' }), out = h('div');
    function render() {
      let s = '';
      grid.forEach((v, k) => { const i = k % GN, j = Math.floor(k / GN), t = (v - lo) / (hi - lo); s += `<rect x="${30 + i * 8}" y="${(BN - 1 - j) * 8 + 4}" width="8" height="8" style="fill:hsl(192, 85%, ${(96 - 70 * t * t).toFixed(1)}%)" data-i="${i}" data-j="${j}"/>`; });
      s += `<rect class="q-heatsel" x="${30 + gi * 8}" y="${(BN - 1 - bi) * 8 + 4}" width="8" height="8"/><text class="q-gl" x="${30 + GN * 4}" y="${BN * 8 + 24}">\u03B3 (cost angle) \u2192</text><text class="q-gl" x="14" y="${BN * 4 + 8}" transform="rotate(-90 14 ${BN * 4 + 8})">\u03B2 (mixer) \u2192</text>`;
      heat.innerHTML = s;
      const p = qaoaState((gi + 0.5) * GMAX / GN, (bi + 0.5) * BMAX / BN), top = p.map((x, i) => [i, x]).sort((a, b) => b[1] - a[1]);
      left.innerHTML = graphSvg([...bin(top[0][0], 4)].map(Number));
      out.innerHTML = '';
      out.append(h('p', { class: 'small-label muted' }, 'Most likely answers (bit = side of the cut)'),
        DPS.ai.bars(top.slice(0, 5).map(([i, x]) => ({ label: `${bin(i, 4)} \u00B7 cuts ${CUTS[i]}`, p: x, hl: CUTS[i] === MAXCUT })), { scale: Math.max(top[0][1], 0.01), cls: 'wide-labels' }),
        h('p', { class: 'emb-out', html: `\u03B3 = ${((gi + 0.5) * GMAX / GN).toFixed(2)}, \u03B2 = ${((bi + 0.5) * BMAX / BN).toFixed(2)}. Expected cut <b>${expCut(p).toFixed(2)}</b> of ${MAXCUT} (random guessing: 2.5). Chance of an optimal cut: <b>${pct(pOpt(p))}</b>. ` + (expCut(p) > hi - 0.02 ? '\u2705 The best cell of the map: this is what the classical optimizer looks for.' : 'Darker cells are better; click around, or let the optimizer climb.') }));
    }
    heat.addEventListener('click', e => { const t = e.target; if (t.dataset && t.dataset.i != null) { gi = +t.dataset.i; bi = +t.dataset.j; render(); } });
    function climb() {
      for (let s = 0; s < 40; s++) {
        let best = [gi, bi], bv = grid[bi * GN + gi];
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([di, dj]) => { const i = gi + di, j = bj(bi + dj); if (i >= 0 && i < GN && grid[j * GN + i] > bv) { bv = grid[j * GN + i]; best = [i, j]; } });
        if (best[0] === gi && best[1] === bi) break;
        [gi, bi] = best;
      }
      render();
    }
    const bj = j => Math.max(0, Math.min(BN - 1, j));
    render();
    return box(h('div', { class: 'q-qaoa' }, left, h('div', { class: 'emb-wrap' }, heat)),
      h('div', { class: 'btn-row' }, btn('Optimizer: climb from here', climb, 'btn-primary'), btn('Random start', () => { gi = Math.floor(Math.random() * GN); bi = Math.floor(Math.random() * BN); render(); })), out);
  };

  /* ---------- Warm start ---------- */
  W.qwarm = () => {
    let warm = true, eps = 0.25;
    const out = h('div');
    const sl = slider('How much to trust the classical answer (\u03B5: 0.5 = not at all)', 0.05, 0.5, 0.05, 0.25, v => { eps = v; render(); }, v => v.toFixed(2));
    const greedy = [1, 0, 1, 0];          // a classical (greedy) cut: 1010
    function best(init) {
      let b = null;
      for (let i = 0; i < 30; i++) for (let j = 0; j < 30; j++) {
        const g = (i + 0.5) * Math.PI / 30, be = (j + 0.5) * Math.PI / 30, p = qaoaState(g, be, init), e = expCut(p);
        if (!b || e > b.e) b = { e, p, g, be };
      }
      return b;
    }
    function render() {
      const c = greedy.map(x => (x ? 1 - eps : eps)), init = warm ? c.map(x => 2 * Math.asin(Math.sqrt(x))) : null;
      const start = (() => { let st = Q.zero(4); for (let q = 0; q < 4; q++) st = Q.apply1(st, 4, q, init ? RY(init[q]) : Q.GATES.H); return Q.probs(st); })();
      const b = best(init);
      out.innerHTML = '';
      out.append(h('div', { class: 'q-mini', html: Q.miniCircuit(['q0', 'q1', 'q2', 'q3'], [[0, 1, 2, 3].map(q => ({ q, g: warm ? `Ry ${Math.round(init[q] * 180 / Math.PI)}\u00B0` : 'H' })), [{ box: 'C(\u03B3)', from: 0, to: 3, cls: 'or' }], [{ box: warm ? 'B\u0303(\u03B2)' : 'B(\u03B2)', from: 0, to: 3 }], [0, 1, 2, 3].map(q => ({ q, g: 'M' }))], warm ? 'Warm-start QAOA: start near the classical answer' : 'Standard QAOA: start from the uniform superposition', { regions: [{ from: 0, to: 0, label: warm ? 'warm start' : 'uniform', cls: warm ? 'c-amber' : 'c-blue' }] }) }),
        h('div', { class: 'table-scroll', html: `<table class="notation"><thead><tr><th></th><th>Expected cut</th><th>Chance of an optimal cut</th></tr></thead><tbody><tr><td>Starting state</td><td>${expCut(start).toFixed(2)}</td><td>${pct(pOpt(start))}</td></tr><tr><td>After QAOA (p = 1), best angles</td><td><b>${b.e.toFixed(2)}</b></td><td><b>${pct(pOpt(b.p))}</b></td></tr></tbody></table>` }),
        h('p', { class: 'emb-out', html: warm ? `The classical solver suggested the cut <b>1010</b>. Each qubit starts tilted toward it (chance ${(1 - eps).toFixed(2)} for its side), and the mixer is turned to rotate around that start instead of around X. ` + (eps >= 0.5 ? 'With \u03B5 = 0.5 the warm start is switched off: this is standard QAOA again.' : 'Same circuit depth, better answers. Trust it too much (\u03B5 near 0) and the circuit can hardly move away from a wrong classical guess.') : 'Standard QAOA starts from the uniform superposition and knows nothing about the problem. With one layer (p = 1) it finds an optimal cut only about a third of the time.' }));
    }
    const tog = h('label', { class: 'q-tog' }, h('input', { type: 'checkbox', checked: true, onchange: e => { warm = e.target.checked; render(); } }), ' Warm start from the classical cut 1010');
    render();
    return box(tog, sl, out);
  };

  /* ---------- Quantum kernel ---------- */
  const DATA = { A: [0.3, 0.5, 0.7, 2.4, 2.6, 2.8], B: [1.2, 1.4, 1.6, 1.8, 2.0] };
  const CN = [[0, 0], [1, 1], [2, 3], [3, 2]];
  const phi = (x, map) => {
    if (map === 'one') { let s = Q.zero(1); return Q.apply1(s, 1, 0, RY(x)); }
    let s = Q.zero(2); s = Q.apply1(s, 2, 0, RY(x)); s = Q.apply1(s, 2, 1, RY(2 * x));
    const o = s.map(a => a.slice()); CN.forEach(([i, j]) => { o[j] = s[i]; }); return o;
  };
  const kern = (x, y, map) => { const a = phi(x, map), b = phi(y, map); let re = 0, im = 0; a.forEach((u, i) => { const v = C.mul([b[i][0], -b[i][1]], u); re += v[0]; im += v[1]; }); return re * re + im * im; };
  W.qkernel = () => {
    let map = 'quantum';
    const out = h('div'), pick = h('div', { class: 'chips' });
    const pts = [...DATA.A.map(x => [x, 'A']), ...DATA.B.map(x => [x, 'B'])].sort((a, b) => a[0] - b[0]);
    function render() {
      pick.innerHTML = '';
      pick.append(h('span', { class: 'muted small-label' }, 'Feature map:'), chip('Simple: Ry(x) on one qubit', () => { map = 'one'; render(); }, map === 'one'), chip('Quantum: Ry(x), Ry(2x), CNOT', () => { map = 'quantum'; render(); }, map === 'quantum'));
      const score = x => DATA.A.reduce((s, a) => s + kern(x, a, map), 0) / DATA.A.length - DATA.B.reduce((s, b) => s + kern(x, b, map), 0) / DATA.B.length;
      const acc = pts.filter(([x, c]) => (score(x) > 0 ? 'A' : 'B') === c).length / pts.length;
      const X = x => 20 + x / Math.PI * 320;
      let strip = '';
      for (let i = 0; i < 64; i++) { const x = (i + 0.5) * Math.PI / 64; strip += `<rect class="q-dec ${score(x) > 0 ? 'a' : 'b'}" x="${X(i * Math.PI / 64).toFixed(1)}" y="8" width="${(320 / 64 + 0.4).toFixed(1)}" height="26"/>`; }
      pts.forEach(([x, c]) => { strip += c === 'A' ? `<circle class="q-pt a" cx="${X(x)}" cy="21" r="6"/>` : `<rect class="q-pt b" x="${X(x) - 5.5}" y="15.5" width="11" height="11"/>`; });
      strip += `<text class="q-gl" x="20" y="50">0</text><text class="q-gl" x="340" y="50">\u03C0</text><text class="q-gl" x="180" y="50">feature x</text>`;
      const n = pts.length, cell = 14;
      let mat = '';
      pts.forEach(([x], i) => pts.forEach(([y], j) => { const k = kern(x, y, map); mat += `<rect x="${30 + j * cell}" y="${10 + i * cell}" width="${cell}" height="${cell}" style="fill:rgba(8,145,178,${k.toFixed(3)})"/>`; }));
      pts.forEach(([, c], i) => { mat += `<text class="q-gl" x="22" y="${10 + i * cell + 11}">${c}</text><text class="q-gl" x="${30 + i * cell + 7}" y="${10 + n * cell + 12}">${c}</text>`; });
      out.innerHTML = `<div class="emb-wrap"><svg class="q-svg q-strip" viewBox="0 0 360 56" role="img" aria-label="The data on a line and the class the kernel classifier predicts for every x">${strip}</svg></div>` +
        `<div class="q-kgrid"><div class="emb-wrap"><svg class="q-svg q-kmat" viewBox="0 0 ${40 + n * cell} ${30 + n * cell}" role="img" aria-label="The kernel matrix: darker means more similar">${mat}</svg></div>` +
        `<p class="emb-out">Accuracy on the training points: <b>${Math.round(acc * 100)}%</b>. ` + (map === 'one' ? 'With one rotation, similarity only depends on how close two values are, so the two outer groups of A (circles) look unrelated and the middle group B (squares) wins almost everywhere.' : 'The richer feature map folds the line so that both outer groups of A become similar to each other (see the bright off-diagonal blocks in the matrix), and a simple kernel classifier separates the classes.') + ' The matrix shows k(x, x\u2032) for every pair; each entry is one small circuit run many times.</p></div>';
    }
    render();
    return box(pick, out, h('p', { class: 'muted small q-legend' }, h('span', null, h('span', { class: 'q-sw a' }), ' class A'), h('span', null, h('span', { class: 'q-sw b' }), ' class B'), h('span', null, 'background: the predicted class')));
  };

  /* ---------- Checkpoint: the family tree, and choosing a pattern ---------- */
  Q.hybridTree = `<svg class="q-svg q-tree" viewBox="0 0 400 230" role="img" aria-label="How the hybrid patterns refine each other: quantum-classic split at the top; below it variational quantum algorithm and quantum kernel estimator; below VQA the VQE and the alternating operator ansatz; below that QAOA; warm start can be combined with VQE and QAOA">
<defs><marker id="hta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="q-head"/></marker></defs>
<g class="q-tlinks"><line x1="200" y1="40" x2="110" y2="72"/><line x1="200" y1="40" x2="300" y2="72"/><line x1="110" y1="100" x2="60" y2="132"/><line x1="110" y1="100" x2="175" y2="132"/><line x1="175" y1="160" x2="175" y2="192"/></g>
<g class="q-tdash"><path d="M310,160 C260,182 110,182 66,162"/><path d="M345,162 C345,206 260,206 222,206"/></g>
<a href="#/quantum/q-split"><rect class="mc-box c0" x="130" y="12" width="140" height="28" rx="7"/><text class="mc-t" x="200" y="31">Quantum-classic split</text></a>
<a href="#/quantum/q-vqa"><rect class="mc-box" x="40" y="72" width="140" height="28" rx="7"/><text class="mc-t" x="110" y="91">Variational (VQA)</text></a>
<a href="#/quantum/q-kernel"><rect class="mc-box" x="230" y="72" width="140" height="28" rx="7"/><text class="mc-t" x="300" y="91">Quantum kernel (QKE)</text></a>
<a href="#/quantum/q-vqe"><rect class="mc-box" x="14" y="132" width="92" height="28" rx="7"/><text class="mc-t" x="60" y="151">VQE</text></a>
<a href="#/quantum/q-qaoa"><rect class="mc-box" x="120" y="132" width="110" height="28" rx="7"/><text class="mc-t" x="175" y="151">Operator ansatz</text></a>
<a href="#/quantum/q-qaoa"><rect class="mc-box" x="130" y="192" width="90" height="28" rx="7"/><text class="mc-t" x="175" y="211">QAOA</text></a>
<a href="#/quantum/q-warm-start"><rect class="mc-box un" x="300" y="132" width="90" height="28" rx="7"/><text class="mc-t" x="345" y="151">Warm start</text></a>
</svg>`;
  const CASES = [
    { q: 'A chemistry team wants the ground-state energy of a small molecule on today\u2019s noisy hardware.', opts: ['VQE', 'QAOA', 'Quantum kernel'], ok: 0, why: 'Energies of molecules are eigenvalues of a Hamiltonian: VQE minimizes exactly that, with a short circuit and a classical optimizer.' },
    { q: 'A logistics team wants good (not necessarily perfect) solutions to a scheduling problem with yes/no decisions, and already has a decent greedy solver.', opts: ['VQE', 'QAOA with warm start', 'Shor\u2019s algorithm'], ok: 1, why: 'Yes/no decisions with a cost function are what QAOA targets; the greedy solution is the natural warm start.' },
    { q: 'A data-science team wants to test whether a quantum feature map separates their labeled sensor data better than their current classifier.', opts: ['Quantum kernel estimator', 'Amplitude amplification', 'VQE'], ok: 0, why: 'The QPU only estimates similarities; a classical support vector machine does the learning. Compare honestly against classical kernels.' }
  ];
  W.qhybpick = () => {
    const ans = CASES.map(() => null), out = h('div');
    function render() {
      out.innerHTML = '';
      CASES.forEach((c, i) => out.append(h('div', { class: 'q-case' }, h('p', { html: `<b>${i + 1}.</b> ${c.q}` }),
        h('div', { class: 'chips' }, ...c.opts.map((o, k) => chip(o, () => { ans[i] = k; render(); }, ans[i] === k))),
        ans[i] == null ? null : h('p', { class: 'emb-out', html: (ans[i] === c.ok ? '\u2705 Right. ' : `\u274C Not the best fit: think of ${c.opts[c.ok]}. `) + c.why }))));
      out.append(h('p', { class: 'muted small' }, `${ans.filter((a, i) => a === CASES[i].ok).length} of ${CASES.length} right.`));
    }
    render();
    return box(out);
  };
})();
