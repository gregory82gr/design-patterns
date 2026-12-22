/* Practice steps: Temperature and sampling. The format is described in js/practice.js. */
DPS.practice['ai-sampling'] = [
  {
    kind: 'sort', title: 'Low or high?',
    task: 'A <b>low</b> temperature gives safe and similar answers. A <b>high</b> one gives surprising answers. What would you choose?',
    groups: [['low', 'low'], ['high', 'high']],
    items: [
      ['Read the total from an invoice', 'low', 'There is one right answer. You want no surprises.'],
      ['Ten ideas for the name of a café', 'high', 'Here surprises are the whole point.'],
      ['Write C# code', 'low', 'Code must be correct, not original.'],
      ['The first line of a funny poem', 'high', 'The most likely line is usually the most boring one.']]
  },
  {
    kind: 'gaps', notation: true, bank: ['95%', '3'],
    task: 'Top-p cuts off the unlikely words. With top-p 80%, take words from the top until you have <b>at least 80%</b>, and drop the rest.',
    code: `
sunny    60%    together  60%
cloudy   25%    together  [[85%]]
windy    10%
purple    5%

words that stay:  [[2]]`,
    hints: ['60 and 25.', 'after which word do you have 80% or more?'],
    after: '“Purple” can never be picked now.'
  }
];
