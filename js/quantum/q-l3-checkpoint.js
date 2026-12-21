(function () {
  DPS.registerPattern({
    id: 'q-l3-checkpoint', section: 'quantum', kind: 'lesson', category: 'Hybrid pattern', level: 3, circle: 3, minutes: 15,
    name: 'Level 3 checkpoint',
    tagline: 'See how the hybrid patterns refine each other, pick the right one for three real projects, and test all of Level 3.',
    lesson: {
      why: `<p>Level 3 showed how today’s quantum computers are actually used: as small accelerators inside classical loops. The six patterns form a family, each one refining another. This page draws the family tree, asks you to choose a pattern for three realistic projects, and ends with a quiz on all of Level 3.</p>`,
      before: ['q-split', 'q-vqa', 'q-qaoa', 'q-kernel'],
      concepts: [
        {
          title: 'The family tree of hybrid patterns',
          picture: `<p>Like class inheritance: a VQE <em>is a</em> variational algorithm, which <em>is a</em> quantum-classic split. Each child adds one decision: which cost, which ansatz, which start.</p>`,
          see: { html: DPS.q.hybridTree + `<p class="small">Solid lines: “refines”. Dashed lines: Warm start can be combined with VQE and QAOA. Click a box to open its lesson. (After Weigold et al. 2021.)</p>` },
          name: `<p>Pattern languages describe these relations explicitly: <dfn>refines</dfn> (a more specific version), <dfn>uses</dfn> (QAOA uses Uniform superposition, VQA uses State preparation) and <dfn>can be combined with</dfn> (Warm start). Reading a quantum paper, you can usually place its method on this tree in a minute.</p>`
        },
        {
          title: 'Choose the pattern',
          picture: `<p>Three teams, three problems. The question is not “which quantum algorithm is best?” but “which pattern fits this problem, on this hardware, against this classical baseline?”</p>`,
          guide: { title: 'How to use this checkpoint (start here)', see: 'Three short project descriptions with three patterns to choose from. Each answer comes with the reason.', play: ['For each project ask: is the goal an energy, a good combinatorial solution, or a classification? Is there a classical solution to start from?', 'Pick a pattern, then read the explanation, even when you were right.'], keep: 'Energies → VQE. Yes/no decisions with a cost → QAOA (warm-started when a heuristic exists). Labeled data → a quantum kernel, compared with classical kernels. All of them → Quantum-classic split.' },
          see: { widget: 'qhybpick' },
          name: `<p>Next, Level 4 turns these patterns into software that runs reliably: error mitigation, circuit cutting, choosing hardware, orchestrating the classical and quantum steps, and estimating resources before you spend them.</p>`
        }
      ],
      hood: [],
      dev: [
        'Write the classical loop so that the QPU, the optimizer and the cost are each replaceable: a simulator for tests, a different optimizer for noisy runs, a different Hamiltonian or graph per problem.',
        'Keep a results log (parameters, costs, shots, device, date) for every run; variational results are only meaningful with their history.'
      ],
      codes: [],
      myths: [],
      keep: [
        'Quantum-classic split is the parent of every hybrid pattern.',
        'VQA: a classical optimizer tunes a short circuit. VQE and QAOA are VQAs for energies and for optimization.',
        'Warm start: begin from a classical or earlier solution. QKE: the QPU only estimates similarities.',
        'All are heuristics on today’s hardware; always compare with the classical baseline.'
      ],
      next: null
    },
    quiz: [
      { q: 'Which pattern is the parent of all hybrid patterns?', options: ['Quantum-classic split', 'Amplitude encoding', 'Uncompute', 'Grover search'], answer: 0, explain: 'Every hybrid pattern refines it.' },
      { q: 'In a VQA, who updates the circuit’s angles?', options: ['A classical optimizer', 'The QPU itself', 'A quantum oracle', 'Nobody: they are fixed'], answer: 0, explain: 'The CPU side of the loop.' },
      { q: 'What does the parameter-shift rule give?', options: ['The slope of the cost', 'The best ansatz', 'The number of shots', 'The ground state'], answer: 0, explain: 'From two cost estimates.' },
      { q: 'VQE minimizes…', options: ['The energy ⟨ψ(θ)|H|ψ(θ)⟩', 'The number of qubits', 'The kernel matrix', 'The circuit depth'], answer: 0, explain: 'Its minimum bounds the ground energy.' },
      { q: 'QAOA alternates which two layers?', options: ['A cost layer and a mixer', 'Two H layers', 'A QFT and its inverse', 'An oracle and a measurement'], answer: 0, explain: 'C(γ) and B(β).' },
      { q: 'What does ε control in warm-start QAOA?', options: ['How much the classical answer is trusted', 'The number of QAOA layers', 'The number of shots per run', 'The size of the graph'], answer: 0, explain: 'ε = 0.5 means not at all.' },
      { q: 'Which part of a quantum kernel method is classical?', options: ['Training the SVM', 'Estimating overlaps', 'Running the feature map', 'Applying the CNOTs'], answer: 0, explain: 'The QPU only fills in the kernel matrix.' },
      { q: 'Why batch many circuits into one QPU job?', options: ['Round trips have high latency', 'Batching adds qubits', 'It removes all noise', 'QPUs need it for Q#'], answer: 0, explain: 'Queues and networks dominate the time.' }
    ]
  });
})();
