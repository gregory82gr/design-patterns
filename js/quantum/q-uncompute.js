(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-uncompute', section: 'quantum', kind: 'lesson', category: 'Algorithm pattern', level: 1, circle: 1, minutes: 15,
    name: 'Uncompute',
    tagline: 'Compute into helper qubits, use the result, then run the steps backwards so the helpers forget. Otherwise interference breaks.',
    lesson: {
      why: `<p>Real oracles need scratch space: helper qubits (ancillas) that hold intermediate results. In ordinary code you would just leave temporary variables behind. In a quantum program, a helper that still remembers something about the input is entangled with it, and acts like a spy that saw which path was taken. Interference then stops working. <b>Uncompute</b> is the cleanup pattern, and Q# builds it into the language.</p>`,
      before: ['q-function-table', 'q-entanglement'],
      pattern: {
        name: 'Uncompute', aka: 'Compute–copy–uncompute, Bennett’s trick',
        intent: 'Return helper qubits to |0⟩ after use by applying the inverse of the steps that computed them, so they are no longer entangled with the data.',
        figure: M(['x', 'a |0⟩', 'out'], [[{ box: 'U', from: 0, to: 1, cls: 'or' }], [{ c: 1, t: 2 }], [{ box: 'U†', from: 0, to: 1, cls: 'un' }]], 'Compute, use, uncompute', { regions: [{ from: 0, to: 0, label: 'compute', cls: 'c-amber' }, { from: 1, to: 1, label: 'use / copy', cls: 'c-blue' }, { from: 2, to: 2, label: 'uncompute', cls: 'c-green' }] }),
        figureCaption: 'U computes into the helper a, the middle step uses it (here: copies it with a CNOT), and U† (U run backwards) resets a to |0⟩.',
        stages: ['mark'],
        problem: 'Helper qubits used inside an oracle still hold intermediate results. They are entangled with the input, so later interference no longer works, and they can’t be released or reused.',
        solution: 'After using the helper’s value, apply the inverse of the computation (U†, the gates in reverse order, each one inverted). Only the wanted effect (a phase, or a copied result) remains; the helpers are back to |0⟩.',
        when: 'Every time an oracle or arithmetic step uses scratch qubits. In practice: almost always.',
        consequences: 'Roughly doubles the gates of the computed part, but keeps the qubit count low and the interference intact. Q#’s <code>within { … } apply { … }</code> writes the uncompute for you.',
        known: 'Grover oracles for SAT and other problems, reversible arithmetic (adders, modular exponentiation in Shor), quantum chemistry circuits.',
        related: ['q-oracle', 'q-function-table', 'q-amplification']
      },
      concepts: [
        {
          title: 'A spy that remembers the path',
          picture: `<p>Two roads lead to the same village. If nobody notes which road a traveler took, the two possibilities can blend (interfere). If a toll booth on one road writes down every car, the two histories are different, and they can no longer blend. A helper qubit that still holds a result is that toll booth.</p>`,
          guide: { see: 'A two-qubit Grover search for |11⟩. The oracle uses a helper qubit a: it computes x0 AND x1 into a, flips the sign where a = 1, and then (with the box ticked) uncomputes a.', play: ['With uncompute ticked: |11⟩ comes out with 100%, and the helper always reads 0.', 'Untick it: the helper keeps x0 AND x1, the bars spread out, and |11⟩ wins only part of the time.', 'Tick it again and compare the circuit: the only change is one Toffoli at the end of the oracle.'], keep: 'The same circuit, plus one gate that cleans up, is the difference between a working algorithm and a noisy coin. Leftover information in helpers destroys interference.' },
          see: { widget: 'quncompute' },
          name: `<p>Helper qubits are called <dfn>ancillas</dfn>. A helper left holding a value is said to carry <dfn>garbage</dfn>. Running the computation backwards to erase it is <dfn>uncomputation</dfn>, an idea from Charles Bennett’s 1973 work on reversible computing.</p>`
        },
        {
          title: 'Q# writes the second half for you',
          picture: `<p>A recipe that says “open the jar, take a spoon, close the jar”. Opening and closing are mirror images, so the recipe only needs to say: within “jar open”, take a spoon. Q#’s <code>within … apply</code> works the same way.</p>`,
          see: { html: `<div class="q-compare"><div><h4>What you write</h4><pre><code>within {
    CCNOT(x[0], x[1], a);
} apply {
    Z(a);
}</code></pre></div><div><h4>What runs</h4><div class="q-mini">${M(['x0', 'x1', 'a |0⟩'], [[{ c: [0, 1], t: 2 }], [{ q: 2, g: 'Z' }], [{ c: [0, 1], t: 2, cls: 'un' }]], 'Compute, use, uncompute', { regions: [{ from: 0, to: 0, label: 'within', cls: 'c-amber' }, { from: 1, to: 1, label: 'apply', cls: 'c-blue' }, { from: 2, to: 2, label: 'Adjoint within', cls: 'c-green' }] })}</div></div></div>` },
          name: `<p>Q# runs the <code>within</code> block, then <code>apply</code>, then the <dfn>adjoint</dfn> of the <code>within</code> block automatically. That is why operations used there must be adjoint-able: <code>ApplyToEachA</code> instead of <code>ApplyToEach</code>, and your own operations marked <code>is Adj</code>.</p>`
        }
      ],
      hood: [{ title: 'Why the garbage breaks interference', html: `<p>Without uncompute, the state after the oracle is Σ ±|x⟩|g(x)⟩. For interference, two amplitudes must belong to the same basis state; but |x⟩|g(x)⟩ and |x′⟩|g(x′)⟩ differ in the helper whenever g(x) ≠ g(x′), so they can never add up. Resetting the helper to |0⟩ for every x makes them comparable again.</p>` }],
      dev: [
        'Use <code>within { compute } apply { use }</code> whenever helpers are involved; let Q# generate the inverse instead of writing it by hand.',
        'Q# checks at release time that a helper is back in |0⟩ in simulation; a “released qubits not in zero state” error usually means a missing uncompute.',
        'Measuring and resetting a helper is not a substitute: the measurement itself collapses the superposition.'
      ],
      codes: [
        { title: 'Q#: a helper qubit, cleaned up with within/apply', fig: M(['x0', 'x1', 'a |0⟩'], [[{ q: 0, g: 'H' }, { q: 1, g: 'H' }], [{ c: [0, 1], t: 2 }], [{ q: 2, g: 'Z' }], [{ c: [0, 1], t: 2, cls: 'un' }], [{ box: 'D', from: 0, to: 1, cls: 'or' }], [{ q: 0, g: 'M' }, { q: 1, g: 'M' }]], 'Grover for |11⟩ with a helper qubit', { regions: [{ from: 1, to: 3, label: 'oracle with uncompute', cls: 'c-green' }, { from: 4, to: 4, label: 'diffusion', cls: 'c-blue' }] }), code: `operation MarkElevenWithHelper(x : Qubit[]) : Unit {
    use a = Qubit();
    within {
        CCNOT(x[0], x[1], a);     // compute: a = x0 AND x1
    } apply {
        Z(a);                     // use: flip the sign where a = 1
    }                             // uncompute: Q# runs the "within" block backwards
}                                 // a is |0⟩ again and can be released

operation Main() : Result[] {
    use x = Qubit[2];
    ApplyToEach(H, x);
    MarkElevenWithHelper(x);
    // diffusion: reflect about the average
    within { ApplyToEachA(H, x); ApplyToEachA(X, x); } apply { CZ(x[0], x[1]); }
    return MResetEachZ(x);        // [One, One] every time
}` },
        { title: 'C#: the same idea in classical code', note: 'A scope that always undoes what it set up is a familiar shape: <code>using</code> and <code>IDisposable</code>.', code: `var log = new List<string>();
using (new Scope(log, "compute a = x0 AND x1", "uncompute a"))
{
    log.Add("use a: flip the sign");
}
Console.WriteLine(string.Join(" -> ", log));

sealed class Scope : IDisposable
{
    private readonly List<string> _log; private readonly string _undo;
    public Scope(List<string> log, string doIt, string undo) { _log = log; _undo = undo; log.Add(doIt); }
    public void Dispose() => _log.Add(_undo);
}` }
      ],
      myths: [
        ['“Just measure the helper and reset it.”', 'Measuring the helper tells the universe which branch you are in, and collapses the superposition you wanted to keep.'],
        ['“Uncompute is an optimization you can skip.”', 'Without it, the algorithm is usually wrong, not just slower.']
      ],
      keep: [
        'Helper qubits that still hold results are entangled with the data and spoil interference.',
        'Uncompute = run the computing steps backwards after using the result.',
        'Q#: <code>within { compute } apply { use }</code>; the compute part must be adjoint-able.',
        'It costs extra gates, but saves qubits and keeps the algorithm correct.'
      ],
      next: 'q-phase-shift'
    },
    quiz: [
      { q: 'Why must helper qubits be uncomputed?', options: ['Leftover values entangle them and spoil interference', 'Each helper qubit is billed by the minute', 'Q# can’t measure helper qubits at all', 'Uncomputing makes the circuit shorter'], answer: 0, explain: 'Garbage in a helper keeps paths apart.' },
      { q: 'What does uncompute apply?', options: ['The inverse of the computing steps', 'A measurement of every helper', 'A random gate on each qubit', 'H on every qubit in the register'], answer: 0, explain: 'U†, the steps backwards.' },
      { q: 'In Q#, what runs after the apply block of within/apply?', options: ['The adjoint of the within block', 'Nothing', 'A reset of all qubits', 'The apply block again'], answer: 0, explain: 'Q# generates the inverse.' },
      { q: 'Why use ApplyToEachA instead of ApplyToEach inside within?', options: ['It is adjoint-able', 'It is faster', 'It measures', 'It uses fewer qubits'], answer: 0, explain: 'The within block must be invertible.' },
      { q: 'Why is measuring and resetting a helper not the same as uncomputing it?', options: ['The measurement collapses the superposition', 'Reset is too slow on real hardware', 'It needs more helper qubits', 'It is exactly the same thing'], answer: 0, explain: 'Measurement reveals which branch, destroying interference.' }
    ]
  });
})();
