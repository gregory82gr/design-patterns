(function () {
  DPS.registerPattern({
    id: 'q-math-measure', section: 'quantum', kind: 'lesson', depth: true, category: 'Under the hood', minutes: 15,
    name: 'Measurement and collapse',
    tagline: 'The two rules of measurement, why the order of questions matters, and what physicists still discuss.',
    lesson: {
      why: `<p>The last page gave us the overlap of two states. This page uses it for the strangest step of every quantum program: the look at the end. We first make the rules exact, then use them on two qubits, and close with the question the rules leave open.</p>`,
      concepts: [
        {
          title: 'A measurement asks a question with two directions',
          from: ['q-measurement', '<p>The optional box said that you can also ask “45° or 135°?”, by using an H first. What are the chances then?</p>'],
          picture: '<p>Hold a stick in the sun and look at its shadow on the floor, then at its shadow on the wall. The stick is the same. The length of the shadow depends on where you let it fall.</p>',
          guide: { see: 'Our arrow, and the two dashed directions of the question.', play: ['Leave the question at <b>0°</b>: the well-known 75% and 25%.', 'Turn it to <b>45°</b>: now it is “+ or −?”, and the answer is almost certain.', 'Turn it to <b>30°</b>, exactly along the arrow. What is left to chance?'], keep: 'Chance is not a property of the qubit alone. It belongs to the qubit and the question together.' },
          see: { widget: 'qmBasis' },
          formula: ['chance of A = |⟨A|ψ⟩|²'],
          parts: [['ψ', 'the state before the measurement'], ['A', 'the state that belongs to one of the answers'], ['⟨A|ψ⟩', 'their overlap, from the last page']],
          numbers: `<p>Our arrow is (0.87, 0.5).</p>
<ul><li>“0 or 1?” The overlap with |0⟩ is 0.87, squared <b>75%</b>.</li><li>“+ or −?” The overlap with |+⟩ is 0.97, squared <b>93%</b>.</li></ul>
<p>Hardware can usually ask only “0 or 1?”. So we turn the qubit instead of the question: H moves |+⟩ to |0⟩, and then 0 means “+”.</p>`,
          name: '<p>This is the <b>Born rule</b> in its general form. The “shadow squared” of the first lesson was the case where the question is “0 or 1?”.</p>'
        },
        {
          title: 'Collapse in two steps: cross out, then rescale',
          also: ['q-entanglement', 'q-uncompute'],
          from: ['q-measurement', '<p>After the measurement the arrow “jumps” to the answer. With one qubit that is easy to picture. What jumps when you read only one of two qubits?</p>'],
          picture: '<p>You know that a friend’s birthday is on one of twelve dates. You learn that it is in May. You cross out all the other dates, and those that remain become more likely, so that they add up to 100% again.</p>',
          guide: { see: 'Two qubits. Only the left one, q0, is read.', play: ['With <b>a little linked</b>, press “q0 reads 0”, then “q0 reads 1”.', 'With <b>a Bell pair</b>, one answer settles the other completely.', 'With <b>not linked</b>, q1 doesn’t notice anything.'], keep: 'Keep the part that agrees with the answer. Then make it length 1 again.' },
          see: { widget: 'qmPartial' },
          formula: ['|ψ⟩ → P|ψ⟩ ÷ √p', 'p = length² of P|ψ⟩'],
          parts: [['P', 'the crossing out: it keeps the amplitudes that agree with the answer and sets the others to 0 (a “projection”)'], ['p', 'the chance of that answer'], ['÷ √p', 'brings the length back to 1']],
          numbers: `<p>Take 0.71|00⟩ + 0.5|10⟩ + 0.5|11⟩ and read q0.</p>
<ul><li>It answers 1. What remains is 0.5|10⟩ + 0.5|11⟩.</li><li>Chance of this answer: 0.25 + 0.25 = <b>0.5</b>.</li><li>Divide by √0.5 = 0.71: <b>0.71|10⟩ + 0.71|11⟩</b>.</li></ul>
<p>The birthday is a good picture of the arithmetic, but not of the meaning: your friend had a birthday all along. The qubit had no answer waiting. The page on <a href="#/quantum/q-math-bell">Bell’s test</a> shows how we know.</p>`,
          name: '<p>This step is called <b>collapse</b>. It explains why a helper qubit must be cleaned and not measured in the <a href="#/quantum/q-uncompute">Uncompute</a> pattern: reading it would cross out half of the superposition you want to keep.</p>'
        },
        {
          title: 'The order of questions matters',
          from: ['q-vqe', '<p>To get the energy of hydrogen, Z0 and Z1 could share the same runs, but X0X1 needed runs of its own. Why not read everything from one run?</p>'],
          picture: '<p>Put on your socks, then your shoes. In the other order you get something else. But hat and gloves can go on in any order. Some pairs of actions disturb each other and some don’t.</p>',
          guide: { see: 'One qubit, two possible questions, and the list of answers so far.', play: ['Ask <b>0 or 1?</b> three times: always the same answer.', 'Ask <b>+ or −?</b> once, then <b>0 or 1?</b> again. The old answer may be gone.', 'Repeat this until you have seen it change.'], keep: 'Asking about + or − wipes out what you knew about 0 or 1, and the other way round.' },
          see: { widget: 'qmOrder' },
          formula: ['|⟨+|0⟩|² = ½', '|⟨0|+⟩|² = ½'],
          parts: [['|⟨+|0⟩|²', 'the chance of “+” when the arrow is at |0⟩'], ['½', 'a coin: |0⟩ lies exactly between |+⟩ and |−⟩']],
          numbers: `<p>Start at |0⟩. The question “0 or 1?” gives 0 with 100%.</p>
<p>First ask “+ or −?”. Both answers have 50%, and the arrow moves to |+⟩ or |−⟩. Now ask “0 or 1?”: 0.71² = <b>50%</b>. A sure thing has become a coin.</p>`,
          name: '<p>So no single run can answer both questions about the same qubit, and <a href="#/quantum/q-vqe">VQE</a> has to collect them in separate groups of runs. This is the small version of Heisenberg’s <b>uncertainty principle</b>. Keep it in mind: near the end of this part, two people use exactly this effect to <a href="#/quantum/q-math-security">catch a listener</a>.</p>'
        },
        {
          title: 'What is settled, and what is not',
          also: ['q-gates'],
          from: ['q-measurement', '<p>The lesson said that the measurement creates the answer. Gates turn the arrow smoothly and can always be undone. Then comes a jump that can’t. Where does the jump come from?</p>'],
          picture: '<p>Everybody agrees on the rules of chess. You can play perfectly and still argue about what the game is “really” about. With quantum mechanics the rules are agreed too. The argument is about what they say of the world.</p>',
          formula: ['gate: |ψ⟩ → U|ψ⟩', 'look: |ψ⟩ → P|ψ⟩ ÷ √p'],
          parts: [['U', 'a gate: no chance involved, and it can be undone'], ['P … √p', 'a measurement: the answer is random and there is no way back']],
          numbers: `<p>The two rules give different numbers, so they can’t be the same thing. Start at |0⟩ and use H twice: 0 comes out with <b>100%</b>. Look between the two H’s: 0 comes out with <b>50%</b>.</p>`,
          name: `<p><b>Settled:</b> the two rules. They predict the results of every experiment made so far. Also settled is that a qubit in contact with many other particles behaves as if it had been measured (decoherence), which is why we never see a cup in superposition.</p>
<p><b>Still discussed:</b> what happens in the jump. Does the state really change (some theories say so, and can be tested)? Do all the answers happen, each in its own branch (“many worlds”)? Or is the state only our knowledge? In a <a href="https://scientificamerican.com/article/physicists-divided-on-what-quantum-mechanics-says-about-reality" target="_blank" rel="noopener">2025 survey by <em>Nature</em></a> of more than 1,100 researchers, no view had a majority; the most popular, the Copenhagen interpretation, had 36%.</p>
<p>For programs this changes nothing. All these views give the same counts.</p>`
        }
      ],
      keep: [
        'The chance of an answer is its overlap with the state, squared. It depends on the question too.',
        'Collapse: keep what agrees with the answer, then make the length 1 again.',
        'Some questions disturb each other. No single run can answer both.',
        'The rules of measurement are settled. What they mean for reality is still discussed.'
      ],
      leads: '<p>Measurement crosses out and can’t be undone. Gates never lose anything. The next page looks at the small tables of numbers that make this possible: <a href="#/quantum/q-math-gates">gates as matrices</a>.</p>',
      next: 'q-math-gates'
    },
    quiz: [
      { q: 'A qubit is in |+⟩ and you ask “+ or −?”. What do you get?', options: ['+ for certain', '+ in half of the cases', '− for certain', 'No answer at all'], answer: 0, explain: 'The overlap of |+⟩ with itself is 1. Chance depends on the question, and for this one nothing is left to chance.' },
      { q: 'You read one qubit of 0.71|00⟩ + 0.71|11⟩ and get 1. What is the state now?', options: ['|11⟩', '0.71|11⟩', '|00⟩ + |11⟩', 'Still the Bell pair'], answer: 0, explain: 'Cross out |00⟩, then divide by √0.5, so that the length is 1 again.' },
      { q: 'You ask “0 or 1?”, then “+ or −?”, then “0 or 1?” again. What about the last answer?', options: ['It is a coin again', 'It repeats the first', 'It is always 0', 'It is the opposite'], answer: 0, explain: 'The question in between moved the arrow to |+⟩ or |−⟩, halfway between 0 and 1.' },
      { q: 'Which of these is still an open discussion among physicists?', options: ['What happens in a collapse', 'How to compute the chances', 'Whether gates can be undone', 'Whether answers repeat'], answer: 0, explain: 'The rules and their predictions are agreed. Their meaning is not.' }
    ]
  });
})();
