/* Practice steps: Cache-Aside. The format is described in js/practice.js. */
DPS.practice['cache-aside'] = [
  {
    kind: 'sequence',
    task: 'Somebody asks for product 42 for the first time. The application looks in the cache and finds nothing. So it reads the database, and then it puts the product in the cache for the next visitor. Five messages.',
    lifelines: [['a', 'Application'], ['c', 'Cache'], ['d', 'Database']],
    messages: [['a', 'c', 'Get(42)'], ['c', 'a', 'nothing', 'reply'], ['a', 'd', 'Read(42)'], ['d', 'a', 'the product', 'reply'], ['a', 'c', 'Set(42, product)']]
  },
  {
    kind: 'gaps',
    task: 'The same story in C#. A dictionary plays the cache. Complete it.',
    code: `
public interface IDatabase { string Read(int id); }

public class Products(Dictionary<int, string> cache, IDatabase database)
{
    public string Get(int id)
    {
        if (cache.TryGetValue(id, out var found)) return [[found]];

        string name = [[database]].Read(id);      // a miss: take the long way
        cache[id] = [[name]];                     // for the next visitor
        return name;
    }
}`,
    hints: ['it was in the cache: what do we give back?', 'who always knows the answer?', 'what do we want to find next time?'],
    after: 'The second visitor never reaches the database.'
  },
  {
    kind: 'write',
    task: 'When a product gets a new name, the cache still has the old one. Write a class <code>RenameProduct</code> with a method <code>Run</code>. First it writes the new name to the database, then it <b>removes</b> the entry from the cache.',
    given: `
public interface IDatabase { void Write(int id, string name); }`,
    start: `public class RenameProduct(Dictionary<int, string> cache, IDatabase database)
{

}
`,
    checks: [
      ['the method <code>Run</code>', /void Run\(int \w+,string \w+\)/, 'write <code>public void Run(int id, string name)</code>.'],
      ['it writes to the database', /\w+\.Write\(\w+,\w+\)/, 'call <code>database.Write(id, name);</code>.'],
      ['it removes the old entry from the cache', /\w+\.Remove\(\w+/, 'call <code>cache.Remove(id);</code>.'],
      ['the database comes first', /\.Write\([\s\S]*\.Remove\(/, 'change the order. If you empty the cache first, a visitor can put the old name back before you write the new one.']],
    solution: `
public class RenameProduct(Dictionary<int, string> cache, IDatabase database)
{
    public void Run(int id, string name)
    {
        database.Write(id, name);
        cache.Remove(id);
    }
}`,
    after: 'The next visitor misses the cache and brings the new name in.'
  }
];
