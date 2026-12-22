/* Practice steps: Bridge. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['bridge'] = [
    {
      kind: 'draw',
      task: 'First the bridge itself: Abstraction <b>keeps</b> an Implementor. Then one class on each side: the refined abstraction <b>inherits from</b> Abstraction, and ConcreteImplementorA <b>implements</b> the interface.',
      missing: ['bridge', 'i1', 'r1'],
      why: { bridge: 'One arrow joins the two sides, so each of them can grow alone.' }
    },
    {
      kind: 'gaps',
      task: 'Remote controls on one side, devices on the other. Any remote works with any device. Complete it.',
      code: `
public interface IDevice { string TurnOn(); }
public class Tv : IDevice { public string TurnOn() => "TV on"; }
public class Radio : IDevice { public string TurnOn() => "radio on"; }

public class Remote([[IDevice]] device)
{
    protected IDevice Device => device;
    public virtual string Press() => [[device]].TurnOn();
}

public class VoiceRemote(IDevice device) : [[Remote]](device)
{
    public override string Press() => "You said: on. " + Device.[[TurnOn]]();
}`,
      hints: ['a remote must work with any device.', 'who does the real work?', 'a voice remote is a special kind of remote.', 'pass the work to the other side.'],
      after: 'Two remotes and two devices give four combinations, with no class for each of them.'
    },
    {
      kind: 'write',
      task: 'Shapes on one side, colors on the other. Write a class <code>Circle</code> that is a <code>Shape</code>. Its method <code>Draw</code> returns, for example, <code>"red circle"</code>. The color comes from the other side of the bridge.',
      given: `
public interface IColor { string Name { get; } }
public class Red : IColor { public string Name => "red"; }

public abstract class Shape(IColor color)
{
    protected IColor Color => color;
    public abstract string Draw();
}`,
      start: `public class Circle
{

}
`,
      checks: [
        ['<code>Circle</code> is a <code>Shape</code>', is('Circle', 'Shape'), 'write <code>: Shape(color)</code> at the end of the first line.'],
        ['it receives an <code>IColor</code> and passes it on', /\bCircle\(IColor (\w+)\):(Shape|base)\(\1\)/, 'write <code>public class Circle(IColor color) : Shape(color)</code>.'],
        ['it overrides <code>Draw</code>', /override string Draw\(\)/, 'write <code>public override string Draw()</code>.'],
        ['it asks the color for its name', /color\.Name/i, 'use <code>Color.Name</code> in the text.'],
        ['no color is written in the class', /^(?![\s\S]*\bred\b)/i, 'don\u2019t write \u201Cred\u201D in the circle. It must work with every color.']],
      solution: `
public class Circle(IColor color) : Shape(color)
{
    public override string Draw() => $"{Color.Name} circle";
}`
    }
  ];
})();
