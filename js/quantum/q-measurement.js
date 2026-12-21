(function () {
  DPS.registerPattern({
    id: 'q-measurement', section: 'quantum', kind: 'lesson', category: 'Foundations', level: 0, circle: 0, minutes: 14,
    name: 'Measurement: looking changes it',
    tagline: 'Reading a qubit gives one answer, 0 or 1, and destroys the arrow. To learn the chances, you repeat the whole experiment many times.',
    lesson: {
      why: `<p>In ordinary code, reading a variable doesn’t change it. In quantum code, reading a qubit is a big event: you get one bit, chosen by chance, and the qubit forgets the arrow it had. This single fact shapes every quantum program and every pattern in this course: algorithms must arrange things so that the one answer you read is a useful one.</p>`,
      before: ['q-bits'],
      concepts: [
        {
          title: 'One look, one answer',
          picture: `<p>A scratch card hides a prize. Scratching tells you the prize, and the card can never be unscratched. A qubit is like a scratch card whose prize is decided by chance at the moment you scratch, with the odds printed on the back by the arrow.</p>`,
          guide: { title: 'How to use the measurement bench (start here)', see: 'On the left the qubit’s arrow, which in real life you can’t see. Under it, the chances. The row of small boxes lists every result you got, newest last. After many shots, bars compare what you counted with the true chances.', play: ['Press <b>Measure</b>. The arrow jumps to straight up (0) or straight right (1).', 'Press <b>Measure the same qubit again</b> a few times: always the same answer, because the arrow already jumped.', 'Press <b>Prepare a fresh qubit</b> and measure again. Sometimes you get the other answer.', 'Press <b>1,000 shots</b>. The counted bars come close to the true ones.'], keep: 'One measurement gives one bit and tells you almost nothing about the arrow. Only many fresh, identically prepared qubits reveal the chances, and even then only roughly.' },
          see: { widget: 'qshots' },
          name: `<p>A <dfn>measurement</dfn> returns 0 or 1 with the chances given by the Born rule, and leaves the qubit in the state that matches the answer: |0⟩ or |1⟩. This jump is called <dfn>collapse</dfn>. Measuring again right away repeats the same answer.</p>`
        },
        {
          title: 'Shots: run it again and again',
          picture: `<p>A weather forecast says “70% chance of rain”. One rainy day doesn’t prove it and one dry day doesn’t disprove it. Only by counting over many similar days can you check the 70%. Quantum programs are checked the same way: each run is one day.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Shots</th><th>Typical count for a 25% answer</th><th>Typical error</th></tr></thead><tbody>
<tr><td>10</td><td>between 1 and 4</td><td>± 14 points</td></tr>
<tr><td>100</td><td>between 21 and 29</td><td>± 4 points</td></tr>
<tr><td>1,000</td><td>between 236 and 264</td><td>± 1.4 points</td></tr>
<tr><td>10,000</td><td>between 2,457 and 2,543</td><td>± 0.4 points</td></tr>
</tbody></table></div>
<p class="small">Ten times more shots make the estimate only about three times more precise (the square root of ten). Try it with the bench above.</p>` },
          name: `<p>One complete run of a quantum program, ending in measurement, is a <dfn>shot</dfn>. Cloud quantum services charge per shot or per time, and a job usually runs hundreds to thousands of shots. The results come back as a <dfn>histogram</dfn>: how often each answer appeared.</p>`
        },
        {
          title: 'You can’t peek, and you can’t copy',
          picture: `<p>What if you made a photocopy of the scratch card first, and scratched only the copy? For qubits this trick is forbidden by nature: there is no machine that takes an unknown qubit and produces two identical ones. If there were, you could copy it a thousand times and measure the copies to find the arrow.</p>`,
          see: { html: `<div class="q-compare"><div><h4>A variable in C#</h4><ul><li><code>var copy = x;</code> always works.</li><li>Read it as often as you like.</li><li>The debugger shows its exact value.</li></ul></div><div><h4>A qubit</h4><ul><li>No copy of an unknown state.</li><li>Each read gives one random bit, then collapse.</li><li>Only a <em>simulator</em> can show the amplitudes.</li></ul></div></div>` },
          name: `<p>The <dfn>no-cloning theorem</dfn> says an unknown quantum state can’t be copied. That is why debugging quantum programs is hard, why quantum data can’t be backed up the usual way, and also why quantum communication can detect eavesdroppers. On real hardware, <code>DumpMachine</code> doesn’t exist: you see only measured bits.</p>`
        },
        {
          title: 'Design rule: make the answer likely',
          picture: `<p>A lottery that prints the winning number on one ticket in a million is useless: you would have to buy a million tickets. A good quantum algorithm is a rigged lottery: by the end, the right answer has almost all of the chance, so a few shots are enough.</p>`,
          see: { html: `<div class="ai-html"><p><b>Bad end state:</b> 1,024 answers, each 0.1%. Ten shots give ten random numbers.</p><div class="ai-bars"><div class="ai-bar"><span class="ai-bar-label">right answer</span><span class="ai-bar-track"><span class="ai-bar-fill" style="width:1%"></span></span><span class="ai-bar-val">0.1%</span></div></div>
<p><b>Good end state:</b> the right answer has 96%. Three shots that agree are convincing.</p><div class="ai-bars"><div class="ai-bar hl"><span class="ai-bar-label">right answer</span><span class="ai-bar-track"><span class="ai-bar-fill" style="width:96%"></span></span><span class="ai-bar-val">96%</span></div></div></div>` },
          name: `<p>Quantum algorithms end by measuring, so their whole job is to move the amplitudes so that the useful answer has a high chance. The tool for that is <dfn>interference</dfn> (Circle 2). This is why “a quantum computer tries all answers at once” is misleading: if it did only that, reading would give a random one.</p>`
        }
      ],
      hood: [
        {
          title: 'How precise is an estimate from N shots?',
          html: `<p>Each shot is a yes/no event with chance p. After N shots, the counted fraction has a typical error (standard deviation) of <code>√(p(1−p)/N)</code>. For p = 0.25 and N = 1,000: √(0.1875/1000) ≈ 0.014, about 1.4 percentage points. To halve the error you need four times the shots.</p>`
        },
        {
          title: 'Measuring in another direction',
          html: `<p>A standard measurement asks “up or right?”, the Z basis. You can also ask “45° or 135°?” by applying a gate first (H, from the next lesson) and then measuring. Every pattern that needs other questions does exactly this: rotate, then measure in Z.</p>`
        }
      ],
      dev: [
        'Measurement returns a <code>Result</code> in Q#: <code>Zero</code> or <code>One</code>. <code>MResetZ</code> measures and puts the qubit back to |0⟩, so it can be released or reused.',
        'Always think in <b>distributions</b>: a quantum job returns a histogram, and your classical code must decide what the histogram means (the most frequent answer, an average, a check of the candidate).',
        'A simulator lets you cheat and look at amplitudes. Use that while learning and testing, never in logic that should also run on hardware.'
      ],
      codes: [
        { title: 'Q#: 1,000 shots in a loop', fig: DPS.q.miniCircuit(['q |0⟩'], [[{ q: 0, g: 'Ry π/3' }], [{ q: 0, g: 'M' }]], 'Ry, then measure; repeated 1,000 times', { regions: [{ from: 0, to: 1, label: 'repeat 1,000 times', cls: 'c-blue' }] }), note: '<code>Ry</code> turns the arrow; <code>Ry(π/3)</code> puts it 30° from “up” (the Bloch sphere lesson explains why the angle is doubled).', code: `import Std.Math.*;

operation Main() : Int {
    mutable ones = 0;
    for _ in 1..1000 {
        use q = Qubit();
        Ry(PI() / 3.0, q);       // arrow at 30°: P(1) = 25%
        if MResetZ(q) == One {
            set ones += 1;
        }
    }
    return ones;                 // about 250
}` },
        { title: 'C#: measurement in a toy simulator', code: `using System.Numerics;

var rng = new Random();
Complex[] q = [Math.Cos(Math.PI / 6), Math.Sin(Math.PI / 6)];

int Measure(ref Complex[] qubit)
{
    double p0 = Math.Pow(qubit[0].Magnitude, 2);
    int result = rng.NextDouble() < p0 ? 0 : 1;
    qubit = result == 0 ? [1, 0] : [0, 1];   // collapse: the old arrow is gone
    return result;
}

int first = Measure(ref q);
int second = Measure(ref q);                 // always equal to first
Console.WriteLine($"{first} {second}");` }
      ],
      myths: [
        ['“Measuring is just reading out what was already there.”', 'There was no answer before. The measurement creates it, with the chances set by the arrow, and destroys the arrow.'],
        ['“With a good enough instrument we could read the amplitudes directly.”', 'No instrument can. Amplitudes show up only as chances over many fresh runs. The no-cloning theorem blocks the copy-and-measure trick.'],
        ['“One shot is enough if the computer is fast.”', 'Only if the algorithm has made the right answer nearly certain. Otherwise you need many shots, or a classical check of each candidate.']
      ],
      keep: [
        'Measuring a qubit gives 0 or 1 by chance (amplitude squared) and collapses it to the matching state.',
        'Measuring the same qubit again repeats the answer. New information needs fresh qubits: many shots.',
        'An unknown qubit can’t be copied (no-cloning), and only simulators can show amplitudes.',
        'Good algorithms make the useful answer likely before measuring.'
      ],
      next: 'q-gates'
    },
    quiz: [
      { q: 'You measure a qubit and get 1. You measure it again at once. What do you get?', options: ['1 again', '0', '0 or 1 with the original chances', 'An error'], answer: 0, explain: 'After the first measurement the qubit has collapsed to |1⟩, which always reads 1.' },
      { q: 'How do you estimate the chance of 1 for a prepared state?', options: ['Prepare and measure many fresh copies, then count', 'Measure the same qubit 1,000 times', 'Copy the qubit and measure the copies', 'Read the amplitudes with a better instrument'], answer: 0, explain: 'Repeating on the same qubit gives the same answer; copying is impossible. Only many shots work.' },
      { q: 'What is a shot?', options: ['One complete run of the program, ending in measurement', 'One gate applied to every qubit of the register', 'One qubit taken from the hardware for a program', 'One error that happens during a long program'], answer: 0, explain: 'Results of a quantum job are histograms over many shots.' },
      { q: 'Why can’t you make a backup copy of an unknown qubit?', options: ['The no-cloning theorem forbids it', 'Qubits are too small', 'Copies cost too much', 'Only because today’s hardware is noisy'], answer: 0, explain: 'It is a law of quantum mechanics, not an engineering limit.' },
      { q: 'What must a useful quantum algorithm achieve before the final measurement?', options: ['Make the useful answer very likely', 'Make all answers equally likely', 'Copy the answer to every qubit', 'Avoid all superposition'], answer: 0, explain: 'You read only one answer per shot, so it must probably be the right one.' }
    ]
  });
})();
