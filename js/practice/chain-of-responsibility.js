/* Practice steps: Chain of Responsibility. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['chain-of-responsibility'] = [
    {
      kind: 'draw',
      task: 'Both concrete handlers <b>inherit from</b> Handler. And here is something new: a handler <b>keeps</b> the next handler, so this arrow starts and ends at the <b>same</b> box. Tap it twice.',
      missing: ['i1', 'i2', 'self'],
      why: { self: 'Every handler knows only the next one. That is the whole chain.' }
    },
    {
      kind: 'gaps',
      task: 'A question goes to the help desk first. If they can\u2019t answer it, it goes to the next person. Complete the handler.',
      code: `
public abstract class Helper(Helper? next)
{
    protected abstract bool Knows(string topic);

    public string Ask(string topic)
    {
        if ([[Knows]](topic)) return $"{GetType().Name} answers";
        if (next is [[null]]) return "Nobody knows";
        return [[next]].[[Ask]](topic);          // pass it on
    }
}

public class HelpDesk(Helper? next) : Helper(next)
{
    protected override bool Knows(string topic) => topic == "password";
}`,
      hints: ['can I answer it myself?', 'what if I am the last one?', 'who gets the question now?', 'the next one is asked in the same way.'],
      after: 'The person who asks talks only to the first one in the chain.'
    },
    {
      kind: 'write',
      task: 'Add an <code>Engineer</code> to the chain, who knows about <code>"network"</code>. The base class already passes everything else on.',
      given: `
public abstract class Helper(Helper? next)
{
    protected abstract bool Knows(string topic);

    public string Ask(string topic)
        => Knows(topic) ? $"{GetType().Name} answers" : next?.Ask(topic) ?? "Nobody knows";
}`,
      start: `// the class Engineer

`,
      checks: [
        ['<code>Engineer</code> is a <code>Helper</code>', is('Engineer', 'Helper'), 'write <code>public class Engineer(Helper? next) : Helper(next)</code>.'],
        ['it receives the next one and passes it to the base class', /\bEngineer\(Helper\? ?(\w+)\)[^{]*:(Helper|base)\(\1\)/, 'without <code>Helper(next)</code> the chain would break here.'],
        ['it says what it knows', /protected override bool Knows\(string \w+\)/, 'write <code>protected override bool Knows(string topic)</code>.'],
        ['it knows about <code>"network"</code>', /=="network"|is "network"|"network"==|Equals\("network"/, 'compare: <code>topic == "network"</code>.']],
      solution: `
public class Engineer(Helper? next) : Helper(next)
{
    protected override bool Knows(string topic) => topic == "network";
}`,
      after: 'Build the chain from the end: <code>new HelpDesk(new Engineer(null))</code>.'
    }
  ];
})();
