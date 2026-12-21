(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-amplification', section: 'quantum', kind: 'lesson', category: 'Algorithm pattern', level: 1, circle: 2, minutes: 20,
    name: 'Amplitude amplification (Grover)',
    tagline: 'Flip the sign of the good answers, flip everything around the average, repeat about √N times. The good answers grow.',
    lesson: {
      why: `<p>A phase oracle marks the good answers, but the mark is invisible. <b>Amplitude amplification</b> is the pattern that turns the invisible mark into a high chance of reading a good answer. Grover’s search algorithm (1996) is its most famous use: find one marked item among N in about √N oracle calls instead of about N/2. It is a quadratic speedup, smaller than Shor’s, but it applies to almost any search.</p>`,
      before: ['q-phase-shift', 'q-uniform'],
      pattern: {
        name: 'Amplitude Amplification', aka: 'Grover iteration',
        intent: 'Increase the amplitude of the marked states step by step, by alternating a phase oracle with a reflection about the average, until a measurement is likely to return a marked state.',
        figure: M(['q0 |0⟩', 'q1 |0⟩', 'q2 |0⟩'], [[0, 1, 2].map(q => ({ q, g: 'H' })), [{ box: 'O', from: 0, to: 2, cls: 'or' }], [{ box: 'D', from: 0, to: 2 }], [{ box: 'O', from: 0, to: 2, cls: 'or' }], [{ box: 'D', from: 0, to: 2 }], [0, 1, 2].map(q => ({ q, g: 'M' }))], 'Grover: H layer, then oracle and diffusion twice', { regions: [{ from: 1, to: 2, label: 'Grover step 1', cls: 'c-blue' }, { from: 3, to: 4, label: 'Grover step 2', cls: 'c-blue' }] }),
        figureCaption: 'O is the phase oracle, D is the diffusion (reflection about the average). For 8 items with one marked, the best number of steps is 2.',
        stages: ['superpose', 'mark', 'interfere', 'measure'],
        problem: 'A phase oracle marks the good inputs, but every input still has the same chance. Measuring now finds a good input no more often than guessing.',
        solution: 'Repeat about (π/4)·√(N/M) times, for N inputs and M marked ones: apply the phase oracle (good amplitudes become negative), then the diffusion operator 2|s⟩⟨s| − I, which flips every amplitude around the average. Each round moves amplitude from the unmarked to the marked inputs.',
        when: 'You can recognize good answers (an oracle), but not compute them directly, and the search space is large.',
        consequences: 'Quadratic speedup: √N instead of N. You must know (or estimate) how many answers are marked, because too many steps overshoot and the chance falls again. Deep circuits: each step contains a whole oracle.',
        known: 'Grover search, speeding up SAT solvers and brute-force key search, amplitude estimation (for Monte-Carlo pricing), quantum counting.',
        related: ['q-oracle', 'q-phase-shift', 'q-uncompute', 'q-verify']
      },
      concepts: [
        {
          title: 'Flip, then flip around the average',
          picture: `<p>A row of children of the same height, and one is asked to crouch (the oracle). Now everyone jumps to the mirror image of their height around the average height of the row. The crouching child, far below the average, lands far above it; the others drop a little. Repeat, and the one child towers over the rest.</p>`,
          guide: { see: 'The amplitudes of all inputs as bars above or below zero. The dashed line is their average. On the right, the same state as one arrow between “marked” (up) and “all others” (right).', play: ['Press <b>1. Oracle</b>: the marked bar drops below zero, and the average moves down a little.', 'Press <b>2. Diffusion</b>: every bar flips around the average. The marked one shoots up.', 'Repeat once more: after 2 steps the marked item has about 95%.', 'Do a third step: you overshoot and the chance falls. Then try 16 items: the best is 3 steps.'], keep: 'Each Grover step is two reflections, which together rotate the arrow toward the marked direction by a fixed angle. That is why the number of steps grows only like √N, and why too many steps rotate past the target.' },
          see: { widget: 'qgrover' },
          name: `<p>The <dfn>diffusion operator</dfn> (inversion about the mean) maps each amplitude a to 2·avg − a. The pair oracle + diffusion is a <dfn>Grover iteration</dfn>. The best number of iterations is about <code>(π/4)·√(N/M)</code>.</p>`
        },
        {
          title: 'Why √N: a rotation in a plane',
          picture: `<p>A clock hand that starts almost pointing at 3 o’clock and must reach 12. Each push turns it by the same small angle. The closer to 3 it starts (the rarer the marked items), the smaller the angle, but the number of pushes grows only with the square root of the rarity.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Items N</th><th>Classical tries (average)</th><th>Grover steps</th><th>Chance of success</th></tr></thead><tbody>
<tr><td>4</td><td>2</td><td>1</td><td>100%</td></tr>
<tr><td>8</td><td>4</td><td>2</td><td>94.5%</td></tr>
<tr><td>16</td><td>8</td><td>3</td><td>96.1%</td></tr>
<tr><td>1,024</td><td>512</td><td>25</td><td>99.9%</td></tr>
<tr><td>1,000,000</td><td>500,000</td><td>785</td><td>more than 99.99%</td></tr>
</tbody></table></div>
<p class="small">One marked item. The start state is tilted by an angle θ with sin θ = 1/√N from the “others” axis; every step turns it by 2θ.</p>` },
          name: `<p>Grover’s speedup is <dfn>quadratic</dfn>: √N calls instead of N. It is proven optimal; no quantum algorithm can search an unstructured list faster. That makes it a solid but modest gain, often eaten by the cost of the oracle and of error correction.</p>`
        }
      ],
      hood: [
        { title: 'The two reflections', html: `<p>The oracle reflects the state about the plane orthogonal to the marked state; diffusion reflects it about the start state |s⟩. Two reflections make a rotation by twice the angle between the planes, 2θ, where sin θ = √(M/N). After k steps the chance of a marked item is sin²((2k + 1)θ).</p>` },
        { title: 'Diffusion as gates', html: `<p>2|s⟩⟨s| − I = H<sup>⊗n</sup> (2|0⟩⟨0| − I) H<sup>⊗n</sup>. The middle part flips the sign of everything except |0…0⟩, which is X on every qubit, a multi-controlled Z, and X again (up to a global sign).</p>` }
      ],
      dev: [
        'Compute the number of steps from N and the number of marked items: <code>Floor(PI() / 4.0 * Sqrt(IntAsDouble(N / M)))</code>. If M is unknown, use quantum counting or a randomized schedule.',
        'The algorithm returns a candidate. Always verify it classically with the same check the oracle encodes (next ring: Speedup via verifying).',
        'Resource estimates matter here: with error correction overhead, Grover beats a classical search only for very large N and cheap oracles.'
      ],
      codes: [
        { title: 'Q#: Grover search for 101 among 8 items', fig: M(['q0', 'q1', 'q2'], [[0, 1, 2].map(q => ({ q, g: 'H' })), [{ q: 1, g: 'X' }], [{ c: [0, 1], t: 2, g: 'Z' }], [{ q: 1, g: 'X' }], [0, 1, 2].map(q => ({ q, g: 'H' })), [0, 1, 2].map(q => ({ q, g: 'X' })), [{ c: [0, 1], t: 2, g: 'Z' }], [0, 1, 2].map(q => ({ q, g: 'X' })), [0, 1, 2].map(q => ({ q, g: 'H' }))], 'One Grover step for 101', { regions: [{ from: 1, to: 3, label: 'MarkFive', cls: 'c-green' }, { from: 4, to: 8, label: 'ReflectAboutAverage', cls: 'c-blue' }] }), code: `import Std.Math.*;
import Std.Convert.*;
import Std.Arrays.*;

operation MarkFive(qs : Qubit[]) : Unit is Adj {
    within { X(qs[1]); } apply { Controlled Z(qs[0..1], qs[2]); }
}

operation ReflectAboutAverage(qs : Qubit[]) : Unit {
    within {
        ApplyToEachA(H, qs);
        ApplyToEachA(X, qs);
    } apply {
        Controlled Z(Most(qs), Tail(qs));
    }
}

operation Main() : Result[] {
    let n = 3;
    let steps = Floor(PI() / 4.0 * Sqrt(IntAsDouble(2 ^ n)));   // 2 for 8 items
    use qs = Qubit[n];
    ApplyToEach(H, qs);
    for _ in 1..steps {
        MarkFive(qs);
        ReflectAboutAverage(qs);
    }
    return MResetEachZ(qs);    // [One, Zero, One] about 95% of the time
}` },
        { title: 'C#: a toy Grover simulator', note: 'Real amplitudes are enough for Grover: the oracle only flips signs.', code: `const int n = 4, marked = 11;
int N = 1 << n;
var a = Enumerable.Repeat(1 / Math.Sqrt(N), N).ToArray();   // uniform superposition
int steps = (int)Math.Floor(Math.PI / 4 * Math.Sqrt(N));

for (int s = 1; s <= steps; s++)
{
    a[marked] = -a[marked];                                  // oracle: flip the sign
    double avg = a.Average();
    for (int i = 0; i < N; i++) a[i] = 2 * avg - a[i];       // diffusion: flip around the average
    Console.WriteLine($"step {s}: P(marked) = {a[marked] * a[marked]:P1}");
}` }
      ],
      myths: [
        ['“Grover makes every search exponentially faster.”', 'Quadratically: √N instead of N. And it is proven that you can’t do better for unstructured search.'],
        ['“More Grover steps always help.”', 'Past the best number, the state rotates beyond the target and the chance drops.'],
        ['“Grover breaks AES.”', 'It roughly halves the effective key length; AES-256 stays safe.']
      ],
      keep: [
        'Grover step = phase oracle + reflection about the average.',
        'Each step rotates the state toward the marked items by a fixed angle.',
        'Best number of steps ≈ (π/4)·√(N/M); too many overshoot.',
        'Quadratic speedup, proven optimal; always verify the result classically.'
      ],
      next: 'q-qft'
    },
    quiz: [
      { q: 'What does the diffusion step do to each amplitude a?', options: ['Maps it to 2·avg − a', 'Squares it', 'Sets it to the average', 'Flips only the marked one'], answer: 0, explain: 'Inversion about the mean.' },
      { q: 'About how many Grover steps are best for 1,000,000 items, one marked?', options: ['785', '500,000', '1,000', '20'], answer: 0, explain: '(π/4)·√1,000,000 ≈ 785.' },
      { q: 'What happens if you run too many Grover steps?', options: ['The chance of success falls again', 'The chance stays at 100%', 'The qubits overheat and stop', 'The oracle stops working'], answer: 0, explain: 'The state rotates past the target.' },
      { q: 'What kind of speedup does Grover give?', options: ['Quadratic', 'Exponential', 'None', 'Linear'], answer: 0, explain: '√N versus N.' },
      { q: 'Which two parts make one Grover step?', options: ['Oracle and diffusion', 'QFT and measurement', 'Two H layers', 'Reset and CNOT'], answer: 0, explain: 'Mark, then reflect about the average.' }
    ]
  });
})();
