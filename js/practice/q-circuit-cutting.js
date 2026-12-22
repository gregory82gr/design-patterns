/* Practice steps: Circuit cutting. The format is described in js/practice.js. */
DPS.practice['q-circuit-cutting'] = [
  {
    kind: 'order', title: 'Cut and glue',
    task: 'Your circuit needs 20 qubits, and your machine has 12. Tap the steps in order.',
    items: [
      ['Find a place where few wires cross', 'Before you cut, choose where.'],
      ['Cut the circuit in two pieces', 'You know the place.'],
      ['Run each piece on the small machine', 'Now the pieces fit.'],
      ['Combine the results with normal code', 'You have results of pieces, not of the whole circuit.']],
    after: 'Nothing is free: the pieces must run many more times than the whole circuit would.'
  },
  {
    kind: 'sort', title: 'A good place to cut?',
    task: 'Every cut makes the number of runs much bigger, so cut as little as possible.',
    groups: [['good', 'good place'], ['bad', 'bad place']],
    items: [
      ['Two groups of qubits, joined by one wire', 'good', 'One cut is enough.'],
      ['Every qubit is linked with every other', 'bad', 'You would need many cuts, and the runs would explode.'],
      ['The middle of a busy block of gates', 'bad', 'Many wires cross there.'],
      ['Between two parts that meet only once', 'good', 'Cut exactly where they meet.']]
  }
];
