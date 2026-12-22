/* Practice steps: Clean Architecture. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['clean'] = [
    {
      kind: 'draw',
      task: 'The use case <b>uses</b> the entity, and it <b>uses</b> the interface IRepository. The class RepositoryImpl, which lives outside, <b>implements</b> that interface.',
      missing: ['u-e', 'u-p', 'i-p'],
      why: { 'i-p': 'The database code points inward, at an interface that the core owns.' }
    },
    {
      kind: 'gaps',
      task: 'A reminder app. The comments say in which project each type lives. The core owns the interface, and the outside implements it. Complete it.',
      code: `
// Core: knows nothing about files
public interface IReminderStore { void Save(string text); }

public class AddReminder([[IReminderStore]] store)
{
    public void Run(string text)
    {
        if (text == "") throw new ArgumentException("What should I remember?");
        store.[[Save]](text);
    }
}

// Infrastructure: knows the core
public class FileReminderStore : [[IReminderStore]]
{
    public void Save(string text) => File.AppendAllText("reminders.txt", text + "\\n");
}`,
      hints: ['the core may use only what the core owns.', 'what can the store do?', 'the outside follows the interface of the core.'],
      after: 'Delete the second project, and the first one still compiles.'
    },
    {
      kind: 'write',
      task: 'Write another class for the outside. <code>MemoryReminderStore</code> keeps the reminders in a list, <code>Items</code>. It is handy for tests, and the core doesn\u2019t change at all.',
      given: `
public interface IReminderStore { void Save(string text); }     // Core`,
      start: `public class MemoryReminderStore
{

}
`,
      checks: [
        ['<code>MemoryReminderStore</code> implements <code>IReminderStore</code>', is('MemoryReminderStore', 'IReminderStore'), 'put <code>: IReminderStore</code> after the name.'],
        ['a list <code>Items</code>', /List<string> ?Items\b/, 'write <code>public List&lt;string&gt; Items { get; } = [];</code>.'],
        ['it has the method <code>Save</code>', /void Save\(string \w+\)/, 'write <code>public void Save(string text)</code>.'],
        ['<code>Save</code> puts the text in the list', /Items\.Add\(\w+\)/, 'call <code>Items.Add(text)</code>.']],
      solution: `
public class MemoryReminderStore : IReminderStore
{
    public List<string> Items { get; } = [];
    public void Save(string text) => Items.Add(text);
}`
    }
  ];
})();
