(function () {
  DPS.registerPattern({
    id: 'q-checkpoint', section: 'quantum', kind: 'lesson', category: 'Foundations', level: 0, circle: 3, minutes: 18,
    name: 'Level 0 checkpoint',
    tagline: 'Follow one quantum program from the first qubit to the last measurement, then test everything from Level 0.',
    lesson: {
      why: `<p>You now know every ingredient a quantum algorithm uses. This page puts them together in one program, shows which circle taught each step, and ends with a quiz on all of Level 0. If something feels shaky, the links take you back to the lesson.</p>`,
      before: ['q-bits', 'q-entanglement', 'q-interference', 'q-noise'],
      concepts: [
        {
          title: 'The shape of every quantum program',
          picture: `<p>A recipe always has the same shape: get the ingredients, mix, cook, serve. Quantum programs too: prepare qubits, spread them over many possibilities, link them, make the paths interfere, measure, and repeat for statistics.</p>`,
          see: { figure: DPS.q.figs.journey },
          name: `<p>This skeleton, <em>prepare → superpose → entangle → interfere → measure → repeat</em>, is what the patterns of Level 1 fill in. Each pattern is a named, reusable way to do one of these steps well.</p>`
        },
        {
          title: 'One program, three qubits',
          picture: `<p>A three-person relay: the first runner flips a coin, the second copies what the first did, the third copies the second. On paper all three end up the same. With qubits the coin is never decided until the end, and all three still agree.</p>`,
          guide: { title: 'How to follow this program (start here)', see: 'The circuit builder with three qubits, loaded with the GHZ program: H on q0, then CNOT from q0 to q1, then CNOT from q1 to q2.', play: ['Move the slider to <i>start</i>, then 1, 2 and 3. Say out loud what each step does before you look at the bars.', 'Press <b>Measure 1,000 times</b>: only |000⟩ and |111⟩.', 'Press <b>Phase flip, then interfere</b>: a Z and three H gates are added. Step through and find the steps where amplitudes cancel.', 'Change any gate and predict the new bars before you look.'], keep: 'You can now read a circuit, predict its amplitudes step by step, explain which answers can appear and why, and say what noise would do to it. That is Level 0.' },
          see: { widget: 'qcircuit', opts: { preset: 'GHZ (3 qubits)', presets: { 'GHZ (3 qubits)': { n: 3, g: [['H', '', ''], ['C', '', ''], ['', 'C', '']] }, 'Phase flip, then interfere': { n: 3, g: [['H', '', ''], ['C', '', ''], ['', 'C', ''], ['Z', '', ''], ['H', 'H', 'H']] }, 'All 8 at once': { n: 3, g: [['H', 'H', 'H']] } } } },
          name: `<p>The state <code>0.71|000⟩ + 0.71|111⟩</code> is a <dfn>GHZ state</dfn> (Greenberger–Horne–Zeilinger), entanglement of three or more qubits. It is used to test hardware, because noise quickly shows up as answers other than 000 and 111.</p>`
        },
        {
          title: 'The Level 0 map',
          picture: `<p>Before a long hike you look at the whole map once more. Here is the map of what you learned, circle by circle. Tap a circle to read what it held.</p>`,
          see: { figure: DPS.q.figs.circles },
          name: `<p>Next comes <b>Level 1: algorithm patterns</b>. Each pattern will be taught the same way, picture, see, name, with the circuit, the Q# code and a C# simulation, and its place in the skeleton above.</p>`
        }
      ],
      hood: [],
      dev: [
        'You can already run every program in Level 0 on your machine: install the QDK extension in VS Code and press Run above <code>operation Main()</code>, or use the <code>qdk</code> Python package.',
        'The C# snippets in these lessons are the start of Lab 5, a small state-vector simulator that you will grow sprint by sprint with tests.'
      ],
      codes: [
        { title: 'Q#: the GHZ program, with 1,000 shots counted', fig: DPS.q.miniCircuit(['q0 |0⟩', 'q1 |0⟩', 'q2 |0⟩'], [[{ q: 0, g: 'H' }], [{ c: 0, t: 1 }], [{ c: 1, t: 2 }], [0, 1, 2].map(q => ({ q, g: 'M' }))], 'The GHZ circuit, repeated 1,000 times', { regions: [{ from: 0, to: 0, label: 'superpose', cls: 'c-amber' }, { from: 1, to: 2, label: 'entangle', cls: 'c-green' }, { from: 3, to: 3, label: 'measure', cls: 'c-violet' }] }), code: `operation Main() : Int {
    mutable agree = 0;
    for _ in 1..1000 {
        use qs = Qubit[3];
        H(qs[0]);
        CNOT(qs[0], qs[1]);
        CNOT(qs[1], qs[2]);
        let r = MResetEachZ(qs);
        if r[0] == r[1] and r[1] == r[2] {
            set agree += 1;
        }
    }
    return agree;   // 1000 on a perfect simulator
}` }
      ],
      myths: [],
      keep: [
        '<b>Circle 0:</b> a qubit is an arrow; amplitude squared is the chance; measurement gives one answer and collapses; gates are reversible rotations; phase is invisible but steers.',
        '<b>Circle 1:</b> n qubits need 2ⁿ amplitudes; H plus CNOT entangles; entangled results are linked but individually random.',
        '<b>Circle 2:</b> circuits are read left to right; amplitudes add as arrows and can cancel: interference is the engine of every algorithm.',
        '<b>Circle 3:</b> noise compounds with every gate; error correction builds logical qubits; quantum helps a few kinds of problems a lot and most not at all.'
      ],
      next: null
    },
    quiz: [
      { q: 'A qubit has amplitudes 0.8 for |0⟩ and −0.6 for |1⟩. What is the chance of 1?', options: ['36%', '60%', '−36%', '64%'], answer: 0, explain: '(−0.6)² = 0.36. The sign disappears when squared.' },
      { q: 'You measure a qubit, get 0, and measure it again. What happens?', options: ['You get 0 again', 'You get 1', '50/50', 'The qubit is destroyed'], answer: 0, explain: 'The first measurement collapsed it to |0⟩.' },
      { q: 'Which gate turns |0⟩ into an even split?', options: ['H', 'X', 'Z', 'CNOT'], answer: 0, explain: 'The Hadamard gate makes |+⟩.' },
      { q: 'On the Bloch sphere, what does the height of the arrow decide?', options: ['The chances of 0 and 1', 'The phase of the state', 'The number of qubits', 'How much noise there is'], answer: 0, explain: 'North pole 100% zero, equator 50/50, south pole 100% one.' },
      { q: 'How many amplitudes describe 10 qubits?', options: ['1,024', '10', '100', '2,048'], answer: 0, explain: '2¹⁰ = 1,024.' },
      { q: 'After H on q0 and CNOT from q0 to q1, which results can appear?', options: ['00 and 11 only', 'All four', '01 and 10 only', '00 only'], answer: 0, explain: 'That is a Bell pair: the two qubits always agree.' },
      { q: 'Two paths reach an answer with amplitudes 0.5 and 0.5. Its chance is…', options: ['100%', '50%', '25%', '0%'], answer: 0, explain: 'Add the arrows: 1. Square: 1 = 100%. Constructive interference.' },
      { q: 'What makes a quantum algorithm fast?', options: ['Interference that makes the right answer likely', 'Reading out all the answers at once', 'Copying qubits so they can be read twice', 'Measuring very often during the run'], answer: 0, explain: 'Superposition alone gives random answers; interference shapes the chances.' },
      { q: 'Why can today’s machines run only short circuits?', options: ['Every gate adds a small error, and errors compound', 'The qubits run out of memory after a while', 'Long circuits are not allowed by Q#', 'Measuring the result takes too long'], answer: 0, explain: 'The chance of a clean run falls exponentially with the number of gates.' },
      { q: 'For which task is a big quantum speedup known?', options: ['Factoring large numbers (Shor)', 'Sorting a list', 'Rendering a web page', 'Compressing a file'], answer: 0, explain: 'Shor’s algorithm gives an exponential speedup; the others are classical tasks.' }
    ]
  });
})();
