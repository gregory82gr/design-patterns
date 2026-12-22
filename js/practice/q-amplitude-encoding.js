/* Practice steps: Amplitude encoding. The format is described in js/practice.js. */
DPS.practice['q-amplitude-encoding'] = [
  {
    kind: 'gaps', notation: true, bank: ['7', '0.3', '0.4'],
    task: 'Store the values <b>3 and 4</b> in one qubit. An arrow must have length 1, so divide each value by the length.',
    code: `
length:  square root of 9 + 16  =  [[5]]

3 divided by 5  =  [[0.6]]
4 divided by 5  =  [[0.8]]

check:  0.36 + 0.64  =  [[1]]`,
    hints: ['9 + 16 is 25. Which number times itself is 25?', '6 divided by 10 is the same.', '8 divided by 10 is the same.', 'all the chances together.']
  },
  {
    kind: 'sort', title: 'How many qubits?',
    task: 'n qubits have 2ⁿ amplitudes, and each amplitude can hold one value. How many qubits do you need?',
    groups: [['1', '1 qubit'], ['2', '2 qubits'], ['3', '3 qubits'], ['10', '10 qubits']],
    items: [
      ['2 values', '1', 'One qubit has two amplitudes.'],
      ['4 values', '2', '2 × 2 = 4.'],
      ['8 values', '3', '2 × 2 × 2 = 8.'],
      ['1,000 values', '10', 'Ten doublings give 1,024, which is enough.']],
    after: 'Very few qubits. The price is a long circuit to put the values in.'
  }
];
