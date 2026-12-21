(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-qft', section: 'quantum', kind: 'lesson', category: 'Algorithm pattern', level: 1, circle: 3, minutes: 20,
    name: 'Quantum Fourier transform',
    tagline: 'Turns a hidden rhythm in the amplitudes into a number you can measure. The engine of Shor’s algorithm and of phase estimation.',
    lesson: {
      why: `<p>Grover gives a quadratic speedup. The famous <em>exponential</em> speedups, factoring and simulating physics among them, come from one transform: the <b>quantum Fourier transform</b> (QFT). It does what a music app does when it turns sound into a spectrum: it finds the rhythm. The difference is that the QFT works on 2ⁿ amplitudes with only about n² gates, while a classical FFT on 2ⁿ numbers needs about n·2ⁿ steps.</p>`,
      before: ['q-interference', 'q-function-table', 'q-phase-shift'],
      pattern: {
        name: 'Quantum Fourier Transform', aka: 'QFT; with phase estimation: period finding',
        intent: 'Map a periodic pattern in the amplitudes (or phases) of a register into peaks at measurable basis states, so a period or a phase can be read out.',
        figure: M(['q0', 'q1', 'q2'], [[{ q: 0, g: 'H' }], [{ c: 1, t: 0, g: 'S' }], [{ c: 2, t: 0, g: 'T' }], [{ q: 1, g: 'H' }], [{ c: 2, t: 1, g: 'S' }], [{ q: 2, g: 'H' }], [{ box: 'SWAP', from: 0, to: 2 }]], 'The QFT on three qubits', { regions: [{ from: 0, to: 2, label: 'q0: H and controlled phases', cls: 'c-violet' }, { from: 3, to: 4, label: 'q1', cls: 'c-violet' }, { from: 5, to: 5, label: 'q2', cls: 'c-violet' }] }),
        figureCaption: 'Each qubit gets an H and then smaller and smaller controlled phase turns (S = ¼ turn, T = ⅛ turn) from the qubits after it. A final swap reverses the order. n qubits need about n²/2 gates.',
        stages: ['interfere', 'measure'],
        problem: 'A function table or phase estimation has hidden a period r, or a phase θ, in the pattern of the amplitudes. A direct measurement gives a random row and reveals nothing about r.',
        solution: 'Apply the QFT (or its inverse) to the register. A pattern that repeats every r steps becomes sharp peaks at multiples of 2ⁿ/r. Measure, then recover r or θ classically (continued fractions), and check the result.',
        when: 'The problem hides a period or an eigenvalue phase: factoring, discrete logarithms, phase estimation for chemistry, hidden subgroup problems.',
        consequences: 'Exponentially cheaper than a classical FFT on the same vector, but you only get samples of the spectrum, not the whole spectrum. Needs many controlled rotations with tiny angles; approximate QFTs drop the tiniest ones with little loss.',
        known: 'Shor’s factoring and discrete-log algorithms, quantum phase estimation (chemistry, HHL linear systems), quantum counting.',
        related: ['q-function-table', 'q-phase-shift', 'q-verify']
      },
      concepts: [
        {
          title: 'A number becomes a speed of rotation',
          picture: `<p>A row of eight clocks. Input 0: none of the hands move. Input 1: each clock’s hand is turned ⅛ of a turn more than the one before. Input 2: twice as fast. The QFT writes a number as <em>how fast the hands turn along the row</em>.</p>`,
          guide: { see: 'Eight dials, one for each output of the QFT on three qubits. The hand shows the phase of that output’s amplitude; every output has the same 12.5% chance.', play: ['Set x = 0: all hands point up.', 'Set x = 1: the hands go round once over the eight dials.', 'Set x = 4: the hands alternate up and down, like the fastest possible rhythm.', 'Notice that the chances never change; only the rhythm of the hands does.'], keep: 'The QFT doesn’t change “how much” of each output; it changes the phases in a pattern whose speed encodes the input. Run it backwards (inverse QFT) and a rhythm turns back into a number.' },
          see: { widget: 'qqftclock' },
          name: `<p>The QFT maps |x⟩ to (1/√2ⁿ) Σ<sub>k</sub> e<sup>2πi·xk/2ⁿ</sup> |k⟩: the phases of the outputs advance by x/2ⁿ of a turn per step. It is the discrete Fourier transform applied to the vector of amplitudes. The <dfn>inverse QFT</dfn> undoes it.</p>`
        },
        {
          title: 'Finding a hidden period',
          picture: `<p>A drummer in the next room plays a beat you can’t see. A spectrum analyzer shows one bright line at the tempo. The QFT is that analyzer for amplitudes: a pattern that repeats every r steps gives bright peaks at multiples of 2ⁿ/r.</p>`,
          guide: { see: 'A register of 16 values with equal amplitudes on every r-th value (top bars), and the chances after the QFT (bottom bars).', play: ['Start with period 4: the output has four sharp peaks, at 0, 4, 8 and 12.', 'Change the starting point: the peaks don’t move. Only the period matters.', 'Try period 8: two peaks, at 0 and 8.', 'Try period 3 or 5: the peaks get blurry, because 16 is not a multiple of r.'], keep: 'Measuring after the QFT gives a multiple of 16/r. From one or two such samples, simple classical arithmetic finds r. That is the heart of Shor’s algorithm.' },
          see: { widget: 'qperiod' },
          name: `<p><dfn>Period finding</dfn> is the combination function table (aˣ mod N for all x) + QFT + classical post-processing. It is the quantum part of Shor’s algorithm, and the reason RSA will need to be replaced (post-quantum cryptography).</p>`
        }
      ],
      hood: [
        { title: 'Why only n² gates', html: `<p>The output of the QFT on a basis state is a product state: each output qubit is |0⟩ + e<sup>2πi·0.x<sub>j</sub>…x<sub>n</sub></sup>|1⟩, where 0.x<sub>j</sub>… is a binary fraction of the input digits. So each qubit needs one H and a controlled phase from each later qubit: n(n − 1)/2 controlled rotations in total.</p>` },
        { title: 'Bit order in Q#', html: `<p>Q#’s <code>ApplyQFT</code> reads <code>qs[0]</code> as the lowest digit of the input (little-endian), while this app’s pictures write q0 on the left. Load the input 1 with <code>X(qs[0])</code>. Library code that uses big-endian registers wraps the call with the matching swaps.</p>` }
      ],
      dev: [
        'Use the library: <code>ApplyQFT</code> and <code>Adjoint ApplyQFT</code> in Q#. Writing your own is a good exercise, not good production code.',
        'For large registers, an approximate QFT that drops rotations smaller than about 1/2ⁿ⁺¹⁰ of a turn has almost no error and far fewer gates.',
        'The QFT is only one step; the classical post-processing (continued fractions, gcd, checks) is ordinary code and deserves tests.'
      ],
      codes: [
        { title: 'Q#: the QFT of the number 1', fig: M(['q0', 'q1', 'q2'], [[{ q: 0, g: 'X' }], [{ box: 'QFT', from: 0, to: 2 }]], 'Load 1, then the QFT'), code: `import Std.Diagnostics.*;

operation Main() : Unit {
    use qs = Qubit[3];
    X(qs[0]);              // the input 1: ApplyQFT reads qs[0] as the lowest digit
    ApplyQFT(qs);
    DumpMachine();         // 8 amplitudes of 0.3536, each turned a further 1/8 of a turn
    ResetAll(qs);
}` },
        { title: 'C#: the same transform, classically', note: 'A plain DFT on 16 amplitudes with System.Numerics.Complex: 256 multiplications. The QFT does it on 4 qubits with about 10 gates, but you only get to sample the result.', code: `using System.Numerics;

const int N = 16, r = 4;
var input = new Complex[N];
for (int x = 1; x < N; x += r) input[x] = 1 / Math.Sqrt(N / r);   // period 4, starting at 1

for (int k = 0; k < N; k++)
{
    Complex sum = 0;
    for (int x = 0; x < N; x++)
        sum += input[x] * Complex.FromPolarCoordinates(1, 2 * Math.PI * x * k / N);
    double p = Math.Pow((sum / Math.Sqrt(N)).Magnitude, 2);
    if (p > 0.01) Console.WriteLine($"output {k,2}: {p:P0}");   // 0, 4, 8, 12: 25% each
}` }
      ],
      myths: [
        ['“The QFT computes the Fourier transform of my data exponentially faster.”', 'It transforms amplitudes, and you only get samples. Loading your data and reading the whole spectrum would cancel the gain.'],
        ['“Shor is just the QFT.”', 'The QFT is the interference step. Shor also needs modular exponentiation (the expensive part) and classical post-processing.']
      ],
      keep: [
        'The QFT turns a number into a rhythm of phases, and (inverted) a rhythm back into a number.',
        'A period r in the amplitudes becomes peaks at multiples of 2ⁿ/r.',
        'About n² gates for 2ⁿ amplitudes: the root of exponential speedups.',
        'You get samples, not the whole spectrum; classical post-processing finishes the job.'
      ],
      next: 'q-verify'
    },
    quiz: [
      { q: 'What does the QFT do to a pattern that repeats every r steps in a 2ⁿ register?', options: ['Makes peaks at multiples of 2ⁿ/r', 'Removes it from the register', 'Makes every output random', 'Copies it into a second register'], answer: 0, explain: 'That is how period finding works.' },
      { q: 'About how many gates does the QFT on n qubits need?', options: ['About n²', 'About 2ⁿ', 'About n·2ⁿ', 'Exactly n'], answer: 0, explain: 'n(n − 1)/2 controlled rotations plus n H gates.' },
      { q: 'After the QFT of a basis state, the chances of the outputs are…', options: ['All equal', 'All on one output', 'Zero except two', 'Random'], answer: 0, explain: 'Only the phases differ.' },
      { q: 'Which algorithm uses the QFT to find a period?', options: ['Shor', 'Grover', 'Deutsch', 'Teleportation'], answer: 0, explain: 'Period finding is the quantum core of Shor.' },
      { q: 'Why doesn’t the QFT give fast Fourier transforms of big data files?', options: ['Loading data and reading the spectrum are too costly', 'It only works on three qubits at most', 'It is slower than the FFT, even on paper', 'It needs a GPU next to the quantum chip'], answer: 0, explain: 'You get samples, and input is expensive.' }
    ]
  });
})();
