(function () {
  DPS.registerPattern({
    id: 'q-bloch', section: 'quantum', kind: 'lesson', category: 'Foundations', level: 0, circle: 0, minutes: 16,
    name: 'The Bloch sphere: one qubit in 3D',
    tagline: 'The full picture of one qubit is a point on a ball. Height gives the chances; the direction around the equator is the phase.',
    lesson: {
      why: `<p>The circle of the first lessons tells most of the truth, but not all of it. Real amplitudes can also carry a <b>phase</b>, a direction of their own, and gates such as S and T turn it. Physicists draw all possible states of one qubit on a ball called the <b>Bloch sphere</b>. It is the picture you will see in every book and tool, and you can turn it with your finger here.</p>`,
      before: ['q-gates'],
      concepts: [
        {
          title: 'A globe for one qubit',
          picture: `<p>A position on Earth needs two numbers: latitude (how far north or south) and longitude (how far around). A qubit’s state is a point on a globe as well. The north pole is |0⟩, the south pole is |1⟩. Latitude decides the chances: the further south, the more likely 1. Longitude is something a measurement can’t see at all.</p>`,
          guide: { title: 'How to use the Bloch sphere (start here)', see: 'A ball with three axes: <b>z</b> up, <b>x</b> to the right, <b>y</b> into the screen. The violet arrow <b>ψ</b> is the qubit. The dashed line drops from its tip to the z axis: its height. Six marks show famous states: |0⟩ and |1⟩ at the poles, |+⟩, |−⟩, |+i⟩, |−i⟩ on the equator.', play: ['Press <b>H</b>: the arrow swings from the north pole to |+⟩ on the equator. 50/50.', 'Press <b>S</b> several times: the arrow walks around the equator (|+i⟩, |−⟩, |−i⟩). The chances stay 50/50, only the phase changes.', 'Press <b>H</b> once more when the arrow is at |−⟩: it goes to the south pole, |1⟩.', 'Press <b>X</b> from |0⟩: half a turn around the x axis, from pole to pole. Drag the empty space to turn the ball.'], keep: 'Every gate is a rotation of the ball. The height of the arrow gives the chances (top 100% zero, equator 50/50, bottom 100% one). Rotations around the vertical axis (Z, S, T) change only the phase, which you can’t measure directly, but which the next H turns into a difference in chances.' },
          see: { widget: 'qbloch' },
          name: `<p>The <dfn>Bloch sphere</dfn> shows every state of one qubit as a point on a ball of radius 1. The angle from the north pole, <dfn>θ</dfn>, sets the chances: chance of 0 = cos²(θ/2). The angle around the vertical axis, <dfn>φ</dfn>, is the <dfn>relative phase</dfn>. Every one-qubit gate is a rotation of the sphere.</p>`
        },
        {
          title: 'Phase: invisible, but not useless',
          picture: `<p>Two clocks show the same hour but one runs on summer time. Look at either alone and you can’t tell. Put them side by side, or wait until the time changes, and the difference shows. Phase is like that: invisible in one measurement, visible when paths are combined.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>State on the equator</th><th>Amplitudes</th><th>Chances</th><th>After one more H</th></tr></thead><tbody>
<tr><td>|+⟩ (φ = 0°)</td><td>0.71, +0.71</td><td>50 / 50</td><td>|0⟩: always 0</td></tr>
<tr><td>|+i⟩ (φ = 90°)</td><td>0.71, +0.71<i>i</i></td><td>50 / 50</td><td>50 / 50</td></tr>
<tr><td>|−⟩ (φ = 180°)</td><td>0.71, −0.71</td><td>50 / 50</td><td>|1⟩: always 1</td></tr>
</tbody></table></div>
<p class="small">The amplitude “0.71<i>i</i>” is a complex number: an arrow of length 0.71 pointing a quarter turn away. Its chance is still length squared, 50%.</p>` },
          name: `<p>A <dfn>phase</dfn> is a direction attached to an amplitude. Amplitudes are <dfn>complex numbers</dfn>: each has a length (which gives the chance) and a direction (the phase). <dfn>Phase gates</dfn> change only the direction: Z turns it by 180°, <dfn>S</dfn> by 90°, <dfn>T</dfn> by 45°. A phase that multiplies the whole state at once is called <dfn>global phase</dfn> and has no effect at all; only <em>relative</em> phase matters.</p>`
        },
        {
          title: 'Two pictures, one qubit',
          picture: `<p>A world map on paper and a globe show the same Earth, but distances and angles look different on each. The circle and the sphere are two maps of the same qubit. On the circle, |0⟩ and |1⟩ are a right angle apart; on the sphere they are opposite poles. Every angle on the sphere is twice the angle on the circle.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>State</th><th>On the circle</th><th>On the sphere</th></tr></thead><tbody>
<tr><td>|0⟩</td><td>up (0°)</td><td>north pole (0°)</td></tr><tr><td>|+⟩</td><td>45°</td><td>equator (90°)</td></tr><tr><td>|1⟩</td><td>right (90°)</td><td>south pole (180°)</td></tr><tr><td>|+i⟩</td><td>can’t be drawn: needs a phase</td><td>equator, a quarter turn around</td></tr></tbody></table></div>
<p class="small">That doubling is why Q# writes <code>Ry(π / 3.0, q)</code> to tilt the circle arrow by 30°: the rotation angle is measured on the sphere.</p>` },
          name: `<p>Use the <b>circle</b> when only real amplitudes appear (X, Z, H), and the <b>Bloch sphere</b> when phases matter (S, T and rotations <code>Rx</code>, <code>Ry</code>, <code>Rz</code>). Neither picture works for several qubits: two entangled qubits are not two points on two balls (next circle).</p>`
        }
      ],
      hood: [
        {
          title: 'The formula behind the sphere',
          html: `<p>Any state of one qubit can be written as <code>cos(θ/2)|0⟩ + e<sup>iφ</sup> sin(θ/2)|1⟩</code>. The point on the sphere is <code>(sin θ cos φ, sin θ sin φ, cos θ)</code>. The height is cos θ, and since cos²(θ/2) = (1 + cos θ)/2, the chance of 0 is “height + 1, divided by 2”.</p>`
        },
        {
          title: 'Rotations around any axis',
          html: `<p><code>Rx(t)</code>, <code>Ry(t)</code> and <code>Rz(t)</code> rotate by angle t around the x, y or z axis. X, Y and Z are half turns (t = π) around their axes; H is a half turn around the axis halfway between x and z; S and T are quarter and eighth turns around z. Any one-qubit gate can be built from rotations, which is how hardware runs them.</p>`
        }
      ],
      dev: [
        'Q# has the phase gates <code>S</code> and <code>T</code>, the rotations <code>Rx</code>, <code>Ry</code>, <code>Rz</code> and <code>R1</code> (a phase on |1⟩ only). Angles are in radians: use <code>PI()</code> from <code>Std.Math</code>.',
        '<code>DumpMachine()</code> prints complex amplitudes, for example <code>0.0000+0.7071𝑖</code>. The VS Code extension can also draw the state.',
        'In C#, <code>Complex.FromPolarCoordinates(length, phase)</code> builds an amplitude from a length and a direction, and <code>.Magnitude</code> and <code>.Phase</code> read them back.'
      ],
      codes: [
        { title: 'Q#: same chances, new phase', fig: DPS.q.miniCircuit(['q |0⟩'], [[{ q: 0, g: 'H' }], [{ q: 0, g: 'S' }]], 'H, then S'), code: `import Std.Diagnostics.*;

operation Main() : Unit {
    use q = Qubit();
    H(q);            // to the equator: |+⟩
    S(q);            // a quarter turn around z: |+i⟩
    DumpMachine();   // amplitudes 0.7071 and 0.7071i: same chances, new phase
    Reset(q);
}` },
        { title: 'C#: where is the arrow on the sphere?', code: `using System.Numerics;

static (double X, double Y, double Z) Bloch(Complex a, Complex b)
{
    Complex ab = Complex.Conjugate(a) * b;
    return (2 * ab.Real, 2 * ab.Imaginary, a.Magnitude * a.Magnitude - b.Magnitude * b.Magnitude);
}

double s = 1 / Math.Sqrt(2);
var (x, y, z) = Bloch(s, new Complex(0, s));     // |+i⟩
Console.WriteLine($"({x:F2}, {y:F2}, {z:F2})");     // (0.00, 1.00, 0.00): on the equator` }
      ],
      myths: [
        ['“Phase can be measured if you are clever enough.”', 'Not with one measurement of one qubit. It shows up only after another gate turns it into a difference in chances.'],
        ['“Two qubits are two Bloch spheres.”', 'Only if they are independent. Entangled qubits have no picture of their own (next circle).'],
        ['“|0⟩ and |1⟩ are opposite, so they are 180° apart in every sense.”', 'On the sphere yes; as arrows of amplitudes they are 90° apart. The sphere doubles angles to make room for the phase.']
      ],
      keep: [
        'The Bloch sphere: |0⟩ at the north pole, |1⟩ at the south pole, every other state of one qubit somewhere on the surface.',
        'Height gives the chances; the direction around the equator is the phase.',
        'Every one-qubit gate is a rotation. Z, S and T change only the phase.',
        'Phase is invisible to one measurement but changes what the next gates do.'
      ],
      next: 'q-registers'
    },
    quiz: [
      { q: 'Where is |1⟩ on the Bloch sphere?', options: ['The south pole', 'The north pole', 'On the equator', 'At the center'], answer: 0, explain: '|0⟩ is the north pole and |1⟩ the south pole.' },
      { q: 'The arrow is on the equator. What are the chances?', options: ['50/50, whatever the phase', 'It depends on the phase', '100% zero', '100% one'], answer: 0, explain: 'Height alone sets the chances; on the equator the height is 0, so 50/50.' },
      { q: 'What does the S gate change?', options: ['Only the phase (a quarter turn around z)', 'The chances of 0 and 1 (the height)', 'The number of qubits in the register', 'Nothing at all: it is an empty gate'], answer: 0, explain: 'S rotates around the vertical axis by 90°: same height, new phase.' },
      { q: '|+⟩ and |−⟩ differ only in phase. How can you tell them apart?', options: ['Apply H, then measure', 'Measure them directly', 'Measure them twice', 'You can’t, ever'], answer: 0, explain: 'H sends |+⟩ to |0⟩ and |−⟩ to |1⟩, turning the phase into a definite answer.' },
      { q: 'Why does Q# use Ry(π/3) to tilt the circle arrow by 30°?', options: ['Sphere angles are twice the circle angles', 'π/3 is a Q# constant for 30°', 'Ry is not exact', 'Because of noise'], answer: 0, explain: 'π/3 is 60° on the sphere, which is 30° on the circle.' }
    ]
  });
})();
