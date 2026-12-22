/* Practice steps: Cost and latency. The format is described in js/practice.js. */
DPS.practice['ai-cost'] = [
  {
    kind: 'gaps', notation: true, bank: ['$3', '$40'],
    task: 'One answer costs a fraction of a cent, but it adds up. Fill in the bill of one day. (The prices are only an example.)',
    code: `
one answer
  tokens in       $0.001
  tokens out      $0.003
  together        [[$0.004]]

1,000 answers     [[$4]]`,
    hints: ['add the two lines.', 'a thousand times $0.004.']
  },
  {
    kind: 'sort', title: 'What does it save?',
    task: 'Some changes save <b>money</b>. Others only make the waiting <b>feel shorter</b>.',
    groups: [['money', 'saves money'], ['feel', 'only feels faster']],
    items: [
      ['Send a shorter prompt', 'money', 'Fewer tokens in, so a smaller bill.'],
      ['Show the words while they are written', 'feel', 'The same tokens, the same price. But the user sees something at once.'],
      ['Reuse a saved answer', 'money', 'No call, no cost.'],
      ['Send easy questions to a small model', 'money', 'A small model costs less per token.']]
  },
  {
    kind: 'write', title: 'Write one line',
    task: 'Prices are given per million tokens. Complete the method: multiply the tokens by the price, and divide by a million.',
    start: `public class Price
{
    public decimal Of(int tokens, decimal perMillion)
    {
        // your line
    }
}
`,
    checks: [
      ['it returns something', /\breturn\b|=>/, 'start with <code>return</code>.'],
      ['it uses the tokens and the price', /^(?=[\s\S]*tokens[\s\S]*tokens)(?=[\s\S]*perMillion[\s\S]*perMillion)/, 'write <code>tokens * perMillion</code>.'],
      ['it divides by a million', /\/\(?(1_?000_?000|1e6)/i, 'end with <code>/ 1_000_000</code>. The small lines only make the number easier to read.'],
      ['no part of a cent is lost', /^(?![\s\S]*tokens\/\(?1_?000_?000(?![\dm._]))/i, 'two whole numbers divide to a whole number, so 500 / 1_000_000 is 0. Multiply by the price first.']],
    solution: `
public class Price
{
    public decimal Of(int tokens, decimal perMillion)
    {
        return tokens * perMillion / 1_000_000;
    }
}`
  }
];
