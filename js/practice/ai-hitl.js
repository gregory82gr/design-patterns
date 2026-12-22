/* Practice steps: Human in the loop. The format is described in js/practice.js. */
DPS.practice['ai-hitl'] = [
  {
    kind: 'sort', title: 'Alone, or ask first?',
    task: 'Safe things the agent does alone. Before anything with money, or anything that <b>can’t be undone</b>, it asks a person.',
    groups: [['alone', 'does it alone'], ['ask', 'asks a person']],
    items: [
      ['Look up the status of an order', 'alone', 'It only reads.'],
      ['Give 300 € back', 'ask', 'Real money leaves the company.'],
      ['Write a draft that nobody has received yet', 'alone', 'You can still change or delete it.'],
      ['Delete a customer’s account', 'ask', 'It can’t be undone.'],
      ['Send an email to all customers', 'ask', 'You can’t take back an email.']]
  },
  {
    kind: 'write', title: 'Write one line',
    task: 'A person must approve every refund <b>above 50 €</b>. Complete the method: it returns <code>true</code> when a person is needed.',
    start: `public class RefundRules
{
    public bool NeedsPerson(decimal amount)
    {
        // your line
    }
}
`,
    checks: [
      ['it returns something', /\breturn\b|=>/, 'start with <code>return</code>.'],
      ['it compares the amount with 50', /amount>50|50<amount|amount<=50|50>=amount/, 'write <code>amount &gt; 50</code>. Exactly 50 doesn’t need a person.']],
    solution: `
public class RefundRules
{
    public bool NeedsPerson(decimal amount)
    {
        return amount > 50;
    }
}`,
    after: 'The rule is in your code, so no clever message can talk the model out of it.'
  }
];
