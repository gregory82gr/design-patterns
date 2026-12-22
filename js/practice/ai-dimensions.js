/* Practice steps: Many dimensions. The format is described in js/practice.js. */
DPS.practice['ai-dimensions'] = [
  {
    kind: 'gaps', notation: true, bank: ['2', '3'],
    task: 'How far apart are two things with <b>four</b> numbers? Do the same at every place: take the difference, multiply it by itself, add everything up. At the end, take the square root.',
    code: `
a            1   5   2   0
b            2   5   3   1
difference   1   0   1   [[1]]
squared      1   0   1   [[1]]

sum:   3
places used:  [[4]]`,
    hints: ['from 0 to 1.', '1 times 1.', 'count the numbers in one row.'],
    after: 'With 1,000 numbers it is the same work, only longer.'
  },
  {
    kind: 'sort', title: 'True or not?',
    task: 'Real models use lists with hundreds or thousands of numbers. Which of these are true?',
    groups: [['yes', 'true'], ['no', 'not true']],
    items: [
      ['Each number in the list is one dimension.', 'yes', 'A dimension is just one more number.'],
      ['With more than three dimensions you need new math.', 'no', 'The same steps work at every place in the list.'],
      ['Nobody can draw 1,000 dimensions exactly.', 'yes', 'A flat picture is only a shadow. Some of the truth is lost.'],
      ['In a real model every number has a clear name, such as “sweet”.', 'no', 'The model finds the numbers by itself, and they have no names.']]
  }
];
