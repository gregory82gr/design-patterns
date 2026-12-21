(function () {
  DPS.registerPattern({
    id: 'q-noise', section: 'quantum', kind: 'lesson', category: 'Foundations', level: 0, circle: 3, minutes: 15,
    name: 'Noise and error correction',
    tagline: 'Qubits are fragile: every gate has a small chance of going wrong, and the errors add up. Error correction builds one reliable qubit out of many unreliable ones.',
    lesson: {
      why: `<p>Everything so far assumed perfect qubits. Real ones are tiny physical systems (superconducting circuits, trapped ions, atoms, photons) that the environment keeps disturbing. Noise decides what today’s machines can do, why many patterns in Levels 3 and 4 exist, and why the race to build an <b>error-corrected</b> quantum computer matters so much.</p>`,
      before: ['q-measurement', 'q-interference'],
      concepts: [
        {
          title: 'Fragile arrows',
          picture: `<p>Balancing a pencil on its tip is possible for a moment. A breath of air, a vibration of the table, and it falls. A qubit in superposition is that pencil: heat, stray light, magnetic fields and even cosmic rays nudge it, and over time its arrow drifts or drops to |0⟩.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Kind of qubit</th><th>Kept at</th><th>Typical strength and weakness</th></tr></thead><tbody>
<tr><td>Superconducting circuits (IBM, Google)</td><td>colder than outer space, about −273 °C</td><td>fast gates; short life (well under a millisecond)</td></tr>
<tr><td>Trapped ions (Quantinuum, IonQ)</td><td>single atoms held by electric fields in a vacuum</td><td>very accurate gates; slower</td></tr>
<tr><td>Neutral atoms (QuEra, Pasqal)</td><td>atoms held by laser “tweezers”</td><td>many qubits that can be moved; slower</td></tr>
<tr><td>Photons (PsiQuantum, Xanadu)</td><td>light in optical chips</td><td>work at room temperature; hard to make interact</td></tr>
</tbody></table></div>` },
          name: `<p>Losing the state to the environment is <dfn>decoherence</dfn>. Its time scales are called <dfn>T1</dfn> (how long until |1⟩ decays to |0⟩) and <dfn>T2</dfn> (how long the phase survives). A program must finish well within them.</p>`
        },
        {
          title: 'Small errors add up',
          picture: `<p>A photocopy of a photocopy of a photocopy: each copy is 99.5% faithful, which sounds excellent, but after a hundred copies the text is barely readable. A quantum program is a long chain of gates, and every gate is a copy with a small error.</p>`,
          guide: { title: 'How to use the noise bench (start here)', see: 'Two sliders: the chance that a single gate goes wrong, and how many gates the program has. The bar shows how many runs finish without any error. The button runs Bell pairs on that machine: a perfect machine gives only 00 and 11; wrong answers 01 and 10 are faded.', play: ['Keep 0.5% error and 100 gates: about 61% of runs are clean.', 'Move the gates to 1,000: below 1%. The program is now mostly noise.', 'Lower the error to 0.01% and try 1,000 gates again: about 90%.', 'Press <b>Run 200 Bell pairs</b> at different settings and watch 01 and 10 appear.'], keep: 'The chance of a clean run shrinks exponentially with the number of gates. Better gates help, but useful algorithms need millions of gates, which no physical qubit can deliver alone.' },
          see: { widget: 'qnoise' },
          name: `<p>The quality of a gate is its <dfn>fidelity</dfn>, for example 99.9% (an error rate of 0.1%). Machines with tens to a few thousand noisy qubits and no error correction are called <dfn>NISQ</dfn> devices (Noisy Intermediate-Scale Quantum, a term coined by John Preskill in 2018). They can run only shallow circuits.</p>`
        },
        {
          title: 'Many weak qubits, one strong one',
          picture: `<p>On a crackling phone line you say “B as in Bravo”: several sounds carry one letter, so the letter survives even if one sound is lost. Error correction stores one qubit in many physical qubits and keeps checking them, without ever looking at the stored value itself.</p>`,
          see: { html: `<div class="q-compare"><div><h4>Physical qubit</h4><p>One real device. Error around 0.1% to 1% per operation.</p></div><div><h4>Logical qubit</h4><p>Hundreds to thousands of physical qubits working as one, constantly checked and repaired. Errors can be pushed far lower, as long as the physical error is below a threshold (about 1% for the surface code).</p></div></div>
<p class="small">In December 2024 Google’s Willow chip showed the key effect: making the code bigger made the logical qubit <em>better</em>, not worse. Many teams are now racing to the first machines with many logical qubits.</p>` },
          name: `<p><dfn>Quantum error correction</dfn> (QEC) encodes a <dfn>logical qubit</dfn> in many <dfn>physical qubits</dfn>, measures only <em>parity checks</em> (called <dfn>syndromes</dfn>) that reveal errors but not the data, and fixes the errors on the fly. The most studied scheme is the <dfn>surface code</dfn>. A machine that runs long programs reliably this way is called <dfn>fault-tolerant</dfn>.</p>`
        },
        {
          title: 'Living with noise today',
          picture: `<p>Before noise-cancelling headphones, people still made phone calls in noisy trains: they spoke briefly, repeated important words and guessed the rest. NISQ programs do the same: keep circuits short, repeat shots, and clean up the statistics afterwards.</p>`,
          see: { html: `<ol class="elements"><li><b>Shallow circuits:</b> use as few gates as possible, and fit them to the hardware’s connections.</li><li><b>Hybrid loops:</b> let a classical computer do most of the work and call short quantum circuits many times (Level 3).</li><li><b>Error mitigation:</b> measure how the noise distorts known results and correct the statistics (Level 4).</li><li><b>Choose the hardware</b> whose error rates suit the circuit (Level 4).</li></ol>` },
          name: `<p><dfn>Error mitigation</dfn> reduces the effect of noise on results by post-processing, without the huge qubit overhead of error correction. It doesn’t fix individual runs, it fixes averages. Several of the engineering patterns in Level 4 are mitigation patterns.</p>`
        }
      ],
      hood: [
        {
          title: 'The exponential decay',
          html: `<p>If each of g gates independently fails with chance p, the chance that none fails is <code>(1 − p)<sup>g</sup> ≈ e<sup>−pg</sup></code>. With p = 0.001 and g = 1,000 that is e<sup>−1</sup> ≈ 37%. Real noise is more complicated (errors are not all equal and can be correlated), but the trend is the same.</p>`
        },
        {
          title: 'How big must an error-corrected machine be?',
          html: `<p>A surface code of distance d uses about 2d² physical qubits per logical qubit, and its logical error falls roughly like (p/p<sub>th</sub>)<sup>(d+1)/2</sup>. Estimates in 2025 put factoring a 2048-bit RSA number at under a million noisy physical qubits running for about a week, down from twenty million in 2019. Today’s largest machines have around a thousand.</p>`
        }
      ],
      dev: [
        'Simulate noise before trusting a circuit: the QDK’s Python package accepts a noise model, for example <code>qsharp.run(entry, shots=1000, noise=qsharp.DepolarizingNoise(0.01))</code>.',
        'Count your gates, especially two-qubit gates, which are the noisiest. The QDK <b>resource estimator</b> reports what a program would need on a fault-tolerant machine.',
        'Never assume one shot is right. Collect a histogram, and where possible verify answers classically.'
      ],
      codes: [
        { title: 'C#: how fast clean runs disappear', code: `double errorPerGate = 0.001;   // 99.9% fidelity
foreach (int gates in new[] { 10, 100, 1_000, 10_000 })
{
    double clean = Math.Pow(1 - errorPerGate, gates);
    Console.WriteLine($"{gates,6} gates: {clean:P1} of runs error-free");
}` },
        { title: 'Python with the QDK: a Bell pair with noise', note: 'The quantum part stays in Q#; Python adds a noise model. About 85% of the shots below are 00 or 11, the rest are errors.', code: `import qsharp

qsharp.eval("""
operation Bell() : (Result, Result) {
    use (a, b) = (Qubit(), Qubit());
    H(a);
    CNOT(a, b);
    return (MResetZ(a), MResetZ(b));
}
""")
shots = qsharp.run("Bell()", shots=200, noise=qsharp.DepolarizingNoise(0.05))` }
      ],
      myths: [
        ['“Errors are rare, so they don’t matter.”', 'A 0.1% error per gate is rare, but programs have thousands to billions of gates. The errors compound.'],
        ['“Error correction means checking the answer at the end.”', 'It runs continuously during the computation, with parity checks that never read the stored data.'],
        ['“More qubits always means a better machine.”', 'A thousand noisy qubits can be worth less than fifty excellent ones. Quality, connectivity and error correction matter as much as count.']
      ],
      keep: [
        'Qubits lose their state to the environment (decoherence); every gate has a small error.',
        'Errors compound: the chance of a clean run falls exponentially with the number of gates.',
        'Today’s NISQ machines run only shallow circuits; error correction builds reliable logical qubits from many physical ones.',
        'Until then, programs use short circuits, hybrid loops and error mitigation.'
      ],
      next: 'q-speedup'
    },
    quiz: [
      { q: 'Each gate has a 1% error and a program has 100 gates. Roughly how many runs are clean?', options: ['About 37%', 'About 99%', 'About 1%', 'Exactly 0%'], answer: 0, explain: '0.99¹⁰⁰ ≈ e⁻¹ ≈ 37%.' },
      { q: 'What does NISQ stand for?', options: ['Noisy Intermediate-Scale Quantum', 'New Integrated Silicon Qubits', 'Non-Interfering Superposition Qubits', 'Next Industrial Standard for Quantum'], answer: 0, explain: 'Preskill’s name (2018) for today’s noisy machines without error correction.' },
      { q: 'What is a logical qubit?', options: ['One reliable qubit encoded in many physical qubits', 'A qubit that is used only for if-statements', 'A qubit that is simulated in software', 'The first qubit of every register'], answer: 0, explain: 'Error correction spreads one qubit’s information over many physical ones.' },
      { q: 'How does error correction detect errors without destroying the data?', options: ['It measures parity checks (syndromes), not the data itself', 'It copies the qubit and compares the copies', 'It measures the data very gently, a little at a time', 'It doesn’t: it restarts the program after each error'], answer: 0, explain: 'Syndromes reveal which error happened but nothing about the stored state. Copying is impossible (no-cloning).' },
      { q: 'Which of these helps programs on today’s noisy machines?', options: ['Keeping circuits shallow and mitigating errors in the statistics', 'Adding extra gates to every circuit for safety', 'Measuring every qubit after every single gate', 'Running a single shot instead of many'], answer: 0, explain: 'Fewer gates mean fewer errors; mitigation corrects averages.' }
    ]
  });
})();
