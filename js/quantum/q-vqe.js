(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-vqe', section: 'quantum', kind: 'lesson', category: 'Hybrid pattern', level: 3, circle: 1, minutes: 20,
    name: 'Variational quantum eigensolver (VQE)',
    tagline: 'Find the lowest energy of a molecule by measuring a short circuit term by term and letting a classical optimizer lower it.',
    lesson: {
      why: `<p>Chemistry is the application most experts expect quantum computers to help with first: the behavior of molecules is governed by quantum mechanics, and classical computers struggle as molecules grow. The <b>variational quantum eigensolver</b> is the VQA built for it. In this lesson you will run VQE on the smallest molecule there is, hydrogen (H₂), and recover its real ground-state energy from measurement counts alone.</p>`,
      before: ['q-vqa'],
      pattern: {
        name: 'Variational Quantum Eigensolver', aka: 'VQE',
        intent: 'Approximate the lowest eigenvalue (ground-state energy) of a Hamiltonian H by minimizing ⟨ψ(θ)|H|ψ(θ)⟩ over the parameters of an ansatz.',
        figure: M(['q0 |0⟩', 'q1 |0⟩'], [[{ q: 1, g: 'X' }], [{ q: 0, g: 'Ry θ' }], [{ c: 0, t: 1 }], [{ box: 'basis', from: 0, to: 1, cls: 'un' }], [{ q: 0, g: 'M' }, { q: 1, g: 'M' }]], 'VQE for H2: ansatz, basis change per Pauli term, measure', { regions: [{ from: 0, to: 2, label: 'ansatz U(θ)', cls: 'c-green' }, { from: 3, to: 4, label: 'measure one term group', cls: 'c-violet' }] }),
        figureCaption: 'H is written as a weighted sum of Pauli strings (Z0, Z1, Z0Z1, X0X1 for H₂). Each group of terms is measured in its own basis (H gates for X), and the energy is the weighted sum of the averages.',
        stages: ['prepare', 'measure', 'check'],
        problem: 'You need the ground-state energy of a molecule or material, a Hermitian matrix of size 2ⁿ, too large to diagonalize classically, and the hardware can’t run deep circuits such as phase estimation.',
        solution: 'Map the Hamiltonian to qubits as a sum of Pauli strings with weights. Choose an ansatz (chemistry-inspired such as UCCSD, or hardware-efficient). Estimate each term’s average from shots, combine them into the energy, and let a classical optimizer minimize it (VQA). The minimum is an upper bound on the true ground energy (variational principle).',
        when: 'Small to medium molecules and materials on noisy hardware; problems where an upper bound and an approximate state are useful.',
        consequences: 'Short circuits, guaranteed upper bound. But the number of Pauli terms grows like n⁴ for chemistry, shot counts for chemical accuracy (about 1.6 milli-hartree) are huge, and optimizers can get stuck. So far no VQE has beaten the best classical chemistry methods.',
        known: 'Peruzzo et al. 2014 (first VQE), Google and IBM hydrogen and beryllium-hydride experiments, Azure Quantum Elements and Qiskit Nature workflows.',
        related: ['q-vqa', 'q-warm-start', 'q-split', 'q-mitigation'],
        source: DPS.q.hybSource
      },
      concepts: [
        {
          title: 'VQE for hydrogen',
          picture: `<p>A spring that settles where its energy is lowest. A molecule does the same: the electrons settle into the lowest-energy arrangement. VQE searches for that arrangement by trying shapes (angles) and measuring the energy of each.</p>`,
          guide: { see: 'The H₂ molecule at its natural bond length (0.735 Å), reduced to two qubits. The ansatz has a single angle θ. The table lists the four Pauli terms of the energy, their weights, and their averages measured with 1,000 shots; the curve shows the energy over θ.', play: ['Move the angle slider and watch the energy curve and the estimated energy.', 'Press <b>Run the optimizer</b>: it settles near θ ≈ −13°, on the dashed line of the exact ground energy.', 'Press <b>Measure again</b> a few times at the minimum: the estimate jitters by about ±0.01 because of shot noise.'], keep: 'The energy is just a weighted sum of a few measured averages. The quantum computer prepares the state; everything else (weights, sums, optimization) is classical arithmetic.' },
          see: { widget: 'qvqe' },
          name: `<p>The <dfn>Hamiltonian</dfn> H is written as Σ wₖ Pₖ, a sum of <dfn>Pauli strings</dfn> (products of I, X, Y, Z). The <dfn>variational principle</dfn> guarantees ⟨ψ|H|ψ⟩ ≥ E₀ for every state, so the lowest value found is never below the true ground energy.</p>`
        },
        {
          title: 'Measuring a term in its own basis',
          picture: `<p>To measure the length of a table you hold the ruler along it; to measure its width you turn the ruler. Qubits are measured along Z only, so to measure X you first turn the qubit (an H gate), then measure along Z.</p>`,
          see: { html: `<div class="q-compare"><div><h4>Z terms: measure as is</h4>${M(['q0', 'q1'], [[{ box: 'U(θ)', from: 0, to: 1, cls: 'or' }], [{ q: 0, g: 'M' }, { q: 1, g: 'M' }]], 'Measure Z0, Z1 and Z0Z1 directly')}<p class="small">One set of shots gives Z0, Z1 and Z0·Z1 at once: +1 for 0, −1 for 1, multiplied for Z0Z1.</p></div><div><h4>X terms: turn first</h4>${M(['q0', 'q1'], [[{ box: 'U(θ)', from: 0, to: 1, cls: 'or' }], [{ q: 0, g: 'H' }, { q: 1, g: 'H' }], [{ q: 0, g: 'M' }, { q: 1, g: 'M' }]], 'Measure X0X1 after H on both')}<p class="small">H turns the X axis onto Z. The parity of the two results gives X0·X1. Terms that commute can share a group of shots.</p></div></div>` },
          name: `<p>Grouping terms that can be measured together (<dfn>commuting groups</dfn>) is one of the main tricks to cut the shot count. For H₂ two groups suffice; for real molecules there are thousands.</p>`
        }
      ],
      hood: [{ title: 'Where the H₂ numbers come from', html: `<p>The two-qubit Hamiltonian H = −1.0524 I − 0.3979 Z0 + 0.3979 Z1 − 0.0113 Z0Z1 + 0.1809 X0X1 (in hartree) is the standard textbook reduction of H₂ in the minimal STO-3G basis at 0.735 Å, after a parity mapping removes two qubits. Its lowest eigenvalue is −1.857 Ha; adding the nuclear repulsion 0.720 Ha gives the total energy −1.137 Ha. The ansatz cos(θ/2)|01⟩ + sin(θ/2)|10⟩ reaches the exact ground state at θ ≈ −12.8°.</p>` }],
      dev: [
        'Use a chemistry library (Qiskit Nature, PennyLane qchem, Azure Quantum Elements) to build the Hamiltonian; don’t write Pauli strings by hand beyond toy cases.',
        'Check every VQE result against a classical method (exact diagonalization for small cases, coupled cluster for larger ones).',
        'Combine with error mitigation (Level 4): noise shifts energies upward, which looks like a worse but plausible answer.'
      ],
      codes: [
        { title: 'Q#: the energy of H₂, measured term by term', fig: M(['q0 |0⟩', 'q1 |0⟩'], [[{ q: 1, g: 'X' }], [{ q: 0, g: 'Ry θ' }], [{ c: 0, t: 1 }], [{ q: 0, g: 'M' }, { q: 1, g: 'M' }]], 'The ansatz, measured in Z', { regions: [{ from: 0, to: 2, label: 'Ansatz', cls: 'c-green' }] }), code: `import Std.Math.*;
import Std.Convert.*;

// Ansatz: X on q1, Ry(theta) on q0, CNOT: cos(theta/2)|01⟩ + sin(theta/2)|10⟩.
operation Ansatz(theta : Double, qs : Qubit[]) : Unit {
    X(qs[1]);
    Ry(theta, qs[0]);
    CNOT(qs[0], qs[1]);
}

// Measure every Pauli term of the H2 Hamiltonian with shots.
operation Energy(theta : Double, shots : Int) : Double {
    mutable (z0, z1, zz, xx) = (0, 0, 0, 0);
    for _ in 1..shots {
        use qs = Qubit[2];
        Ansatz(theta, qs);
        let r = MResetEachZ(qs);                    // Z basis: Z0, Z1, Z0Z1
        set z0 += r[0] == Zero ? 1 | -1;
        set z1 += r[1] == Zero ? 1 | -1;
        set zz += r[0] == r[1] ? 1 | -1;
        Ansatz(theta, qs);
        ApplyToEach(H, qs);                         // X basis: X0X1
        let s = MResetEachZ(qs);
        set xx += s[0] == s[1] ? 1 | -1;
    }
    let n = IntAsDouble(shots);
    return -1.0524 - 0.3979 * IntAsDouble(z0) / n + 0.3979 * IntAsDouble(z1) / n
        - 0.0113 * IntAsDouble(zz) / n + 0.1809 * IntAsDouble(xx) / n;
}

operation Main() : Double {
    return Energy(-0.2234, 2000);    // about -1.857 hartree (electronic energy)
}` },
        { title: 'C#: check VQE against exact diagonalization', note: 'For two qubits the classical answer is easy: build the 4 × 4 matrix and find its lowest eigenvalue. Here by a simple scan of the ansatz angle, plus the full matrix’s smallest eigenvalue by power iteration.', code: `double[,] Z = { { 1, 0 }, { 0, -1 } }, X = { { 0, 1 }, { 1, 0 } }, I = { { 1, 0 }, { 0, 1 } };
double[,] H = Sum([(-1.052373, Kron(I, I)), (-0.397937, Kron(Z, I)), (0.397937, Kron(I, Z)),
                   (-0.011280, Kron(Z, Z)), (0.180931, Kron(X, X))]);

// Exact: power iteration on (c*I - H) finds the lowest eigenvalue of H.
double c = 5; double[] v = [1, 1, 1, 1];
for (int k = 0; k < 500; k++) { v = Mul(H, v).Select((x, i) => c * v[i] - x).ToArray(); double n = Math.Sqrt(v.Sum(x => x * x)); v = v.Select(x => x / n).ToArray(); }
double exact = v.Select((x, i) => x * Mul(H, v)[i]).Sum();

// VQE-style: scan the ansatz angle.
double best = Enumerable.Range(-180, 361).Select(d => d * Math.PI / 180)
    .Min(t => { double[] s = [0, Math.Cos(t / 2), Math.Sin(t / 2), 0]; return s.Select((x, i) => x * Mul(H, s)[i]).Sum(); });
Console.WriteLine($"exact {exact:F4} Ha, ansatz {best:F4} Ha");

static double[,] Kron(double[,] a, double[,] b) { var r = new double[4, 4]; for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) r[i, j] = a[i / 2, j / 2] * b[i % 2, j % 2]; return r; }
static double[,] Sum((double w, double[,] m)[] terms) { var r = new double[4, 4]; foreach (var (w, m) in terms) for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) r[i, j] += w * m[i, j]; return r; }
static double[] Mul(double[,] m, double[] v) => Enumerable.Range(0, 4).Select(i => Enumerable.Range(0, 4).Sum(j => m[i, j] * v[j])).ToArray();` }
      ],
      myths: [
        ['“VQE already beats classical chemistry.”', 'Not yet. Every VQE so far has been on molecules that classical methods handle well; it is a path, not a win.'],
        ['“A lower measured energy is always better.”', 'Shot noise can dip below the true value on a single run; the variational bound holds for exact expectation values.']
      ],
      keep: [
        'VQE minimizes ⟨ψ(θ)|H|ψ(θ)⟩; the minimum is an upper bound on the ground energy.',
        'H is a weighted sum of Pauli strings; each group is measured in its own basis.',
        'For H₂: four terms, one angle, −1.857 Ha (−1.137 Ha with nuclear repulsion).',
        'Real molecules need many terms and many shots; always compare with classical methods.'
      ],
      next: 'q-qaoa'
    },
    quiz: [
      { q: 'What does VQE estimate?', options: ['The lowest energy of a Hamiltonian', 'The period of a function', 'The factors of a number', 'The best cut of a graph'], answer: 0, explain: 'The ground-state energy.' },
      { q: 'How is X0X1 measured on hardware that measures only Z?', options: ['H on both qubits, then measure', 'Measure twice in a row', 'It can’t be measured', 'With a QFT first'], answer: 0, explain: 'H turns the X axis onto Z.' },
      { q: 'Why is VQE’s result an upper bound on the true energy?', options: ['The variational principle', 'Shot noise always adds energy', 'The optimizer is greedy', 'Qubits store only positive values'], answer: 0, explain: '⟨ψ|H|ψ⟩ ≥ E₀ for every state.' },
      { q: 'What is the energy in VQE built from?', options: ['Weighted averages of Pauli terms', 'One single measurement', 'The full state vector', 'The number of qubits'], answer: 0, explain: 'E = Σ wₖ ⟨Pₖ⟩.' },
      { q: 'What makes VQE hard for large molecules?', options: ['Many terms and very many shots', 'It needs Grover’s algorithm', 'It needs a QRAM', 'It only runs on one qubit'], answer: 0, explain: 'Terms grow like n⁴; accuracy needs many shots.' }
    ]
  });
})();
