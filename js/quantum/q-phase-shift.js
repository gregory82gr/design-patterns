(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-phase-shift', section: 'quantum', kind: 'lesson', category: 'Algorithm pattern', level: 1, circle: 2, minutes: 16,
    name: 'Phase shift (phase kickback)',
    tagline: 'Mark good answers with a minus sign instead of a value. The sign is invisible to measurement, and exactly what interference needs.',
    lesson: {
      why: `<p>A value in a helper qubit is information you would have to clean up. A <b>phase</b> is information that lives in the sign of an amplitude: free of garbage, invisible to measurement, and ready for interference to turn into a visible answer. Nearly every algorithm marks answers this way. The trick that turns a bit-flip oracle into a phase is called <b>phase kickback</b>, and the first quantum algorithm ever, Deutsch’s, is built on it.</p>`,
      before: ['q-oracle', 'q-interference'],
      pattern: {
        name: 'Phase Shift', aka: 'Phase kickback, phase oracle',
        intent: 'Mark the inputs of interest by changing the phase of their amplitudes (usually a minus sign), so that a later interference step can amplify or detect them.',
        figure: M(['x', 'y |1⟩'], [[{ q: 0, g: 'H' }, { q: 1, g: 'H' }], [{ box: 'U_f', from: 0, to: 1, cls: 'or big' }], [{ q: 0, g: 'H' }], [{ q: 0, g: 'M' }]], 'Deutsch’s algorithm', { regions: [{ from: 0, to: 0, label: 'y becomes |−⟩', cls: 'c-amber' }, { from: 1, to: 1, label: 'kickback: (−1)^f(x)', cls: 'c-green' }, { from: 2, to: 3, label: 'interfere, read', cls: 'c-blue' }] }),
        figureCaption: 'With the target in |−⟩, the oracle’s bit flip turns into a minus sign on x. The last H turns “same sign” into 0 and “opposite signs” into 1.',
        stages: ['mark', 'interfere'],
        problem: 'Writing f(x) into a helper creates garbage and entanglement. The algorithm only needs to know which inputs are good, in a form that interference can act on.',
        solution: 'Multiply good inputs by −1 (or another phase e<sup>iφ</sup>). Either build a phase oracle directly (controlled Z, phase gates), or prepare the target of a bit-flip oracle in |−⟩ so the flip “kicks back” a −1 onto the input.',
        when: 'Whenever an interference step follows: Grover, Deutsch–Jozsa, Bernstein–Vazirani, phase estimation.',
        consequences: 'No garbage, no measurement-visible change, so it can’t be checked by just measuring. Global phases (the same sign on everything) mean nothing; only relative phases matter.',
        known: 'Deutsch and Deutsch–Jozsa, Grover’s oracle, phase estimation (controlled powers of U kick phases into the counting register), Shor.',
        related: ['q-oracle', 'q-amplification', 'q-qft']
      },
      concepts: [
        {
          title: 'One question that classically needs two',
          picture: `<p>A coin that may be fair (heads on one side, tails on the other) or fake (the same on both sides). Classically you must look at both sides. Deutsch’s algorithm checks with a single look, by letting both sides “vote” with a sign and listening to whether the votes agree.</p>`,
          guide: { see: 'Deutsch’s algorithm. Pick one of the four functions of one bit. The first bars show the state just after the oracle; the second shows the chance that x reads 1 at the end.', play: ['Pick <b>f(x) = 0</b> or <b>f(x) = 1</b> (constant): x reads 0 every time.', 'Pick <b>f(x) = x</b> or <b>NOT x</b> (balanced): x reads 1 every time.', 'Look at the first bars: the balanced functions leave x with opposite signs on its two parts.', 'Untick the box so y starts in |0⟩: the trick stops working.'], keep: 'The oracle was called once. Its answer arrived as a sign on x, not as a value in y. The minus sign of |−⟩ is what moves the information.' },
          see: { widget: 'qdeutsch' },
          name: `<p><dfn>Phase kickback</dfn>: when the target of a controlled operation is in a state that the operation only multiplies by a phase (|−⟩ for X), that phase appears on the control instead. Deutsch’s algorithm (1985) uses it to tell a <dfn>constant</dfn> function of one bit from a <dfn>balanced</dfn> one with one call.</p>`
        },
        {
          title: 'Why the minus sign moves',
          picture: `<p>Flipping a pancake that is the same on both sides changes nothing you can see. |−⟩ is almost such a pancake: flipping it (X) leaves it the same, apart from a minus sign. That leftover sign has to go somewhere, and in a shared state it “belongs” to the whole branch, which includes x.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Step</th><th>State of x and y</th></tr></thead><tbody>
<tr><td>Start, after the two H gates</td><td>(|0⟩ + |1⟩) ⊗ |−⟩</td></tr>
<tr><td>Oracle: y ⊕= f(x). X|−⟩ = −|−⟩</td><td>((−1)<sup>f(0)</sup>|0⟩ + (−1)<sup>f(1)</sup>|1⟩) ⊗ |−⟩</td></tr>
<tr><td>Constant f: same signs</td><td>±|+⟩ ⊗ |−⟩, so H gives |0⟩</td></tr>
<tr><td>Balanced f: opposite signs</td><td>±|−⟩ ⊗ |−⟩, so H gives |1⟩</td></tr>
</tbody></table></div>
<p class="small">y is the same before and after; only x changed. That is why y can be thrown away (reset) at the end, with no uncompute needed.</p>` },
          name: `<p>Only the <dfn>relative phase</dfn> between amplitudes matters. A minus sign on every amplitude at once is a <dfn>global phase</dfn> and has no effect at all, which is why constant f = 1 and f = 0 give the same result.</p>`
        }
      ],
      hood: [{ title: 'Phases other than −1', html: `<p>Phase estimation generalizes the trick: if |ψ⟩ is an eigenstate of U with U|ψ⟩ = e<sup>2πiθ</sup>|ψ⟩, then controlled-U kicks e<sup>2πiθ</sup> onto the control. Repeating with U, U², U⁴, … writes the digits of θ into a register, and the inverse QFT reads them out. Shor’s algorithm is phase estimation for multiplication modulo N.</p>` }],
      dev: [
        'When you can, write phase oracles directly with <code>Controlled Z</code> or <code>R1</code>: they need no extra target qubit.',
        'When reusing a bit-flip oracle, prepare the target with <code>X</code> then <code>H</code> (|−⟩); undo with <code>H</code> then <code>X</code>, or just <code>Reset</code> it at the end.',
        'A phase is invisible to <code>M</code>. To test a phase oracle, check amplitudes with <code>DumpMachine</code> in a simulator, or add an H and measure.'
      ],
      codes: [
        { title: 'Q#: Deutsch’s algorithm', fig: M(['x |0⟩', 'y |0⟩'], [[{ q: 1, g: 'X' }], [{ q: 0, g: 'H' }, { q: 1, g: 'H' }], [{ c: 0, t: 1 }], [{ q: 1, g: 'X' }], [{ q: 0, g: 'H' }], [{ q: 0, g: 'M' }]], 'Deutsch’s algorithm for f(x) = NOT x', { regions: [{ from: 2, to: 3, label: 'Oracle: NOT x', cls: 'c-green' }] }), code: `// The hidden function: f(x) = NOT x, written as y ^= f(x).
operation Oracle(x : Qubit, y : Qubit) : Unit {
    CNOT(x, y);
    X(y);
}

operation Main() : Result {
    use (x, y) = (Qubit(), Qubit());
    X(y);
    H(x);
    H(y);              // y is now |−⟩: f(x) will be kicked back as a phase on x
    Oracle(x, y);
    H(x);
    Reset(y);
    return MResetZ(x); // Zero: constant, One: balanced (here: One)
}` }
      ],
      myths: [
        ['“The oracle changed y, so y holds the answer.”', 'y is |−⟩ before and after. The answer moved to x as a sign.'],
        ['“A phase change is too small to matter.”', 'It changes nothing you can measure now, and everything after interference.']
      ],
      keep: [
        'Mark good answers with a minus sign: no garbage, invisible to measurement.',
        'Phase kickback: a bit-flip oracle with its target in |−⟩ acts as a phase oracle.',
        'Deutsch: one call tells constant from balanced; classically you need two.',
        'Only relative phases matter; a global phase does nothing.'
      ],
      next: 'q-amplification'
    },
    quiz: [
      { q: 'In which state must the target qubit be for phase kickback with an X-type oracle?', options: ['|−⟩', '|0⟩', '|+⟩', '|1⟩'], answer: 0, explain: 'X|−⟩ = −|−⟩.' },
      { q: 'What does Deutsch’s algorithm decide with one oracle call?', options: ['Whether f is constant or balanced', 'The exact value of f(0)', 'The period of the function f', 'Which of the inputs is marked'], answer: 0, explain: 'A global property, with one call.' },
      { q: 'Why can a measurement right after a phase oracle not see the marking?', options: ['A sign doesn’t change any chance', 'The oracle measures first', 'Signs are lost at once', 'It can see it'], answer: 0, explain: 'Chance = amplitude squared.' },
      { q: 'What is a global phase?', options: ['The same phase on every amplitude', 'A phase on one qubit', 'A phase on the marked item', 'A rotation of 180°'], answer: 0, explain: 'It has no physical effect.' },
      { q: 'After Deutsch’s oracle, what happened to y?', options: ['Nothing: it is still |−⟩', 'It holds f(x)', 'It was measured', 'It is entangled with x'], answer: 0, explain: 'The sign went to x.' }
    ]
  });
})();
