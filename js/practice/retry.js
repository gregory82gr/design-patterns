/* Practice steps: Retry with Backoff. The format is described in js/practice.js. */
DPS.practice['retry'] = [
  {
    kind: 'draw',
    task: 'The caller asks the retry policy <b>once</b>. The policy runs the operation <b>up to n times</b>. The operation makes the <b>call over the network</b>.',
    palette: [['once', 'asks once', 'dep'], ['many', 'runs up to n times', 'dep'], ['net', 'calls over the network', 'dep']],
    missing: ['c', 'p', 'd'],
    picks: { c: ['once', 'The caller doesn\u2019t know that anything is repeated.'], p: ['many', 'Who repeats?'], d: ['net', 'Where can the call get lost?'] }
  },
  {
    kind: 'gaps',
    task: 'Try up to three times, and wait a little longer after every failure. Complete it.',
    code: `
public static class Retry
{
    public static string Run(Func<string> action)
    {
        for (int attempt = 1; ; attempt[[++]])
        {
            try
            {
                return [[action]]();
            }
            catch (TimeoutException) when (attempt [[<]] 3)      // the third failure is final
            {
                Thread.Sleep(200 * [[attempt]]);                 // 200 ms, then 400 ms
            }
        }
    }
}`,
    hints: ['after a failure we go to the next attempt.', 'what do we want to run?', 'we repeat only while we are below three.', 'the waiting time grows with the number of the attempt.'],
    after: 'Only a timeout is repeated. An error such as \u201Cwrong password\u201D would fail again anyway.'
  },
  {
    kind: 'write',
    task: 'Doubling the waiting time is called exponential backoff. Write a class <code>Backoff</code> with a static method <code>Delay</code>: attempt 1 waits 200 milliseconds, attempt 2 waits 400, attempt 3 waits 800, and so on.',
    start: `public static class Backoff
{

}
`,
    checks: [
      ['a method <code>Delay</code> that takes the number of the attempt', /static (int|double|long) Delay\(int \w+\)/, 'write <code>public static int Delay(int attempt)</code>.'],
      ['it starts with 200', /\b200\b/, 'begin with <code>int delay = 200;</code>.'],
      ['it doubles for every further attempt', /\*=?2\b|\b2\*|Math\.Pow\(2|<<|(\w+)\+=\1\b/, 'in a loop, double the number once for every attempt after the first: <code>delay *= 2</code>.'],
      ['it returns the result', /return |=>/, 'end with <code>return delay;</code>.']],
    solution: `
public static class Backoff
{
    public static int Delay(int attempt)
    {
        int delay = 200;
        for (int i = 1; i < attempt; i++) delay *= 2;
        return delay;
    }
}`,
    after: 'Real libraries, such as Polly, also add a small random part, so that a thousand clients don\u2019t all come back at the same moment.'
  }
];
