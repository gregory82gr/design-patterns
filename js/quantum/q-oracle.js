(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-oracle', section: 'quantum', kind: 'lesson', category: 'Algorithm pattern', level: 1, circle: 1, minutes: 16,
    name: 'Oracle (black box)',
    tagline: 'Wrap the problem in a reversible operation the algorithm may call but not open. Every query algorithm is built around one.',
    lesson: {
      why: `<p>Grover, Deutsch–Jozsa, Simon and many others say the same thing: “give me a box that recognizes a good answer, and I will find one with fewer calls to the box”. That box is the <b>oracle</b>. It separates <em>what the problem is</em> (inside the box) from <em>how to search</em> (the algorithm around it), just like an interface separates a contract from its implementations. Speedups of these algorithms are counted in oracle calls.</p>`,
      before: ['q-uniform', 'q-interference'],
      pattern: {
        name: 'Oracle', aka: 'Black box, query operator',
        intent: 'Hide the problem-specific logic inside a reversible quantum operation, so the algorithm can query it on a superposition of inputs.',
        figure: M(['x0', 'x1', 'x2', 'y |0⟩'], [[0, 1, 2].map(q => ({ q, g: 'H' })), [{ box: 'U_f', from: 0, to: 3, cls: 'or big' }], [0, 1, 2].map(q => ({ q, g: 'H' }))], 'The oracle as a box between the superposition and the interference', { regions: [{ from: 1, to: 1, label: 'Oracle: |x⟩|y⟩ → |x⟩|y ⊕ f(x)⟩', cls: 'c-green' }] }),
        figureCaption: 'The algorithm only sees the box’s inputs and outputs. Inside, U_f can be any reversible circuit that computes the yes/no question f(x).',
        stages: ['mark'],
        problem: 'The algorithm needs to ask “is x a good answer?” for many x at once, but ordinary functions are not reversible and can’t run on a superposition.',
        solution: 'Implement f as a reversible operation. <b>Bit-flip oracle</b>: |x⟩|y⟩ → |x⟩|y ⊕ f(x)⟩, the answer is XOR-ed into an extra qubit. <b>Phase oracle</b>: |x⟩ → (−1)<sup>f(x)</sup>|x⟩, the answer becomes a minus sign. The algorithm treats it as a black box and counts calls.',
        when: 'The problem can be phrased as recognizing good answers: search, satisfiability, testing a property of a function, finding a hidden pattern.',
        consequences: 'Separates the problem from the algorithm, so one algorithm (Grover) solves many problems. But the oracle must be built from real gates, and that can be expensive; a speedup in oracle calls is not automatically a speedup in time.',
        known: 'Deutsch, Deutsch–Jozsa, Bernstein–Vazirani, Simon, Grover, amplitude estimation, quantum walks.',
        related: ['q-function-table', 'q-phase-shift', 'q-amplification', 'q-uncompute']
      },
      concepts: [
        {
          title: 'A box you may ask, but not open',
          picture: `<p>A sealed vending machine with one secret button that drops a prize. You can press buttons and see what happens, but not look inside. A classical player presses one button at a time. A quantum player may press a superposition of all buttons in one go, and then needs a clever trick to learn something from it.</p>`,
          guide: { see: 'Two kinds of oracle for the same secret input, and below them a game where you play the classical computer.', play: ['With <b>Phase oracle</b> selected, look at the bars: every input still has 12.5%, but one bar is red (negative).', 'Switch to <b>Bit-flip oracle</b>: the table shows y flipping to 1 only on the secret row.', 'Play the game: ask f(x) one input at a time until you find the secret. Count your questions, then press New secret and try again.'], keep: 'Both oracles carry the same information. The phase oracle hides it in a sign that measurement can’t see, which is exactly what the interference patterns that follow need.' },
          see: { widget: 'qoracle' },
          name: `<p>An <dfn>oracle</dfn> is a reversible operation that computes a yes/no function f(x). The <dfn>bit-flip oracle</dfn> U<sub>f</sub> writes f(x) into an extra qubit with XOR; the <dfn>phase oracle</dfn> O<sub>f</sub> multiplies |x⟩ by −1 when f(x) = 1. The cost of an algorithm in this model is its <dfn>query complexity</dfn>: how many times it calls the oracle.</p>`
        },
        {
          title: 'Inside the box: gates that recognize one input',
          picture: `<p>A combination lock that clicks only on 1-0-1. Inside, each wheel is checked; where the wheel should be 0, it is turned over first so that “all wheels at 1” means “correct combination”, then turned back.</p>`,
          see: { html: `<div class="q-mini">${M(['x0', 'x1', 'x2'], [[{ q: 1, g: 'X' }], [{ c: [0, 1], t: 2, g: 'Z' }], [{ q: 1, g: 'X' }]], 'A phase oracle that marks 101', { regions: [{ from: 0, to: 0, label: 'turn 0 → 1', cls: 'c-amber' }, { from: 1, to: 1, label: 'all ones? flip sign', cls: 'c-green' }, { from: 2, to: 2, label: 'turn back', cls: 'c-amber' }] })}</div>
<p class="small">A doubly-controlled Z flips the sign only when all three qubits are 1. The X gates on q1, before and after, make that happen for 101 instead of 111. Every other input passes through unchanged.</p>` },
          name: `<p>Real oracles are built from <dfn>multi-controlled gates</dfn> (Toffoli, controlled Z) plus X gates that select which digits must be 0. An oracle for a real problem, such as “does this assignment satisfy the formula?”, is a reversible circuit for the whole check, usually with helper qubits that are cleaned up afterwards (the Uncompute pattern).</p>`
        }
      ],
      hood: [
        { title: 'From bit-flip to phase', html: `<p>If the target qubit y is prepared as |−⟩ = (|0⟩ − |1⟩)/√2, a bit-flip oracle acts like a phase oracle: flipping |−⟩ gives −|−⟩, so the minus sign lands on |x⟩. This trick is called phase kickback and gets its own lesson (Phase shift).</p>` },
        { title: 'Why reversible?', html: `<p>Quantum gates are unitary, so every operation must be undoable. A function like AND loses information (three inputs give 0), so it can’t be a gate by itself. Keeping x and XOR-ing the answer into a fresh qubit makes any function reversible: running U<sub>f</sub> twice gives y ⊕ f(x) ⊕ f(x) = y.</p>` }
      ],
      dev: [
        'Design oracles like interfaces: the algorithm takes the oracle as a parameter. In Q#, pass it as an operation value, e.g. <code>oracle : (Qubit[] =&gt; Unit is Adj)</code>.',
        'Make oracles adjoint-able (<code>is Adj</code>), so algorithms can undo them and so <code>within … apply</code> works.',
        'Test an oracle classically first: run it on each basis state in a simulator and compare with the truth table.'
      ],
      codes: [
        { title: 'Q#: a phase oracle for the input 101', fig: M(['q0', 'q1', 'q2'], [[0, 1, 2].map(q => ({ q, g: 'H' })), [{ q: 1, g: 'X' }], [{ c: [0, 1], t: 2, g: 'Z' }], [{ q: 1, g: 'X' }]], 'Uniform superposition, then the oracle', { regions: [{ from: 1, to: 3, label: 'MarkFive', cls: 'c-green' }] }), code: `import Std.Diagnostics.*;

// Phase oracle that marks the input 101: flips the sign of |101⟩ only.
operation MarkFive(qs : Qubit[]) : Unit is Adj {
    within {
        X(qs[1]);                      // turn the 0 digit into a 1 for a moment
    } apply {
        Controlled Z([qs[0], qs[1]], qs[2]);   // sign flip where all three are 1
    }
}

operation Main() : Unit {
    use qs = Qubit[3];
    ApplyToEach(H, qs);
    MarkFive(qs);
    DumpMachine();     // every amplitude 0.3536, but |101⟩ is -0.3536
    ResetAll(qs);
}` },
        { title: 'C#: the oracle as an interface, tested classically', code: `// The algorithm only depends on this contract.
IOracle oracle = new SecretInput(5);

int calls = 0;
for (int x = 0; x < 8; x++)
{
    calls++;
    if (oracle.IsGood(x)) { Console.WriteLine($"found {x} after {calls} calls"); break; }
}

interface IOracle { bool IsGood(int x); }

sealed class SecretInput(int secret) : IOracle
{
    public bool IsGood(int x) => x == secret;
}` }
      ],
      myths: [
        ['“The oracle already knows the answer, so it’s cheating.”', 'The oracle only <em>recognizes</em> answers, like a checker. Recognizing a solution (is this Sudoku filled correctly?) is often far easier than finding one.'],
        ['“Fewer oracle calls always means a faster program.”', 'Only if the oracle is cheap to build. A huge oracle circuit, called a few times, can still be slower than a classical search.']
      ],
      keep: [
        'An oracle is a reversible box that recognizes good answers; the algorithm may call it, not open it.',
        'Bit-flip oracle: XOR f(x) into an extra qubit. Phase oracle: a minus sign on good inputs.',
        'Speedups of query algorithms are counted in oracle calls.',
        'Build oracles from multi-controlled gates; make them adjoint-able and test them classically.'
      ],
      next: 'q-function-table'
    },
    quiz: [
      { q: 'What does a phase oracle do to a marked input |x⟩?', options: ['Multiplies it by −1', 'Measures it once', 'Removes it from the state', 'Copies it into y'], answer: 0, explain: 'O_f |x⟩ = (−1)^f(x) |x⟩.' },
      { q: 'Why does a bit-flip oracle keep x and XOR the result into y?', options: ['To make the function reversible', 'To make the circuit run faster', 'So that x can be measured later', 'To protect it against noise'], answer: 0, explain: 'Keeping x means nothing is lost, so the operation can be undone.' },
      { q: 'How is the speed of a query algorithm usually measured?', options: ['By the number of oracle calls', 'By the number of qubits', 'In seconds on a laptop', 'By lines of Q#'], answer: 0, explain: 'That is query complexity.' },
      { q: 'After a phase oracle on a uniform superposition, the chances of the inputs are…', options: ['All still equal', 'All on the marked input', 'Zero for the marked input', 'Random'], answer: 0, explain: 'A sign doesn’t change chances.' },
      { q: 'Which software idea is closest to the oracle pattern?', options: ['Programming to an interface', 'A shared global variable', 'A singleton object', 'A database index'], answer: 0, explain: 'The algorithm depends on the contract, not on the implementation.' }
    ]
  });
})();
