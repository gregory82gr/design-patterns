(function () {
  const M = DPS.q.miniCircuit;
  const MAP = [
    ['Initialization', 'q-initialization', ['●', '●', '●', '●']],
    ['Uniform superposition', 'q-uniform', ['●', '●', '●', '●']],
    ['Creating entanglement', 'q-entangle', ['', '', '', '']],
    ['Oracle', 'q-oracle', ['●', '●', '●', '●']],
    ['Function table', 'q-function-table', ['', '●', '', '●']],
    ['Uncompute', 'q-uncompute', ['', '', '○', '●']],
    ['Phase shift', 'q-phase-shift', ['●', '●', '●', '●']],
    ['Amplitude amplification', 'q-amplification', ['', '', '●', '']],
    ['Quantum Fourier transform', 'q-qft', ['', '', '', '●']],
    ['Speedup via verifying', 'q-verify', ['', '', '●', '●']]
  ];
  const mapTable = `<div class="table-scroll"><table class="notation q-pmap"><thead><tr><th>Pattern</th><th>Deutsch</th><th>Deutsch–Jozsa</th><th>Grover</th><th>Shor</th></tr></thead><tbody>${MAP.map(([n, id, c]) => `<tr><td><a href="#/quantum/${id}">${n}</a></td>${c.map(x => `<td class="q-dot">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="muted small">● used, ○ used when the oracle needs helper qubits. Creating entanglement is used directly by teleportation and error correction; inside these algorithms, entanglement appears as a side effect of the oracle and the controlled gates.</p>`;
  DPS.registerPattern({
    id: 'q-l1-checkpoint', section: 'quantum', kind: 'lesson', category: 'Algorithm pattern', level: 1, circle: 3, minutes: 20,
    name: 'Level 1 checkpoint',
    tagline: 'Assemble Deutsch–Jozsa and Grover from the patterns, see which pattern every famous algorithm uses, and test all of Level 1.',
    lesson: {
      why: `<p>Level 1 gave names to ten building blocks: nine patterns from Leymann’s pattern language and the quantum Fourier transform. (The tenth Leymann pattern, Quantum-classic split, opens Level 3.) The test of a pattern language is whether you can <em>build</em> with it: read a famous algorithm and name its parts, or start from a problem and pick the parts you need. This page does both, then quizzes all of Level 1.</p>`,
      before: ['q-uniform', 'q-oracle', 'q-amplification', 'q-qft'],
      concepts: [
        {
          title: 'Which patterns make which algorithm',
          picture: `<p>Recipes in a cookbook share techniques: whisking, folding, reducing. Once you know the techniques, a new recipe is a list of familiar steps. Quantum algorithms are recipes; the patterns are the techniques.</p>`,
          see: { html: mapTable },
          name: `<p>Four algorithms, ten patterns. Notice the common spine: <b>Initialization → Uniform superposition → Oracle with a phase shift → an interference step</b>. The interference step is what distinguishes them: one H layer (Deutsch–Jozsa), repeated diffusion (Grover), or the QFT (Shor).</p>`
        },
        {
          title: 'Build it: Deutsch–Jozsa',
          picture: `<p>A bag of 8 coins that are either all the same, or exactly half heads and half tails. Classically you may need to look at 5 coins to be sure. With the patterns of Level 1, one look at all of them in superposition is enough.</p>`,
          guide: { title: 'How to read this assembly (start here)', see: 'Deutsch–Jozsa on three qubits: H on every qubit (Uniform superposition), a phase oracle for the hidden f (Oracle + Phase shift), H on every qubit again (interference), measure.', play: ['Pick <b>constant 0</b> or <b>constant 1</b>: after the oracle all signs are equal (or all flipped), and 000 comes out with 100%.', 'Pick any <b>balanced</b> function: half the signs are flipped, and 000 never comes out.', 'For each pattern in the circuit, say its name and what would break without it.'], keep: 'Three patterns and one oracle call answer a question that classically needs up to 5 calls (2ⁿ⁻¹ + 1 in general). It is a toy problem, but the shape is the same as in every real algorithm.' },
          see: { html: `<div class="q-mini">${M(['x0 |0⟩', 'x1 |0⟩', 'x2 |0⟩'], [[0, 1, 2].map(q => ({ q, g: 'H' })), [{ box: 'O_f', from: 0, to: 2, cls: 'or' }], [0, 1, 2].map(q => ({ q, g: 'H' })), [0, 1, 2].map(q => ({ q, g: 'M' }))], 'Deutsch–Jozsa', { regions: [{ from: 0, to: 0, label: 'Uniform', cls: 'c-amber' }, { from: 1, to: 1, label: 'Oracle + Phase shift', cls: 'c-green' }, { from: 2, to: 3, label: 'Interfere, read', cls: 'c-blue' }] })}</div>`, widget: 'qdj' },
          name: `<p><dfn>Deutsch–Jozsa</dfn> (1992) decides whether a function on n bits is constant or balanced with one oracle call. It was the first exponential separation between quantum and deterministic classical algorithms, though a randomized classical algorithm can answer with high confidence in a few calls.</p>`
        },
        {
          title: 'Build it: Grover on 16 items',
          picture: `<p>The same search as before, with a bigger haystack. Predict the best number of steps before you start: (π/4)·√16 ≈ 3.</p>`,
          guide: { see: 'The Grover widget on 16 items (4 qubits).', play: ['Press <b>Whole step</b> three times: the marked item reaches about 96%.', 'Name each part as you go: the oracle (Oracle + Phase shift), the diffusion (Amplitude amplification), and the final check you would run (Speedup via verifying).'], keep: 'Twice as many qubits as a 4-item search, but only three steps. The √N rule in action.' },
          see: { widget: 'qgrover', opts: { n: 4 } },
          name: `<p>In a real program, the oracle would check a constraint (for example a Sudoku rule) with reversible gates and helper qubits (Uncompute), and the found item would be checked classically before it is used.</p>`
        }
      ],
      hood: [],
      dev: [
        'When you read a quantum paper or library, look for the spine: preparation, superposition, oracle, interference, measurement, classical check. Naming the parts makes unfamiliar code readable.',
        'Level 2 starts where Initialization got hard: how to load real data (numbers, vectors) into qubits without losing the speedup.'
      ],
      codes: [
        { title: 'Q#: Deutsch–Jozsa assembled from the patterns', fig: M(['x0', 'x1', 'x2'], [[0, 1, 2].map(q => ({ q, g: 'H' })), [{ q: 0, g: 'Z' }, { q: 2, g: 'Z' }], [0, 1, 2].map(q => ({ q, g: 'H' })), [0, 1, 2].map(q => ({ q, g: 'M' }))], 'Deutsch–Jozsa with f = x0 XOR x2', { regions: [{ from: 1, to: 1, label: 'Oracle', cls: 'c-green' }] }), code: `// Balanced: f(x) = x0 XOR x2, as a phase oracle.
operation Oracle(x : Qubit[]) : Unit {
    Z(x[0]);
    Z(x[2]);
}

operation Main() : Bool {
    use x = Qubit[3];
    ApplyToEach(H, x);
    Oracle(x);
    ApplyToEach(H, x);
    let r = MResetEachZ(x);
    return r == [Zero, Zero, Zero];   // true: constant, false: balanced
}` }
      ],
      myths: [],
      keep: [
        'Ten patterns: Initialization, Uniform superposition, Creating entanglement, Oracle, Function table, Uncompute, Phase shift, Amplitude amplification, QFT, Speedup via verifying.',
        'Common spine: prepare → superpose → oracle with phase → interfere → measure → check.',
        'The interference step makes the difference: H layer, diffusion, or QFT.',
        'Next: Level 2 asks how to load real data into qubits.'
      ],
      next: null
    },
    quiz: [
      { q: 'Which pattern turns |00…0⟩ into a chosen start state?', options: ['Initialization', 'Uncompute', 'Function table', 'Speedup via verifying'], answer: 0, explain: 'It is the Prepare step.' },
      { q: 'Which gates create a uniform superposition of n qubits?', options: ['One H per qubit', 'One CNOT per pair', 'X on every qubit', 'A QFT'], answer: 0, explain: 'H⊗n, n gates.' },
      { q: 'Which recipe makes a GHZ state?', options: ['H on one qubit, then a chain of CNOTs', 'H on every qubit at the same time', 'X on every qubit, then measure', 'A QFT on all qubits, then measure'], answer: 0, explain: 'Creating entanglement.' },
      { q: 'What does a phase oracle do?', options: ['Flips the sign of good inputs', 'Measures good inputs', 'Deletes bad inputs', 'Copies inputs'], answer: 0, explain: '(−1)^f(x).' },
      { q: 'After the function table, measuring right away gives…', options: ['One random row of the table', 'The whole table at once', 'The sum of all values of f', 'Nothing at all'], answer: 0, explain: 'Only one row can be read.' },
      { q: 'Why are helper qubits uncomputed?', options: ['Leftover values spoil interference', 'To save electricity', 'Q# forbids helpers', 'To speed up measurement'], answer: 0, explain: 'Garbage entangles them with the data.' },
      { q: 'What makes phase kickback work?', options: ['The target qubit is in |−⟩', 'The target is measured', 'The control is in |1⟩', 'A QFT before it'], answer: 0, explain: 'X|−⟩ = −|−⟩.' },
      { q: 'About how many Grover steps are best for 64 items, one marked?', options: ['6', '32', '64', '1'], answer: 0, explain: '(π/4)·√64 ≈ 6.3, so 6.' },
      { q: 'What does the QFT turn a period r in the amplitudes into?', options: ['Peaks at multiples of 2ⁿ/r', 'A single 0 on every qubit', 'Random noise everywhere', 'A Bell state on two qubits'], answer: 0, explain: 'That is period finding.' },
      { q: 'In Speedup via verifying, who checks the candidate?', options: ['A classical computer', 'A second QPU', 'Nobody', 'The oracle, by measuring'], answer: 0, explain: 'Classical checks are fast and certain.' },
      { q: 'What distinguishes Grover from Deutsch–Jozsa?', options: ['The interference step', 'The first H layer', 'The use of an oracle', 'The measurement'], answer: 0, explain: 'Repeated diffusion versus one H layer.' }
    ]
  });
})();
