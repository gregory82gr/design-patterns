/* Practice steps: Gates. The format is described in js/practice.js. */
DPS.practice['q-gates'] = [
  {
    kind: 'circuit', title: 'Turn 0 into 1', qubits: 1,
    task: 'A new qubit is always |0⟩. Make it |1⟩. One gate is enough.',
    palette: ['H', 'X', 'Z'], solution: [['X', 0]],
    after: 'X is the quantum NOT.'
  },
  {
    kind: 'circuit', title: 'Make a minus', qubits: 1,
    task: 'Now both answers should have 50%, but with a <b>minus</b> in front of |1⟩. First make the even split, then flip the sign.',
    palette: ['H', 'X', 'Z'], solution: [['H', 0], ['Z', 0]],
    after: 'The chances are the same as without the minus. The next step shows why the minus still matters.'
  },
  {
    kind: 'circuit', title: 'A small surprise', qubits: 1,
    task: 'Reach |1⟩ again, but this time <b>without X</b>. Begin with the two gates of the step before, then add one more.',
    palette: ['H', 'Z'], solution: [['H', 0], ['Z', 0], ['H', 0]],
    after: 'H, Z, H does the same as X. The hidden minus decided the answer.'
  }
];
