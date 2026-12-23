(function () {
  DPS.registerPattern({
    id: 'q-math-space', section: 'quantum', kind: 'lesson', depth: true, category: 'Under the hood', minutes: 13,
    name: 'The space a qubit lives in',
    tagline: 'Complex numbers, kets and Hilbert space: the exact meaning of the arrow you have been turning since the first lesson.',
    lesson: {
      why: `<p>Level 0 began with an arrow at 30° and its two shadows, 0.87 and 0.5. This page keeps that arrow and says exactly what it is: what its numbers may be, how two arrows are compared, and what happens to the picture when there are more qubits than we can draw.</p>
<p>The same arrow comes along through this whole part. It will be measured, turned, teleported, and it will even turn up inside Grover’s search.</p>`,
      concepts: [
        {
          title: 'A number that turns',
          also: ['q-interference', 'q-bits'],
          from: ['q-bloch', '<p>On the Bloch sphere the gate S moved the arrow a quarter of the way around the equator. The chances stayed the same, but one amplitude became 0.71i. What kind of number is that, and why is it needed?</p>'],
          picture: '<p>Turn around once and you face the other way. Now do it in two equal steps: a quarter turn, and another quarter turn. After the first step you face neither forward nor back, but to the side.</p>',
          guide: { see: 'One amplitude of length 0.71, drawn as an arrow. To the right are the ordinary numbers, upward the multiples of i.', play: ['Press <b>Multiply by i</b> once: 0.71 becomes 0.71i. Press it again: −0.71.', 'Move the slider. The two dashed shadows change all the time, the length never does.'], keep: 'Multiplying by i is a quarter turn. A complex amplitude has a length, which gives the chance, and a direction, which is the phase.' },
          see: { widget: 'qmTurn' },
          formula: ['i × i = −1', 'e^(iφ) = cos φ + i sin φ', '|x + yi|² = x² + y²'],
          parts: [['i', 'the quarter turn, written as a number'], ['e^(iφ)', 'the turn by the angle φ (“phi”); its length is always 1'], ['x, y', 'the two shadows of the amplitude'], ['|…|', 'the length of the arrow']],
          numbers: `<p>Z multiplies the amplitude of |1⟩ by −1. S is half of Z: used twice, it must give the same. So S has to multiply by a number whose square is −1. No ordinary number does that. i does.</p>
<p>The amplitude 0.71i has the shadows 0 and 0.71: 0² + 0.71² = <b>0.5</b>. The amplitude 0.5 + 0.5i gives 0.25 + 0.25 = <b>0.5</b> too. Same chance, different phase.</p>`,
          name: '<p>The rule of the first lesson, “shadow squared”, was the special case without turning. The full rule is <b>length squared</b>. And the sum ½ + ½·e<sup>iφ</sup> of the <a href="#/quantum/q-interference">interference bench</a> is now plain: two arrows of length ½, one of them turned by φ.</p>'
        },
        {
          title: 'Comparing two states',
          also: ['q-kernel'],
          from: ['q-bits', '<p>The lesson called |0⟩ “just a label”. But labels can’t be calculated with, and we did calculate. What is behind the brackets?</p>'],
          picture: '<p>Two people point at the sky. If they point at the same star, they agree completely. If one points north and the other straight up, they have nothing in common. In between, you can say how much they agree.</p>',
          guide: { see: 'Our arrow ψ (“psi”) in violet, and one of four well-known states in blue.', play: ['Compare it with <b>|0⟩</b> and <b>|1⟩</b>: you get its two shadows.', 'Compare it with <b>|+⟩</b>: 0.97, almost the same direction.', 'Turn ψ until its overlap with |+⟩ is 0. Where does it point?'], keep: 'The overlap of two states is 1 when they are the same and 0 when they stand at a right angle.' },
          see: { widget: 'qmOverlap' },
          formula: ['|ψ⟩ = (a, b), one column', '⟨φ|ψ⟩ = c* a + d* b'],
          parts: [['|ψ⟩', 'a “ket”: the list of the amplitudes, (a, b)'], ['⟨φ|', 'a “bra”: the same kind of list for a state φ = (c, d), ready to be multiplied'], ['c*', 'c with its turn reversed: i becomes −i. For ordinary numbers nothing changes'], ['⟨φ|ψ⟩', 'the overlap, one number: bra and ket together make a bracket']],
          numbers: `<p>Our arrow is |ψ⟩ = (0.87, 0.5), and |+⟩ = (0.71, 0.71).</p>
<ul><li>⟨0|ψ⟩ = 1 × 0.87 + 0 × 0.5 = <b>0.87</b>, the first shadow</li><li>⟨+|ψ⟩ = 0.71 × 0.87 + 0.71 × 0.5 = <b>0.97</b></li><li>⟨0|1⟩ = 1 × 0 + 0 × 1 = <b>0</b>: a right angle</li></ul>
<p>Why reverse the turn? So that a state compared with itself gives its length squared: for 0.71i it is (−0.71i) × (0.71i) = +0.5, a real chance.</p>`,
          name: '<p>If you have read the AI section, this is the <a href="#/ai/ai-similarity">cosine similarity</a> of two arrows of length 1. It is also what the <a href="#/quantum/q-kernel">quantum kernel</a> measured: |⟨φ(x′)|φ(x)⟩|² is the overlap of two encoded data points, squared.</p>'
        },
        {
          title: 'Hilbert space: more directions than we can draw',
          also: ['q-amplitude-encoding'],
          from: ['q-registers', '<p>Three qubits need 8 amplitudes, ten need 1,024. For one qubit we had an arrow and a circle. Is there still an arrow?</p>'],
          picture: '<p>A street has one direction, a town map two, a building three. A price list with 1,024 items has 1,024 directions, one per item. You can’t draw it, yet you can still say how long a list is and how alike two lists are.</p>',
          guide: { see: 'What each extra qubit does to the space.', play: ['Go from 1 to 3 qubits and read the names of the directions.', 'Go to <b>10</b>: one state is as long a list as a small image.'], keep: 'The state of n qubits is still one arrow of length 1. Only the number of directions doubles.' },
          see: { widget: 'qmDims' },
          formula: ['|ψ⟩ = Σ aₓ |x⟩', 'Σ |aₓ|² = 1', 'n qubits: 2ⁿ directions'],
          parts: [['Σ', 'add up over all bit strings x'], ['aₓ', 'the amplitude of the answer x: the shadow of ψ on the direction |x⟩'], ['2ⁿ directions', 'one per answer, each at a right angle to all the others']],
          numbers: `<p>Two qubits: |00⟩ = (1, 0, 0, 0) and |11⟩ = (0, 0, 0, 1). Their overlap is 0, a right angle. A Bell pair is (0.71, 0, 0, 0.71), and its length squared is 0.5 + 0.5 = <b>1</b>.</p>
<p>10 qubits: 2 × 2 × … × 2 = <b>1,024</b> directions. 300 qubits: more directions than there are atoms in the visible universe, and a measurement still gives 300 bits.</p>`,
          name: `<p>A space of such lists, with complex numbers and with the overlap to measure lengths and angles, is called a <b>Hilbert space</b>. (With infinitely many directions the full definition asks for one more property, but qubits never need it.) It is not a place where qubits are. It is the set of all states they can be in.</p>
<p>Now <a href="#/quantum/q-amplitude-encoding">amplitude encoding</a> looks natural: 1,024 values are one arrow in the space of 10 qubits. That is also why the values had to be divided by their length first.</p>`
        }
      ],
      keep: [
        'An amplitude is a complex number: its length squared is the chance, its direction is the phase.',
        'A ket is a list of amplitudes. The overlap ⟨φ|ψ⟩ says how much two states have in common.',
        'States that a measurement can tell apart for certain stand at a right angle: their overlap is 0.',
        'The state of n qubits is one arrow of length 1 in a Hilbert space with 2ⁿ directions.'
      ],
      leads: '<p>We can compare any two states now. That is exactly what a measurement does: it compares the qubit with the possible answers. The next page is about <a href="#/quantum/q-math-measure">measurement and collapse</a>.</p>',
      next: 'q-math-measure'
    },
    quiz: [
      { q: 'An amplitude is multiplied by i. What happens to its chance?', options: ['It stays the same', 'It is halved', 'It becomes negative', 'It becomes zero'], answer: 0, explain: 'Multiplying by i only turns the amplitude by 90°. Its length, and so the chance, does not change.' },
      { q: 'The overlap of two states is 0. What does it mean?', options: ['They stand at a right angle', 'They are the same state', 'Both are the zero vector', 'They are entangled'], answer: 0, explain: 'Overlap 0 means nothing in common, like |0⟩ and |1⟩. The right measurement can tell them apart for certain.' },
      { q: 'How many directions does the Hilbert space of 5 qubits have?', options: ['32', '5', '10', '25'], answer: 0, explain: 'One direction per possible answer: 2 × 2 × 2 × 2 × 2 = 32.' },
      { q: 'What is a Hilbert space for a qubit?', options: ['The set of its possible states', 'The place where the chip stands', 'The memory of the simulator', 'A third axis of the circle'], answer: 0, explain: 'It is not a place in the world. It is the mathematical space of all states, with lengths and angles.' }
    ]
  });
})();
