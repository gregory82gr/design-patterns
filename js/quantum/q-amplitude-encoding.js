(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-amplitude-encoding', section: 'quantum', kind: 'lesson', category: 'Data encoding pattern', level: 2, circle: 2, minutes: 18,
    name: 'Amplitude encoding',
    tagline: 'Store 2ⁿ values in the amplitudes of only n qubits. The most compact encoding, and the most expensive to prepare and to read.',
    lesson: {
      why: `<p>Here is the promise that makes quantum computing sound magical: 30 qubits have about a billion amplitudes, so they could hold a billion numbers. <b>Amplitude encoding</b> does exactly that. It is behind the most famous exponential claims of quantum machine learning and of the HHL linear-systems algorithm. Understanding its price, in preparation gates and in measurements, is what lets you judge those claims.</p>`,
      before: ['q-initialization', 'q-registers', 'q-angle-encoding'],
      pattern: {
        name: 'Amplitude Encoding', aka: 'Wavefunction encoding',
        intent: 'Encode a vector of N = 2ⁿ real (or complex) values, normalized to length 1, as the amplitudes of an n-qubit register.',
        figure: M(['q0 |0⟩', 'q1 |0⟩', 'q2 |0⟩'], [[{ q: 0, g: 'Ry' }], [{ c: 0, t: 1, g: 'Ry' }], [{ c: [0, 1], t: 2, g: 'Ry' }], [{ box: 'A', from: 0, to: 2, cls: 'or' }]], 'A tree of controlled rotations loads eight values, then an algorithm works on them', { regions: [{ from: 0, to: 2, label: 'Amplitude encoding (sketch)', cls: 'c-blue' }, { from: 3, to: 3, label: 'algorithm', cls: 'c-violet' }] }),
        figureCaption: 'A sketch: each level of the tree splits the amplitude between the two halves of the data, controlled by the qubits above it. For n qubits it takes 2ⁿ − 1 rotations in total (each drawn box stands for a group of them).',
        stages: ['prepare'],
        problem: 'An algorithm needs a large vector (many numbers) as input, and there are far too few qubits to give each number its own qubit or bits.',
        solution: 'Pad the vector to a power of two, divide by its length so the squares sum to 1, and prepare the state Σ xᵢ|i⟩ with a state-preparation circuit (a tree of uniformly controlled rotations, e.g. Möttönen et al., or a library routine).',
        when: 'The algorithm works on the vector as a whole (linear algebra, Fourier-type transforms, inner products) and only a summary is needed as output, or the vector comes from a formula or a QRAM rather than from a file.',
        consequences: 'Exponential saving in qubits: N values in log₂ N qubits. But arbitrary data needs about N gates to prepare, the length of the vector is lost (it must be stored separately), signs and phases are invisible to measurement, and reading N values back needs on the order of N/ε² shots.',
        known: 'HHL for linear systems, quantum principal component analysis, many quantum machine-learning proposals, quantum simulation (where the state comes from physics, not from data).',
        related: ['q-initialization', 'q-angle-encoding', 'q-loading', 'q-qft'],
        source: DPS.q.encSource
      },
      concepts: [
        {
          title: 'Values become amplitudes',
          picture: `<p>A pie chart: whatever your numbers are, the slices always add up to one whole pie. Amplitude encoding scales your data the same way (with squares instead of raw values) and then gives each value its own basis state: value number i becomes the amplitude of |i⟩.</p>`,
          guide: { see: 'Pick a data set or type your own numbers. The bars show the amplitudes after normalization: each value divided by the length of the vector. Red bars are negative values.', play: ['Start with <b>Four sales numbers</b> (3, 1, 2, 1): two qubits, and 3 becomes 0.77.', 'Try the <b>tiny image</b>: 8 pixels in 3 qubits.', 'Try <b>Temperatures</b>: the −2 becomes a red, negative amplitude with the same chance as +2 would have.', 'Type 1, 1, 1: it is padded with a 0 to reach 4 values.'], keep: 'n qubits hold 2ⁿ values, but only after normalization (the overall size is lost), and measurement shows only the squares, so signs and small values are hard to see.' },
          see: { widget: 'qampenc' },
          name: `<p><dfn>Amplitude encoding</dfn>: |x⟩ = Σ<sub>i</sub> (xᵢ/‖x‖) |i⟩, where ‖x‖ is the length of the vector, √(Σ xᵢ²). The state lives in n = ⌈log₂ N⌉ qubits.</p>`
        },
        {
          title: 'Exponentially fewer qubits',
          picture: `<p>A library that shelves a million books needs a million shelf spaces. Amplitude encoding is like storing them in the pages of 20 books. That really is how many amplitudes 20 qubits have; the trouble is writing them in and reading them out.</p>`,
          guide: { see: 'How many qubits each encoding needs for a data set of 2ᵏ values, on a log scale.', play: ['Move the slider to 2^20 (about a million values): 20 qubits for amplitude encoding, a million for angle encoding.', 'Move to 2^40: still only 40 qubits.'], keep: 'The saving in qubits is real and exponential. The rest of this lesson, and the next ring, are about what it costs in time.' },
          see: { widget: 'qampscale' },
          name: `<p>This exponential compression is the source of most claims of <dfn>exponential speedups</dfn> in quantum machine learning. Each claim stands or falls with two questions: how fast can the vector be loaded, and how much of the result must be read out?</p>`
        },
        {
          title: 'The two price tags',
          picture: `<p>A suitcase that holds a whole wardrobe: wonderful, until you notice that packing takes all night, and at the airport you may take out only one item per check-in.</p>`,
          see: { html: `<div class="q-compare"><div><h4>Getting it in</h4><p>Arbitrary data needs a rotation tree of 2ⁿ − 1 rotations, about N gates for N values. Loading a million numbers takes about a million gate operations, the same order as just reading them classically.</p></div><div><h4>Getting it out</h4><p>A measurement returns one index i with chance xᵢ². Estimating all N values to ±ε needs about N/ε² shots. Only summaries (an inner product, an expectation value, a few peaks) are cheap to read.</p></div></div>` },
          name: `<p>Scott Aaronson called this “reading the fine print”: <dfn>input</dfn> and <dfn>output</dfn> costs can each wipe out an exponential speedup. Some celebrated quantum machine-learning speedups were later matched by classical “dequantized” algorithms (Tang, 2018) once the same data access was assumed.</p>`
        }
      ],
      hood: [
        { title: 'The rotation angles', html: `<p>For two qubits and values (a, b, c, d) normalized: the first rotation splits the weight between the halves, cos(α/2) = √(a² + b²). The next two, controlled by q0, split each half: cos(β/2) = a/√(a² + b²) and cos(γ/2) = c/√(c² + d²). Signs need an extra phase or a rotation by a negative angle. Libraries compute all of this for you.</p>` },
        { title: 'States that are cheap after all', html: `<p>Some vectors can be prepared with few gates: uniform ones (H on every qubit), ones given by a smooth formula (Grover–Rudolph), or ones that are the output of another quantum computation. The data-loading problem is about <em>arbitrary</em> classical data.</p>` }
      ],
      dev: [
        'Store the vector’s length ‖x‖ next to the circuit: the quantum state forgets it, and you need it to interpret results.',
        'In Q#, <code>PreparePureStateD(values, qs)</code> pads and normalizes for you; check the gate count with the resource estimator before trusting it at scale.',
        'Be suspicious of any speedup claim that loads a large file with amplitude encoding and then reads all values back.'
      ],
      codes: [
        { title: 'Q#: four numbers in two qubits', fig: M(['q0 |0⟩', 'q1 |0⟩'], [[{ q: 0, g: 'Ry α' }], [{ c: 0, t: 1, g: 'Ry β' }], [{ q: 0, g: 'X' }], [{ c: 0, t: 1, g: 'Ry γ' }], [{ q: 0, g: 'X' }]], 'The rotation tree that PreparePureStateD builds for two qubits', { regions: [{ from: 0, to: 4, label: 'PreparePureStateD([3, 1, 2, 1])', cls: 'c-blue' }] }), code: `import Std.StatePreparation.*;
import Std.Diagnostics.*;

operation Main() : Unit {
    // Amplitude encoding: four numbers in two qubits.
    let data = [3.0, 1.0, 2.0, 1.0];       // length = sqrt(9 + 1 + 4 + 1) = sqrt(15)
    use qs = Qubit[2];
    PreparePureStateD(data, qs);           // normalizes, then builds the rotations
    DumpMachine();                         // 0.7746, 0.2582, 0.5164, 0.2582
    ResetAll(qs);
}` },
        { title: 'C#: normalize, count qubits, estimate the cost', code: `double[] data = [3, 1, 2, 1, 5, 0, 4];

int n = (int)Math.Ceiling(Math.Log2(data.Length));     // qubits
int N = 1 << n;                                         // padded length
double[] padded = data.Concat(new double[N - data.Length]).ToArray();
double norm = Math.Sqrt(padded.Sum(v => v * v));
double[] amps = padded.Select(v => v / norm).ToArray();

Console.WriteLine($"{data.Length} values -> {n} qubits, {N - 1} rotations to prepare");
Console.WriteLine($"amplitudes: {string.Join(", ", amps.Select(a => a.ToString("F3")))}");
Console.WriteLine($"keep the length {norm:F3}: the quantum state forgets it");
Console.WriteLine($"reading all values to +-1%: about {N / 0.0001:N0} shots");` }
      ],
      myths: [
        ['“30 qubits can store a billion numbers, so quantum computers have huge memory.”', 'They can hold them, but loading arbitrary numbers costs about a billion operations, and a measurement gives back one index.'],
        ['“Amplitude encoding makes machine learning exponentially faster.”', 'Only when loading and readout are cheap. Several such claims were matched by classical algorithms under the same assumptions.']
      ],
      keep: [
        'Amplitude encoding: N = 2ⁿ normalized values as the amplitudes of n qubits.',
        'Exponential saving in qubits; the vector’s length and signs need care.',
        'Preparing arbitrary data takes about N gates; reading N values takes about N/ε² shots.',
        'It pays off only when the algorithm needs a summary of the data, not the data itself.'
      ],
      next: 'q-loading'
    },
    quiz: [
      { q: 'How many qubits does amplitude encoding need for 1,024 values?', options: ['10', '1,024', '32', '512'], answer: 0, explain: '2¹⁰ = 1,024.' },
      { q: 'Which amplitude does the value 3 get in the vector (3, 4)?', options: ['0.6', '3', '0.75', '0.43'], answer: 0, explain: '3/√(9 + 16) = 3/5.' },
      { q: 'What is lost when a vector is amplitude-encoded?', options: ['Its overall length', 'The order of the values', 'Half of the values', 'Nothing at all is lost'], answer: 0, explain: 'The state is normalized; store ‖x‖ separately.' },
      { q: 'Roughly how many gates does it take to prepare N arbitrary values?', options: ['About N', 'About log N', 'Exactly 1', 'About √N'], answer: 0, explain: 'A tree of N − 1 rotations.' },
      { q: 'When can amplitude encoding give a real advantage?', options: ['When only a summary is read out', 'When every value is read back', 'Whenever the file is large', 'Only with 2 qubits'], answer: 0, explain: 'Readout of all N values costs too much.' }
    ]
  });
})();
