/* Quantum Patterns: a tiny state-vector simulator, the "you are here" circles of Level 0,
   and the interactive widgets of the Level 0 lessons. Lessons reuse the AI lesson page
   (DPS.ai.renderLesson), so widgets are registered in DPS.ai.widgets with a "q" prefix.
   Everything is simulated in the browser: no network, no quantum hardware. */
(function () {
  const h = (...a) => DPS.h(...a);
  const W = DPS.ai.widgets;
  const NS = 'http://www.w3.org/2000/svg';
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f2 = x => (Math.abs(x) < 0.005 ? '0' : x.toFixed(2));
  const pct = p => (p >= 0.9995 ? '100%' : p < 0.0005 ? '0%' : p < 0.01 ? '<1%' : Math.round(p * 100) + '%');
  const btn = (label, fn, cls, title) => h('button', { type: 'button', class: 'btn btn-sm' + (cls ? ' ' + cls : ''), onclick: fn, title: title || null }, label);
  const box = (...kids) => h('div', { class: 'ai-widget q-widget' }, ...kids);
  const chip = (label, fn, on) => h('button', { type: 'button', class: 'chip' + (on ? ' on' : ''), onclick: fn }, label);
  const slider = (label, min, max, step, value, fn, fmt) => {
    const out = h('output', null, (fmt || String)(value));
    const inp = h('input', { type: 'range', min, max, step, value, 'aria-label': label, oninput: e => { out.textContent = (fmt || String)(+e.target.value); fn(+e.target.value); } });
    const el = h('label', { class: 'ai-slider' }, h('span', null, label), inp, out);
    el.set = v => { inp.value = v; out.textContent = (fmt || String)(v); };
    return el;
  };
  const svgEl = (vb, cls, aria) => {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', vb); s.setAttribute('class', cls); s.setAttribute('role', 'img'); s.setAttribute('aria-label', aria);
    return s;
  };

  /* ---------- complex numbers and the simulator ----------
     A state of n qubits is a list of 2^n complex amplitudes [re, im].
     Basis labels are written with qubit 0 first: in |01>, q0 = 0 and q1 = 1. */
  const C = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1]],
    mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
    abs2: a => a[0] * a[0] + a[1] * a[1],
    exp: t => [Math.cos(t), Math.sin(t)]
  };
  const S2 = Math.SQRT1_2;
  const GATES = {
    H: [[[S2, 0], [S2, 0]], [[S2, 0], [-S2, 0]]],
    X: [[[0, 0], [1, 0]], [[1, 0], [0, 0]]],
    Y: [[[0, 0], [0, -1]], [[0, 1], [0, 0]]],
    Z: [[[1, 0], [0, 0]], [[0, 0], [-1, 0]]],
    S: [[[1, 0], [0, 0]], [[0, 0], [0, 1]]],
    T: [[[1, 0], [0, 0]], [[0, 0], C.exp(Math.PI / 4)]]
  };
  const zero = n => { const s = Array.from({ length: 1 << n }, () => [0, 0]); s[0] = [1, 0]; return s; };
  const bit = (n, k) => 1 << (n - 1 - k);
  function apply1(st, n, k, M) {
    const m = bit(n, k), out = st.map(a => a.slice());
    for (let i = 0; i < st.length; i++) {
      if (i & m) continue;
      const a = st[i], b = st[i | m];
      out[i] = C.add(C.mul(M[0][0], a), C.mul(M[0][1], b));
      out[i | m] = C.add(C.mul(M[1][0], a), C.mul(M[1][1], b));
    }
    return out;
  }
  function cnot(st, n, c, t) {
    const mc = bit(n, c), mt = bit(n, t), out = st.map(a => a.slice());
    for (let i = 0; i < st.length; i++) if ((i & mc) && !(i & mt)) { out[i] = st[i | mt].slice(); out[i | mt] = st[i].slice(); }
    return out;
  }
  /* X on t wherever every control in cs is 1 (CNOT, Toffoli, ...). */
  function mcx(st, n, cs, t) {
    const mc = cs.reduce((m, c) => m | bit(n, c), 0), mt = bit(n, t), out = st.map(a => a.slice());
    for (let i = 0; i < st.length; i++) if ((i & mc) === mc && !(i & mt)) { out[i] = st[i | mt].slice(); out[i | mt] = st[i].slice(); }
    return out;
  }
  /* Multiply the amplitude of every basis state where pred(i) is true by a phase factor. */
  const phaseWhere = (st, pred, f) => st.map((a, i) => (pred(i) ? C.mul(a, f || [-1, 0]) : a.slice()));
  const probs = st => st.map(C.abs2);
  const label = (n, i) => '|' + i.toString(2).padStart(n, '0') + '\u27E9';
  const sample = ps => { let r = Math.random(), i = 0; for (; i < ps.length - 1; i++) { r -= ps[i]; if (r < 0) break; } return i; };
  /* An amplitude in words: +0.71, \u22120.71, 0.71i ... */
  function ampText(a) {
    const [re, im] = a.map(x => (Math.abs(x) < 0.005 ? 0 : x));
    if (!re && !im) return '0';
    const fmt = x => (x < 0 ? '\u2212' : '+') + Math.abs(x).toFixed(2);
    if (!im) return fmt(re);
    if (!re) return fmt(im) + 'i';
    return fmt(re) + ' ' + (im < 0 ? '\u2212' : '+') + ' ' + Math.abs(im).toFixed(2) + 'i';
  }
  DPS.q = { C, GATES, zero, apply1, cnot, mcx, phaseWhere, probs, label, sample, ampText, bit };

  /* A small static circuit drawing. steps: list of columns; each column is a list of
     { q, g, cls } (a gate box on wire q), { c, t, g } (control wire(s) c, a number or a list,
     on target t: \u2295 or, with g, a box) or { box, from, to, cls } (one box over several wires).
     o.regions: [{ from, to, label, cls }] draws a labelled frame around columns from..to,
     to show which part of the circuit is which pattern. */
  DPS.q.miniCircuit = function (wires, steps, aria, o = {}) {
    const reg = o.regions || [], top = reg.length ? 26 : 0;
    const bwOf = l => (l.length > 4 ? 8 * l.length + 8 : l.length > 3 ? 46 : l.length > 1 ? 40 : 30);
    const widest = Math.max(30, ...steps.flat().map(e => (e.box != null ? 42 : e.g ? bwOf(e.g) : 30)));
    const DX = Math.max(52, widest + 12, ...reg.map(r => Math.ceil((r.label.length * 6.8 + 10) / (r.to - r.from + 1))));
    const X0 = o.labelW || 64, Y0 = 22 + top, DY = 40, w = X0 + steps.length * DX + 16, hgt = Y0 + (wires.length - 1) * DY + 24;
    const esc = DPS.fig.esc;
    let g = '';
    reg.forEach(r => {
      const x1 = X0 + r.from * DX + 3, x2 = X0 + (r.to + 1) * DX - 3;
      g += `<rect class="mc-reg ${r.cls || 'c-amber'}" x="${x1}" y="${top - 4}" width="${x2 - x1}" height="${hgt - top}" rx="8"/><text class="mc-reglab ${r.cls || 'c-amber'}" x="${(x1 + x2) / 2}" y="${top - 9}">${esc(r.label)}</text>`;
    });
    g += wires.map((l, i) => `<line class="mc-wire" x1="${X0 - 12}" y1="${Y0 + i * DY}" x2="${w - 8}" y2="${Y0 + i * DY}"/><text class="mc-lab" x="4" y="${Y0 + i * DY + 5}">${esc(l)}</text>`).join('');
    const boxAt = (x, y, label, cls, bw) => `<rect class="mc-box${label === 'M' ? ' m' : ''}${cls ? ' ' + cls : ''}" x="${x - bw / 2}" y="${y - 13}" width="${bw}" height="26" rx="6"/><text class="mc-g" x="${x}" y="${y + 5}">${esc(label)}</text>`;
    steps.forEach((col, k) => {
      const x = X0 + k * DX + DX / 2;
      col.forEach(e => {
        if (e.box != null) {
          const y1 = Y0 + e.from * DY - 15, y2 = Y0 + e.to * DY + 15;
          g += `<rect class="mc-box big ${e.cls || ''}" x="${x - 21}" y="${y1}" width="42" height="${y2 - y1}" rx="7"/><text class="mc-g" x="${x}" y="${(y1 + y2) / 2 + 5}">${esc(e.box)}</text>`;
        } else if (e.c != null) {
          const cs = [].concat(e.c), yt = Y0 + e.t * DY, ys = cs.map(c => Y0 + c * DY);
          const lo = Math.min(yt, ...ys), hi = Math.max(yt, ...ys);
          g += `<line class="mc-link" x1="${x}" y1="${lo}" x2="${x}" y2="${hi}"/>` + ys.map(y => `<circle class="mc-dot" cx="${x}" cy="${y}" r="5"/>`).join('');
          g += e.g ? boxAt(x, yt, e.g, e.cls, bwOf(e.g)) : `<circle class="mc-tgt" cx="${x}" cy="${yt}" r="10"/><line class="mc-link" x1="${x - 10}" y1="${yt}" x2="${x + 10}" y2="${yt}"/><line class="mc-link" x1="${x}" y1="${yt - 10}" x2="${x}" y2="${yt + 10}"/>`;
        } else {
          g += boxAt(x, Y0 + e.q * DY, e.g, e.cls, bwOf(e.g));
        }
      });
    });
    return `<svg class="mc-svg" viewBox="0 0 ${w} ${hgt}" style="max-width:${w}px" role="img" aria-label="${esc(aria || 'A quantum circuit')}">${g}</svg>`;
  };


  /* Probability bars with the amplitude written next to each one. Negative or complex
     amplitudes get their own color, because that "sign" is what interference uses. */
  function ampBars(st, n, o = {}) {
    const ps = probs(st);
    return h('div', { class: 'ai-bars q-bars' + (o.cls ? ' ' + o.cls : '') }, ...st.map((a, i) => {
      if (o.hideZero && ps[i] < 1e-9) return null;
      const neg = a[0] < -1e-9 && Math.abs(a[1]) < 1e-9, cx = Math.abs(a[1]) > 1e-9;
      return h('div', { class: 'ai-bar' + (ps[i] > 0.999 ? ' hl' : '') + (neg ? ' q-neg' : cx ? ' q-cx' : '') },
        h('span', { class: 'ai-bar-label q-ket' }, label(n, i)),
        h('span', { class: 'ai-bar-track' }, h('span', { class: 'ai-bar-fill', style: `width:${(ps[i] * 100).toFixed(1)}%` })),
        h('span', { class: 'ai-bar-val' }, o.noAmp ? pct(ps[i]) : h('span', null, pct(ps[i]), h('small', { class: 'q-amp' }, ' amp ' + ampText(a)))));
    }));
  }
  DPS.q.ampBars = ampBars;
  const legendNeg = () => h('p', { class: 'muted small q-legend' }, h('span', { class: 'q-sw' }), ' positive amplitude \u00A0 ', h('span', { class: 'q-sw neg' }), ' negative \u00A0 ', h('span', { class: 'q-sw cx' }), ' complex (a phase). The bar is the chance; \u201Camp\u201D is the amplitude behind it.');

  /* ---------- Level 0 in four circles ---------- */
  const CIRCLES = [
    { name: 'The core: one qubit', cls: 'c-amber', short: 'qubits, measurement, gates, the sphere' },
    { name: 'Many qubits', cls: 'c-green', short: 'registers and entanglement' },
    { name: 'Circuits and interference', cls: 'c-blue', short: 'reading circuits, cancelling paths' },
    { name: 'Limits and reality', cls: 'c-violet', short: 'noise, speedups, a checkpoint' }
  ];
  DPS.q.CIRCLES = CIRCLES;
  DPS.ai.hereTracks.quantum = p => {
    const c = p.circle, R = CIRCLES;
    const sub = c === 0 ? 'The center. Everything outside builds on it. It needs only the ideas of vectors and probabilities from AI Level 0 Circle 0, and repeats what it uses.' : `Builds on circle${c > 1 ? 's 0\u2013' + (c - 1) : ' 0'}: ${R.slice(0, c).map(x => x.short).join('; ')}.`;
    return DPS.ai.hereRings(R, c, `Quantum Level ${p.level} \u00B7 Circle ${c} \u00B7 ${R[c].name}`, sub);
  };
  DPS.q.figs = {};
  DPS.q.figs.circles = {
    w: 480, h: 470, title: 'Quantum Level 0 in four circles',
    svg: `<circle data-k="c3" class="fs c-violet" cx="240" cy="240" r="222"/><circle data-k="c2" class="fs c-blue" cx="240" cy="240" r="166"/>` +
      `<circle data-k="c1" class="fs c-green" cx="240" cy="240" r="112"/><circle data-k="c0" class="fs c-amber" cx="240" cy="240" r="58"/>` +
      DPS.fig.T(240, 40, 'Circle 3', { cls: 'fbold' }) + DPS.fig.T(240, 58, 'Limits and reality', { cls: 'fsm fmuted' }) +
      DPS.fig.T(240, 96, 'Circle 2', { cls: 'fbold' }) + DPS.fig.T(240, 114, 'Circuits and interference', { cls: 'fsm fmuted' }) +
      DPS.fig.T(240, 152, 'Circle 1', { cls: 'fbold' }) + DPS.fig.T(240, 170, 'Many qubits', { cls: 'fsm fmuted' }) +
      DPS.fig.T(240, 236, 'Circle 0', { cls: 'fbold' }) + DPS.fig.T(240, 254, 'One qubit', { cls: 'fsm fmuted' }),
    parts: {
      c0: ['Circle 0 \u00B7 The core: one qubit', 'Bits and qubits, an arrow whose two shadows give the chances of 0 and 1; measurement, which gives one answer and destroys the rest; gates, which turn or mirror the arrow; and the Bloch sphere, the full 3D picture of one qubit.'],
      c1: ['Circle 1 \u00B7 Many qubits', 'Why n qubits need 2\u207F numbers to describe, and entanglement: qubits whose answers are linked, however far apart they are.'],
      c2: ['Circle 2 \u00B7 Circuits and interference', 'Reading and building quantum circuits, the sheet music of quantum programs, and interference: amplitudes that add up or cancel out, the real source of every quantum speedup.'],
      c3: ['Circle 3 \u00B7 Limits and reality', 'Noise and error correction, what quantum computers are really good at (and the myths), and a checkpoint that follows one program from start to end.']
    },
    caption: 'Start in the center and move outward. Each circle uses only ideas from the circles inside it. Tap a circle to read what it holds.'
  };
  DPS.q.figs.levels = {
    w: 560, h: 300, title: 'The quantum road map',
    svg: (() => {
      const L = [['l0', 'Level 0', 'How a qubit thinks', 'c-amber'], ['l1', 'Level 1', 'Algorithm patterns', 'c-green'], ['l2', 'Level 2', 'Data encoding', 'c-blue'], ['l3', 'Level 3', 'Hybrid patterns', 'c-violet'], ['l4', 'Level 4', 'Engineering', 'c-rose']];
      let s = '';
      L.forEach(([k, a, b, c], i) => {
        const x = 14 + i * 108, y = 150 - i * 28;
        s += `<rect data-k="${k}" class="fs ${c}" x="${x}" y="${y}" width="100" height="${120 + i * 28}" rx="10"/>` + DPS.fig.T(x + 50, y + 24, a, { cls: 'fbold' }) + DPS.fig.T(x + 50, y + 42, b, { cls: 'fsm' });
      });
      s += `<rect data-k="lab" class="fs c-amber" x="14" y="276" width="532" height="20" rx="6"/>` + DPS.fig.T(280, 290, 'Lab 5: a quantum simulator in C#, built sprint by sprint', { cls: 'fsm' });
      return s;
    })(),
    parts: {
      l0: ['Level 0 \u00B7 How a qubit thinks', 'Qubits, measurement, gates, the Bloch sphere, entanglement, circuits, interference, noise and what quantum computers are good for. No math beyond squaring a number.'],
      l1: ['Level 1 \u00B7 Algorithm patterns', 'The building blocks of quantum algorithms from the pattern language of Leymann (2019): initialization, uniform superposition, creating entanglement, oracle, function table, uncompute, phase shift, amplitude amplification, speedup via verifying, plus the quantum Fourier transform.'],
      l2: ['Level 2 \u00B7 Data encoding', 'How classical data gets into qubits: basis, angle and amplitude encoding, and why loading data is the hidden cost of many quantum algorithms.'],
      l3: ['Level 3 \u00B7 Hybrid patterns', 'Today\u2019s quantum computers work together with classical ones: the quantum-classic split, variational algorithms (VQE, QAOA), warm starting and quantum kernels.'],
      l4: ['Level 4 \u00B7 Engineering', 'Patterns for building and running quantum software: error mitigation, circuit cutting, hardware selection, orchestrated execution, quantum and hybrid modules, resource estimation.'],
      lab: ['Lab 5 \u00B7 Qubit lab', 'Build a small state-vector simulator in C# with xUnit tests: one qubit, gates, many qubits and entanglement, Grover\u2019s search, and finally a hybrid variational loop.']
    },
    caption: 'Each level stands on the one before it. Tap a level to read what it holds.'
  };

  /* ---------- the qubit as an arrow on a circle (real amplitudes) ----------
     Up is |0>, right is |1>. The arrow's angle a from "up" gives amplitudes (cos a, sin a). */
  function circlePic(o) {
    const R = 112;
    const svg = svgEl('-160 -160 320 320', 'q-svg q-circle', o.aria || 'A circle with an arrow: the qubit. Up is 0, right is 1.');
    const P = a => [R * Math.sin(a), -R * Math.cos(a)];
    function draw(a, extra) {
      const [x, y] = P(a), c = Math.cos(a), s = Math.sin(a);
      let g = `<defs><marker id="${o.id}h" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="q-head"/></marker></defs>` +
        `<circle class="q-ring" cx="0" cy="0" r="${R}"/>` +
        `<line class="q-axis" x1="0" y1="${R + 22}" x2="0" y2="${-R - 22}"/><line class="q-axis" x1="${-R - 22}" y1="0" x2="${R + 22}" y2="0"/>` +
        `<text class="q-axlab" x="0" y="${-R - 28}">|0\u27E9</text><text class="q-axlab" x="${R + 30}" y="5">|1\u27E9</text>` +
        `<text class="q-tick" x="8" y="${-R - 6}">1</text><text class="q-tick" x="${R - 4}" y="16">1</text><text class="q-tick" x="8" y="${R + 16}">\u22121</text><text class="q-tick" x="${-R - 6}" y="16">\u22121</text>`;
      if (extra) g += extra;
      g += `<line class="q-shadow s0" x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="0" y2="${y.toFixed(1)}"/><line class="q-shadow s1" x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="0"/>` +
        `<line class="q-bar0" x1="0" y1="0" x2="0" y2="${y.toFixed(1)}"/><line class="q-bar1" x1="0" y1="0" x2="${x.toFixed(1)}" y2="0"/>` +
        `<line class="q-arrow" x1="0" y1="0" x2="${(x * 0.97).toFixed(1)}" y2="${(y * 0.97).toFixed(1)}" marker-end="url(#${o.id}h)"/>` +
        (o.drag ? `<circle class="q-knob" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11" tabindex="0" role="slider" aria-label="Arrow tip: drag it, or use the arrow keys" aria-valuenow="${Math.round(a * 180 / Math.PI)}"/>` : '') +
        (Math.abs(c) > 0.005 ? `<text class="q-amp0" x="${x > 0 ? -8 : 8}" y="${(y / 2 + 4).toFixed(1)}" style="text-anchor:${x > 0 ? 'end' : 'start'}">${f2(c)}</text>` : '') +
        (Math.abs(s) > 0.005 ? `<text class="q-amp1" x="${(x / 2).toFixed(1)}" y="${y < 0 ? 18 : -8}">${f2(s)}</text>` : '');
      svg.innerHTML = g;
    }
    return { svg, draw, R };
  }
  const deg = a => ((Math.round(a * 180 / Math.PI) % 360) + 360) % 360;
  let qid = 0;

  /* Lesson "Bits and qubits": drag the arrow and watch the two chances. */
  W.qarrow = o => {
    const pic = circlePic({ id: 'qa' + (++qid), drag: true });
    let a = (o.start != null ? o.start : 30) * Math.PI / 180;
    const bars = h('div'), out = h('p', { class: 'emb-out', 'aria-live': 'polite' });
    function render() {
      pic.draw(a);
      const c = Math.cos(a), s = Math.sin(a);
      bars.innerHTML = '';
      bars.append(DPS.ai.bars([{ label: 'chance of 0', p: c * c, hl: c * c > 0.99 }, { label: 'chance of 1', p: s * s, hl: s * s > 0.99 }], { scale: 1, cls: 'wide-labels' }));
      out.innerHTML = `Shadow on the |0\u27E9 axis: <b>${f2(c)}</b>, squared: <b>${pct(c * c)}</b>. Shadow on the |1\u27E9 axis: <b>${f2(s)}</b>, squared: <b>${pct(s * s)}</b>. Together: ${pct(c * c + s * s)}, always.` +
        (Math.abs(c * c - 0.5) < 0.01 ? ' This is an even split: the famous \u201Cboth at once\u201D.' : '') + (c < -0.05 || s < -0.05 ? ' A shadow is negative here, yet the chances are the same as for the mirrored arrow: squaring hides the sign. Keep that in mind for interference.' : '');
    }
    const ptAngle = e => { const m = pic.svg.getScreenCTM().inverse(); const pt = pic.svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(m); return Math.atan2(q.x, -q.y); };
    let drag = false;
    pic.svg.addEventListener('pointerdown', e => { drag = true; pic.svg.setPointerCapture(e.pointerId); a = ptAngle(e); render(); e.preventDefault(); });
    pic.svg.addEventListener('pointermove', e => { if (drag) { a = ptAngle(e); if (o.snap !== false) { const d = Math.round(a * 180 / Math.PI / 5) * 5; a = d * Math.PI / 180; } render(); } });
    pic.svg.addEventListener('pointerup', () => { drag = false; });
    pic.svg.addEventListener('keydown', e => {
      const d = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key];
      if (d) { e.preventDefault(); a += d * Math.PI / 180; render(); pic.svg.querySelector('.q-knob').focus(); }
    });
    const set = d => () => { a = d * Math.PI / 180; render(); };
    render();
    return box(h('div', { class: 'chips' }, h('span', { class: 'muted small-label' }, 'Try:'),
      chip('|0\u27E9 (up)', set(0)), chip('|1\u27E9 (right)', set(90)), chip('even split', set(45)), chip('70 / 30', set(33.21)), chip('even, one shadow negative', set(135))),
      h('div', { class: 'q-split' }, h('div', { class: 'emb-wrap q-pic' }, pic.svg), h('div', null, bars, out)));
  };

  /* Lesson "Measurement": one look gives one answer; many shots give the chances. */
  W.qshots = o => {
    const pic = circlePic({ id: 'qs' + (++qid) });
    let a = 33.21 * Math.PI / 180, collapsed = null, results = [];
    const p0 = () => Math.cos(a) ** 2;
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' }), hist = h('div'), strip = h('div', { class: 'q-strip', 'aria-live': 'polite' });
    const ang = slider('Arrow angle', 0, 90, 1, 33, v => { a = v * Math.PI / 180; collapsed = null; results = []; render(); }, v => v + '\u00B0');
    function render() {
      const shown = collapsed == null ? a : (collapsed ? Math.PI / 2 : 0);
      pic.draw(shown);
      const n = results.length, ones = results.filter(x => x).length;
      strip.innerHTML = '';
      results.slice(-60).forEach(r => strip.append(h('span', { class: 'q-res r' + r }, String(r))));
      hist.innerHTML = '';
      if (n) hist.append(h('p', { class: 'small-label muted' }, `${n} fresh qubits measured: what you counted, next to the true chances`),
        DPS.ai.bars([{ label: `counted 0: ${n - ones}`, p: (n - ones) / n }, { label: 'true chance of 0', p: p0(), hl: true }, { label: `counted 1: ${ones}`, p: ones / n }, { label: 'true chance of 1', p: 1 - p0(), hl: true }], { scale: 1, cls: 'wide-labels' }));
      out.innerHTML = collapsed != null
        ? `You looked and got <b>${collapsed}</b>. The arrow has jumped to |${collapsed}\u27E9 and the old arrow is gone. Measure this same qubit again and you will get ${collapsed} every time. To learn the chances you need fresh qubits, prepared the same way.`
        : `This qubit will give 0 with a chance of <b>${pct(p0())}</b> and 1 with <b>${pct(1 - p0())}</b>. You can\u2019t see the arrow itself. Press <b>Measure</b>.`;
      again.disabled = collapsed == null;
    }
    const measure = () => { collapsed = Math.random() < p0() ? 0 : 1; results.push(collapsed); render(); };
    const again = btn('Measure the same qubit again', () => { results.push(collapsed); render(); });
    const fresh = btn('Prepare a fresh qubit', () => { collapsed = null; render(); });
    const many = k => () => { for (let i = 0; i < k; i++) results.push(Math.random() < p0() ? 0 : 1); collapsed = null; render(); };
    render();
    return box(h('div', { class: 'q-split' }, h('div', { class: 'emb-wrap q-pic' }, pic.svg), h('div', null, ang, out, h('div', { class: 'btn-row' }, btn('Measure', measure, 'btn-primary'), again, fresh))),
      h('div', { class: 'btn-row' }, h('span', { class: 'muted small-label' }, 'Many fresh qubits:'), btn('10 shots', many(10)), btn('100 shots', many(100)), btn('1,000 shots', many(1000)), btn('Clear', () => { results = []; collapsed = null; render(); })),
      strip, hist);
  };

  /* Lesson "Gates": X, Z and H are mirrors on the circle. */
  const MIRROR = { X: 45, Z: 0, H: 22.5 };
  W.qgates = o => {
    const pic = circlePic({ id: 'qg' + (++qid) });
    let a = 0, hist = [], anim = null, mirror = null;
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' }), bars = h('div'), seq = h('p', { class: 'q-seq' });
    const goal = o.goal ? h('p', { class: 'q-goal' }) : null;
    function mirrorLine(m) {
      if (m == null) return '';
      const t = m * Math.PI / 180, L = 150;
      return `<line class="q-mirror" x1="${(-L * Math.sin(t)).toFixed(1)}" y1="${(L * Math.cos(t)).toFixed(1)}" x2="${(L * Math.sin(t)).toFixed(1)}" y2="${(-L * Math.cos(t)).toFixed(1)}"/>`;
    }
    function render(shown) {
      pic.draw(shown != null ? shown : a, mirrorLine(mirror));
      const c = Math.cos(a), s = Math.sin(a);
      bars.innerHTML = '';
      bars.append(ampBars([[c, 0], [s, 0]], 1));
      seq.innerHTML = 'Gates so far: ' + (hist.length ? hist.map(g => `<b class="q-g">${g}</b>`).join(' \u2192 ') : '<span class="muted">none, the qubit starts as |0\u27E9</span>');
      const st = Math.abs(c) > 0.999 ? (c > 0 ? '|0\u27E9' : '\u2212|0\u27E9') : Math.abs(s) > 0.999 ? (s > 0 ? '|1\u27E9' : '\u2212|1\u27E9') : Math.abs(Math.abs(c) - S2) < 0.01 ? (c * s > 0 ? (c > 0 ? '|+\u27E9' : '\u2212|+\u27E9') : (c > 0 ? '|\u2212\u27E9' : '\u2212|\u2212\u27E9')) : null;
      out.innerHTML = `The arrow is at ${deg(a)}\u00B0` + (st ? `, the state called <b>${st}</b>.` : '.') + (mirror != null ? ` The dashed line is the mirror the last gate used.` : '');
      if (goal) {
        const ok = Math.abs(s) > 0.999 && s > 0 && hist.length && hist.every(g => g !== 'X');
        goal.innerHTML = ok ? '\u2705 <b>Done:</b> you reached |1\u27E9 without X. H, Z, H together behave exactly like X: the first H splits, Z flips one sign, the second H recombines.' : '\uD83C\uDFAF <b>Challenge:</b> reach |1\u27E9 using only H and Z (no X). Reset to start over.';
      }
    }
    function gate(g) {
      if (anim) return;
      const m = MIRROR[g] * Math.PI / 180, target = 2 * m - a;
      hist.push(g); mirror = MIRROR[g];
      if (reduced()) { a = target; render(); return; }
      // Animate the mirror flip as a short rotation the short way round.
      let d = ((target - a) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; const from = a, t0 = performance.now();
      const step = now => { const k = Math.min(1, (now - t0) / 380); const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; render(from + d * e); if (k < 1) anim = requestAnimationFrame(step); else { anim = null; a = target; render(); } };
      anim = requestAnimationFrame(step);
    }
    render();
    return box(goal, h('div', { class: 'q-split' }, h('div', { class: 'emb-wrap q-pic' }, pic.svg), h('div', null,
      h('div', { class: 'btn-row q-gatebtns' }, btn('X', () => gate('X'), 'q-gbtn', 'X: swap the chances of 0 and 1 (mirror on the 45\u00B0 line)'), btn('Z', () => gate('Z'), 'q-gbtn', 'Z: flip the sign of |1\u27E9 (mirror on the up axis)'), btn('H', () => gate('H'), 'q-gbtn', 'H: Hadamard, the 50/50 maker (mirror on the 22.5\u00B0 line)'), btn('Reset', () => { a = 0; hist = []; mirror = null; render(); })),
      seq, bars, out)), legendNeg());
  };

  /* ---------- Bloch sphere ---------- */
  const rot = (v, k, t) => { // Rodrigues: rotate v about unit axis k by t
    const c = Math.cos(t), s = Math.sin(t), d = k[0] * v[0] + k[1] * v[1] + k[2] * v[2];
    const x = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
    return v.map((vi, i) => vi * c + x[i] * s + k[i] * d * (1 - c));
  };
  const BAX = { X: [[1, 0, 0], Math.PI], Y: [[0, 1, 0], Math.PI], Z: [[0, 0, 1], Math.PI], H: [[S2, 0, S2], Math.PI], S: [[0, 0, 1], Math.PI / 2], T: [[0, 0, 1], Math.PI / 4] };
  DPS.q.blochRotate = (v, g) => rot(v, BAX[g][0], BAX[g][1]);
  W.qbloch = o => {
    const sc = DPS.ai.scene3d({ lo: -1.1, hi: 1.1, labels: ['x', 'y', 'z'], ticks: false, aria: 'The Bloch sphere: a ball with the state of one qubit drawn as an arrow from its center', yaw: -30, pitch: 18 });
    let v = [0, 0, 1], hist = [], anim = null, axis = null;
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' }), bars = h('div'), seq = h('p', { class: 'q-seq' });
    const ring = (f, cls) => { const L = []; for (let i = 0; i < 48; i++) { const t0 = i / 48 * 2 * Math.PI, t1 = (i + 1) / 48 * 2 * Math.PI; L.push({ a: f(t0), b: f(t1), cls }); } return L; };
    const sphere = [...ring(t => [Math.cos(t), Math.sin(t), 0], 'qsph eq'), ...ring(t => [Math.cos(t), 0, Math.sin(t)], 'qsph'), ...ring(t => [0, Math.cos(t), Math.sin(t)], 'qsph')];
    const marks = [['|0\u27E9', [0, 0, 1]], ['|1\u27E9', [0, 0, -1]], ['|+\u27E9', [1, 0, 0]], ['|\u2212\u27E9', [-1, 0, 0]], ['|+i\u27E9', [0, 1, 0]], ['|\u2212i\u27E9', [0, -1, 0]]];
    function render(shown) {
      const s = shown || v;
      const lines = sphere.concat([{ a: s, b: [0, 0, s[2]], cls: 'meas' }]);
      if (axis) lines.push({ a: axis.map(x => -x * 1.2), b: axis.map(x => x * 1.2), cls: 'qrot' });
      sc.set({ points: marks.map(([l, p]) => ({ id: l, label: l, v: p, cls: 'qmark', tap: false, r: 3.5 })), arrows: [{ to: s, cls: 'ar', label: '\u03C8' }], lines });
      const th = Math.acos(Math.max(-1, Math.min(1, v[2]))), ph = Math.atan2(v[1], v[0]);
      const a0 = Math.cos(th / 2), a1 = Math.sin(th / 2);
      bars.innerHTML = '';
      bars.append(ampBars([[a0, 0], a1 < 1e-6 ? [0, 0] : [a1 * Math.cos(ph), a1 * Math.sin(ph)]], 1));
      seq.innerHTML = 'Gates so far: ' + (hist.length ? hist.map(g => `<b class="q-g">${g}</b>`).join(' \u2192 ') : '<span class="muted">none, the qubit starts as |0\u27E9 at the north pole</span>');
      const near = marks.find(([, p]) => Math.hypot(p[0] - v[0], p[1] - v[1], p[2] - v[2]) < 0.02);
      out.innerHTML = `Height of the arrow: <b>${f2(v[2])}</b>, so the chance of 0 is <b>${pct(a0 * a0)}</b>.` + (near ? ` The arrow points at <b>${near[0]}</b>.` : '') +
        (Math.abs(v[2]) < 0.02 ? ' Every arrow on the equator gives 50/50. They differ only in their <em>phase</em>, the direction around the equator, which a measurement can\u2019t see but the next gates can.' : '');
    }
    function gate(g) {
      if (anim) return;
      const [k, t] = BAX[g], target = rot(v, k, t);
      hist.push(g); axis = k;
      if (reduced()) { v = target; render(); return; }
      const from = v, t0 = performance.now();
      const step = now => { const q = Math.min(1, (now - t0) / 520); const e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2; render(rot(from, k, t * e)); if (q < 1) anim = requestAnimationFrame(step); else { anim = null; v = target; render(); } };
      anim = requestAnimationFrame(step);
    }
    const thS = slider('\u03B8 (from the north pole)', 0, 180, 5, 0, x => setAngles(), x => x + '\u00B0');
    const phS = slider('\u03C6 (around the equator)', 0, 355, 5, 0, x => setAngles(), x => x + '\u00B0');
    function setAngles() {
      const th = +thS.querySelector('input').value * Math.PI / 180, ph = +phS.querySelector('input').value * Math.PI / 180;
      v = [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)]; hist = []; axis = null; render();
    }
    render();
    const gb = g => btn(g, () => gate(g), 'q-gbtn', { X: 'X: half a turn around the x axis', Y: 'Y: half a turn around the y axis', Z: 'Z: half a turn around the z axis', H: 'H: half a turn around the line between x and z', S: 'S: a quarter turn around z', T: 'T: an eighth of a turn around z' }[g]);
    return box(sc.el, h('div', { class: 'btn-row q-gatebtns' }, ...['X', 'Y', 'Z', 'H', 'S', 'T'].map(gb), btn('Reset', () => { v = [0, 0, 1]; hist = []; axis = null; thS.set(0); phS.set(0); render(); })),
      seq, out, bars, h('details', { class: 'reveal' }, h('summary', null, 'Set the arrow with two angles'), thS, phS), legendNeg());
  };

  /* ---------- many qubits ---------- */
  const bytes = b => { const U = ['bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']; let i = 0; while (b >= 1024 && i < U.length - 1) { b /= 1024; i++; } return (b >= 100 ? Math.round(b) : b >= 10 ? b.toFixed(1) : b.toFixed(2)).toString().replace(/\.0+$/, '') + ' ' + U[i]; };
  W.qgrow = () => {
    const out = h('div', { class: 'q-grow', 'aria-live': 'polite' });
    const n = slider('Qubits', 1, 60, 1, 10, v => render(v), v => String(v));
    function render(k) {
      const amps = Math.pow(2, k), mem = amps * 16;
      const cmp = k <= 22 ? 'fits easily in a phone' : k <= 30 ? 'fits in a good laptop (16 GB)' : k <= 34 ? 'needs a large server' : k <= 46 ? 'needs one of the world\u2019s largest supercomputers' : k <= 50 ? 'more than any supercomputer on Earth' : 'more memory than all the computers on Earth together';
      out.innerHTML = `<div class="q-grow-row"><span>Numbers needed to write the state down</span><b>${amps.toLocaleString('en-US')}</b></div>` +
        `<div class="q-grow-row"><span>Memory in a C# simulator (16 bytes per complex number)</span><b>${bytes(mem)}</b></div>` +
        `<p class="small">${k} qubits: ${cmp}.${k >= 2 ? ` Each extra qubit doubles it: ${k + 1} qubits would need ${bytes(mem * 2)}.` : ''}</p>`;
    }
    render(10);
    return box(n, out);
  };
  W.qregister = o => {
    let n = o.n || 2, set = Array(3).fill('0');
    const out = h('div'), note = h('p', { class: 'emb-out', 'aria-live': 'polite' }), row = h('div', { class: 'q-qrow' });
    function state() {
      let st = zero(n);
      for (let k = 0; k < n; k++) { if (set[k] === '1') st = apply1(st, n, k, GATES.X); if (set[k] === '+') st = apply1(st, n, k, GATES.H); }
      return st;
    }
    function render() {
      row.innerHTML = '';
      for (let k = 0; k < n; k++) row.append(h('div', { class: 'q-qsel' }, h('span', { class: 'small-label muted' }, 'q' + k),
        ...['0', '1', '+'].map(x => chip(x === '+' ? '50/50' : '|' + x + '\u27E9', () => { set[k] = x; render(); }, set[k] === x))));
      const st = state(), nz = probs(st).filter(p => p > 1e-9).length;
      out.innerHTML = ''; out.append(ampBars(st, n, { noAmp: true }));
      note.innerHTML = `${n} qubits, <b>${1 << n}</b> possible answers, from ${label(n, 0)} to ${label(n, (1 << n) - 1)}. Right now <b>${nz}</b> of them ${nz === 1 ? 'is' : 'are'} possible` + (nz === (1 << n) && n > 1 ? ': every qubit is 50/50, so all combinations are equally likely, and the state needs all ' + (1 << n) + ' numbers.' : '.');
    }
    render();
    return box(h('div', { class: 'chips' }, h('span', { class: 'muted small-label' }, 'Qubits:'), chip('2', () => { n = 2; render(); }), chip('3', () => { n = 3; render(); })), row, out, note,
      h('p', { class: 'muted small' }, 'The labels read left to right as q0, q1, q2: in ', h('span', { class: 'q-ket' }, '|01\u27E9'), ' q0 is 0 and q1 is 1.'));
  };

  /* Lesson "Entanglement": H then CNOT makes a Bell pair. */
  W.qbell = o => {
    let stepN = 0, useCnot = true, res = null, counts = { '00': 0, '01': 0, '10': 0, '11': 0 }, log = [];
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' }), bars = h('div'), tally = h('div'), strip = h('div', { class: 'q-strip' });
    const STEPS = ['Start: both qubits are |0\u27E9.', 'H on q0: q0 is now 50/50. q1 is still 0, so the pair is |00\u27E9 or |10\u27E9.', 'CNOT, q0 controls q1: wherever q0 is 1, q1 flips. |10\u27E9 becomes |11\u27E9.'];
    const stateAt = k => { let st = zero(2); if (k >= 1) st = apply1(st, 2, 0, GATES.H); if (k >= 2 && useCnot) st = cnot(st, 2, 0, 1); return st; };
    function render() {
      const st = res != null ? (() => { const s = zero(2).map(() => [0, 0]); s[res] = [1, 0]; return s; })() : stateAt(stepN);
      bars.innerHTML = ''; bars.append(ampBars(st, 2, { noAmp: true }));
      out.innerHTML = res != null ? `Measured: q0 = <b>${res >> 1}</b>, q1 = <b>${res & 1}</b>.` + (useCnot ? ' They agree. They always will: the answers are linked, but which one you get is pure chance.' : ' Without CNOT the two qubits are independent: q1 never had a chance to be 1.')
        : (stepN === 2 && !useCnot ? 'CNOT skipped: the pair stays |00\u27E9 or |10\u27E9, and the two qubits have nothing to do with each other.' : STEPS[stepN]) + (stepN === 2 && useCnot ? ' The pair is now <b>|00\u27E9 or |11\u27E9</b>, 50/50, and never mixed: this is a Bell pair.' : '');
      next.disabled = stepN >= 2 || res != null; meas.disabled = res != null;
      const n = log.length;
      tally.innerHTML = '';
      if (n) tally.append(h('p', { class: 'small-label muted' }, `${n} fresh pairs measured`), DPS.ai.bars(['00', '01', '10', '11'].map(k => ({ label: '|' + k + '\u27E9', p: counts[k] / n, text: String(counts[k]) })), { scale: 1 }));
      strip.innerHTML = ''; log.slice(-24).forEach(r => strip.append(h('span', { class: 'q-res pair' }, r)));
    }
    const next = btn('Next step', () => { stepN++; render(); }, 'btn-primary');
    const meas = btn('Measure both', () => { const r = sample(probs(stateAt(stepN))); res = r; render(); });
    const reset = btn('Start over', () => { stepN = 0; res = null; render(); });
    const many = btn('Make and measure 20 fresh pairs', () => { for (let i = 0; i < 20; i++) { const r = sample(probs(stateAt(2))), k = (r >> 1) + '' + (r & 1); counts[k]++; log.push(k); } render(); });
    const tog = h('label', { class: 'q-tog' }, h('input', { type: 'checkbox', checked: true, onchange: e => { useCnot = e.target.checked; counts = { '00': 0, '01': 0, '10': 0, '11': 0 }; log = []; res = null; render(); } }), ' Use CNOT (untick to see two independent qubits)');
    render();
    return box(h('div', { class: 'q-mini', html: DPS.q.miniCircuit(['q0 |0\u27E9', 'q1 |0\u27E9'], [[{ q: 0, g: 'H' }], [{ c: 0, t: 1 }], [{ q: 0, g: 'M' }, { q: 1, g: 'M' }]], 'H on q0, CNOT from q0 to q1, measure both') }),
      tog, h('div', { class: 'btn-row' }, next, meas, reset), out, bars, h('div', { class: 'btn-row' }, many), strip, tally);
  };

  /* ---------- the circuit builder ----------
     A grid of n qubits by `cols` steps. Tap a cell to cycle: empty, H, X, Z, S, \u25CF (control; the
     qubit below gets \u2295). The bars show the state after any step. */
  const CYCLE = ['', 'H', 'X', 'Z', 'S', 'C'];
  W.qcircuit = o => {
    let n = o.n || 2, cols = o.cols || 6, grid, upto = cols;
    const PRESETS = Object.assign({
      'Bell pair': { n: 2, g: [['H', ''], ['C', '']] },
      'Both 50/50': { n: 2, g: [['H', 'H']] },
      'H Z H = X': { n: 2, g: [['H', ''], ['Z', ''], ['H', '']] },
      'Flip both': { n: 2, g: [['X', 'X']] },
      'H twice': { n: 2, g: [['H', ''], ['H', '']] }
    }, o.presets || {});
    const blank = () => Array.from({ length: cols }, () => Array(n).fill(''));
    grid = blank();
    if (o.preset) load(o.preset, true);
    function load(name, silent) {
      const p = PRESETS[name]; n = p.n; grid = blank(); p.g.forEach((col, c) => col.forEach((g, k) => { grid[c][k] = g; })); upto = cols; if (!silent) render();
    }
    const table = h('div', { class: 'q-grid', role: 'grid', 'aria-label': 'Quantum circuit: rows are qubits, columns are steps' });
    const bars = h('div'), out = h('p', { class: 'emb-out', 'aria-live': 'polite' }), shots = h('div');
    const stepS = slider('Show the state after step', 0, cols, 1, cols, v => { upto = v; render(); }, v => (v === 0 ? 'start' : String(v)));
    function targets(c) { const t = {}; grid[c].forEach((g, k) => { if (g === 'C' && k < n - 1) t[k + 1] = k; }); return t; }
    function run(k) {
      let st = zero(n);
      for (let c = 0; c < k; c++) {
        const t = targets(c);
        grid[c].forEach((g, q) => { if (g && g !== 'C' && t[q] == null) st = apply1(st, n, q, GATES[g]); });
        Object.keys(t).forEach(q => { st = cnot(st, n, t[q], +q); });
      }
      return st;
    }
    function render() {
      table.innerHTML = '';
      table.style.setProperty('--cols', cols);
      for (let q = 0; q < n; q++) {
        table.append(h('span', { class: 'q-wire-label q-ket', title: `qubit ${q}, starts as |0\u27E9` }, `q${q}`));
        for (let c = 0; c < cols; c++) {
          const t = targets(c), g = grid[c][q], isT = t[q] != null;
          const txt = isT ? '\u2295' : g === 'C' ? '\u25CF' : g;
          const cell = h('button', { type: 'button', class: 'q-cell' + (g || isT ? ' has' : '') + (isT ? ' tgt' : '') + (g === 'C' ? ' ctl' : '') + (c >= upto ? ' later' : '') + (g === 'C' && q < n - 1 ? ' down' : ''),
            'aria-label': `qubit ${q}, step ${c + 1}: ${isT ? 'target of the control above' : g === 'C' ? 'control' : g || 'empty'}`, disabled: isT,
            onclick: () => { let i = CYCLE.indexOf(g); do { i = (i + 1) % CYCLE.length; } while (CYCLE[i] === 'C' && q >= n - 1); grid[c][q] = CYCLE[i]; if (CYCLE[i] === 'C' && q + 1 < n) grid[c][q + 1] = ''; render(); } }, h('span', { class: 'q-cell-in' }, txt));
          table.append(cell);
        }
      }
      table.append(h('span', { class: 'q-wire-label muted small' }, 'step'), ...Array.from({ length: cols }, (_, c) => h('span', { class: 'q-colnum muted small' + (c + 1 === upto ? ' on' : '') }, String(c + 1))));
      const st = run(upto);
      bars.innerHTML = ''; bars.append(ampBars(st, n));
      const ps = probs(st), nz = ps.map((p, i) => [p, i]).filter(x => x[0] > 1e-9);
      out.innerHTML = (upto === 0 ? 'Before any gate every qubit is |0\u27E9.' : `After step ${upto}: `) + (nz.length === 1 ? `the answer is certain, ${label(n, nz[0][1])}.` : `${nz.length} answers are possible: ${nz.map(([p, i]) => label(n, i) + ' ' + pct(p)).join(', ')}.`);
    }
    function runShots(k) {
      const ps = probs(run(cols)), cnt = ps.map(() => 0);
      for (let i = 0; i < k; i++) cnt[sample(ps)]++;
      shots.innerHTML = '';
      shots.append(h('p', { class: 'small-label muted' }, `Measured ${k} times at the end`), DPS.ai.bars(cnt.map((x, i) => ({ label: label(n, i), p: x / k, text: String(x) })).filter((x, i) => o.allShots || cnt[i] || ps[i] > 1e-9), { scale: 1 }));
    }
    render();
    return box(
      h('div', { class: 'chips' }, h('span', { class: 'muted small-label' }, 'Examples:'), ...Object.keys(PRESETS).map(k => chip(k, () => { load(k); stepS.set(cols); shots.innerHTML = ''; }))),
      h('p', { class: 'muted small' }, 'Tap a box to change it: empty \u2192 H \u2192 X \u2192 Z \u2192 S \u2192 \u25CF (a control: the qubit below gets \u2295, a CNOT).'),
      h('div', { class: 'table-scroll' }, table),
      h('div', { class: 'btn-row' }, btn('Clear', () => { grid = blank(); render(); shots.innerHTML = ''; }), btn(n === 2 ? 'Use 3 qubits' : 'Use 2 qubits', e => { n = n === 2 ? 3 : 2; grid = blank(); e.target.textContent = n === 2 ? 'Use 3 qubits' : 'Use 2 qubits'; render(); shots.innerHTML = ''; })),
      stepS, out, bars, legendNeg(), h('div', { class: 'btn-row' }, btn('Measure 100 times', () => runShots(100), 'btn-primary'), btn('Measure 1,000 times', () => runShots(1000))), shots);
  };

  /* Lesson "Interference": H, a phase, H. Two arrows add up or cancel. */
  W.qinterfere = o => {
    let ph = 0;
    const mk = (id, title) => ({ title, svg: svgEl('-70 -70 140 140', 'q-svg q-phasor', title) });
    const P0 = mk('0', 'How the two paths add up for the answer 0'), P1 = mk('1', 'How the two paths add up for the answer 1');
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' }), bars = h('div'), classic = h('div');
    const sl = slider('Phase on the |1\u27E9 path', 0, 360, 5, 0, v => { ph = v * Math.PI / 180; render(); }, v => v + '\u00B0');
    const id = 'qi' + (++qid);
    function phasor(svg, a, b, sum) {
      const K = 100, O = -7, A = [a[0] * K, -a[1] * K + O], B = [A[0] + b[0] * K, A[1] - b[1] * K];
      svg.innerHTML = `<defs><marker id="${id}${svg === P0.svg ? 'a' : 'b'}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="q-head"/></marker></defs>` +
        `<circle class="q-ring faint" cx="0" cy="0" r="${K}"/><line class="q-axis" x1="-66" y1="0" x2="66" y2="0"/><line class="q-axis" x1="0" y1="-66" x2="0" y2="66"/>` +
         `<line class="q-path p1" x1="0" y1="${O}" x2="${A[0].toFixed(1)}" y2="${A[1].toFixed(1)}"/><line class="q-path p2" x1="${A[0].toFixed(1)}" y1="${A[1].toFixed(1)}" x2="${B[0].toFixed(1)}" y2="${B[1].toFixed(1)}"/>` +
        (Math.hypot(...sum) > 0.02 ? `<line class="q-sum" x1="0" y1="0" x2="${(sum[0] * K).toFixed(1)}" y2="${(-sum[1] * K).toFixed(1)}" marker-end="url(#${id}${svg === P0.svg ? 'a' : 'b'})"/>` : `<circle class="q-cancel" cx="0" cy="0" r="6"/>`);
    }
    function render() {
      const e = C.exp(ph), half = 0.5;
      const a0 = [half, 0], b0 = [half * e[0], half * e[1]], a1 = [half, 0], b1 = [-half * e[0], -half * e[1]];
      const s0 = C.add(a0, b0), s1 = C.add(a1, b1);
      phasor(P0.svg, a0, b0, s0); phasor(P1.svg, a1, b1, s1);
      bars.innerHTML = ''; bars.append(DPS.ai.bars([{ label: 'chance of 0', p: C.abs2(s0) }, { label: 'chance of 1', p: C.abs2(s1) }], { scale: 1, cls: 'wide-labels' }));
      const d = Math.round(ph * 180 / Math.PI);
      out.innerHTML = d % 360 === 0 ? 'Phase 0\u00B0: for answer 0 the two path arrows point the same way and <b>add up</b>; for answer 1 they point in opposite directions and <b>cancel</b>. The result is 0, every time.'
        : d === 180 ? 'Phase 180\u00B0: now it is the other way round. The paths cancel for 0 and add up for 1, so the answer is always 1.'
        : d === 90 || d === 270 ? 'A quarter turn: the paths are at right angles for both answers. Neither adds nor cancels fully, so you get 50/50.'
        : 'Turn the phase and watch the two small arrows of each answer. When they line up the answer becomes likely; when they oppose, it disappears.';
    }
    classic.append(h('p', { class: 'small' }, h('b', null, 'Two classical coin flips'), ' (flip, then flip again) give 50/50 whatever you do in between. Chances only ever add up. Amplitudes can also cancel, and that is the difference.'));
    render();
    return box(h('div', { class: 'q-mini', html: DPS.q.miniCircuit(['q0 |0\u27E9'], [[{ q: 0, g: 'H' }], [{ q: 0, g: '\u03C6', cls: 'ph' }], [{ q: 0, g: 'H' }], [{ q: 0, g: 'M' }]], 'H, a phase, H, measure') }), sl,
      h('div', { class: 'q-phasors' }, h('figure', null, P0.svg, h('figcaption', { class: 'small' }, 'Answer 0: path |0\u27E9 + path |1\u27E9')), h('figure', null, P1.svg, h('figcaption', { class: 'small' }, 'Answer 1: path |0\u27E9 + path |1\u27E9'))),
      h('p', { class: 'muted small q-legend' }, h('span', { class: 'q-sw p1' }), ' path through |0\u27E9 \u00A0 ', h('span', { class: 'q-sw p2' }), ' path through |1\u27E9 \u00A0 ', h('span', { class: 'q-sw sum' }), ' the sum: its length squared is the chance'),
      bars, out, classic);
  };

  /* ---------- noise ---------- */
  W.qnoise = () => {
    let p = 0.005, g = 100;
    const out = h('div', { 'aria-live': 'polite' }), shots = h('div');
    const ERR = [0.0001, 0.0005, 0.001, 0.002, 0.005, 0.01, 0.02, 0.05];
    const ps = slider('Error per gate', 0, ERR.length - 1, 1, 4, v => { p = ERR[v]; render(); }, v => (ERR[v] * 100).toString().replace(/^0\./, '0.') + '%');
    const gs = slider('Gates in the program', 1, 2000, 1, 100, v => { g = v; render(); }, v => v.toLocaleString('en-US'));
    function render() {
      const ok = Math.pow(1 - p, g);
      out.innerHTML = '';
      out.append(DPS.ai.bars([{ label: 'runs with no error', p: ok, hl: ok > 0.9 }], { scale: 1, cls: 'wide-labels' }),
        h('p', { class: 'emb-out', html: `With ${(p * 100).toString()}% error per gate and ${g.toLocaleString('en-US')} gates, about <b>${pct(ok)}</b> of the runs finish without a single error.` + (ok < 0.5 ? ' Most runs are now noise. Real algorithms such as factoring need millions to billions of gates: without error correction they are hopeless.' : ok < 0.9 ? ' Already a real problem: repeat the program many times and look for the answer in the crowd.' : ' Fine for small programs. Try 1,000 gates.') }));
    }
    const bellNoisy = () => {
      const ok = Math.pow(1 - p, g), cnt = { '00': 0, '01': 0, '10': 0, '11': 0 };
      for (let i = 0; i < 200; i++) { const good = Math.random() < ok; const r = good ? (Math.random() < 0.5 ? '00' : '11') : ['00', '01', '10', '11'][Math.floor(Math.random() * 4)]; cnt[r]++; }
      shots.innerHTML = ''; shots.append(h('p', { class: 'small-label muted' }, '200 Bell pairs on this noisy machine (a perfect one gives only 00 and 11)'), DPS.ai.bars(Object.keys(cnt).map(k => ({ label: '|' + k + '\u27E9', p: cnt[k] / 200, text: String(cnt[k]), hl: k === '00' || k === '11' })), { scale: 1 }), h('p', { class: 'muted small' }, 'Green: the answers a perfect machine gives. Anything in 01 or 10 is an error.'));
    };
    render();
    return box(ps, gs, out, h('div', { class: 'btn-row' }, btn('Run 200 Bell pairs with this noise', bellNoisy, 'btn-primary')), shots,
      h('p', { class: 'muted small' }, 'A rough model: every gate fails independently with the same chance, and one failure spoils the run. Real machines (2025) reach about 0.1% to 1% error on two-qubit gates.'));
  };

  /* ---------- speedups ---------- */
  W.qsearch = () => {
    let k = 6;
    const out = h('div');
    const ks = slider('Items to search (10 to the power)', 1, 15, 1, 6, v => { k = v; render(); }, v => '10^' + v);
    const big = x => (x >= 1e12 ? (x / 1e12).toFixed(1) + ' trillion' : x >= 1e9 ? (x / 1e9).toFixed(1) + ' billion' : x >= 1e6 ? (x / 1e6).toFixed(1) + ' million' : x >= 1e3 ? (x / 1e3).toFixed(1) + ' thousand' : String(Math.round(x))).replace('.0 ', ' ');
    function render() {
      const N = Math.pow(10, k), cl = N / 2, gr = Math.ceil(Math.PI / 4 * Math.sqrt(N));
      out.innerHTML = '';
      out.append(DPS.ai.bars([{ label: 'classical checks', p: Math.log10(cl + 1), text: big(cl) }, { label: 'Grover checks', p: Math.log10(gr + 1), text: big(gr), hl: true }], { scale: 15, cls: 'wide-labels q-big' }),
        h('p', { class: 'emb-out', html: `Looking for one marked item among <b>${big(N)}</b> with no order to help you: a classical program checks about half of them, <b>${big(cl)}</b>. Grover\u2019s algorithm needs about <b>${big(gr)}</b> quantum checks, the square root. The bars use a log scale, one step per factor of ten.` }),
        h('p', { class: 'muted small' }, 'Honest fine print: each quantum check is a whole circuit, today thousands of times slower than a CPU instruction, and the data must first be turned into a quantum oracle. A square-root speedup pays off only for very large searches on future error-corrected machines.'));
    }
    render();
    return box(ks, out);
  };
  const TASKS = [
    ['Simulating the molecules of a new battery or drug', 'yes', 'Nature itself is quantum. This is the use Feynman had in mind in 1981 and the most promising one: a quantum computer can follow what a classical one can only approximate.'],
    ['Breaking today\u2019s RSA encryption by factoring huge numbers', 'yes', 'Shor\u2019s algorithm (1994) does it exponentially faster, but needs thousands of error-corrected qubits that don\u2019t exist yet. That is why new \u201Cpost-quantum\u201D encryption is being rolled out now.'],
    ['Sorting a list of a million customers', 'no', 'Sorting has no useful quantum speedup, and the data would first have to be loaded into qubits. Your CPU wins.'],
    ['Running a web server or a database', 'no', 'Lots of input and output, little hard math. Quantum computers are accelerators for special calculations, not general computers.'],
    ['Searching an unsorted space of possibilities for one that fits', 'maybe', 'Grover gives a square-root speedup: real, but modest, and eaten up by today\u2019s slow and noisy hardware. Useful one day for very large problems.'],
    ['Hard optimization: routes, schedules, portfolios', 'maybe', 'An active research area (QAOA, quantum annealing). No proven big advantage yet over the best classical methods; hybrid patterns in Level 3 are how people try.'],
    ['Training a chatbot (large language model)', 'no', 'Training needs huge amounts of data moved in and out. Getting data into qubits is slow (Level 2), so GPUs remain the tool.']
  ];
  W.qwhere = () => {
    const list = h('div', { class: 'q-where' });
    const L = { yes: 'Big speedup known', maybe: 'Maybe, still researched', no: 'No real help' };
    TASKS.forEach(([t, ans, why]) => {
      const res = h('p', { class: 'small q-where-res', 'aria-live': 'polite' });
      const pick = c => () => { res.innerHTML = (c === ans ? '\u2705 ' : '\u274C Not quite: <b>' + L[ans] + '</b>. ') + why; row.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.c === c)); };
      const row = h('div', { class: 'q-where-item' }, h('b', null, t), h('div', { class: 'chips' }, ...['yes', 'maybe', 'no'].map(c => { const b = chip(L[c], pick(c)); b.dataset.c = c; return b; })), res);
      list.append(row);
    });
    return box(list);
  };

  /* Checkpoint: the whole journey of one program. */
  DPS.q.figs.journey = {
    w: 620, h: 170, title: 'One quantum program, start to end',
    svg: (() => {
      const S = [['prep', 'Prepare', 'all qubits |0\u27E9'], ['sup', 'Superpose', 'H gates'], ['ent', 'Entangle', 'CNOT gates'], ['int', 'Interfere', 'phases + H'], ['meas', 'Measure', 'one answer'], ['rep', 'Repeat', 'many shots']];
      return S.map(([k, a, b], i) => `<rect data-k="${k}" class="fs ${['c-amber', 'c-amber', 'c-green', 'c-blue', 'c-amber', 'c-violet'][i]}" x="${8 + i * 102}" y="40" width="92" height="80" rx="10"/>` + DPS.fig.T(54 + i * 102, 74, a, { cls: 'fbold' }) + DPS.fig.T(54 + i * 102, 94, b, { cls: 'fsm' }) + (i < 5 ? DPS.fig.arrow(100 + i * 102, 80, 110 + i * 102, 80) : '')).join('');
    })(),
    parts: {
      prep: ['Prepare (Circle 0)', 'Every qubit starts as |0\u27E9: the arrow points up, the chance of 0 is 100%.'],
      sup: ['Superpose (Circle 0)', 'H turns |0\u27E9 into an even split. With n qubits and an H on each, all 2\u207F answers become equally likely.'],
      ent: ['Entangle (Circle 1)', 'CNOT links qubits so that their answers depend on each other. The state can no longer be described qubit by qubit.'],
      int: ['Interfere (Circle 2)', 'Phases and more gates make the paths to wrong answers cancel and the paths to the right answer add up. This is where an algorithm does its work.'],
      meas: ['Measure (Circle 0)', 'Each qubit gives 0 or 1, with the chances given by the squared amplitudes. The rest of the state is gone.'],
      rep: ['Repeat (Circles 0 and 3)', 'One run gives one sample. Running many shots shows the distribution and averages out some of the noise.']
    },
    caption: 'Every algorithm in the next levels follows this shape. Tap a step to see which circle taught it.'
  };
})();
