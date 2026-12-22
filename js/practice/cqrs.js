/* Practice steps: CQRS. The format is described in js/practice.js. */
DPS.practice['cqrs'] = [
  {
    kind: 'draw',
    task: 'Two roads. The client sends a <b>command</b> to the command handler, which <b>changes</b> the write model. The client sends a <b>query</b> to the query handler, which only <b>reads</b> the read model.',
    palette: [['cmd', 'sends a command', 'dep'], ['qry', 'sends a query', 'dep'], ['chg', 'changes', 'dep'], ['rd', 'only reads', 'dep']],
    missing: ['c1', 'w1', 'c2', 'r1'],
    picks: { c1: ['cmd', 'Does the client want to change something here, or only to ask?'], c2: ['qry', 'Does the client want to change something here, or only to ask?'], w1: ['chg', 'This is the road that changes data.'], r1: ['rd', 'This is the road that only asks.'] },
    why: { r1: 'The two roads never cross.' }
  },
  {
    kind: 'gaps',
    task: 'A book shelf with one command and one query. A command changes something and gives nothing back. A query gives an answer and changes nothing. Complete it.',
    code: `
public class Shelf { public List<string> Titles { get; } = []; }

public record AddBook(string Title);         // a command
public record CountBooks;                    // a query

public class AddBookHandler(Shelf shelf)
{
    public [[void]] Handle([[AddBook]] command) => shelf.Titles.Add(command.Title);
}

public class CountBooksHandler(Shelf shelf)
{
    public [[int]] Handle([[CountBooks]] query) => shelf.Titles.Count;
}`,
    hints: ['this one gives nothing back.', 'which of the two records changes the shelf?', 'the answer is a whole number.', 'which record only asks?'],
    after: 'You can tell from the names and the return types which of the two is safe to call twice.'
  },
  {
    kind: 'write',
    task: 'Add a second query. Write the record <code>FindBooks</code> with a word to look for, and its handler <code>FindBooksHandler</code>, which returns the titles that contain the word.',
    given: `
public class Shelf { public List<string> Titles { get; } = []; }`,
    start: `// the record FindBooks, then the class FindBooksHandler

`,
    checks: [
      ['the record <code>FindBooks</code> carries the word', /record FindBooks\(string \w+\)/, 'write <code>public record FindBooks(string Word);</code>.'],
      ['the handler receives the <code>Shelf</code>', /\bFindBooksHandler\(Shelf \w+\)/, 'write <code>public class FindBooksHandler(Shelf shelf)</code>.'],
      ['<code>Handle</code> takes the query and returns titles', /(<string> ?|string\[\] ?)Handle\(FindBooks \w+\)/, 'write <code>public List&lt;string&gt; Handle(FindBooks query)</code>.'],
      ['it looks for the word', /\.Contains\(\w+\.\w+/, 'keep the titles where <code>title.Contains(query.Word)</code>.'],
      ['it changes nothing', /^(?![\s\S]*Titles\.(Add|Remove|Clear|Insert|Sort)\w*\()/, 'a query only reads. Don\u2019t add, remove or sort anything on the shelf.']],
    solution: `
public record FindBooks(string Word);

public class FindBooksHandler(Shelf shelf)
{
    public List<string> Handle(FindBooks query)
        => shelf.Titles.Where(title => title.Contains(query.Word)).ToList();
}`
  }
];
