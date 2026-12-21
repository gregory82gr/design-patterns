(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-l2-checkpoint', section: 'quantum', kind: 'lesson', category: 'Data encoding pattern', level: 2, circle: 3, minutes: 15,
    name: 'Level 2 checkpoint',
    tagline: 'Pick the right encoding for three real problems, see the same data in four encodings, and test all of Level 2.',
    lesson: {
      why: `<p>Level 2 gave you five ways to get data into qubits and one hard question to ask about each: what does it cost to load and to read? This page puts the encodings side by side on the same data, asks you to choose an encoding for three realistic problems, and ends with a quiz on all of Level 2.</p>`,
      before: ['q-basis-encoding', 'q-angle-encoding', 'q-amplitude-encoding', 'q-loading'],
      concepts: [
        {
          title: 'The same data, four ways',
          picture: `<p>One sentence written in four alphabets. The words are the same; how much paper you need and how quickly you can read it are not.</p>`,
          see: { html: `<p class="small">The data: two numbers, <b>2</b> and <b>1</b>.</p><div class="q-compare q-enc4">
<div><h4>Basis (2 bits each)</h4>${M(['a0', 'a1', 'b0', 'b1'], [[{ q: 0, g: 'X' }, { q: 3, g: 'X' }]], 'Basis encoding of 2 and 1')}<p class="small">4 qubits: |10⟩|01⟩. Exact; ready for arithmetic.</p></div>
<div><h4>QuAM</h4>${M(['q0', 'q1'], [[{ q: 0, g: 'H' }], [{ c: 0, t: 1, g: 'X' }], [{ q: 0, g: 'X' }]], 'QuAM of the set {2, 1}')}<p class="small">2 qubits: (|10⟩ + |01⟩)/√2. Both records at once; one per measurement.</p></div>
<div><h4>Angle (scaled to 2 → 1.0, 1 → 0.5)</h4>${M(['q0', 'q1'], [[{ q: 0, g: 'Ry 180°' }, { q: 1, g: 'Ry 90°' }]], 'Angle encoding of 1.0 and 0.5')}<p class="small">2 qubits, one value each, depth 1.</p></div>
<div><h4>Amplitude</h4>${M(['q'], [[{ q: 0, g: 'Ry 53°' }]], 'Amplitude encoding of (2, 1)')}<p class="small">1 qubit: 0.894|0⟩ + 0.447|1⟩. The length √5 is lost.</p></div></div>` },
          name: `<p>Two numbers already show the trade-offs: basis uses the most qubits and keeps the values exact, amplitude uses the fewest and keeps only their proportions. With a million numbers the differences become exponential.</p>`
        },
        {
          title: 'Choose the encoding',
          picture: `<p>A carpenter doesn’t ask which tool is best, but which tool is best <em>for this joint</em>. Three problems, three different answers.</p>`,
          guide: { title: 'How to use this checkpoint (start here)', see: 'Three short problem descriptions, each with three encodings to choose from. Each answer comes with the reason.', play: ['Read each problem and ask: what does the algorithm do with the data (compute on it, learn from it, transform it)? How big is it? Is the hardware noisy?', 'Pick an encoding, then read the explanation, even when you were right.'], keep: 'Arithmetic wants bits, noisy machine learning wants shallow rotations, linear algebra on huge vectors wants amplitudes, and every one of them must pass the loading-cost check.' },
          see: { widget: 'qencpick' },
          name: `<p>A useful rule of thumb from the Patterns Atlas: choose the encoding the <em>algorithm</em> requires first, then check that the <em>loading</em> fits your hardware and your data size. If it doesn’t, change the problem, not the encoding.</p>`
        }
      ],
      hood: [],
      dev: [
        'Write the encoding step as its own, tested function (a Q# operation and its C# preprocessing). It is the part most likely to change when the data or the hardware changes.',
        'Level 3 starts here: hybrid algorithms send encoded data to a short quantum circuit and let a classical optimizer tune it.'
      ],
      codes: [],
      myths: [],
      keep: [
        'Basis: bits per qubit, for arithmetic. QuAM: a data set in superposition, for search.',
        'Angle: one rotation per feature, shallow, for today’s machine learning.',
        'Amplitude: 2ⁿ values in n qubits, expensive to load and to read.',
        'QRAM would make loading fast; it doesn’t exist at scale yet. Always count the loading cost.'
      ],
      next: null
    },
    quiz: [
      { q: 'Which encoding writes each bit of a number into its own qubit?', options: ['Basis encoding', 'Angle encoding', 'Amplitude encoding', 'QRAM encoding'], answer: 0, explain: 'One qubit per bit.' },
      { q: 'What does a QuAM register hold?', options: ['A data set in equal superposition', 'One number in binary', 'Features as angles', 'The length of a vector'], answer: 0, explain: 'Every record as a basis state.' },
      { q: 'How many qubits does angle encoding need for 10 features?', options: ['10', '4', '1,024', '20'], answer: 0, explain: 'One per feature (5 with the dense variant).' },
      { q: 'How many qubits does amplitude encoding need for 1,000 values?', options: ['10', '1,000', '100', '3'], answer: 0, explain: '2¹⁰ = 1,024 ≥ 1,000.' },
      { q: 'Which encoding is usually the shallowest for real-valued features?', options: ['Angle encoding', 'Amplitude encoding', 'QuAM encoding', 'All the same depth'], answer: 0, explain: 'One layer of rotations.' },
      { q: 'Why is the vector’s length stored separately with amplitude encoding?', options: ['The state is normalized', 'Q# limits array sizes', 'It speeds up measurement', 'Qubits can’t hold numbers'], answer: 0, explain: 'Only the proportions survive.' },
      { q: 'What does a QRAM make fast?', options: ['Queries to data in superposition', 'Measuring all amplitudes', 'Error correction', 'Classical sorting'], answer: 0, explain: 'About log N steps per query.' },
      { q: 'Which question should you ask about every exponential speedup claim?', options: ['How is the data loaded and read?', 'How many lines of Q# are there?', 'Which language is used?', 'How old is the paper?'], answer: 0, explain: 'Input and output costs can cancel the speedup.' }
    ]
  });
})();
