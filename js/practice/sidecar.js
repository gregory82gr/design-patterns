/* Practice steps: Sidecar. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['sidecar'] = [
    {
      kind: 'draw',
      task: 'The service talks only to its sidecar, on the <b>same machine</b>. The sidecar talks to the other services over the <b>network</b>, and it takes its <b>rules</b> from the control plane.',
      palette: [['local', 'talks on the same machine', 'assoc'], ['net', 'talks over the network', 'dep'], ['cfg', 'takes its rules from', 'dep']],
      missing: ['a', 'b', 'c'],
      picks: { a: ['local', 'These two always run side by side.'], b: ['net', 'These are on other machines.'], c: ['cfg', 'One place tells all the sidecars what to do.'] }
    },
    {
      kind: 'gaps',
      task: 'In real life these are two separate programs. Here two classes show who does what: the service knows its job, and the sidecar takes care of the network. Complete it.',
      code: `
public interface ISidecar { string Send(string service, string request); }
public interface INetwork { string Call(string address); }

public class Sidecar(INetwork network) : ISidecar
{
    public string Send(string service, string request)
        => [[network]].Call($"https://{service}.internal/{request}");
}

public class OrderService([[ISidecar]] sidecar)
{
    public string StockOf(string product) => sidecar.[[Send]]("stock", product);
}`,
      hints: ['who can reach other machines?', 'the only thing the service knows about the network.', 'what can a sidecar do?'],
      after: 'The order service contains no address and no encryption, so it can be written in any language.'
    },
    {
      kind: 'write',
      task: 'Now the sidecar learns something new, and the service doesn\u2019t change. Write a <code>LoggingSidecar</code> that adds the name of the called service to a list <code>Log</code>, and then makes the call.',
      given: `
public interface ISidecar { string Send(string service, string request); }
public interface INetwork { string Call(string address); }`,
      start: `public class LoggingSidecar
{

}
`,
      checks: [
        ['<code>LoggingSidecar</code> is an <code>ISidecar</code>', is('LoggingSidecar', 'ISidecar'), 'end the first line with <code>: ISidecar</code>.'],
        ['it receives the network', /\bLoggingSidecar\(INetwork \w+\)/, 'put it in the constructor: <code>LoggingSidecar(INetwork network)</code>.'],
        ['a list <code>Log</code>', /List<string> ?Log\b/, 'write <code>public List&lt;string&gt; Log { get; } = [];</code>.'],
        ['<code>Send</code> writes to the log', /string Send\(string \w+,string \w+\)[\s\S]*Log\.Add\(/, 'write <code>public string Send(string service, string request)</code>, and in it <code>Log.Add(service);</code>.'],
        ['then it makes the call', /Log\.Add\([\s\S]*\w+\.Call\(/, 'return <code>network.Call(...)</code> with the address, as in the previous step.']],
      solution: `
public class LoggingSidecar(INetwork network) : ISidecar
{
    public List<string> Log { get; } = [];

    public string Send(string service, string request)
    {
        Log.Add(service);
        return network.Call($"https://{service}.internal/{request}");
    }
}`
    }
  ];
})();
