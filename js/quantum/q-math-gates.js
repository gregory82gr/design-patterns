(function () {
  DPS.registerPattern({
    id: 'q-math-gates', section: 'quantum', kind: 'lesson', depth: true, category: 'Under the hood', minutes: 14,
    name: 'Gates as matrices',
    tagline: 'How to read the small table of a gate, how to see that it can be undone, and why a circuit is one table too.',
    lesson: {
      why: `<p>Between the start and the measurement, a program only turns its arrow. The gates lesson gave you the tables of X, Z and H, and you may have checked a few multiplications. Here you learn to <em>read</em> such a table, so that you can see what it does before you calculate.</p>`,
      concepts: [
        {
          title: 'The columns say where |0⟩ and |1⟩ go',
          from: ['q-gates', '<p>Four numbers describe the whole rule of a gate. What does each of them mean, and why are four enough for every possible arrow?</p>'],
          picture: '<p>A translator knows only two words, but speaks to a machine that mixes words like paint. If you know what becomes of pure red and of pure blue, you know what becomes of every violet.</p>',
          guide: { see: 'The table of a gate, and the arrow before (blue) and after (violet).', play: ['Read the first column of <b>H</b>: 0.71 and 0.71. That is |+⟩, the place where |0⟩ goes.', 'Turn the arrow with <b>X</b> and with <b>Z</b>. Find the mirror each of them stands for.'], keep: 'Column 1 is the new place of |0⟩, column 2 the new place of |1⟩. Everything else is a mixture of the two.' },
          see: { widget: 'qmColumns' },
          formula: ['U(a|0⟩ + b|1⟩)', '= a·(column 1) + b·(column 2)'],
          parts: [['U', 'the gate, a 2 × 2 matrix'], ['a, b', 'the amplitudes before the gate'], ['columns', 'U|0⟩ and U|1⟩']],
          numbers: `<p>H on our arrow (0.87, 0.5):</p>
<p>0.87 × (0.71, 0.71) + 0.5 × (0.71, −0.71) = <b>(0.97, 0.26)</b>.</p>
<p>You have seen 0.97 before: it was the overlap of our arrow with |+⟩. So “H, then ask 0 or 1” really is the question “+ or −?”.</p>
<p class="muted small">The AI part of this app writes the arrow on the left, as a row, and reads rows. In quantum computing the arrow stands on the right, as a column. The calculation is the same.</p>`,
          name: '<p>This property is called <b>linearity</b>: a gate treats every part of a superposition by itself and adds the results. It is the reason why one oracle call can work on all inputs at once.</p>'
        },
        {
          title: 'Why every gate can be undone',
          also: ['q-oracle', 'q-uncompute'],
          from: ['q-gates', '<p>“AND and OR can’t be quantum gates”, said the lesson. How can you tell from the table whether something is allowed?</p>'],
          picture: '<p>You can turn a photo or look at it in a mirror, and every detail survives. If you fold it so that two corners lie on each other, you can no longer say which corner a point belonged to.</p>',
          guide: { see: 'Four tables, and a test with three lines.', play: ['<b>H</b> and <b>a turn</b> pass the test.', '<b>Always become 0</b> looks harmless, but after |+⟩ the chances add up to 200%.', '<b>A lean</b> makes |1⟩ longer.'], keep: 'A table is a gate if its columns have length 1 and stand at a right angle.' },
          see: { widget: 'qmUnitary' },
          formula: ['U†U = I'],
          parts: [['U†', '“U dagger”: rows and columns exchanged, and every i replaced by −i. It is the gate that undoes U'], ['I', 'the table that changes nothing']],
          numbers: `<p>|0⟩ and |1⟩ have length 1 and stand at a right angle. A gate may turn them, but this must still be true afterwards.</p>
<p>H: column 1 has 0.5 + 0.5 = <b>1</b>, column 2 has 0.5 + 0.5 = <b>1</b>, and their overlap is 0.5 − 0.5 = <b>0</b>.</p>
<p>S multiplies |1⟩ by i, so S† multiplies it by −i: (−i) × i = <b>1</b>. Back to the start.</p>`,
          name: '<p>Tables that pass are called <b>unitary</b>. This is where the shape of the <a href="#/quantum/q-oracle">oracle</a> comes from: it keeps x and adds f(x) to an extra qubit, because a table that forgets x would fail the test. And <a href="#/quantum/q-uncompute">Uncompute</a> can rely on U† because it always exists.</p>'
        },
        {
          title: 'A circuit is one table',
          also: ['q-circuits'],
          from: ['q-gates', '<p>H, Z, H did the same as X. The lesson showed it on the circle. Can we see it without trying every arrow?</p>'],
          picture: '<p>Three moves of a sliding puzzle, done one after the other, are also one single change from the first picture to the last. You could write down only that change.</p>',
          guide: { see: 'A circuit of a few gates, and the one table it is worth.', play: ['Look at <b>H Z H</b>, then remove the last gate and add it again.', 'Build <b>X, Z</b> and then <b>Z, X</b>. The tables differ by a minus sign.', 'Find a circuit of four gates that does nothing.'], keep: 'Multiply the tables, and any one-qubit circuit becomes a single 2 × 2 table. The order counts.' },
          see: { widget: 'qmProduct' },
          formula: ['circuit: first A, then B', 'table: B · A'],
          parts: [['B · A', 'the product: take each column of A and send it through B'], ['the order', 'the arrow stands on the right, so the gate nearest to it comes first']],
          numbers: `<p>Follow the columns through H, then Z, then H:</p>
<ul><li>|0⟩ → (0.71, 0.71) → (0.71, −0.71) → <b>(0, 1)</b></li><li>|1⟩ → (0.71, −0.71) → (0.71, 0.71) → <b>(1, 0)</b></li></ul>
<p>|0⟩ and |1⟩ have changed places. That is X, for every arrow, not only for the ones we tried.</p>`,
          name: '<p>Compilers use such equalities to make circuits shorter. It also clears up a common confusion: circuits are read from <b>left to right</b>, formulas from <b>right to left</b>. HZH happens to be the same both ways, but most circuits are not.</p>'
        },
        {
          title: 'Where the factor 2 comes from',
          also: ['q-initialization', 'q-angle-encoding'],
          from: ['q-bloch', '<p>|0⟩ and |1⟩ are opposite poles on the ball, but at a right angle on the circle. And to get a chance of 25% you had to turn by 60°, twice the 30° of the arrow. Why always twice?</p>'],
          picture: '<p>Lay a coin next to another one of the same size and roll it around its edge. When it is halfway around, it has already turned once completely. Two angles describe the same movement, and one is twice the other.</p>',
          guide: { see: 'The same state twice: as amplitudes on the circle and as a point on the ball.', play: ['Go to <b>60°</b>: our arrow, at 30° on the circle.', 'Go to <b>180°</b>: from pole to pole, but only a right angle on the circle.', 'Go to <b>360°</b>, then to <b>720°</b>.'], keep: 'States that can be told apart for certain are 90° apart as arrows and 180° apart on the ball.' },
          see: { widget: 'qmHalf' },
          formula: ['Ry(θ)|0⟩ = (cos θ/2, sin θ/2)', 'chance of 1 = (1 − cos θ) ÷ 2'],
          parts: [['θ', 'the angle on the Bloch sphere, as in the code'], ['θ/2', 'the angle of the arrow of amplitudes'], ['cos θ', 'the height on the ball']],
          numbers: `<p>Ry(60°): (cos 30°, sin 30°) = (0.87, 0.5). The chance of 1 is 0.5² = <b>25%</b>, and the second line agrees: (1 − 0.5) ÷ 2 = <b>25%</b>.</p>
<p>Ry(360°): (cos 180°, sin 180°) = <b>(−1, 0)</b>. The ball is back where it started, and the amplitude has a minus sign. On its own that is a global phase, which nobody can see.</p>`,
          name: '<p>The ball shows only what measurements can tell apart, so it leaves the global phase out. That is why its angles are doubled. The second line also explains <a href="#/quantum/q-angle-encoding">angle encoding</a>: the chance follows a smooth wave in θ, so values outside the range come around again.</p>'
        }
      ],
      keep: [
        'The columns of a gate are the new places of |0⟩ and |1⟩. The rest is mixing.',
        'A table is a gate when its columns have length 1 and stand at a right angle. Then U† undoes it.',
        'A whole circuit is one table. Circuits read from left to right, formulas from right to left.',
        'Angles on the Bloch sphere are twice the angles between amplitudes.'
      ],
      leads: '<p>All of this was one qubit. With two, the tables grow, and something new appears that no single arrow can show: <a href="#/quantum/q-math-bell">entanglement, and Bell’s test</a>.</p>',
      next: 'q-math-bell'
    },
    quiz: [
      { q: 'What does the first column of a gate’s table tell you?', options: ['Where |0⟩ goes', 'The chance of reading 0', 'Which gate comes first', 'How long the gate takes'], answer: 0, explain: 'The gate turns |0⟩ into its first column and |1⟩ into its second.' },
      { q: 'A table sends both |0⟩ and |1⟩ to |0⟩. Why is it not a gate?', options: ['It can’t be undone', 'It has too few numbers', 'It needs an i', 'It is too slow'], answer: 0, explain: 'Afterwards nobody can tell where the arrow came from. The columns are not at a right angle.' },
      { q: 'A circuit applies S first and H second. How is the product written?', options: ['H · S', 'S · H', 'H + S', 'Both are the same'], answer: 0, explain: 'The arrow stands on the right, so the gate that acts first is the one next to it.' },
      { q: 'You rotate |0⟩ by 90° on the Bloch sphere. How far does the arrow of amplitudes turn?', options: ['45°', '90°', '180°', '360°'], answer: 0, explain: 'Half of it. At 45° both shadows are 0.71: an even split.' }
    ]
  });
})();
