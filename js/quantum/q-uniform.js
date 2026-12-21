(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-uniform', section: 'quantum', kind: 'lesson', category: 'Algorithm pattern', level: 1, circle: 0, minutes: 12,
    name: 'Uniform superposition',
    tagline: 'One H per qubit puts every possible input into play with the same amplitude. Most algorithms begin here.',
    lesson: {
      why: `<p>Many algorithms want to “ask about every input at once”. The first step is always the same: give all 2ⁿ inputs the same amplitude. It costs only n gates, all at the same time, and it is so common that Leymann named it a pattern of its own.</p>`,
      before: ['q-initialization'],
      pattern: {
        name: 'Uniform Superposition',
        intent: 'Give every possible input of an n-qubit register the same amplitude, 1/√2ⁿ, using only n gates.',
        figure: M(['q0 |0⟩', 'q1 |0⟩', 'q2 |0⟩'], [[{ q: 0, g: 'H' }, { q: 1, g: 'H' }, { q: 2, g: 'H' }], [{ box: 'U_f', from: 0, to: 2, cls: 'or' }], [{ q: 0, g: 'H' }, { q: 1, g: 'H' }, { q: 2, g: 'H' }]], 'H on every qubit, the oracle, H again', { regions: [{ from: 0, to: 0, label: 'Uniform', cls: 'c-amber' }, { from: 1, to: 1, label: 'oracle', cls: 'c-green' }, { from: 2, to: 2, label: 'interfere', cls: 'c-blue' }] }),
        figureCaption: 'A layer of H gates at the start, and often again at the end: the skeleton of Deutsch–Jozsa, Bernstein–Vazirani and Grover.',
        stages: ['superpose'],
        problem: 'The algorithm must treat all 2ⁿ inputs alike, for example to query an oracle on all of them, but the register starts in a single input, |00…0⟩.',
        solution: 'Apply H to every qubit. Each qubit becomes |+⟩, and together they hold every bit string with amplitude 1/√2ⁿ.',
        when: 'The algorithm needs every input equally, with no prior knowledge of which ones matter.',
        consequences: 'Cheap: n gates, depth 1. On its own it does nothing useful: measuring gives a random number. It needs later patterns (oracle, interference) to pay off. A uniform superposition over a number of inputs that is not a power of two needs more work.',
        known: 'Deutsch–Jozsa, Bernstein–Vazirani, Simon, Grover, the counting register of Shor and of phase estimation.',
        related: ['q-initialization', 'q-oracle', 'q-amplification']
      },
      concepts: [
        {
          title: 'Every input at the same height',
          picture: `<p>A lottery drum where every ticket is in once, and no ticket is heavier than another. One turn of the drum, and any ticket is as likely as any other. A layer of H gates builds that drum for 2ⁿ tickets with n moves.</p>`,
          guide: { see: 'A slider for the number of qubits. The circuit shows one H per qubit; the bars show all inputs (up to 4 qubits).', play: ['Start at 3 qubits: 8 bars of 12.5%.', 'Go to 4: 16 bars of 6.25%. Only one more gate.', 'Go to 10: 1,024 inputs, still 10 gates in one time step.'], keep: 'n gates, 2ⁿ inputs. That exponential reach is the starting point of every speedup, but by itself it is just a fair random number generator.' },
          see: { widget: 'quniform' },
          name: `<p>Applying H to all n qubits (written H<sup>⊗n</sup>, “H on every qubit”) gives the <dfn>uniform superposition</dfn>: every one of the 2ⁿ basis states with amplitude 1/√2ⁿ. It is the state written <code>|s⟩</code> in Grover’s algorithm.</p>`
        },
        {
          title: 'The same layer, used twice',
          picture: `<p>A choir conductor opens with every singer on the same note, and at the end brings all the voices back into one chord. Many algorithms put the H layer at both ends: once to spread, once to recombine after the oracle has changed some signs.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Before the second H layer</th><th>After it</th></tr></thead><tbody>
<tr><td>all signs equal (uniform)</td><td><span class="q-ket">|000⟩</span> with 100%</td></tr>
<tr><td>half the signs flipped (balanced)</td><td>never <span class="q-ket">|000⟩</span></td></tr>
<tr><td>signs follow a hidden pattern s</td><td><span class="q-ket">|s⟩</span> with 100% (Bernstein–Vazirani)</td></tr>
</tbody></table></div>` },
          name: `<p>H<sup>⊗n</sup> is its own inverse, and it turns sign patterns into basis states. That is why the second H layer is the <dfn>interference</dfn> step of Deutsch–Jozsa and Bernstein–Vazirani. You will assemble Deutsch–Jozsa at the Level 1 checkpoint.</p>`
        }
      ],
      hood: [
        { title: 'The formula', html: `<p>H<sup>⊗n</sup>|0…0⟩ = (1/√2ⁿ) Σ<sub>x</sub> |x⟩. Applied to a basis state |y⟩ instead, it gives (1/√2ⁿ) Σ<sub>x</sub> (−1)<sup>x·y</sup> |x⟩, where x·y counts the positions where both have a 1. Those signs are what the second H layer reads back.</p>` },
        { title: 'When the count is not a power of two', html: `<p>To spread evenly over, say, 5 inputs, H gates are not enough. Common fixes: prepare 8 and reject the extra 3 with a check and a retry, or use a rotation tree (Initialization). Q# has <code>PrepareUniformSuperposition(5, register)</code> in its arithmetic library for this.</p>` }
      ],
      dev: [
        'In Q#: <code>ApplyToEach(H, qs)</code>. In circuit diagrams you will see one H on every wire, in the same column.',
        'Since H is its own inverse, <code>Adjoint</code> of the layer is the same layer, which keeps <code>within … apply</code> blocks simple.'
      ],
      codes: [
        { title: 'Q#: three H gates, eight inputs', fig: M(['q0 |0⟩', 'q1 |0⟩', 'q2 |0⟩'], [[{ q: 0, g: 'H' }, { q: 1, g: 'H' }, { q: 2, g: 'H' }]], 'H on three qubits'), code: `import Std.Diagnostics.*;

operation Main() : Unit {
    use qs = Qubit[3];
    ApplyToEach(H, qs);    // 8 inputs, each with amplitude 1/sqrt(8)
    DumpMachine();
    ResetAll(qs);
}` }
      ],
      myths: [
        ['“After H on all qubits, the computer has computed all answers.”', 'It holds all inputs. Nothing has been computed, and measuring now gives a random input.'],
        ['“A uniform superposition needs 2ⁿ gates.”', 'Only n: one H per qubit. That is the cheap part.']
      ],
      keep: [
        'H on every qubit gives all 2ⁿ inputs the same amplitude, with n gates in one time step.',
        'Alone it is a fair random-number generator; oracles and interference make it useful.',
        'The H layer often appears twice: to spread at the start, to recombine at the end.'
      ],
      next: 'q-entangle'
    },
    quiz: [
      { q: 'How many gates does a uniform superposition of 10 qubits need?', options: ['10', '1,024', '100', '2'], answer: 0, explain: 'One H per qubit.' },
      { q: 'What is the chance of each input after H on 4 qubits?', options: ['1/16', '1/4', '1/8', '1/2'], answer: 0, explain: '2⁴ = 16 inputs, each equally likely.' },
      { q: 'What happens if you measure right after the uniform superposition?', options: ['You get a random input', 'You get the best answer', 'You get 000…0', 'The qubits break'], answer: 0, explain: 'All inputs are equally likely.' },
      { q: 'Why do algorithms often end with another H layer?', options: ['To turn sign patterns into readable answers', 'To put the qubits back to zero for reuse', 'To add noise that hides the answer', 'To copy the result into a second register'], answer: 0, explain: 'The second H layer is the interference step.' },
      { q: 'H on all qubits applied twice gives…', options: ['The starting state again', 'A random state', 'All ones', 'An entangled state'], answer: 0, explain: 'H is its own inverse.' }
    ]
  });
})();
