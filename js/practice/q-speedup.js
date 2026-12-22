/* Practice steps: What quantum computers are good for. The format is described in js/practice.js. */
DPS.practice['q-speedup'] = [
  {
    kind: 'sort', title: 'Is it worth it?',
    task: 'A quantum computer is a special tool, not a faster laptop. Where does it help?',
    groups: [['big', 'big promise'], ['some', 'smaller speedup'], ['none', 'no help']],
    items: [
      ['Simulate how a molecule behaves', 'big', 'Molecules are quantum themselves. This is the most promising use.'],
      ['Find the factors of a huge number', 'big', 'Shor’s algorithm is exponentially faster than the best known classical way.'],
      ['Try all the combinations of an unknown lock', 'some', 'Grover needs about √N tries instead of N/2. Good, but not magic.'],
      ['Add up a shopping list', 'none', 'Your phone does this at once.'],
      ['Sort your holiday photos', 'none', 'Lots of data and simple work is a job for a normal computer.']]
  },
  {
    kind: 'gaps', notation: true, bank: ['50', '500'],
    task: 'Grover needs roughly the <b>square root</b> of the number of items. To keep it simple, forget the exact factor and fill in the square roots.',
    code: `
100 items        ->  about [[10]] steps
10,000 items     ->  about [[100]] steps
1,000,000 items  ->  about [[1,000]] steps`,
    hints: ['which number times itself is 100?', 'which number times itself is 10,000?', 'which number times itself is a million?']
  }
];
