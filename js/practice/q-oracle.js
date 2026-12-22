/* Practice steps: Oracle. The format is described in js/practice.js. */
DPS.practice['q-oracle'] = [
  {
    kind: 'sort', title: 'Two kinds of oracle',
    task: 'An oracle recognizes a good answer. It can say so in two ways: by flipping an extra qubit, or by putting a minus sign on the good answer.',
    groups: [['bit', 'bit-flip'], ['phase', 'minus sign']],
    items: [
      ['It needs one more qubit for its answer.', 'bit', 'The extra qubit becomes 1 when the input is good.'],
      ['After it, all the chances look the same as before.', 'phase', 'A minus disappears when you square, so you can’t see it yet.'],
      ['It uses X-like gates, such as CNOT.', 'bit', 'CNOT flips a qubit when the condition holds.'],
      ['+0.5 becomes −0.5 for the good input.', 'phase', 'Same size, opposite sign.']]
  },
  {
    kind: 'circuit', title: 'Mark the answer 11', qubits: 2, start: [['H', 0], ['H', 1]],
    task: 'All four inputs are equal. Put a minus sign on 11 and on nothing else. <b>CZ</b> changes the sign only where both qubits are 1.',
    palette: ['CZ', 'CNOT', 'X'], solution: [['CZ', 0, 1]],
    after: 'The good answer is marked. Finding it is the job of the next patterns.'
  }
];
