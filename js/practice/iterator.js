/* Practice steps: Iterator. The format is described in js/practice.js. */
DPS.practice['iterator'] = [
  {
    kind: 'draw',
    task: 'Two pairs: the concrete aggregate <b>implements</b> Aggregate, and the concrete iterator <b>implements</b> Iterator. And the concrete aggregate <b>creates</b> the concrete iterator.',
    missing: ['r1', 'r2', 'c'],
    why: { c: 'The collection hands out a fresh iterator to everybody who wants to walk through it.' }
  },
  {
    kind: 'gaps',
    task: 'C# has this pattern built in. A playlist can be used in a <code>foreach</code> when it is an <code>IEnumerable</code>, and <code>yield return</code> writes the iterator for you. Complete it.',
    code: `
public class Playlist : [[IEnumerable]]<string>
{
    private readonly List<string> _songs = ["Intro", "Dance", "Finale"];

    public IEnumerator<string> [[GetEnumerator]]()
    {
        for (int i = 0; i < _songs.Count; i++)
            [[yield]] return _songs[i];          // hand out one song, then wait
    }

    IEnumerator IEnumerable.GetEnumerator() => GetEnumerator();
}`,
    hints: ['which interface makes <code>foreach</code> work?', 'the last line of the class calls the same method.', 'which word comes before <code>return</code> to give one item at a time?'],
    after: 'The caller sees one song after the other and never the list inside.'
  },
  {
    kind: 'write',
    task: 'Add another way to walk through the playlist: a method <code>Backwards</code> that gives the songs from the last to the first, with <code>yield return</code>.',
    given: `
public partial class Playlist
{
    private readonly List<string> _songs = ["Intro", "Dance", "Finale"];
}`,
    start: `public partial class Playlist
{
    public IEnumerable<string> Backwards()
    {

    }
}
`,
    checks: [
      ['the method <code>Backwards</code>', /IEnumerable<string> ?Backwards\(\)/, 'keep the first line of the method as it was.'],
      ['a loop that starts at the last song', /_songs\.Count-1|_songs\.Count;|\^/, 'the last song has the number <code>_songs.Count - 1</code>.'],
      ['the loop counts down', /--|-=1/, 'use <code>i--</code> and go on while <code>i &gt;= 0</code>.'],
      ['it gives one song at a time', /yield return _songs\[/, 'inside the loop, write <code>yield return _songs[i];</code>.']],
    solution: `
public partial class Playlist
{
    public IEnumerable<string> Backwards()
    {
        for (int i = _songs.Count - 1; i >= 0; i--)
            yield return _songs[i];
    }
}`
  }
];
