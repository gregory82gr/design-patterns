/* Practice steps: Flyweight. The format is described in js/practice.js. */
DPS.practice['flyweight'] = [
  {
    kind: 'draw',
    task: 'The client <b>keeps</b> the factory. The factory <b>keeps</b> the shared flyweights in a cache. And every context <b>keeps</b> one of these shared flyweights.',
    missing: ['e1', 'e2', 'e3'],
    why: { e3: 'Thousands of contexts can point at the same flyweight.' }
  },
  {
    kind: 'gaps',
    task: 'A text has thousands of letters, but only a few fonts. The factory creates each font once and then hands out the same object. Complete it.',
    code: `
public record Font(string Name);

public class FontFactory
{
    private readonly Dictionary<string, [[Font]]> _cache = [];

    public Font Get(string name)
    {
        if (!_cache.TryGetValue(name, out var font))
        {
            font = [[new]] Font(name);
            _cache[ [[name]] ] = font;
        }
        return [[font]];
    }
}`,
    hints: ['what do we keep in the cache?', 'it isn\u2019t there yet, so we create it.', 'under which key will we look for it next time?', 'the one that was found, or was just created.'],
    after: 'Ask twice for \u201CArial\u201D and you get the same object.'
  },
  {
    kind: 'write',
    task: 'A forest has a million trees but only a few kinds. Write a <code>TreeKindFactory</code> with a method <code>Get</code> that creates each kind once and returns the shared object after that.',
    given: `
public record TreeKind(string Species);                 // shared
public record Tree(int X, int Y, TreeKind Kind);        // one for each tree`,
    start: `public class TreeKindFactory
{

}
`,
    checks: [
      ['a dictionary as the cache', /Dictionary<string,TreeKind>/, 'write <code>private readonly Dictionary&lt;string, TreeKind&gt; _kinds = [];</code>.'],
      ['a method <code>Get</code> that returns a <code>TreeKind</code>', /TreeKind Get\(string \w+\)/, 'write <code>public TreeKind Get(string species)</code>.'],
      ['it looks in the cache first', /TryGetValue\(|ContainsKey\(|GetOrAdd\(/, 'ask the dictionary with <code>TryGetValue</code>, as in the previous step.'],
      ['it creates a kind only when it is missing', /new TreeKind\(\w+\)|new\(\w+\)/, 'inside the <code>if</code>, create <code>new TreeKind(species)</code>.'],
      ['it remembers the new one', /\w+\[\w+\]=|\.(Try)?Add\(|GetOrAdd\(/, 'store it: <code>_kinds[species] = kind;</code>.']],
    solution: `
public class TreeKindFactory
{
    private readonly Dictionary<string, TreeKind> _kinds = [];

    public TreeKind Get(string species)
    {
        if (!_kinds.TryGetValue(species, out var kind))
        {
            kind = new TreeKind(species);
            _kinds[species] = kind;
        }
        return kind;
    }
}`
  }
];
