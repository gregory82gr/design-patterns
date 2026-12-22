/* Practice steps: Amplitude amplification. The format is described in js/practice.js. */
DPS.practice['q-amplification'] = [
  {
    kind: 'order', title: 'The steps of Grover',
    task: 'One item out of many is good. Tap the steps that find it, in order.',
    items: [
      ['H on every qubit: all items are equal', 'You start by giving every item the same chance.'],
      ['Oracle: put a minus on the good item', 'All items are equal. How do you mark the good one?'],
      ['Flip around the average: the good item grows', 'It is marked, but you can’t see a minus. Make it taller.'],
      ['Repeat the last two steps a few times', 'Once is usually not enough. But don’t overdo it.'],
      ['Measure', 'The good item is now very likely. Time to look.'],
      ['Check the answer with normal code', 'It was likely, not certain. What does a careful engineer do?']]
  },
  {
    kind: 'gaps', notation: true, bank: ['0.5', '2'],
    task: 'One round with four items. The average is 0.25, and “flip around the average” means: <b>2 × average − value</b>. So the first line is 0.5 − 0.5.',
    code: `
before:   0.5   0.5   -0.5   0.5
average:  0.25

normal item:  0.5 - 0.5     =  [[0]]
good item:    0.5 - (-0.5)  =  [[1]]

chance of the good item:  [[100%]]`,
    hints: ['a number minus itself.', 'taking away a minus means adding.', 'the amplitude is 1, and 1 squared is still 1.'],
    after: 'With four items, one round is enough to be certain.'
  }
];
