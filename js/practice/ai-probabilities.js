/* Practice steps: Probabilities. The format is described in js/practice.js. */
DPS.practice['ai-probabilities'] = [
  {
    kind: 'gaps', notation: true, bank: ['25%', '90%'],
    task: 'Ten friends vote for dinner. Turn the votes into shares.',
    code: `
pizza   5 votes  ->  [[50%]]
soup    3 votes  ->  [[30%]]
salad   2 votes  ->  [[20%]]
                     ----
together             [[100%]]`,
    hints: ['5 out of 10 is half.', '3 out of 10.', '2 out of 10.', 'add them up.']
  },
  {
    kind: 'sort', title: 'Is it a real distribution?',
    task: 'A probability distribution is a list of shares that add up to exactly 100%. Nothing is below zero. Which lists are fine?',
    groups: [['ok', 'fine'], ['no', 'not fine']],
    items: [
      ['60%, 30%, 10%', 'ok', 'Together they are 100%.'],
      ['60%, 60%', 'no', 'Together they are 120%, which is too much.'],
      ['100%, 0%, 0%', 'ok', 'One answer is certain. That is allowed.'],
      ['50%, 20%', 'no', 'Only 70%. What happens in the other 30%?']],
    after: 'Softmax turns any list of scores into a list that is always fine.'
  }
];
