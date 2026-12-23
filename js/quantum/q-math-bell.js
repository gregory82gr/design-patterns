(function () {
  DPS.registerPattern({
    id: 'q-math-bell', section: 'quantum', kind: 'lesson', depth: true, category: 'Under the hood', minutes: 16,
    name: 'Entanglement and Bell’s test',
    tagline: 'How two qubits share one list, how strong the link is, and the game that rules out hidden answers.',
    lesson: {
      why: `<p>The entanglement lesson made a claim that is hard to believe: the two answers always agree, and yet nothing was decided in advance. You had to take it on trust. This page builds the Bell pair by hand and then shows you the experiment that supports the claim, as a game you can play.</p>`,
      concepts: [
        {
          title: 'One gate on one qubit of two',
          also: ['q-circuits'],
          from: ['q-registers', '<p>Two qubits have four amplitudes. But an H on q0 is a table for two. How does a small table act on a long list?</p>'],
          picture: '<p>A price list has two columns, “summer” and “winter”. A rule for the seasons changes every line of the list in the same way, whatever the product is. One small rule, applied line by line.</p>',
          guide: { see: 'The table of the last gate for two qubits, and the state after it.', play: ['Press <b>H on q0</b>, then <b>CNOT</b>: a Bell pair.', 'Start over and press <b>H on q1</b> first. The table is another one: H now works inside each pair.', 'After H on q0, count the zeros in the table.'], keep: 'Every gate on n qubits is one table with 2ⁿ rows and columns. For a gate on one qubit most of it is zeros.' },
          see: { widget: 'qmTensor' },
          formula: ['(a, b) ⊗ (c, d)', '= (ac, ad, bc, bd)', 'H on q0 = H ⊗ I'],
          parts: [['⊗', 'the tensor product: every number of the first with every number of the second'], ['H ⊗ I', 'H on the first qubit and nothing on the second']],
          numbers: `<ul><li>Start: (1, 0) ⊗ (1, 0) = (1, 0, 0, 0)</li><li>H on q0: (0.71, 0.71) ⊗ (1, 0) = (0.71, 0, 0.71, 0)</li><li>CNOT exchanges the last two numbers, |10⟩ and |11⟩: <b>(0.71, 0, 0, 0.71)</b></li></ul>
<p>For 10 qubits the full table has 1,024 × 1,024 numbers, more than a million. Almost all are zero, so a good simulator never writes it down.</p>`,
          name: '<p>That is the trick of <a href="#/labs/qsim-2">Sprint 2 in the Qubit lab</a>: “many qubits without a giant matrix”. It applies the small table to pairs of amplitudes and gets the same result.</p>'
        },
        {
          title: 'How strongly two qubits are linked',
          also: ['q-entangle'],
          from: ['q-entanglement', '<p>The optional box showed that a Bell pair can’t be split into two separate qubits. Is that a matter of yes or no, or are there pairs in between?</p>'],
          picture: '<p>Two dancers can move on their own, follow each other loosely, or move as one. “Are they dancing together?” has more than two answers.</p>',
          guide: { see: 'A pair that is |00⟩ or |11⟩, with an adjustable share.', play: ['Move the slider to one end: no link at all.', 'In the middle: a Bell pair, link 1.', 'Set the share to 25%: linked, but not fully.'], keep: 'Being entangled has degrees. A Bell pair is the maximum for two qubits.' },
          see: { widget: 'qmLinked' },
          formula: ['link = 2 |s·v − t·u|', 'state = (s, t, u, v)'],
          parts: [['s, t, u, v', 'the amplitudes of |00⟩, |01⟩, |10⟩ and |11⟩'], ['s·v − t·u', 'the outer two multiplied, minus the inner two multiplied; it is 0 for every pair of separate qubits']],
          numbers: `<p>Two separate qubits have the list (ac, ad, bc, bd). Then s·v = ac × bd and t·u = ad × bc: the same four numbers, so the difference is <b>0</b>.</p>
<p>A Bell pair: 2 × |0.71 × 0.71 − 0 × 0| = <b>1</b>.</p>
<p>(0.87, 0, 0, 0.5): 2 × 0.87 × 0.5 = <b>0.87</b>.</p>`,
          name: '<p>The measure is called <b>concurrence</b>. In real machines noise weakens the link, so “did we make a Bell pair?” is answered with a number, not with yes. We need full strength for the next idea.</p>'
        },
        {
          title: 'The game that hidden answers can’t win',
          from: ['q-entanglement', '<p>The lesson said that no hidden values explain the link, and that experiments proved it. How can an experiment say anything about something hidden?</p>'],
          picture: '<p>Two suspects are questioned in separate rooms. If they agreed on a story beforehand, there are questions they can’t both answer without a contradiction. You don’t need to know the story to notice that.</p>',
          guide: { see: 'Ann and Ben sit apart. Each gets a card, 0 or 1, and says 0 or 1. If both cards are 1 they must answer differently, otherwise the same.', play: ['With <b>a plan made in advance</b>, change the four answers. Try to get above 75%.', 'Switch to <b>a Bell pair per round</b> and play 1,000 rounds.', 'Go back and forth. The difference is far too large to be luck.'], keep: 'Answers fixed in advance win at most 75%. A Bell pair wins about 85%. So its answers were not fixed in advance.' },
          see: { widget: 'qmChsh' },
          formula: ['fixed answers: at most ¾', 'Bell pair: cos² 22.5° ≈ 0.85'],
          parts: [['fixed answers', 'each side has an answer ready for each card, even if it was chosen at random'], ['22.5°', 'the angle between Ann’s and Ben’s questions, chosen so that all four cases do equally well']],
          numbers: `<p>Call the planned answers a₀, a₁ for Ann and b₀, b₁ for Ben. To win always they would need</p>
<p>a₀ = b₀, &nbsp; a₀ = b₁, &nbsp; a₁ = b₀, &nbsp; but a₁ ≠ b₁.</p>
<p>The first three say that all four are equal. The last one says they aren’t. So every plan fails for at least one pair of cards: <b>3 of 4</b> is the limit.</p>
<p>With a Bell pair, Ann asks at 0° or 45° and Ben at 22.5° or −22.5°. Two answers agree with the chance cos² of the angle between the questions. For three pairs of cards it is 22.5°, and they agree in <b>85%</b>. For the cards 1 and 1 it is 67.5°, and they differ in <b>85%</b>.</p>`,
          name: '<p>This is <b>Bell’s theorem</b> (1964), in the form of the CHSH game. It turned a debate about philosophy into a measurement. Since 2015 it has been done with both sides far enough apart, and measured fast enough, that they could not have agreed during the round. The pioneers of these experiments, Aspect, Clauser and Zeilinger, received the Nobel Prize in 2022.</p>'
        },
        {
          title: 'Linked, but silent',
          from: ['q-entanglement', '<p>“No message can ride on it”, said the lesson. But if Ann’s question changes the arrow on Ben’s side, couldn’t Ben notice?</p>'],
          picture: '<p>Two people far apart open sealed letters. Each letter alone is random noise. Laid next to each other, they show a clear pattern. The pattern is real, but nobody sees it before the letters are in one place.</p>',
          guide: { see: 'A thousand pairs. The first row is all that Ben sees. The other two rows need Ann’s answers.', play: ['Let Ann ask <b>0 or 1?</b> and compare the rows.', 'Let her ask <b>+ or −?</b>. The lower rows change completely, the first one doesn’t.'], keep: 'The link shows only when both lists are compared. For that you need an ordinary message.' },
          see: { widget: 'qmNoSignal' },
          formula: ['Ann asks 0/1: ½·1 + ½·0 = ½', 'Ann asks +/−: ½·½ + ½·½ = ½'],
          parts: [['first ½', 'the chance of each answer of Ann'], ['then ·1, ·0, ·½', 'Ben’s chance of 0 after that answer'], ['= ½', 'what Ben sees when he doesn’t know her answers']],
          numbers: `<p>Ann asks “0 or 1?”. In half of the cases Ben’s qubit is |0⟩, in half |1⟩. He reads 0 in <b>50%</b>.</p>
<p>Ann asks “+ or −?”. Ben’s qubit is |+⟩ or |−⟩, and each gives 0 in half of the cases. He reads 0 in <b>50%</b>. The same coin.</p>`,
          name: `<p><b>Settled:</b> the mathematics, the experiments, and that entanglement sends no signal. “Ann’s click instantly changes something at Ben’s” is one way to tell the story, not a measured fact.</p>
<p><b>Still discussed:</b> what the result says about reality. Bell’s argument uses a few natural assumptions, for example that nothing acts at a distance and that a measurement has one single outcome. At least one of them must go. Physicists don’t agree on which.</p>`
        }
      ],
      keep: [
        'Two qubits share one list of four amplitudes. CNOT after H gives (0.71, 0, 0, 0.71).',
        'Entanglement has degrees, from 0 for separate qubits to 1 for a Bell pair.',
        'Answers fixed in advance win Bell’s game at most 75% of the time. Entangled qubits win 85%.',
        'Entanglement carries no message. What it means for reality is still discussed; what it does is not.'
      ],
      leads: '<p>So a Bell pair alone sends nothing. But a Bell pair and an ordinary phone call together can do something neither can do alone: <a href="#/quantum/q-math-teleport">teleportation</a>.</p>',
      next: 'q-math-teleport'
    },
    quiz: [
      { q: 'What does CNOT do with the list (0.71, 0, 0.71, 0)?', options: ['It makes (0.71, 0, 0, 0.71)', 'It makes (0.71, 0.71, 0, 0)', 'It leaves it as it is', 'It makes (0, 0.71, 0, 0.71)'], answer: 0, explain: 'It exchanges the amplitudes of |10⟩ and |11⟩, the last two. The result is a Bell pair.' },
      { q: 'Why can’t a plan made in advance win every round of Bell’s game?', options: ['Its rules contradict each other', 'Ann and Ben forget it', 'The cards are marked', 'It takes too long'], answer: 0, explain: 'Three conditions make all four answers equal, and the fourth asks two of them to differ.' },
      { q: 'What does Ben see if he looks only at his own half of many Bell pairs?', options: ['A fair coin', 'Always 0', 'What Ann has asked', 'What Ann has read'], answer: 0, explain: 'His results are 50/50 whatever Ann does. The link appears only when the lists are compared.' },
      { q: 'Which statement about entanglement is NOT settled?', options: ['What it says about reality', 'That it breaks Bell’s limit', 'That it sends no message', 'How to compute the chances'], answer: 0, explain: 'The predictions and the experiments are clear. The interpretation is still discussed.' }
    ]
  });
})();
