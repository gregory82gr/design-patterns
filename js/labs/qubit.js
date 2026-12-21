/* LABS, project 5: Qubit lab, a quantum simulator in C# (advanced, quantum). Five sprints from a notebook port
   with real numbers to a tested state-vector simulator with circuits, algorithm modules, noise and a hybrid loop. */
(function () {
  const { cls, line, note, G } = DPS.uk;
  const base = { section: 'labs', category: 'Advanced' };
  const S = (n, slug, extra) => Object.assign({ proj: 'qubit', n, prefix: 'QubitLab', folder: `labs/05-qubit/sprint-${n}-${slug}` }, extra);
  const prereq = 'Uses the Quantum Patterns section. Each chip above is a lesson or a pattern; read it first if the idea is new to you.';

  /* ================= Project page ================= */
  const overview =
    G('nb', cls('nb', 20, 20, 240, 'QuantumSim', ['the notebook API, kept'], null, { stereo: 'adapter' }) +
      line(140, 84, 140, 130, { end: 'open', dash: true })) +
    G('gate', cls('gate', 20, 130, 240, 'Gate, Gates', ['2\u00D72 complex matrices', 'X Y Z H S T, rotations'], null, { stereo: 'sprint 1', c: 'c-green' })) +
    G('sv', cls('sv', 300, 130, 260, 'StateVector', ['2\u207F amplitudes', 'Apply, ApplyControlled, Measure'], null, { stereo: 'sprint 2', c: 'c-green' }) +
      line(260, 170, 300, 170, { end: 'open' })) +
    G('circ', cls('circ', 300, 20, 260, 'Circuit, CircuitBuilder', ['instructions as data', 'Inverse, Then, stats, diagram'], null, { stereo: 'sprint 3', c: 'c-amber' }) +
      line(430, 84, 430, 130, { end: 'open', dash: true })) +
    G('pat', cls('pat', 600, 20, 290, 'QuantumPatterns', ['Uniform, Oracle, Diffusion', 'Grover, Deutsch\u2013Jozsa'], null, { stereo: 'sprint 4', c: 'c-amber' }) +
      line(600, 52, 560, 52, { end: 'open' })) +
    G('be', cls('be', 600, 130, 290, 'IQuantumBackend', ['Simulator, + ReadoutNoise', 'ReadoutMitigator'], null, { stereo: 'sprint 5', c: 'c-violet' }) +
      line(600, 170, 560, 170, { end: 'open', dash: true })) +
    G('loop', cls('loop', 600, 250, 290, 'VariationalLoop', ['parameter shift, shots', 'works through the noise'], null, { stereo: 'sprint 5', c: 'c-violet' }) +
      line(745, 250, 745, 214, { end: 'open' })) +
    G('rules', note('rules', 20, 260, 540, 'Every number in the simulator is checked by a test against the physics:\nprobabilities add up to 1, inverses undo, Grover finds its item.\nRandomness comes in through an interface, so every test is exact.'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'lab-qsim', kind: 'labproject', name: 'Qubit lab: the project',
    tagline: 'Grow a state-vector simulator with tests: one qubit, many qubits, circuits as data, Grover, noise and a hybrid loop.',
    project: {
      story: `<p>Qubit lab is a small university spin-off that teaches quantum computing to software engineers. Its course examples run on cloud simulators today, which is slow, needs accounts, and can’t be tested in CI. The team wants its own simulator in C#: small, exact, fast enough for twenty qubits, and covered by tests that check the physics.</p>
<p>The only code that exists is a port of an intern’s Python notebook: one qubit, real numbers, gates in a switch, and a measurement that prints to the console. You are the developer who grows it into a real tool in five sprints, using the ideas of the Quantum Patterns section (and the design patterns of the first sections) as you go.</p>
<p>Every test is exact. Randomness enters through one interface, <code>IRandomSource</code>, and tests pass a fixed or seeded source. That is the first lesson of the project: <b>a quantum simulator is ordinary, deterministic code around a random number</b>, and it can be tested like any other code.</p>`,
      cast: [
        ['Mira (physicist, course lead)', 'Knows the math and every place where the notebook is wrong. Writes most tickets.'],
        ['Jonas (QA engineer)', 'Wants every test to give the same result on every machine, every time.'],
        ['Lena (product)', 'Wants the course pages to draw circuits, show histograms and run Grover live.'],
        ['You', 'Developer. You know C# and the earlier labs, and you have read Quantum Levels 0 to 4 (or will, as each sprint links them).']
      ],
      start: `<p>One class, <code>QuantumSim</code>, with two public <code>double</code> fields for the amplitudes. Gates are cases in a <code>switch</code>; the S gate is “skipped for now” because it needs an <i>i</i>; an unknown gate prints a line and carries on; <code>Measure()</code> creates a new <code>Random</code> every time and prints the result.</p>
<p>Seven characterization tests record what it does today, including a bug: <code>Known_bug_S_gate_does_nothing</code>. You fix it in sprint 1, and you change that test on purpose, with a comment that names the ticket.</p>`,
      figure: { title: 'Where the project ends', w: 910, h: 330, svg: overview, parts: {
        nb: ['QuantumSim', 'The old notebook API stays, as a thin adapter, so the existing course examples keep running.'],
        gate: ['Gates', 'Every one-qubit gate as a complex 2\u00D72 matrix, with its adjoint and a unitarity check.'],
        sv: ['StateVector', 'n qubits as 2\u207F complex amplitudes. Gates update pairs of amplitudes in place; no big matrix is ever built.'],
        circ: ['Circuits', 'A circuit is a value: built step by step, inverted, joined, drawn and counted.'],
        pat: ['QuantumPatterns', 'The algorithm patterns of Level 1 as quantum modules that generate circuits from their inputs.'],
        be: ['Backends', 'Anything that runs a circuit and returns counts. Noise is a decorator; mitigation undoes it.'],
        loop: ['VariationalLoop', 'A hybrid module: a classical optimizer tunes a circuit through any backend.'],
        rules: ['The rule of the project', 'Physics as tests: every sprint adds facts the simulator must respect.'] } },
      howto: `<p>The same rhythm as the other labs (Brief, Diagnose, Design, Refactor, Tests, Reflect), with two differences:</p>
<ul>
<li><b>The tests are physics.</b> Many spec tests state facts from the Quantum Patterns lessons: S\u00B7S = Z, a Bell pair always agrees, Grover overshoots, a circuit followed by its inverse does nothing. If a test fails, the lesson behind it usually explains why.</li>
<li><b>Each sprint links its lessons.</b> The chips under “You will practice” open the quantum lessons and the design patterns the sprint needs.</li>
</ul>
<p>Optional: once a sprint is green, run the same circuit in Q# (the lessons have the code) and compare the numbers. They agree, including the order of the qubits.</p>`,
      shock: `<ul>
<li><b>Sprint 1</b>: one missing <i>i</i> breaks half of the course. Real numbers can’t describe a qubit, and a <code>new Random()</code> can’t be tested.</li>
<li><b>Sprint 2</b>: the textbook way to add qubits (a 2\u207F \u00D7 2\u207F matrix per gate) needs 16 terabytes at 20 qubits. The same math, done in place, needs 16 MB.</li>
<li><b>Sprint 3</b>: Lena can’t draw code. As long as a circuit is a list of method calls, nothing can inspect, invert or count it.</li>
<li><b>Sprint 4</b>: Grover works, then gets <em>worse</em> with more rounds. And the new oracle step forces you to touch every visitor: the price of the Visitor pattern, paid in full.</li>
<li><b>Sprint 5</b>: the first “real device” run gives a Bell pair that disagrees, and the hybrid loop stops at \u22120.8 instead of \u22121. Nothing in the algorithm is wrong.</li>
</ul>`
    }
  }));

  /* ================= Sprint 1: One honest qubit ================= */
  const s1 =
    G('nb', cls('nb', 20, 20, 250, 'QuantumSim', ['- qubit : OneQubit', '- random : IRandomSource'], ['+ Apply(name)', '+ Measure() : int'], { stereo: 'adapter, kept' }) +
      line(145, 128, 145, 180, { end: 'open', label: 'delegates', lx: 152, ly: 160, la: 'start' })) +
    G('q', cls('q', 20, 180, 250, 'OneQubit', ['+ Zero, One : Complex'], ['+ Apply(Gate)', '+ Probability(result)', '+ Measure(IRandomSource) : int'], { c: 'c-green' }) +
      line(270, 220, 340, 220, { end: 'open' }) + line(270, 290, 600, 290, { end: 'open', dash: true })) +
    G('gate', cls('gate', 340, 160, 230, 'Gate', ['+ Name', '+ M00, M01, M10, M11 : Complex'], ['+ Adjoint() : Gate', '+ IsUnitary() : bool'], { stereo: 'record', c: 'c-green' })) +
    G('gates', cls('gates', 340, 20, 230, 'Gates', ['X, Y, Z, H, S, T'], ['_+ Rx, Ry, Rz(theta)', '_+ ByName(name)'], { stereo: 'static' }) +
      line(455, 116, 455, 160, { end: 'open', dash: true })) +
    G('rnd', cls('rnd', 600, 220, 290, 'IRandomSource', null, ['+ NextDouble() : double'], { stereo: 'interface' })) +
    G('impl', note('impl', 610, 20, 280, 'SeededRandom: repeatable\nSystemRandom: for real use\nFixedRandom (tests): the numbers\nyou give it, in order'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'qsim-1', kind: 'sprint', name: 'Sprint 1: One honest qubit',
    tagline: 'Complex amplitudes, gates as matrices, and measurements whose randomness comes from outside.',
    sprint: S(1, 'one-qubit', {
      difficulty: 6, hours: '3\u20134 hours', practices: ['q-bits', 'q-measurement', 'q-gates', 'q-phase-shift', 'dip', 'adapter'], prereq,
      brief: {
        id: 'QLAB-101', from: 'Mira, course lead',
        subject: 'Half of chapter 2 gives the wrong answer',
        body: `<p>Students noticed it before we did: the S and T examples in chapter 2 show nothing. The notebook simulator skips S because “it needs an <i>i</i>”. Without complex amplitudes there are no phases, and without phases there is no interference worth the name.</p>
<p>Jonas adds: “I can’t write a single test for measurement. <code>Measure()</code> makes a new <code>Random</code> every call and prints to the console. And an unknown gate name just prints a line and goes on, so a typo in a course example gives a silently wrong result.”</p>`,
        acceptance: [
          'Amplitudes are complex numbers; the S gate adds a phase of <i>i</i>, and T twice is S.',
          'X, Y, Z, H, S and T exist as 2\u00D72 matrices and are unitary; Rx, Ry and Rz take an angle.',
          'Every gate has an adjoint that undoes it (and H, X, Y, Z are their own adjoints).',
          'Measurement follows the Born rule, collapses the qubit, and takes its randomness from an <code>IRandomSource</code>.',
          'A seed makes a thousand measurements repeatable.',
          'An unknown gate name throws instead of printing.',
          'The old <code>QuantumSim</code> API still works for the course examples, and S is now correct there too.'
        ],
        constraints: ['Use <code>System.Numerics.Complex</code>; no quantum library.', 'No mocking library: <code>FixedRandom</code> in the tests is a dozen lines.']
      },
      diagnose: {
        file: 'QubitLab/QuantumSim.cs',
        intro: '<p>About thirty lines. Before changing anything, ask of every line: is this physics or plumbing? And: could a test run it twice and get the same answer?</p>',
        smells: [
          { t: 'Real numbers where amplitudes are complex', find: ['public double A = 1;', 'case "S": break;'], html: '<p>An amplitude has a size and a direction (a phase). <code>double</code> only has a sign, so S (a quarter turn, <i>i</i>) and T (an eighth) can’t be written at all. The Level 0 lessons on gates and the Bloch sphere show what is lost: everything that happens around the equator.</p>' },
          { t: 'Gates hidden in a switch', find: ['switch (gate)', 'case "H":'], html: '<p>Each gate is a few lines of arithmetic inside a <code>switch</code>. You can’t pass a gate around, invert it, check that it is unitary, or add a rotation by an angle. A gate is data: a 2\u00D72 matrix with a name.</p>' },
          { t: 'Randomness you can’t control', find: ['new Random().NextDouble()'], html: '<p>A new <code>Random</code> per call means every test of a 50/50 measurement can pass or fail. The randomness is a dependency: invert it (DIP), and tests pass a source that returns the numbers they choose.</p>' },
          { t: 'Printing instead of failing', find: ['Console.WriteLine("Unknown gate " + gate);', 'Console.WriteLine($"Measured {result}");'], html: '<p>A typo (<code>"h"</code> for <code>"H"</code>) prints a line nobody reads and carries on with a wrong state. Unknown input is an error: throw. And a library that prints on every measurement floods every test run.</p>' },
          { t: 'Public, mutable fields', find: ['public double B = 0;'], html: '<p>Any caller can set the amplitudes to values whose probabilities don’t add up to 1. The state should only change through gates and measurement.</p>' }
        ],
        questions: [
          ['Why can’t you see the S gate’s effect by measuring right after it?', '<p>Because S only changes the phase of |1\u27E9, and the probability is the squared size of an amplitude, which a phase doesn’t change. You see it only after another gate makes the paths interfere: H S H gives 50/50, H H gives 0. The lesson on interference shows the same with a picture.</p>'],
          ['What makes a matrix a valid gate?', '<p>It must be unitary: U\u2020U = I. That keeps the probabilities adding up to 1, and it means every gate can be undone by its adjoint (the conjugate transpose). A test can check this for every gate.</p>'],
          ['Why not keep new Random() and test with many runs and a tolerance?', '<p>You will do that for statistics in later sprints. But a test that depends on luck fails now and then for no reason, and nobody trusts a red build after that. Where a test can choose the random numbers, it should.</p>']
        ]
      },
      design: {
        intro: '<p><code>Gate</code> is a record with four complex numbers. <code>OneQubit</code> applies a gate as a matrix product and measures with the Born rule, using an <code>IRandomSource</code>. <code>QuantumSim</code> stays as an adapter for the course examples.</p>',
        figures: [{ title: 'One qubit, done properly', w: 910, h: 340, svg: s1, parts: {
          nb: ['QuantumSim', 'The notebook API, unchanged for its callers. It now delegates to OneQubit and accepts a random source.'],
          q: ['OneQubit', 'Two complex amplitudes. Apply multiplies by the gate\u2019s matrix; Measure collapses to the result.'],
          gate: ['Gate', 'A named 2\u00D72 complex matrix. Its adjoint undoes it; IsUnitary checks it is a real gate.'],
          gates: ['Gates', 'The standard gates as values, rotations by an angle, and ByName for the old string API.'],
          rnd: ['IRandomSource', 'The one place where chance enters the simulator.'],
          impl: ['Three sources', 'Seeded for repeatable runs, system for real use, fixed for exact tests.'] } }],
        decisions: [
          ['A record for Gate, or a class with a 2D array?', '<p>A record with four named fields: value equality for free (tests compare gates), no array bounds to get wrong, and it is immutable. A 2D array would be the choice for general n\u00D7n matrices, which this simulator never needs.</p>'],
          ['Should <code>Adjoint()</code> of H be a new gate called “H\u2020”?', '<p>H is its own inverse, so its adjoint has the same matrix. Returning the same gate keeps diagrams readable (sprint 3 draws inverses) and makes the fact visible in a test.</p>'],
          ['Why an interface for one method?', '<p>It is the seam that makes measurement testable. <code>Func&lt;double&gt;</code> would also work; a named interface reads better in constructors and lets the seeded and fixed versions carry state.</p>']
        ],
        hints: ['<p>Write <code>Gate</code> and the <code>Gates</code> class first, with the unitarity test green for every gate. Then <code>OneQubit.Apply</code>: two lines of matrix product. Measurement last.</p>', '<p>T is a phase of e<sup>i\u03C0/4</sup>: <code>Complex.FromPolarCoordinates(1, Math.PI / 4)</code>.</p>']
      },
      refactor: {
        intro: '<p>Build the new model next to the old class, then turn the old class into an adapter. The characterization tests stay green until you fix the S bug on purpose.</p>',
        steps: [
          'Create <code>Gate</code> (a record of four <code>Complex</code> values) with <code>Adjoint()</code> and <code>IsUnitary()</code>.',
          'Create <code>Gates</code> with X, Y, Z, H, S, T, the three rotations and <code>ByName</code>, which throws for unknown names.',
          'Create <code>IRandomSource</code>, <code>SeededRandom</code> and <code>SystemRandom</code>.',
          'Create <code>OneQubit</code>: <code>Apply</code>, <code>Probability</code> and <code>Measure</code> with collapse.',
          'Make <code>QuantumSim</code> delegate to <code>OneQubit</code>; remove the public fields and the console output.',
          'Change <code>Known_bug_S_gate_does_nothing</code> on purpose (QLAB-101), with a comment.'
        ],
        mistakes: [
          'Computing a probability as <code>amplitude * amplitude</code>: for complex numbers that is not the squared size. Use the magnitude (or real\u00B2 + imaginary\u00B2).',
          'Forgetting the collapse: measuring twice gives two independent answers.',
          'Writing Rx with <code>+i</code> instead of <code>\u2212i</code> off the diagonal: it is still unitary, so only a test of a known state catches it.',
          'Deleting the known-bug test instead of changing it.'
        ],
        first: ['QubitLab/Gate.cs', 'QubitLab/OneQubit.cs', 'QubitLab/RandomSource.cs', 'QubitLab/QuantumSim.cs'],
        after: '<p>The course moves on to entanglement, and a qubit alone can’t be entangled. Sprint 2: many qubits, without a matrix the size of a building.</p>'
      },
      tests: {
        intro: '<p>Most tests build a qubit from a list of gates and compare amplitudes or probabilities to nine decimals. Measurement tests pass a <code>FixedRandom</code>, so they know the outcome in advance.</p>',
        run: '<p>On the starter the spec does not compile: <code>Gate</code>, <code>Gates</code>, <code>OneQubit</code> and <code>IRandomSource</code> don’t exist yet.</p>',
        challenge: '<p>Write <code>H_equals_the_average_of_X_and_Z</code>: H = (X + Z)/\u221A2, compared entry by entry. Then a test that Rz(\u03B8) and the phase gate P(\u03B8) = diag(1, e<sup>i\u03B8</sup>) give the same probabilities after a final H, and explain why their amplitudes still differ.</p>'
      },
      reflect: {
        questions: [
          ['Which pattern is <code>QuantumSim</code> now?', '<p>An Adapter: it keeps an old interface (string gate names, a probability method) working on top of a new model. The course examples didn’t change.</p>'],
          ['What does the seam <code>IRandomSource</code> let you test, and what not?', '<p>It lets you test the logic around chance exactly: which outcome a given number produces, that the state collapses, that a seed repeats. It can’t tell you whether outcomes have the right frequencies; that needs many shots and a tolerance (sprint 3 onward).</p>'],
          ['Why are the gates values and not methods?', '<p>Because the next sprints need to store them (circuits), invert them (adjoints), draw them (names) and compare them (tests). A method can only be called.</p>']
        ],
        review: [
          { code: 'public double Probability(int r) => r == 0\n    ? (Zero * Zero).Real\n    : (One * One).Real;', comment: '<p>For a complex amplitude, <code>a * a</code> is not |a|\u00B2. With <code>One = i/\u221A2</code> this gives \u22120.5. Use <code>Magnitude</code> squared.</p>' },
          { code: 'public int Measure()\n{\n    var r = new SeededRandom(42).NextDouble();\n    ...', comment: '<p>A seed inside the method makes every measurement the same forever. The source must come from outside, chosen by the caller.</p>' }
        ],
        rubric: ['Both test projects are green.', 'S and T are correct, and every gate passes the unitarity test.', 'The known-bug test was changed on purpose, with a comment.', 'No <code>Console</code> and no <code>new Random()</code> left in the library.'],
        next: '<p>Sprint 2: registers of many qubits, CNOT and entanglement, and a twenty-qubit test that a naive design can’t pass.</p>'
      }
    })
  }));

  /* ================= Sprint 2: Many qubits ================= */
  const s2 =
    G('sv', cls('sv', 20, 20, 330, 'StateVector', ['- amplitudes : Complex[2\u207F]', '+ Qubits, Dimension'], ['_+ Zero(qubits)', '+ Apply(Gate, target)', '+ ApplyControlled(Gate, control, target)', '+ Cnot(control, target)', '+ Probability(label), ProbabilityOfOne(q)', '+ Measure(q, IRandomSource), MeasureAll'], { c: 'c-green' }) +
      line(350, 90, 420, 90, { end: 'open', dash: true })) +
    G('gate', cls('gate', 420, 60, 200, 'Gate', ['M00 M01 M10 M11'], null, { stereo: 'record' })) +
    G('pairs', note('pairs', 420, 160, 470, 'Apply(G, t): for every index i with bit t = 0, j = i | bit t:\n  (a[i], a[j]) \u2190 (G00\u00B7a[i] + G01\u00B7a[j], G10\u00B7a[i] + G11\u00B7a[j])\nControlled: only the pairs where the control bit is 1.\n2\u207F\u207B\u00B9 pairs per gate, no 2\u207F \u00D7 2\u207F matrix.')) +
    G('order', note('order', 650, 20, 240, 'Qubit 0 is the leftmost bit:\n|10\u27E9 means q0 = 1, q1 = 0\n(the same order as Q#).'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'qsim-2', kind: 'sprint', name: 'Sprint 2: Many qubits',
    tagline: 'A state vector of 2\u207F amplitudes, gates on one qubit of many, CNOT and entanglement, and twenty qubits in a second.',
    sprint: S(2, 'many-qubits', {
      difficulty: 7, hours: '4\u20135 hours', practices: ['q-registers', 'q-entanglement', 'q-measurement', 'q-resources'], prereq,
      brief: {
        id: 'QLAB-114', from: 'Mira, course lead',
        subject: 'Chapter 3 needs entanglement, and the intern’s prototype ran out of memory',
        body: `<p>Chapter 3 is about registers and Bell pairs, so the simulator needs many qubits and a CNOT. Last summer an intern tried: every gate became a full matrix built with Kronecker products. It worked up to 12 qubits and then took the build server down.</p>
<p>Requirements from the course: labels in the same order as Q# (qubit 0 on the left), measurement of one qubit that collapses its partners, and the GHZ example with five qubits. Jonas wants a test that proves twenty qubits run in seconds.</p>`,
        acceptance: [
          'A register of n qubits starts in |0\u20260\u27E9 and has 2\u207F amplitudes.',
          'Qubit 0 is the leftmost bit of a label, as in Q#.',
          'H and CNOT make a Bell state; its two halves always agree when measured.',
          'Measuring one qubit collapses the state and renormalizes it.',
          'Controlled gates work in both directions; controlled Z is symmetric.',
          'Twenty qubits with an H on each run in under five seconds.',
          'Wrong qubit indices and a control equal to the target are rejected.'
        ],
        constraints: ['Never build a 2\u207F \u00D7 2\u207F matrix.', 'Keep <code>OneQubit</code> and its tests: the course still uses it for chapter 1.']
      },
      diagnose: {
        file: 'QubitLab/OneQubit.cs',
        intro: '<p><code>OneQubit</code> is correct, and it is a dead end. Before writing <code>StateVector</code>, ask what would have to change to hold two qubits, and what the obvious extension would cost.</p>',
        smells: [
          { t: 'Exactly two amplitudes', find: ['public Complex Zero', 'public Complex One'], html: '<p>Two named properties can’t grow. n qubits need 2\u207F amplitudes, indexed by the bits of the basis state: an array.</p>' },
          { t: 'A gate has no target', find: ['public void Apply(Gate gate)'], html: '<p>With one qubit, “apply H” is enough. With many, every gate needs a target, and two-qubit gates need a control. The signature changes: <code>Apply(gate, target)</code>.</p>' },
          { t: 'The tempting fix: a big matrix', find: ['Zero = gate.M00 * a + gate.M01 * b;'], html: '<p>The textbook writes H on qubit 1 of 3 as I \u2297 H \u2297 I, an 8\u00D78 matrix. At 20 qubits that matrix has 2\u2074\u2070 entries (about 16 TB). But it only ever mixes amplitudes in pairs that differ in the target bit, so the same two lines you have here, applied to each pair, do the whole job.</p>' }
        ],
        questions: [
          ['How many amplitudes does a gate touch, and how many does it change?', '<p>It changes all of them in general, but only in pairs: 2\u207F\u207B\u00B9 independent 2\u00D72 products. That is linear in the size of the state, so a gate on 20 qubits is a million small multiplications, which takes milliseconds.</p>'],
          ['Why does qubit order matter so much?', '<p>Because labels are read by people and compared with other tools. If your |01\u27E9 is Q#’s |10\u27E9, every example in the course disagrees with the lessons. Decide once, write it in a test.</p>'],
          ['What does measuring one qubit of a Bell pair do to the other?', '<p>It keeps only the amplitudes that agree with the result and rescales them, so the partner’s outcome is now certain. That is the entanglement lesson in four lines of code.</p>']
        ]
      },
      design: {
        intro: '<p>One class, <code>StateVector</code>, owns an array of 2\u207F complex amplitudes. A gate is applied pair by pair; a controlled gate only to the pairs where the control bit is 1. Measurement computes the probability of the qubit, draws a number, and zeroes the amplitudes that disagree.</p>',
        figures: [{ title: 'A register as an array', w: 910, h: 270, svg: s2, parts: {
          sv: ['StateVector', 'The amplitudes, never exposed as an array. Everything changes through gates and measurement.'],
          gate: ['Gate', 'Unchanged from sprint 1: the same 2\u00D72 matrices work on any qubit of any register.'],
          pairs: ['The pair trick', 'The whole sprint in four lines: visit each pair once, from its 0 side.'],
          order: ['Qubit order', 'Big-endian labels, like Q#\u2019s DumpMachine. A mask turns a qubit into a bit: 1 << (n \u2212 1 \u2212 q).'] } }],
        decisions: [
          ['Why a limit of 26 qubits?', '<p>2\u00B2\u2076 complex numbers are 1 GB. Beyond that a laptop runs out of memory, and the error should say so clearly instead of an <code>OutOfMemoryException</code> deep inside. Twenty-six is a policy, written in one place.</p>'],
          ['Measure with collapse, or sample without changing the state?', '<p>Both are needed. Collapse is the physics of one measurement (this sprint). Sampling many shots from the final probabilities, without collapsing, is what a simulator does for histograms (sprint 3).</p>'],
          ['Should <code>StateVector</code> expose its array for speed?', '<p>No. A caller could break the normalization. Expose probabilities and amplitudes by label; add narrow methods (like a phase flip in sprint 4) when a feature needs them.</p>']
        ],
        hints: ['<p>Write the mask helper first: <code>1 &lt;&lt; (Qubits - 1 - q)</code>, and the test that X on qubit 0 of 2 gives "10". Most bugs of this sprint are in that one line.</p>', '<p>For the controlled gate, reuse the pair loop with a filter: skip the pair unless <code>(i &amp; controlMask) != 0</code>.</p>']
      },
      refactor: {
        intro: '<p>A new class next to the old one. <code>OneQubit</code> and its tests stay as they are.</p>',
        steps: [
          'Create <code>StateVector.Zero(n)</code> with the array, <code>Dimension</code> and <code>Label(index)</code>.',
          'Add <code>Apply(gate, target)</code> with the pair loop, and <code>Probability(label)</code>.',
          'Add <code>ApplyControlled</code> and <code>Cnot</code>, with the checks for wrong qubits.',
          'Add <code>ProbabilityOfOne</code>, <code>Measure</code> (with collapse) and <code>MeasureAll</code>.',
          'Run the twenty-qubit test; if it is slow, look for allocations inside the loop.'
        ],
        mistakes: [
          'Visiting every pair twice (from both sides): the gate is applied twice and H becomes the identity.',
          'Using <code>1 &lt;&lt; q</code> as the mask: everything works, with the labels reversed.',
          'Forgetting to renormalize after a measurement: probabilities no longer add up to 1.',
          'Building the full matrix “just for two-qubit gates”: it is the same pair loop with a condition.'
        ],
        first: ['QubitLab/StateVector.cs'],
        after: '<p>The course pages want to draw circuits and show histograms of 1,000 shots. A sequence of method calls can do neither. Sprint 3 turns circuits into data.</p>'
      },
      tests: {
        intro: '<p>Bell, GHZ, controlled gates in both directions, collapse with a fixed random number, and the twenty-qubit timing test with a message that says what it is guarding against.</p>',
        run: '<p>On the starter the spec does not compile: <code>StateVector</code> does not exist.</p>',
        challenge: '<p>Write <code>A_SWAP_from_three_CNOTs_exchanges_two_qubits</code>: prepare |10\u27E9, apply CNOT(0,1), CNOT(1,0), CNOT(0,1), expect |01\u27E9. Then test that measuring both halves of a Bell pair in the X basis (an H on each first) also always agrees.</p>'
      },
      reflect: {
        questions: [
          ['How much memory do 30 qubits need, and what does that say about simulators?', '<p>2\u00B3\u2070 \u00D7 16 bytes = 16 GB. Each qubit doubles it. That is why classical simulation stops around 40\u201350 qubits even on supercomputers, and why the Level 4 lesson on hardware selection rules the simulator out for large circuits.</p>'],
          ['Where is the “entanglement” in the code?', '<p>Nowhere explicitly. It is a property of the amplitudes: after H and CNOT, the state can’t be written as one qubit’s state times the other’s. The code just multiplies pairs; the physics follows.</p>'],
          ['Why keep OneQubit at all?', '<p>Chapter 1 of the course and its tests use it, and it is the clearest code for one qubit. Duplication of two lines of math is cheaper than an abstraction nobody asked for. It may go in a later cleanup, with its own ticket.</p>']
        ],
        review: [
          { code: 'for (var i = 0; i < Dimension; i++)\n{\n    var j = i ^ mask;\n    (a[i], a[j]) = (g.M00 * a[i] + g.M01 * a[j], g.M10 * a[i] + g.M11 * a[j]);\n}', comment: '<p>Each pair is visited twice, once from each side, and the second visit swaps the roles of the rows. Skip indices whose target bit is 1.</p>' },
          { code: 'public Complex[] Amplitudes => _amplitudes;', comment: '<p>Now any caller can write into the state. Return a copy, or better, offer the few read methods the course needs.</p>' }
        ],
        rubric: ['Both test projects are green.', 'No 2\u207F \u00D7 2\u207F matrix anywhere; twenty qubits run in well under five seconds.', 'Labels match Q#: qubit 0 on the left.', 'I wrote the SWAP test.'],
        next: '<p>Sprint 3: circuits as values, built with a builder, run many times, inverted, counted and drawn.</p>'
      }
    })
  }));

  /* ================= Sprint 3: Circuits as data ================= */
  const s3 =
    G('b', cls('b', 20, 20, 250, 'CircuitBuilder', null, ['+ H(q), X(q), Ry(q, \u03B8)\u2026', '+ Cnot(c, t), Cz(c, t)', '+ Add(IInstruction)', '+ Build() : Circuit'], { stereo: 'builder', c: 'c-amber' }) +
      line(270, 60, 330, 60, { end: 'open', label: 'builds', lx: 300, ly: 54 })) +
    G('c', cls('c', 330, 20, 250, 'Circuit', ['+ Qubits', '+ Instructions'], ['+ Inverse() : Circuit', '+ Then(Circuit) : Circuit'], { stereo: 'immutable', c: 'c-amber' }) +
      line(455, 144, 455, 190, { end: 'open', start: 'dia' })) +
    G('i', cls('i', 330, 190, 250, 'IInstruction', ['+ Qubits'], ['+ ApplyTo(StateVector)', '+ Inverse() : IInstruction', '+ Accept(IInstructionVisitor)'], { stereo: 'command' }) +
      line(400, 336, 400, 310, { end: 'tri', dash: true }) + line(510, 336, 510, 310, { end: 'tri', dash: true })) +
    G('ops', cls('ops', 330, 336, 250, 'GateOp, ControlledOp', ['records'], null, { c: 'c-green' })) +
    G('sim', cls('sim', 20, 190, 250, 'Simulator', ['- random : IRandomSource'], ['+ Run(Circuit) : StateVector', '+ Sample(Circuit, shots) : counts'], { c: 'c-green' }) +
      line(270, 230, 330, 230, { end: 'open', dash: true })) +
    G('v', cls('v', 630, 190, 260, 'IInstructionVisitor', null, ['+ Visit(GateOp)', '+ Visit(ControlledOp)'], { stereo: 'visitor' }) +
      line(580, 260, 630, 260, { end: 'open', dash: true })) +
    G('an', cls('an', 630, 330, 260, 'CircuitStats, CircuitDiagram', ['gates, two-qubit gates, depth', 'one text line per qubit'], null, { c: 'c-violet' }) +
      line(760, 330, 760, 280, { end: 'tri', dash: true })) +
    G('draw', note('draw', 630, 20, 260, 'q0: \u2500H\u2500\u2500\u25CF\u2500\nq1: \u2500\u2500\u2500\u2500\u2502\u2500\nq2: \u2500\u2500\u2500\u2500X\u2500'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'qsim-3', kind: 'sprint', name: 'Sprint 3: Circuits as data',
    tagline: 'Command, Builder and Visitor: circuits you can build, run a thousand times, invert, count and draw.',
    sprint: S(3, 'circuits', {
      difficulty: 8, hours: '4\u20135 hours', practices: ['q-circuits', 'q-resources', 'command', 'builder', 'visitor'], prereq,
      brief: {
        id: 'QLAB-127', from: 'Lena, product',
        subject: 'Every course page needs a picture, a histogram and a cost',
        body: `<p>For every example in the course we want three things next to the code: a drawing of the circuit, a histogram of 1,000 shots, and its size (how many gates, how many two-qubit gates, how deep). Today an example is a sequence of method calls on a <code>StateVector</code>, so we can run it, and that’s all.</p>
<p>Mira adds: “And I want <code>circuit.Inverse()</code>. Half of the patterns in Level 1 (uncompute, the inverse QFT) undo a circuit.” Jonas: “Histograms with a seed, please, or the screenshots in the course change every build.”</p>`,
        acceptance: [
          'A builder records the steps of a circuit in order and checks every qubit index when it is added.',
          'A built circuit never changes when the builder goes on.',
          'The simulator runs a circuit, and samples counts that add up to the number of shots, one random number per shot.',
          'The same seed gives the same counts; zero shots are rejected.',
          'A circuit followed by its inverse does nothing.',
          'Stats count gates, two-qubit gates and depth (gates on different qubits share a layer).',
          'The diagram draws one text line per qubit, one column per step.'
        ],
        constraints: ['Sampling runs the circuit once per call, not once per shot.', 'No type switch over instruction kinds outside the instructions themselves.']
      },
      diagnose: {
        file: 'QubitLab/StateVector.cs',
        intro: '<p><code>StateVector</code> works. The problem is what it doesn’t have: a circuit is whatever sequence of calls a course example makes. Look at it from Lena’s side: what would you need to draw, count or invert?</p>',
        smells: [
          { t: 'A circuit is a sequence of calls, not a value', find: ['public void Apply(Gate gate, int target)', 'public void ApplyControlled(Gate gate, int control, int target)'], html: '<p>Once <code>Apply</code> has run, the only trace of it is in the amplitudes. To draw or count a circuit, its steps must be objects you can keep: the Command pattern.</p>' },
          { t: 'Every shot repeats the whole simulation', find: ['public string MeasureAll(IRandomSource random)'], html: '<p>To get 1,000 shots today you build and run the circuit 1,000 times, because measurement collapses the state. Without mid-circuit measurements, one run gives the final probabilities, and the shots can be drawn from them.</p>' },
          { t: 'Nothing to undo with', find: ['_amplitudes[i] = g.M00 * a + g.M01 * b;'], html: '<p>An inverse needs the list of steps, reversed, each one inverted. That is trivial with commands that know their own inverse, and impossible without them.</p>' }
        ],
        questions: [
          ['Why is the inverse of a circuit its steps reversed, each inverted?', '<p>Like taking off socks and shoes: the last thing you did is the first to undo. (AB)\u207B\u00B9 = B\u207B\u00B9A\u207B\u00B9. For gates, the inverse is the adjoint from sprint 1.</p>'],
          ['Why Visitor for stats and drawing, and not a method on each instruction?', '<p>Because the analyses keep growing (stats, diagrams, later: translation to Q# or OpenQASM, a cost model), while the instruction kinds change rarely. Visitor puts each analysis in one class. Its price comes due when an instruction kind is added: sprint 4.</p>'],
          ['Is it honest to sample all shots from one run?', '<p>Yes, as long as nothing in the circuit depends on a measurement result. The final probabilities are exact; drawing from them gives the same distribution as running and measuring again and again. Real hardware can’t do this, which is why it needs many runs.</p>']
        ]
      },
      design: {
        intro: '<p>Instructions are commands: they apply themselves to a state and know their inverse. <code>Circuit</code> is an immutable list of them, made by a <code>CircuitBuilder</code>. <code>Simulator</code> runs and samples. <code>CircuitStats</code> and <code>CircuitDiagram</code> are visitors.</p>',
        figures: [{ title: 'Three patterns, one feature', w: 910, h: 400, svg: s3, parts: {
          b: ['CircuitBuilder', 'Builder: a fluent way to add steps, with each qubit checked at once, and a Build() that takes a snapshot.'],
          c: ['Circuit', 'A value: the register size and the steps. Inverse and Then return new circuits.'],
          i: ['IInstruction', 'Command: each step can run itself, invert itself, and accept a visitor.'],
          ops: ['GateOp, ControlledOp', 'Records, so two equal steps are equal, which the tests use.'],
          sim: ['Simulator', 'Runs a circuit on a fresh state; Sample draws all shots from one run.'],
          v: ['IInstructionVisitor', 'One Visit method per instruction kind.'],
          an: ['The analyses', 'Stats track a layer per qubit for the depth; the diagram adds a column per step.'],
          draw: ['The diagram', 'What CircuitDiagram draws for H(0), CNOT(0, 2).'] } }],
        decisions: [
          ['Why is ApplyTo on the instruction but drawing in a visitor?', '<p>Running is part of what an instruction <em>is</em>; there will only ever be one way to run a CNOT. Analyses are open-ended and belong to the people who need them. Command for the behavior, Visitor for the views.</p>'],
          ['Why records for instructions?', '<p>Value equality makes builder tests simple (<code>Assert.Equal(new GateOp(Gates.H, 0), c.Instructions[0])</code>), and <code>with</code> makes inverses one line.</p>'],
          ['Why check qubits in the builder, not when running?', '<p>Fail at the line that is wrong. A bad index found at run time points at the simulator, ten frames away from the course example that made the mistake.</p>']
        ],
        hints: ['<p>Start with <code>IInstruction</code>, <code>GateOp</code> and a builder with only <code>H</code> and <code>Build</code>. Get <code>Running_a_Bell_circuit_gives_a_Bell_state</code> green, then add the rest.</p>', '<p>Sampling: build a running total of the probabilities, then for each shot find the first index whose total is above the random number. Take care that outcomes with probability 0 are never picked.</p>', '<p>Depth: keep an array with the last layer of each qubit. A step lands one layer above the highest of its qubits, and moves all of them there.</p>']
      },
      refactor: {
        intro: '<p>All new classes; <code>StateVector</code> doesn’t change. Each step adds one capability and its tests.</p>',
        steps: [
          'Create <code>IInstruction</code>, <code>GateOp</code>, <code>ControlledOp</code> and an empty <code>IInstructionVisitor</code> with two methods.',
          'Create <code>Circuit</code> and <code>CircuitBuilder</code> with the gate shortcuts and the qubit checks.',
          'Create <code>Simulator</code> with <code>Run</code>, then <code>Sample</code>.',
          'Add <code>Inverse()</code> and <code>Then()</code> to <code>Circuit</code>.',
          'Write the two visitors: <code>CircuitStats</code>, then <code>CircuitDiagram</code>.'
        ],
        mistakes: [
          'Returning the builder\u2019s own list from <code>Build()</code>: later calls change circuits already built.',
          'Sampling with a binary search that returns any matching index: a running total that doesn\u2019t grow (a zero-probability outcome) can be picked.',
          'Inverting the steps but not reversing their order: it passes for single-qubit circuits and fails for anything entangled.',
          'Putting <code>if (op is GateOp) \u2026 else if (op is ControlledOp)</code> in the diagram: the next instruction kind will be missed silently.'
        ],
        first: ['QubitLab/Instruction.cs', 'QubitLab/Circuit.cs', 'QubitLab/Simulator.cs', 'QubitLab/CircuitStats.cs', 'QubitLab/CircuitDiagram.cs'],
        after: '<p>The course is ready for algorithms. Sprint 4 builds the patterns of Level 1 as reusable modules, and adds two new kinds of instruction.</p>'
      },
      tests: {
        intro: '<p>Builder, immutability, sampling (counts, seeds, one random number per shot), inverses, stats and the exact text of a diagram.</p>',
        run: '<p>On the starter the spec does not compile: none of the circuit types exist yet.</p>',
        challenge: '<p>Write a third visitor, <code>QSharpWriter</code>, that turns a circuit into Q# source (<code>H(qs[0]);</code>, <code>CNOT(qs[0], qs[2]);</code>), and test it on the Bell circuit. That is the Quantum circuit translator pattern of Level 4, in thirty lines.</p>'
      },
      reflect: {
        questions: [
          ['Which pattern made <code>Inverse()</code> one line?', '<p>Command: each step knows how to undo itself. The circuit only reverses the list. Without commands, an inverse would need a second copy of every gate\u2019s logic.</p>'],
          ['What does the depth of a circuit tell a quantum engineer?', '<p>Roughly how long it runs, and so how much noise it collects. The Level 4 lessons on resource estimation and hardware selection start from exactly these numbers: gates, two-qubit gates and depth.</p>'],
          ['Why is the diagram test exact, character by character?', '<p>Because the course shows it to students. An exact test is also the cheapest documentation of the format; when it has to change, the change is visible in review.</p>']
        ],
        review: [
          { code: 'public Circuit Build() => new(Qubits, _steps);', comment: '<p>The circuit shares the builder\u2019s list. Add a step after <code>Build()</code> and every circuit built earlier grows too. Copy: <code>_steps.ToArray()</code>.</p>' },
          { code: 'for (int s = 0; s < shots; s++)\n{\n    var state = Run(circuit);\n    counts[state.MeasureAll(random)]++;\n}', comment: '<p>Correct, and a thousand times slower than needed: the circuit runs once per shot. Run once and draw the shots from the final probabilities.</p>' }
        ],
        rubric: ['Both test projects are green.', 'A built circuit never changes.', 'No type switch over instructions outside the visitors\u2019 Visit methods.', 'I wrote the Q# writer, or at least its test.'],
        next: '<p>Sprint 4: Grover and Deutsch\u2013Jozsa from pattern modules, oracles as black boxes, and subcircuits as one box in the diagram.</p>'
      }
    })
  }));

  /* ================= Sprint 4: Algorithm patterns as modules ================= */
  const s4 =
    G('p', cls('p', 20, 20, 300, 'QuantumPatterns', null, ['_+ UniformSuperposition(n)', '_+ PhaseOracle(n, marked)', '_+ Diffusion(n)', '_+ Grover(n, marked, rounds?)', '_+ OptimalIterations(n, m)', '_+ DeutschJozsa(n, f)'], { stereo: 'quantum modules', c: 'c-amber' }) +
      line(320, 80, 380, 80, { end: 'open', dash: true, label: 'builds', lx: 350, ly: 74 })) +
    G('c', cls('c', 380, 40, 220, 'Circuit', ['Instructions'], null, { c: 'c-amber' }) +
      line(490, 104, 490, 150, { end: 'open', start: 'dia' })) +
    G('i', cls('i', 380, 150, 220, 'IInstruction', null, ['ApplyTo, Inverse, Accept'], { stereo: 'command' }) +
      line(420, 260, 440, 214, { end: 'tri', dash: true }) + line(560, 260, 540, 214, { end: 'tri', dash: true })) +
    G('or', cls('or', 280, 260, 260, 'PhaseOracleOp', ['+ Name, Width', '+ Marked : set of indices'], ['+ Inverse() => this'], { stereo: 'oracle', c: 'c-green' })) +
    G('sub', cls('sub', 560, 260, 240, 'SubcircuitOp', ['+ Name', '+ Body : Circuit'], ['+ Inverse(): Body.Inverse()'], { stereo: 'composite', c: 'c-green' }) +
      line(680, 260, 600, 104, { end: 'open', label: 'contains', lx: 650, ly: 180 })) +
    G('v', note('v', 640, 20, 250, 'IInstructionVisitor gains\nVisit(PhaseOracleOp) and\nVisit(SubcircuitOp): every\nvisitor must change.'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'qsim-4', kind: 'sprint', name: 'Sprint 4: Algorithm patterns as modules',
    tagline: 'Uniform superposition, oracles, diffusion, Grover and Deutsch\u2013Jozsa as modules that build circuits from their inputs.',
    sprint: S(4, 'patterns', {
      difficulty: 9, hours: '5\u20136 hours', practices: ['q-uniform', 'q-oracle', 'q-amplification', 'q-module', 'composite', 'visitor'], prereq,
      brief: {
        id: 'QLAB-139', from: 'Lena, product',
        subject: 'Grover live on the course page, for any list the student types',
        body: `<p>The highlight of chapter 4: the student types a number of qubits and which items are “marked”, presses Run, and sees Grover find them. Today every Grover example in the course is a hand-written circuit for one case.</p>
<p>Mira: “Build the patterns of Level 1 as modules, the way the Quantum module pattern says: generated from their inputs, never for one fixed value. Grover should choose its number of rounds, and the diagram should show <i>Oracle</i> and <i>Diffusion</i> as boxes, not as fifty gates. Deutsch\u2013Jozsa too, it’s the same shape.”</p>`,
        acceptance: [
          'Uniform superposition gives every outcome the same chance.',
          'A phase oracle flips only the signs of the marked states, and is its own inverse.',
          'Grover chooses about \u03C0/4\u00B7\u221A(N/M) rounds and finds one item of 8 with more than 94% chance; too many rounds overshoot.',
          'Grover works with several marked items, and on 12 qubits; nothing marked is an error.',
          'Deutsch\u2013Jozsa tells a constant function from a balanced one in one run.',
          'A subcircuit is one step: it counts as its gates in the stats, shows as one box in the diagram, and has an inverse.'
        ],
        constraints: ['An oracle is a black box: it may mark states directly instead of being compiled to gates.', 'Every pattern module returns a <code>Circuit</code>; none of them runs anything.']
      },
      diagnose: {
        file: 'QubitLab/Circuit.cs',
        intro: '<p>The circuit model from sprint 3 knows only gates. Before writing Grover, look at what the algorithm needs that a list of gates doesn’t give you.</p>',
        smells: [
          { t: 'Only gates: no black boxes', find: ['public CircuitBuilder Add(IInstruction step)', 'public CircuitBuilder Gate(Gate gate, int target) => Add(new GateOp(gate, target));'], html: '<p>An oracle for “is x marked?” acts on all qubits at once. Compiled to gates it would need many-controlled gates and ancillas, which hides the idea the course wants to teach. The Oracle pattern treats it as a black box: a new kind of instruction.</p>' },
          { t: 'No way to name and reuse a part', find: ['public Circuit Then(Circuit next)'], html: '<p><code>Then</code> glues circuits together and forgets where one ended. Grover is “uniform, then (oracle, diffusion) k times”; the diagram should say so. A named subcircuit that holds a circuit is the Composite pattern.</p>' },
          { t: 'The visitor’s bill arrives', find: ['public override string ToString() => CircuitDiagram.Draw(this);'], html: '<p>Two new instruction kinds mean two new <code>Visit</code> methods, and every visitor (stats, diagram) must implement them. The compiler lists them for you. That is the trade-off of Visitor: easy to add analyses, costly to add kinds.</p>' }
        ],
        questions: [
          ['Why does Grover get worse with too many rounds?', '<p>Each round turns the state by a fixed angle toward the marked items. After about \u03C0/4\u00B7\u221A(N/M) rounds it points at them; more rounds turn it past them. The lesson on amplitude amplification shows the rotation as a picture.</p>'],
          ['Why must a quantum module build circuits from inputs?', '<p>A circuit for one list of marked items is data for one case. An operation that builds the circuit for any list can be tested on many inputs, reused by every page, and changed once. That is the line between a quantum module and a diagram (Level 4).</p>'],
          ['Is a phase oracle that marks states directly cheating?', '<p>It is an abstraction, the same one the textbooks use. The cost of the oracle is hidden; the lessons on the oracle pattern and on resource estimation say how to count it. For teaching Grover, the black box is the honest version.</p>']
        ]
      },
      design: {
        intro: '<p>Two new instructions: <code>PhaseOracleOp</code> (a black box that flips signs) and <code>SubcircuitOp</code> (a named circuit as one step, Composite). <code>QuantumPatterns</code> builds Level 1\u2019s patterns as circuits from their inputs, and Grover and Deutsch\u2013Jozsa from them.</p>',
        figures: [{ title: 'Patterns as modules', w: 910, h: 360, svg: s4, parts: {
          p: ['QuantumPatterns', 'Static methods that return circuits. Grover is built from the others, exactly as in the Level 1 checkpoint.'],
          c: ['Circuit', 'Unchanged, except two builder methods: Oracle and Append.'],
          i: ['IInstruction', 'The same command interface; two new implementations.'],
          or: ['PhaseOracleOp', 'Flips the sign of each marked index. Applying it twice changes nothing, so it is its own inverse.'],
          sub: ['SubcircuitOp', 'Composite: a step that contains a circuit. Running it runs its body; its inverse is its body\u2019s inverse.'],
          v: ['The visitor\u2019s bill', 'Stats count through a subcircuit; the diagram draws it as one box.'] } }],
        decisions: [
          ['Flatten subcircuits into their gates, or keep them as one step?', '<p>Keep them. Flattening loses the structure the course wants to show, and the stats can still count through them (the visitor visits the body). The structure is the Composite; the counting is the Visitor.</p>'],
          ['Add <code>FlipPhase</code> to <code>StateVector</code>, or expose the array?', '<p>A narrow public method. The oracle needs exactly one operation on the state; a method that does only that can’t break the normalization.</p>'],
          ['Floor or round for the number of Grover rounds?', '<p>Floor of \u03C0/4\u00B7\u221A(N/M), the usual choice: it never overshoots the peak. For N = 8 it gives 2 rounds and 94.5%; rounding would give the same here, but floor is safer for small N.</p>']
        ],
        hints: ['<p>Diffusion is “H on all, flip the sign of |0\u20260\u27E9, H on all”. It differs from the textbook 2|s\u27E9\u27E8s| \u2212 I only by a global sign, which no measurement can see.</p>', '<p>Deutsch\u2013Jozsa with a phase oracle needs no extra qubit: H on all, flip the signs where f(x) = 1, H on all. The probability of |0\u20260\u27E9 is 1 for a constant f and 0 for a balanced one.</p>']
      },
      refactor: {
        intro: '<p>The compiler drives this sprint: add the instruction kinds, and fix every error it reports.</p>',
        steps: [
          'Add <code>StateVector.FlipPhase(index)</code>.',
          'Add <code>PhaseOracleOp</code> and <code>SubcircuitOp</code>, and their <code>Visit</code> methods on the visitor interface.',
          'Implement the new <code>Visit</code> methods in <code>CircuitStats</code> and <code>CircuitDiagram</code>.',
          'Add <code>Oracle</code> and <code>Append</code> to the builder.',
          'Write <code>QuantumPatterns</code>: uniform, oracle, diffusion, then Grover and Deutsch\u2013Jozsa from them.'
        ],
        mistakes: [
          'Counting a subcircuit as one gate in the stats: the cost of Grover looks tiny.',
          'Implementing the oracle\u2019s inverse as a new oracle with the complement set: it flips the wrong signs.',
          'Computing the rounds from N only: with two marked items of eight, two rounds overshoot.',
          'Making Grover run the circuit and return the answer: a module builds; the simulator runs.'
        ],
        first: ['QubitLab/QuantumPatterns.cs', 'QubitLab/Instruction.cs', 'QubitLab/CircuitStats.cs', 'QubitLab/CircuitDiagram.cs', 'QubitLab/Circuit.cs', 'QubitLab/StateVector.cs'],
        after: '<p>Everything so far is perfect: no noise, no errors. Mira wants a “real device” mode for chapter 5, and a hybrid loop that still works in it. Sprint 5.</p>'
      },
      tests: {
        intro: '<p>Probabilities after each pattern, the overshoot, several marked items, 12 qubits, Deutsch\u2013Jozsa with two constant and two balanced functions, and the subcircuit in stats, diagram and inverse.</p>',
        run: '<p>On the starter the spec does not compile: <code>QuantumPatterns</code>, the new instructions and the builder methods don’t exist.</p>',
        challenge: '<p>Add a <code>PhaseKickback</code> or a <code>Qft(n)</code> module (the Level 1 lesson has the circuit), and test that <code>Qft(n).Then(Qft(n).Inverse())</code> does nothing and that the QFT of |0\u20260\u27E9 is uniform.</p>'
      },
      reflect: {
        questions: [
          ['How many files did the two new instruction kinds touch, and why?', '<p>The instruction file, the visitor interface, and every visitor: four files for two kinds. With a type switch it would have been fewer, and the diagram would have silently skipped the oracle. Visitor trades convenience for a compiler that never forgets.</p>'],
          ['Where are the Level 1 patterns in the code?', '<p>Uniform superposition, Oracle and Amplitude amplification are methods of <code>QuantumPatterns</code>; Grover combines them; Deutsch\u2013Jozsa reuses uniform superposition and an oracle. The checkpoint of Level 1 says the same in pictures.</p>'],
          ['What would a real Grover on hardware still need?', '<p>A compiled oracle (gates and ancillas, with uncompute), a check of the answer (Speedup via verifying), and, on today\u2019s machines, error mitigation. Sprint 5 adds the last one.</p>']
        ],
        review: [
          { code: 'public void Visit(SubcircuitOp op) => Count(op.Qubits);', comment: '<p>A subcircuit of fifty gates counts as one. The stats are for cost; visit the body instead.</p>' },
          { code: 'public static int OptimalIterations(int qubits) =>\n    (int)(Math.PI / 4 * Math.Sqrt(1 << qubits));', comment: '<p>Right for one marked item, wrong for more: the number of rounds depends on M too.</p>' }
        ],
        rubric: ['Both test projects are green.', 'The diagram shows Oracle and Diffusion as boxes.', 'Every pattern module returns a circuit and runs nothing.', 'I added the QFT module, or at least its tests.'],
        next: '<p>Sprint 5: backends, readout noise as a decorator, mitigation, and a variational loop that finds its minimum through the noise.</p>'
      }
    })
  }));

  /* ================= Sprint 5: Noise, backends and a hybrid loop ================= */
  const s5 =
    G('ib', cls('ib', 300, 20, 300, 'IQuantumBackend', ['+ Name'], ['+ Run(Circuit, shots) : counts'], { stereo: 'interface' })) +
    G('sim', cls('sim', 20, 150, 240, 'SimulatorBackend', ['- simulator : Simulator'], null, { c: 'c-green' }) + line(140, 150, 360, 108, { end: 'tri', dash: true })) +
    G('noise', cls('noise', 300, 150, 300, 'ReadoutNoise', ['- inner : IQuantumBackend', '- zeroReadAsOne, oneReadAsZero'], ['+ Name: inner + " + readout noise"'], { stereo: 'decorator', c: 'c-violet' }) +
      line(450, 150, 450, 108, { end: 'tri', dash: true }) + poly2()) +
    G('mit', cls('mit', 640, 20, 250, 'ReadoutMitigator', ['+ Rates per qubit'], ['_+ Calibrate(backend, n, shots)', '+ Mitigate(counts) : probabilities'], { c: 'c-violet' }) +
      line(640, 60, 600, 60, { end: 'open', dash: true })) +
    G('loop', cls('loop', 640, 170, 250, 'VariationalLoop', ['- backend, shots', '- postProcess'], ['+ Minimize(ansatz, cost, start)', '+ CircuitRuns'], { stereo: 'hybrid module', c: 'c-amber' }) +
      line(640, 200, 600, 190, { end: 'open', dash: true })) +
    G('ps', note('ps', 20, 300, 870, 'slope = [ C(\u03B8 + \u03C0/2) \u2212 C(\u03B8 \u2212 \u03C0/2) ] / 2;  \u03B8 \u2190 \u03B8 \u2212 0.4 \u00B7 slope.  Two backend runs per step. The loop never sees the noise or the mitigation: it gets probabilities.'));
  function poly2() { return '<polyline class="fu" points="600,190 620,190 620,52 600,52" fill="none" marker-end="url(#@open)"/>'; }

  DPS.registerPattern(Object.assign({}, base, {
    id: 'qsim-5', kind: 'sprint', name: 'Sprint 5: Noise, mitigation and a hybrid loop',
    tagline: 'Backends behind an interface, readout noise as a decorator, readout error mitigation, and a variational loop that survives both.',
    sprint: S(5, 'noise-hybrid', {
      difficulty: 10, hours: '6\u20137 hours', practices: ['q-noise', 'q-mitigation', 'q-vqa', 'q-split', 'decorator', 'strategy'], prereq,
      brief: {
        id: 'QLAB-152', from: 'Mira, course lead',
        subject: 'Chapter 5: what a real device does to your results',
        body: `<p>Students run our perfect simulator, then a real QPU, and think the QPU is broken: the Bell pair disagrees, the VQE stops short of the right energy. Chapter 5 should let them see that on the simulator first, and fix it.</p>
<p>Please add a “real device” mode with readout errors (a 0 is read as 1 about 4% of the time, a 1 as 0 about 10%), the readout error mitigation from Level 4, and a small variational loop that uses the parameter-shift rule, so we can show the hybrid pattern working through noise. Jonas: “Seeds everywhere. And the loop must count its circuit runs, they’re what a real QPU bills.”</p>`,
        acceptance: [
          'Backends share one interface; the ideal one returns exactly the simulator’s counts.',
          'Readout noise wraps any backend (its name says so) and misreads bits at the given rates.',
          'A noisy Bell state shows 01 and 10.',
          'Calibration measures each qubit’s two flip rates; mitigation recovers the Bell distribution within a few percent.',
          'Mitigated probabilities are never negative and add up to one.',
          'The variational loop finds the angle that minimizes \u27E8Z\u27E9 (near \u03C0), with two runs per step, and counts its runs.',
          'Through readout noise the minimum rises to about \u22120.8; with mitigation it returns below \u22120.95.'
        ],
        constraints: ['The loop must not know whether its backend is noisy or mitigated.', 'Shots must be positive everywhere.']
      },
      diagnose: {
        file: 'QubitLab/Simulator.cs',
        intro: '<p>The simulator is exact, and that is the problem for chapter 5. Before adding noise, look at who depends on <code>Simulator</code>, and how you would slip something between them without changing either.</p>',
        smells: [
          { t: 'The caller depends on the concrete simulator', find: ['public sealed class Simulator(IRandomSource random)'], html: '<p>A class with no interface can’t be swapped for a noisy one, or for a cloud QPU. An interface with one method (circuit and shots in, counts out) is all a backend needs: the Level 4 module pattern calls it unified execution.</p>' },
          { t: 'Too perfect', find: ['public StateVector Run(Circuit circuit)'], html: '<p><code>Run</code> returns the exact state. No real device can; it only returns counts. A backend interface that only offers counts keeps the course honest about what hardware gives you.</p>' },
          { t: 'Counts, then what?', find: ['public IReadOnlyDictionary<string, int> Sample(Circuit circuit, int shots)'], html: '<p>Counts are the raw material. An optimizer needs expectation values, and mitigation needs probabilities it can correct. Something between counts and the optimizer must be replaceable: plain probabilities, or mitigated ones.</p>' }
        ],
        questions: [
          ['Why is readout noise a decorator and not a flag on the simulator?', '<p>Because noise is not a property of the simulator; it is something that happens to results. As a decorator it wraps any backend, it can be stacked with other noise later, and the simulator stays exact and simple.</p>'],
          ['Why does the noisy loop stop at about \u22120.8?', '<p>At \u03B8 = \u03C0 the qubit is |1\u27E9, so \u27E8Z\u27E9 should be \u22121. But a 1 is read as 0 one time in ten: P(0) = 0.1, P(1) = 0.9, so \u27E8Z\u27E9 = 0.1 \u2212 0.9 = \u22120.8. The optimizer found the right angle; the measurement lies about its value.</p>'],
          ['What does mitigation cost?', '<p>Two calibration circuits per qubit group, and more variance: the inverse amplifies shot noise. It never needs more qubits. Level 4\u2019s lesson on error mitigation has the details.</p>']
        ]
      },
      design: {
        intro: '<p><code>IQuantumBackend</code> runs a circuit and returns counts. <code>SimulatorBackend</code> wraps the simulator; <code>ReadoutNoise</code> decorates any backend. <code>ReadoutMitigator</code> calibrates and corrects. <code>VariationalLoop</code> takes a backend and a post-processing step (a Strategy) and minimizes a cost with the parameter-shift rule.</p>',
        figures: [{ title: 'A hybrid loop that doesn\u2019t know about noise', w: 910, h: 360, svg: s5, parts: {
          ib: ['IQuantumBackend', 'The only thing the loop and the mitigator depend on.'],
          sim: ['SimulatorBackend', 'The ideal backend: Sample from sprint 3, behind the interface.'],
          noise: ['ReadoutNoise', 'Decorator: runs the inner backend, then misreads each bit with its own chance.'],
          mit: ['ReadoutMitigator', 'Calibrates with an all-zeros and an all-ones circuit, then inverts each qubit\u2019s 2\u00D72 confusion matrix.'],
          loop: ['VariationalLoop', 'The hybrid module of Level 3: classical optimizer, quantum cost, counted runs.'],
          ps: ['The parameter-shift rule', 'An exact slope from two runs, the same as in the Level 3 lesson on variational algorithms.'] } }],
        decisions: [
          ['Pass the mitigator into the loop, or wrap the backend with it?', '<p>A post-processing function (counts to probabilities) passed to the loop. Mitigation turns counts into probabilities, which are no longer counts, so it can\u2019t be a backend. As a strategy, the loop calls it without knowing what it is.</p>'],
          ['Tensored mitigation (per qubit) or the full 2\u207F \u00D7 2\u207F matrix?', '<p>Tensored: two calibration circuits instead of 2\u207F, and a correction that costs n passes over the probabilities. It misses errors that depend on neighbors, which this noise model doesn\u2019t have.</p>'],
          ['Clip negative probabilities, or keep them?', '<p>Clip and renormalize: the course shows them as bars, and a negative bar confuses everyone. Expectation values could use the raw quasi-probabilities; note the choice in a comment.</p>']
        ],
        hints: ['<p>Write <code>ReadoutNoise</code> first with the test of the 10% rate. Then calibration: all-zero circuit, all-one circuit, count the flips per qubit.</p>', '<p>The inverse of [[1\u2212e0, e1], [e0, 1\u2212e1]] is [[1\u2212e1, \u2212e1], [\u2212e0, 1\u2212e0]] / (1 \u2212 e0 \u2212 e1). Apply it to each pair of probabilities that differ only in one qubit, one qubit at a time: the same pair loop as sprint 2.</p>']
      },
      refactor: {
        intro: '<p>New classes only. <code>Simulator</code> doesn’t change: it gets an interface by being wrapped.</p>',
        steps: [
          'Create <code>IQuantumBackend</code> and <code>SimulatorBackend</code>.',
          'Create <code>ReadoutNoise</code> as a decorator, with its own random source.',
          'Create <code>ReadoutMitigator</code>: <code>Calibrate</code>, then <code>Mitigate</code> with clipping.',
          'Create <code>Expectation</code> (probabilities, \u27E8Z\u27E9) and <code>VariationalLoop</code> with the parameter-shift step and a run counter.',
          'Run the loop three ways in tests: ideal, noisy, noisy with mitigation.'
        ],
        mistakes: [
          'Using the same random source for the simulator and the noise: changing the noise changes which outcomes the simulator draws, and seeded tests drift.',
          'Calibrating with the ideal backend: the rates come out as zero and mitigation does nothing.',
          'Building the full 2\u207F \u00D7 2\u207F confusion matrix: correct, and slow from about 12 qubits.',
          'Using a finite difference with a small step instead of the parameter shift: with shot noise, the slope is mostly noise.'
        ],
        first: ['QubitLab/Backends.cs', 'QubitLab/ReadoutMitigation.cs', 'QubitLab/HybridLoop.cs'],
        after: '<p>That is the whole simulator: complex amplitudes, registers, circuits, patterns, noise and a hybrid loop, all tested. The Reflect tab looks back at the project.</p>'
      },
      tests: {
        intro: '<p>Statistical tests with seeds and honest ranges: the noise rate within \u00B115%, the mitigated Bell distribution within \u00B13%, the loop\u2019s minimum with and without mitigation, and its exact number of runs.</p>',
        run: '<p>On the starter the spec does not compile. The whole project now has 5 spec files and about 75 tests, and they all run in under a second.</p>',
        challenge: '<p>Add a second decorator, <code>DepolarizingNoise</code>, that replaces each shot with a random bit string with probability p, and show that readout mitigation can’t remove it. Then add zero-noise extrapolation from Level 4: run at noise p, 3p and 5p and extrapolate to zero.</p>'
      },
      reflect: {
        questions: [
          ['Which design patterns does the finished simulator use?', '<p>Adapter (QuantumSim), dependency inversion (IRandomSource), Command and Builder (circuits), Visitor (stats, diagram), Composite (subcircuits), Decorator (noise), Strategy (post-processing), and the quantum patterns: modules for the algorithms, a hybrid module for the loop, readout error mitigation.</p>'],
          ['What did the tests teach you about quantum computing that reading did not?', '<p>Many students name the overshoot of Grover, the phase that is invisible until interference, and the noisy minimum that is the right angle with the wrong value. Each is a test you made green.</p>'],
          ['What would it take to run the same loop on a real QPU?', '<p>One more class: an <code>IQuantumBackend</code> that translates the circuit (the Q# writer from sprint 3), submits a job and returns counts. The loop, the mitigator and the tests don\u2019t change. That is the point of the backend interface.</p>']
        ],
        review: [
          { code: 'public IReadOnlyDictionary<string, int> Run(Circuit c, int shots)\n{\n    var counts = inner.Run(c, shots);\n    counts["0"] = (int)(counts["0"] * 0.96);\n    ...', comment: '<p>Scaling the counts is not noise: it is deterministic, it changes the total number of shots, and it only works for one qubit. Misread each bit of each shot with its probability.</p>' },
          { code: 'var mitigated = mitigator.Mitigate(counts);\nreturn mitigated.Sum(kv => kv.Key == "0" ? kv.Value : -kv.Value);', comment: '<p>Correct for one qubit, and hard-coded to it. <code>Expectation.Z(p, qubit)</code> works for any register and any qubit.</p>' }
        ],
        rubric: ['Both test projects are green.', 'The loop has no idea whether its backend is noisy or mitigated.', 'Every random source in the tests is seeded or fixed.', 'I wrote the depolarizing decorator, or at least its test.'],
        next: '<p>You have finished the Labs and the quantum road map. Go back to the Level 4 checkpoint: most of its questions should now feel like things you have built.</p>'
      }
    })
  }));
})();
