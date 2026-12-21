(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-mitigation', section: 'quantum', kind: 'lesson', category: 'Engineering pattern', level: 4, circle: 1, minutes: 18,
    name: 'Error mitigation',
    tagline: 'You can’t correct errors on today’s machines, but you can measure how they distort the statistics and undo much of it in classical post-processing.',
    lesson: {
      why: `<p>Full error correction (the previous lesson) needs machines that don’t exist yet. Today’s devices make errors in every gate and every readout. The error-handling patterns of the Atlas offer three answers: <b>Error correction</b> (the future), and two you can use now. <b>Readout error mitigation</b> fixes the measurement step, <b>Gate error mitigation</b> the gates. Both work on the statistics, not on the qubits. They cost extra circuits and shots, and they are the reason many published NISQ results are usable at all.</p>`,
      before: ['q-noise', 'q-measurement', 'q-resources'],
      pattern: {
        name: 'Readout Error Mitigation', aka: 'Measurement error mitigation, REM',
        intent: 'Reduce the effect of measurement errors on the results by learning how the device misreads basis states and correcting the measured counts in classical post-processing.',
        figure: M(['q0', 'q1'], [[{ q: 0, g: 'X' }], [{ q: 0, g: 'M' }, { q: 1, g: 'M' }]], 'A calibration circuit: prepare a known basis state, here 10, and measure it', { regions: [{ from: 0, to: 1, label: 'Calibrate: prepare |10\u27E9, count', cls: 'c-green' }] }),
        figureCaption: 'Calibration circuits prepare known basis states and only measure. How often the device reports the wrong answer fills a confusion matrix; its inverse corrects the counts of every later circuit.',
        layer: ['results'],
        problem: 'Reading out a qubit is often the noisiest step on today’s hardware: a 1 is reported as 0 (and vice versa) a few percent of the time, which biases every probability and expectation value.',
        solution: 'Run calibration circuits that prepare each basis state (or, cheaper, each qubit in 0 and in 1) and measure them. Build the confusion matrix A, where A[i][j] is the chance of reading i when j was prepared. Correct measured distributions with A\u207B\u00B9 (or a constrained least-squares fit) and repair small negative values.',
        when: 'Almost always on NISQ hardware, especially for shallow circuits where readout dominates the error, and for expectation values such as energies in VQE.',
        consequences: 'Cheap and effective. But the full matrix grows as 2\u207F \u00D7 2\u207F, so large registers need tensored or sparse approximations; calibration drifts and must be repeated; the inverse amplifies shot noise.',
        known: 'Qiskit (M3, tensored mitigation), Mitiq, Amazon Braket and IBM runtime options, configurable REM in quantum workflows (Beisel et al. 2022).',
        related: ['q-noise', 'q-vqe', 'q-orchestration'],
        source: DPS.q.engSource.errors
      },
      concepts: [
        {
          title: 'Readout errors, and how to undo them',
          picture: `<p>A bathroom scale that always shows two kilos too much. You can’t fix the scale, but once you weigh a known two-kilo bag on it, you know what to subtract from every later reading. Calibration circuits are the known bag.</p>`,
          guide: { see: 'A Bell state should give 00 and 11, half the time each. Readout errors leak counts into 01 and 10. Calibration measures how often each qubit is misread, and the correction moves the counts back.', play: ['Raise <b>1 read as 0</b> to 15%: counts move from 11 to 01, 10 and 00.', 'Switch to <b>raw only</b>, then back: the mitigated bars almost match the ideal ones.', 'Try 1,000 and 10,000 shots and run again a few times: with few shots the correction is noisy too.'], keep: 'Readout mitigation corrects the statistics, not single shots. It needs only extra calibration circuits and some linear algebra.' },
          see: { widget: 'qreadout' },
          name: `<p>The <dfn>confusion matrix</dfn> (or assignment matrix) maps true basis states to reported ones. Measuring each qubit separately in 0 and 1 and multiplying the small matrices is called <dfn>tensored</dfn> mitigation; it costs 2 calibration circuits instead of 2\u207F, but misses errors that depend on neighboring qubits.</p>`
        },
        {
          title: 'Gate errors: make it worse on purpose, then extrapolate',
          picture: `<p>You want to know how fast you would run on a windless day, but it is always windy. So you run in wind, then wearing a parachute that doubles the drag, then two parachutes, and draw a line back to zero drag. <b>Zero-noise extrapolation</b> does the same with noise.</p>`,
          guide: { see: 'A circuit whose ideal answer is 1 is run at three noise levels: as it is, and with every CNOT replaced by three CNOTs (they cancel ideally, but add noise), and by five. The lines extrapolate back to zero noise.', play: ['Start at 2% error and 10 gates: the measured value is about 0.8, the extrapolation close to 1.', 'Press <b>New shots</b> a few times: the extrapolated value scatters more than the measured one.', 'Turn on <b>readout errors too</b>: extrapolation can’t remove noise it didn’t scale.', 'Push the error to 6% and the gates to 20: the signal disappears and nothing can rescue it.'], keep: 'Zero-noise extrapolation trades extra runs and extra variance for less bias. It helps shallow circuits a lot and deep circuits not at all.' },
          see: { widget: 'qzne' },
          name: `<p><dfn>Gate folding</dfn> replaces a gate G by G G\u2020 G: the same operation, three times the noise. <dfn>Zero-noise extrapolation</dfn> (ZNE) fits the results at several noise scales and evaluates the fit at zero. Other gate error mitigation techniques are probabilistic error cancellation and dynamical decoupling; all of them need more shots, never more qubits.</p>`
        },
        {
          title: 'Mitigation, suppression or correction?',
          picture: `<p>Three ways to deal with typos: write more carefully (suppression), proofread the printed page afterwards (mitigation), or use a system that fixes every typo as it happens (correction).</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Approach</th><th>When it acts</th><th>Costs</th><th>Status</th></tr></thead><tbody>
<tr><td>Error suppression (better pulses, dynamical decoupling)</td><td>While the circuit runs</td><td>Engineering, little overhead</td><td>Used everywhere</td></tr>
<tr><td><b>Readout error mitigation</b></td><td>After measurement, on the counts</td><td>Calibration circuits</td><td>Standard practice</td></tr>
<tr><td><b>Gate error mitigation</b> (ZNE, PEC)</td><td>After running variants, on the statistics</td><td>3\u00D7 to 100\u00D7 more shots</td><td>Common for expectation values</td></tr>
<tr><td><b>Error correction</b></td><td>Continuously, on encoded qubits</td><td>Hundreds of physical qubits per logical qubit</td><td>First logical qubits demonstrated</td></tr>
</tbody></table></div>` },
          name: `<p>The three bold rows are the three error-handling patterns of the Quantum Computing Patterns Atlas. In practice they are combined: suppress what you can, mitigate the rest, and plan for correction.</p>`
        }
      ],
      hood: [{ title: 'Why the inverse amplifies noise', html: `<p>If each qubit is misread with probabilities <em>e</em>\u2080 and <em>e</em>\u2081, the single-qubit matrix is A = [[1 \u2212 e\u2080, e\u2081], [e\u2080, 1 \u2212 e\u2081]] and its determinant is 1 \u2212 e\u2080 \u2212 e\u2081. The inverse scales by 1/(1 \u2212 e\u2080 \u2212 e\u2081) per qubit, so for <em>n</em> qubits the statistical error of the corrected counts grows by roughly that factor to the power <em>n</em>. The same trade-off, less bias for more variance, holds for every mitigation technique.</p>` }],
      dev: [
        'Make mitigation a separate, configurable step of the pipeline, after execution and before post-processing, so you can switch it off to compare.',
        'Store the calibration data with the results and its timestamp; it drifts within hours.',
        'Mitigate expectation values (energies, costs) rather than single bit strings.'
      ],
      codes: [
        { title: 'Q#: gate folding, run with a noisy simulator', fig: M(['a |0\u27E9', 'b |0\u27E9'], [[{ q: 0, g: 'H' }], [{ c: 0, t: 1 }], [{ c: 0, t: 1, cls: 'un' }], [{ c: 0, t: 1, cls: 'un' }], [{ q: 0, g: 'M' }, { q: 1, g: 'M' }]], 'A Bell circuit with the CNOT folded to scale 3', { regions: [{ from: 2, to: 3, label: 'folded: CNOT CNOT', cls: 'c-amber' }] }), note: 'CNOT is its own inverse, so CNOT\u00B3 = CNOT: the same circuit with three times the gate noise.', code: `// Bell state, then check whether both qubits agree. Ideal: always true.
operation BellParity(scale : Int) : Bool {
    use (a, b) = (Qubit(), Qubit());
    H(a);
    for _ in 1..scale { CNOT(a, b); }        // scale = 1, 3, 5
    let same = M(a) == M(b);
    ResetAll([a, b]);
    return same;
}

// From Python, with 2% depolarizing noise on every gate:
//   qsharp.run("BellParity(3)", shots=4000, noise=qsharp.DepolarizingNoise(0.02))
// <ZZ> at scales 1, 3, 5:  0.912, 0.826, 0.773
// extrapolated to 0:       0.941 (linear), 0.945 (exponential)
// The rest of the gap to 1 is noise on H and on the measurements,
// which folding the CNOT does not scale.` },
        { title: 'C#: readout correction and zero-noise extrapolation', note: 'Both are a few lines of classical post-processing on the counts.', code: `// Readout error mitigation for one qubit: calibration gave these flip rates.
double e0 = 0.04, e1 = 0.10;                  // P(read 1 | 0), P(read 0 | 1)
double[] measured = [0.53, 0.47];             // P(0), P(1) as reported
double det = 1 - e0 - e1;
double p0 = ((1 - e1) * measured[0] - e1 * measured[1]) / det;
double p1 = 1 - p0;
Console.WriteLine($"mitigated: P(0) = {p0:F3}, P(1) = {p1:F3}");

// Zero-noise extrapolation: a linear fit through the scaled results, read at scale 0.
double[] scale = [1, 3, 5], value = [0.912, 0.826, 0.773];
double mx = scale.Average(), my = value.Average();
double slope = scale.Zip(value, (x, y) => (x - mx) * (y - my)).Sum() / scale.Sum(x => (x - mx) * (x - mx));
Console.WriteLine($"zero-noise estimate: {my - slope * mx:F3}");` }
      ],
      myths: [
        ['“Error mitigation is error correction for today.”', 'Mitigation fixes averages after the fact; it never makes a single run correct, and its cost grows quickly with circuit size.'],
        ['“Once mitigated, a result is exact.”', 'It is less biased but noisier, and only as good as the calibration and the noise model behind it.']
      ],
      keep: [
        'Readout error mitigation: calibrate a confusion matrix, then correct the counts with its inverse.',
        'Gate error mitigation: run at amplified noise (gate folding) and extrapolate to zero.',
        'Both cost circuits and shots, not qubits, and trade bias for variance.',
        'Error correction is the long-term answer; mitigation is what works today.'
      ],
      next: 'q-hardware-selection'
    },
    quiz: [
      { q: 'What does a readout calibration circuit do?', options: ['Prepares a known state and measures', 'Runs the algorithm twice', 'Adds extra CNOT gates', 'Encodes a logical qubit'], answer: 0, explain: 'Known input, observed output.' },
      { q: 'How are measured counts corrected in readout mitigation?', options: ['With the inverse confusion matrix', 'By running more CNOTs', 'By discarding all odd results', 'By lowering the shot count'], answer: 0, explain: 'Linear algebra on the counts.' },
      { q: 'What does gate folding replace a gate G with?', options: ['G G\u2020 G', 'G\u2020 alone', 'An identity gate', 'A measurement'], answer: 0, explain: 'Same effect, triple noise.' },
      { q: 'Which noise can zero-noise extrapolation not remove?', options: ['Noise it did not scale', 'Gate noise in CNOTs', 'Noise in folded gates', 'Two-qubit gate errors'], answer: 0, explain: 'Readout errors stay unless mitigated separately.' },
      { q: 'What is the usual price of error mitigation?', options: ['More circuits and more shots', 'More physical qubits', 'A colder refrigerator', 'Fewer measurements'], answer: 0, explain: 'Less bias, more variance.' },
      { q: 'Why repeat the readout calibration regularly?', options: ['Device errors drift over time', 'The matrix is lost after use', 'It improves the qubits', 'Q# requires it'], answer: 0, explain: 'Calibration ages in hours.' }
    ]
  });
})();
