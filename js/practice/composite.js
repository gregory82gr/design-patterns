/* Practice steps: Composite. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['composite'] = [
    {
      kind: 'draw',
      task: 'The leaf and the composite both <b>implement</b> the interface Component. The composite also <b>keeps</b> many components: its children.',
      missing: ['r1', 'r2', 'kids'],
      why: { kids: 'The children can be leaves or other composites. That is how a tree grows.' }
    },
    {
      kind: 'gaps',
      task: 'A box can hold toys and other boxes. We want the weight, whatever is inside. Complete the box.',
      code: `
public interface IItem { int Weight(); }

public class Toy(int grams) : IItem { public int Weight() => grams; }

public class Box : [[IItem]]
{
    private readonly List<[[IItem]]> _content = [];
    public void Put(IItem item) => _content.Add(item);

    public int Weight()
    {
        int sum = 0;
        foreach (var item in _content) sum += item.[[Weight]]();
        return sum;
    }
}`,
      hints: ['a box can go into another box, so what is it too?', 'what can we put in: only toys, or anything?', 'ask each thing for its weight, without asking what it is.'],
      after: 'A box inside a box asks its own content. Nobody had to write a special case.'
    },
    {
      kind: 'write',
      task: 'A team has people, and it can have smaller teams inside. Write the class <code>Team</code> with the methods <code>Add</code> and <code>Count</code>, where <code>Count</code> gives the number of people at every depth.',
      given: `
public interface IMember { int Count(); }

public class Person : IMember { public int Count() => 1; }`,
      start: `public class Team
{

}
`,
      checks: [
        ['<code>Team</code> is an <code>IMember</code>', is('Team', 'IMember'), 'a team can be inside another team, so write <code>: IMember</code>.'],
        ['it keeps a list of members', /List<IMember> ?\w+/, 'write <code>private readonly List&lt;IMember&gt; _members = [];</code>.'],
        ['<code>Add</code> puts a member in the list', /Add\(IMember \w+\)[\s\S]*\w+\.Add\(\w+\)/, 'write <code>public void Add(IMember member) =&gt; _members.Add(member);</code>.'],
        ['<code>Count</code> asks every member', /int Count\(\)[\s\S]*\w+\.Count\(\)/, 'go through the list and add up <code>member.Count()</code>.']],
      solution: `
public class Team : IMember
{
    private readonly List<IMember> _members = [];

    public void Add(IMember member) => _members.Add(member);

    public int Count()
    {
        int sum = 0;
        foreach (var member in _members) sum += member.Count();
        return sum;
    }
}`,
      after: 'With LINQ the same loop is one line: <code>_members.Sum(m =&gt; m.Count())</code>.'
    }
  ];
})();
