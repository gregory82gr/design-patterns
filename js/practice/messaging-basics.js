/* Practice steps: Messaging basics. The format is described in js/practice.js. */
DPS.practice['messaging-basics'] = [
  {
    kind: 'sequence',
    task: 'The <b>shop</b> leaves a message in the <b>queue</b> and goes on with its work. The queue delivers it to a <b>worker</b>. When the worker has finished, it sends an acknowledgement, the ack, to the queue. Three messages.',
    lifelines: [['s', 'Shop'], ['q', 'Queue'], ['w', 'Worker']],
    messages: [['s', 'q', 'SendReceipt(42)'], ['q', 'w', 'deliver message 42'], ['w', 'q', 'ack 42']]
  },
  {
    kind: 'gaps',
    task: 'A queue and a topic, as small as they can be. In a queue, one worker takes the message out. In a topic, everybody gets a copy. Complete them.',
    code: `
public class WorkQueue
{
    private readonly Queue<string> _waiting = new();
    public void Send(string message) => _waiting.[[Enqueue]](message);
    public string Receive() => _waiting.[[Dequeue]]();        // now it is gone
}

public class Topic
{
    private readonly List<Action<string>> _subscribers = [];
    public void Subscribe(Action<string> subscriber) => _subscribers.Add(subscriber);

    public void Publish(string message)
    {
        foreach (var subscriber in [[_subscribers]]) subscriber([[message]]);
    }
}`,
    hints: ['C# calls it \u201Center the queue\u201D: <code>En...</code>', 'the opposite word starts with <code>De</code>.', 'who gets a copy?', 'what does each of them get?'],
    after: 'A command, \u201Cplease do this\u201D, fits the queue. An event, \u201Cthis happened\u201D, fits the topic.'
  },
  {
    kind: 'write',
    task: 'A message can arrive twice, and that must do no harm. Write the class <code>PaidOrders</code> with a method <code>Handle</code> that remembers which orders are paid. After the same message twice, <code>Count</code> is still 1. A <code>HashSet</code> keeps every value only once.',
    given: `
public record OrderPaid(int OrderId);`,
    start: `public class PaidOrders
{

}
`,
    checks: [
      ['a set of order numbers', /HashSet<int>|Dictionary<int,|\.Contains\(/, 'write <code>private readonly HashSet&lt;int&gt; _paid = [];</code>.'],
      ['the method <code>Handle</code> takes the message', /void Handle\(OrderPaid \w+\)/, 'write <code>public void Handle(OrderPaid message)</code>.'],
      ['it remembers the order', /\.(Try)?Add\(\w+\.OrderId|\[\w+\.OrderId\]=/, 'call <code>_paid.Add(message.OrderId)</code>.'],
      ['<code>Count</code> tells how many are paid', /int Count(=>|\{)/, 'write <code>public int Count =&gt; _paid.Count;</code>.']],
    solution: `
public class PaidOrders
{
    private readonly HashSet<int> _paid = [];

    public void Handle(OrderPaid message) => _paid.Add(message.OrderId);
    public int Count => _paid.Count;
}`,
    after: 'An action that can be repeated without harm is called idempotent. You have just written one.'
  }
];
