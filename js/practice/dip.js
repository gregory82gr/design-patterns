/* Practice steps: Dependency Inversion. The format is described in js/practice.js. */
DPS.practice['dip'] = [
  {
    kind: 'gaps',
    task: 'The alarm used to create an <code>SmsSender</code> by itself, so it could only send SMS. Now it asks for an interface. Complete it.',
    code: `
public interface ISender { void Send(string text); }

public class SmsSender : [[ISender]]
{
    public void Send(string text) => Console.WriteLine($"SMS: {text}");
}

public class Alarm
{
    private readonly [[ISender]] _sender;

    public Alarm(ISender sender)
    {
        _sender = [[sender]];
    }

    public void Ring() => _sender.[[Send]]("Wake up!");
}`,
    hints: ['the detail follows the interface.', 'the alarm must not know that SMS exists.', 'keep the object that came through the constructor.', 'what can every sender do?'],
    after: 'Both classes point at <code>ISender</code>. Neither points at the other.'
  },
  {
    kind: 'write',
    task: 'A report must be saved, but it should not know where. Write an interface <code>IStorage</code> with a method <code>Save</code>, and a class <code>Report</code> that receives an <code>IStorage</code> in its constructor and uses it in a method <code>Publish</code>.',
    start: `public interface IStorage
{

}

public class Report
{

}
`,
    checks: [
      ['<code>IStorage</code> has a method <code>Save</code>', /interface IStorage\{[^}]*\bSave\([^)]*\);/, 'write <code>void Save(string text);</code> inside the interface.'],
      ['<code>Report</code> receives an <code>IStorage</code>', /\bReport\(IStorage \w+\)/, 'add it to the constructor: <code>public class Report(IStorage storage)</code> is the short way.'],
      ['a method <code>Publish</code>', /void Publish\(/, 'write <code>public void Publish()</code>.'],
      ['<code>Publish</code> saves through the interface', /\w+\.Save\(/, 'call <code>Save</code> on the storage that you received.'],
      ['no <code>new</code> storage inside the report', /^(?![\s\S]*new \w*Storage\w*\()/, 'the report must not create its storage. Somebody else gives it.']],
    solution: `
public interface IStorage
{
    void Save(string text);
}

public class Report(IStorage storage)
{
    public void Publish() => storage.Save("Sales of the month");
}`
  }
];
