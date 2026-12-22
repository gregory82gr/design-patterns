/* Practice steps: Vectors. The format is described in js/practice.js. */
DPS.practice['ai-vectors'] = [
  {
    kind: 'gaps', notation: true, bank: ['1', '5', '6'],
    task: 'You walk 2 steps right and 1 step up. Then you walk 1 step right and 3 steps up. Where are you? Add the numbers in pairs: first with first, second with second.',
    code: `
first walk    (2, 1)
second walk   (1, 3)
              ------
together      ([[3]], [[4]])`,
    hints: ['steps to the right: 2 and 1.', 'steps up: 1 and 3.']
  },
  {
    kind: 'gaps', notation: true, bank: ['(7, 5)', '(5, 4)'],
    task: 'You are at (2, 1) and your friend is at (5, 4). Which walk takes you there? Take <b>where you go</b> minus <b>where you are</b>.',
    code: `
friend        (5, 4)
you           (2, 1)
              ------
the walk      [[(3, 3)]]`,
    hints: ['5 − 2 and 4 − 1.'],
    after: 'Subtracting two points gives the arrow from one to the other.'
  }
];
