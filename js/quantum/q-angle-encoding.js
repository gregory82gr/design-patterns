(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-angle-encoding', section: 'quantum', kind: 'lesson', category: 'Data encoding pattern', level: 2, circle: 1, minutes: 15,
    name: 'Angle encoding',
    tagline: 'Turn each value into the angle of one qubit’s rotation. Shallow and cheap: the workhorse of today’s quantum machine learning.',
    lesson: {
      why: `<p>Basis encoding spends many qubits on the digits of a single number. <b>Angle encoding</b> gives each value one whole qubit and stores it in how far that qubit is turned. It needs one layer of rotations, no matter the values, which is why nearly every quantum machine-learning demo on today’s noisy hardware starts with it. Its dense variant packs two values into one qubit by using both angles of the Bloch sphere.</p>`,
      before: ['q-bloch', 'q-basis-encoding'],
      pattern: {
        name: 'Angle Encoding', aka: 'Rotation encoding, qubit encoding; variant: Dense Angle Encoding',
        intent: 'Encode each of n real values (features) as the rotation angle of its own qubit, so the register is a product of n single-qubit states.',
        figure: M(['q0 |0⟩', 'q1 |0⟩', 'q2 |0⟩'], [[{ q: 0, g: 'Ry πx₁' }, { q: 1, g: 'Ry πx₂' }, { q: 2, g: 'Ry πx₃' }], [{ box: 'Model', from: 0, to: 2, cls: 'or' }], [0, 1, 2].map(q => ({ q, g: 'M' }))], 'One Ry per feature, then a trainable circuit', { regions: [{ from: 0, to: 0, label: 'Angle encoding', cls: 'c-green' }, { from: 1, to: 2, label: 'model, measure', cls: 'c-violet' }] }),
        figureCaption: 'Each feature x, scaled to [0, 1], becomes a rotation Ry(π·x). All rotations run in one time step. A trainable circuit (Level 3) then processes the encoded data.',
        stages: ['prepare'],
        problem: 'A hybrid algorithm must feed real-valued features (sensor readings, pixel values, prices) into a circuit that is shallow enough to survive today’s noise.',
        solution: 'Scale every feature to a fixed range, for example [0, 1], and apply one rotation per feature, Ry(π·x), to its own qubit. Dense angle encoding adds a second rotation (a phase, R1(2π·x′)) so that each qubit carries two features.',
        when: 'Few features (tens, not millions), noisy hardware, and an algorithm that learns from the encoded state rather than reading the values back: quantum classifiers, quantum kernels, variational circuits.',
        consequences: 'Depth 1 and very simple to implement. But one qubit per feature (half that with dense encoding), and the state is a product state: no entanglement and only n numbers in 2ⁿ amplitudes. Feature scaling matters; values outside the range wrap around.',
        known: 'Quantum neural networks and variational classifiers, quantum kernel estimators (Level 3), the feature maps of Qiskit Machine Learning and PennyLane (AngleEmbedding).',
        related: ['q-basis-encoding', 'q-amplitude-encoding', 'q-kernel', 'q-vqa'],
        source: DPS.q.encSource
      },
      concepts: [
        {
          title: 'One dial per value',
          picture: `<p>A mixing desk with one slider per instrument. Each slider position is a number; you can set them all at the same moment. Angle encoding turns each qubit’s arrow like a slider: value 0 points up, value 1 points down, 0.5 points sideways.</p>`,
          guide: { see: 'Four feature sliders and the circuit that encodes them: one Ry per qubit. The bars show each qubit’s chance of reading 1. The checkbox switches to dense angle encoding.', play: ['Move x1 from 0 to 1: q0 goes from always 0 to always 1, with a smooth curve in between.', 'Set x2 to 0.5: an even split, like an H gate.', 'Tick <b>Dense angle encoding</b>: the same four features in two qubits, the second one of each pair as a phase.'], keep: 'Each feature costs one qubit and one gate in the same time step, or half a qubit and one extra gate in the dense variant. Simple, shallow and hardware friendly.' },
          see: { widget: 'qangle' },
          name: `<p>In <dfn>angle encoding</dfn> a feature x becomes the state cos(πx/2)|0⟩ + sin(πx/2)|1⟩. The whole register is a <dfn>product state</dfn> of the qubits. <dfn>Dense angle encoding</dfn> also sets the phase: cos(πx₁/2)|0⟩ + e<sup>2πi·x₂</sup> sin(πx₁/2)|1⟩.</p>`
        },
        {
          title: 'Scaling comes first',
          picture: `<p>A thermometer with a scale from 0 to 100 can’t show 300 degrees: the needle would go round and point at a wrong number. Rotations wrap around the same way. Before encoding, every feature must be squeezed into the range the angles expect.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Raw feature</th><th>Min–max over the data</th><th>Scaled x</th><th>Angle π·x</th><th>P(1)</th></tr></thead><tbody>
<tr><td>Temperature 18 °C</td><td>10 to 30</td><td>0.40</td><td>72°</td><td>35%</td></tr>
<tr><td>Price 250 €</td><td>100 to 500</td><td>0.375</td><td>67.5°</td><td>31%</td></tr>
<tr><td>Humidity 90 %</td><td>0 to 100</td><td>0.90</td><td>162°</td><td>98%</td></tr>
</tbody></table></div>
<p class="small">Min–max scaling, the same preprocessing as for classical neural networks. Use the min and max of the training data, and clamp new values to the range.</p>` },
          name: `<p><dfn>Feature scaling</dfn> maps each raw value to [0, 1] with x = (v − min)/(max − min). In quantum machine learning the whole step from raw data to rotation angles is called a <dfn>feature map</dfn>; Level 3’s quantum kernels use richer feature maps that also entangle the qubits.</p>`
        }
      ],
      hood: [{ title: 'Why only n numbers in 2ⁿ amplitudes', html: `<p>A product state is fixed by the n angles, so its 2ⁿ amplitudes are products like cos(a)·sin(b)·cos(c). They are not independent, and that is why angle encoding is “inefficient” in qubits compared with amplitude encoding. It is also what makes it easy: no entanglement means no CNOTs, the noisiest gates.</p>` }],
      dev: [
        'Scale features in ordinary C# or Python before building the circuit, and store the min and max with the model so new data is scaled the same way.',
        'In Q#, angle encoding is one loop: <code>for i in IndexRange(x) { Ry(PI() * x[i], qs[i]); }</code>.',
        'Don’t read the values back by measuring: that needs thousands of shots per feature. Angle encoding is for algorithms that process the state.'
      ],
      codes: [
        { title: 'Q#: three features, three qubits, 1,000 shots', fig: M(['q0', 'q1', 'q2'], [[{ q: 0, g: 'Ry 36°' }, { q: 1, g: 'Ry 90°' }, { q: 2, g: 'Ry 162°' }], [0, 1, 2].map(q => ({ q, g: 'M' }))], 'Angle encoding of 0.2, 0.5 and 0.9', { regions: [{ from: 0, to: 1, label: 'repeat 1,000 times', cls: 'c-blue' }] }), code: `import Std.Math.*;
import Std.Convert.*;
import Std.Arrays.*;

operation Main() : Int[] {
    // Angle encoding: three features in [0, 1], one qubit each.
    let features = [0.2, 0.5, 0.9];
    mutable ones = [0, 0, 0];
    for _ in 1..1000 {
        use qs = Qubit[3];
        for i in IndexRange(features) {
            Ry(PI() * features[i], qs[i]);    // P(1) = sin²(π·x/2)
        }
        let r = MResetEachZ(qs);
        for i in 0..2 {
            if r[i] == One { set ones w/= i <- ones[i] + 1; }
        }
    }
    return ones;    // about [95, 500, 976]
}` },
        { title: 'Q#: dense angle encoding, two features in one qubit', fig: M(['q |0⟩'], [[{ q: 0, g: 'Ry πx₁' }], [{ q: 0, g: 'R1 2πx₂' }]], 'Ry for the first feature, R1 for the second'), code: `import Std.Math.*;
import Std.Diagnostics.*;

operation Main() : Unit {
    // Dense angle encoding: two features in one qubit.
    let (x1, x2) = (0.5, 0.25);
    use q = Qubit();
    Ry(PI() * x1, q);           // the first feature sets the chances
    R1(2.0 * PI() * x2, q);     // the second one turns the phase
    DumpMachine();              // |0⟩: 0.7071, |1⟩: 0.7071 at a phase of 90°
    Reset(q);
}` },
        { title: 'C#: from raw features to rotation angles', code: `double[][] samples = [[18, 250, 90], [25, 120, 40], [12, 480, 75]];
int features = samples[0].Length;

// Min-max scaling, computed once on the training data.
double[] min = Enumerable.Range(0, features).Select(j => samples.Min(s => s[j])).ToArray();
double[] max = Enumerable.Range(0, features).Select(j => samples.Max(s => s[j])).ToArray();

foreach (double[] s in samples)
{
    var angles = s.Select((v, j) => Math.PI * Math.Clamp((v - min[j]) / (max[j] - min[j]), 0, 1));
    Console.WriteLine(string.Join("  ", angles.Select(a => $"Ry({a:F3})")));
}` }
      ],
      myths: [
        ['“Angle encoding stores 2ⁿ values in n qubits.”', 'It stores n values in n qubits (2n with the dense variant). The exponential packing is amplitude encoding, next ring.'],
        ['“Any number can be used directly as an angle.”', 'Angles wrap around every full turn. Scale first, or 0.1 and 2.1 become the same state.']
      ],
      keep: [
        'Angle encoding: one Ry(π·x) per feature, all in one time step.',
        'n features need n qubits; dense angle encoding needs n/2 by also using the phase.',
        'A product state: no CNOTs, robust on noisy hardware, but no exponential packing.',
        'Scale features to [0, 1] first, with the training data’s min and max.'
      ],
      next: 'q-amplitude-encoding'
    },
    quiz: [
      { q: 'How many qubits does angle encoding need for 6 features?', options: ['6', '3', '64', '1'], answer: 0, explain: 'One qubit per feature.' },
      { q: 'How many does dense angle encoding need for 6 features?', options: ['3', '6', '12', '2'], answer: 0, explain: 'Two features per qubit.' },
      { q: 'Which value of x gives an even 50/50 split with Ry(π·x)?', options: ['0.5', '0', '1', '0.25'], answer: 0, explain: 'π/2: the arrow points sideways.' },
      { q: 'Why is angle encoding popular on today’s hardware?', options: ['It needs only one shallow layer of gates', 'It packs 2ⁿ values into n qubits', 'It needs no qubits at all', 'It is error-corrected'], answer: 0, explain: 'Depth 1 and no CNOTs.' },
      { q: 'What must happen to features before angle encoding?', options: ['Scaling to a fixed range', 'Sorting them by size', 'Converting them to text', 'Nothing at all'], answer: 0, explain: 'Angles wrap around.' }
    ]
  });
})();
