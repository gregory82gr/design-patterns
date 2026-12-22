/* Practice steps: Creating entanglement. The format is described in js/practice.js. */
DPS.practice['q-entangle'] = [
  {
    kind: 'circuit', title: 'Always different', qubits: 2,
    task: 'Last time the two qubits were always equal. Now make them always <b>different</b>: 01 or 10. Start with X on q1, then use the same recipe as before: H on q0, and a CNOT from q0 to q1.',
    palette: ['H', 'X', 'CNOT'], solution: [['X', 1], ['H', 0], ['CNOT', 0, 1]],
    after: 'The same recipe with another start gives another Bell state.'
  },
  {
    kind: 'gaps', qsharp: true, bank: ['X', 'q'],
    task: 'The recipe for any number of qubits: H on the first one, then a CNOT from the first to each of the others.',
    code: `
operation LinkAll(first : Qubit, others : Qubit[]) : Unit {
    [[H]](first);
    for q in others {
        [[CNOT]]([[first]], q);
    }
}`,
    hints: ['the gate that makes half and half.', 'the gate with a control and a target.', 'which qubit is read and not changed?']
  }
];
