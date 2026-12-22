/* Practice steps: The Bloch sphere. The format is described in js/practice.js. */
DPS.practice['q-bloch'] = [
  {
    kind: 'sort', title: 'Where on the globe?',
    task: 'Think of the qubit as a place on a globe. Height gives the chances. Where is each of these?',
    groups: [['n', 'north pole'], ['e', 'equator'], ['s', 'south pole']],
    items: [
      ['|0⟩', 'n', 'The top of the globe is |0⟩.'],
      ['|1⟩', 's', 'The bottom of the globe is |1⟩.'],
      ['50% for each answer', 'e', 'Halfway between the poles means half and half.'],
      ['A new qubit, after one H', 'e', 'H takes |0⟩ from the pole to the equator.'],
      ['A new qubit, after one X', 's', 'X turns the globe upside down: from |0⟩ to |1⟩.']]
  },
  {
    kind: 'circuit', title: 'Walk around the equator', qubits: 1,
    task: 'Go to the equator, then take a quarter of a turn along it. The chances stay the same and only the phase changes. <b>S</b> is the quarter turn.',
    palette: ['H', 'S', 'X'], solution: [['H', 0], ['S', 0]],
    after: 'The small <code>i</code> next to the amplitude means “turned by a quarter”.'
  }
];
