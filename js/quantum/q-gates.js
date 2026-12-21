(function () {
  DPS.registerPattern({
    id: 'q-gates', section: 'quantum', kind: 'lesson', category: 'Foundations', level: 0, circle: 0, minutes: 16,
    name: 'Gates: turning the arrow',
    tagline: 'Quantum gates move the arrow without looking at it. X, Z and H are three mirrors, and every gate can be undone.',
    lesson: {
      why: `<p>A program changes data. A quantum program changes arrows, using <b>gates</b>. A gate acts on a qubit without measuring it, so the arrow survives and can be turned again and again before the one final reading. Just three gates, X, Z and H, already show the most important behaviors, including a first taste of the trick behind every quantum algorithm.</p>`,
      before: ['q-bits', 'q-measurement'],
      concepts: [
        {
          title: 'X: the quantum NOT',
          picture: `<p>A NOT gate in a classical chip turns 0 into 1 and 1 into 0. Picture a mirror placed diagonally between “up” and “right”: the reflection of an up arrow points right, and the reflection of a right arrow points up.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Before X</th><th>After X</th></tr></thead><tbody>
<tr><td>|0⟩ (up)</td><td>|1⟩ (right)</td></tr><tr><td>|1⟩ (right)</td><td>|0⟩ (up)</td></tr><tr><td>0.87|0⟩ + 0.5|1⟩ (75/25)</td><td>0.5|0⟩ + 0.87|1⟩ (25/75)</td></tr></tbody></table></div>
<p class="small">X swaps the two amplitudes. On a superposition it swaps the chances too.</p>` },
          name: `<p>The <dfn>X gate</dfn> (also called NOT or bit flip) swaps the amplitudes of |0⟩ and |1⟩. On the circle it is a mirror along the 45° line.</p>`
        },
        {
          title: 'Z and H: a sign flip and the 50/50 maker',
          picture: `<p>Two more mirrors. <b>Z</b> is a mirror standing straight up: an arrow to the right of it (positive |1⟩ shadow) lands on the left (negative |1⟩ shadow). <b>H</b> is a mirror tilted by 22.5°, halfway between “up” and the 45° line: it reflects an up arrow onto the even split.</p>`,
          guide: { title: 'How to use the gate bench (start here)', see: 'The qubit circle from the first lesson. The three buttons apply a gate; the dashed line shows the mirror the gate used. The list shows the gates so far. The bars show the chances and, next to them, the amplitudes; a red bar means a negative amplitude.', play: ['Press <b>H</b> once: |0⟩ becomes the even split |+⟩.', 'Press <b>H</b> again: back to |0⟩. A mirror applied twice undoes itself.', 'Reset, then press <b>X</b>, then <b>H</b>: you reach |−⟩, also 50/50, but with a negative |1⟩ amplitude.', 'Now solve the challenge at the top: reach |1⟩ with only H and Z.'], keep: '|+⟩ and |−⟩ give exactly the same chances, 50/50, yet a second H sends them to different places: |+⟩ to |0⟩ and |−⟩ to |1⟩. The sign was invisible to measurement but not to the next gate. That is interference, in miniature.' },
          see: { widget: 'qgates', opts: { goal: true } },
          name: `<p>The <dfn>Z gate</dfn> (phase flip) keeps the chances and flips the sign of the |1⟩ amplitude. The <dfn>Hadamard gate</dfn> <dfn>H</dfn> turns |0⟩ into <code>|+⟩ = 0.71|0⟩ + 0.71|1⟩</code> and |1⟩ into <code>|−⟩ = 0.71|0⟩ − 0.71|1⟩</code>, and turns them back. H is the most used gate in quantum computing: it creates superposition at the start of an algorithm and recombines it at the end.</p>`
        },
        {
          title: 'Every gate can be undone',
          picture: `<p>Shuffling a deck in a known way can be undone by doing the moves backwards. Burning a page of notes cannot. Quantum gates are always the first kind: no information is ever thrown away by a gate. Only measurement destroys.</p>`,
          see: { html: `<div class="q-compare"><div><h4>Classical AND</h4><p>Output 0 could come from 00, 01 or 10. You can’t tell which: information is lost, the gate can’t be reversed.</p></div><div><h4>Quantum gates</h4><p>X undoes X, H undoes H, Z undoes Z. Every gate has an inverse, and the length of the arrow never changes.</p></div></div>` },
          name: `<p>Quantum gates are <dfn>reversible</dfn>: each gate has an inverse gate (its <dfn>adjoint</dfn>, written <code>Adjoint U</code> in Q# or U<sup>†</sup>). Mathematically, gates are <dfn>unitary</dfn> transformations: they turn arrows without stretching them, so the chances always still add up to 100%.</p>`
        },
        {
          title: 'A gate is a small table of numbers',
          picture: `<p>A currency converter applies one fixed rule to every amount. A gate is a fixed rule too: “new amplitude of |0⟩ = this much of the old |0⟩ plus that much of the old |1⟩”, and the same for |1⟩. Four numbers describe the whole rule.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Gate</th><th>New |0⟩ amplitude</th><th>New |1⟩ amplitude</th><th>On the circle</th></tr></thead><tbody>
<tr><td><b>X</b></td><td>old |1⟩</td><td>old |0⟩</td><td>mirror at 45°</td></tr>
<tr><td><b>Z</b></td><td>old |0⟩</td><td>−old |1⟩</td><td>mirror at 0° (straight up)</td></tr>
<tr><td><b>H</b></td><td>0.71 × (old |0⟩ + old |1⟩)</td><td>0.71 × (old |0⟩ − old |1⟩)</td><td>mirror at 22.5°</td></tr>
</tbody></table></div>` },
          name: `<p>A one-qubit gate is a 2 × 2 <dfn>matrix</dfn>: a table of four numbers that turns the two old amplitudes into two new ones. A simulator applies a gate by a few multiplications and additions. You will write exactly this method in the C# lab.</p>`
        }
      ],
      hood: [
        {
          title: 'The matrices',
          html: `<p class="formula">X = [[0, 1], [1, 0]] &nbsp; Z = [[1, 0], [0, −1]] &nbsp; H = (1/√2)·[[1, 1], [1, −1]]</p>
<p>Applying gate G to the amplitudes (a, b): new a = G₀₀·a + G₀₁·b and new b = G₁₀·a + G₁₁·b. Check H on (1, 0): (0.71, 0.71). And H on (0.71, 0.71): (0.71·1.41, 0) = (1, 0). Back to |0⟩.</p>
<p>The identity H·Z·H = X can be checked by multiplying the three matrices.</p>`
        }
      ],
      dev: [
        'In Q#, gates are operations from the standard library: <code>X(q)</code>, <code>Z(q)</code>, <code>H(q)</code>. <code>Adjoint H(q)</code> applies the inverse.',
        'Gates don’t return anything: they change the qubit in place, like a method with side effects on a reference.',
        'Different gate sequences can do the same thing (H Z H = X). Compilers use such identities to make circuits shorter, which matters because every gate adds noise (Circle 3).'
      ],
      codes: [
        { title: 'Q#: H, Z, H behaves like X', fig: DPS.q.miniCircuit(['q |0⟩'], [[{ q: 0, g: 'H' }], [{ q: 0, g: 'Z' }], [{ q: 0, g: 'H' }], [{ q: 0, g: 'M' }]], 'H, Z, H, then measure', { regions: [{ from: 0, to: 2, label: 'acts like X', cls: 'c-violet' }] }), code: `operation Main() : Result {
    use q = Qubit();
    H(q);
    Z(q);
    H(q);                 // H, Z, H together act like X
    return MResetZ(q);    // always One
}` },
        { title: 'C#: a gate is a 2 × 2 matrix', code: `using System.Numerics;

static Complex[] Apply(Complex[,] g, Complex[] q) =>
    [g[0, 0] * q[0] + g[0, 1] * q[1], g[1, 0] * q[0] + g[1, 1] * q[1]];

double s = 1 / Math.Sqrt(2);
Complex[,] H = { { s, s }, { s, -s } };
Complex[,] Z = { { 1, 0 }, { 0, -1 } };

Complex[] q = [1, 0];                    // |0⟩
q = Apply(H, Apply(Z, Apply(H, q)));     // (0, 1): |1⟩, the same as X
Console.WriteLine($"{q[0].Real:F2} {q[1].Real:F2}");` }
      ],
      myths: [
        ['“A gate measures the qubit and sets a new value.”', 'A gate never looks. It moves the arrow, whatever it is, and the superposition survives.'],
        ['“Z does nothing, because the chances don’t change.”', 'It flips a sign that measurement can’t see but the next gate can. H Z H = X proves it does something.'],
        ['“Quantum gates are like logic gates, so AND and OR exist too.”', 'AND and OR lose information, so they can’t be quantum gates. Quantum circuits build them from reversible gates plus extra qubits (Level 1).']
      ],
      keep: [
        'Gates move the arrow without measuring it. X swaps the amplitudes, Z flips the sign of |1⟩, H makes and unmakes the even split.',
        '|+⟩ and |−⟩ have the same chances but behave differently under the next gate: signs matter.',
        'Every gate can be undone; only measurement destroys information.',
        'A one-qubit gate is a 2 × 2 table of numbers (a unitary matrix).'
      ],
      next: 'q-bloch'
    },
    quiz: [
      { q: 'What does H do to |0⟩?', options: ['Makes the even split |+⟩', 'Turns it into |1⟩', 'Measures it', 'Nothing'], answer: 0, explain: 'H sends |0⟩ to 0.71|0⟩ + 0.71|1⟩: 50/50.' },
      { q: 'You apply H twice to |0⟩. What do you measure?', options: ['0, every time', '1, every time', '50/50', 'It depends on the hardware'], answer: 0, explain: 'H undoes itself, so H H returns to |0⟩.' },
      { q: '|+⟩ and |−⟩ give the same chances. What is different?', options: ['The sign of the |1⟩ amplitude', 'Nothing at all', 'The length of the arrow', 'Only the label'], answer: 0, explain: '|−⟩ = 0.71|0⟩ − 0.71|1⟩. A following H sends them to different answers.' },
      { q: 'Which sequence turns |0⟩ into |1⟩ without using X?', options: ['H, Z, H', 'H, H', 'Z, Z', 'Z only'], answer: 0, explain: 'H splits, Z flips the sign of |1⟩, H recombines into |1⟩.' },
      { q: 'Why can’t a classical AND gate be a quantum gate?', options: ['It loses information and can’t be reversed', 'It is far too slow for quantum hardware', 'It always needs at least three qubits', 'It only works when both inputs are 0'], answer: 0, explain: 'Quantum gates must be reversible (unitary). From AND’s output 0 you can’t tell the inputs.' },
      { q: 'What does a measurement do that a gate never does?', options: ['Destroys the superposition', 'Changes the amplitudes', 'Uses a matrix', 'Acts on one qubit'], answer: 0, explain: 'Gates are reversible; measurement collapses the state.' }
    ]
  });
})();
