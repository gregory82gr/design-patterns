/* Practice steps: Loading data. The format is described in js/practice.js. */
DPS.practice['q-loading'] = [
  {
    kind: 'gaps', notation: true, bank: ['1,025', '2,500', 'yes'],
    task: 'A list has 1,000 records. Grover needs only about 25 rounds. But without a quantum memory, <b>every round loads the whole list again</b>.',
    code: `
normal computer, reads the list once:
    1,000 steps

quantum computer:
    25 rounds x 1,000 steps  =  [[25,000]] steps

is the quantum computer faster?  [[no]]`,
    hints: ['25 times a thousand.', 'compare it with 1,000 steps.'],
    after: 'Loading the data ate the speedup.'
  },
  {
    kind: 'sort', title: 'Good problem or not?',
    task: 'The best problems for a quantum computer have <b>little input, hard work and a short answer</b>. Which of these fit?',
    groups: [['good', 'fits'], ['bad', 'doesn’t fit']],
    items: [
      ['The energy of a small molecule', 'good', 'A short description, a hard calculation, one number as the answer.'],
      ['Search a billion emails', 'bad', 'Reading the emails in is already most of the work.'],
      ['Find the factors of one large number', 'good', 'One number in, two numbers out.'],
      ['Make a million photos brighter', 'bad', 'Huge input and huge output, with simple work in between.']]
  }
];
