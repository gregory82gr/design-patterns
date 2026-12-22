/* Practice steps: Inbox. The format is described in js/practice.js. */
DPS.practice['inbox'] = [
  {
    kind: 'sequence',
    task: 'Message 7 arrives. The <b>consumer</b> asks the <b>inbox</b> whether it has seen it. It has not, so the consumer <b>first</b> updates the <b>data</b>, <b>then</b> writes the number in the inbox, and at the end sends the ack to the <b>broker</b>. Six messages.',
    lifelines: [['b', 'Broker'], ['c', 'Consumer'], ['i', 'Inbox'], ['d', 'Data']],
    messages: [['b', 'c', 'message 7'], ['c', 'i', 'seen 7 before?'], ['i', 'c', 'no', 'reply'], ['c', 'd', 'update'], ['c', 'i', 'remember 7'], ['c', 'b', 'ack 7']]
  },
  {
    kind: 'gaps',
    task: 'A customer gets points for every order, but never twice for the same message. <code>Add</code> on a <code>HashSet</code> says <code>false</code> when the value is already there. Complete it.',
    code: `
public class LoyaltyPoints
{
    private readonly HashSet<Guid> _seen = [];
    public int Points { get; private set; }

    public void Handle(Guid messageId, int points)
    {
        if (!_seen.[[Add]]([[messageId]])) [[return]];      // an old friend
        Points [[+=]] points;
    }
}`,
    hints: ['it remembers and checks in one step. The task names it.', 'how do we recognize a message?', 'we have done this one already, so there is nothing to do.', 'the points are added to the ones we had.'],
    after: 'In a real service the set is a table, saved in the same transaction as the points.'
  },
  {
    kind: 'write',
    task: 'Nobody wants two welcome mails. Write the class <code>WelcomeMail</code>. Its method <code>Handle</code> takes the number of the message and an address, and sends one mail, even when the same message arrives again.',
    given: `
public interface IMail { void Send(string address); }`,
    start: `public class WelcomeMail(IMail mail)
{

}
`,
    checks: [
      ['it remembers the messages it has seen', /HashSet<Guid>|List<Guid>|Dictionary<Guid,/, 'write <code>private readonly HashSet&lt;Guid&gt; _seen = [];</code>.'],
      ['the method <code>Handle</code>', /void Handle\(Guid \w+,string \w+\)/, 'write <code>public void Handle(Guid messageId, string address)</code>.'],
      ['it checks before it sends', /if\([\s\S]*(\.(Try)?Add\(|\.Contains(Key)?\()[\s\S]*\.Send\(/, 'start with <code>if (!_seen.Add(messageId)) return;</code>.'],
      ['it sends the mail', /\w+\.Send\(\w+\)/, 'call <code>mail.Send(address);</code>.']],
    solution: `
public class WelcomeMail(IMail mail)
{
    private readonly HashSet<Guid> _seen = [];

    public void Handle(Guid messageId, string address)
    {
        if (!_seen.Add(messageId)) return;
        mail.Send(address);
    }
}`
  }
];
