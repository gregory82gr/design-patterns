(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-circuit-cutting', section: 'quantum', kind: 'lesson', category: 'Engineering pattern', level: 4, circle: 2, minutes: 17,
    name: 'Circuit cutting',
    tagline: 'A circuit too big for any machine can be cut into smaller pieces that run separately; classical post-processing glues the results back together, at a price in shots.',
    lesson: {
      why: `<p>The previous lesson ended with a circuit that fits no device well. Waiting for bigger machines is one answer. <b>Circuit cutting</b> is another: split the circuit into fragments that each fit, run them separately (even on different devices, even one after another on the same small device), and reconstruct the result classically. It is exact on average and it works today. Its cost is an exponential number of shots in the number of cuts, so it is a tool for a few well-placed cuts.</p>`,
      before: ['q-hardware-selection', 'q-entanglement', 'q-split'],
      pattern: {
        name: 'Circuit Cutting', aka: 'Circuit knitting (with its two refinements: Wire Cut and Gate Cut)',
        intent: 'Split a quantum circuit into smaller subcircuits that fit the qubit counts and error limits of the available devices, and combine their results classically into the result of the original circuit.',
        figure: DPS.q.cutFig,
        figureCaption: 'A wire cut on q1 splits a three-qubit circuit into two two-qubit fragments. Each fragment runs on its own; their results are combined with known weights.',
        layer: ['compile', 'run', 'results'],
        problem: 'A circuit needs more qubits than any available device has, or it is so deep that the result on a large noisy device is mostly noise.',
        solution: 'Choose cut locations where few wires or gates connect the parts. A <b>wire cut</b> replaces a wire by measuring the qubit in several bases and re-preparing the matching states in the next fragment. A <b>gate cut</b> replaces a two-qubit gate by a weighted sum of one-qubit operations on each side. Run every combination of fragment variants, and add the results with the weights of the decomposition.',
        when: 'When a circuit is a little too wide or too deep for the hardware and can be split with few cuts, typically along weakly connected parts.',
        consequences: 'Smaller, shallower circuits with less noise, and larger problems on today’s devices. But the number of variants and the shots needed grow exponentially with the number of cuts, and the classical reconstruction grows with them.',
        known: 'Qiskit addon for circuit cutting, CutQC, the circuit-knitting toolbox, QOTO and other research tools, demonstrations on IBM and IonQ devices.',
        related: ['q-hardware-selection', 'q-split', 'q-mitigation'],
        source: DPS.q.engSource.cutting
      },
      concepts: [
        {
          title: 'A wire cut you can check',
          picture: `<p>A long relay race where the baton can’t be handed over. Instead, the first runner writes down where the baton was and how it was held, and the second runner starts from each of a few prepared positions. Combining all the attempts with the right weights gives exactly the time of the real relay, but you need many more attempts to be sure of it.</p>`,
          guide: { see: 'The simplest possible cut: one qubit, Ry(a), a cut, Ry(b), then measure. The cut version runs nine small circuits (three measurement bases before the cut, six prepared states after it) and recombines them. Each dot is one estimate; the exact answer is the dashed line.', play: ['Press <b>Run 30 estimates again</b> a few times: both clouds are centered on the exact value. Cutting is exact on average.', 'Compare the widths: the cut cloud is wider. The text tells you how many more shots it needs for the same precision.', 'Switch to 9,000 shots: both clouds shrink, the ratio stays.', 'Change the angles: the result changes, the method still works.'], keep: 'A cut costs shots, not correctness. With k cuts, the cost grows roughly like a constant to the power k.' },
          see: { widget: 'qcut' },
          name: `<p>Any one-qubit state can be written as \u03C1 = \u00BD (\u27E8I\u27E9 I + \u27E8X\u27E9 X + \u27E8Y\u27E9 Y + \u27E8Z\u27E9 Z). A <dfn>wire cut</dfn> measures \u27E8X\u27E9, \u27E8Y\u27E9 and \u27E8Z\u27E9 in the first fragment, and starts the second fragment in the eigenstates of X, Y and Z. A <dfn>gate cut</dfn> splits a two-qubit gate into local pieces instead. The extra shots are the <dfn>sampling overhead</dfn>.</p>`
        },
        {
          title: 'Where to cut',
          picture: `<p>Cutting a cake into pieces that fit a small plate: cut where the cake is thin. A circuit is thin where few wires or gates join two groups of qubits.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Cuts</th><th>Circuit variants (basic wire cut)</th><th>Shots for the same precision</th></tr></thead><tbody>
<tr><td>1</td><td>\u2248 8</td><td>\u00D7 up to 16</td></tr>
<tr><td>2</td><td>\u2248 64</td><td>\u00D7 up to 256</td></tr>
<tr><td>4</td><td>\u2248 4,000</td><td>\u00D7 up to 65,000</td></tr>
</tbody></table></div><p class="small">Orders of magnitude for the textbook wire cut (Peng et al. 2020). Better decompositions, classical communication between fragments and smart placement lower the base, but the growth stays exponential. That is why cut finders search for the fewest cuts.</p>` },
          name: `<p>Tools find the cut automatically: they model the circuit as a graph and look for the cheapest partition into fragments that fit the device. The pattern of the Atlas has two refinements, <dfn>Wire cut</dfn> and <dfn>Gate cut</dfn>; real tools mix both.</p>`
        }
      ],
      hood: [{ title: 'Why the reconstruction is exact', html: `<p>Measuring in the three bases and re-preparing eigenstates is a decomposition of the identity channel: for every state \u03C1, \u03C1 = \u00BD \u03A3<sub>P</sub> Tr(P\u03C1) P with P \u2208 {I, X, Y, Z}, and each P is the difference (or sum) of the projectors on its two eigenstates. The downstream fragment is linear in its input state, so its expectation value is the same weighted sum of its values on those eigenstates. Weights with alternating signs are what make the variance grow: positive and negative terms cancel on average, but their noise adds up.</p>` }],
      dev: [
        'Cut only after hardware selection says nothing fits well; one or two cuts are cheap, ten are not.',
        'Run fragment variants as one batch (they are independent) and on several devices in parallel when you can.',
        'Treat reconstruction like any numeric code: test it on a simulator against the uncut circuit.'
      ],
      codes: [
        { title: 'Q#: the two fragments of a wire cut', fig: M(['q |0\u27E9'], [[{ q: 0, g: 'Ry a' }], [{ q: 0, g: 'M P' }], [{ q: 0, g: 'prep P\u00B1' }], [{ q: 0, g: 'Ry b' }], [{ q: 0, g: 'M' }]], 'Fragment A measures in the basis of P; fragment B starts in an eigenstate of P', { regions: [{ from: 0, to: 1, label: 'Fragment A', cls: 'c-blue' }, { from: 2, to: 4, label: 'Fragment B', cls: 'c-violet' }] }), note: 'Checked on the QDK simulator with a = 0.7, b = 0.5 and 4,000 shots per circuit: exact 0.362, uncut 0.365, reconstructed 0.358.', code: `// Fragment A (before the cut): measure in the basis of P (0 = Z, 1 = X, 2 = Y).
operation Upstream(a : Double, basis : Int) : Result {
    use q = Qubit();
    Ry(a, q);
    if basis == 1 { H(q); }
    if basis == 2 { Adjoint S(q); H(q); }
    return MResetZ(q);
}

// Fragment B (after the cut): start in an eigenstate of P, then the rest of the circuit.
operation Downstream(b : Double, basis : Int, minus : Bool) : Result {
    use q = Qubit();
    if minus { X(q); }                       // |0⟩ or |1⟩
    if basis == 1 { H(q); }                  // |+⟩ or |−⟩
    if basis == 2 { H(q); S(q); }            // |+i⟩ or |−i⟩
    Ry(b, q);
    return MResetZ(q);
}` },
        { title: 'C#: putting the pieces back together', note: 'The classical side: nine expectation values in, one out. Here with exact values; with shots, each would be an average of ±1 outcomes.', code: `double a = 0.7, b = 0.5;

// Upstream results <P> of fragment A (measured in the bases X, Y, Z).
var up = new Dictionary<char, double> { ['X'] = Math.Sin(a), ['Y'] = 0, ['Z'] = Math.Cos(a) };

// Downstream results <Z> of fragment B, started in the + and - eigenstate of each P.
var down = new Dictionary<char, (double Plus, double Minus)>
{
    ['X'] = (-Math.Sin(b), Math.Sin(b)),
    ['Y'] = (0, 0),
    ['Z'] = (Math.Cos(b), -Math.Cos(b)),
};

double result = 0.5 * (down['Z'].Plus + down['Z'].Minus);           // the I term
foreach (char p in "XYZ")
    result += 0.5 * up[p] * (down[p].Plus - down[p].Minus);

Console.WriteLine($"reconstructed {result:F4}, uncut {Math.Cos(a + b):F4}");` }
      ],
      myths: [
        ['“Circuit cutting makes small quantum computers as powerful as large ones.”', 'Only for circuits with few cuts. The shot cost grows exponentially; heavily connected circuits can’t be cut efficiently.'],
        ['“Cutting gives an approximate answer.”', 'The reconstruction is exact in expectation; only the statistical noise is larger.']
      ],
      keep: [
        'Circuit cutting splits a circuit into fragments that fit, and recombines their results classically.',
        'Wire cut: measure in several bases, re-prepare eigenstates. Gate cut: split a two-qubit gate.',
        'Exact on average, but each cut multiplies the shots needed.',
        'Cut where the circuit is thin, and as few times as possible.'
      ],
      next: 'q-orchestration'
    },
    quiz: [
      { q: 'What problem does circuit cutting solve?', options: ['Circuits too big for the device', 'Slow classical optimizers', 'Long queues at providers', 'Missing T-state factories'], answer: 0, explain: 'Fragments that fit.' },
      { q: 'How does a wire cut replace a wire?', options: ['Measure, then re-prepare states', 'With a SWAP gate', 'With a teleportation link', 'By deleting the qubit'], answer: 0, explain: 'In several bases, with weights.' },
      { q: 'What grows exponentially with the number of cuts?', options: ['Variants and shots needed', 'The number of qubits', 'The circuit depth', 'The error per gate'], answer: 0, explain: 'The sampling overhead.' },
      { q: 'Is the reconstructed result biased?', options: ['No, exact in expectation', 'Yes, always too high', 'Yes, always too low', 'Only on simulators'], answer: 0, explain: 'Only the variance is larger.' },
      { q: 'Where should a circuit be cut?', options: ['Where few wires or gates connect parts', 'Right after every gate', 'At the first measurement', 'Anywhere, it does not matter'], answer: 0, explain: 'Fewer cuts, less overhead.' }
    ]
  });
})();
