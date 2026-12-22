/* Practice steps: Uncompute. The format is described in js/practice.js. */
DPS.practice['q-uncompute'] = [
  {
    kind: 'order', title: 'Clean up after yourself',
    task: 'A helper qubit is like a scrap of paper: use it, then erase it. Tap the steps in order.',
    items: [
      ['Take a helper qubit that is 0', 'Before you write anything, you need clean paper.'],
      ['Compute: write a result in the helper', 'The helper is ready, but nothing is in it yet.'],
      ['Use the helper: put a minus where it is 1', 'The result is there. Now do something with it.'],
      ['Uncompute: run the compute step backwards', 'The helper has done its job, but it still remembers.'],
      ['Give the helper back, it is 0 again', 'It is clean now. What is left?']]
  },
  {
    kind: 'circuit', title: 'Erase the helper', qubits: 2, start: [['H', 0], ['CNOT', 0, 1]],
    task: 'The CNOT wrote q0 into the helper q1. Erase it: q1 must be 0 again, while q0 stays half and half. One gate is enough.',
    palette: ['CNOT', 'X', 'H'], solution: [['CNOT', 0, 1]],
    after: 'The same CNOT once more undoes the first one.'
  },
  {
    kind: 'gaps', qsharp: true, bank: ['repeat', 'use'],
    task: 'Q# writes the cleaning part for you. Put the compute step in the first block and the use in the second.',
    code: `
operation MarkBoth(a : Qubit, b : Qubit) : Unit {
    use helper = Qubit();
    [[within]] {
        CCNOT(a, b, helper);   // compute
    } [[apply]] {
        Z(helper);             // use
    }                          // Q# uncomputes here
}`,
    hints: ['this block is run, and later run backwards.', 'this block runs in the middle, once.']
  }
];
