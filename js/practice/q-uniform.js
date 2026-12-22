/* Practice steps: Uniform superposition. The format is described in js/practice.js. */
DPS.practice['q-uniform'] = [
  {
    kind: 'circuit', title: 'Eight inputs at once', qubits: 3,
    task: 'Give all eight inputs, from 000 to 111, the same chance.',
    palette: ['H', 'X'], solution: [['H', 0], ['H', 1], ['H', 2]],
    after: 'Most quantum algorithms start with exactly this layer.'
  },
  {
    kind: 'gaps', qsharp: true, bank: ['X', '4'],
    task: 'A fair dice with eight sides, in Q#. Each side is one of the answers of three qubits.',
    code: `
operation Dice() : Result[] {
    let size = [[3]];          // qubits
    use qs = Qubit[size];
    ApplyToEach([[H]], qs);    // all sides equal
    return MResetEachZ(qs);
}`,
    hints: ['how many times do you double 1 to get 8?', 'which gate makes the even split?']
  }
];
