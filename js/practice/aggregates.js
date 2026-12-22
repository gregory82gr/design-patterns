/* Practice steps: Aggregates. The format is described in js/practice.js. */
DPS.practice['aggregates'] = [
  {
    kind: 'gaps',
    task: 'An order takes at most 6 cups. The list is hidden, and the only way in is a method that checks the rule. Complete it.',
    code: `
public class Order
{
    [[private]] readonly List<string> _cups = [];

    public IReadOnlyList<string> Cups => _cups;      // everybody may look

    public void AddCup(string drink)                 // the only door
    {
        if (_cups.Count == [[6]]) [[throw]] new InvalidOperationException("At most 6 cups");
        _cups.[[Add]](drink);
    }
}`,
    hints: ['nobody outside may touch the list.', 'what is the limit?', 'which keyword refuses, by raising an exception?', 'the rule is fine, so the cup goes into the list.'],
    after: 'Whoever uses this class can\u2019t break the rule, not even by mistake.'
  },
  {
    kind: 'write',
    task: 'Write a <code>Wallet</code> that can never go below zero. It has a <code>Balance</code> that outside code can only read, and two doors: <code>PutIn</code> and <code>TakeOut</code>.',
    start: `public class Wallet
{

}
`,
    checks: [
      ['everybody can read the balance, only the wallet can change it', /public decimal Balance(\{get;private set;\}|=>)/, 'write <code>public decimal Balance { get; private set; }</code>.'],
      ['<code>PutIn</code> adds an amount', /void PutIn\(decimal \w+\)[\s\S]*?(\+=|\w\+\w)/, 'write <code>public void PutIn(decimal amount)</code> and add the amount to the balance.'],
      ['<code>TakeOut</code> takes an amount', /void TakeOut\(decimal \w+\)[\s\S]*?(-=|\w-\w)/, 'write <code>public void TakeOut(decimal amount)</code> and subtract the amount.'],
      ['it refuses when there isn\u2019t enough', /void TakeOut\(decimal \w+\)[\s\S]*?throw /, 'before you subtract, check: if the amount is larger than the balance, <code>throw new InvalidOperationException("Not enough money")</code>.']],
    solution: `
public class Wallet
{
    public decimal Balance { get; private set; }

    public void PutIn(decimal amount) => Balance += amount;

    public void TakeOut(decimal amount)
    {
        if (amount > Balance) throw new InvalidOperationException("Not enough money");
        Balance -= amount;
    }
}`,
    after: 'One question for later: what should happen if somebody puts in a negative amount?'
  }
];
