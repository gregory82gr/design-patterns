(function () {
  DPS.registerPattern({
    id: 'q-circuits', section: 'quantum', kind: 'lesson', category: 'Foundations', level: 0, circle: 2, minutes: 16,
    name: 'Reading and building circuits',
    tagline: 'A quantum circuit is sheet music for qubits: one line per qubit, gates in time order from left to right, measurement at the end.',
    lesson: {
      why: `<p>Every quantum algorithm, every pattern in the next levels and every paper you will read is drawn as a <b>circuit diagram</b>. Once you can read one, a Q# program and its picture become two views of the same thing. In this lesson you build circuits yourself and watch the amplitudes after every step.</p>`,
      before: ['q-gates', 'q-entanglement'],
      concepts: [
        {
          title: 'Sheet music for qubits',
          picture: `<p>A piano score has one staff per hand and is read left to right; notes stacked in the same column are played together. A circuit has one horizontal line (a <em>wire</em>) per qubit, read left to right in time. Boxes on a wire are gates; a dot joined to a ⊕ is a CNOT; a meter symbol at the end is a measurement.</p>`,
          see: { html: `<div class="q-mini">${DPS.q.miniCircuit(['q0 |0⟩', 'q1 |0⟩'], [[{ q: 0, g: 'H' }], [{ c: 0, t: 1 }], [{ q: 0, g: 'M' }, { q: 1, g: 'M' }]], 'A Bell pair circuit: H on q0, CNOT from q0 to q1, then both measured')}</div>
<p class="small">The Bell pair of the last lesson. Time flows to the right; the wire is not a cable, it is the same qubit at later moments.</p>` },
          name: `<p>A <dfn>quantum circuit</dfn> is a sequence of gates on a register, drawn with one <dfn>wire</dfn> per qubit. Gates in the same column can run at the same time; the number of columns is the circuit’s <dfn>depth</dfn>. All wires start in |0⟩ unless the drawing says otherwise.</p>`
        },
        {
          title: 'Build your own',
          picture: `<p>A music box with a drum of pins: put a pin in a slot and that note plays at that moment. The circuit builder below is a drum for two or three qubits: tap a slot to put a gate there, then turn the drum step by step and watch what happens to the amplitudes.</p>`,
          guide: { title: 'How to use the circuit builder (start here)', see: 'Rows are qubits, columns are steps. Each box holds a gate or nothing. ● is a control: the qubit below it gets ⊕ (a CNOT). Under the grid, the bars show the amplitudes after the step chosen with the slider.', play: ['Press the example <b>Bell pair</b>, then move the slider from <i>start</i> to 2: watch |00⟩ split, then turn into |00⟩ + |11⟩.', 'Press <b>H twice</b>: after step 1 it is 50/50, after step 2 certain again.', 'Press <b>H Z H = X</b> and step through it: a red (negative) bar appears at step 2 and cancels at step 3.', 'Make your own: put H on both qubits in step 1, then a ● on q0 in step 2. Press <b>Measure 100 times</b>.'], keep: 'A circuit is read one column at a time, and each column changes the whole list of amplitudes. The final bars are all you can get out, one sample per shot.' },
          see: { widget: 'qcircuit' },
          name: `<p>A <dfn>simulator</dfn> runs a circuit by applying each gate to the list of amplitudes in order. Real hardware runs the same circuit physically and returns only the measured bits. Being able to <em>step</em> through amplitudes is a privilege of simulators; on hardware you see only the final histogram.</p>`
        },
        {
          title: 'From picture to code',
          picture: `<p>A recipe can be a photo series or a list of steps; both describe the same dish. The circuit picture and the Q# code are the same program: each gate on the drawing is one line of code, in the same order.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>In the drawing</th><th>In Q#</th></tr></thead><tbody>
<tr><td>a wire starting at |0⟩</td><td><code>use q = Qubit();</code></td></tr>
<tr><td>three wires</td><td><code>use qs = Qubit[3];</code></td></tr>
<tr><td>a box H on q0</td><td><code>H(qs[0]);</code></td></tr>
<tr><td>● on q0 joined to ⊕ on q1</td><td><code>CNOT(qs[0], qs[1]);</code></td></tr>
<tr><td>meters on every wire</td><td><code>MResetEachZ(qs)</code></td></tr>
</tbody></table></div>` },
          name: `<p>Most tools can turn code into a drawing and back: the QDK draws Q# circuits in VS Code, and <dfn>OpenQASM</dfn> is a common text format for circuits that many platforms, including the QDK, can read. Learn to read the picture: it is how patterns are documented.</p>`
        },
        {
          title: 'Depth and width: the size of a circuit',
          picture: `<p>A song has a length (how long it plays) and a number of instruments. A circuit has a <em>depth</em> (how many steps) and a <em>width</em> (how many qubits). Both cost: more qubits need a bigger machine, and more steps give noise more time to spoil the result.</p>`,
          see: { html: `<div class="q-compare"><div><h4>Width</h4><p>The number of qubits. Today’s machines have from tens to about a thousand physical qubits.</p></div><div><h4>Depth</h4><p>The number of time steps. Today, a few hundred to a few thousand two-qubit gates before noise wins (Circle 3).</p></div></div>` },
          name: `<p><dfn>Width</dfn> and <dfn>depth</dfn> are the two sizes of a circuit, and every pattern in this course has a cost in both. Many engineering patterns (Level 4) are about trading one for the other, for example cutting a wide circuit into narrower pieces.</p>`
        }
      ],
      hood: [
        {
          title: 'How a simulator applies a gate to qubit k of n',
          html: `<p>The amplitudes are indexed by n-bit numbers. A one-qubit gate on qubit k pairs up every index whose bit k is 0 with the same index with bit k set to 1, and applies the 2 × 2 matrix to each pair. That is 2ⁿ⁻¹ small multiplications per gate, which is why a 30-qubit simulation is slow but possible and a 50-qubit one is not.</p>`
        }
      ],
      dev: [
        'Q# programs are circuits written as code, with loops and conditions to generate the gates. The compiler unrolls them into a circuit for the hardware.',
        'In Python, <code>qsharp.circuit()</code> (QDK) draws the circuit of a Q# operation; in VS Code the extension shows it next to the code.',
        'A C# state-vector simulator needs one central method: apply a 2 × 2 gate to qubit k of n, shown below. CNOT and measurement are added the same way.'
      ],
      codes: [
        { title: 'Q#: a three-qubit circuit (GHZ state)', fig: DPS.q.miniCircuit(['q0 |0⟩', 'q1 |0⟩', 'q2 |0⟩'], [[{ q: 0, g: 'H' }], [{ c: 0, t: 1 }], [{ c: 1, t: 2 }], [0, 1, 2].map(q => ({ q, g: 'M' }))], 'The GHZ circuit'), code: `operation Main() : Result[] {
    use qs = Qubit[3];
    H(qs[0]);
    CNOT(qs[0], qs[1]);
    CNOT(qs[1], qs[2]);
    return MResetEachZ(qs);   // [Zero, Zero, Zero] or [One, One, One]
}` },
        { title: 'C#: apply a one-qubit gate to qubit k of n', code: `using System.Numerics;

static void ApplyGate(Complex[] state, int n, int target, Complex[,] g)
{
    int mask = 1 << (n - 1 - target);       // q0 is the leftmost bit
    for (int i = 0; i < state.Length; i++)
    {
        if ((i & mask) != 0) continue;      // visit each pair once
        Complex a = state[i], b = state[i | mask];
        state[i] = g[0, 0] * a + g[0, 1] * b;
        state[i | mask] = g[1, 0] * a + g[1, 1] * b;
    }
}

double s = 1 / Math.Sqrt(2);
var state = new Complex[4];
state[0] = 1;                                         // |00⟩
ApplyGate(state, 2, 0, new Complex[,] { { s, s }, { s, -s } });  // H on q0
Console.WriteLine(string.Join(" ", state.Select(a => a.Real.ToString("F2"))));  // 0.71 0.00 0.71 0.00` }
      ],
      myths: [
        ['“The wires are cables that carry qubits around the chip.”', 'A wire is one qubit over time. On most hardware the qubit stays in place and the gates come to it as pulses.'],
        ['“Gates in a column happen one after another.”', 'Gates on different qubits in the same column can run in parallel. Only the order along a wire matters.'],
        ['“A deeper circuit is a better circuit.”', 'Depth costs time and noise. Good circuits are as shallow as the problem allows.']
      ],
      keep: [
        'A circuit has one wire per qubit, read left to right in time; boxes are gates, ●–⊕ is a CNOT, meters are measurements.',
        'Each column changes the whole list of amplitudes; only the final measurement comes out.',
        'Every gate in the drawing is one line of Q#, in the same order.',
        'Width (qubits) and depth (steps) are the two costs of a circuit.'
      ],
      next: 'q-interference'
    },
    quiz: [
      { q: 'In a circuit diagram, which way does time flow?', options: ['Left to right', 'Right to left', 'Top to bottom', 'It has no direction'], answer: 0, explain: 'Gates on the left happen first.' },
      { q: 'What does a dot ● joined to ⊕ on the wire below mean?', options: ['A CNOT: the top qubit controls a flip of the bottom one', 'Measure both qubits at the same moment', 'Swap the states of the two qubits', 'Apply an H gate to both qubits at once'], answer: 0, explain: 'The dot is the control, ⊕ the target.' },
      { q: 'A circuit uses 5 qubits and 12 time steps. What are its width and depth?', options: ['Width 5, depth 12', 'Width 12, depth 5', 'Width 60, depth 1', 'Width 5, depth 5'], answer: 0, explain: 'Width counts qubits, depth counts steps.' },
      { q: 'Which Q# line matches “H on the first wire”?', options: ['H(qs[0]);', 'use qs = Qubit[3];', 'MResetEachZ(qs)', 'CNOT(qs[0], qs[1]);'], answer: 0, explain: 'One gate in the drawing is one call in Q#.' },
      { q: 'What can a simulator show that hardware can’t?', options: ['The amplitudes after every step', 'The final measured bits', 'The circuit drawing', 'The number of qubits'], answer: 0, explain: 'Hardware returns only measurement results.' }
    ]
  });
})();
