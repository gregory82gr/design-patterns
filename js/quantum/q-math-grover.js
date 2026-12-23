(function () {
  DPS.registerPattern({
    id: 'q-math-grover', section: 'quantum', kind: 'lesson', depth: true, category: 'Under the hood', minutes: 11,
    name: 'The geometry of Grover',
    tagline: 'Why a search among a million items is one arrow in a plane, turned by two mirrors.',
    lesson: {
      why: `<p>In Level 1 you watched Grover’s bars flip around their average, and next to them a small arrow turned toward “marked”. The bars show <em>what</em> happens. The arrow shows <em>why</em> it works, why the number of steps grows with a square root, and why one step too many does harm. This page is about the arrow.</p>`,
      concepts: [
        {
          title: 'A million directions, but only two matter',
          from: ['q-amplification', '<p>A search among a million items lives in a space with a million directions. Yet the lesson drew it as one arrow in a flat circle. Was that a simplification?</p>'],
          picture: '<p>A hall is full of people and you look for one of them. As long as you treat all the others exactly alike, you need only two words: “the one” and “the rest”.</p>',
          guide: { see: 'The start state between “marked” (up) and “all the others” (right).', play: ['Start with <b>2 qubits</b>, 4 items: do you recognize the arrow?', 'Add qubits. The arrow sinks toward “others”.', 'Mark more items. It rises again.'], keep: 'The state always stays in the plane of these two directions. So nothing was left out.' },
          see: { widget: 'qmPlane' },
          formula: ['|s⟩ = sin θ |marked⟩', '    + cos θ |others⟩', 'sin θ = √(M ÷ N)'],
          parts: [['|s⟩', 'the uniform superposition, the start of the search'], ['N, M', 'the number of items, and how many of them are marked'], ['θ', 'the angle of the start arrow above “others”']],
          numbers: `<p>4 items, 1 marked. Each amplitude is ½, because ½² × 4 = 1.</p>
<ul><li>marked: <b>0.5</b></li><li>the three others together: √(3 × ¼) = <b>0.87</b></li></ul>
<p>So θ = <b>30°</b>. It is the arrow from the first lesson, now with another meaning.</p>`,
          name: '<p>The oracle and the diffusion treat all unmarked items alike, so these keep equal amplitudes forever. That is why the picture in the <a href="#/quantum/q-amplification">Grover lesson</a> is exact, for four items or for a million.</p>'
        },
        {
          title: 'Two mirrors make a turn',
          also: ['q-oracle'],
          from: ['q-amplification', '<p>Each step is two reflections, “which together rotate the arrow by a fixed angle”. Why would two mirrors make a turn?</p>'],
          picture: '<p>Look into two mirrors that meet in a corner. Your image in the first is reversed. The image of that image in the second one is the right way round again, only turned. The turn depends on the angle between the mirrors, not on where you stand.</p>',
          guide: { see: 'The arrow (violet), the place where it was before (blue), and the dashed mirror line |s⟩.', play: ['With <b>4</b> items press the button twice: the arrow lands exactly on “marked”.', 'With <b>8</b> items do two full steps. Then do a third one and watch the chance fall.', 'With <b>64</b> items count the steps until the chance is highest.'], keep: 'Mirror at “others”, then mirror at |s⟩: the arrow has turned by 2θ toward “marked”.' },
          see: { widget: 'qmMirrors' },
          formula: ['oracle: α → −α', 'diffusion: −α → 2θ + α', 'after k steps: (2k + 1) θ'],
          parts: [['α', 'the angle of the arrow above “others”'], ['−α', 'its mirror image below: the marked amplitude has changed its sign'], ['2θ + α', 'mirroring at the line θ turns an angle β into 2θ − β']],
          numbers: `<p><b>4 items</b>, θ = 30°. The oracle takes 30° to −30°. The diffusion takes −30° to 2 × 30° + 30° = <b>90°</b>: one step, 100%.</p>
<p><b>8 items</b>, θ = 20.7°. After one step 62.1°, after two 103.5°. sin² 103.5° = <b>95%</b>, the number of the lesson. A third step leads to 144.9°, and the chance falls to 33%.</p>`,
          name: '<p>Turning past the target is not an error of the machine. It is what turning means. In ordinary search more work never hurts. Here you must <b>know when to stop</b>, and for that you need the number of marked items.</p>'
        },
        {
          title: 'Where the square root comes from',
          from: ['q-speedup', '<p>A million entries took about 786 quantum steps instead of 500,000. The optional box gave the formula. But what is it that makes the difference?</p>'],
          picture: '<p>Two people save money. One gets a dollar a day. The other gets the <em>side</em> of a square plot of land lengthened by one meter a day. The land grows with the square of the days.</p>',
          guide: { see: 'Classical search and Grover after the same number of calls.', play: ['With a million items, move from 1 to <b>100</b> calls and compare the chances.', 'Move to the end of the slider.', 'Choose 100 items. How big is the advantage now?'], keep: 'Classical search adds up chances. Grover adds up amplitudes, and the square comes only at the end.' },
          see: { widget: 'qmRace' },
          formula: ['classical: k ÷ N', 'Grover: about (2k ÷ √N)²', 'best k ≈ (π/4) √N'],
          parts: [['k', 'how often the oracle was called'], ['2k ÷ √N', 'the marked amplitude after k steps, as long as it is still small'], ['π/4', 'comes from the quarter circle the arrow has to turn']],
          numbers: `<p>N = 1,000,000, after 100 calls:</p>
<ul><li>classical: 100 ÷ 1,000,000 = <b>0.01%</b></li><li>Grover: amplitude about 200 ÷ 1,000 = 0.2, squared <b>4%</b></li></ul>
<p>To reach the top: 0.785 × 1,000 ≈ 785.4 steps, which the lesson rounded up to <b>786</b>.</p>`,
          name: '<p>This is the whole <b>quadratic speedup</b>. It has been proven that no quantum algorithm can do better if all you have is the oracle. To win more, the problem must have a <em>structure</em> to use. The next page has one.</p>'
        }
      ],
      keep: [
        'Grover’s search happens in one plane: “marked” and “all the others”.',
        'Oracle and diffusion are two mirrors. Together they turn the arrow by 2θ.',
        'Chances add up slowly, amplitudes add up and are squared at the end. That gives √N.',
        'Turning too far lowers the chance again. You have to know when to stop.'
      ],
      leads: '<p>Grover turns one arrow in small equal steps, because it knows nothing about the problem. If the problem repeats itself in a rhythm, many arrows can be made to turn at once and to cancel wherever the answer is wrong. This is the way to <a href="#/quantum/q-math-shor">Shor’s algorithm</a>.</p>',
      next: 'q-math-shor'
    },
    quiz: [
      { q: 'Why is a flat circle enough to draw Grover’s search among a million items?', options: ['All unmarked items stay equal', 'Most items are left out', 'The qubits are flat', 'It is only a rough sketch'], answer: 0, explain: 'Because they always share one amplitude, two directions describe the state exactly.' },
      { q: 'θ is 10°. By how much does one full Grover step turn the arrow?', options: ['20°', '10°', '90°', '100°'], answer: 0, explain: 'Two mirrors with the angle θ between them turn by 2θ.' },
      { q: 'The best number of steps is 25. What happens after 50?', options: ['The chance is low again', 'The chance is doubled', 'The answer is certain', 'The search starts to repeat'], answer: 0, explain: 'Twice the way to “marked” leads almost to the opposite end of “others”. The arrow has turned too far.' },
      { q: 'What does Grover add up in each step?', options: ['Amplitude', 'Chance', 'Items', 'Qubits'], answer: 0, explain: 'The amplitude grows by about 2/√N per step. Squaring happens once, in the measurement.' }
    ]
  });
})();
