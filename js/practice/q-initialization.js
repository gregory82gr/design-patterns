/* Practice steps: Initialization. The format is described in js/practice.js. */
DPS.practice['q-initialization'] = [
  {
    kind: 'circuit', title: 'Load the number 6', qubits: 3,
    task: 'In binary, 6 is <b>110</b>. Prepare the state |110⟩: q0 is the first digit, q2 the last one.',
    palette: ['X', 'H'], solution: [['X', 0], ['X', 1]],
    after: 'One X for every digit that is 1. That is the whole recipe.'
  },
  {
    kind: 'circuit', title: 'Set a chance', qubits: 1,
    task: 'Give the answer 1 a chance of <b>25%</b>. Try the turns and look at the picture: only one of them fits.',
    palette: ['Ry(60°)', 'Ry(90°)', 'Ry(120°)'], solution: [['Ry(60°)', 0]],
    after: '90° gives 50% and 120° gives 75%. A bigger turn means more chance for 1.'
  }
];
