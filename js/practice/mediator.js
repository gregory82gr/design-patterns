/* Practice steps: Mediator. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['mediator'] = [
    {
      kind: 'draw',
      task: 'The concrete mediator <b>implements</b> Mediator. A colleague <b>keeps</b> only the mediator, never another colleague. ConcreteColleague1 <b>inherits from</b> Colleague.',
      missing: ['r1', 'e1', 'i1'],
      why: { e1: 'Look for an arrow from one colleague to another: there isn\u2019t one.' }
    },
    {
      kind: 'gaps',
      task: 'In a chat room, people don\u2019t write to each other directly. They write to the room, and the room tells the others. Complete it.',
      code: `
public class Room
{
    private readonly List<User> _users = [];
    public void Enter(User user) => _users.Add(user);

    public void Send(string text, User from)
    {
        foreach (var user in _users)
            if (user != [[from]]) user.[[Receive]](text);
    }
}

public class User(Room room)
{
    public List<string> Inbox { get; } = [];
    public void Say(string text) => [[room]].Send(text, [[this]]);
    public void Receive(string text) => Inbox.Add(text);
}`,
      hints: ['who doesn\u2019t need to get the message?', 'what can the room call on a user?', 'whom does a user talk to?', 'who is speaking?'],
      after: 'A user knows the room, and no other user.'
    },
    {
      kind: 'write',
      task: 'Planes don\u2019t agree with each other who lands: they ask the tower. Write the class <code>Tower</code> with a method <code>MayLand</code> that returns <code>true</code> only when the runway is free, and marks it as taken. <code>Left</code> makes it free again.',
      given: `
public interface ITower
{
    bool MayLand(string plane);
    void Left();
}`,
      start: `public class Tower
{

}
`,
      checks: [
        ['<code>Tower</code> implements <code>ITower</code>', is('Tower', 'ITower'), 'put <code>: ITower</code> after the name.'],
        ['it remembers if the runway is taken', /(bool|string\??) ?_?\w+(;|=)/, 'write <code>private bool _taken;</code>.'],
        ['<code>MayLand</code> answers no when it is taken', /bool MayLand\(string \w+\)[\s\S]*return false/, 'start with <code>if (_taken) return false;</code>.'],
        ['otherwise it takes the runway and answers yes', /bool MayLand\(string \w+\)[\s\S]*=[\s\S]*return true/, 'set <code>_taken = true;</code> and then <code>return true;</code>.'],
        ['<code>Left</code> makes it free', /void Left\(\)[^}]*=(>[^;]*=)?(false|null)/, 'write <code>public void Left() =&gt; _taken = false;</code>.']],
      solution: `
public class Tower : ITower
{
    private bool _taken;

    public bool MayLand(string plane)
    {
        if (_taken) return false;
        _taken = true;
        return true;
    }

    public void Left() => _taken = false;
}`
    }
  ];
})();
