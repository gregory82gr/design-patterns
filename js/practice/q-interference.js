/* Practice steps: Interference. The format is described in js/practice.js. */
DPS.practice['q-interference'] = [
  {
    kind: 'sort', title: 'Grow or disappear?',
    task: 'Two paths lead to the same answer. Their amplitudes are <b>added first</b>, and only then squared. What happens to the answer?',
    groups: [['grow', 'it grows'], ['gone', 'it disappears']],
    items: [
      ['+0.5 and +0.5', 'grow', 'Together they are 1, so the chance is 100%.'],
      ['+0.5 and −0.5', 'gone', 'Together they are 0. The paths cancel.'],
      ['−0.5 and −0.5', 'grow', 'Together they are −1, and −1 squared is 1. Two minuses pull the same way.'],
      ['−0.5 and +0.5', 'gone', 'Opposite signs cancel, whichever comes first.']]
  },
  {
    kind: 'circuit', title: 'Make an answer disappear', qubits: 1, start: [['H', 0]],
    task: 'After one H the answer is half and half. Add one gate so that 1 disappears and only |0⟩ is left.',
    palette: ['H', 'X', 'Z'], solution: [['H', 0]],
    after: 'The two paths to 1 had opposite signs, so they cancelled. The two paths to 0 added up.'
  }
];
