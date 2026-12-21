(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-function-table', section: 'quantum', kind: 'lesson', category: 'Algorithm pattern', level: 1, circle: 1, minutes: 13,
    name: 'Function table',
    tagline: 'Feed a superposition into U_f and the register holds the whole table of f at once. Reading it is the hard part.',
    lesson: {
      why: `<p>This is the pattern people mean when they say “a quantum computer tries all answers at once”. It is true, in a limited way: one run writes every row of a function’s table into the register. What popular articles leave out is that a measurement gives you only <em>one</em> random row. Knowing both halves of that sentence is what separates real understanding from hype.</p>`,
      before: ['q-oracle'],
      pattern: {
        name: 'Function Table', aka: 'Quantum parallelism',
        intent: 'Compute f(x) for all inputs x in one application of U_f, by giving it a uniform superposition of inputs.',
        figure: M(['x0 |0⟩', 'x1 |0⟩', 'y |0⟩'], [[{ q: 0, g: 'H' }, { q: 1, g: 'H' }], [{ box: 'U_f', from: 0, to: 2, cls: 'or big' }], [{ q: 0, g: 'M' }, { q: 1, g: 'M' }, { q: 2, g: 'M' }]], 'Uniform superposition into U_f', { regions: [{ from: 0, to: 0, label: 'all x', cls: 'c-amber' }, { from: 1, to: 1, label: 'all f(x)', cls: 'c-green' }, { from: 2, to: 2, label: 'one row', cls: 'c-violet' }] }),
        figureCaption: 'After U_f the register is Σ|x⟩|f(x)⟩: the whole table. Measuring right away gives one random row, no better than computing f once classically.',
        stages: ['superpose', 'mark'],
        problem: 'An algorithm needs information that depends on f at many inputs, such as a global property (is f constant? what is its period?).',
        solution: 'Prepare a uniform superposition of inputs, then apply the bit-flip oracle once: Σ<sub>x</sub>|x⟩|0⟩ → Σ<sub>x</sub>|x⟩|f(x)⟩. Follow with interference that turns the global property into a readable answer.',
        when: 'The question is about f as a whole, not about one value of it.',
        consequences: 'Exponentially many values for the price of one call, but only one row can be read out. Useful only with a later step (interference, QFT, amplitude amplification) that combines the rows.',
        known: 'Deutsch–Jozsa, Simon, the modular-exponentiation step of Shor (the table of a<sup>x</sup> mod N).',
        related: ['q-oracle', 'q-uniform', 'q-qft']
      },
      concepts: [
        {
          title: 'The whole table in one run',
          picture: `<p>A library that prints every page of a book onto one sheet of transparent film, all stacked on top of each other. The information is there, but if you hold it up to the light, you can only make out one page, chosen at random. To get anything more, you need a clever filter.</p>`,
          guide: { see: 'Pick a function of two bits. The circuit computes it into the third qubit; the table and the bars show what the register holds afterwards.', play: ['Pick <b>x0 AND x1</b>: a Toffoli gate. Four rows, and only |111⟩ has y = 1.', 'Pick <b>x0 XOR x1</b>: two CNOTs build it.', 'Pick <b>always 1</b>: just an X on y, the inputs play no role.', 'Notice that every row has 25%: measuring picks one at random.'], keep: 'One application of U_f writes all four rows. The catch is in the bars: a measurement reads one row, so you need a further pattern to extract a global answer.' },
          see: { widget: 'qftable' },
          name: `<p>Applying U<sub>f</sub> to a uniform superposition is called <dfn>quantum parallelism</dfn>. The result Σ|x⟩|f(x)⟩ is entangled: each input is linked to its own output. AND of two bits needs the <dfn>Toffoli gate</dfn> (CCNOT), which flips the target when both controls are 1.</p>`
        },
        {
          title: 'What the table is good for',
          picture: `<p>You can’t read every number in a stack of films, but a filter can tell you whether all the pages are the same, or at what rhythm they repeat. Global questions about f, not individual values, are where this pattern pays off.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Question about f</th><th>Classical calls</th><th>Quantum calls</th><th>Extraction step</th></tr></thead><tbody>
<tr><td>Is f(0) = f(1)? (Deutsch)</td><td>2</td><td>1</td><td>H on the input</td></tr>
<tr><td>Constant or balanced, n bits (Deutsch–Jozsa)</td><td>up to 2ⁿ⁻¹ + 1</td><td>1</td><td>H on every input qubit</td></tr>
<tr><td>Hidden XOR-period (Simon)</td><td>about 2ⁿᐟ²</td><td>about n</td><td>H, then linear algebra</td></tr>
<tr><td>Period of aˣ mod N (Shor)</td><td>exponential (best known)</td><td>polynomial</td><td>QFT</td></tr>
</tbody></table></div>` },
          name: `<p>The function table is always the middle of a sandwich: <b>uniform superposition</b> before it, an <b>interference</b> step after it. On its own it gives no speedup at all.</p>`
        }
      ],
      hood: [{ title: 'Why you can’t read more than one row', html: `<p>Measuring n + 1 qubits gives n + 1 classical bits, never more (Holevo’s bound in spirit). The table has 2ⁿ entries, so most of it is lost unless interference compresses the answer you want into a few bits first.</p>` }],
      dev: [
        'Arithmetic oracles (adders, multipliers, modular exponentiation) are function tables; Q#’s <code>Std.Arithmetic</code> library provides reversible versions.',
        'Every function table leaves the output register entangled with the input. If the output is only a helper, it must be uncomputed later (next lesson).'
      ],
      codes: [
        { title: 'Q#: the truth table of AND in one step', fig: M(['x0 |0⟩', 'x1 |0⟩', 'y |0⟩'], [[{ q: 0, g: 'H' }, { q: 1, g: 'H' }], [{ c: [0, 1], t: 2 }]], 'H on the inputs, then a Toffoli'), code: `import Std.Diagnostics.*;

operation Main() : Unit {
    use (x, y) = (Qubit[2], Qubit());
    ApplyToEach(H, x);
    CCNOT(x[0], x[1], y);    // y = x0 AND x1, for all four rows at once
    DumpMachine();           // |000⟩, |010⟩, |100⟩, |111⟩: the truth table
    ResetAll(x + [y]);
}` }
      ],
      myths: [
        ['“A quantum computer tries every answer and gives you the best one.”', 'It computes every row, then a measurement gives one random row. Only an interference step can bias that toward useful answers.'],
        ['“Quantum parallelism is like running 2ⁿ threads.”', 'Threads each give you a result you can read. Here you can read only one.']
      ],
      keep: [
        'Uniform superposition + U_f = the whole table Σ|x⟩|f(x)⟩ in one call.',
        'A measurement reads one random row: no speedup by itself.',
        'It pays off for global questions, with an interference step after it.',
        'AND needs a Toffoli; the output qubit is entangled with the input.'
      ],
      next: 'q-uncompute'
    },
    quiz: [
      { q: 'After U_f on a uniform superposition of 2 input qubits, how many rows does the register hold?', options: ['4', '1', '2', '8'], answer: 0, explain: 'One row per input: 2² = 4.' },
      { q: 'What do you get if you measure the function table right away?', options: ['One random row', 'All rows', 'The most common value', 'Nothing'], answer: 0, explain: 'Measurement picks one basis state.' },
      { q: 'Which gate computes y = x0 AND x1 reversibly?', options: ['Toffoli (CCNOT)', 'Hadamard (H)', 'Phase flip (Z)', 'A single CNOT'], answer: 0, explain: 'Two controls, one target.' },
      { q: 'For which kind of question does the function table help?', options: ['Global properties of f', 'One value f(x)', 'Storing big data', 'Faster I/O'], answer: 0, explain: 'Interference extracts a global property.' },
      { q: 'What usually comes right after the function table in an algorithm?', options: ['An interference step', 'Another measurement', 'A reset', 'Nothing'], answer: 0, explain: 'H layers or the QFT combine the rows.' }
    ]
  });
})();
