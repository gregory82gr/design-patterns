/* Practice steps: Adapter. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['adapter'] = [
    {
      kind: 'draw',
      task: 'The client <b>keeps</b> the target interface. The adapter <b>implements</b> it, and it <b>keeps</b> the adaptee, the object with the wrong shape.',
      missing: ['e1', 'e2', 'e3'],
      why: { e3: 'The adapter stands in the middle: it has the right shape outside and the old object inside.' }
    },
    {
      kind: 'gaps',
      task: 'Our app wants temperatures in Celsius. The old sensor only speaks Fahrenheit, and we can\u2019t change it. Complete the adapter.',
      code: `
public interface IThermometer { double Celsius(); }

public class OldSensor                          // we can't change this class
{
    public double ReadFahrenheit() => 68;
}

public class SensorAdapter(OldSensor sensor) : [[IThermometer]]
{
    public double [[Celsius]]() => ([[sensor]].ReadFahrenheit() - 32) * 5 / 9;
}`,
      hints: ['which interface does our app expect?', 'the method that the interface asks for.', 'who really measures the temperature?'],
      after: 'The app asks for Celsius and gets 20. It never learns about the old sensor.'
    },
    {
      kind: 'write',
      task: 'The app writes messages through <code>ILog</code>. A library that you bought has a different method. Write a class <code>LogAdapter</code> that lets the app use the library.',
      given: `
public interface ILog { void Write(string message); }

public class FancyLogger          // from a library, can't be changed
{
    public void AddEntry(string level, string text) { }
}`,
      start: `public class LogAdapter
{

}
`,
      checks: [
        ['<code>LogAdapter</code> implements <code>ILog</code>', is('LogAdapter', 'ILog'), 'put <code>: ILog</code> at the end of the first line.'],
        ['it receives a <code>FancyLogger</code>', /\bLogAdapter\(FancyLogger \w+\)/, 'put it in the constructor: <code>public class LogAdapter(FancyLogger logger) : ILog</code>.'],
        ['it has the method <code>Write</code>', /void Write\(string \w+\)/, 'the interface asks for <code>public void Write(string message)</code>.'],
        ['<code>Write</code> calls <code>AddEntry</code>', /\w+\.AddEntry\("[^"]*",\w+\)/, 'pass the call on: <code>logger.AddEntry("info", message)</code>.']],
      solution: `
public class LogAdapter(FancyLogger logger) : ILog
{
    public void Write(string message) => logger.AddEntry("info", message);
}`
    }
  ];
})();
