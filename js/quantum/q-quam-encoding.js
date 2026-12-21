(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-quam-encoding', section: 'quantum', kind: 'lesson', category: 'Data encoding pattern', level: 2, circle: 0, minutes: 13,
    name: 'QuAM encoding: a data set in superposition',
    tagline: 'Put every record of a data set into one register at once, each as a basis state with equal amplitude.',
    lesson: {
      why: `<p>Basis encoding holds one number. Grover’s search, and many other algorithms, want to look at a whole <em>data set</em> at once. <b>QuAM encoding</b> (quantum associative memory) stores every record as one basis state of a single register, all in superposition: the uniform superposition of Level 1, but only over the records that exist. It is the bridge between a table of data and a quantum search, and the first place where the cost of loading data shows its teeth.</p>`,
      before: ['q-basis-encoding', 'q-uniform'],
      pattern: {
        name: 'QuAM Encoding', aka: 'Quantum associative memory, basis encoding in superposition',
        intent: 'Store a set of M bit strings in one register of b qubits as an equal superposition of the corresponding basis states.',
        figure: M(['q0 |0⟩', 'q1 |0⟩', 'q2 |0⟩'], [[{ box: 'Load', from: 0, to: 2, cls: 'un' }], [{ box: 'O', from: 0, to: 2, cls: 'or' }], [{ box: 'D', from: 0, to: 2 }], [0, 1, 2].map(q => ({ q, g: 'M' }))], 'Load the data set, then search it', { regions: [{ from: 0, to: 0, label: 'QuAM: {1, 5, 6}', cls: 'c-amber' }, { from: 1, to: 2, label: 'Grover step', cls: 'c-blue' }] }),
        figureCaption: 'The Load block prepares (|001⟩ + |101⟩ + |110⟩)/√3. Grover’s diffusion must reflect about this state, so Load (and its inverse) is used again in every step.',
        stages: ['prepare', 'superpose'],
        problem: 'An algorithm should work on all records of a data set at once (search them, count them, test a property), but basis encoding holds only one record per register.',
        solution: 'Prepare the superposition (1/√M) Σ |record⟩ over the M records, with a state-preparation circuit built from the data (for example Ventura and Martinez’s algorithm, or a generic routine such as <code>PreparePureStateD</code>).',
        when: 'Search or other query algorithms over a given data set, where the records must keep their bit-string form for an oracle.',
        consequences: 'One register of b qubits holds up to 2<sup>b</sup> records, a huge saving in qubits. But for arbitrary data the preparation circuit needs a number of gates that grows with M·b, and it must be rerun whenever the state is used up. A measurement returns one random record.',
        known: 'Quantum associative memories (Ventura and Martinez 2000), Grover search over a database, quantum pattern matching.',
        related: ['q-basis-encoding', 'q-uniform', 'q-amplification', 'q-loading'],
        source: DPS.q.encSource
      },
      concepts: [
        {
          title: 'The whole table in one register',
          picture: `<p>A deck with only some of the cards in it. Shuffle it perfectly: every card present is equally likely to come out on top, and the missing ones never do. A QuAM register is that shuffled deck, with the difference that until you draw, all the cards are “on top” at once.</p>`,
          guide: { see: 'Eight possible 3-bit records. Tap them to build a data set; the bars show the QuAM state that holds it.', play: ['Start with {1, 5, 6}: three bars of 33%.', 'Add more records: the bars get smaller, the register stays at 3 qubits.', 'Press <b>Measure once</b> a few times: each time one random record, and the rest is gone.'], keep: 'Three qubits can hold up to eight records, but they give back only one per measurement. The data set is useful only to an algorithm that works on all records at once, such as Grover.' },
          see: { widget: 'qquam' },
          name: `<p>A <dfn>QuAM state</dfn> is (1/√M) Σ<sub>x∈data</sub> |x⟩. It is basis encoding in <dfn>superposition</dfn>: each record keeps its bit string, so an oracle can test it with arithmetic.</p>`
        },
        {
          title: 'The catch: someone has to write it',
          picture: `<p>Shuffling a deck is fast only once the deck exists. Here every card must first be printed: the preparation circuit visits the records one by one. For a few records that is fine. For a million, it is a million steps, before the “fast” search even starts.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Records M (b = 20 bits)</th><th>Qubits</th><th>Gates for one load, about M·b</th><th>Grover steps for one match, (π/4)·√M</th><th>Gates for the whole search</th></tr></thead><tbody>
<tr><td>10</td><td>20 + helpers</td><td>200</td><td>2</td><td>about 400</td></tr>
<tr><td>10,000</td><td>20 + helpers</td><td>200,000</td><td>78</td><td>about 16 million</td></tr>
<tr><td>1,000,000</td><td>20 + helpers</td><td>20 million</td><td>785</td><td>about 16 billion</td></tr>
</tbody></table></div>
<p class="small">The qubit count stays flat; the preparation cost grows with the data. Grover’s diffusion reflects about the loaded state, so every step needs the load (and its inverse) again. A classical scan of a million records takes a million simple steps; the quantum search, sixteen thousand times more gates.</p>` },
          name: `<p>This is the first face of the <dfn>data-loading problem</dfn>: compact storage in qubits does not mean cheap loading. Ring 4 compares all encodings and asks when a <dfn>QRAM</dfn> could fix it.</p>`
        }
      ],
      hood: [{ title: 'How the preparation works', html: `<p>Ventura and Martinez’s algorithm adds records one at a time: a helper qubit is split with a rotation so that 1/M of the amplitude goes to the new record, and controlled operations write its bits. It uses about M·b gates. Generic state preparation (a rotation tree over all 2<sup>b</sup> basis states) costs about 2<sup>b</sup> gates instead, which is better only when the data set is dense.</p>` }],
      dev: [
        'Small data sets: <code>PreparePureStateD</code> with 1.0 at the index of each record does the job; the library normalizes.',
        'Count the preparation as part of every query: an algorithm that “searches M records in √M steps” but reloads them each time is not faster than a scan.',
        'If the records come from a formula (all x with a property), skip the data set: write an oracle that checks the property, and start from the uniform superposition instead.'
      ],
      codes: [
        { title: 'Q#: the data set {1, 5, 6} as one superposition', fig: M(['q0 |0⟩', 'q1 |0⟩', 'q2 |0⟩'], [[{ box: 'Prep', from: 0, to: 2, cls: 'un' }]], 'State preparation for {1, 5, 6}'), code: `import Std.StatePreparation.*;
import Std.Diagnostics.*;

operation Main() : Unit {
    // QuAM encoding: the data set {1, 5, 6} as one superposition of 3-bit numbers.
    let data = [1, 5, 6];
    mutable amps = Repeated(0.0, 8);
    for x in data {
        set amps w/= x <- 1.0;          // the library normalizes for us
    }
    use qs = Qubit[3];
    PreparePureStateD(amps, qs);
    DumpMachine();                       // |001⟩, |101⟩, |110⟩: 0.5774 each
    ResetAll(qs);
}` }
      ],
      myths: [
        ['“A quantum computer stores a whole database in a few qubits, so it can read it instantly.”', 'It can hold it in a few qubits, but writing it costs time proportional to the data, and reading gives one record.'],
        ['“QuAM is a kind of RAM.”', 'It is a state, used up by measurement. A memory that can be queried again and again is a QRAM (Ring 4).']
      ],
      keep: [
        'QuAM: every record as a basis state, all in one equal superposition.',
        'b qubits can hold up to 2ᵇ records; a measurement returns one random record.',
        'Preparation costs about M·b gates and must be repeated for every run.',
        'Compact storage ≠ cheap loading: the data-loading problem.'
      ],
      next: 'q-angle-encoding'
    },
    quiz: [
      { q: 'What does a QuAM register hold?', options: ['All records, each as a basis state', 'One record at a time', 'The average of the records', 'Only the largest record'], answer: 0, explain: 'An equal superposition of the records.' },
      { q: 'How many qubits does QuAM need for 1,000 records of 20 bits?', options: ['About 20', 'About 20,000', 'About 1,000', 'About 60'], answer: 0, explain: 'One register of b = 20 qubits, plus a few helpers.' },
      { q: 'What does a measurement of a QuAM register return?', options: ['One random record', 'All the records', 'The number of records', 'Nothing useful at all'], answer: 0, explain: 'Each record with chance 1/M.' },
      { q: 'Why can QuAM cancel a search speedup?', options: ['Loading costs about M·b gates per run', 'It needs too many qubits', 'It can’t hold bit strings', 'It only works for 3 qubits'], answer: 0, explain: 'The data must be written again for every run.' },
      { q: 'Which pattern is QuAM closest to?', options: ['Uniform superposition', 'Uncompute', 'Quantum Fourier transform', 'Phase shift'], answer: 0, explain: 'A uniform superposition over the records only.' }
    ]
  });
})();
