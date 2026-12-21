(function () {
  DPS.registerPattern({
    id: 'q-bits', section: 'quantum', kind: 'lesson', category: 'Foundations', level: 0, circle: 0, minutes: 15,
    name: 'Bits and qubits',
    tagline: 'A bit is 0 or 1. A qubit is an arrow whose two shadows give the chances of reading 0 or 1.',
    lesson: {
      why: `<p>Every program you have written runs on <b>bits</b>: tiny switches that are either 0 or 1. A quantum computer runs on <b>qubits</b>. A qubit also gives 0 or 1 when you read it, but before you read it, it holds something richer: an <em>arrow</em> that decides how likely each answer is.</p>
<p>This lesson is the center of everything that follows. You need only two ideas you may know from the AI section: an arrow made of two numbers (a vector), and a chance written as a percentage. If those are new, they are explained again here.</p>`,
      before: [],
      concepts: [
        {
          title: 'A bit is a light switch',
          picture: `<p>A light switch is either off or on. You can look at it as often as you like: it stays where it is, and looking doesn’t change it. A byte is eight switches in a row, a file is millions of them.</p>`,
          see: { html: `<div class="q-bitrow" aria-label="Eight bits: 0 1 0 0 0 0 0 1, the letter A"><span>0</span><span class="on">1</span><span>0</span><span>0</span><span>0</span><span>0</span><span>0</span><span class="on">1</span></div>
<p class="small">These eight switches spell the letter <b>A</b> (65 in binary). Each switch has exactly one value at any moment, and you can read all of them without disturbing any.</p>` },
          name: `<p>A <dfn>bit</dfn> (binary digit) is the smallest unit of classical information: <code>0</code> or <code>1</code>. Classical computers, including the one you are reading this on, are machines that change bits according to rules (<code>AND</code>, <code>OR</code>, <code>NOT</code>).</p>`
        },
        {
          title: 'A qubit is an arrow',
          picture: `<p>Imagine a clock hand that can point anywhere on its dial. Pointing straight up means “0”. Pointing straight right means “1”. It can also point anywhere in between, for example halfway, at 45°. The hand is not “secretly up” or “secretly right”: its position in between is a real, definite position. We just have no switch-like word for it.</p>`,
          guide: { title: 'How to use the qubit circle (start here)', see: 'A circle with an arrow from its center: the qubit. <b>Up</b> is |0⟩ and <b>right</b> is |1⟩ (read “ket 0” and “ket 1”). The orange dashed line drops the arrow’s <b>shadow</b> on the up axis; the blue one on the right axis. The numbers next to the axes are the shadows’ lengths.', play: ['Drag the arrow’s tip around the circle (or focus it and use the arrow keys).', 'Press <b>|0⟩ (up)</b>: the orange shadow is 1, the blue one 0, so the chance of 0 is 100%.', 'Press <b>even split</b>: both shadows are 0.71, both chances 50%.', 'Press <b>70 / 30</b> and read the bars.'], keep: 'The chance of each answer is its shadow <b>squared</b>. 0.71 × 0.71 = 0.5 = 50%. Because the arrow always has length 1, the two squared shadows always add up to 100% (Pythagoras).' },
          see: { widget: 'qarrow', opts: { start: 30 } },
          name: `<p>A <dfn>qubit</dfn> (quantum bit) is described by two numbers called <dfn>amplitudes</dfn>, one for |0⟩ and one for |1⟩: the two shadows of the arrow. The pair is the qubit’s <dfn>state</dfn>. The notation <code>|0⟩</code> is just a label for “the state that always reads 0”; it is called <dfn>Dirac</dfn> or <dfn>ket</dfn> notation. A state in between is written <code>0.87|0⟩ + 0.5|1⟩</code>: “0.87 of |0⟩ and 0.5 of |1⟩”.</p>`
        },
        {
          title: 'Shadows squared are chances',
          picture: `<p>Hold a stick at an angle in the midday sun: its shadow on the ground is shorter than the stick. Stand it straight up and the shadow vanishes; lay it flat and the shadow is as long as the stick. A qubit’s arrow has length 1, and its two shadows trade off the same way: when one grows, the other shrinks.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Arrow</th><th>Shadow on |0⟩</th><th>Shadow on |1⟩</th><th>Chance of 0</th><th>Chance of 1</th></tr></thead><tbody>
<tr><td>up</td><td>1</td><td>0</td><td>1 × 1 = <b>100%</b></td><td>0%</td></tr>
<tr><td>30° from up</td><td>0.87</td><td>0.5</td><td>0.87 × 0.87 = <b>75%</b></td><td>0.5 × 0.5 = <b>25%</b></td></tr>
<tr><td>45° (halfway)</td><td>0.71</td><td>0.71</td><td><b>50%</b></td><td><b>50%</b></td></tr>
<tr><td>right</td><td>0</td><td>1</td><td>0%</td><td><b>100%</b></td></tr>
<tr><td>135° (down-right)</td><td>−0.71</td><td>0.71</td><td><b>50%</b></td><td><b>50%</b></td></tr>
</tbody></table></div>
<p class="small">The last row is a surprise: a shadow can be <em>negative</em> when the arrow points below the center line, yet squaring makes the chance positive. This sign looks useless now. In Circle 2 it becomes the most important thing in the course.</p>` },
          name: `<p>The <dfn>Born rule</dfn>: the chance of reading an answer is the square of its amplitude. For a state <code>a|0⟩ + b|1⟩</code>, the chance of 0 is <code>a²</code> and the chance of 1 is <code>b²</code>, and <code>a² + b² = 1</code> always. A state that is not simply |0⟩ or |1⟩ is called a <dfn>superposition</dfn>.</p>`
        },
        {
          title: 'What superposition is not',
          picture: `<p>A coin spinning in the air is often used to explain a qubit. It is a useful first picture and a misleading second one. The spinning coin is really heads or tails at each instant; we just don’t know which. A qubit in superposition is not hiding an answer from us. There is no answer yet, only an arrow.</p>`,
          see: { html: `<div class="q-compare"><div><h4>Spinning coin (classical)</h4><ul><li>Really heads or tails at every moment.</li><li>The 50/50 describes <em>our ignorance</em>.</li><li>Chances can only add up.</li></ul></div><div><h4>Qubit (quantum)</h4><ul><li>A definite arrow, no hidden answer.</li><li>The 50/50 comes from the arrow’s <em>direction</em>.</li><li>Amplitudes can be negative and cancel (Circle 2).</li></ul></div></div>` },
          name: `<p>Superposition is a definite state with two non-zero amplitudes, not a mixture of hidden answers. The difference is measurable: it is exactly what <dfn>interference</dfn> experiments show, and what every quantum algorithm uses. Keep the coin as a picture of the <em>chances</em> only.</p>`
        }
      ],
      hood: [
        {
          title: 'Why the shadows add up to 1: Pythagoras',
          html: `<p>The arrow, its shadow on the |0⟩ axis and its shadow on the |1⟩ axis form a right triangle whose long side is the arrow itself, with length 1. Pythagoras says <code>a² + b² = 1² = 1</code>. That is why the chances always add up to 100%.</p>
<p>The angle θ from “up” gives the shadows directly: <code>a = cos θ</code> and <code>b = sin θ</code>. At θ = 30°: cos 30° ≈ 0.87, sin 30° = 0.5.</p>`
        },
        {
          title: 'The full truth: amplitudes are complex numbers',
          html: `<p>Real qubits have amplitudes that are <b>complex numbers</b>, numbers with a direction of their own. The circle in this lesson shows only the real ones, which is enough for Circles 0 to 2. The Bloch sphere lesson shows the extra freedom as a third dimension, and the chance is still “the length of the amplitude, squared”.</p>`
        }
      ],
      dev: [
        'In a simulator, a qubit is literally two numbers. In C#, <code>System.Numerics.Complex</code> holds one amplitude, so a qubit is a <code>Complex[2]</code>.',
        'In <b>Q#</b>, Microsoft’s quantum language, you never see the numbers: you ask for a <code>Qubit</code>, apply operations to it and measure it, just as on real hardware. <code>DumpMachine()</code> prints the amplitudes, but only on a simulator.',
        'You can run Q# in VS Code with the <b>Microsoft Quantum Development Kit</b> extension, or from Python with the <code>qdk</code> package. No account or hardware is needed for simulation.'
      ],
      codes: [
        { title: 'C#: a qubit is two amplitudes', code: `using System.Numerics;

// One qubit = two amplitudes: for |0⟩ and for |1⟩.
double angle = Math.PI / 6;                 // the arrow 30° from "up"
Complex[] qubit = [Math.Cos(angle), Math.Sin(angle)];

double p0 = Math.Pow(qubit[0].Magnitude, 2);   // 0.75
double p1 = Math.Pow(qubit[1].Magnitude, 2);   // 0.25
Console.WriteLine($"P(0) = {p0:P0}, P(1) = {p1:P0}");` },
        { title: 'Q#: ask for a qubit, change it, read it', fig: DPS.q.miniCircuit(['q |0⟩'], [[{ q: 0, g: 'H' }], [{ q: 0, g: 'M' }]], 'H, then measure'), note: 'Every new qubit starts as |0⟩. <code>H</code> turns it to the even split (the gates lesson explains it). <code>MResetZ</code> measures and resets it.', code: `import Std.Diagnostics.*;

operation Main() : Result {
    use q = Qubit();     // a new qubit always starts as |0⟩
    H(q);                // turn the arrow to the even split
    DumpMachine();       // simulator only: print the amplitudes
    return MResetZ(q);   // measure (Zero or One), then reset to |0⟩
}` }
      ],
      myths: [
        ['“A qubit is 0 and 1 at the same time.”', 'It is in a definite state that is neither: an arrow between |0⟩ and |1⟩. When read, it gives one answer, with chances set by the arrow.'],
        ['“A qubit stores infinitely many values, so it holds infinite information.”', 'The arrow can point anywhere, but each reading gives just one bit. You can never read the arrow’s angle directly (next lesson).'],
        ['“Superposition means we just don’t know the value yet.”', 'That is the spinning coin. A qubit has no hidden value; interference (Circle 2) proves the difference.']
      ],
      keep: [
        'A bit is 0 or 1. A qubit is an arrow of length 1 between |0⟩ (up) and |1⟩ (right).',
        'The arrow’s two shadows are the amplitudes. Each amplitude squared is the chance of that answer.',
        'The chances always add up to 100%, because the arrow has length 1.',
        'Amplitudes can be negative. Squaring hides the sign, but quantum algorithms use it.'
      ],
      next: 'q-measurement'
    },
    quiz: [
      { q: 'A qubit’s arrow points straight up. What do you read?', options: ['0, every time', '1, every time', '0 or 1, 50/50', 'Nothing until it settles'], answer: 0, explain: 'Up is |0⟩: shadow 1 on the |0⟩ axis, so the chance of 0 is 1 × 1 = 100%.' },
      { q: 'The amplitudes are 0.6 for |0⟩ and 0.8 for |1⟩. What is the chance of reading 1?', options: ['64%', '80%', '20%', '36%'], answer: 0, explain: 'Square the amplitude: 0.8 × 0.8 = 0.64. And 0.6² + 0.8² = 0.36 + 0.64 = 1.' },
      { q: 'Why do the two chances always add up to 100%?', options: ['The arrow always has length 1', 'Qubits are always 50/50', 'The hardware rounds them', 'Amplitudes are always positive'], answer: 0, explain: 'The two shadows and the arrow form a right triangle with long side 1, so a² + b² = 1.' },
      { q: 'An amplitude is −0.71. What does the minus sign do to the chance?', options: ['Nothing: the chance is 50% either way', 'The chance becomes negative', 'The answer becomes impossible', 'It doubles the chance'], answer: 0, explain: 'Squaring removes the sign: (−0.71)² = 0.5. The sign matters later, for interference.' },
      { q: 'Which statement about superposition is right?', options: ['It is a definite state with two non-zero amplitudes', 'The qubit secretly holds 0 or 1 and we don’t know which', 'It means the qubit is broken', 'It can only happen at 50/50'], answer: 0, explain: 'There is no hidden answer. Any arrow between |0⟩ and |1⟩, not just 45°, is a superposition.' }
    ]
  });
})();
