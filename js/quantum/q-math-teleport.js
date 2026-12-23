(function () {
  DPS.registerPattern({
    id: 'q-math-teleport', section: 'quantum', kind: 'lesson', depth: true, category: 'Under the hood', minutes: 13,
    name: 'Teleportation',
    tagline: 'How a state moves from one qubit to another with a Bell pair and two ordinary bits, and what the word does not mean.',
    lesson: {
      why: `<p>Two earlier lessons mention teleportation: the pattern <a href="#/quantum/q-entangle">Creating entanglement</a> names it as a use of Bell pairs, and the entanglement lesson says that it needs the four Bell states. Neither shows how it works. We now have all the parts: partial measurement, tables for two qubits, and a link that carries no message.</p>
<p>The name promises more than it holds. No matter travels, and nothing is faster than light.</p>`,
      concepts: [
        {
          title: 'Moving an arrow without sending it',
          also: ['q-resources'],
          from: ['q-entangle', '<p>The pattern card says: use it for teleportation. But the last page showed that a Bell pair alone carries nothing. What can it be good for?</p>'],
          picture: '<p>You want to give a friend abroad the exact position of a dial that you can’t read. You both own a special pair of dials. You press yours against the unknown one, and a lamp shows one of four signs. You phone the sign, and your friend turns their dial by the matching amount. Now it stands where yours stood.</p>',
          guide: { see: 'Ann has our arrow in q0 and half of a Bell pair in q1. Ben has the other half, q2.', play: ['Go through the steps and read the text each time.', 'After Ann’s measurement, compare Ben’s violet arrow with the blue one that was sent.', 'Repeat it a few times. The two bits change, the end does not.'], keep: 'Ann’s two bits don’t describe the arrow. They only tell Ben which of four turns to undo.' },
          see: { widget: 'qmTeleport' },
          formula: ['Ben holds XᵏZʲ|ψ⟩', 'Ben applies Xᵏ, then Zʲ', 'Ben holds |ψ⟩'],
          parts: [['j, k', 'the two bits Ann reads from q0 and q1; each pair has a chance of ¼'], ['Xᵏ', 'X if k is 1, nothing if k is 0; the same for Zʲ'], ['|ψ⟩', 'the arrow, which neither of them ever knows']],
          numbers: `<p>Ann’s arrow is (0.87, 0.5). After her CNOT and H the three qubits hold four versions of it, each with weight ½:</p>
<ul><li>bits 00: Ben has (0.87, 0.5). Nothing to do.</li><li>bits 01: (0.5, 0.87). <b>X</b> exchanges them.</li><li>bits 10: (0.87, −0.5). <b>Z</b> repairs the sign.</li><li>bits 11: (−0.5, 0.87). <b>X</b>, then <b>Z</b>.</li></ul>
<p>Whatever Ann reads, Ben ends with (0.87, 0.5).</p>`,
          name: '<p>This is <b>quantum teleportation</b> (proposed in 1993, first shown in 1997). It is useful inside a computer too. In <a href="#/quantum/q-resources">resource estimation</a>, T gates consumed “magic states”: the gate is prepared on a helper qubit and brought to the data with a close relative of this circuit.</p>'
        },
        {
          title: 'It is a move, not a copy',
          from: ['q-measurement', '<p>An unknown qubit can’t be copied, said the lesson, without a reason. Why not? And doesn’t Ben now have a copy?</p>'],
          picture: '<p>A stamp that copies a black page and a white page perfectly can still fail on a gray one. If it works by rules for black and for white, then gray comes out as a mixture of two results, not as two gray pages.</p>',
          guide: { see: 'What two equal arrows would look like, and what CNOT gives when you use it as a copier.', play: ['Set the arrow to <b>0°</b> and to <b>90°</b>: ordinary bits are copied well.', 'Set it to <b>45°</b>: two amplitudes that should be there are missing.'], keep: 'A gate that copies |0⟩ and |1⟩ turns every other arrow into a linked pair.' },
          see: { widget: 'qmCopy' },
          formula: ['wanted: (a², ab, ab, b²)', 'got: (a, 0, 0, b)'],
          parts: [['a, b', 'the amplitudes of the qubit to copy'], ['wanted', '(a, b) ⊗ (a, b), two separate equal qubits'], ['got', 'what follows from “copies |0⟩, copies |1⟩” and linearity']],
          numbers: `<p>For |+⟩ we want 0.71 × 0.71 = 0.5 in all four places: <b>(0.5, 0.5, 0.5, 0.5)</b>. We get <b>(0.71, 0, 0, 0.71)</b>, a Bell pair.</p>
<p>The two lists are equal only if a × b = 0, that is, for |0⟩ and |1⟩. This doesn’t depend on CNOT. Every gate is linear, so every copier fails like this.</p>`,
          name: '<p>This is the proof of the <b>no-cloning theorem</b>. Teleportation respects it: Ann’s measurement collapses her qubit, so at the end there is one arrow, not two. It has <em>moved</em>.</p>'
        },
        {
          title: 'Not faster than light',
          from: ['q-entanglement', '<p>“Entanglement sends signals faster than light” was on the list of myths. In teleportation Ben’s qubit changes the moment Ann measures. Is this the exception?</p>'],
          picture: '<p>A parcel with a combination lock arrives at once, the combination comes by post. Until the letter is there, the parcel is of no use, and from outside you can’t even tell whether something is in it.</p>',
          guide: { see: 'Ann sends the same arrow 1,000 times. Ben measures his qubits.', play: ['Leave it at <b>before the two bits arrive</b> and move the arrow. Nothing happens on Ben’s side.', 'Switch to <b>after</b>: now his counts follow the arrow.'], keep: 'Without the two bits Ben has a coin. The two bits travel by phone or by cable, at most at the speed of light.' },
          see: { widget: 'qmTwoBits' },
          formula: ['¼ (a² + b² + a² + b²) = ½'],
          parts: [['¼', 'the chance of each pair of bits'], ['a², b²', 'Ben’s chance of 0 in the four cases'], ['½', 'his chance of 0 when he doesn’t know the case']],
          numbers: `<p>With our arrow, a² = 0.75 and b² = 0.25. In the four cases Ben reads 0 with 75%, 25%, 75% and 25%.</p>
<p>The average is <b>50%</b>. Any other arrow gives 50% as well, because a² + b² is always 1.</p>`,
          name: `<p>So teleportation moves a <b>state</b>, never matter and never a message ahead of light. Ben needs a qubit of his own, half of a pair that had to be delivered before.</p>
<p>In 2017 a Chinese team teleported the states of single photons <a href="https://arxiv.org/abs/1707.00934" target="_blank" rel="noopener">from the ground to a satellite</a>, up to 1,400 km away. Future quantum networks would use it, because a qubit in a long cable is easily lost, and a lost one can’t be sent again: there is no copy.</p>`
        }
      ],
      keep: [
        'Teleportation needs a Bell pair, a measurement on Ann’s side, and two ordinary bits.',
        'The two bits say which turn to undo. They don’t contain the arrow.',
        'The original is destroyed: a move, not a copy. Copying is impossible because gates are linear.',
        'Without the two bits Ben sees only a coin, so nothing travels faster than light.'
      ],
      leads: '<p>We now have all the rules, and have seen them move one arrow. The next two pages use them to explain the two famous algorithms of Level 1. The first needs only our arrow and two mirrors: <a href="#/quantum/q-math-grover">the geometry of Grover</a>.</p>',
      next: 'q-math-grover'
    },
    quiz: [
      { q: 'What travels from Ann to Ben during teleportation?', options: ['Two ordinary bits', 'The qubit itself', 'A copy of the qubit', 'The two amplitudes'], answer: 0, explain: 'The Bell pair was shared earlier. During the protocol only two classical bits are sent.' },
      { q: 'Ann reads 01. What must Ben do?', options: ['Apply X', 'Apply Z', 'Apply H', 'Nothing'], answer: 0, explain: 'The second bit stands for X, the first for Z. His amplitudes are only exchanged.' },
      { q: 'What happens to Ann’s original qubit?', options: ['Its state is lost', 'It stays as it was', 'It becomes a Bell pair', 'It moves to Ben'], answer: 0, explain: 'Her measurement collapses it. So there is only ever one qubit with that state, as no-cloning demands.' },
      { q: 'Why can’t teleportation be used to send news faster than light?', options: ['Ben needs Ann’s two bits', 'The Bell pair is too weak', 'The qubits are too slow', 'Ann can’t measure in time'], answer: 0, explain: 'Before the bits arrive, his results are a fair coin, whatever Ann sent.' }
    ]
  });
})();
