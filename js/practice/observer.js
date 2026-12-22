/* Practice steps: Observer. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['observer'] = [
    {
      kind: 'draw',
      task: 'The subject <b>keeps</b> a list of observers and knows them only through the interface. The concrete subject <b>inherits from</b> Subject. The concrete observer <b>implements</b> Observer.',
      missing: ['e1', 'e2', 'e3'],
      why: { e1: 'One subject, any number of observers.' }
    },
    {
      kind: 'gaps',
      task: 'When the school bell rings, everybody who listens must hear it. The bell doesn\u2019t know who they are. Complete it.',
      code: `
public interface IListener { void Hear(string sound); }

public class Bell
{
    private readonly List<[[IListener]]> _listeners = [];

    public void Subscribe(IListener listener) => _listeners.[[Add]](listener);

    public void Ring()
    {
        foreach (var listener in [[_listeners]])
            listener.[[Hear]]("ding dong");
    }
}`,
      hints: ['the bell knows only the interface.', 'a new listener goes into the list.', 'who must be told?', 'what can every listener do?'],
      after: 'A new kind of listener needs no change in the bell.'
    },
    {
      kind: 'write',
      task: 'Write a listener: the class <code>Pupil</code>. When it hears the bell, it remembers the sound in a property <code>LastSound</code>.',
      given: `
public interface IListener { void Hear(string sound); }`,
      start: `public class Pupil
{

}
`,
      checks: [
        ['<code>Pupil</code> is an <code>IListener</code>', is('Pupil', 'IListener'), 'put <code>: IListener</code> after the name.'],
        ['a property <code>LastSound</code>', /string\?? ?LastSound\b/, 'write <code>public string LastSound { get; private set; } = "";</code>.'],
        ['the method <code>Hear</code>', /void Hear\(string \w+\)/, 'write <code>public void Hear(string sound)</code>.'],
        ['it remembers what it heard', /LastSound=\w+/, 'inside <code>Hear</code>, write <code>LastSound = sound;</code>.']],
      solution: `
public class Pupil : IListener
{
    public string LastSound { get; private set; } = "";

    public void Hear(string sound) => LastSound = sound;
}`,
      after: 'In C#, the <code>event</code> keyword gives you the list and the loop of the bell for free.'
    }
  ];
})();
