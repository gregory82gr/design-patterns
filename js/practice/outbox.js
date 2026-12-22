/* Practice steps: Transactional Outbox. The format is described in js/practice.js. */
DPS.practice['outbox'] = [
  {
    kind: 'draw',
    task: 'The service saves <b>the order</b> in the business table and <b>the message</b> in the outbox table, in one transaction. Later, the message relay <b>looks for messages that wait</b> in the outbox and <b>publishes</b> them to the broker.',
    palette: [['order', 'saves the order', 'dep'], ['note', 'saves the message', 'dep'], ['look', 'looks for waiting messages', 'dep'], ['pub', 'publishes', 'dep']],
    missing: ['a', 'b', 'c', 'd'],
    picks: { a: ['order', 'What belongs in the business table?'], b: ['note', 'What belongs in the outbox?'], c: ['look', 'The relay comes later and has to find something to send.'], d: ['pub', 'Now the message leaves the house.'] },
    why: { d: 'The service itself never talks to the broker.' }
  },
  {
    kind: 'gaps',
    task: 'The service places an order. It must never happen that the order is saved and the message is lost. Complete it.',
    code: `
public class Database
{
    public List<string> Orders { get; } = [];
    public List<string> Outbox { get; } = [];
    public void Save() { }                        // one transaction for everything
}

public class Shop(Database db)
{
    public void PlaceOrder(string product)
    {
        db.[[Orders]].Add(product);
        db.[[Outbox]].Add($"OrderPlaced: {product}");
        db.[[Save]]();                            // both, or neither
    }
}`,
    hints: ['where does the order go?', 'where does the message wait?', 'one call stores both.'],
    after: 'If the computer stops one line earlier, nothing is saved, and nobody was told anything wrong.'
  },
  {
    kind: 'write',
    task: 'Write the <code>Relay</code>. Its method <code>Run</code> publishes every message that waits in the outbox, and removes the messages <b>after</b> that.',
    given: `
public class Database { public List<string> Outbox { get; } = []; }
public interface IBroker { void Publish(string message); }`,
    start: `public class Relay(Database db, IBroker broker)
{

}
`,
    checks: [
      ['the method <code>Run</code>', /void Run\(\)/, 'write <code>public void Run()</code>.'],
      ['it goes through the messages', /foreach\(|while\(|for\(|\.ForEach\(/, 'write <code>foreach (var message in db.Outbox.ToList())</code>. The copy lets you remove while you loop.'],
      ['it publishes', /\w+\.Publish\(/, 'call <code>broker.Publish(message);</code>.'],
      ['it removes the message afterwards', /\.Publish\([\s\S]*\.(Remove\w*|Clear)\(/, 'after publishing, call <code>db.Outbox.Remove(message);</code>. In the other order, a crash in between would lose it.']],
    solution: `
public class Relay(Database db, IBroker broker)
{
    public void Run()
    {
        foreach (var message in db.Outbox.ToList())
        {
            broker.Publish(message);
            db.Outbox.Remove(message);
        }
    }
}`,
    after: 'If it crashes between the two lines, the message is sent again later. The next pattern, Inbox, makes that harmless.'
  }
];
