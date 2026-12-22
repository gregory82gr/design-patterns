/* Practice steps: Circuit Breaker. The format is described in js/practice.js. */
DPS.practice['circuit-breaker'] = [
  {
    kind: 'draw', title: 'Draw the three states',
    task: 'The breaker starts <b>Closed</b>, and calls pass. After too many failures it becomes <b>Open</b>. When the pause is over, it is <b>Half-open</b> and lets one test call through. If the test works, it is Closed again. If it fails, it is Open again.',
    palette: [['fail', 'too many failures', 'dep'], ['wait', 'the pause is over', 'dep'], ['good', 'the test call works', 'dep'], ['bad', 'the test call fails', 'dep']],
    missing: ['t1', 't2', 't3', 't4'],
    picks: { t1: ['fail', 'Why does the breaker stop the calls?'], t2: ['wait', 'What has to happen before it tries again?'], t3: ['good', 'What does the breaker need to see before it trusts the service again?'], t4: ['bad', 'The service is still down.'] },
    why: { t2: 'One call is enough to find out.' }
  },
  {
    kind: 'gaps',
    task: 'A small breaker. After three failures in a row it doesn\u2019t even try. Complete it.',
    code: `
public class Breaker
{
    private int _failures;
    public bool IsOpen => _failures >= 3;

    public string Call(Func<string> action)
    {
        if ([[IsOpen]]) return "not now";        // no call, no waiting

        try
        {
            string answer = action();
            _failures = [[0]];                   // it works, so forget the past
            return answer;
        }
        catch (TimeoutException)
        {
            _failures[[++]];
            return "failed";
        }
    }
}`,
    hints: ['when do we not even try?', 'after a success we start counting again.', 'one more failure.'],
    after: 'This one stays open forever. The next step adds the pause.'
  },
  {
    kind: 'write',
    task: 'Now the pause. Write a class <code>Pause</code> that receives the moment when the breaker opened. Its method <code>IsOver</code> takes the current time and says <code>true</code> when at least 30 seconds have passed.',
    start: `public class Pause(DateTime openedAt)
{

}
`,
    checks: [
      ['the method <code>IsOver</code> takes the current time', /bool IsOver\(DateTime \w+\)/, 'write <code>public bool IsOver(DateTime now)</code>.'],
      ['it works with 30 seconds', /\b30\b/, 'write the pause as <code>TimeSpan.FromSeconds(30)</code>.'],
      ['it compares the two moments', /\w-openedAt|Subtract\(openedAt|openedAt(\.Add|\+)/, 'the time that has passed is <code>now - openedAt</code>.'],
      ['the comparison says \u201Cat least\u201D', />=|<=/, 'exactly 30 seconds is enough, so use <code>&gt;=</code>.'],
      ['it doesn\u2019t look at the clock of the computer', /^(?![\s\S]*DateTime\.(Utc)?Now)/, 'use the time you received. Then a test doesn\u2019t have to wait 30 seconds.']],
    solution: `
public class Pause(DateTime openedAt)
{
    public bool IsOver(DateTime now) => now - openedAt >= TimeSpan.FromSeconds(30);
}`
  }
];
