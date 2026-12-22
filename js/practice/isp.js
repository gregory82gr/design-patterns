/* Practice steps: Interface Segregation. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['isp'] = [
    {
      kind: 'gaps',
      task: 'An interface <code>IWorker</code> had two methods, <code>Work</code> and <code>Eat</code>, and a robot had to pretend that it eats. We cut it in two. Complete the classes.',
      code: `
public interface IWorker { string Work(); }
public interface IEater { string Eat(); }

public class Person : IWorker, [[IEater]]
{
    public string Work() => "working";
    public string Eat() => "lunch";
}

public class Robot : [[IWorker]]
{
    public string Work() => "working";
}

public class Canteen
{
    public string Serve([[IEater]] guest) => guest.Eat();
}`,
      hints: ['a person does two things: which one is missing?', 'what is the only thing a robot does?', 'the canteen needs only one of the two abilities.'],
      after: 'Each class promises only what it can do, and the canteen asks only for what it needs.'
    },
    {
      kind: 'write',
      task: 'This interface is too big: a radio has no screen. Split it into <b>two</b> interfaces, <code>ISound</code> with <code>SetVolume</code> and <code>IScreen</code> with <code>SetBrightness</code>. Then write a class <code>Radio</code> that implements only the one it needs.',
      given: `
public interface IDevice   // too big
{
    void SetVolume(int level);
    void SetBrightness(int level);
}`,
      start: `// two small interfaces, then the class Radio

`,
      checks: [
        ['an interface <code>ISound</code> with <code>SetVolume</code>', /interface ISound\{[^}]*void SetVolume\(int \w+\);/, 'write <code>public interface ISound { void SetVolume(int level); }</code>.'],
        ['an interface <code>IScreen</code> with <code>SetBrightness</code>', /interface IScreen\{[^}]*void SetBrightness\(int \w+\);/, 'write the second one in the same way, with the other method.'],
        ['<code>Radio</code> implements <code>ISound</code>', is('Radio', 'ISound'), 'write <code>public class Radio : ISound</code>.'],
        ['<code>Radio</code> has a method <code>SetVolume</code>', /class Radio\b[\s\S]*void SetVolume\(int \w+\)(\{|=>)/, 'the class needs a body for the method, for example one that stores the level.'],
        ['<code>Radio</code> knows nothing about screens', /^(?![\s\S]*class Radio\b[^{]*IScreen)/, 'remove <code>IScreen</code> from the radio.']],
      solution: `
public interface ISound { void SetVolume(int level); }
public interface IScreen { void SetBrightness(int level); }

public class Radio : ISound
{
    public int Volume { get; private set; }
    public void SetVolume(int level) => Volume = level;
}`
    }
  ];
})();
