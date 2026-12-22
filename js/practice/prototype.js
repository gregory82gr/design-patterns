/* Practice steps: Prototype. The format is described in js/practice.js. */
DPS.practice['prototype'] = [
  {
    kind: 'draw',
    task: 'Both concrete prototypes <b>implement</b> the prototype interface. The client <b>keeps</b> one prototype and asks it for copies.',
    missing: ['r1', 'r2', 'e1']
  },
  {
    kind: 'gaps',
    task: 'A to-do list can make a copy of itself. The copy needs <b>its own</b> list of items, or a change in one would show up in the other. Complete it.',
    code: `
public interface IPrototype<T> { T Clone(); }

public class TodoList : [[IPrototype]]<TodoList>
{
    public string Title { get; set; } = "";
    public List<string> Items { get; init; } = [];

    public TodoList [[Clone]]() => new()
    {
        Title = Title,
        Items = [[new]] List<string>(Items)      // a new list with the same items
    };
}`,
    hints: ['which interface promises a copy?', 'the method that the interface asks for.', 'without this word, both objects would share one list.'],
    after: 'Copying the inner list too is called a deep copy.'
  },
  {
    kind: 'write',
    task: 'Write the method <code>Clone</code> for a game character. Remember the bag: the copy needs its own.',
    given: `
public partial class Hero
{
    public string Name { get; set; } = "";
    public int Level { get; set; }
    public List<string> Bag { get; init; } = [];
}`,
    start: `public partial class Hero
{
    public Hero Clone()
    {

    }
}
`,
    checks: [
      ['it creates a new <code>Hero</code>', /new Hero\b|new\(\)|MemberwiseClone\(\)/, 'start with <code>return new Hero { ... };</code>.'],
      ['the name and the level are copied', /(?=[\s\S]*\bName=(this\.)?Name)(?=[\s\S]*\bLevel=(this\.)?Level)|MemberwiseClone/, 'between the braces write <code>Name = Name, Level = Level</code>.'],
      ['the bag is a <b>new</b> list with the same things', /Bag=(new( List<string>)?\((this\.)?Bag\)|\[\.\.(this\.)?Bag\]|(this\.)?Bag\.ToList\(\))/, '<code>Bag = Bag</code> would share one bag. Use <code>Bag = new List&lt;string&gt;(Bag)</code>.']],
    solution: `
public partial class Hero
{
    public Hero Clone()
    {
        return new Hero
        {
            Name = Name,
            Level = Level,
            Bag = new List<string>(Bag)
        };
    }
}`
  }
];
