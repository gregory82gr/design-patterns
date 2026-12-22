/* Practice steps: Function table. The format is described in js/practice.js. */
DPS.practice['q-function-table'] = [
  {
    kind: 'gaps', notation: true, bank: ['2', '10'],
    task: 'A function table lists every input with its answer. Fill in the table of AND: the answer is 1 only when both inputs are 1.',
    code: `
input 00  ->  [[0]]
input 01  ->  [[0]]
input 10  ->  [[0]]
input 11  ->  [[1]]`,
    hints: ['neither input is 1.', 'only one of them is 1.', 'only one of them is 1.', 'here both are 1.'],
    after: 'A quantum circuit can hold all four rows at once, but a measurement reads one random row.'
  },
  {
    kind: 'circuit', title: 'The table of NOT', qubits: 2, start: [['H', 0]],
    task: 'q0 is the input, and it is already 0 and 1 at once. Make q1 the answer of NOT: input 0 gives 1, input 1 gives 0. So the goal has the rows 01 and 10. Use a CNOT from q0 to q1, then one X.',
    palette: ['CNOT', 'X', 'H'], solution: [['CNOT', 0, 1], ['X', 1]],
    after: 'Two rows, one run: that is the whole table of NOT.'
  }
];
