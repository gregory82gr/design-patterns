/* Practice steps: Dead Letter Queue. The format is described in js/practice.js. */
DPS.practice['dead-letter'] = [
  {
    kind: 'draw',
    task: 'A message keeps failing. The consumer <b>puts it aside</b>, in the dead letter queue. An operator <b>looks into</b> that queue. When the cause is fixed, the operator <b>sends the message back</b> to the main queue.',
    palette: [['aside', 'puts it aside', 'dep'], ['look', 'looks into', 'dep'], ['back', 'sends it back', 'dep']],
    missing: ['c', 'd', 'e'],
    picks: { c: ['aside', 'The consumer has given up on this message.'], d: ['look', 'A person wants to know what went wrong.'], e: ['back', 'The message gets another chance.'] },
    why: { c: 'The messages behind it can move on.' }
  },
  {
    kind: 'gaps',
    task: 'After the <b>third</b> failure the message goes to the dead letters. Before that, it goes back into the queue with one more attempt on its record. Complete it.',
    code: `
public record Message(string Text, int Failures);

public class Consumer(Queue<Message> main, List<Message> deadLetters)
{
    public void Failed(Message message)
    {
        var updated = message with { Failures = message.Failures [[+]] 1 };

        if (updated.Failures >= [[3]]) [[deadLetters]].Add(updated);
        else [[main]].Enqueue(updated);
    }
}`,
    hints: ['one more failure than before.', 'when do we give up?', 'where do messages go that keep failing?', 'it gets another try: which queue?'],
    after: 'No message is lost, and none can block the others forever.'
  },
  {
    kind: 'write',
    task: 'The cause is fixed. Write a class <code>Replay</code> with a method <code>Run</code> that puts every dead letter back into the main queue with <b>zero</b> failures, and then empties the list.',
    given: `
public record Message(string Text, int Failures);`,
    start: `public class Replay(Queue<Message> main, List<Message> deadLetters)
{

}
`,
    checks: [
      ['the method <code>Run</code>', /void Run\(\)/, 'write <code>public void Run()</code>.'],
      ['it goes through the dead letters', /foreach\(|while\(|for\(|\.ForEach\(/, 'write <code>foreach (var message in deadLetters)</code>.'],
      ['each one starts again with zero failures', /Failures[=:]0|new( Message)?\(\w+\.Text,0\)/, 'make a copy: <code>message with { Failures = 0 }</code>. Otherwise it would come straight back.'],
      ['it goes into the main queue', /\w+\.Enqueue\(/, 'call <code>main.Enqueue(...)</code> with the copy.'],
      ['the list is empty at the end', /\.(Clear|Remove\w*)\(/, 'after the loop, call <code>deadLetters.Clear();</code>.']],
    solution: `
public class Replay(Queue<Message> main, List<Message> deadLetters)
{
    public void Run()
    {
        foreach (var message in deadLetters)
            main.Enqueue(message with { Failures = 0 });
        deadLetters.Clear();
    }
}`
  }
];
