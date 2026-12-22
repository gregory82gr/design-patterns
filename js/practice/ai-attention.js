/* Practice steps: Attention. The format is described in js/practice.js. */
DPS.practice['ai-attention'] = [
  {
    kind: 'sort', title: 'Which words help?',
    task: '“The cup fell off the table and <b>it</b> broke.” What does <b>it</b> mean? Attention gives more weight to the words that help you find out.',
    groups: [['much', 'helps a lot'], ['little', 'helps little']],
    items: [
      ['cup', 'much', 'It is the thing that broke.'],
      ['broke', 'much', 'Cups break easily. This word points to the cup.'],
      ['the', 'little', 'It appears everywhere and says almost nothing.'],
      ['fell', 'much', 'The thing that fell is the thing that broke.'],
      ['and', 'little', 'It only joins the two parts.']]
  },
  {
    kind: 'gaps', notation: true, bank: ['10', '5'],
    task: 'Each word passes on some of its meaning, as much as its weight says. Here “cup” has the weight 0.8 and “table” has 0.2. Multiply, then add.',
    code: `
cup    0.8 x 10  =  [[8]]
table  0.2 x 0   =  [[0]]
                    -
"it" now holds      [[8]]`,
    hints: ['8 tenths of 10.', 'anything times zero.', 'add the two lines.'],
    after: 'The word “it” now carries mostly the meaning of “cup”.'
  }
];
