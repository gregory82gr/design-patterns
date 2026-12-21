/* Quantum Patterns, Level 2: data encoding. Rings of the level and the widgets of the
   Level 2 lessons (basis, QuAM, angle, amplitude and QRAM encoding, the loading problem). */
(function () {
  const h = (...a) => DPS.h(...a);
  const W = DPS.ai.widgets;
  const Q = DPS.q;
  const pct = p => (p >= 0.9995 ? '100%' : p < 0.0005 ? '0%' : p < 0.01 ? '<1%' : Math.round(p * 100) + '%');
  const btn = (label, fn, cls) => h('button', { type: 'button', class: 'btn btn-sm' + (cls ? ' ' + cls : ''), onclick: fn }, label);
  const chip = (label, fn, on) => h('button', { type: 'button', class: 'chip' + (on ? ' on' : ''), onclick: fn }, label);
  const box = (...kids) => h('div', { class: 'ai-widget q-widget' }, ...kids);
  const slider = (label, min, max, step, value, fn, fmt) => {
    const out = h('output', null, (fmt || String)(value));
    const inp = h('input', { type: 'range', min, max, step, value, 'aria-label': label, oninput: e => { out.textContent = (fmt || String)(+e.target.value); fn(+e.target.value); } });
    return h('label', { class: 'ai-slider' }, h('span', null, label), inp, out);
  };
  const bin = (x, n) => x.toString(2).padStart(n, '0');
  const ket = (x, n) => '|' + bin(x, n) + '\u27E9';
  const big = x => {
    if (x < 1e4) return Math.round(x).toLocaleString('en-US');
    const u = [[1e12, ' trillion'], [1e9, ' billion'], [1e6, ' million'], [1e3, ' thousand']].find(([v]) => x >= v);
    return (x / u[0] < 10 ? (x / u[0]).toFixed(1) : Math.round(x / u[0]).toLocaleString('en-US')) + u[1];
  };
  const time = s => (s < 1e-3 ? (s * 1e6).toFixed(0) + ' \u00B5s' : s < 1 ? (s * 1e3).toFixed(0) + ' ms' : s < 120 ? s.toFixed(1) + ' s' : s < 7200 ? (s / 60).toFixed(0) + ' min' : s < 172800 ? (s / 3600).toFixed(0) + ' hours' : s < 63072000 ? (s / 86400).toFixed(0) + ' days' : big(s / 31557600) + ' years');

  /* ---------- rings of Level 2 ---------- */
  const L2 = [
    { name: 'Numbers as bit strings', cls: 'c-amber', short: 'basis encoding, QuAM encoding' },
    { name: 'Numbers as angles', cls: 'c-green', short: 'angle and dense angle encoding' },
    { name: 'Numbers as amplitudes', cls: 'c-blue', short: 'amplitude encoding' },
    { name: 'Getting data in', cls: 'c-violet', short: 'QRAM, the loading problem, checkpoint' }
  ];
  Q.L2 = L2;
  const base = DPS.ai.hereTracks.quantum;
  DPS.ai.hereTracks.quantum = p => {
    if (p.level !== 2) return base(p);
    const c = p.circle;
    const sub = c === 0 ? 'Builds on Levels 0 and 1. The center of Level 2: the simplest way to put a number into qubits.' : `Builds on Levels 0 and 1 and ${L2.slice(0, c).map(x => x.name.toLowerCase()).join(', ')}.`;
    return DPS.ai.hereRings(L2, c, `Quantum Level 2 \u00B7 Ring ${c + 1} of 4 \u00B7 ${L2[c].name}`, sub);
  };
  Q.encSource = 'Source: M. Weigold, J. Barzen, F. Leymann and M. Salm, Data Encoding Patterns for Quantum Computing (PLoP 2020) and Expanding Data Encoding Patterns for Quantum Algorithms (ICSA-C 2021); Quantum Computing Patterns Atlas.';

  /* ---------- Basis encoding ---------- */
  W.qbasisenc = () => {
    let x = 13, n = 4, recs = 1000, bits = 16;
    const out = h('div'), circ = h('div', { class: 'q-mini' }), calc = h('p', { class: 'emb-out' });
    const sl = slider('Number to encode', 0, 15, 1, 13, v => { x = v; render(); });
    function render() {
      const b = bin(x, n), col = [...b].map((d, q) => (d === '1' ? { q, g: 'X' } : null)).filter(Boolean);
      circ.innerHTML = Q.miniCircuit(Array.from({ length: n }, (_, q) => `q${q} |0\u27E9`), [col, Array.from({ length: n }, (_, q) => ({ q, g: 'M' }))], `X gates that write ${x} in binary`);
      out.innerHTML = `<div class="q-bitrow">${[...b].map((d, q) => `<span class="q-bit${d === '1' ? ' on' : ''}"><small>q${q} \u00B7 ${1 << (n - 1 - q)}</small>${d}</span>`).join('')}</div>` +
        `<p class="emb-out">${x} = ${[...b].map((d, q) => (d === '1' ? 1 << (n - 1 - q) : 0)).filter(Boolean).join(' + ') || '0'}. One X per 1-digit, all in the same time step, and the register reads <b>${ket(x, n)}</b> with 100%. Nothing quantum yet: it is exactly how a classical register holds ${x}.</p>`;
    }
    function renderCalc() {
      calc.innerHTML = `A table of <b>${recs.toLocaleString('en-US')}</b> numbers with <b>${bits}</b> bits each: held one at a time, ${bits} qubits; all at once, side by side, <b>${(recs * bits).toLocaleString('en-US')}</b> qubits. Today\u2019s largest machines have about a thousand physical qubits, so basis encoding of whole data sets runs out of qubits fast.`;
    }
    render(); renderCalc();
    return box(sl, circ, out, h('hr'),
      slider('Numbers in the data set', 1, 1000, 1, 1000, v => { recs = v; renderCalc(); }),
      slider('Bits per number', 1, 32, 1, 16, v => { bits = v; renderCalc(); }), calc);
  };

  /* ---------- QuAM encoding: a data set as one superposition ---------- */
  W.qquam = () => {
    let set = [1, 5, 6], last = null;
    const out = h('div'), pick = h('div', { class: 'chips' });
    function state() { const a = set.length ? 1 / Math.sqrt(set.length) : 0; return Array.from({ length: 8 }, (_, i) => [set.includes(i) ? a : 0, 0]); }
    function render() {
      pick.innerHTML = '';
      pick.append(h('span', { class: 'muted small-label' }, 'Records in the data set (tap to add or remove):'), ...Array.from({ length: 8 }, (_, k) => chip(`${k} = ${bin(k, 3)}`, () => { set = set.includes(k) ? set.filter(v => v !== k) : [...set, k].sort((a, b) => a - b); last = null; render(); }, set.includes(k))));
      out.innerHTML = '';
      if (!set.length) { out.append(h('p', { class: 'emb-out' }, 'Pick at least one record.')); return; }
      out.append(Q.ampBars(state(), 3, { hideZero: true }),
        h('p', { class: 'emb-out', html: `Three qubits hold all <b>${set.length}</b> record${set.length > 1 ? 's' : ''} at once, each with amplitude 1/\u221A${set.length}. ` + (last == null ? 'An algorithm such as Grover can now search all of them with one oracle per step.' : `A measurement returned <b>${ket(last, 3)}</b> = ${last}: one random record, and the superposition is gone.`) }));
    }
    render();
    return box(pick, out, h('div', { class: 'btn-row' }, btn('Measure once', () => { if (set.length) { last = set[Math.floor(Math.random() * set.length)]; render(); } })));
  };

  /* ---------- Angle encoding (and the dense variant) ---------- */
  W.qangle = () => {
    let xs = [0.2, 0.5, 0.9, 0.25], dense = false;
    const out = h('div'), circ = h('div', { class: 'q-mini' });
    const sls = xs.map((v, i) => slider(`Feature x${i + 1}`, 0, 1, 0.05, v, w => { xs[i] = w; render(); }, w => w.toFixed(2)));
    function render() {
      const deg = v => Math.round(v * 180) + '\u00B0';
      if (!dense) {
        circ.innerHTML = Q.miniCircuit(xs.map((_, q) => `q${q} |0\u27E9`), [xs.map((v, q) => ({ q, g: `Ry ${deg(v)}` }))], 'One Ry rotation per feature');
        out.innerHTML = '';
        out.append(h('p', { class: 'small-label muted' }, 'Chance that each qubit reads 1'),
          DPS.ai.bars(xs.map((v, q) => ({ label: `q${q} (x${q + 1} = ${v.toFixed(2)})`, p: Math.sin(Math.PI * v / 2) ** 2 })), { scale: 1, cls: 'wide-labels' }),
          h('p', { class: 'emb-out', html: `<b>4 features, 4 qubits, 1 time step.</b> Each value x becomes the angle \u03C0\u00B7x, so 0 points up (|0\u27E9) and 1 points down (|1\u27E9). Cheap to prepare, but the 16 amplitudes of the register only carry 4 numbers: the qubits are independent (a product state).` }));
      } else {
        circ.innerHTML = Q.miniCircuit(['q0 |0\u27E9', 'q1 |0\u27E9'], [[{ q: 0, g: `Ry ${deg(xs[0])}` }, { q: 1, g: `Ry ${deg(xs[2])}` }], [{ q: 0, g: `R1 ${Math.round(xs[1] * 360)}\u00B0` }, { q: 1, g: `R1 ${Math.round(xs[3] * 360)}\u00B0` }]], 'Two features per qubit: one sets the chances, one turns the phase');
        out.innerHTML = '';
        out.append(h('div', { class: 'table-scroll', html: `<table class="notation"><thead><tr><th>Qubit</th><th>Chance of 1 (from)</th><th>Phase of |1\u27E9 (from)</th></tr></thead><tbody>${[0, 1].map(q => `<tr><td>q${q}</td><td>${pct(Math.sin(Math.PI * xs[2 * q] / 2) ** 2)} (x${2 * q + 1})</td><td>${Math.round(xs[2 * q + 1] * 360)}\u00B0 (x${2 * q + 2})</td></tr>`).join('')}</tbody></table>` }),
          h('p', { class: 'emb-out', html: `<b>4 features, 2 qubits.</b> Dense angle encoding uses both angles of the Bloch sphere: the height (chances) and the turn around the equator (phase). Half the qubits, one more gate per qubit. The phase is invisible to a plain measurement, so the algorithm that follows must use it.` }));
      }
    }
    const tog = h('label', { class: 'q-tog' }, h('input', { type: 'checkbox', onchange: e => { dense = e.target.checked; render(); } }), ' Dense angle encoding: two features per qubit');
    render();
    return box(...sls, tog, circ, out);
  };

  /* ---------- Amplitude encoding ---------- */
  const SETS = { 'Four sales numbers': [3, 1, 2, 1], 'A tiny image (8 pixels)': [0, 1, 3, 4, 4, 3, 1, 0], 'Temperatures, negative too': [-2, 1, 4, 3], 'One big value': [10, 1, 1, 1, 1, 1, 1, 1] };
  W.qampenc = () => {
    let name = 'Four sales numbers', data = SETS[name].slice();
    const out = h('div'), pick = h('div', { class: 'chips' }), inp = h('input', { type: 'text', class: 'q-datain', 'aria-label': 'Your own numbers, separated by commas', value: data.join(', ') });
    inp.addEventListener('change', () => { const v = inp.value.split(/[,;\s]+/).map(Number).filter(x => Number.isFinite(x)).slice(0, 16); if (v.length) { data = v; name = ''; render(); } });
    function render() {
      pick.innerHTML = '';
      pick.append(h('span', { class: 'muted small-label' }, 'Data:'), ...Object.keys(SETS).map(k => chip(k, () => { name = k; data = SETS[k].slice(); inp.value = data.join(', '); render(); }, k === name)));
      const n = Math.max(1, Math.ceil(Math.log2(data.length))), N = 1 << n;
      const padded = data.concat(Array(N - data.length).fill(0));
      const norm = Math.sqrt(padded.reduce((s, v) => s + v * v, 0));
      out.innerHTML = '';
      if (!norm) { out.append(h('p', { class: 'emb-out' }, 'All values are zero: there is nothing to encode.')); return; }
      const st = padded.map(v => [v / norm, 0]);
      out.append(h('p', { class: 'small-label muted' }, `Step 1: pad to ${N} values and divide by the length \u221A(${padded.map(v => v * v).join(' + ')}) = ${norm.toFixed(3)}`),
        Q.ampBars(st, n),
        h('p', { class: 'emb-out', html: `<b>${data.length} value${data.length > 1 ? 's' : ''} in ${n} qubit${n > 1 ? 's' : ''}.</b> Each value is the amplitude of one basis state; its chance is the value squared over the total. Building the state takes a tree of ${N - 1} rotations (and many more gates once they are controlled). ` +
          `Reading the values back needs many shots: to estimate each of the ${N} chances to about \u00B11%, roughly <b>${big(N * 2500)}</b> runs. The sign of a negative value is invisible to measurement.` }));
    }
    render();
    return box(pick, h('label', { class: 'q-datalab' }, h('span', { class: 'small-label muted' }, 'Or type your own (up to 16 numbers, then press Enter):'), inp), out);
  };
  W.qampscale = () => {
    let k = 10;
    const out = h('div');
    const sl = slider('Number of values (2^k)', 1, 40, 1, 10, v => { k = v; render(); }, v => '2^' + v);
    function render() {
      const N = 2 ** k;
      out.innerHTML = '';
      out.append(DPS.ai.bars([
        { label: 'Basis encoding (16-bit values, all at once)', p: Math.log2(N * 16 + 1), text: big(N * 16) + ' qubits' },
        { label: 'Angle encoding (1 value per qubit)', p: Math.log2(N + 1), text: big(N) + ' qubits' },
        { label: 'Amplitude encoding', p: Math.log2(k + 1), text: k + ' qubits' }], { scale: Math.log2(2 ** 40 * 16 + 1), cls: 'wide-labels' }),
        h('p', { class: 'emb-out', html: `<b>${big(N)}</b> values. Amplitude encoding needs only <b>${k}</b> qubits, exponentially fewer than the others. The bars use a log scale; on a normal scale the last one would be invisible. The catch is on the next ring: preparing that state takes about ${big(N)} gates.` }));
    }
    render();
    return box(sl, out);
  };

  /* ---------- QRAM and the data-loading problem ---------- */
  W.qloadcost = () => {
    let k = 20;
    const out = h('div');
    const sl = slider('Data set size N = 2^k records', 4, 40, 1, 20, v => { k = v; render(); }, v => '2^' + v);
    function render() {
      const N = 2 ** k, gate = 1e-6;            // 1 microsecond per layer of gates
      const groverCalls = Math.PI / 4 * Math.sqrt(N);
      const classical = N / 2 * 1e-9;           // 1 ns per classical comparison
      const loadOnce = N * gate;                // amplitude/QuAM state preparation, depth ~ N
      const quantumNoQram = groverCalls * loadOnce;
      const quantumQram = groverCalls * k * 10 * gate;
      out.innerHTML = '';
      out.append(h('div', { class: 'table-scroll', html: `<table class="notation q-costtab"><thead><tr><th>Way to search ${big(N)} records</th><th>Time (rough)</th></tr></thead><tbody>
<tr><td>Classical scan, 1 ns per record</td><td>${time(classical)}</td></tr>
<tr><td>Grover, data reloaded by a circuit before every one of its ${big(groverCalls)} steps</td><td class="bad">${time(quantumNoQram)}</td></tr>
<tr><td>Grover with an ideal QRAM (about ${k} layers per lookup)</td><td class="good">${time(quantumQram)}</td></tr>
</tbody></table>` }),
        h('p', { class: 'emb-out', html: `Grover needs only \u221AN steps, but every step reads the data. Rebuilding the data with gates costs about N gate layers each time, so the quantum search is far <em>slower</em> than a plain scan. Only a QRAM, a memory that answers a superposition of addresses in about log N steps, keeps the speedup, and no large, reliable QRAM exists today. (Gate layers at 1 \u00B5s, a typical order of magnitude; real error-corrected gates are slower.)` }));
    }
    render();
    return box(sl, out);
  };
  W.qqram = () => {
    let addr = 5;
    const out = h('div'), pick = h('div', { class: 'chips' });
    const mem = [12, 7, 3, 9, 14, 2, 8, 5];
    function render() {
      pick.innerHTML = '';
      pick.append(h('span', { class: 'muted small-label' }, 'Address:'), ...Array.from({ length: 8 }, (_, a) => chip(bin(a, 3), () => { addr = a; render(); }, a === addr)), chip('all at once (superposition)', () => { addr = -1; render(); }, addr === -1));
      const path = addr < 0 ? null : bin(addr, 3);
      const node = (x, y, lab, on) => `<circle class="q-qnode${on ? ' on' : ''}" cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y + 4}">${lab}</text>`;
      let g = '';
      const X = [[180], [90, 270], [45, 135, 225, 315]], Y = [24, 70, 116];
      for (let lvl = 0; lvl < 3; lvl++) X[lvl].forEach((x, i) => {
        const on = path ? parseInt(path.slice(0, lvl) || '0', 2) === i : true;
        if (lvl < 2) [0, 1].forEach(b => { const cx = X[lvl + 1][2 * i + b], onE = path ? on && path[lvl] === String(b) : true; g += `<line class="q-qedge${onE ? ' on' : ''}" x1="${x}" y1="${Y[lvl]}" x2="${cx}" y2="${Y[lvl + 1]}"/>`; });
        else [0, 1].forEach(b => { const cx = x + (b ? 20 : -20), onE = path ? on && path[2] === String(b) : true; g += `<line class="q-qedge${onE ? ' on' : ''}" x1="${x}" y1="${Y[2]}" x2="${cx}" y2="158"/>`; });
      });
      for (let lvl = 0; lvl < 3; lvl++) X[lvl].forEach((x, i) => { g += node(x, Y[lvl], 'a' + lvl, path ? parseInt(path.slice(0, lvl) || '0', 2) === i : true); });
      mem.forEach((v, a) => { const x = X[2][a >> 1] + (a & 1 ? 20 : -20), on = addr < 0 || a === addr; g += `<rect class="q-qcell${on ? ' on' : ''}" x="${x - 17}" y="158" width="34" height="26" rx="5"/><text x="${x}" y="176">${v}</text><text class="q-gl" x="${x}" y="198">${bin(a, 3)}</text>`; });
      out.innerHTML = `<div class="emb-wrap"><svg class="q-svg q-qram" viewBox="0 0 360 205" role="img" aria-label="A bucket-brigade QRAM: a tree of switches routes the address to one memory cell, or to all of them in superposition">${g}</svg></div>` +
        `<p class="emb-out">${addr < 0 ? 'With the address register in superposition, every path is open at once: one query returns <b>\u03A3 |a\u27E9|data(a)\u27E9</b>, all eight records entangled with their addresses, in only 3 switching layers.' : `Address <b>${bin(addr, 3)}</b>: each address qubit sets one level of switches (a0, then a1, then a2), and the value <b>${mem[addr]}</b> is copied out. 3 levels for 8 cells; log\u2082 N levels for N cells.`} The catch: the tree has N \u2212 1 switches and N cells that must all stay quantum and error-free.</p>`;
    }
    render();
    return box(pick, out);
  };

  /* ---------- Checkpoint: choose the encoding ---------- */
  const CASES = [
    { q: 'Grover search over a table of 1,000 customer IDs (20-bit numbers), looking for the one that matches a rule.', opts: ['Basis encoding (via QuAM)', 'Angle encoding', 'Amplitude encoding'], ok: 0, why: 'The oracle must compute on the IDs as numbers, which needs them as bit strings. The superposition of all IDs (QuAM) is what Grover searches; loading it is the expensive part.' },
    { q: 'A quantum machine-learning classifier on 4 sensor readings per sample, run on today\u2019s noisy hardware.', opts: ['Basis encoding', 'Angle encoding', 'Amplitude encoding'], ok: 1, why: 'Four features, four qubits, one shallow layer of rotations: about the only encoding that survives today\u2019s noise. (Dense angle encoding would need only two qubits.)' },
    { q: 'Solving a linear system with 2\u00B3\u2070 unknowns (HHL), where only a summary of the answer is needed.', opts: ['Basis encoding', 'Angle encoding', 'Amplitude encoding'], ok: 2, why: '30 qubits hold 2\u00B3\u2070 values only in amplitudes. The speedup claim holds only if the vector can be loaded fast (a QRAM or a formula) and only a summary is read out.' }
  ];
  W.qencpick = () => {
    const ans = CASES.map(() => null);
    const out = h('div');
    function render() {
      out.innerHTML = '';
      CASES.forEach((c, i) => {
        out.append(h('div', { class: 'q-case' }, h('p', { html: `<b>${i + 1}.</b> ${c.q}` }),
          h('div', { class: 'chips' }, ...c.opts.map((o, k) => chip(o, () => { ans[i] = k; render(); }, ans[i] === k))),
          ans[i] == null ? null : h('p', { class: 'emb-out', html: (ans[i] === c.ok ? '\u2705 Right. ' : `\u274C Not the best fit: think of ${c.opts[c.ok].toLowerCase()}. `) + c.why })));
      });
      const done = ans.filter((a, i) => a === CASES[i].ok).length;
      out.append(h('p', { class: 'muted small' }, `${done} of ${CASES.length} right.`));
    }
    render();
    return box(out);
  };
})();
