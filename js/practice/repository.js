/* Practice steps: Repository and Unit of Work. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['repository'] = [
    {
      kind: 'draw',
      task: 'The application service <b>uses</b> the repository to get objects, and it <b>uses</b> the unit of work to save them all together. SqlRepository <b>implements</b> the repository interface.',
      missing: ['s-r', 's-u', 'i-r'],
      why: { 's-u': 'One <code>Commit</code> for everything that changed.' }
    },
    {
      kind: 'gaps',
      task: 'A library lends a book. Two things change, the book and the list of loans, and they are saved together. Complete it.',
      code: `
public class Book { public bool IsLent { get; set; } }
public record Loan(int BookId, string Member);

public interface IBooks { Book Find(int id); }
public interface ILoans { void Add(Loan loan); }
public interface IUnitOfWork { void Commit(); }

public class LendBook(IBooks books, ILoans loans, IUnitOfWork work)
{
    public void Run(int bookId, string member)
    {
        Book book = [[books]].Find(bookId);
        book.IsLent = true;
        loans.[[Add]](new Loan(bookId, member));
        [[work]].[[Commit]]();                   // both changes, or none
    }
}`,
      hints: ['which of the three knows the books?', 'a repository looks like a collection: how does something get in?', 'who saves everything?', 'the one method of the unit of work.'],
      after: 'There is no SQL here. The class reads like the story it tells.'
    },
    {
      kind: 'write',
      task: 'Write a repository that needs no database: <code>MemoryUsers</code> keeps the users in a dictionary or in a list. Tests love it.',
      given: `
public record User(int Id, string Name);

public interface IUsers
{
    void Add(User user);
    User? Find(int id);
}`,
      start: `public class MemoryUsers
{

}
`,
      checks: [
        ['<code>MemoryUsers</code> implements <code>IUsers</code>', is('MemoryUsers', 'IUsers'), 'put <code>: IUsers</code> after the name.'],
        ['it has a place to keep the users', /Dictionary<int,User>|List<User>/, 'write <code>private readonly Dictionary&lt;int, User&gt; _users = [];</code>.'],
        ['<code>Add</code> stores a user', /void Add\(User \w+\)[\s\S]*(\[\w+\.Id\]=|\.(Try)?Add\()/, 'write <code>public void Add(User user) =&gt; _users[user.Id] = user;</code>.'],
        ['<code>Find</code> gives the user, or <code>null</code>', /User\? ?Find\(int \w+\)[\s\S]*(GetValueOrDefault|TryGetValue|FirstOrDefault|SingleOrDefault|\.Find\(|ContainsKey|foreach)/, 'write <code>public User? Find(int id) =&gt; _users.GetValueOrDefault(id);</code>.']],
      solution: `
public class MemoryUsers : IUsers
{
    private readonly Dictionary<int, User> _users = [];

    public void Add(User user) => _users[user.Id] = user;
    public User? Find(int id) => _users.GetValueOrDefault(id);
}`
    }
  ];
})();
