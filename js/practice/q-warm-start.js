/* Practice steps: Warm start. The format is described in js/practice.js. */
DPS.practice['q-warm-start'] = [
  {
    kind: 'circuit', title: 'Start near a good answer', qubits: 2,
    task: 'A quick classical method suggests the answer <b>10</b>. Don’t start exactly there, only close: q0 should be 1 with 75%, and q1 should be 1 with 25%. A bigger turn gives more chance for 1.',
    palette: ['Ry(60°)', 'Ry(120°)'], solution: [['Ry(120°)', 0], ['Ry(60°)', 1]],
    after: 'The answer 10 is the most likely, and the others are still possible.'
  },
  {
    kind: 'sort', title: 'Warm or cold?',
    task: 'A <b>warm</b> start uses something you already know. A <b>cold</b> start knows nothing.',
    groups: [['warm', 'warm start'], ['cold', 'cold start']],
    items: [
      ['All answers begin with the same chance.', 'cold', 'Nothing is preferred, so nothing is known.'],
      ['You begin with the solution of yesterday’s problem.', 'warm', 'Today’s problem is probably similar.'],
      ['You choose the first angles at random.', 'cold', 'Random means you have no idea yet.'],
      ['You begin with the angles that worked for a smaller problem.', 'warm', 'The knowledge comes from an earlier run.']]
  }
];
