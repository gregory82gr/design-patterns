/* Practice steps: Singleton. The format is described in js/practice.js. */
DPS.practice['singleton'] = [
  {
    kind: 'draw',
    task: 'The smallest structure of all: the client only <b>uses</b> the singleton. One arrow.',
    missing: ['e1'],
    why: { e1: 'The client never creates it. It asks the class for the only object.' }
  },
  {
    kind: 'gaps',
    task: 'A game has one score board. Nobody outside the class may create a second one. Complete the three parts that make this true.',
    code: `
public sealed class ScoreBoard
{
    private static readonly ScoreBoard _instance = [[new|new ScoreBoard]]();

    [[private]] ScoreBoard() { }              // nobody else can call it

    public [[static]] ScoreBoard Instance => _instance;

    public int Points { get; set; }
}`,
    hints: ['the class creates its only object itself.', 'the constructor must be hidden from everybody else.', 'we reach it through the class, without an object: which keyword?'],
    after: 'Everybody writes <code>ScoreBoard.Instance</code> and gets the same object.'
  },
  {
    kind: 'write',
    task: 'Write a class <code>TicketMachine</code> that exists only once, with a method <code>Next</code> that returns 1, 2, 3 and so on. The score board above has the same three parts.',
    start: `public sealed class TicketMachine
{
    // 1. the only object   2. a hidden constructor   3. the way to reach it

    private int _last;

}
`,
    checks: [
      ['a <code>static</code> field or property with the only object', /static (readonly )?(TicketMachine |Lazy<TicketMachine>)\w+/, 'write <code>private static readonly TicketMachine _instance = new();</code>.'],
      ['a private constructor', /private TicketMachine\(\)/, 'write <code>private TicketMachine() { }</code>.'],
      ['a public static way to reach it', /public static TicketMachine \w+/, 'write <code>public static TicketMachine Instance =&gt; _instance;</code>.'],
      ['a method <code>Next</code>', /public int Next\(\)/, 'write <code>public int Next()</code>. It adds one to <code>_last</code> and returns it.']],
    solution: `
public sealed class TicketMachine
{
    private static readonly TicketMachine _instance = new();
    private TicketMachine() { }
    public static TicketMachine Instance => _instance;

    private int _last;
    public int Next() => ++_last;
}`,
    after: 'If many threads used it at once, <code>Interlocked.Increment(ref _last)</code> would be the safe way to count.'
  }
];
