(function () {
  DPS.registerPattern({
    id: 'q-interference', section: 'quantum', kind: 'lesson', category: 'Foundations', level: 0, circle: 2, minutes: 16,
    name: 'Interference: the real trick',
    tagline: 'Amplitudes are arrows, and arrows can cancel. Quantum algorithms make the paths to wrong answers cancel and the paths to the right answer add up.',
    lesson: {
      why: `<p>This is the most important lesson of Level 0. Superposition gives a quantum computer many possibilities; measurement gives you only one. The bridge between the two is <b>interference</b>: amplitudes, unlike chances, can be negative or point in any direction, so they can add up or cancel out. Every quantum algorithm in Level 1, from Deutsch–Jozsa to Grover and Shor, is a clever way to arrange this cancellation.</p>`,
      before: ['q-gates', 'q-bloch', 'q-circuits'],
      concepts: [
        {
          title: 'Waves that cancel',
          picture: `<p>Noise-cancelling headphones listen to the noise around you and play the same sound wave flipped upside down. Crest meets trough, and the two waves cancel into silence. Water waves do it too: where two ripples meet out of step, the water is calm. Chances can’t do this: two 50% chances never add up to 0%. Amplitudes can.</p>`,
          see: { html: `<div class="q-compare"><div><h4>Chances (classical)</h4><p>Always between 0 and 1. Two ways to reach an outcome: <b>add</b> their chances. More ways always means more likely.</p></div><div><h4>Amplitudes (quantum)</h4><p>Arrows, with signs and directions. Two ways to reach an outcome: <b>add the arrows</b>, then square. Two ways can make an outcome <em>impossible</em>.</p></div></div>` },
          name: `<p><dfn>Interference</dfn> is what happens when several paths lead to the same result: their amplitudes are added as arrows. Arrows pointing the same way give <dfn>constructive interference</dfn> (the result becomes likely); opposite arrows give <dfn>destructive interference</dfn> (the result disappears).</p>`
        },
        {
          title: 'Two paths in one qubit',
          picture: `<p>A hiker at a fork can go left or right, and both trails end at the same two villages. With chances, each village gets a share from both trails. With amplitudes, each trail brings an arrow to each village, and in one village the two arrows may cancel: nobody ever arrives there, although both trails lead to it.</p>`,
          guide: { title: 'How to use the two-path bench (start here)', see: 'The circuit H, phase, H on one qubit. The first H opens two paths, through |0⟩ and through |1⟩. The phase slider turns the arrow of the |1⟩ path. The second H brings both paths to each answer. The two small pictures show, for answer 0 and for answer 1, the arrow of each path (orange, blue) added tip to tail, and their sum (green).', play: ['Leave the phase at <b>0°</b>: for answer 0 the two arrows line up (sum 1, chance 100%); for answer 1 they point opposite ways and the sum vanishes.', 'Move the phase to <b>180°</b>: the roles swap and the answer is always 1. This is the H Z H = X of the gates lesson.', 'Try <b>90°</b>: the arrows meet at right angles, and the result is 50/50.', 'Compare with the coin note at the bottom: with coins, nothing you do in between changes the 50/50.'], keep: 'Each answer collects one arrow from each path. The chance is the length of the sum, squared. The phase decides whether the paths help or fight each other, and so it steers the final answer without ever being measured.' },
          see: { widget: 'qinterfere' },
          name: `<p>This circuit is a tiny <dfn>interferometer</dfn>, the quantum version of the Mach–Zehnder experiment with light. Amplitude of answer 0 = ½ + ½·e<sup>iφ</sup>, of answer 1 = ½ − ½·e<sup>iφ</sup>: two arrows added. The phase φ is set by gates in the middle, and in an algorithm those gates depend on the problem.</p>`
        },
        {
          title: 'How algorithms use it',
          picture: `<p>A choir sings many notes at once, but the conductor arranges them so that one chord rings out and the rest fade. A quantum algorithm is the conductor: it starts with all answers in superposition, then uses phases that depend on the problem so that wrong answers interfere destructively and the right one constructively.</p>`,
          see: { html: `<ol class="elements"><li><b>Spread:</b> H gates put every possible answer into superposition (Circle 0).</li><li><b>Mark:</b> a problem-dependent step (an <em>oracle</em>, Level 1) gives the good answers a different phase. The chances don’t change yet.</li><li><b>Interfere:</b> more gates combine the paths so that the phases turn into chances: good answers grow, bad ones shrink.</li><li><b>Measure:</b> read a likely-good answer, and check it classically if you can.</li></ol>` },
          name: `<p>This shape, <em>superpose, mark with a phase, interfere, measure</em>, is the skeleton of most quantum algorithms. The patterns of Level 1 are its named pieces: <dfn>Uniform Superposition</dfn>, <dfn>Oracle</dfn>, <dfn>Phase Shift</dfn>, <dfn>Amplitude Amplification</dfn>. You now know what each one is for.</p>`
        },
        {
          title: 'Interference is fragile',
          picture: `<p>Two choirs can sing a perfect chord only if they stay in time. If one drifts by a fraction of a beat, the cancellations stop working. Quantum interference needs the phases of all paths to stay exact for the whole computation, and the environment keeps nudging them.</p>`,
          see: { html: `<p class="small">In the bench above, imagine the phase slider shaking a little on its own, a few degrees each run. At 0° the answer is still mostly 0, but some 1s leak in. That random shaking is <b>noise</b>, the subject of the next circle.</p>` },
          name: `<p>Losing the exact phases to the environment is called <dfn>decoherence</dfn>. When it happens, the quantum state behaves like a classical mixture: the arrows stop cancelling, and the algorithm’s advantage is lost.</p>`
        }
      ],
      hood: [
        {
          title: 'The arithmetic of the two paths',
          html: `<p>Start at |0⟩. H gives (0.71, 0.71). The phase gate multiplies the second amplitude by e<sup>iφ</sup>: (0.71, 0.71·e<sup>iφ</sup>). The second H gives amplitude 0.71·(0.71 + 0.71·e<sup>iφ</sup>) = ½(1 + e<sup>iφ</sup>) for |0⟩ and ½(1 − e<sup>iφ</sup>) for |1⟩. At φ = 0: (1, 0). At φ = π: e<sup>iπ</sup> = −1, so (0, 1). The chance of 0 is cos²(φ/2).</p>`
        },
        {
          title: 'The double-slit experiment',
          html: `<p>Shoot electrons one at a time through two slits and a striped pattern builds up on the screen, with dark stripes where no electron ever lands. Close one slit and the stripes vanish. Each electron has an amplitude for each slit, and at the dark stripes the two arrows cancel. A qubit circuit is the same experiment, under precise control.</p>`
        }
      ],
      dev: [
        'In Q#, <code>R1(φ, q)</code> adds the phase φ to the |1⟩ amplitude; <code>Z</code> is <code>R1(π)</code>, <code>S</code> is <code>R1(π/2)</code>, <code>T</code> is <code>R1(π/4)</code>.',
        'When you design or debug, track the <b>signs and phases</b> of the amplitudes, not only the chances. A simulator’s <code>DumpMachine</code> shows them.',
        'In C#, add amplitudes with ordinary <code>Complex</code> addition; <code>Complex.FromPolarCoordinates(1, φ)</code> is e<sup>iφ</sup>.'
      ],
      codes: [
        { title: 'Q#: a phase of 180° turns the answer around', fig: DPS.q.miniCircuit(['q |0⟩'], [[{ q: 0, g: 'H' }], [{ q: 0, g: 'R1 π' }], [{ q: 0, g: 'H' }], [{ q: 0, g: 'M' }]], 'H, a phase of 180 degrees, H, measure', { regions: [{ from: 0, to: 0, label: 'split', cls: 'c-amber' }, { from: 1, to: 1, label: 'turn a path', cls: 'c-green' }, { from: 2, to: 2, label: 'recombine', cls: 'c-blue' }] }), code: `import Std.Math.*;

operation Main() : Result {
    use q = Qubit();
    H(q);
    R1(PI(), q);         // a phase of 180° on the |1⟩ path (same as Z)
    H(q);
    return MResetZ(q);   // always One: the paths to Zero cancel
}` },
        { title: 'C#: two arrows per answer', code: `using System.Numerics;

foreach (double degrees in new[] { 0.0, 90.0, 180.0 })
{
    Complex turn = Complex.FromPolarCoordinates(1, degrees * Math.PI / 180);
    Complex to0 = 0.5 + 0.5 * turn;   // path via |0⟩ plus path via |1⟩
    Complex to1 = 0.5 - 0.5 * turn;
    Console.WriteLine($"{degrees,3}°: P(0) = {to0.Magnitude * to0.Magnitude:P0}, P(1) = {to1.Magnitude * to1.Magnitude:P0}");
}` }
      ],
      myths: [
        ['“Quantum computers are fast because they try every answer in parallel.”', 'They spread over every answer, but reading gives a random one. The speedup comes only from interference that makes the right answer likely.'],
        ['“Interference is something only light and water do.”', 'Every quantum system interferes: electrons, atoms, molecules, qubits. It follows from amplitudes being added as arrows.'],
        ['“A phase you can’t measure can’t matter.”', 'It decides which paths cancel. In the bench, the phase alone takes the answer from 0 to 1.']
      ],
      keep: [
        'Amplitudes are arrows: several paths to one result add as arrows, then the sum is squared.',
        'Same direction: constructive interference, the result grows. Opposite: destructive, it disappears.',
        'Algorithms superpose, mark the good answers with a phase, interfere and measure.',
        'Interference needs exact phases; noise destroys it (decoherence).'
      ],
      next: 'q-noise'
    },
    quiz: [
      { q: 'Two paths lead to the same answer with amplitudes +0.5 and −0.5. What is its chance?', options: ['0%', '50%', '25%', '100%'], answer: 0, explain: 'Add the arrows first: 0.5 + (−0.5) = 0, then square: 0.' },
      { q: 'What do classical chances never do that amplitudes can?', options: ['Cancel each other out', 'Add up', 'Lie between 0 and 1', 'Depend on the input'], answer: 0, explain: 'Chances are never negative, so more paths can only make an outcome more likely.' },
      { q: 'In H, phase, H, which phase makes the answer always 1?', options: ['180°', '0°', '90°', '45°'], answer: 0, explain: 'At 180° the paths cancel for 0 and add up for 1.' },
      { q: 'What is the usual order of steps in a quantum algorithm?', options: ['Superpose, mark with a phase, interfere, measure', 'Measure, superpose, then interfere and stop', 'Interfere, measure, then superpose again', 'Copy the qubits, measure them, compare'], answer: 0, explain: 'Marking changes phases; interference turns phases into chances; then you measure.' },
      { q: 'What is decoherence?', options: ['The environment scrambling the phases, so interference fails', 'A gate that removes superposition on purpose', 'Measuring the same qubit too many times', 'A special kind of entanglement between qubits'], answer: 0, explain: 'Without exact phases, the cancellations fail and the state acts classically.' }
    ]
  });
})();
