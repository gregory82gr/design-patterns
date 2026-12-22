/* Practice steps: Quantum kernel. The format is described in js/practice.js. */
DPS.practice['q-kernel'] = [
  {
    kind: 'circuit', title: 'Compare a value with itself', qubits: 1, start: [['Ry(60°)', 0]],
    task: 'To compare two values, load the first one, then <b>unload</b> the second one. Here both are the same: 60° was loaded, so turn it back.',
    palette: ['Ry(60°)', 'Ry(−60°)'], solution: [['Ry(−60°)', 0]],
    after: 'You are back at 0 with 100%: the two values are identical.'
  },
  {
    kind: 'sort', title: 'How alike are they?',
    task: 'You run the comparison 1,000 times and count how often the answer is <b>only zeros</b>. More zeros means more alike.',
    groups: [['same', 'very alike'], ['some', 'a little alike'], ['diff', 'very different']],
    items: [
      ['980 of 1,000', 'same', 'Almost every run came back to the start.'],
      ['450 of 1,000', 'some', 'About half of the runs came back.'],
      ['12 of 1,000', 'diff', 'Almost no run came back.']],
    after: 'This number is the kernel. A normal program learns from it.'
  }
];
