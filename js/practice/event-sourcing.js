/* Practice steps: Event Sourcing. The format is described in js/practice.js. */
DPS.practice['event-sourcing'] = [
  {
    kind: 'draw',
    task: 'Follow one change. The aggregate <b>creates an event</b>. The aggregate also <b>stores it</b> in the event store. The store <b>tells</b> the projection about it, and the projection <b>updates</b> the read model.',
    palette: [['new', 'creates', 'dep'], ['put', 'stores it in', 'dep'], ['tell', 'tells', 'dep'], ['upd', 'updates', 'dep']],
    missing: ['e2', 'e3', 'e4', 'e5'],
    picks: { e2: ['new', 'Where does the event come from?'], e3: ['put', 'The event must not be lost.'], e4: ['tell', 'The projection waits for news.'], e5: ['upd', 'Now the screens can show the change.'] },
    why: { e3: 'Events are only added. They are never changed or deleted.' }
  },
  {
    kind: 'gaps',
    task: 'A bank account that stores only what happened. The balance is calculated from the events. Complete it.',
    code: `
public abstract record AccountEvent;
public record Deposited(decimal Amount) : AccountEvent;
public record Withdrawn(decimal Amount) : AccountEvent;

public static class Account
{
    public static decimal Balance(IEnumerable<AccountEvent> events)
    {
        decimal balance = [[0|0m]];
        foreach (var e in [[events]])
        {
            if (e is Deposited d) balance [[+=]] d.Amount;
            if (e is Withdrawn w) balance [[-=]] w.Amount;
        }
        return balance;
    }
}`,
    hints: ['how much is in a new account?', 'we go through everything that happened.', 'a deposit makes the balance larger.', 'a withdrawal makes it smaller.'],
    after: 'Give it only the events up to last Friday, and you get last Friday\u2019s balance.'
  },
  {
    kind: 'write',
    task: 'A game stores what happened to a player. Write a class <code>Score</code> with a static method <code>Of</code> that calculates the points from the events.',
    given: `
public abstract record GameEvent;
public record PointsWon(int Points) : GameEvent;
public record PointsLost(int Points) : GameEvent;`,
    start: `public static class Score
{

}
`,
    checks: [
      ['a method <code>Of</code> that takes the events', /static int Of\((IEnumerable|List|IReadOnlyList|IReadOnlyCollection)<GameEvent> ?\w+\)/, 'write <code>public static int Of(IEnumerable&lt;GameEvent&gt; events)</code>.'],
      ['it goes through all of them', /foreach\(|\.Aggregate\(|\.Sum\(/, 'use a <code>foreach</code>, as in the previous step.'],
      ['points that were won are added', /\.Sum\([\s\S]*PointsWon\b|PointsWon\b[\s\S]*?(\+|Sum\()/, 'write <code>if (e is PointsWon w) total += w.Points;</code>.'],
      ['points that were lost are taken away', /PointsLost\b[\s\S]*?-|-[\s\S]*?PointsLost\b/, 'do the same for <code>PointsLost</code>, with a minus.'],
      ['it returns the result', /return |=>/, 'end the method with <code>return total;</code>.']],
    solution: `
public static class Score
{
    public static int Of(IEnumerable<GameEvent> events)
    {
        int total = 0;
        foreach (var e in events)
        {
            if (e is PointsWon w) total += w.Points;
            if (e is PointsLost l) total -= l.Points;
        }
        return total;
    }
}`
  }
];
