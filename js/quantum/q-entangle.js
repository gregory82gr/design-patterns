(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-entangle', section: 'quantum', kind: 'lesson', category: 'Algorithm pattern', level: 1, circle: 0, minutes: 14,
    name: 'Creating entanglement',
    tagline: 'H on one qubit, then a chain of CNOTs: the standard recipe for linking qubits on purpose.',
    lesson: {
      why: `<p>Level 0 showed that entanglement is needed for any real quantum speedup. As a pattern, the question is practical: how do you create exactly the entangled state you need, with few gates and in a way others recognize? The answer is a short, reusable recipe, and four famous states to build with it.</p>`,
      before: ['q-entanglement', 'q-uniform'],
      pattern: {
        name: 'Creating Entanglement',
        intent: 'Make several qubits share one state, so that their measurement results are linked, using one H and a chain of CNOTs.',
        figure: M(['q0 |0⟩', 'q1 |0⟩', 'q2 |0⟩', 'q3 |0⟩'], [[{ q: 0, g: 'H' }], [{ c: 0, t: 1 }], [{ c: 1, t: 2 }], [{ c: 2, t: 3 }]], 'H on q0, then a chain of CNOTs', { regions: [{ from: 0, to: 3, label: 'Creating Entanglement (GHZ)', cls: 'c-amber' }] }),
        figureCaption: 'The GHZ recipe for four qubits: one H, then each qubit controls a CNOT on the next. Depth grows with n; a tree of CNOTs reduces it to about log₂ n.',
        stages: ['entangle'],
        problem: 'An algorithm or protocol needs qubits whose results depend on each other (for teleportation, error correction, sensing or as an input state), but qubits start independent.',
        solution: 'Put one qubit in superposition with H, then copy its “undecided bit” into the others with CNOTs. Single-qubit X and Z gates before or after choose which of the related states you get.',
        when: 'Teleportation and superdense coding, error-correction codes, GHZ states for testing hardware, and as a building block inside larger algorithms.',
        consequences: 'CNOTs are the noisiest gates, so long chains suffer. On hardware where qubits connect only to neighbors, extra SWAPs may be needed.',
        known: 'Bell pairs in teleportation and quantum networks; GHZ states for benchmarks and quantum sensing; the encoding circuits of error-correcting codes.',
        related: ['q-uniform', 'q-initialization', 'q-function-table']
      },
      concepts: [
        {
          title: 'One recipe, four Bell states',
          picture: `<p>A cookie recipe with one twist at the end: a pinch of salt or not, a sprinkle of cocoa or not. Four cookies from one recipe. H plus CNOT is the recipe; an X or a Z added at the start is the twist, and gives the four Bell states.</p>`,
          guide: { see: 'The circuit builder loaded with the Bell recipe. The examples add an X on q1 or a Z on q0 to get the other three Bell states, and the GHZ example extends the chain to three qubits.', play: ['Load <b>Φ+</b> and press Measure: only 00 and 11.', 'Load <b>Ψ+</b> (X on q1 first): only 01 and 10, the qubits always disagree.', 'Load <b>Φ−</b>: the same chances as Φ+, but the |11⟩ bar is red (negative).', 'Load <b>GHZ (3 qubits)</b>: 000 and 111.'], keep: 'A single recipe gives the whole family. The extra X chooses agree/disagree; the extra Z chooses the sign between the two parts, invisible in chances but not to later gates.' },
          see: { widget: 'qcircuit', opts: { preset: 'Φ+ = (|00⟩ + |11⟩)/√2', presets: { 'Φ+ = (|00⟩ + |11⟩)/√2': { n: 2, g: [['H', ''], ['C', '']] }, 'Φ− (Z first)': { n: 2, g: [['H', ''], ['Z', ''], ['C', '']] }, 'Ψ+ (X on q1)': { n: 2, g: [['H', 'X'], ['C', '']] }, 'Ψ− (Z and X)': { n: 2, g: [['H', 'X'], ['Z', ''], ['C', '']] }, 'GHZ (3 qubits)': { n: 3, g: [['H', '', ''], ['C', '', ''], ['', 'C', '']] } } } },
          name: `<p>The four <dfn>Bell states</dfn> Φ+, Φ−, Ψ+ and Ψ− are the maximally entangled states of two qubits. The <dfn>GHZ state</dfn> extends Φ+ to n qubits: (|00…0⟩ + |11…1⟩)/√2.</p>`
        },
        {
          title: 'Chains and trees',
          picture: `<p>Spreading news in a village: one person tells the next, who tells the next, takes as many rounds as there are people. If everyone who knows tells someone new each round, the news doubles every round. CNOT chains and CNOT trees are the same two strategies.</p>`,
          see: { html: `<div class="q-compare"><div><h4>Chain (depth n)</h4><div class="q-mini">${M(['q0', 'q1', 'q2', 'q3'], [[{ q: 0, g: 'H' }], [{ c: 0, t: 1 }], [{ c: 1, t: 2 }], [{ c: 2, t: 3 }]], 'A chain of CNOTs')}</div></div><div><h4>Tree (depth about log₂ n)</h4><div class="q-mini">${M(['q0', 'q1', 'q2', 'q3'], [[{ q: 0, g: 'H' }], [{ c: 0, t: 2 }], [{ c: 0, t: 1 }, { c: 2, t: 3 }]], 'A tree of CNOTs')}</div></div></div>
<p class="small">Both make the same GHZ state. On the right, the last two CNOTs run in the same time step, so the circuit is shallower and has less time to pick up noise.</p>` },
          name: `<p>Circuit <dfn>depth</dfn> matters more than gate count on noisy hardware. Re-arranging the same CNOTs as a tree is a typical optimization that this pattern allows, as long as the hardware connects the right qubits.</p>`
        }
      ],
      hood: [{ title: 'The four Bell states', html: `<p>Φ± = (|00⟩ ± |11⟩)/√2 and Ψ± = (|01⟩ ± |10⟩)/√2. Measuring in the Bell basis (CNOT, then H, then measure both) tells the four apart; teleportation and superdense coding rely on it.</p>` }],
      dev: [
        'Wrap the recipe in an operation marked <code>is Adj</code>, so Q# can generate its inverse and you can “unentangle” later with <code>Adjoint PrepareGhz(qs)</code>.',
        'Check entangling circuits on a simulator with noise: GHZ states are a standard hardware test, because errors show up as results other than all zeros or all ones.'
      ],
      codes: [
        { title: 'Q#: a GHZ state of any size', fig: M(['q0 |0⟩', 'q1 |0⟩', 'q2 |0⟩', 'q3 |0⟩'], [[{ q: 0, g: 'H' }], [{ c: 0, t: 1 }], [{ c: 1, t: 2 }], [{ c: 2, t: 3 }], [0, 1, 2, 3].map(q => ({ q, g: 'M' }))], 'GHZ on four qubits'), code: `operation PrepareGhz(qs : Qubit[]) : Unit is Adj {
    H(qs[0]);
    for i in 1..Length(qs) - 1 {
        CNOT(qs[i - 1], qs[i]);
    }
}

operation Main() : Result[] {
    use qs = Qubit[4];
    PrepareGhz(qs);             // 0.71|0000⟩ + 0.71|1111⟩
    return MResetEachZ(qs);     // all Zero or all One
}` }
      ],
      myths: [
        ['“H on every qubit entangles them.”', 'No: H on each qubit gives a product state (Uniform Superposition). Entanglement needs a two-qubit gate such as CNOT.'],
        ['“More entanglement is always better.”', 'Algorithms need the right entanglement at the right time. Extra CNOTs mostly add noise.']
      ],
      keep: [
        'Recipe: H on one qubit, then CNOTs from it (chain or tree).',
        'X and Z at the start choose among the four Bell states.',
        'GHZ = the same recipe on n qubits; a tree keeps it shallow.',
        'Mark the operation <code>is Adj</code> so it can be undone.'
      ],
      next: 'q-oracle'
    },
    quiz: [
      { q: 'Which circuit makes a Bell pair from |00⟩?', options: ['H on q0, then CNOT q0→q1', 'H on both qubits', 'X on both qubits', 'CNOT, then H on q1'], answer: 0, explain: 'H gives the superposition, CNOT links the second qubit to it.' },
      { q: 'An X on q1 before the recipe gives which kind of results?', options: ['The qubits always disagree', 'The qubits always agree', 'All four results equally often', 'Only 11, every time'], answer: 0, explain: 'That is Ψ+: 01 or 10.' },
      { q: 'Why build a GHZ state with a CNOT tree instead of a chain?', options: ['Smaller depth, so less time for noise', 'Fewer qubits', 'It gives a different state', 'Chains are not allowed'], answer: 0, explain: 'Same state, CNOTs in parallel.' },
      { q: 'Does H on every qubit create entanglement?', options: ['No, it gives a product state', 'Yes, always', 'Only with 3 or more qubits', 'Only on hardware'], answer: 0, explain: 'Entanglement needs a two-qubit gate.' },
      { q: 'Why mark PrepareGhz with “is Adj” in Q#?', options: ['So Q# can generate its inverse', 'So it runs faster', 'So it can measure', 'So it uses fewer qubits'], answer: 0, explain: 'The adjoint undoes the preparation.' }
    ]
  });
})();
