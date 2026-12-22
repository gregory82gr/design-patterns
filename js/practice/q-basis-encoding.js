/* Practice steps: Basis encoding. The format is described in js/practice.js. */
DPS.practice['q-basis-encoding'] = [
  {
    kind: 'gaps', notation: true, bank: ['2', '4'],
    task: 'Write the number <b>10</b> in binary. The digits are worth 8, 4, 2 and 1. Which of them add up to 10?',
    code: `
8  ->  [[1]]
4  ->  [[0]]
2  ->  [[1]]
1  ->  [[0]]`,
    hints: ['8 fits in 10, so take it.', '2 is left, and 4 is too big for it.', '2 is left, and this fits exactly.', 'nothing is left.'],
    after: 'So 10 is 1010.'
  },
  {
    kind: 'circuit', title: 'Load it', qubits: 4,
    task: 'Now put 1010 in four qubits: an X wherever the digit is 1. q0 is the first digit.',
    palette: ['X', 'H'], solution: [['X', 0], ['X', 2]],
    after: 'One qubit for each binary digit: simple gates, but many qubits.'
  }
];
