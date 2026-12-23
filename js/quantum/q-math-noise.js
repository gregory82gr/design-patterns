(function () {
  DPS.registerPattern({
    id: 'q-math-noise', section: 'quantum', kind: 'lesson', depth: true, category: 'Under the hood', minutes: 15,
    name: 'Noise and energy',
    tagline: 'One table for a qubit that has lost its arrow, why a molecule’s energy is an average, and why noise pushes it up.',
    lesson: {
      why: `<p>So far every qubit was perfect. The lessons on noise and on hydrogen, in Levels 0, 3 and 4, showed what real ones do: they drift, and the measured energies come out a little too high. This page explains both with one new tool, and it brings together what the other pages built: the overlap, the Bell pair and the question with two directions.</p>`,
      concepts: [
        {
          title: 'A superposition and a coin are different tables',
          also: ['q-noise', 'q-bits'],
          from: ['q-interference', '<p>When the phases are lost, the state “behaves like a classical mixture”. A list of amplitudes can’t describe a mixture. What can?</p>'],
          picture: '<p>Two choirs sound equally loud. In one, all singers keep time together. In the other, each sings when they like. A meter for loudness shows no difference. Ask both to sing a rhythm, and you hear it at once.</p>',
          guide: { see: 'The density matrix of one qubit, and two measurements: right away, and after an H.', play: ['At <b>100%</b> it is |+⟩: after H always 0.', 'Lower the slider. The first bar never moves, the second one falls.', 'At <b>0%</b> it is a coin.'], keep: 'The chances stand on the diagonal. The two numbers beside it say how much interference is still possible.' },
          see: { widget: 'qmMix' },
          formula: ['ρ = |ψ⟩⟨ψ|', '|+⟩: ρ = (½ ½ | ½ ½)', 'coin: ρ = (½ 0 | 0 ½)'],
          parts: [['ρ', 'the density matrix (“rho”)'], ['|ψ⟩⟨ψ|', 'a table: every amplitude multiplied by every amplitude'], ['( … | … )', 'the first row, then the second row']],
          numbers: `<p>|+⟩ = (0.71, 0.71). Each of the four products is 0.71 × 0.71 = <b>0.5</b>.</p>
<p>A coin is |0⟩ in half of the cases and |1⟩ in the other half: ½ × (1 0 | 0 0) + ½ × (0 0 | 0 1) = <b>(½ 0 | 0 ½)</b>.</p>
<p>After an H, the chance of 0 is ½ plus the number beside the diagonal: 0.5 + 0.5 = <b>100%</b> for |+⟩, 0.5 + 0 = <b>50%</b> for the coin.</p>`,
          name: '<p>This answers the oldest doubt of the section, whether a superposition is <a href="#/quantum/q-bits">just a spinning coin</a>. The two tables differ, and one H shows it. Losing the numbers beside the diagonal is what <a href="#/quantum/q-noise">decoherence</a>, with its time T2, means.</p>'
        },
        {
          title: 'Inside the ball',
          also: ['q-entanglement', 'q-bloch'],
          from: ['q-circuit-cutting', '<p>The wire cut used the line ρ = ½(I + ⟨X⟩X + ⟨Y⟩Y + ⟨Z⟩Z) and three measured averages. What do these three numbers mean?</p>'],
          picture: '<p>A lamp in fog. You still see the direction it comes from, but the thicker the fog, the weaker the beam. In the end there is light everywhere and no direction at all.</p>',
          guide: { see: 'The arrow of one qubit out of a pair, on a slice of the Bloch ball.', play: ['At <b>0%</b> the qubit is alone, and its arrow reaches the surface.', 'Move toward <b>50%</b>, a Bell pair. The arrow shrinks to a point.', 'Compare the two numbers in the line below.'], keep: 'The three averages are the coordinates of the arrow. A noisy or entangled qubit has a shorter one.' },
          see: { widget: 'qmInside' },
          formula: ['arrow = (⟨X⟩, ⟨Y⟩, ⟨Z⟩)', 'length² + link² = 1'],
          parts: [['⟨Z⟩', 'the average answer when 0 counts as +1 and 1 as −1; the same for X and Y'], ['length', '1 on the surface, 0 in the center'], ['link', 'how strongly the qubit is entangled with its partner, from <a href="#/quantum/q-math-bell">Bell’s page</a>']],
          numbers: `<p>The pair (0.87, 0, 0, 0.5). q0 reads 0 in 75% and 1 in 25%: ⟨Z⟩ = 0.75 − 0.25 = <b>0.5</b>. ⟨X⟩ and ⟨Y⟩ are 0. The link was 0.87: 0.5² + 0.87² = <b>1</b>.</p>
<p>A Bell pair: ⟨Z⟩ = 0.5 − 0.5 = <b>0</b>. All three are 0, so ρ = ½ I, the coin of the idea above.</p>`,
          name: `<p>Now “two entangled qubits are not two points on two balls” is a calculation: the points lie <b>inside</b>, and they don’t say what links them.</p>
<p>It also shows what noise is. A qubit that touches its surroundings becomes entangled with them, and we can’t read the surroundings. For us, its arrow gets shorter.</p>`
        },
        {
          title: 'Energy is an average, and it has a floor',
          also: ['q-vqa', 'q-qaoa'],
          from: ['q-vqe', '<p>VQE turns a knob until the energy is as low as it goes, and is sure never to fall below the true value. Where does this certainty come from?</p>'],
          picture: '<p>The average grade of a class can’t be lower than the lowest grade. If it is equal to the lowest, everybody has that grade.</p>',
          guide: { see: 'The states that the circuit for hydrogen can reach, from |01⟩ to |10⟩. The dashed lines are the two states with a definite energy.', play: ['Turn the arrow. The chances of the two energies change, and with them the average.', 'Look for the lowest value. Where does the arrow point then?'], keep: 'An energy measurement is a question like any other. Its directions are the states with a definite energy.' },
          see: { widget: 'qmEnergy' },
          formula: ['H|Eₖ⟩ = Eₖ|Eₖ⟩', '⟨ψ|H|ψ⟩ = Σ pₖ Eₖ ≥ E₀'],
          parts: [['H', 'the Hamiltonian, a matrix (not the Hadamard gate)'], ['|Eₖ⟩', 'an “eigenstate”: H only stretches it and doesn’t turn it'], ['Eₖ', 'the stretching factor, its “eigenvalue”: one of the possible energies'], ['pₖ', 'the chance of that energy: the overlap of ψ with |Eₖ⟩, squared']],
          numbers: `<p>With the numbers of the lesson, the two energies on this circle are <b>−1.857</b> and <b>−0.225</b> hartree.</p>
<p>In |01⟩ the chances are 98.8% and 1.2%: 0.988 × (−1.857) + 0.012 × (−0.225) ≈ <b>−1.837</b>. Good, but not the lowest.</p>
<p>At −6.4° on the circle the chance of −1.857 is 100%. As a rotation this is twice as much, <b>−12.8°</b>: the angle that the optimizer found in the lesson.</p>`,
          name: '<p>This is the <b>variational principle</b>. It holds for every state, however bad the circuit is, and it needs no quantum theory beyond the Born rule. <a href="#/quantum/q-qaoa">QAOA</a> relies on the same fact, with the cost of a cut in place of the energy.</p>'
        },
        {
          title: 'Why noise lifts the energy',
          also: ['q-vqe'],
          from: ['q-mitigation', '<p>Zero-noise extrapolation makes the noise worse on purpose and draws a line back to zero. Why should a line be the right curve?</p>'],
          picture: '<p>Mix a little lukewarm water into a cup of ice water. The more you add, the warmer it gets, in proportion. If you know two mixtures, you can work out how cold the cup was at the start.</p>',
          guide: { see: 'The energy of hydrogen at a noise level (left point) and at three times as much (right point).', play: ['Move the noise up and down. The two points move, the line always starts at the same place.', 'Set it to <b>1%</b>. Even that is too much for chemistry.'], keep: 'Noise mixes in a state that knows nothing, with an average energy that is higher. The mixture lies on a straight line.' },
          see: { widget: 'qmLift' },
          formula: ['ρ → (1 − p) ρ + p · I/4', 'E → (1 − p) E + p · E(flat)'],
          parts: [['p', 'the share of runs that the noise has spoiled'], ['I/4', 'the center for two qubits: all four answers equally likely'], ['E(flat)', 'the average of all energies, −1.052 hartree for H₂']],
          numbers: `<p>p = 10%: 0.9 × (−1.857) + 0.1 × (−1.052) = <b>−1.777</b>. Too high by 0.080, fifty times the 0.0016 that chemists need.</p>
<p>p = 30%: 0.7 × (−1.857) + 0.3 × (−1.052) = <b>−1.616</b>.</p>
<p>Back to zero: (3 × (−1.777) − (−1.616)) ÷ 2 = <b>−1.857</b> hartree, up to rounding.</p>`,
          name: '<p>In this simple model the line is exact. On a real device the errors are of several kinds, and three times the gates is not exactly three times p, so the curve bends a little. That is why <a href="#/quantum/q-mitigation">mitigation</a> helps with short circuits and fails with long ones. The way out in the long run is error correction.</p>'
        }
      ],
      keep: [
        'A density matrix describes superpositions and mixtures. The numbers beside the diagonal carry the interference.',
        'Noise and entanglement shorten the arrow of a qubit. Half of a Bell pair has none.',
        'A measured energy is an average of the possible energies, so it can’t lie below the lowest.',
        'Simple noise mixes in a flat state and moves the energy up along a straight line.'
      ],
      leads: `<p>This is the last page of this part. The arrow at 30° has been measured, turned, linked and teleported, has searched among four items, and has finally faded in the noise. The rules behind it all fit on a postcard: a state is a list of length 1, gates turn it, and a measurement compares it with the possible answers.</p>
<p>From here you can go back to a lesson that you found hard, build the same rules in C# in <a href="#/labs/lab-qsim">Lab 5, Qubit lab</a>, or continue with the course and the textbook in the <a href="#/quantum">section overview</a>.</p>`
    },
    quiz: [
      { q: 'How can you tell |+⟩ from a coin that is 0 or 1?', options: ['Apply H, then measure', 'Measure right away', 'Wait a little longer', 'You can’t'], answer: 0, explain: 'Measured directly, both give 50/50. After an H, |+⟩ always gives 0 and the coin still gives 50/50.' },
      { q: 'Where on the Bloch ball is one half of a Bell pair?', options: ['In the center', 'At the north pole', 'On the equator', 'Outside the ball'], answer: 0, explain: 'All three averages are 0. The qubit alone has no direction; only the pair has a definite state.' },
      { q: 'Why can’t the exact average energy of a state lie below the ground energy?', options: ['No average is below its smallest value', 'The optimizer stops there', 'The hardware prevents it', 'Negative energies are forbidden'], answer: 0, explain: 'The energy is an average of possible energies with chances as weights, and the ground energy is the smallest of them.' },
      { q: 'In the simple noise model, how does the energy depend on the noise?', options: ['Along a straight line', 'It stays the same', 'It jumps at a limit', 'It moves at random'], answer: 0, explain: 'The noisy state is a mixture of the good state and the flat one, so its energy is a mixture too.' }
    ]
  });
})();
