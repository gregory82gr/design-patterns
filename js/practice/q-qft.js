/* Practice steps: Quantum Fourier transform. The format is described in js/practice.js. */
DPS.practice['q-qft'] = [
  {
    kind: 'gaps', notation: true, bank: ['1/3', '1/16'],
    task: 'The QFT turns a number into a rhythm. With 8 positions, the number 1 makes the arrow turn 1/8 of a circle at each position. The number 2 turns twice as fast, and 4 turns four times as fast.',
    code: `
number 0  ->  no turn
number 1  ->  [[1/8]] of a turn each time
number 2  ->  [[1/4]] of a turn each time
number 4  ->  [[1/2]] of a turn each time`,
    hints: ['the task says it: one part out of eight.', '2 parts out of 8.', '4 parts out of 8.'],
    after: 'A bigger number means a faster rhythm.'
  },
  {
    kind: 'sort', title: 'Find the peaks',
    task: 'A pattern repeats every <b>4</b> steps, and there are 8 positions. After the QFT you only see multiples of 8 ÷ 4 = <b>2</b>. Where are the peaks?',
    groups: [['peak', 'peak'], ['none', 'nothing']],
    items: [
      ['Position 0', 'peak', '0 is a multiple of every number.'],
      ['Position 1', 'none', '1 is not a multiple of 2.'],
      ['Position 2', 'peak', 'The first multiple of 2.'],
      ['Position 3', 'none', '3 is not a multiple of 2.'],
      ['Position 6', 'peak', '6 is 3 times 2.']],
    after: 'The distance between the peaks tells you the hidden period.'
  }
];
