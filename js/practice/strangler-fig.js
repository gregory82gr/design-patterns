/* Practice steps: Strangler Fig. The format is described in js/practice.js. */
DPS.practice['strangler-fig'] = [
  {
    kind: 'draw',
    task: 'The client sends <b>everything</b> to the fa\u00E7ade. The fa\u00E7ade sends <b>what has moved</b> to the new system, and <b>the rest</b> to the legacy system.',
    palette: [['all', 'sends everything', 'dep'], ['new', 'sends what has moved', 'dep'], ['old', 'sends the rest', 'dep']],
    missing: ['a', 'b', 'c'],
    picks: { a: ['all', 'The client doesn\u2019t know that there are two systems.'], b: ['old', 'Which requests still belong to the old system?'], c: ['new', 'Which requests can the new system answer?'] }
  },
  {
    kind: 'gaps',
    task: 'A web shop moves from an old system to a new one. So far only the catalog has moved. Complete the fa\u00E7ade.',
    code: `
public interface IShop { string Handle(string feature); }

public class ShopFacade(IShop legacy, IShop modern)
{
    private readonly HashSet<string> _moved = ["[[catalog]]"];

    public string Handle(string feature)
        => _moved.[[Contains]](feature) ? [[modern]].Handle(feature) : [[legacy]].Handle(feature);
}`,
    hints: ['what has moved so far?', 'is this feature in the set?', 'it has moved: who answers?', 'it hasn\u2019t: who answers?'],
    after: 'To move the next feature you add one word to the set.'
  },
  {
    kind: 'write',
    task: 'The last one of the section. We want to move a feature while the shop is running, and to go back if something is wrong. Write a class <code>Switchboard</code> with the methods <code>Move</code>, <code>MoveBack</code> and <code>HasMoved</code>. Each of them takes the name of a feature.',
    start: `public class Switchboard
{

}
`,
    checks: [
      ['a place for the names', /(HashSet|List)<string> ?\w+=/, 'write <code>private readonly HashSet&lt;string&gt; _moved = [];</code>.'],
      ['<code>Move</code> adds a name', /void Move\(string \w+\)[\s\S]*?\.Add\(\w+\)/, 'write <code>public void Move(string feature) =&gt; _moved.Add(feature);</code>.'],
      ['<code>MoveBack</code> removes it', /void MoveBack\(string \w+\)[\s\S]*?\.Remove\(\w+\)/, 'the opposite of <code>Move</code>: use <code>Remove</code>.'],
      ['<code>HasMoved</code> answers yes or no', /bool HasMoved\(string \w+\)[\s\S]*?\.Contains\(\w+\)/, 'write <code>public bool HasMoved(string feature) =&gt; _moved.Contains(feature);</code>.']],
    solution: `
public class Switchboard
{
    private readonly HashSet<string> _moved = [];

    public void Move(string feature) => _moved.Add(feature);
    public void MoveBack(string feature) => _moved.Remove(feature);
    public bool HasMoved(string feature) => _moved.Contains(feature);
}`,
    after: 'Small steps, and always a way back: that is the whole idea of this pattern.'
  }
];
