/* Practice steps: Timeout and Fallback. The format is described in js/practice.js. */
DPS.practice['timeout'] = [
  {
    kind: 'draw',
    task: 'Two protections, one inside the other. The fallback <b>wraps</b> the timeout. The timeout <b>calls</b> the dependency, but not for longer than the limit. If that fails, the fallback <b>takes plan B</b>, the alternative.',
    palette: [['wrap', 'wraps', 'dep'], ['call', 'calls, with a limit', 'dep'], ['plan', 'takes plan B', 'dep']],
    missing: ['i', 'd', 'a'],
    picks: { i: ['wrap', 'One of these two is around the other.'], d: ['call', 'Here the waiting happens.'], a: ['plan', 'This road is used only when the first one fails.'] }
  },
  {
    kind: 'gaps',
    task: 'A page shows suggestions, but it waits for them <b>one second</b> at most. After that it shows the bestsellers. Complete it.',
    code: `
public interface IRecommender { Task<string> Ask(string user, CancellationToken stop); }

public class Suggestions(IRecommender recommender)
{
    public async Task<string> For(string user)
    {
        using var limit = new CancellationTokenSource(TimeSpan.FromSeconds([[1]]));
        try
        {
            return await recommender.Ask(user, limit.[[Token]]);
        }
        [[catch]] (OperationCanceledException)           // the second is over
        {
            [[return]] "bestsellers";
        }
    }
}`,
    hints: ['how long may it take?', 'the source holds a small object that carries the stop signal: its type is <code>CancellationToken</code>.', 'which keyword comes after a <code>try</code>?', 'give back plan B.'],
    after: 'The visitor gets a page in every case. Only the suggestions are less personal.'
  },
  {
    kind: 'write',
    task: 'This weather service already throws a <code>TimeoutException</code> when it takes too long. Write a class <code>SafeWeather</code> around it: normally it gives the real forecast, and after a timeout it gives <code>"no forecast right now"</code>.',
    given: `
public interface IWeather { string Today(); }`,
    start: `public class SafeWeather(IWeather weather) : IWeather
{
    public string Today()
    {

    }
}
`,
    checks: [
      ['it tries the real service', /try\{[\s\S]*?\w+\.Today\(\)/, 'write <code>try { return weather.Today(); }</code>.'],
      ['it catches the timeout, and only the timeout', /catch\(TimeoutException\b/, 'write <code>catch (TimeoutException)</code>. Other errors are bugs that you want to see.'],
      ['then it gives plan B', /catch\([^)]*\)[\s\S]*"no forecast right now"/, 'inside the <code>catch</code>, return <code>"no forecast right now"</code>.']],
    solution: `
public class SafeWeather(IWeather weather) : IWeather
{
    public string Today()
    {
        try
        {
            return weather.Today();
        }
        catch (TimeoutException)
        {
            return "no forecast right now";
        }
    }
}`,
    after: 'Same interface outside, a protected object inside: this is also a Decorator.'
  }
];
