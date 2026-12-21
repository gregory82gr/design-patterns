(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-loading', section: 'quantum', kind: 'lesson', category: 'Data encoding pattern', level: 2, circle: 3, minutes: 17,
    name: 'QRAM encoding and the data-loading problem',
    tagline: 'A quantum memory could answer a superposition of addresses in log N steps. Without one, loading the data can eat the whole speedup.',
    lesson: {
      why: `<p>Every encoding so far had a weak spot: preparing arbitrary data costs time that grows with the data. Many quantum algorithms quietly assume a <b>QRAM</b>, a memory that loads data into superposition fast. This lesson shows what a QRAM would do, why it is hard to build, and how to check whether a claimed speedup survives the cost of getting the data in. It is the most practical lesson of Level 2: it is the question to ask about every “exponential quantum speedup” you read about.</p>`,
      before: ['q-quam-encoding', 'q-amplitude-encoding', 'q-amplification'],
      pattern: {
        name: 'QRAM Encoding', aka: 'Quantum random access memory, bucket-brigade QRAM',
        intent: 'Load classical data into superposition with a memory device that maps Σ|address⟩|0⟩ to Σ|address⟩|data(address)⟩ in a number of steps that grows only with log N.',
        figure: M(['addr0', 'addr1', 'addr2', 'data |0⟩'], [[{ q: 0, g: 'H' }, { q: 1, g: 'H' }, { q: 2, g: 'H' }], [{ box: 'QRAM', from: 0, to: 3, cls: 'un' }], [{ box: 'Algorithm', from: 0, to: 3, cls: 'or' }]], 'Address register in superposition, one QRAM query, then the algorithm', { regions: [{ from: 1, to: 1, label: 'one query: all records', cls: 'c-violet' }] }),
        figureCaption: 'With the address register in a uniform superposition, a single QRAM query entangles every address with its record. The algorithm can query again whenever it needs the data.',
        stages: ['prepare'],
        problem: 'Algorithms such as Grover over a database, HHL or quantum machine learning need many fast queries to classical data in superposition. Building the state with gates costs about N steps per query, which cancels their speedup.',
        solution: 'Assume, or build, a QRAM: a tree of quantum routers (bucket brigade) of depth log₂ N that steers an address in superposition to the memory cells and copies the data out. Before relying on it, check whether it exists for your problem, and include its cost in every estimate.',
        when: 'The algorithm queries large classical data many times in superposition, and a speedup estimate depends on cheap queries.',
        consequences: 'If available, queries cost about log N steps and the speedups survive. But a QRAM needs about N quantum routers that must all stay coherent and nearly error-free; no large, reliable QRAM exists today, and its cost under error correction is debated. Without it, prefer problems whose data comes from a formula or from physics.',
        known: 'Assumed by Grover over databases, HHL, quantum recommendation systems and many quantum machine-learning papers; bucket-brigade design by Giovannetti, Lloyd and Maccone (2008); small experimental prototypes only.',
        related: ['q-quam-encoding', 'q-amplitude-encoding', 'q-amplification', 'q-resources'],
        source: DPS.q.encSource
      },
      concepts: [
        {
          title: 'A memory that answers in superposition',
          picture: `<p>A mail-sorting tree: at each junction, one digit of the address decides left or right, and after three junctions the letter reaches one of eight boxes. A QRAM is that tree made of qubits: send it an address in superposition and the letter travels every path at once.</p>`,
          guide: { see: 'A bucket-brigade QRAM with 8 memory cells. Each address qubit sets one level of switches. Pick an address, or the superposition of all of them.', play: ['Pick 101: the highlighted path goes right, left, right, and copies out the value in cell 101.', 'Pick <b>all at once</b>: every path lights up; one query returns all eight records, each linked to its address.', 'Count the levels (3) and the switches (7): log₂ N levels but about N switches.'], keep: 'The query is fast (log N levels), but the hardware is big (about N quantum switches), and every one of them must keep the superposition intact.' },
          see: { widget: 'qqram' },
          name: `<p>A <dfn>QRAM</dfn> implements Σ<sub>a</sub> αₐ|a⟩|0⟩ → Σ<sub>a</sub> αₐ|a⟩|data(a)⟩. The <dfn>bucket-brigade</dfn> design routes the address through a binary tree of three-state routers, so only about log N routers are active per branch, which makes it more robust to some errors.</p>`
        },
        {
          title: 'Does the speedup survive?',
          picture: `<p>A faster car doesn’t help if you have to build the road every time you drive. Grover makes the trip short (√N steps); without a QRAM, every step rebuilds the road (N gates).</p>`,
          guide: { see: 'Rough times to search N records: a classical scan, Grover with the data rebuilt by a circuit at every step, and Grover with an ideal QRAM.', play: ['At 2^20 records, a classical scan takes about half a millisecond; Grover without a QRAM takes about 14 minutes.', 'Move to 2^40: with an ideal QRAM, Grover finally overtakes the scan, by less than a factor of two, even with optimistic gate times. Without it, the time is astronomical.', 'Notice that only the middle row depends on loading. That is the data-loading problem in one number.'], keep: 'Always add the loading cost to every query. A quadratic speedup is easily lost to an N-gate loader, and even with a QRAM it pays off only for enormous data sets, because quantum gates are about a thousand times slower than classical steps.' },
          see: { widget: 'qloadcost' },
          name: `<p>The <dfn>data-loading problem</dfn> (also called the <dfn>input problem</dfn>): for arbitrary classical data, the cost of loading N values is at least about N, so any algorithm whose speedup is measured against reading the input classically gains nothing unless the data is loaded once and reused, comes from a formula, or sits in a QRAM.</p>`
        },
        {
          title: 'The four encodings side by side',
          picture: `<p>Four ways to pack a suitcase: one item per pocket (basis), one item per pocket but folded at an angle (angle), everything rolled tight in one bag (amplitude), or a storage service that hands you any item on demand (QRAM). Each wins somewhere.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation q-enctab"><thead><tr><th>Encoding</th><th>Qubits for N values of b bits</th><th>Preparation depth</th><th>Typical use</th></tr></thead><tbody>
<tr><td><a href="#/quantum/q-basis-encoding">Basis</a></td><td>N·b (or b, one at a time)</td><td>1</td><td>Arithmetic, oracles</td></tr>
<tr><td><a href="#/quantum/q-quam-encoding">QuAM</a></td><td>b (+ helpers)</td><td>about N·b</td><td>Search over a data set</td></tr>
<tr><td><a href="#/quantum/q-angle-encoding">Angle</a> (dense)</td><td>N (N/2)</td><td>1 (2)</td><td>Machine learning on today’s hardware</td></tr>
<tr><td><a href="#/quantum/q-amplitude-encoding">Amplitude</a></td><td>log₂ N</td><td>about N</td><td>Linear algebra, summaries of big vectors</td></tr>
<tr><td>QRAM</td><td>log₂ N + b (plus about N routers)</td><td>about log₂ N per query</td><td>Repeated queries to big data, if it exists</td></tr>
</tbody></table></div>` },
          name: `<p>The patterns trade <dfn>width</dfn> (qubits) against <dfn>depth</dfn> (time). Basis and angle encoding are wide and shallow; amplitude and QuAM are narrow and deep. The next lesson asks you to choose between them for real problems.</p>`
        }
      ],
      hood: [{ title: 'Why QRAMs are hard', html: `<p>Every router in the tree must hold a superposition. With N routers, an error in any one of them can spoil the query for the branches that pass through it. Error-corrected QRAM may need so many physical qubits and T gates that its cost is comparable to the gate-based loader it replaces; how much better it can be is an open research question (see Jaques and Rattew, 2023).</p>` }],
      dev: [
        'When you read a speedup claim, look for the data-access assumption (“given QRAM access…”, “assume the state can be prepared efficiently”) and decide whether it holds for your data.',
        'Prefer problems where the input is small and the hard part is computation: chemistry and materials (the data is a Hamiltonian formula), cryptography (one number), optimization with a short problem description.',
        'Use resource estimation (Level 4) with the loading circuit included, not just the algorithm.'
      ],
      codes: [
        { title: 'C#: a back-of-the-envelope speedup check', note: 'The kind of quick estimate to do before starting a quantum project. Change the numbers for your own case.', code: `double gateTime = 1e-6;          // 1 microsecond per gate layer (optimistic)
double classicalStep = 1e-9;     // 1 nanosecond per record on a CPU

foreach (int k in new[] { 10, 20, 30, 40 })
{
    double N = Math.Pow(2, k);
    double grover = Math.PI / 4 * Math.Sqrt(N);
    double scan = N / 2 * classicalStep;
    double noQram = grover * N * gateTime;           // reload the data at every step
    double withQram = grover * k * 10 * gateTime;    // about 10 layers per tree level

    Console.WriteLine($"N = 2^{k}: scan {scan:E1} s, Grover+loader {noQram:E1} s, Grover+QRAM {withQram:E1} s");
}` }
      ],
      myths: [
        ['“QRAM is just quantum RAM, so every quantum computer has one.”', 'No current machine has a large QRAM. Qubits are registers; a QRAM is a separate, very demanding device.'],
        ['“An exponential speedup on paper is an exponential speedup in practice.”', 'Only once input, output and error correction are counted. The loading cost is the first thing to check.']
      ],
      keep: [
        'A QRAM loads Σ|a⟩|data(a)⟩ in about log N steps, with about N quantum routers.',
        'No large, reliable QRAM exists today.',
        'Without one, loading arbitrary data costs about N per query and can cancel the speedup.',
        'Best problems for quantum: small input, hard computation, summary output.'
      ],
      next: 'q-l2-checkpoint'
    },
    quiz: [
      { q: 'How many routing levels does a bucket-brigade QRAM with 1,024 cells have?', options: ['10', '1,024', '32', '512'], answer: 0, explain: 'log₂ 1,024 = 10.' },
      { q: 'What does one QRAM query with all addresses in superposition return?', options: ['Every record linked to its address', 'Only the first record', 'The sum of the records', 'One random address only'], answer: 0, explain: 'Σ|a⟩|data(a)⟩.' },
      { q: 'Why can Grover over a big database be slower than a scan without a QRAM?', options: ['Each of its √N steps reloads N values', 'Grover needs N² steps', 'Databases can’t hold bits', 'Measurement is too slow'], answer: 0, explain: '√N × N is worse than N.' },
      { q: 'What makes a large QRAM hard to build?', options: ['About N routers must stay coherent', 'It needs only one qubit', 'It can’t use superposition', 'Classical RAM is too slow'], answer: 0, explain: 'All the hardware must stay quantum and nearly error-free.' },
      { q: 'Which problem suffers least from the data-loading problem?', options: ['Simulating a molecule from its formula', 'Searching a 1 TB log file', 'Training on a million images', 'Sorting a big CSV file'], answer: 0, explain: 'The input is a short description, not a big file.' }
    ]
  });
})();
