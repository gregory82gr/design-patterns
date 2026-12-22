/* Practice steps: MVVM. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['mvvm'] = [
    {
      kind: 'draw',
      task: 'The view <b>uses</b> the view model, through data binding. The view model <b>implements</b> INotifyPropertyChanged, so that it can say \u201CI changed\u201D. And it <b>keeps</b> the model.',
      missing: ['bind', 'r', 'use'],
      why: { bind: 'Look for an arrow from the view model back to the view: there isn\u2019t one.' }
    },
    {
      kind: 'gaps',
      task: 'A counter on the screen. When the number changes, the view model announces it and the screen updates by itself. Complete it.',
      code: `
public class CounterViewModel : [[INotifyPropertyChanged]]
{
    public event PropertyChangedEventHandler? PropertyChanged;

    private int _count;
    public int Count
    {
        get => _count;
        private set
        {
            _count = [[value]];
            [[PropertyChanged]]?.Invoke(this, new PropertyChangedEventArgs(nameof([[Count]])));
        }
    }

    public void Add() => Count++;
}`,
      hints: ['the interface you met in the drawing.', 'how does C# name the new value inside <code>set</code>?', 'the event that the screen listens to.', 'which property has changed?'],
      after: 'The view model never touches the screen. It only says what changed.'
    },
    {
      kind: 'write',
      task: 'This small base class already contains the event. Write a <code>ProfileViewModel</code> with a property <code>Name</code> that announces every change.',
      given: `
public abstract class ViewModel : INotifyPropertyChanged
{
    public event PropertyChangedEventHandler? PropertyChanged;
    protected void Changed(string property)
        => PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(property));
}`,
      start: `public class ProfileViewModel
{
    private string _name = "";

}
`,
      checks: [
        ['<code>ProfileViewModel</code> is a <code>ViewModel</code>', is('ProfileViewModel', 'ViewModel'), 'put <code>: ViewModel</code> after the name.'],
        ['a public property <code>Name</code>', /public string Name\{/, 'write <code>public string Name { get ... set ... }</code>.'],
        ['<code>get</code> gives the field', /get(=>|\{return )(this\.)?_name/, 'write <code>get =&gt; _name;</code>.'],
        ['<code>set</code> stores the new value', /_name=value/, 'inside <code>set { }</code>, write <code>_name = value;</code>.'],
        ['then it announces the change', /_name=value[\s\S]*Changed\((nameof\(Name\)|"Name")\)/, 'after storing the value, call <code>Changed(nameof(Name));</code>.']],
      solution: `
public class ProfileViewModel : ViewModel
{
    private string _name = "";

    public string Name
    {
        get => _name;
        set
        {
            _name = value;
            Changed(nameof(Name));
        }
    }
}`
    }
  ];
})();
