/* Practice steps: Facade. The format is described in js/practice.js. */
DPS.practice['facade'] = [
  {
    kind: 'draw',
    task: 'The client <b>keeps</b> only the facade. The facade <b>keeps</b> the three parts of the subsystem next to it. All four arrows are of the same kind.',
    missing: ['e1', 'f1', 'f2', 'f3'],
    why: { e1: 'The client has one arrow. Without the facade it would have many.' }
  },
  {
    kind: 'gaps',
    task: 'To watch a film you turn down the lights, switch on the projector and start the sound. The facade does it all with one call. Complete it.',
    code: `
public class Lights { public string Dim() => "lights down"; }
public class Projector { public string On() => "projector on"; }
public class Speakers { public string Play() => "sound on"; }

public class HomeCinema(Lights lights, Projector projector, Speakers speakers)
{
    public string WatchFilm()
    {
        return string.Join(", ",
            lights.[[Dim]](),
            [[projector]].On(),
            speakers.[[Play]]());
    }
}`,
    hints: ['what can the lights do?', 'who can be switched on?', 'what do the speakers do?'],
    after: 'The viewer calls <code>WatchFilm()</code> and needs to know none of the three.'
  },
  {
    kind: 'write',
    task: 'Leaving home also takes three steps. Write a class <code>LeaveHome</code> that receives the three objects and has one method <code>Go</code> which locks the door, turns the heating down and switches the alarm on.',
    given: `
public class Door { public void Lock() { } }
public class Heating { public void Lower() { } }
public class Alarm { public void Arm() { } }`,
    start: `public class LeaveHome(Door door, Heating heating, Alarm alarm)
{

}
`,
    checks: [
      ['a method <code>Go</code>', /void Go\(\)/, 'write <code>public void Go()</code>.'],
      ['it locks the door', /\w+\.Lock\(\)/, 'call <code>door.Lock();</code>.'],
      ['it lowers the heating', /\w+\.Lower\(\)/, 'call <code>heating.Lower();</code>.'],
      ['it switches the alarm on', /\w+\.Arm\(\)/, 'call <code>alarm.Arm();</code>.']],
    solution: `
public class LeaveHome(Door door, Heating heating, Alarm alarm)
{
    public void Go()
    {
        door.Lock();
        heating.Lower();
        alarm.Arm();
    }
}`
  }
];
