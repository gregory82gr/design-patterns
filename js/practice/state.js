/* Practice steps: State. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['state'] = [
    {
      kind: 'draw',
      task: 'The context <b>keeps</b> its current state and knows only the interface. ConcreteStateA and ConcreteStateB both <b>implement</b> it. It looks like Strategy: the difference is the arrow between the two states, which is already there.',
      missing: ['e1', 'r1', 'r2'],
      why: { e1: 'The object behind this arrow changes while the program runs.' }
    },
    {
      kind: 'gaps',
      task: 'A lamp with one button. What the button does depends on the state, and each state knows the next one. Complete it.',
      code: `
public interface ILampState { ILampState Press(); }

public class Off : ILampState
{
    public ILampState Press() => new [[On]]();      // off, so it goes on
}

public class On : [[ILampState]]
{
    public ILampState Press() => new [[Off]]();
}

public class Lamp
{
    public ILampState State { get; private set; } = new Off();
    public void PressButton() => State = State.[[Press]]();
}`,
      hints: ['what comes after off?', 'on is a state too.', 'what comes after on?', 'the lamp asks its current state what to do.'],
      after: 'There is no <code>if</code> in the lamp. The current state is the answer.'
    },
    {
      kind: 'write',
      task: 'A traffic light goes from red to green, from green to yellow, and from yellow back to red. <code>Red</code> is ready. Write the classes <code>Green</code> and <code>Yellow</code>.',
      given: `
public interface ILight { ILight Next(); }

public class Red : ILight { public ILight Next() => new Green(); }`,
      start: `// the classes Green and Yellow

`,
      checks: [
        ['<code>Green</code> is an <code>ILight</code>', is('Green', 'ILight'), 'write it like <code>Red</code>: <code>public class Green : ILight</code>.'],
        ['after green comes yellow', /class Green\b((?!class )[\s\S])*new Yellow\(/, '<code>Next</code> in <code>Green</code> returns <code>new Yellow()</code>.'],
        ['<code>Yellow</code> is an <code>ILight</code>', is('Yellow', 'ILight'), 'now the third state, in the same way.'],
        ['after yellow comes red', /class Yellow\b((?!class )[\s\S])*new Red\(/, '<code>Next</code> in <code>Yellow</code> returns <code>new Red()</code>.']],
      solution: `
public class Green : ILight { public ILight Next() => new Yellow(); }
public class Yellow : ILight { public ILight Next() => new Red(); }`
    }
  ];
})();
