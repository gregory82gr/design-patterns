/* Practice steps: QuAM encoding. The format is described in js/practice.js. */
DPS.practice['q-quam-encoding'] = [
  {
    kind: 'sort', title: 'Who is in?',
    task: 'QuAM stores a whole list in one register. Our list is <b>0 and 3</b>, and we have two qubits. Which answers can you read?',
    groups: [['in', 'in the list'], ['out', 'never read']],
    items: [
      ['00', 'in', 'This is the number 0.'],
      ['01', 'out', 'This is the number 1, which is not in our list.'],
      ['10', 'out', 'This is the number 2, which is not in our list.'],
      ['11', 'in', '2 + 1 = 3.']]
  },
  {
    kind: 'circuit', title: 'Store the list', qubits: 2,
    task: 'Build that list: 00 and 11 with the same chance. You have built this circuit before, under another name.',
    palette: ['H', 'X', 'CNOT'], solution: [['H', 0], ['CNOT', 0, 1]],
    after: 'It is the Bell pair. A measurement returns one record of the list, at random.'
  }
];
