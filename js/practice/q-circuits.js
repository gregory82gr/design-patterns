/* Practice steps: Circuits. The format is described in js/practice.js. */
DPS.practice['q-circuits'] = [
  {
    kind: 'circuit', title: 'Finish the drawing', qubits: 3, start: [['H', 0]],
    task: 'H on q0 is already there. Now link the other two, so that all three qubits give the same answer: 000 or 111. You need two CNOTs.',
    palette: ['CNOT', 'X'], solution: [['CNOT', 0, 1], ['CNOT', 1, 2]],
    after: 'Read it from left to right, like music: each column is one moment in time.'
  },
  {
    kind: 'gaps', qsharp: true, bank: ['Z', 'M'],
    task: 'Every gate of a drawing is one line of Q#, in the same order. The drawing says: X on q0, then a CNOT from q0 to q1, then H on q1.',
    code: `
operation Drawing(q0 : Qubit, q1 : Qubit) : Unit {
    [[X]](q0);
    [[CNOT]](q0, q1);
    [[H]](q1);
}`,
    hints: ['the first gate of the drawing.', 'the gate with a control and a target.', 'the last gate of the drawing.']
  }
];
