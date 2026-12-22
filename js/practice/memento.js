/* Practice steps: Memento. The format is described in js/practice.js. */
DPS.practice['memento'] = [
  {
    kind: 'draw',
    task: 'The originator <b>creates</b> a memento of itself. The caretaker <b>keeps</b> the mementos, without looking inside.',
    missing: ['e1', 'e2']
  },
  {
    kind: 'gaps',
    task: 'A drawing can save its state and return to it. The snapshot can\u2019t be changed after it is made. Complete it.',
    code: `
public record Snapshot(string Color, int Size);

public class Drawing
{
    public string Color { get; set; } = "black";
    public int Size { get; set; } = 10;

    public [[Snapshot]] Save() => new(Color, Size);

    public void Restore(Snapshot saved)
    {
        Color = [[saved]].Color;
        Size = saved.[[Size]];
    }
}`,
    hints: ['what does <code>Save</code> give back?', 'where do the old values come from?', 'the second value of the snapshot.'],
    after: 'Whoever stores the snapshot doesn\u2019t need to know what is in it.'
  },
  {
    kind: 'write',
    task: 'Now the caretaker. Write a class <code>History</code> that can <code>Push</code> a snapshot and <code>Pop</code> the last one. A <code>Stack</code> does most of the work.',
    given: `
public record Snapshot(string Color, int Size);`,
    start: `public class History
{

}
`,
    checks: [
      ['a stack of snapshots', /Stack<Snapshot> ?\w+=/, 'write <code>private readonly Stack&lt;Snapshot&gt; _saved = new();</code>.'],
      ['<code>Push</code> stores a snapshot', /void Push\(Snapshot \w+\)[\s\S]*\w+\.Push\(\w+\)/, 'write <code>public void Push(Snapshot s) =&gt; _saved.Push(s);</code>.'],
      ['<code>Pop</code> gives back the last one', /Snapshot\?? ?Pop\(\)[\s\S]*\w+\.Pop\(\)/, 'write <code>public Snapshot Pop() =&gt; _saved.Pop();</code>.'],
      ['it never looks inside a snapshot', /^(?![\s\S]*\.(Color|Size)\b)/, 'the history only stores. Leave <code>Color</code> and <code>Size</code> to the drawing.']],
    solution: `
public class History
{
    private readonly Stack<Snapshot> _saved = new();

    public void Push(Snapshot snapshot) => _saved.Push(snapshot);
    public Snapshot Pop() => _saved.Pop();
}`
  }
];
