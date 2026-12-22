/* Practice steps: Proxy. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['proxy'] = [
    {
      kind: 'draw',
      task: 'The real subject and the proxy both <b>implement</b> the interface Subject. The proxy <b>keeps</b> the real subject behind it.',
      missing: ['r1', 'r2', 'e2'],
      why: { e2: 'The proxy decides whether and when the real object is called.' }
    },
    {
      kind: 'gaps',
      task: 'Loading a photo is slow. The proxy loads it only when somebody really looks at it, and only once. Complete it.',
      code: `
public interface IPhoto { string Show(); }

public class RealPhoto(string file) : IPhoto     // loading is slow
{
    public string Show() => $"photo {file}";
}

public class LazyPhoto(string file) : [[IPhoto]]
{
    private RealPhoto? _real;

    public string Show()
    {
        if (_real is [[null]]) _real = new [[RealPhoto]](file);
        return _real.[[Show]]();
    }
}`,
      hints: ['the proxy has the same interface as the real one.', 'how do we see that it isn\u2019t loaded yet?', 'now we need the real one.', 'pass the call on.'],
      after: 'A gallery with a thousand <code>LazyPhoto</code> objects opens at once.'
    },
    {
      kind: 'write',
      task: 'Write a proxy that checks permission. <code>GuardedSafe</code> receives a real <code>ISafe</code> and a flag <code>isOwner</code>. The owner gets what is in the safe, everybody else gets the text <code>"No access"</code>.',
      given: `
public interface ISafe { string Open(); }`,
      start: `public class GuardedSafe
{

}
`,
      checks: [
        ['<code>GuardedSafe</code> is an <code>ISafe</code>', is('GuardedSafe', 'ISafe'), 'end the first line with <code>: ISafe</code>.'],
        ['it receives the real safe and the flag', /\bGuardedSafe\((ISafe \w+,bool \w+|bool \w+,ISafe \w+)\)/, 'the constructor needs two things: <code>GuardedSafe(ISafe real, bool isOwner)</code>.'],
        ['it has the method <code>Open</code>', /string Open\(\)/, 'write <code>public string Open()</code>.'],
        ['the owner reaches the real safe', /\w+\.Open\(\)/, 'for the owner, return <code>real.Open()</code>.'],
        ['the others get <code>"No access"</code>', /"No access"/, 'for everybody else, return <code>"No access"</code>.']],
      solution: `
public class GuardedSafe(ISafe real, bool isOwner) : ISafe
{
    public string Open() => isOwner ? real.Open() : "No access";
}`
    }
  ];
})();
