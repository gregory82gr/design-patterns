(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-vqa', section: 'quantum', kind: 'lesson', category: 'Hybrid pattern', level: 3, circle: 1, minutes: 17,
    name: 'Variational quantum algorithm (VQA)',
    tagline: 'A short circuit with adjustable angles, and a classical optimizer that tunes them from measurement results. Machine learning’s training loop, with a QPU inside.',
    lesson: {
      why: `<p>Level 1’s algorithms need deep, error-corrected circuits. Today’s hardware can only run short ones. <b>Variational quantum algorithms</b> make the most of short circuits: instead of a fixed recipe, the circuit has knobs (rotation angles), and a classical optimizer turns them until a measured cost is as low as possible. If you have trained a neural network, you already know the loop. VQE, QAOA and quantum neural networks are all VQAs.</p>`,
      before: ['q-split', 'q-angle-encoding'],
      pattern: {
        name: 'Variational Quantum Algorithm', aka: 'VQA, parameterized quantum circuit, quantum neural network',
        intent: 'Find good parameters for a short parameterized circuit (the ansatz) by letting a classical optimizer minimize a cost function that is estimated from measurements.',
        figure: DPS.q.loopFig(['optimizer: new θ', 'ansatz U(θ), measure'], ['angles θ', 'cost estimate C(θ)'], 'The variational loop: the classical optimizer sends angles, the QPU sends back a cost estimate'),
        figureCaption: 'The loop: the CPU proposes angles θ, the QPU runs U(θ) many times and returns the cost estimated from the counts, the CPU updates θ. It stops when the cost no longer improves.',
        stages: ['prepare', 'measure', 'check'],
        problem: 'Many problems (ground states, optimization, learning) can be phrased as “find the state that minimizes a cost”, but no short, fixed circuit is known that prepares it, and deep circuits don’t survive today’s noise.',
        solution: 'Choose a short circuit U(θ) with tunable angles (the ansatz) and a cost C(θ) that can be estimated from measurements. Start with some θ, estimate C(θ) on the QPU, let a classical optimizer (gradient descent with the parameter-shift rule, SPSA, COBYLA, …) propose better angles, and repeat.',
        when: 'Noisy hardware, a cost that is an expectation value, and a problem where an approximate answer is useful.',
        consequences: 'Short circuits, some natural robustness to errors, and a flexible template. But no guaranteed speedup, many circuit runs (iterations × shots × terms), noisy gradients, and the risk of barren plateaus: landscapes so flat that the optimizer can’t find a direction.',
        known: 'VQE (chemistry), QAOA (optimization), quantum neural networks and classifiers, variational quantum simulation.',
        related: ['q-split', 'q-vqe', 'q-qaoa', 'q-warm-start'],
        source: DPS.q.hybSource
      },
      concepts: [
        {
          title: 'Rolling downhill, one measurement at a time',
          picture: `<p>Finding the lowest point of a valley in fog. You can’t see the shape, but you can measure the height a step to the left and a step to the right, and walk toward the lower one. The QPU is your altimeter (a noisy one); the CPU decides where to step.</p>`,
          guide: { see: 'The smallest possible VQA: one qubit, one angle θ in Ry(θ), and the cost ⟨Z⟩ (the average of +1 for 0 and −1 for 1). The curve is the true cost; the dots are where the optimizer has been.', play: ['Press <b>One optimizer step</b> a few times: the dot rolls toward θ = π, where the cost is −1.', 'Switch to <b>10 shots</b> and reset: the estimates are noisy and the dots wander.', 'Switch to <b>exact</b>: a smooth path, but only a simulator can give exact values.', 'Watch the circuit-run counter: every step costs two estimates of many shots.'], keep: 'The optimizer never sees the quantum state, only averages of measurements. Fewer shots means cheaper but noisier steps; that trade-off is at the heart of every VQA.' },
          see: { widget: 'qvqaloop' },
          name: `<p>The parameterized circuit is the <dfn>ansatz</dfn>. The cost is usually an <dfn>expectation value</dfn> ⟨ψ(θ)|H|ψ(θ)⟩ estimated from shots. Its slope can be measured exactly with the <dfn>parameter-shift rule</dfn>: dC/dθ = [C(θ + π/2) − C(θ − π/2)] / 2.</p>`
        },
        {
          title: 'Choosing the ansatz',
          picture: `<p>A tailor can make a suit from a few standard patterns (fast, may not fit) or measure everything (perfect, slow). An ansatz is the pattern: it decides which states the optimizer can reach at all.</p>`,
          see: { html: `<div class="q-compare"><div><h4>Hardware-efficient</h4>${M(['q0', 'q1', 'q2'], [[0, 1, 2].map(q => ({ q, g: 'Ry θ' })), [{ c: 0, t: 1 }], [{ c: 1, t: 2 }], [0, 1, 2].map(q => ({ q, g: 'Ry θ' }))], 'A hardware-efficient layer')}<p class="small">Layers of rotations and CNOTs between neighbors. Short and generic; prone to barren plateaus as it grows.</p></div><div><h4>Problem-inspired</h4>${M(['q0', 'q1'], [[{ q: 1, g: 'X' }], [{ q: 0, g: 'Ry θ' }], [{ c: 0, t: 1 }]], 'A problem-inspired ansatz')}<p class="small">Built from the physics or the problem (VQE’s chemistry ansatz, QAOA’s layers). Fewer parameters; reaches the right states.</p></div></div>` },
          name: `<p>An ansatz that can reach the answer with few parameters is <dfn>expressive</dfn> enough without being <dfn>trainable</dfn>-hostile. Very generic, deep ansätze suffer from <dfn>barren plateaus</dfn>: the gradient shrinks exponentially with the number of qubits.</p>`
        }
      ],
      hood: [
        { title: 'Why the parameter-shift rule works', html: `<p>For a gate e<sup>−iθP/2</sup> with a Pauli P, the cost is a sinusoid in θ: C(θ) = a + b·cos(θ − φ). The derivative of a sinusoid equals half the difference of its values a quarter period apart, exactly, not as an approximation. Each gradient component costs two cost estimates.</p>` },
        { title: 'Counting the circuit runs', html: `<p>Iterations × parameters × 2 (shift) × Hamiltonian terms (or measurement groups) × shots. For 100 iterations, 20 parameters, 10 groups and 1,000 shots: 40 million circuit runs. That is why the round-trip cost of the Quantum-classic split matters so much here.</p>` }
      ],
      dev: [
        'Fix the random seed of the optimizer and log θ and the cost at every step: variational runs are otherwise hard to reproduce.',
        'Start with a simulator and exact expectation values to debug the ansatz; add shot noise, then hardware noise.',
        'Choose the optimizer for noise: SPSA and COBYLA cope with noisy costs better than plain gradient descent.'
      ],
      codes: [
        { title: 'Q#: the whole variational loop, one qubit', fig: M(['q |0⟩'], [[{ q: 0, g: 'Ry θ' }], [{ q: 0, g: 'M' }]], 'The circuit inside EstimateZ', { regions: [{ from: 0, to: 1, label: 'EstimateZ: run 200 times', cls: 'c-green' }] }), code: `import Std.Math.*;
import Std.Convert.*;

// The quantum part: prepare Ry(theta)|0⟩ and estimate <Z> from shots.
operation EstimateZ(theta : Double, shots : Int) : Double {
    mutable plus = 0;
    for _ in 1..shots {
        use q = Qubit();
        Ry(theta, q);
        if MResetZ(q) == Zero { set plus += 1; }
    }
    return IntAsDouble(2 * plus - shots) / IntAsDouble(shots);
}

// The classical part: gradient descent with the parameter-shift rule.
operation Main() : (Double, Double) {
    mutable theta = 0.3;
    for step in 1..30 {
        let gradient = (EstimateZ(theta + PI() / 2.0, 200) - EstimateZ(theta - PI() / 2.0, 200)) / 2.0;
        set theta -= 0.4 * gradient;
    }
    return (theta, EstimateZ(theta, 1000));   // theta near pi, <Z> near -1
}` },
        { title: 'C#: count the cost of a VQA before you start', code: `int iterations = 100, parameters = 20, groups = 10, shots = 1000;
double secondsPerJob = 2.0;        // queue + network + execution, one job per estimate

long runs = (long)iterations * parameters * 2 * groups * shots;
long jobs = (long)iterations * parameters * 2 * groups;
Console.WriteLine($"{runs:N0} circuit runs in {jobs:N0} jobs");
Console.WriteLine($"one job per estimate: {jobs * secondsPerJob / 3600:F1} hours");
Console.WriteLine($"batched per iteration: {iterations * secondsPerJob / 60:F1} minutes");` }
      ],
      myths: [
        ['“Variational algorithms are proven to be faster than classical ones.”', 'There is no general proof. They are heuristics, like neural networks, and their value is tested case by case.'],
        ['“More layers in the ansatz always help.”', 'More layers mean more noise and, for generic ansätze, flatter landscapes (barren plateaus).']
      ],
      keep: [
        'VQA: a short parameterized circuit (ansatz) tuned by a classical optimizer.',
        'The cost is an expectation value estimated from shots; the slope comes from the parameter-shift rule.',
        'Count the runs: iterations × parameters × 2 × terms × shots.',
        'Heuristic, noise-friendly, no guaranteed speedup; beware barren plateaus.'
      ],
      next: 'q-vqe'
    },
    quiz: [
      { q: 'What does the classical side of a VQA do?', options: ['Chooses new angles', 'Runs the circuit', 'Stores the state vector', 'Corrects qubit errors'], answer: 0, explain: 'It is the optimizer.' },
      { q: 'What is the ansatz?', options: ['The parameterized circuit', 'The classical optimizer', 'The final answer', 'The measurement device'], answer: 0, explain: 'The circuit with tunable angles.' },
      { q: 'The parameter-shift rule estimates a slope from the cost at…', options: ['θ + π/2 and θ − π/2', 'θ and 2θ', 'θ only', 'θ + 1 and θ − 1'], answer: 0, explain: '[C(θ + π/2) − C(θ − π/2)] / 2.' },
      { q: 'What happens with very few shots per estimate?', options: ['The steps become noisy', 'The circuit gets deeper', 'The answer becomes exact', 'Nothing changes at all'], answer: 0, explain: 'Each estimate has a large spread.' },
      { q: 'What is a barren plateau?', options: ['A landscape too flat to optimize', 'A qubit that has broken', 'The optimal answer itself', 'A kind of phase oracle'], answer: 0, explain: 'Gradients vanish as circuits grow.' }
    ]
  });
})();
