/* Quantum Patterns, Level 4: engineering and operations patterns. Rings of the level and the
   widgets of the Level 4 lessons (resource estimation, error mitigation, hardware selection,
   circuit cutting, execution and orchestration, quantum and hybrid modules). */
(function () {
  const h = (...a) => DPS.h(...a);
  const W = DPS.ai.widgets;
  const Q = DPS.q;
  const NS = 'http://www.w3.org/2000/svg';
  const pct = p => (p >= 0.9995 ? '100%' : p < 0.0005 ? '0%' : p < 0.01 ? '<1%' : Math.round(p * 100) + '%');
  const btn = (label, fn, cls) => h('button', { type: 'button', class: 'btn btn-sm' + (cls ? ' ' + cls : ''), onclick: fn }, label);
  const chip = (label, fn, on) => h('button', { type: 'button', class: 'chip' + (on ? ' on' : ''), onclick: fn }, label);
  const box = (...kids) => h('div', { class: 'ai-widget q-widget' }, ...kids);
  const chips = (label, items, cur, fn) => h('div', { class: 'chips' }, h('span', { class: 'muted small-label' }, label), ...items.map(([v, l]) => chip(l, () => fn(v), v === cur)));
  const slider = (label, min, max, step, value, fn, fmt) => {
    const out = h('output', null, (fmt || String)(value));
    const inp = h('input', { type: 'range', min, max, step, value, 'aria-label': label, oninput: e => { out.textContent = (fmt || String)(+e.target.value); fn(+e.target.value); } });
    return h('label', { class: 'ai-slider' }, h('span', null, label), inp, out);
  };
  const svgEl = (vb, cls, aria) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('class', cls); s.setAttribute('role', 'img'); s.setAttribute('aria-label', aria); return s; };
  const num = x => Math.round(x).toLocaleString('en-US');
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  // k successes out of n trials with probability p (normal approximation for large n).
  const binom = (n, p) => {
    if (n <= 200) { let k = 0; for (let i = 0; i < n; i++) if (Math.random() < p) k++; return k; }
    return Math.max(0, Math.min(n, Math.round(n * p + Math.sqrt(n * p * (1 - p)) * gauss())));
  };
  // The average of +1/-1 outcomes with true mean m, from a number of shots.
  const sampleMean = (m, shots) => (2 * binom(shots, (1 + Math.max(-1, Math.min(1, m))) / 2) - shots) / shots;
  // Counts over k outcomes with probabilities ps.
  const multinom = (n, ps) => { const c = ps.map(() => 0); let left = n, rest = 1; ps.forEach((p, i) => { if (i === ps.length - 1) { c[i] = left; return; } const k = rest > 0 ? binom(left, Math.min(1, p / rest)) : 0; c[i] = k; left -= k; rest -= p; }); return c; };
  const dur = s => (s < 1e-3 ? (s * 1e6).toFixed(s < 1e-5 ? 1 : 0) + ' \u00B5s' : s < 1 ? (s * 1000).toFixed(0) + ' ms' : s < 90 ? s.toFixed(s < 10 ? 1 : 0) + ' s' : s < 5400 ? (s / 60).toFixed(0) + ' min' : s < 172800 ? (s / 3600).toFixed(1) + ' h' : (s / 86400).toFixed(1) + ' days');

  /* ---------- rings of Level 4 ---------- */
  const L4 = [
    { name: 'Counting the cost', cls: 'c-amber', short: 'resource estimation' },
    { name: 'Living with noise', cls: 'c-green', short: 'error mitigation' },
    { name: 'Fitting the machine', cls: 'c-blue', short: 'hardware selection, circuit cutting' },
    { name: 'Shipping it', cls: 'c-violet', short: 'execution, modules, checkpoint' }
  ];
  Q.L4 = L4;
  const base = DPS.ai.hereTracks.quantum;
  DPS.ai.hereTracks.quantum = p => {
    if (p.level !== 4) return base(p);
    const c = p.circle;
    const sub = c === 0 ? 'Builds on Levels 0 to 3. The center of Level 4: before you build anything, know what it will cost.' : `Builds on Levels 0 to 3 and ${L4.slice(0, c).map(x => x.name.toLowerCase()).join(', ')}.`;
    return DPS.ai.hereRings(L4, c, `Quantum Level 4 \u00B7 Ring ${c + 1} of 4 \u00B7 ${L4[c].name}`, sub);
  };
  Q.engSource = {
    errors: 'Source: M. Beisel, J. Barzen, F. Leymann, F. Truger, B. Weder and V. Yussupov, Patterns for Quantum Error Handling (PATTERNS 2022); Quantum Computing Patterns Atlas.',
    cutting: 'Source: M. Bechtold, J. Barzen, M. Beisel, F. Leymann and B. Weder, Patterns for Quantum Circuit Cutting (PLoP 2023); Quantum Computing Patterns Atlas.',
    execution: 'Source: D. Georg, J. Barzen, M. Beisel, F. Leymann, J. Obst, D. Vietz, B. Weder and V. Yussupov, Execution Patterns for Quantum Applications (ICSOFT 2023); Quantum Computing Patterns Atlas.',
    se: 'Source: F. B\u00FChler, J. Barzen, M. Beisel, D. Georg, F. Leymann and K. Wild, Patterns for Quantum Software Development (PATTERNS 2023); Quantum Computing Patterns Atlas.',
    ops: 'Source: M. Beisel, J. Barzen, F. Leymann and B. Weder, Operations Patterns for Hybrid Quantum Applications (CLOSER 2025); M. Salm et al., The NISQ Analyzer (SummerSOC 2020); Quantum Computing Patterns Atlas.'
  };

  /* ---------- Resource estimation: from logical qubits to physical qubits ---------- */
  // The same formulas as the Microsoft resource estimator's defaults (surface code, gate-based qubits),
  // for the algorithm part only: T-state factories come on top.
  const QUBITS = [[1e-3, '0.1% (today\u2019s good qubits)'], [1e-4, '0.01% (better qubits)']];
  Q.estimate = (logical, depth, p, budget) => {
    const layout = 2 * logical + Math.ceil(Math.sqrt(8 * logical)) + 1;
    const target = budget / 2 / (layout * depth);
    let d = 3;
    while (d < 51 && 0.03 * Math.pow(p / 0.01, (d + 1) / 2) > target) d += 2;
    return { layout, d, ok: d < 51, physical: layout * 2 * d * d, runtime: depth * 400e-9 * d };
  };
  const PRESETS = [
    { name: 'Add two 8-bit numbers', q: 24, depth: 28, note: 'The Q# example below. The estimator adds about 90,700 qubits for T-state factories on top (at 0.1%).' },
    { name: 'Add two 32-bit numbers', q: 96, depth: 124, note: 'Four times the bits, about four times the logical qubits; the code distance barely moves.' },
    { name: 'A useful chemistry run (illustrative)', q: 200, depth: 1e9, note: 'Hundreds of logical qubits and a billion logical steps: the order of magnitude published for industrially useful molecules.' }
  ];
  function patchSvg(d) {
    const n = Math.min(d, 15), cell = 120 / n;
    let g = '';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const data = (i + j) % 2 === 0;
      g += `<circle class="q-pq ${data ? 'data' : 'anc'}" cx="${(10 + cell * (j + 0.5)).toFixed(1)}" cy="${(10 + cell * (i + 0.5)).toFixed(1)}" r="${Math.max(1.5, cell * 0.32).toFixed(1)}"/>`;
    }
    return `<svg class="q-svg q-patch" viewBox="0 0 140 160" role="img" aria-label="One logical qubit as a square patch of physical qubits, code distance ${d}"><rect class="q-patchbg" x="6" y="6" width="128" height="128" rx="6"/>${g}<text class="q-patchlab" x="70" y="152">d = ${d}${d > 15 ? ' (15 \u00D7 15 shown)' : ''}</text></svg>`;
  }
  W.qresest = () => {
    let q = 24, logDepth = Math.log10(28), p = 1e-3, budget = 1e-3, preset = 0;
    const out = h('div'), pick = h('div'), qs = h('div');
    function render() {
      const depth = Math.round(Math.pow(10, logDepth));
      const r = Q.estimate(q, depth, p, budget);
      pick.innerHTML = '';
      pick.append(chips('Example:', PRESETS.map((x, i) => [i, x.name]), preset, i => { preset = i; q = PRESETS[i].q; logDepth = Math.log10(PRESETS[i].depth); renderSliders(); render(); }),
        chips('Physical error rate:', QUBITS, p, v => { p = v; render(); }));
      out.innerHTML = '';
      out.append(h('div', { class: 'q-resgrid' },
        h('div', { class: 'emb-wrap', html: patchSvg(r.d) }),
        h('div', { class: 'q-resnums', html: r.ok ? `<div><span>Logical qubits after layout</span><b>${num(r.layout)}</b></div><div><span>Code distance d</span><b>${r.d}</b></div><div><span>Physical qubits (algorithm)</span><b>${num(r.physical)}</b></div><div><span>Runtime</span><b>${dur(r.runtime)}</b></div>` : '<div><span>Result</span><b>Not possible</b></div><p class="small">With these qubits the code distance would need to exceed 50. Better qubits, not more of them, are the way out.</p>' })),
        h('p', { class: 'emb-out', html: (preset != null && PRESETS[preset] && PRESETS[preset].q === q && Math.abs(Math.log10(PRESETS[preset].depth) - logDepth) < 1e-9 ? PRESETS[preset].note + ' ' : '') + `Each logical qubit is a patch of ${num(2 * r.d * r.d)} physical qubits. Ten times better physical qubits shrink the patch (try the second error rate); a longer program needs a larger d, because every step is a chance for an error.` }));
    }
    function renderSliders() {
      qs.innerHTML = '';
      qs.append(slider('Logical qubits', 1, 2000, 1, q, v => { q = v; preset = null; render(); }, v => num(v)),
        slider('Logical depth (steps, log scale)', 1, 10, 0.1, logDepth, v => { logDepth = v; preset = null; render(); }, v => '10^' + v.toFixed(1)));
    }
    renderSliders(); render();
    return box(pick, qs, out, h('p', { class: 'muted small' }, 'The model: surface code, error budget 0.1%, the formulas and default qubit parameters of the Microsoft resource estimator, without T-state factories.'));
  };

  /* ---------- Readout error mitigation ---------- */
  const IDEAL = [0.5, 0, 0, 0.5];
  const kron = (A, B) => [0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => A[i >> 1][j >> 1] * B[i & 1][j & 1]));
  const inv2 = A => { const det = A[0][0] * A[1][1] - A[0][1] * A[1][0]; return [[A[1][1] / det, -A[0][1] / det], [-A[1][0] / det, A[0][0] / det]]; };
  const mv = (A, v) => A.map(r => r.reduce((s, a, j) => s + a * v[j], 0));
  function barsSvg(rows, labels, aria) {
    // rows: [{name, cls, v:[4]}]
    const gw = 80, bw = 18;
    let g = '<line class="q-axis" x1="20" y1="130" x2="350" y2="130"/>';
    labels.forEach((l, i) => {
      const x0 = 30 + i * gw;
      rows.forEach((r, k) => {
        const v = Math.max(0, r.v[i]), hgt = v * 220;
        g += `<rect class="q-gbar ${r.cls}" x="${x0 + k * (bw + 3)}" y="${(130 - Math.min(hgt, 118)).toFixed(1)}" width="${bw}" height="${Math.min(hgt, 118).toFixed(1)}" rx="2"/>`;
        if (v >= 0.005) g += `<text class="q-gv" x="${x0 + k * (bw + 3) + bw / 2}" y="${(124 - Math.min(hgt, 118)).toFixed(1)}">${Math.round(v * 100)}</text>`;
      });
      g += `<text class="q-gl" x="${x0 + rows.length * (bw + 3) / 2}" y="146">|${l}\u27E9</text>`;
    });
    return `<svg class="q-svg q-gbars" viewBox="0 0 360 152" role="img" aria-label="${aria}">${g}</svg>`;
  }
  W.qreadout = () => {
    let e0 = 0.04, e1 = 0.1, shots = 1000, cal = true, data = null;
    const out = h('div'), opts = h('div');
    function run() {
      const A1 = [[1 - e0, e1], [e0, 1 - e1]];
      const A = kron(A1, A1);
      const meas = multinom(shots, mv(A, IDEAL)).map(c => c / shots);
      // Calibration: prepare |0> and |1> on each qubit and count the flips (tensored, 2 circuits).
      const c0 = binom(shots, e0) / shots, c1 = binom(shots, e1) / shots;
      const Ae = [[1 - c0, c1], [c0, 1 - c1]], Ai = inv2(Ae);
      let mit = mv(kron(Ai, Ai), meas);
      const neg = mit.some(x => x < -1e-9);
      mit = mit.map(x => Math.max(0, x)); const s = mit.reduce((a, b) => a + b, 0); mit = mit.map(x => x / s);
      data = { meas, mit, Ae, neg };
    }
    const tvd = v => v.reduce((s, x, i) => s + Math.abs(x - IDEAL[i]), 0) / 2;
    function render() {
      opts.innerHTML = '';
      opts.append(chips('Shots:', [[1000, '1,000'], [10000, '10,000']], shots, v => { shots = v; run(); render(); }),
        chips('Show:', [[true, 'with mitigation'], [false, 'raw only']], cal, v => { cal = v; render(); }));
      const rows = [{ name: 'ideal', cls: 'id', v: IDEAL }, { name: 'measured', cls: 'raw', v: data.meas }].concat(cal ? [{ name: 'mitigated', cls: 'mit', v: data.mit }] : []);
      const parity = v => v[0] + v[3] - v[1] - v[2];
      out.innerHTML = '';
      out.append(h('div', { class: 'emb-wrap', html: barsSvg(rows, ['00', '01', '10', '11'], 'Bars for the four outcomes of a Bell state: ideal, measured with readout errors, and after mitigation, in percent') }),
        h('p', { class: 'muted small q-legend' }, h('span', null, h('span', { class: 'q-sw id' }), ' ideal'), h('span', null, h('span', { class: 'q-sw raw' }), ' measured'), cal ? h('span', null, h('span', { class: 'q-sw mit' }), ' mitigated') : null),
        h('p', { class: 'emb-out', html: `Calibration found: a 0 is read as 1 in <b>${(data.Ae[1][0] * 100).toFixed(1)}%</b> of shots, a 1 is read as 0 in <b>${(data.Ae[0][1] * 100).toFixed(1)}%</b>. ` +
          `Parity \u27E8ZZ\u27E9 (ideal +1): measured <b>${parity(data.meas).toFixed(3)}</b>` + (cal ? `, mitigated <b>${parity(data.mit).toFixed(3)}</b>` : '') + `. Distance from ideal: measured <b>${pct(tvd(data.meas))}</b>` + (cal ? `, mitigated <b>${pct(tvd(data.mit))}</b>.` : '.') +
          (cal && data.neg ? ' The inverse gave a slightly negative \u201Cprobability\u201D, which was clipped to 0: a normal side effect of shot noise.' : '') }));
    }
    run(); render();
    return box(h('div', { class: 'q-mini', html: Q.miniCircuit(['q0 |0\u27E9', 'q1 |0\u27E9'], [[{ q: 0, g: 'H' }], [{ c: 0, t: 1 }], [{ q: 0, g: 'M' }, { q: 1, g: 'M' }]], 'A Bell state, then measure both qubits') }),
      slider('0 read as 1', 0, 20, 1, 4, v => { e0 = v / 100; run(); render(); }, v => v + '%'),
      slider('1 read as 0', 0, 20, 1, 10, v => { e1 = v / 100; run(); render(); }, v => v + '%'),
      opts, h('div', { class: 'btn-row' }, btn('Run again', () => { run(); render(); }, 'btn-primary')), out);
  };

  /* ---------- Zero-noise extrapolation (gate error mitigation) ---------- */
  W.qzne = () => {
    let p = 0.02, g = 10, shots = 2000, ro = false, pts = null;
    const svg = svgEl('0 0 360 190', 'q-svg q-zne', 'Measured value at noise scales 1, 3 and 5, with lines extrapolated back to zero noise');
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' }), opts = h('div');
    const truth = c => (ro ? 0.92 : 1) * Math.pow(1 - p, c * g);
    function run() { pts = [1, 3, 5].map(c => [c, sampleMean(truth(c), shots)]); }
    function fitLin(P) { const n = P.length, sx = P.reduce((s, q) => s + q[0], 0), sy = P.reduce((s, q) => s + q[1], 0), sxx = P.reduce((s, q) => s + q[0] * q[0], 0), sxy = P.reduce((s, q) => s + q[0] * q[1], 0); const b = (n * sxy - sx * sy) / (n * sxx - sx * sx); return [(sy - b * sx) / n, b]; }
    function render() {
      opts.innerHTML = '';
      opts.append(chips('Readout errors too:', [[false, 'no'], [true, 'yes (8%)']], ro, v => { ro = v; run(); render(); }));
      const lin = fitLin(pts);
      const pos = pts.every(q => q[1] > 0.01), ex = pos ? fitLin(pts.map(q => [q[0], Math.log(q[1])])) : null;
      const X = c => 40 + c * 60, Y = v => 160 - v * 140;
      let s = `<line class="q-axis" x1="40" y1="160" x2="350" y2="160"/><line class="q-axis" x1="40" y1="12" x2="40" y2="160"/><line class="q-mean" x1="40" x2="350" y1="${Y(1)}" y2="${Y(1)}"/><text class="q-meanlab" x="346" y="${Y(1) - 5}" style="text-anchor:end!important">ideal = 1</text>`;
      [0, 1, 3, 5].forEach(c => { s += `<text class="q-gl" x="${X(c)}" y="176">${c === 0 ? '0' : c + '\u00D7'}</text>`; });
      s += `<text class="q-gl" x="200" y="189">noise scale (0 = no noise)</text><text class="q-gl" x="22" y="${Y(0.5) + 4}">0.5</text><text class="q-gl" x="22" y="${Y(0) + 4}">0</text>`;
      s += `<line class="q-fit lin" x1="${X(0)}" y1="${Y(lin[0])}" x2="${X(5)}" y2="${Y(lin[0] + 5 * lin[1])}"/>`;
      if (ex) { let d = ''; for (let i = 0; i <= 50; i++) { const c = 5 * i / 50; d += (i ? 'L' : 'M') + X(c).toFixed(1) + ',' + Y(Math.exp(ex[0] + ex[1] * c)).toFixed(1); } s += `<path class="q-fit exp" d="${d}"/>`; }
      pts.forEach(([c, v]) => { s += `<circle class="q-cur" cx="${X(c)}" cy="${Y(v)}" r="6"/>`; });
      s += `<circle class="q-zero lin" cx="${X(0)}" cy="${Y(lin[0])}" r="5"/>` + (ex ? `<circle class="q-zero exp" cx="${X(0)}" cy="${Y(Math.exp(ex[0]))}" r="5"/>` : '');
      svg.innerHTML = s;
      out.innerHTML = `Measured at scale 1: <b>${pts[0][1].toFixed(3)}</b>. Extrapolated to zero noise: linear <b>${lin[0].toFixed(3)}</b>` + (ex ? `, exponential <b>${Math.exp(ex[0]).toFixed(3)}</b>` : '') + ' (ideal 1). ' +
        (ro ? 'Extrapolation only removes the noise it scaled: the readout errors are still there. Combine it with readout error mitigation.' : p >= 0.05 ? 'With this much noise the points sink toward zero and shot noise dominates: extrapolation can\u2019t rescue a circuit that is too deep.' : 'The exponential fit matches how gate noise really compounds, so it gets closer; both cost three times the circuits, and folded circuits take longer to run.');
    }
    run(); render();
    return box(h('div', { class: 'q-mini', html: Q.miniCircuit(['q0', 'q1'], [[{ c: 0, t: 1 }], [{ c: 0, t: 1, cls: 'un' }], [{ c: 0, t: 1, cls: 'un' }]], 'Gate folding: a CNOT followed by two more CNOTs that cancel out, so the circuit does the same thing with three times the noise', { regions: [{ from: 0, to: 0, label: 'scale 1', cls: 'c-green' }, { from: 1, to: 2, label: 'added: G\u2020 G = I', cls: 'c-amber' }] }) }),
      slider('Error per two-qubit gate', 0.5, 6, 0.5, 2, v => { p = v / 100; run(); render(); }, v => v + '%'),
      slider('Two-qubit gates in the circuit', 2, 20, 1, 10, v => { g = v; run(); render(); }),
      opts, h('div', { class: 'emb-wrap' }, svg),
      h('p', { class: 'muted small q-legend' }, h('span', null, h('span', { class: 'q-sw lin' }), ' linear fit'), h('span', null, h('span', { class: 'q-sw exp' }), ' exponential fit')),
      h('div', { class: 'btn-row' }, btn('New shots', () => { run(); render(); }, 'btn-primary')), out);
  };

  /* ---------- Quantum hardware selection ---------- */
  const DEVICES = [
    { name: 'Laptop simulator', kind: 'state-vector simulator', qubits: 30, conn: 'any', e2: 0, ero: 0, gate: 0, queue: 0, note: 'exact, free, but memory doubles with every qubit' },
    { name: 'Ion-36', kind: 'trapped ions', qubits: 36, conn: 'all', e2: 0.003, ero: 0.004, gate: 300e-6, queue: 6 * 3600, note: 'all-to-all connections, slow gates, long queue' },
    { name: 'Grid-127', kind: 'superconducting', qubits: 127, conn: 'nn', e2: 0.0035, ero: 0.02, gate: 0.4e-6, queue: 15 * 60, note: 'neighbors only, fast gates, short queue' },
    { name: 'Atom-256', kind: 'neutral atoms', qubits: 256, conn: 'move', e2: 0.005, ero: 0.015, gate: 2e-6, queue: 24 * 3600, note: 'atoms can be moved, many qubits, long queue' }
  ];
  const CIRCS = [
    { name: 'Bell test (2 qubits)', w: 2, g: 1, route: 0 },
    { name: 'Grover (6 qubits)', w: 6, g: 120, route: 0.8 },
    { name: 'QAOA, 32-node graph', w: 32, g: 90, route: 1 },
    { name: 'VQE (50 qubits)', w: 50, g: 300, route: 0.6 }
  ];
  Q.DEVICES = DEVICES; Q.CIRCS = CIRCS;
  Q.rateDevice = (c, d) => {
    if (c.w > d.qubits) return { fits: false };
    const extra = d.conn === 'nn' ? 3 * c.route * c.g : d.conn === 'move' ? Math.round(0.3 * 3 * c.route * c.g) : 0;
    const g2 = Math.round(c.g + extra);
    const ok = d.e2 === 0 ? 1 : Math.pow(1 - d.e2, g2) * Math.pow(1 - d.ero, c.w);
    return { fits: true, g2, ok };
  };
  W.qhwpick = () => {
    let k = 2, prefer = 'quality';
    const out = h('div'), pick = h('div');
    function render() {
      pick.innerHTML = '';
      pick.append(chips('Circuit:', CIRCS.map((c, i) => [i, c.name]), k, v => { k = v; render(); }),
        chips('Prefer:', [['quality', 'best results'], ['speed', 'answer today']], prefer, v => { prefer = v; render(); }));
      const c = CIRCS[k];
      const rated = DEVICES.map(d => Object.assign({ d }, Q.rateDevice(c, d)));
      const usable = rated.filter(r => r.fits && r.ok >= 0.1);
      const score = r => prefer === 'quality' ? r.ok : r.ok / (1 + r.d.queue / 3600);
      const best = usable.length ? usable.reduce((a, b) => (score(b) > score(a) ? b : a)) : null;
      const rows = rated.map(r => `<tr class="${best && r.d === best.d ? 'q-best' : !r.fits ? 'q-nofit' : ''}"><td><b>${r.d.name}</b><br><span class="small muted">${r.d.kind}</span></td><td>${r.d.qubits}</td><td>${r.d.conn === 'all' ? 'all-to-all' : r.d.conn === 'nn' ? 'neighbors' : r.d.conn === 'move' ? 'movable' : '\u2014'}</td>` +
        (r.fits ? `<td>${num(r.g2)}${r.g2 > c.g ? ` <span class="small muted">(+${num(r.g2 - c.g)} for SWAPs)</span>` : ''}</td><td>${r.d.e2 ? pct(r.ok) : '100%'}</td><td>${r.d.queue ? dur(r.d.queue) : 'none'}</td>` : '<td colspan="3">does not fit: too few qubits</td>') + '</tr>').join('');
      out.innerHTML = `<div class="table-scroll"><table class="notation q-hwtab"><thead><tr><th>Device</th><th>Qubits</th><th>Links</th><th>2-qubit gates after routing</th><th>Chance of a clean run</th><th>Queue</th></tr></thead><tbody>${rows}</tbody></table></div>` +
        `<p class="emb-out">${best ? `Pick: <b>${best.d.name}</b> (${best.d.note}). ` : 'No device gives a usable result: <b>cut the circuit</b> (next lesson) or make it shallower. '}` +
        (c.w > 30 ? `The simulator is out: ${c.w} qubits would need ${c.w >= 50 ? 'about ' + Math.round(Math.pow(2, c.w - 50) * 18) + ' petabytes' : Math.pow(2, c.w - 26) + ' GB'} of memory for the state vector. ` : '') + 'A chance below about 10% means the result is mostly noise. Routing adds SWAPs on devices whose qubits only talk to their neighbors; each SWAP is three CNOTs.</p>';
    }
    render();
    return box(pick, out, h('p', { class: 'muted small' }, 'Fictional devices with typical orders of magnitude. Chance of a clean run \u2248 (1 \u2212 two-qubit error)^gates \u00D7 (1 \u2212 readout error)^qubits; real selectors such as the NISQ Analyzer use calibration data from the providers.'));
  };

  /* ---------- Circuit cutting: a wire cut on one qubit ---------- */
  // Full circuit Ry(a) then Ry(b), measure Z: <Z> = cos(a + b).
  // Cut between them: <Z> = 1/2 * sum over P in {I, X, Y, Z} of <P>_up * (difference or sum of downstream <Z> on the eigenstates of P).
  function cutEstimate(a, b, shots) {
    const per = Math.max(1, Math.floor(shots / 9));               // 3 upstream circuits, 6 downstream circuits
    const up = { Z: sampleMean(Math.cos(a), per), X: sampleMean(Math.sin(a), per), Y: sampleMean(0, per) };
    const z0 = sampleMean(Math.cos(b), per), z1 = sampleMean(-Math.cos(b), per);
    const xp = sampleMean(-Math.sin(b), per), xm = sampleMean(Math.sin(b), per);
    const yp = sampleMean(0, per), ym = sampleMean(0, per);
    return 0.5 * ((z0 + z1) + up.Z * (z0 - z1) + up.X * (xp - xm) + up.Y * (yp - ym));
  }
  const sd = v => { const m = v.reduce((s, x) => s + x, 0) / v.length; return Math.sqrt(v.reduce((s, x) => s + (x - m) * (x - m), 0) / (v.length - 1)); };
  W.qcut = () => {
    let a = 40, b = 30, shots = 900, runs = null;
    const svg = svgEl('0 0 360 120', 'q-svg q-cutdots', 'Thirty estimates from the full circuit and thirty from the cut circuit, as dots around the exact value');
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' }), opts = h('div');
    function run() {
      const A = a * Math.PI / 180, B = b * Math.PI / 180;
      runs = { full: Array.from({ length: 30 }, () => sampleMean(Math.cos(A + B), shots)), cut: Array.from({ length: 30 }, () => cutEstimate(A, B, shots)), exact: Math.cos(A + B) };
    }
    function render() {
      opts.innerHTML = '';
      opts.append(chips('Shots per estimate:', [[900, '900'], [9000, '9,000']], shots, v => { shots = v; run(); render(); }));
      const lo = runs.exact - 0.5, X = v => 30 + (v - lo) / 1 * 310;
      let s = `<line class="q-axis" x1="30" y1="100" x2="340" y2="100"/><line class="q-mean" x1="${X(runs.exact)}" x2="${X(runs.exact)}" y1="8" y2="100"/><text class="q-gl" x="${X(runs.exact)}" y="114">exact ${runs.exact.toFixed(2)}</text>`;
      s += `<text class="q-rowlab" x="4" y="36">full</text><text class="q-rowlab" x="4" y="78">cut</text>`;
      runs.full.forEach(v => { s += `<circle class="q-dot full" cx="${Math.max(30, Math.min(340, X(v))).toFixed(1)}" cy="${32 + (Math.random() - 0.5) * 10}" r="3.5"/>`; });
      runs.cut.forEach(v => { s += `<circle class="q-dot cut" cx="${Math.max(30, Math.min(340, X(v))).toFixed(1)}" cy="${74 + (Math.random() - 0.5) * 10}" r="3.5"/>`; });
      svg.innerHTML = s;
      const r = sd(runs.cut) / sd(runs.full);
      out.innerHTML = `Spread of the estimates: full circuit <b>\u00B1${sd(runs.full).toFixed(3)}</b>, cut circuit <b>\u00B1${sd(runs.cut).toFixed(3)}</b>, with the same total shots. The cut version is about <b>${r.toFixed(1)}\u00D7</b> noisier, so it needs about <b>${Math.round(r * r)}\u00D7</b> the shots for the same precision. Both are right on average: cutting is exact, but it costs shots, and every further cut multiplies the cost.`;
    }
    run(); render();
    return box(h('div', { class: 'q-mini', html: Q.miniCircuit(['q |0\u27E9'], [[{ q: 0, g: 'Ry a' }], [{ q: 0, g: '\u2702' }], [{ q: 0, g: 'Ry b' }], [{ q: 0, g: 'M' }]], 'One wire, cut between Ry(a) and Ry(b)', { regions: [{ from: 0, to: 0, label: 'Fragment A', cls: 'c-blue' }, { from: 2, to: 3, label: 'Fragment B', cls: 'c-violet' }] }) }),
      slider('Angle a', 0, 180, 5, a, v => { a = v; run(); render(); }, v => v + '\u00B0'),
      slider('Angle b', 0, 180, 5, b, v => { b = v; run(); render(); }, v => v + '\u00B0'),
      opts, h('div', { class: 'emb-wrap' }, svg), h('div', { class: 'btn-row' }, btn('Run 30 estimates again', () => { run(); render(); }, 'btn-primary')), out);
  };
  Q.cutFig = Q.miniCircuit(['q0 |0\u27E9', 'q1 |0\u27E9', 'q2 |0\u27E9'], [[{ q: 0, g: 'H' }], [{ c: 0, t: 1 }], [{ q: 0, g: 'M' }, { q: 1, g: '\u2702' }], [{ c: 1, t: 2 }], [{ q: 2, g: 'Ry' }], [{ q: 1, g: 'M' }, { q: 2, g: 'M' }]],
    'A three-qubit circuit cut on the middle wire: the first fragment uses q0 and q1, the second uses q1 and q2', { regions: [{ from: 0, to: 2, label: 'Fragment A: q0, q1', cls: 'c-blue' }, { from: 3, to: 5, label: 'Fragment B: q1, q2', cls: 'c-violet' }] });

  /* ---------- Execution patterns: how long does a VQE take? ---------- */
  const MODES = [
    { name: 'One job per step', pattern: 'Ad-hoc hybrid code execution', first: 0, perQueue: true, over: 3 },
    { name: 'A session', pattern: 'Prioritized execution', first: 0, perQueue: false, over: 1.5 },
    { name: 'Loop next to the QPU', pattern: 'Pre-deployed execution', first: 60, perQueue: false, over: 0.05 }
  ];
  W.qexec = () => {
    let steps = 200, queue = 10 * 60, shots = 1000;
    const out = h('div'), opts = h('div');
    function render() {
      opts.innerHTML = '';
      opts.append(chips('Queue per job:', [[2 * 60, 'quiet (2 min)'], [10 * 60, 'normal (10 min)'], [60 * 60, 'busy (1 h)']], queue, v => { queue = v; render(); }));
      const run = shots * 1e-3;                                // about 1 ms per shot
      const res = MODES.map(m => {
        const wait = m.perQueue ? steps * queue : queue;
        const over = m.first + steps * m.over, q = steps * run;
        return { m, wait, over, q, total: wait + over + q };
      });
      const mx = Math.max(...res.map(r => r.total));
      out.innerHTML = '<div class="q-exec">' + res.map(r => `<div class="q-execrow"><div class="q-execname"><b>${r.m.name}</b><br><span class="small muted">${r.m.pattern}</span></div><div class="q-exectrack"><span class="q-seg wait" style="width:${(r.wait / mx * 100).toFixed(2)}%"></span><span class="q-seg over" style="width:${(r.over / mx * 100).toFixed(2)}%"></span><span class="q-seg qpu" style="width:${Math.max(0.6, r.q / mx * 100).toFixed(2)}%"></span></div><div class="q-exectot">${dur(r.total)}</div></div>`).join('') + '</div>' +
        `<p class="muted small q-legend"><span><span class="q-sw wait"></span> waiting in the queue</span><span><span class="q-sw over"></span> network and setup</span><span><span class="q-sw qpu"></span> the QPU actually running</span></p>` +
        `<p class="emb-out">The QPU itself works for only <b>${dur(steps * run)}</b> in every case. One job per step spends <b>${pct(res[0].wait / res[0].total)}</b> of the time waiting: ${dur(res[0].total)} instead of ${dur(res[2].total)}. That is why providers offer sessions and runtimes that keep the classical loop next to the device.</p>`;
    }
    render();
    return box(slider('Optimizer steps (one circuit job each)', 10, 500, 10, steps, v => { steps = v; render(); }), opts, out);
  };

  /* A workflow for a VQE study (Orchestrated execution). */
  Q.workflowFig = `<svg class="q-svg q-wf" viewBox="0 0 460 200" role="img" aria-label="A workflow: load the molecule, select hardware, run VQE steps on a hybrid runtime until done, then mitigate, post-process and store the results">
<defs><marker id="wfa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="q-head"/></marker></defs>
<g class="q-wfl"><line x1="25" y1="42" x2="32" y2="42" marker-end="url(#wfa)"/><line x1="146" y1="42" x2="164" y2="42" marker-end="url(#wfa)"/><line x1="290" y1="42" x2="308" y2="42" marker-end="url(#wfa)"/><line x1="366" y1="60" x2="366" y2="88" marker-end="url(#wfa)"/><line x1="366" y1="130" x2="366" y2="148" marker-end="url(#wfa)"/><line x1="310" y1="168" x2="276" y2="168" marker-end="url(#wfa)"/><line x1="150" y1="168" x2="126" y2="168" marker-end="url(#wfa)"/></g>
<path class="q-wfretry" d="M386,110 C442,110 442,42 426,42" marker-end="url(#wfa)"/><text class="mc-s q-wfnote" x="398" y="86">no</text><text class="mc-s q-wfnote" x="376" y="143">yes</text>
<circle class="q-wfev" cx="16" cy="42" r="9"/>
<rect class="mc-box" x="34" y="24" width="112" height="36" rx="7"/><text class="mc-t q-wft" x="90" y="46">Load molecule</text>
<rect class="mc-box" x="166" y="24" width="124" height="36" rx="7"/><text class="mc-t q-wft" x="228" y="46">Select hardware</text>
<rect class="mc-box or" x="310" y="24" width="112" height="36" rx="7"/><text class="mc-t q-wft" x="366" y="39">VQE step</text><text class="mc-s" x="366" y="53">hybrid runtime</text>
<path class="q-wfgw" d="M366,90 L386,110 L366,130 L346,110 Z"/><text class="mc-s" x="366" y="114">done?</text>
<rect class="mc-box" x="310" y="150" width="112" height="36" rx="7"/><text class="mc-t q-wft" x="366" y="172">Mitigate</text>
<rect class="mc-box" x="150" y="150" width="124" height="36" rx="7"/><text class="mc-t q-wft" x="212" y="165">Post-process,</text><text class="mc-t q-wft" x="212" y="179">store, notify</text>
<circle class="q-wfev end" cx="114" cy="168" r="9"/></svg>`;

  /* ---------- Quantum module and hybrid module: the layers ---------- */
  const LAYERS = [
    { name: 'Your application', pat: 'Classical-quantum interface', what: 'A route planner calls <code>PartitionNetwork(graph)</code> and gets two groups of cities back. No qubits, angles or shots in sight.', why: 'Developers without quantum knowledge can use the algorithm, and you can swap the implementation (classical, simulator, QPU) without touching them.' },
    { name: 'Hybrid module', pat: 'Hybrid module', what: 'The whole QAOA as one deployable unit: the warm start, the optimizer loop, the calls to the QPU, the post-processing and a classical fallback.', why: 'The loop and the circuit change together and are tested together, so they ship together.' },
    { name: 'Quantum module', pat: 'Quantum module (template)', what: 'A Q# operation that builds the QAOA circuit for any graph and any angles, with the mixer left open as a parameter (a template).', why: 'Circuits generated from inputs, not hard-coded for one graph, can be reused, unit-tested on a simulator and versioned like a library.' },
    { name: 'Circuit translator', pat: 'Quantum circuit translator', what: 'Compiles the circuit to a format the target understands: QIR, OpenQASM, or a vendor\u2019s own gate set.', why: 'One source, many vendors: the rest of the stack does not care which machine runs the job.' },
    { name: 'Execution', pat: 'Unified execution, hardware selection', what: 'One interface to every provider; a selector picks the device for each circuit from calibration data, queue and price.', why: 'Devices come and go every few months; your code should not.' }
  ];
  W.qlayers = () => {
    let k = 0;
    const stack = h('div', { class: 'q-layers' }), info = h('div', { class: 'emb-out' });
    function render() {
      stack.innerHTML = '';
      LAYERS.forEach((l, i) => stack.append(h('button', { type: 'button', class: 'q-layer l' + i + (i === k ? ' on' : ''), onclick: () => { k = i; render(); } }, h('b', null, l.name), h('span', null, l.pat))));
      const l = LAYERS[k];
      info.innerHTML = `<p><b>${l.pat}.</b> ${l.what}</p><p class="small">Why: ${l.why}</p>`;
    }
    render();
    return box(h('div', { class: 'q-layergrid' }, stack, h('div', null, info, h('p', { class: 'muted small' }, 'Beside every layer run the operations patterns: package everything in one versioned archive, test every layer, and collect one unified view of logs and metrics across CPU and QPU.'))));
  };

  /* ---------- Checkpoint: from a pattern to a running service ---------- */
  Q.pipelineFig = (() => {
    const steps = [['q-resources', 'Estimate', 'what will it cost?'], ['q-hardware-selection', 'Select', 'which machine?'], ['q-circuit-cutting', 'Cut', 'if it\u2019s too big'], ['q-mitigation', 'Mitigate', 'clean the counts'], ['q-orchestration', 'Execute', 'session, workflow'], ['q-module', 'Package', 'module, tests, logs']];
    let g = '';
    steps.forEach(([id, t, s], i) => {
      const col = i % 3, row = Math.floor(i / 3), x = 10 + col * 146, y = 14 + row * 84;
      g += `<a href="#/quantum/${id}"><rect class="mc-box q-pipe r${i}" x="${x}" y="${y}" width="126" height="50" rx="9"/><text class="mc-t" x="${x + 63}" y="${y + 22}">${i + 1}. ${t}</text><text class="mc-s q-pipes" x="${x + 63}" y="${y + 39}">${s}</text></a>`;
      if (col < 2) g += `<line class="q-flowline" x1="${x + 128}" y1="${y + 25}" x2="${x + 144}" y2="${y + 25}" marker-end="url(#ppa)"/>`;
    });
    g += '<path class="q-flowline" d="M365,66 C365,84 73,76 73,96" marker-end="url(#ppa)"/>';
    return `<svg class="q-svg q-pipeline" viewBox="0 0 440 156" role="img" aria-label="From a pattern to a running service in six steps: estimate, select hardware, cut if too big, mitigate errors, execute in a session or workflow, package with tests and logs"><defs><marker id="ppa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="q-head"/></marker></defs>${g}</svg>`;
  })();
  const OPS = [
    { q: 'A chemist\u2019s circuit needs 60 qubits; the best available device with good error rates has 36.', opts: ['Circuit cutting', 'Readout error mitigation', 'A session'], ok: 0, why: 'Cut the circuit into fragments that fit, run them separately and recombine the results classically. Expect many more shots.' },
    { q: 'A Bell-state test should give parity +1 but the device reports 0.84, even for a circuit with a single CNOT.', opts: ['Hardware selection', 'Readout error mitigation', 'Circuit cutting'], ok: 1, why: 'With one gate, most of the error is in reading the qubits out. Calibrate the readout and correct the counts.' },
    { q: 'A VQE with 300 optimizer steps takes two days, almost all of it waiting in the queue.', opts: ['Zero-noise extrapolation', 'Resource estimation', 'Prioritized or pre-deployed execution'], ok: 2, why: 'A session or a loop deployed next to the QPU waits in the queue once instead of 300 times.' },
    { q: 'Management asks whether a fault-tolerant version of your algorithm is worth funding, and when it could run.', opts: ['Resource estimation', 'Circuit cutting', 'Warm start'], ok: 0, why: 'Estimate logical and physical qubits and runtime for several hardware assumptions before anyone builds anything.' },
    { q: 'Web developers want to call your QAOA from their app without learning anything about qubits.', opts: ['Classical-quantum interface', 'Gate folding', 'Amplitude encoding'], ok: 0, why: 'A domain-specific interface (graph in, partition out) behind which a hybrid module does the quantum work.' }
  ];
  W.qopspick = () => {
    const ans = OPS.map(() => null), out = h('div');
    function render() {
      out.innerHTML = '';
      OPS.forEach((c, i) => out.append(h('div', { class: 'q-case' }, h('p', { html: `<b>${i + 1}.</b> ${c.q}` }),
        h('div', { class: 'chips' }, ...c.opts.map((o, j) => chip(o, () => { ans[i] = j; render(); }, ans[i] === j))),
        ans[i] == null ? null : h('p', { class: 'emb-out', html: (ans[i] === c.ok ? '\u2705 Right. ' : `\u274C Not the best fit: think of ${c.opts[c.ok]}. `) + c.why }))));
      out.append(h('p', { class: 'muted small' }, `${ans.filter((a, i) => a === OPS[i].ok).length} of ${OPS.length} right.`));
    }
    render();
    return box(out);
  };
})();
