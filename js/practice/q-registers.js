/* Practice steps: Many qubits. The format is described in js/practice.js. */
DPS.practice['q-registers'] = [
  {
    kind: 'gaps', notation: true, bank: ['5', '6', '9', '10'],
    task: 'Every new qubit <b>doubles</b> the number of possible answers. Continue the list.',
    code: `
1 qubit   ->  2 answers    0, 1
2 qubits  ->  [[4]] answers    00, 01, 10, 11
3 qubits  ->  [[8]] answers
4 qubits  ->  [[16]] answers`,
    hints: ['count the answers at the end of the line.', 'twice as many as with 2 qubits.', 'twice as many as with 3 qubits.'],
    after: 'With 30 qubits it is already more than a billion.'
  },
  {
    kind: 'circuit', title: 'All four at once', qubits: 2,
    task: 'Give all four answers 00, 01, 10 and 11 the same chance. (The left digit is q0, the right digit is q1.)',
    palette: ['H', 'X'], solution: [['H', 0], ['H', 1]],
    after: 'Two gates, four answers. A measurement still returns only one of them.'
  }
];
