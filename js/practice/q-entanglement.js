/* Practice steps: Entanglement. The format is described in js/practice.js. */
DPS.practice['q-entanglement'] = [
  {
    kind: 'circuit', title: 'Link two qubits', qubits: 2,
    task: 'Make two qubits that always give the <b>same</b> answer: 00 or 11. First H on q0. Then a CNOT that reads q0 and changes q1.',
    palette: ['H', 'X', 'CNOT'], solution: [['H', 0], ['CNOT', 0, 1]],
    after: 'This is a Bell pair, the most famous circuit there is.'
  },
  {
    kind: 'sort', title: 'What can happen?',
    task: 'You measure the pair you just built. Which of these can happen?',
    groups: [['can', 'can happen'], ['never', 'never']],
    items: [
      ['Both read 0.', 'can', 'It happens in about half of the runs.'],
      ['Both read 1.', 'can', 'That is the other half.'],
      ['The first reads 0, the second reads 1.', 'never', 'The answers are linked, so they are always equal.'],
      ['You choose the first answer, to send a message to the other side.', 'never', 'Each answer is random. You can’t choose it, so no message travels.']]
  }
];
