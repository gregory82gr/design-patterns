(function () {
  DPS.registerPattern({
    id: 'q-speedup', section: 'quantum', kind: 'lesson', category: 'Foundations', level: 0, circle: 3, minutes: 15,
    name: 'What quantum computers are good for',
    tagline: 'Not faster at everything: big speedups are known for a few kinds of problems, modest ones for some, none for most everyday software.',
    lesson: {
      why: `<p>Headlines promise that quantum computers will speed up everything. Engineers need a sharper picture: where a real advantage is proven, where it is hoped for, and where a laptop will always win. This lesson gives you that picture, so that you can judge claims and choose the right patterns later.</p>`,
      before: ['q-interference', 'q-noise'],
      concepts: [
        {
          title: 'An accelerator, not a replacement',
          picture: `<p>A graphics card is brilliant at one kind of math and useless for writing a document. Nobody throws away the CPU because they bought a GPU. A quantum computer is a far more specialized accelerator: the classical computer runs the program and sends it special sub-problems.</p>`,
          see: { html: `<div class="q-compare"><div><h4>Classical computer</h4><ul><li>Runs the application, the UI, the database, the network.</li><li>Prepares the problem and checks the answers.</li></ul></div><div><h4>Quantum processor (QPU)</h4><ul><li>Runs short circuits sent to it, many shots each.</li><li>Returns histograms of measured bits.</li></ul></div></div>` },
          name: `<p>A <dfn>QPU</dfn> (quantum processing unit) is used as a co-processor. Splitting work between classical and quantum parts is itself a pattern, the <dfn>Quantum-Classic Split</dfn>, and the hybrid patterns of Level 3 are refinements of it.</p>`
        },
        {
          title: 'How big is the speedup?',
          picture: `<p>Finding a name in a phone book sorted by name is quick; finding who owns the number 555-0137 in the same book means reading entry after entry. Grover’s algorithm turns “read about half the book” into “read about the square root of the book”: a million entries become about eight hundred quantum steps.</p>`,
          guide: { see: 'How many checks it takes to find one marked item among N with no structure to help: classically about N/2 on average, with Grover about π/4 × √N. The bars use a log scale.', play: ['Start at a million items: 500 thousand checks against 786.', 'Slide to a trillion: the gap is now huge.', 'Slide down to 10 or 100: the difference is small, and real quantum checks are slower, so classical wins.', 'Read the fine print under the bars.'], keep: 'A square-root speedup is real but modest; it pays off only for huge problems and fast, error-corrected hardware. Exponential speedups, like Shor’s for factoring, are rarer and much more dramatic.' },
          see: { widget: 'qsearch' },
          name: `<p>Speedups are classified by how the work grows with problem size. Grover’s search gives a <dfn>quadratic speedup</dfn> (√N instead of N). Shor’s algorithm factors numbers with an <dfn>exponential speedup</dfn> over the best known classical methods. Simulating molecules and materials is the third big family. A practical win on a useful problem is called <dfn>quantum advantage</dfn>.</p>`
        },
        {
          title: 'Sort the claims',
          picture: `<p>A good mechanic knows which jobs need the special tool and which need a screwdriver. Try to sort the tasks below yourself before reading each answer.</p>`,
          guide: { see: 'Seven tasks. For each, choose whether quantum computers are known to give a big speedup, maybe help (research), or don’t really help.', play: ['Pick an answer for each task.', 'Read the explanation that appears, whether you were right or not.'], keep: 'Quantum helps where the problem itself is quantum (chemistry, materials) or has a hidden mathematical structure (factoring). It doesn’t help with data-heavy, input/output-heavy or simple tasks.' },
          see: { widget: 'qwhere' },
          name: `<p>The strongest known use cases are <dfn>quantum simulation</dfn> (chemistry, materials, physics) and <dfn>cryptanalysis</dfn> (Shor). Optimization and machine learning are active research with no proven broad advantage yet. Because Shor threatens RSA and elliptic-curve keys, governments are already moving to <dfn>post-quantum cryptography</dfn> (NIST standards published in 2024), which runs on ordinary computers.</p>`
        },
        {
          title: 'Where we are',
          picture: `<p>Early aircraft could fly a few hundred meters, and people argued about whether airliners would ever be practical. Quantum computing is at a similar stage: the physics works, small machines exist and improve every year, and the useful, large-scale machines are still being built.</p>`,
          see: { html: `<ul><li><b>Today:</b> NISQ machines with tens to about a thousand physical qubits, used for research and for testing hybrid patterns. Since 2019 several teams have shown tasks where hardware beats the best known classical simulation, mostly problems chosen for the demonstration.</li><li><b>Now arriving:</b> the first logical (error-corrected) qubits, a handful at a time.</li><li><b>The goal:</b> fault-tolerant machines with hundreds to thousands of logical qubits, needed for chemistry at scale and for Shor.</li></ul>` },
          name: `<p>Learning the patterns now pays off because they are hardware-independent: a <em>Uniform Superposition</em> or an <em>Amplitude Amplification</em> is written the same way for today’s simulator and tomorrow’s fault-tolerant QPU. Q# was designed with that future in mind.</p>`
        }
      ],
      hood: [
        {
          title: 'Why Grover needs about π/4·√N steps',
          html: `<p>Each Grover step rotates the state by a small angle 2θ towards the marked answer, where sin θ = 1/√N. To turn the full quarter circle (π/2) you need about (π/2)/(2θ) ≈ (π/4)·√N steps. Do more and you rotate past the answer: Grover must know when to stop. You will build this in Level 1.</p>`
        },
        {
          title: 'Complexity classes in one paragraph',
          html: `<p>Problems a classical computer solves efficiently form the class P (or BPP with randomness); a quantum computer’s efficient problems form BQP. Factoring is in BQP but not known to be in P. Most experts believe BQP does not contain the NP-complete problems, so quantum computers are not expected to solve, for example, every scheduling problem efficiently.</p>`
        }
      ],
      dev: [
        'Before reaching for quantum, ask: is the problem small in input and output but enormous in its internal possibilities? If not, a quantum computer is unlikely to help.',
        'Cloud access to real QPUs exists (Azure Quantum, IBM Quantum, Amazon Braket), but for learning and for these lessons a local simulator is enough.',
        'Plan for <b>crypto-agility</b> in your own systems today: the move to post-quantum algorithms is classical engineering, and .NET 10 added support for ML-KEM and ML-DSA.'
      ],
      codes: [
        { title: 'C#: classical versus Grover checks', code: `foreach (int power in new[] { 3, 6, 9, 12 })
{
    double n = Math.Pow(10, power);
    double classical = n / 2;                               // on average
    double grover = Math.Ceiling(Math.PI / 4 * Math.Sqrt(n));
    Console.WriteLine($"N = 10^{power,-2}  classical ≈ {classical:N0}  Grover ≈ {grover:N0}");
}` }
      ],
      myths: [
        ['“Quantum computers will replace classical ones.”', 'They are specialized accelerators. Every quantum program is driven by a classical one.'],
        ['“They solve every hard problem by trying all answers.”', 'Only problems with structure that interference can exploit. NP-complete problems are not expected to become easy.'],
        ['“Encryption is already broken.”', 'Breaking RSA needs a large fault-tolerant machine that doesn’t exist yet. But data stolen today could be decrypted later, which is why the switch to post-quantum cryptography has started.']
      ],
      keep: [
        'A QPU is a specialized co-processor driven by classical code: the quantum-classic split.',
        'Grover: quadratic speedup for unstructured search. Shor: exponential speedup for factoring. Simulation of nature: the most promising use.',
        'No real help for data-heavy or simple tasks; optimization and machine learning are still research.',
        'Patterns are hardware-independent: learn them now, run them on better machines later.'
      ],
      next: 'q-checkpoint'
    },
    quiz: [
      { q: 'Searching one item among a million with no structure: about how many Grover steps?', options: ['About 800', 'About 500,000', 'About 20', 'One'], answer: 0, explain: 'π/4 × √1,000,000 ≈ 785.' },
      { q: 'Which task is most likely to benefit from a quantum computer?', options: ['Simulating a molecule for a new drug', 'Sorting a long list of customers', 'Serving the pages of a busy website', 'Recalculating a large spreadsheet'], answer: 0, explain: 'Molecules are quantum systems; the others are classical, data-heavy tasks.' },
      { q: 'What kind of speedup does Shor’s algorithm give for factoring?', options: ['Exponential, over the best known classical methods', 'Quadratic, the same as Grover’s search', 'None: factoring is not a quantum problem', 'A constant factor of about two'], answer: 0, explain: 'That is why it threatens RSA.' },
      { q: 'What does post-quantum cryptography run on?', options: ['Ordinary classical computers', 'Quantum computers only', 'Special quantum networks', 'GPUs only'], answer: 0, explain: 'It is classical math believed to be hard even for quantum computers.' },
      { q: 'How is a QPU used in an application?', options: ['As a co-processor called by classical code', 'As the main processor for everything', 'As a faster hard disk', 'As a replacement for the database'], answer: 0, explain: 'This is the Quantum-Classic Split pattern.' }
    ]
  });
})();
