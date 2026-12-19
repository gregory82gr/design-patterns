(function () {
  const { S, G, rcls, legend, line, poly, note, small } = DPS.uk;

  const svg =
    legend(20, 24, [['blue', 'Command'], ['amber', 'Memento']]) +
    S(0, rcls('doc', 300, 430, 300, 'TextDocument', [['blue', 'Command: Receiver'], ['amber', 'Memento: Originator']], ['+ Text : string'], ['+ Insert(at, s)', '+ Delete(at, n)', '+ ReplaceAll(find, with)', '+ Save() : IMemento', '+ Restore(IMemento)'])) +
    S(1, rcls('icmd', 380, 45, 230, 'ICommand', [['blue', 'Command: Command']], null, ['+ Execute()', '+ Undo()'])) +
    S(2, rcls('insert', 300, 230, 240, 'InsertCommand', [['blue', 'Command: Concrete command']], ['- at : int', '- text : string'], ['+ Execute()', '+ Undo()   // inverse']) +
      G('real', poly([[420, 230], [420, 200], [495, 200], [495, 131]], { end: 'tri', dash: true })) +
      G('recv', line(420, 356, 420, 430, { end: 'open' }) + small(428, 400, 'doc', 'start'))) +
    S(3, rcls('history', 20, 45, 250, 'History', [['blue', 'Command: Invoker']], ['- undo : Stack<ICommand>', '- redo : Stack<ICommand>'], ['+ Run(ICommand)', '+ Undo()', '+ Redo()']) +
      G('stacks', line(270, 90, 380, 90, { end: 'open' }) + small(325, 82, '0..*'))) +
    S(4, rcls('replace', 580, 230, 280, 'ReplaceAllCommand', [['blue', 'Command: Concrete command'], ['amber', 'Memento: Caretaker']], ['- before : IMemento?'], ['+ Execute()   // snapshot first', '+ Undo()      // restore']) +
      G('real', poly([[720, 230], [720, 200], [495, 200]], { end: 'none', dash: true })) +
      G('recv', poly([[700, 354], [700, 470], [600, 470]], { end: 'open' }))) +
    S(5, rcls('imem', 660, 520, 200, 'IMemento', [['amber', 'Memento: narrow interface']], ['(no public members)'], null) +
      G('before', line(830, 354, 830, 520, { end: 'open' }) + small(822, 440, 'before', 'end')) +
      rcls('snap', 660, 640, 200, 'TextDocument.Snapshot', [['amber', 'Memento: wide (private)']], ['+ Text : string'], null) +
      G('snapreal', line(760, 640, 760, 590, { end: 'tri', dash: true })) +
      G('creates', line(600, 590, 660, 670, { end: 'open', dash: true }) + small(610, 650, '\u00ABcreates\u00BB', 'end'))) +
    S(6, note('rule', 20, 250, 255, 'Cheap inverse?\nStore the parameters and\nundo by hand (InsertCommand).\nNo cheap inverse?\nTake a Memento before Execute\nand restore it (ReplaceAll).'));

  const code = `// Program.cs
var doc = new TextDocument(); // @doc
var history = new History(); // @history

history.Run(new InsertCommand(doc, 0, "Hello world")); // @run
history.Run(new InsertCommand(doc, 5, ",")); // @run
history.Run(new ReplaceAllCommand(doc, "o", "0")); // @run,replace
Console.WriteLine(doc.Text);              // Hell0, w0rld // @run

history.Undo(); Console.WriteLine(doc.Text); // Hello, world  (memento restored) // @undo
history.Undo(); Console.WriteLine(doc.Text); // Hello world   (inverse applied) // @undo
history.Redo(); Console.WriteLine(doc.Text); // Hello, world // @redo

// ---- Receiver (Command) and Originator (Memento) ----
public sealed class TextDocument // @doc
{
    public string Text { get; private set; } = ""; // @doc
    public void Insert(int at, string s) => Text = Text.Insert(at, s); // @doc
    public void Delete(int at, int length) => Text = Text.Remove(at, length); // @doc
    public void ReplaceAll(string find, string with) => Text = Text.Replace(find, with); // @doc

    public IMemento Save() => new Snapshot(Text); // @save
    public void Restore(IMemento memento) => Text = ((Snapshot)memento).Text; // @save

    // Only TextDocument can read a snapshot: encapsulation is kept. // @snap
    private sealed class Snapshot(string text) : IMemento { public string Text { get; } = text; } // @snap
}

public interface IMemento { } // what the caretaker sees: nothing // @imem

// ---- Command ----
public interface ICommand // @icmd
{
    void Execute(); // @icmd
    void Undo(); // @icmd
}

public sealed class InsertCommand(TextDocument doc, int at, string text) : ICommand // @insert
{
    public void Execute() => doc.Insert(at, text); // @insert
    public void Undo() => doc.Delete(at, text.Length); // the inverse is easy to compute // @insert
}

public sealed class ReplaceAllCommand(TextDocument doc, string find, string with) : ICommand // @replace
{
    private IMemento? _before; // the command is the caretaker // @replace,before
    public void Execute() // @replace
    {
        _before = doc.Save(); // how many matches, where? easier to snapshot // @replace,before
        doc.ReplaceAll(find, with); // @replace
    }
    public void Undo() => doc.Restore(_before!); // @replace,before
}

// ---- Invoker: two stacks give undo and redo ----
public sealed class History // @history
{
    private readonly Stack<ICommand> _undo = new(), _redo = new(); // @history
    public void Run(ICommand command) // @history
    {
        command.Execute(); // @history
        _undo.Push(command); // @history
        _redo.Clear(); // a new action invalidates the redo branch // @history
    }
    public void Undo() // @undo
    {
        if (_undo.TryPop(out var command)) { command.Undo(); _redo.Push(command); } // @undo
    }
    public void Redo() // @redo
    {
        if (_redo.TryPop(out var command)) { command.Execute(); _undo.Push(command); } // @redo
    }
}`;

  const parts = {
    doc: ['TextDocument', 'Two roles. For <b>Command</b> it is the Receiver: the object that really does the work. For <b>Memento</b> it is the Originator: the only object that can create and read snapshots of its own state.'],
    icmd: ['ICommand', 'The <b>Command</b> interface: <code>Execute</code> and <code>Undo</code>. Turning an action into an object is what makes it storable, and so undoable.'],
    insert: ['InsertCommand', 'A command whose inverse is cheap: it remembers <em>where</em> and <em>what</em> it inserted, and undoes with <code>Delete</code>. No memento needed.'],
    real: ['Realization', 'Both commands implement ICommand, so History handles them the same way.'],
    recv: ['Receiver link', 'Each command holds the document it acts on.'],
    history: ['History', 'The <b>Invoker</b>. It runs commands and keeps two stacks. Undo pops from one and pushes to the other; a new command clears the redo stack.'],
    stacks: ['Two stacks', 'The undo stack and the redo stack hold command objects: the whole history is just a list of objects.'],
    replace: ['ReplaceAllCommand', 'A command whose inverse is <em>hard</em>: which letters were replaced, and where? So it takes a <b>Memento</b> before executing, and restores it on undo. It is the command <em>and</em> the caretaker.'],
    imem: ['IMemento', 'The narrow interface. The caretaker can store a memento and give it back, but cannot read or change it.'],
    before: ['before', 'The command keeps the snapshot taken just before it changed the document.'],
    snap: ['Snapshot', 'The wide interface, a private nested class. Only TextDocument sees its <code>Text</code>, so encapsulation is preserved: the GoF requirement for Memento.'],
    snapreal: ['Realization', 'Snapshot is an IMemento.'],
    creates: ['creates', '<code>Save()</code> creates the snapshot; <code>Restore()</code> reads it back.'],
    rule: ['The rule of thumb', 'Store parameters when the inverse is easy. Store a memento when it isn\u2019t. Many editors mix both, command by command.']
  };

  DPS.figures['combo-undo'] = [{ title: 'Undo and redo: commands that carry mementos', w: 880, h: 730, svg: svg.replace(/data-s="\d+"/g, ''), parts,
    caption: 'Command makes every action an object you can store and replay; Memento lets a command restore state it cannot compute backwards. The command is the memento\u2019s caretaker.' }];

  DPS.registerPattern({
    id: 'combo-undo', kind: 'combo', name: 'Command + Memento: undo and redo', section: 'gof', category: 'Combination',
    tagline: 'Commands remember what they did; mementos remember what was there.',
    combo: [
      { id: 'command', c: 'blue', job: 'Turns each user action into an object with Execute and Undo, kept on undo/redo stacks.' },
      { id: 'memento', c: 'amber', job: 'Snapshots state for the commands whose inverse is too hard to compute, without breaking encapsulation.' }
    ],
    learn: {
      intro: {
        text: `<p>Undo is the textbook reason for the <strong>Command</strong> pattern: if every action is an object, you can keep the objects in a stack and call <code>Undo</code> on them in reverse order. But Command leaves one question open: <em>how</em> does a command undo itself?</p>
<p>For some actions the inverse is obvious (insert \u2194 delete, move by +10 \u2194 move by \u221210). For others it is hard or impossible to compute: "replace all", "auto-format", "apply filter to image", "group these shapes and snap them to the grid". For those, the command takes a <strong>Memento</strong>, a snapshot of the receiver\u2019s state, before it runs, and restores it on undo. The GoF book names this exact collaboration in both chapters.</p>`,
        idea: 'Command decides when to undo; Memento decides how, whenever the inverse is not cheap.',
        why: [
          '<b>Command alone</b>: every command must compute its own inverse. For "replace all" you would have to record every position and every replaced string: complex and easy to get wrong.',
          '<b>Memento alone</b>: snapshot the whole document after every keystroke. Undo works, but memory grows fast and there is no notion of "what was done", so no labels like "Undo Replace all", no redo, no macro recording.',
          'Combined, each command picks the cheapest way to undo itself: parameters for simple actions, a snapshot for complex ones.'
        ]
      },
      roles: [
        ['TextDocument', [['command', 'Receiver'], ['memento', 'Originator']], 'Does the work, and creates/reads its own snapshots.'],
        ['ICommand', [['command', 'Command']], '<code>Execute</code> and <code>Undo</code>.'],
        ['InsertCommand', [['command', 'Concrete command']], 'Undoes by applying the inverse operation.'],
        ['ReplaceAllCommand', [['command', 'Concrete command'], ['memento', 'Caretaker']], 'Takes a snapshot before running; restores it on undo.'],
        ['History', [['command', 'Invoker']], 'Runs commands; manages the undo and redo stacks.'],
        ['IMemento / Snapshot', [['memento', 'Memento']], 'Opaque to everyone except the document.']
      ],
      interplay: `<p>The <strong>caretaker</strong> role moves into the command. In the plain Memento pattern a separate object keeps snapshots; here each complex command keeps exactly the snapshot it needs, so the history stack and the snapshots stay in sync automatically. Pop a command, and its memento goes with it.</p>
<p><strong>Encapsulation</strong> is the subtle part. The command stores the memento but must not read it, or it would depend on the document\u2019s internals. C# gives a clean solution: a public, empty <code>IMemento</code> interface (the "narrow" interface) and a <em>private nested</em> <code>Snapshot</code> class (the "wide" interface) that only TextDocument can see.</p>
<p><strong>Redo</strong> works by calling <code>Execute</code> again. For ReplaceAll that takes a fresh snapshot, which is correct: the state before redo is the state after the previous undo.</p>`,
      flowTitle: 'Undo after "replace all"',
      flow: [
        'The user types and inserts a comma: two InsertCommands on the undo stack.',
        'They run Replace All "o" \u2192 "0". The command saves a snapshot ("Hello, world"), then replaces.',
        '<b>Undo</b>: History pops ReplaceAllCommand, calls <code>Undo</code>, which restores the snapshot. The command moves to the redo stack.',
        '<b>Undo</b> again: the InsertCommand for "," deletes 1 character at position 5. No snapshot needed.',
        '<b>Redo</b>: the comma is inserted again. A new action now would clear the redo stack.'
      ],
      whenUse: [
        'An editor (text, drawing, spreadsheet, form designer) needs multi-level undo and redo.',
        'Some actions have simple inverses and others don\u2019t.',
        'You also want a history list ("Undo Replace all"), macros or audit logs: commands give you these for free.'
      ],
      whenNot: [
        'State is small and cheap to copy: an immutable state with a list of previous versions (Memento only) is simpler.',
        'Only one level of undo is needed: keep the previous value in a field.',
        'Every action has a trivial inverse: Command alone is enough.'
      ],
      mistakes: [
        '<b>A memento that exposes state.</b> A public record with all fields lets the command, or anyone, edit the snapshot. Keep it opaque.',
        '<b>Snapshotting after Execute.</b> The memento must capture the state <em>before</em> the change, or undo restores the wrong thing.',
        '<b>Forgetting to clear redo.</b> After undo, a new action must clear the redo stack; otherwise redo replays actions on a document that no longer matches.',
        '<b>Unbounded memory.</b> Big snapshots on a long history add up. Cap the stack, or store diffs instead of full copies.'
      ],
      dotnet: [
        '<b>WPF and .NET MAUI</b>: <code>ICommand</code> is the command half (without Undo); editors add an undo service on top.',
        '<b>Visual Studio\u2019s editor</b> exposes <code>ITextUndoHistory</code> and <code>ITextUndoTransaction</code>: commands grouped into undoable transactions.',
        '<b>Entity Framework Core</b>: the change tracker keeps original values (a memento per entity) so you can compare or reject changes.',
        'C# <b>records</b> with <code>with</code> expressions make immutable snapshots cheap to create.'
      ],
      senior: `<p>A senior developer looks at the cost of the inverse for each command, not at the pattern. They also ask about <em>granularity</em>: users expect "undo typing" to remove a word, not one letter, so commands are often merged (a composite or macro command). And they keep the memento opaque, because the day someone reads it from outside, the document\u2019s internal representation is frozen forever.</p>`,
      related: ['command', 'memento', 'composite', 'combo-tree-ops']
    },
    build: {
      intro: '<p>Start from the document and add undo in two layers: first commands with inverses, then mementos for the hard case.</p>',
      w: 880, h: 730, svg, code,
      steps: [
        { t: '<p><b>The receiver.</b> <code>TextDocument</code> can insert, delete and replace text. It knows nothing about undo yet.</p>', tags: ['doc'], k: ['doc'] },
        { t: '<p><b>Command.</b> Every action becomes an object with <code>Execute</code> and <code>Undo</code>.</p>', tags: ['icmd'], k: ['icmd'] },
        { t: '<p><b>An easy inverse.</b> <code>InsertCommand</code> remembers position and text; undo deletes exactly that.</p>', tags: ['insert'], k: ['insert', 'real', 'recv'] },
        { t: '<p><b>The invoker.</b> <code>History</code> runs commands and keeps undo and redo stacks.</p>', tags: ['history', 'run', 'undo', 'redo'], k: ['history', 'stacks'] },
        { t: '<p><b>A hard inverse.</b> Replace all could change any number of places. Recording them is fragile, so the command takes a snapshot first. The command becomes the Memento\u2019s caretaker.</p>', tags: ['replace', 'before', 'save'], k: ['replace', 'doc'] },
        { t: '<p><b>Keep the snapshot opaque.</b> The caretaker sees only <code>IMemento</code>; the private nested <code>Snapshot</code> is visible to TextDocument alone.</p>', tags: ['imem', 'snap', 'save'], k: ['imem', 'snap', 'snapreal', 'creates', 'before'] },
        { t: '<p><b>The rule.</b> Parameters when the inverse is cheap, a memento when it isn\u2019t. Run the program: undo restores the snapshot, then applies the inverse.</p>', tags: ['undo', 'redo'], k: ['rule'] }
      ]
    },
    quiz: [
      { q: 'Why does ReplaceAllCommand take a memento while InsertCommand does not?', options: ['Replace runs slower, so its result is cached for undo', 'Its inverse is hard to compute; Insert\'s is a Delete', 'Insert can never be undone', 'ICommand requires a memento for bulk edits'], answer: 1, explain: 'Use a memento when the inverse is not cheap.' },
      { q: 'Who is the caretaker of the memento in this compound?', options: ['TextDocument', 'The command that took it', 'The UI', 'The garbage collector'], answer: 1, explain: 'Each command keeps the snapshot it needs.' },
      { q: 'How does C# keep the memento opaque?', options: ['A public record with init-only properties', 'An empty public interface and a private nested class', 'An internal class in another assembly', 'A sealed class with a private constructor and public fields'], answer: 1, explain: 'Narrow interface outside, wide interface inside the originator.' },
      { q: 'After two undos, the user types a new character. What must happen to the redo stack?', options: ['Nothing', 'It must be cleared', 'It is replayed', 'It is merged into undo'], answer: 1, explain: 'A new action starts a new branch; the old redo actions no longer apply.' },
      { q: 'Which patterns are here?', code: 'public void Apply(Filter f)\n{\n    var before = _image.CreateSnapshot();\n    _history.Push(new Change(f.Name, () => _image.Restore(before)));\n    f.Run(_image);\n}', options: ['Command and Memento', 'Strategy and Observer', 'Decorator and Proxy', 'Builder only'], answer: 0, explain: 'A snapshot (Memento) is stored inside an undoable change object (Command).' },
      { q: 'When is Memento alone, without Command, a good choice?', options: ['When each action has a simple and exact inverse', 'When state is small and immutable, so copies are cheap', 'When you need macros made of many actions', 'When actions must be queued and replayed later'], answer: 1, explain: 'With small immutable state, a list of versions is the simplest undo.' }
    ]
  });
})();
