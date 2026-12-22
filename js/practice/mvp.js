/* Practice steps: MVP. The format is described in js/practice.js. */
DPS.practice['mvp'] = [
  {
    kind: 'draw',
    task: 'The concrete view <b>implements</b> the interface IView. The presenter <b>keeps</b> two things: the view, which it knows only as IView, and the model.',
    missing: ['r', 'p-v', 'p-m'],
    why: { 'p-v': 'The arrow stops at the interface, so a test can put a fake view there.' }
  },
  {
    kind: 'gaps',
    task: 'A login window. The view only shows things. The presenter decides what to show. Complete it.',
    code: `
public interface ILoginView
{
    string UserName { get; }
    void ShowError(string text);
    void GoHome();
}

public class LoginPresenter([[ILoginView]] view)
{
    public void LogIn()
    {
        if ([[view]].UserName == "") view.[[ShowError]]("Please type your name");
        else view.[[GoHome]]();
    }
}`,
    hints: ['the presenter must not know the real window.', 'who knows what the user typed?', 'the name is empty: what should the user see?', 'the name is there: where does the user go?'],
    after: 'There is no button and no window in this class, so you can test it without opening one.'
  },
  {
    kind: 'write',
    task: 'Write an <code>AgePresenter</code> for this view. Its method <code>Check</code> shows <code>"Welcome"</code> when the age is 18 or more, and <code>"Too young"</code> when it is not.',
    given: `
public interface IAgeView
{
    int Age { get; }
    void Show(string text);
}`,
    start: `public class AgePresenter
{

}
`,
    checks: [
      ['it receives an <code>IAgeView</code>', /\bAgePresenter\(IAgeView \w+\)/, 'put it in the constructor: <code>AgePresenter(IAgeView view)</code>.'],
      ['it has the method <code>Check</code>', /void Check\(\)/, 'write <code>public void Check()</code>.'],
      ['it asks the view for the age', /\w+\.Age\b/, 'use <code>view.Age</code>.'],
      ['it compares it with 18', /(>=|<)18|>17|18(<=|>)/, 'the rule is <code>view.Age &gt;= 18</code>.'],
      ['it tells the view what to show', /\w+\.Show\(/, 'call <code>view.Show(...)</code> with one of the two texts.']],
    solution: `
public class AgePresenter(IAgeView view)
{
    public void Check() => view.Show(view.Age >= 18 ? "Welcome" : "Too young");
}`
  }
];
