/* Practice steps: Phase shift. The format is described in js/practice.js. */
DPS.practice['q-phase-shift'] = [
  {
    kind: 'sort', title: 'Constant or balanced?',
    task: 'A hidden function gets one bit and returns one bit. It is <b>constant</b> when both answers are the same, and <b>balanced</b> when they are different.',
    groups: [['c', 'constant'], ['b', 'balanced']],
    items: [
      ['0 gives 0, and 1 gives 0', 'c', 'The same answer both times.'],
      ['0 gives 0, and 1 gives 1', 'b', 'Two different answers.'],
      ['0 gives 1, and 1 gives 0', 'b', 'Two different answers, just swapped.'],
      ['0 gives 1, and 1 gives 1', 'c', 'Always 1, so nothing changes.']],
    after: 'With normal code you must ask twice to know. A quantum circuit needs one question.'
  },
  {
    kind: 'circuit', title: 'Ask once', qubits: 2, start: [['X', 1], ['H', 0], ['H', 1]],
    task: 'Everything is prepared. The hidden function here is one CNOT from q0 to q1. Ask it once, then put H on q0 to read the result.',
    palette: ['CNOT', 'H', 'X'], solution: [['CNOT', 0, 1], ['H', 0]],
    after: 'In every row that is left, q0 is 1: the function is balanced. The minus moved from q1 to q0, and H made it visible.'
  }
];
