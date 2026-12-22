/* Practice steps: MVC. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['mvc'] = [
    {
      kind: 'draw',
      task: 'The user <b>uses</b> the controller: every click goes there. The controller <b>keeps</b> the model, so that it can ask it and change it. The view <b>uses</b> the model to show it.',
      missing: ['u-c', 'c-m', 'v-m'],
      why: { 'u-c': 'Input goes to the controller, not to the view.' }
    },
    {
      kind: 'gaps',
      task: 'A page that shows one book. The controller finds the book and hands it to the view. Complete it.',
      code: `
public class Book { public string Title { get; set; } = ""; }

public interface IBookShelf { Book? Find(int id); }     // the model

public class BooksController(IBookShelf shelf) : [[Controller]]
{
    public IActionResult Details(int id)
    {
        Book? book = [[shelf]].Find(id);
        if (book is null) return NotFound();
        return [[View]](book);
    }
}`,
      hints: ['the base class of every controller has this very name.', 'who knows the books?', 'the last step produces the page. Which of the three parts does that?'],
      after: 'The controller contains no HTML and no database. It only connects the other two.'
    },
    {
      kind: 'write',
      task: 'Write a <code>SongsController</code>. It receives an <code>ISongs</code>, and its action <code>Index</code> shows a view with all the songs.',
      given: `
public interface ISongs { List<string> All(); }`,
      start: `public class SongsController
{

}
`,
      checks: [
        ['<code>SongsController</code> is a <code>Controller</code>', is('SongsController', 'Controller'), 'end the first line with <code>: Controller</code>.'],
        ['it receives an <code>ISongs</code>', /\bSongsController\(ISongs \w+\)/, 'put it in the constructor: <code>SongsController(ISongs songs)</code>.'],
        ['it has the action <code>Index</code>', /(IActionResult|ViewResult|ActionResult) Index\(\)/, 'write <code>public IActionResult Index()</code>.'],
        ['it asks the model for the songs', /\w+\.All\(\)/, 'call <code>songs.All()</code>.'],
        ['it gives them to the view', /View\([^)]/, 'return <code>View(songs.All())</code>.']],
      solution: `
public class SongsController(ISongs songs) : Controller
{
    public IActionResult Index() => View(songs.All());
}`
    }
  ];
})();
