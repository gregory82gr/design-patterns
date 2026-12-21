(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-kernel', section: 'quantum', kind: 'lesson', category: 'Hybrid pattern', level: 3, circle: 3, minutes: 18,
    name: 'Quantum kernel estimator',
    tagline: 'Let a QPU measure how similar two data points are in a quantum feature space, and let a classical support vector machine learn from those similarities.',
    lesson: {
      why: `<p>Kernel methods are a classic of machine learning: instead of finding a clever model, you define how similar two data points are, and an algorithm such as the support vector machine (SVM) does the rest. The <b>quantum kernel estimator</b> asks the QPU for just one thing, the similarity of two points after a quantum feature map, and leaves all learning to classical code. It is the cleanest example of the Quantum-classic split in machine learning, and one of the most studied candidates for a quantum advantage in learning.</p>`,
      before: ['q-angle-encoding', 'q-split', 'q-uncompute'],
      pattern: {
        name: 'Quantum Kernel Estimator', aka: 'QKE, quantum support vector machine, quantum kernel method',
        intent: 'Estimate the kernel k(x, x′) = |⟨φ(x′)|φ(x)⟩|² of a quantum feature map on a QPU, and train a classical kernel method (such as an SVM) on the resulting kernel matrix.',
        figure: M(['q0 |0⟩', 'q1 |0⟩'], [[{ box: 'U(x)', from: 0, to: 1, cls: 'or' }], [{ box: 'U†(x′)', from: 0, to: 1, cls: 'un' }], [{ q: 0, g: 'M' }, { q: 1, g: 'M' }]], 'Compute, then uncompute with the other point; the chance of reading 00 is the kernel', { regions: [{ from: 0, to: 1, label: 'feature map, then its inverse', cls: 'c-violet' }, { from: 2, to: 2, label: 'P(00) = k(x, x′)', cls: 'c-green' }] }),
        figureCaption: 'The “compute–uncompute” circuit: encode x, then apply the inverse of the encoding of x′. If the two points map to the same state, everything returns to |00⟩; the chance of reading 00 measures their overlap.',
        stages: ['prepare', 'measure', 'check'],
        problem: 'Classical models may not separate some data well, and a quantum computer can create feature maps that are hard to compute classically, but training a quantum model end to end is noisy and expensive.',
        solution: 'Choose a feature map U(x) (encoding plus entangling gates). For every pair of training points, run U(x) followed by U†(x′) and estimate the probability of the all-zero result: that is k(x, x′). Train a classical SVM on the kernel matrix. To classify a new point, estimate its kernel with the support vectors.',
        when: 'Small to medium data sets (the kernel matrix has N² entries), features that suit a quantum feature map, and a need to compare fairly with classical kernels.',
        consequences: 'Only short circuits on the QPU and a well-understood, convex classical training step. But N² circuits (times shots) for N points, shot noise in every entry, and for many feature maps the kernel values concentrate near zero as qubits grow (exponential concentration). A quantum advantage has been shown only for specially constructed problems.',
        known: 'Havlíček et al. 2019 (Nature) and Schuld and Killoran 2019; the QSVC and FidelityQuantumKernel classes in Qiskit Machine Learning; PennyLane kernel modules.',
        related: ['q-split', 'q-angle-encoding', 'q-uncompute', 'q-vqa'],
        source: DPS.q.hybSource
      },
      concepts: [
        {
          title: 'Similarity, measured by a circuit',
          picture: `<p>Two songs played through the same strange effects pedal: if they still sound alike afterwards, they are “similar” in the pedal’s world. The feature map is the pedal; the QPU tells you how alike the two outputs are; a classical algorithm decides where to draw the line between the classes.</p>`,
          guide: { see: 'Eleven points on a line: class A (circles) in two groups at the ends, class B (squares) in the middle. The colored strip shows what a simple kernel classifier predicts for every x; the matrix shows the kernel value for every pair of points (darker means more similar).', play: ['Pick the <b>simple</b> feature map (one Ry rotation): similarity only depends on distance, and the classifier gets about half of the points wrong.', 'Pick the <b>quantum</b> feature map (two rotations and a CNOT): the two groups of A become similar to each other (bright off-diagonal blocks), and every training point is classified correctly.', 'Look at the matrix diagonal: every point is fully similar to itself, k = 1.'], keep: 'The QPU’s only job is to fill in the matrix. The quality of the model depends on the feature map; whether a quantum one beats good classical kernels must be tested, not assumed.' },
          see: { widget: 'qkernel' },
          name: `<p>A <dfn>kernel</dfn> k(x, x′) is a similarity that behaves like an inner product in some feature space. A <dfn>quantum kernel</dfn> uses the overlap of two quantum states, |⟨φ(x′)|φ(x)⟩|², estimated with the <dfn>compute–uncompute</dfn> circuit (Uncompute pattern, used on purpose) or with a swap test.</p>`
        },
        {
          title: 'The cost of a kernel matrix',
          picture: `<p>Comparing every guest with every other guest at a party: with 10 guests, 45 handshakes; with 1,000 guests, half a million. The kernel matrix grows the same way, and every entry here is a circuit run many times.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Training points N</th><th>Kernel entries N(N − 1)/2</th><th>Circuit runs at 1,000 shots each</th></tr></thead><tbody>
<tr><td>11 (this lesson)</td><td>55</td><td>55,000</td></tr><tr><td>500</td><td>124,750</td><td>about 125 million</td></tr><tr><td>10,000</td><td>about 50 million</td><td>about 50 billion</td></tr>
</tbody></table></div><p class="small">The kernel is symmetric and k(x, x) = 1, so only one triangle needs circuits. Classical kernels compute the same matrix in microseconds per entry.</p>` },
          name: `<p>The N² cost and <dfn>exponential concentration</dfn> (kernel values that all look alike when the feature map spreads states over a huge space) are the two main practical limits. Projected and bandwidth-tuned quantum kernels were proposed to soften the second one.</p>`
        }
      ],
      hood: [{ title: 'Why P(00) is the kernel', html: `<p>After U(x) the state is |φ(x)⟩ = U(x)|00⟩. Applying U†(x′) gives U†(x′)U(x)|00⟩, whose amplitude on |00⟩ is ⟨00|U†(x′)U(x)|00⟩ = ⟨φ(x′)|φ(x)⟩. The chance of measuring 00 is the squared magnitude of that overlap: exactly k(x, x′).</p>` }],
      dev: [
        'Benchmark against classical kernels (RBF, polynomial) on the same data with the same tuning effort; report both.',
        'Estimate only the upper triangle of the matrix, and batch all its circuits into few jobs.',
        'Watch for concentration: if all off-diagonal entries are close to 0, the feature map is too “wide” for the data; scale the features down or use fewer entangling layers.'
      ],
      codes: [
        { title: 'Q#: a kernel entry from the compute–uncompute circuit', fig: M(['q0 |0⟩', 'q1 |0⟩'], [[{ q: 0, g: 'Ry x' }, { q: 1, g: 'Ry 2x' }], [{ c: 0, t: 1 }], [{ c: 0, t: 1, cls: 'un' }], [{ q: 0, g: 'Ry −x′' }, { q: 1, g: 'Ry −2x′' }], [{ q: 0, g: 'M' }, { q: 1, g: 'M' }]], 'FeatureMap(x), then Adjoint FeatureMap(x prime)', { regions: [{ from: 0, to: 1, label: 'U(x)', cls: 'c-violet' }, { from: 2, to: 3, label: 'U†(x′)', cls: 'c-amber' }] }), code: `import Std.Math.*;
import Std.Convert.*;

operation FeatureMap(x : Double, qs : Qubit[]) : Unit is Adj {
    Ry(x, qs[0]);
    Ry(2.0 * x, qs[1]);
    CNOT(qs[0], qs[1]);
}

// Kernel k(x1, x2) = |<phi(x2)|phi(x1)>|^2 = chance of reading 00 after U(x1), then U(x2) inverted.
operation Kernel(x1 : Double, x2 : Double, shots : Int) : Double {
    mutable zeros = 0;
    for _ in 1..shots {
        use qs = Qubit[2];
        FeatureMap(x1, qs);
        Adjoint FeatureMap(x2, qs);
        if MResetEachZ(qs) == [Zero, Zero] { set zeros += 1; }
    }
    return IntAsDouble(zeros) / IntAsDouble(shots);
}

operation Main() : (Double, Double, Double) {
    return (Kernel(0.5, 0.5, 500), Kernel(0.5, 0.9, 500), Kernel(0.5, 2.5, 500));   // about 1.0, 0.82, 0.05
}` },
        { title: 'C#: the classical half, a kernel classifier', note: 'The kernel values would come from the QPU; here they are computed exactly from the same feature map. The classifier compares the average similarity to each class (a simple relative of the SVM).', code: `using System.Numerics;

double[] a = [0.3, 0.5, 0.7, 2.4, 2.6, 2.8], b = [1.2, 1.4, 1.6, 1.8, 2.0];

foreach (double x in new[] { 0.4, 1.5, 2.7 })
{
    double score = a.Average(p => Kernel(x, p)) - b.Average(p => Kernel(x, p));
    Console.WriteLine($"x = {x}: class {(score > 0 ? "A" : "B")} (score {score:F2})");
}

static double Kernel(double x, double y)
{
    Complex dot = 0;
    Complex[] u = Phi(x), v = Phi(y);
    for (int i = 0; i < 4; i++) dot += Complex.Conjugate(v[i]) * u[i];
    return dot.Magnitude * dot.Magnitude;
}

// Feature map: Ry(x) on q0, Ry(2x) on q1, CNOT q0 -> q1. Amplitudes in the order |00⟩, |01⟩, |10⟩, |11⟩.
static Complex[] Phi(double x)
{
    double c0 = Math.Cos(x / 2), s0 = Math.Sin(x / 2), c1 = Math.Cos(x), s1 = Math.Sin(x);
    return [c0 * c1, c0 * s1, s0 * s1, s0 * c1];   // the CNOT swapped |10⟩ and |11⟩
}` }
      ],
      myths: [
        ['“Quantum kernels are better than classical ones.”', 'Advantages are proven only for constructed problems. On typical data, good classical kernels are hard to beat; test both.'],
        ['“The QPU trains the model.”', 'The QPU only estimates similarities. Training is a classical, convex optimization.']
      ],
      keep: [
        'QKE: the QPU estimates k(x, x′) = |⟨φ(x′)|φ(x)⟩|²; a classical SVM learns from the matrix.',
        'Compute–uncompute: U(x), then U†(x′); the chance of all zeros is the kernel.',
        'The matrix costs about N²/2 circuits; values can concentrate as qubits grow.',
        'Always compare against classical kernels.'
      ],
      next: 'q-l3-checkpoint'
    },
    quiz: [
      { q: 'What does the QPU compute in a quantum kernel estimator?', options: ['Similarities between data points', 'The whole trained model', 'The class labels', 'The best feature map'], answer: 0, explain: 'Kernel entries, nothing else.' },
      { q: 'In the compute–uncompute circuit, which result gives the kernel?', options: ['The chance of reading all zeros', 'The chance of reading all ones', 'The number of CNOTs', 'The phase of q0'], answer: 0, explain: 'P(00…0) = |⟨φ(x′)|φ(x)⟩|².' },
      { q: 'About how many circuits does a kernel matrix for 100 points need?', options: ['About 5,000', 'About 100', 'About 10', 'About 1 million'], answer: 0, explain: 'N(N − 1)/2 = 4,950.' },
      { q: 'What is k(x, x) for any point x?', options: ['1', '0', '0.5', 'It depends on x'], answer: 0, explain: 'A state fully overlaps with itself.' },
      { q: 'What should every quantum kernel result be compared with?', options: ['Classical kernels on the same data', 'A random guess only', 'Another quantum kernel only', 'Nothing at all'], answer: 0, explain: 'Advantage must be shown, not assumed.' }
    ]
  });
})();
