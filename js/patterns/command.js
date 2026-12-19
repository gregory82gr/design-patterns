(function () {
  const h = DPS.h;
  const CMDS = {
    hello: { label: 'Type "Hello "', cls: 'InsertTextCommand', arg: '"Hello "', tag: 'insert' },
    world: { label: 'Type "world"', cls: 'InsertTextCommand', arg: '"world"', tag: 'insert' },
    upper: { label: 'UPPERCASE all', cls: 'UppercaseCommand', arg: '', tag: 'upper' },
    del: { label: 'Delete last 3 chars', cls: 'DeleteCommand', arg: '3', tag: 'delete' }
  };
  const apply = (text, k) => k === 'hello' ? text + 'Hello ' : k === 'world' ? text + 'world' : k === 'upper' ? text.toUpperCase() : text.slice(0, Math.max(0, text.length - 3));
  const short = (s, n) => (s.length > n ? s.slice(0, n - 1) + '\u2026' : s);

  DPS.registerPattern({
    id: 'command',
    name: 'Command',
    section: 'gof',
    category: 'Behavioral',
    tagline: 'Turn a request into an object that can be stored, queued, logged and undone.',
    learn: {
      intro: {
        text: `<p>Command is a behavioral pattern that turns an <em>action</em> into an <em>object</em>. Normally a request is a method call: it happens and is gone. When the request is an object (<code>InsertTextCommand("Hello")</code>), it can be stored in a list, put on a queue, sent over the network, logged, retried later, and, if it remembers enough, <strong>undone</strong>.</p><p>The pattern separates three roles. The <strong>invoker</strong> (a button, a menu, a job scheduler) knows only that it holds something with <code>Execute()</code>. The <strong>command</strong> knows <em>what</em> to do and on which object. The <strong>receiver</strong> (the document) knows <em>how</em> to do the real work. The invoker is completely decoupled from the operation: the same toolbar can trigger any command, and the same command can be triggered from a button, a keyboard shortcut or a macro.</p><p>Undo/redo is the classic application: the invoker keeps a <em>history stack</em> of executed commands, and each command implements <code>Undo()</code> using state it saved during <code>Execute()</code>. The same idea, at larger scale, powers job queues, transactional outboxes and event-sourced systems, where every change is a recorded object.</p>`,
        idea: 'Represent each request as an object with Execute (and optionally Undo), so the code that triggers requests never needs to know what they do.',
        how: ['Declare an ICommand interface with Execute() (and Undo() if needed).', 'Write one class per operation; give it the receiver and the parameters it needs.', 'In Execute(), call the receiver and save whatever is needed to undo.', 'Let the invoker execute commands and keep a history for undo/redo, logging or queuing.'],
        principles: ['Decoupling sender from receiver', 'Single Responsibility', 'Open/Closed Principle']
      },
      exampleTitle: 'Undo and redo in a text editor',
      problem: `<p>An editor has buttons and keyboard shortcuts for typing, deleting and changing case. Users expect <kbd>Ctrl+Z</kbd> and <kbd>Ctrl+Y</kbd>. If each button handler edits the document directly, there is no record of what happened, so nothing can be reversed, and the same operation is duplicated between the button, the shortcut and the menu.</p>`,
      solution: `<p>Each operation becomes a class implementing <code>ICommand</code>: <code>InsertTextCommand</code>, <code>DeleteCommand</code>, <code>UppercaseCommand</code>. A <code>CommandManager</code> (invoker) executes commands and pushes them on an <em>undo stack</em>. <code>Undo()</code> pops the last command, calls its <code>Undo()</code>, and moves it to a <em>redo stack</em>. Buttons and shortcuts just create commands and hand them to the manager.</p>`,
      analogy: 'A restaurant order slip. The waiter (invoker) writes your request on a slip (command) and puts it on the rail; the cook (receiver) executes it. Slips can be queued, reordered, or torn up before cooking.',
      participants: [
        ['Command (ICommand)', 'Declares Execute() and Undo().'],
        ['ConcreteCommand (InsertTextCommand, DeleteCommand, UppercaseCommand)', 'Binds a receiver and parameters; saves state for undo.'],
        ['Receiver (Document)', 'Knows how to perform the actual work.'],
        ['Invoker (CommandManager)', 'Executes commands and keeps the history.'],
        ['Client (EditorWindow)', 'Creates concrete commands and passes them to the invoker.']
      ],
      whenUse: [
        'You need undo/redo, or an audit log of operations.',
        'Operations must be queued, scheduled, retried or executed remotely.',
        'UI elements (buttons, shortcuts, menus) should trigger operations without knowing them.'
      ],
      whenNot: [
        'Operations are simple, immediate and never need to be stored or reversed: a method call or a delegate is enough.',
        'Undo is required but commands cannot capture enough state (consider Memento for whole-state snapshots).',
        'Every command would just forward to one method with no extra value.'
      ],
      dotnet: [
        'WPF/MAUI <code>ICommand</code> (<code>Execute</code>, <code>CanExecute</code>) binds buttons to view-model commands; CommunityToolkit.Mvvm generates them with <code>[RelayCommand]</code>.',
        'CQRS command handlers (e.g. MediatR <code>IRequest</code>) model each write operation as a command object.',
        'Background job libraries (Hangfire, Quartz.NET) and message queues store commands to execute later.',
        'An <code>Action</code> delegate is the lightest form of a command when undo and metadata aren\u2019t needed.'
      ],
      pros: ['Invokers are decoupled from operations.', 'Undo/redo, macros, logging and queuing become possible.', 'New commands are new classes (OCP).'],
      cons: ['Many small classes.', 'Undo can be hard for operations with side effects outside the receiver (e-mails sent).'],
      related: ['memento', 'chain-of-responsibility', 'composite', 'strategy', 'observer']
    },
    principle: {
      uml: {
        width: 760, height: 310,
        nodes: [
          { id: 'client', x: 20, y: 200, w: 120, title: 'Client' },
          { id: 'invoker', x: 20, y: 20, w: 200, title: 'Invoker', fields: ['- command: Command'], methods: ['+ ExecuteCommand()'] },
          { id: 'command', x: 310, y: 20, w: 190, kind: 'interface', stereo: 'interface', title: 'Command', methods: ['+ Execute()', '+ Undo()'] },
          { id: 'concrete', x: 310, y: 200, w: 190, title: 'ConcreteCommand', fields: ['- state'], methods: ['+ Execute()', '+ Undo()'] },
          { id: 'receiver', x: 580, y: 210, w: 160, title: 'Receiver', methods: ['+ Action()'] }
        ],
        edges: [
          { id: 'e1', from: 'invoker', to: 'command', type: 'aggregate' },
          { id: 'e2', from: 'concrete', to: 'command', type: 'realize' },
          { id: 'e3', from: 'concrete', to: 'receiver', type: 'assoc', label: 'receiver' },
          { id: 'e4', from: 'client', to: 'concrete', type: 'dep', label: '\u00ABcreates\u00BB' },
          { id: 'e5', from: 'client', to: 'receiver', type: 'dep', via: [[80, 290], [660, 290]] }
        ],
        notes: [{ x: 540, y: 40, w: 200, text: 'Execute():\n  receiver.Action()' }]
      },
      map: [['command', 'Command', 'ICommand'], ['concrete', 'ConcreteCommand', 'InsertTextCommand, DeleteCommand, UppercaseCommand'], ['receiver', 'Receiver', 'Document'], ['invoker', 'Invoker', 'CommandManager (undo/redo stacks)'], ['client', 'Client', 'EditorWindow (buttons, shortcuts)']]
    },
    labIntro: 'Run a few editing commands, then press <b>Undo</b> and <b>Redo</b>. Watch the commands move between the two stacks while the document changes. Each command remembers just enough to reverse itself.',
    uml: {
      width: 900, height: 390,
      nodes: [
        { id: 'client', x: 20, y: 20, w: 170, title: 'EditorWindow', methods: ['+ OnButton(...)', '+ OnCtrlZ()'] },
        { id: 'invoker', x: 250, y: 20, w: 270, title: 'CommandManager', fields: ['- _undo: Stack<ICommand>', '- _redo: Stack<ICommand>'], methods: ['+ Execute(cmd)', '+ Undo()', '+ Redo()'] },
        { id: 'iface', x: 600, y: 20, w: 200, kind: 'interface', stereo: 'interface', title: 'ICommand', methods: ['+ Execute()', '+ Undo()'] },
        { id: 'insert', x: 240, y: 250, w: 200, title: 'InsertTextCommand', fields: ['- _text: string'] },
        { id: 'delete', x: 450, y: 250, w: 200, title: 'DeleteCommand', fields: ['- _count: int', '- _removed: string?'] },
        { id: 'upper', x: 660, y: 250, w: 220, title: 'UppercaseCommand', fields: ['- _before: string?'] },
        { id: 'doc', x: 20, y: 250, w: 190, title: 'Document', fields: ['+ Text: string'], methods: ['+ Insert(s)', '+ Remove(n): string'] }
      ],
      edges: [
        { id: 'e-client', from: 'client', to: 'invoker', type: 'assoc' },
        { id: 'e-history', from: 'invoker', to: 'iface', type: 'aggregate', label: 'history' },
        { id: 'r-insert', from: 'insert', to: 'iface', type: 'realize', via: [[340, 210], [700, 210]] },
        { id: 'r-delete', from: 'delete', to: 'iface', type: 'realize', via: [[550, 210], [700, 210]] },
        { id: 'r-upper', from: 'upper', to: 'iface', type: 'realize', via: [[770, 210], [700, 210]] },
        { id: 'e-doc', from: 'insert', to: 'doc', type: 'assoc', label: 'receiver' }
      ]
    },
    initState: () => ({ text: '', undo: [], redo: [] }),
    layoutStates: [{ text: 'HELLO WORLD', undo: [['hello', ''], ['world', 'Hello '], ['upper', 'Hello world'], ['del', 'HELLO WORLD'], ['hello', 'x']], redo: [['world', 'a'], ['upper', 'b']] }],
    code: () => `
public interface ICommand // @iface
{
    void Execute(); // @iface
    void Undo(); // @iface
}

// Receiver: knows how to do the real work
public sealed class Document // @doc
{
    public string Text { get; private set; } = ""; // @doc
    public void Insert(string s) => Text += s; // @doc-insert
    public string Remove(int n) { var cut = Text[^Math.Min(n, Text.Length)..]; Text = Text[..^cut.Length]; return cut; } // @doc-remove
    public void Replace(string s) => Text = s; // @doc-replace
}

public sealed class InsertTextCommand(Document doc, string text) : ICommand // @insert
{
    public void Execute() => doc.Insert(text); // @insert-exec
    public void Undo() => doc.Remove(text.Length); // @insert-undo
}

public sealed class DeleteCommand(Document doc, int count) : ICommand // @delete
{
    private string? _removed;                          // saved for undo // @delete
    public void Execute() => _removed = doc.Remove(count); // @delete-exec
    public void Undo() => doc.Insert(_removed!); // @delete-undo
}

public sealed class UppercaseCommand(Document doc) : ICommand // @upper
{
    private string? _before;                           // saved for undo // @upper
    public void Execute() { _before = doc.Text; doc.Replace(doc.Text.ToUpperInvariant()); } // @upper-exec
    public void Undo() => doc.Replace(_before!); // @upper-undo
}

// Invoker: executes and remembers; knows nothing about editing
public sealed class CommandManager // @invoker
{
    private readonly Stack<ICommand> _undo = new(), _redo = new(); // @stacks

    public void Execute(ICommand cmd) { cmd.Execute(); _undo.Push(cmd); _redo.Clear(); } // @exec
    public void Undo() { if (_undo.TryPop(out var c)) { c.Undo(); _redo.Push(c); } } // @undo
    public void Redo() { if (_redo.TryPop(out var c)) { c.Execute(); _undo.Push(c); } } // @redo
}

// Client: buttons and shortcuts only create commands
manager.Execute(new InsertTextCommand(doc, "Hello ")); // @client
manager.Undo();   // Ctrl+Z // @client-undo
manager.Redo();   // Ctrl+Y // @client-redo`,
    runtime: st => {
      const objs = [
        { id: 'client', x: 15, y: 15, w: 150, label: ': EditorWindow' },
        { id: 'invoker', x: 215, y: 15, w: 200, label: ': CommandManager', sub: `undo ${st.undo.length} \u00B7 redo ${st.redo.length}`, cls: 'core' },
        { id: 'doc', x: 480, y: 15, w: 230, label: ': Document', sub: `"${short(st.text, 24)}"`, cls: 'active' }
      ];
      const links = [{ id: 'l-client', from: 'client', to: 'invoker' }];
      const stack = (arr, x, prefix, title) => {
        objs.push({ id: prefix + 'title', x, y: 100, w: 200, h: 26, label: title, cls: 'ghost' });
        arr.slice(-4).forEach((c, i, a) => {
          const idx = arr.length - a.length + i;
          objs.push({ id: prefix + idx, x, y: 300 - (i + 1) * 40, w: 200, h: 34, label: `${CMDS[c[0]].cls.replace('Command', '')}${CMDS[c[0]].arg ? `(${CMDS[c[0]].arg})` : ''}`, cls: i === a.length - 1 ? 'active' : '' });
        });
      };
      stack(st.undo, 215, 'u', 'undo stack (top \u2191)');
      stack(st.redo, 480, 'r', 'redo stack (top \u2191)');
      if (st.undo.length) links.push({ id: 'l-top', from: 'invoker', to: 'u' + (st.undo.length - 1), type: 'aggregate', via: [[180, 41], [180, 300 - Math.min(4, st.undo.length) * 40 + 17]] });
      return { width: 730, height: 305, objects: objs, links };
    },
    controls: api => h('div', { class: 'ctl-row' },
      h('div', { class: 'ctl ctl-actions' },
        ...Object.keys(CMDS).map(k => h('button', { class: 'btn', onclick: () => api.run('exec', k) }, CMDS[k].label)),
        h('button', { class: 'btn btn-primary', onclick: () => api.run('undo') }, '\u21B6 Undo'),
        h('button', { class: 'btn btn-primary', onclick: () => api.run('redo') }, '\u21B7 Redo'))),
    actions: {
      exec: (st, k) => {
        const c = CMDS[k];
        const after = apply(st.text, k);
        const top = 'u' + st.undo.length;
        return [
          { text: `The button creates <code>new ${c.cls}(doc${c.arg ? ', ' + c.arg : ''})</code> and hands it to the manager. The button doesn\u2019t know how to edit text.`,
            lines: ['client', 'exec'], uml: { nodes: ['client', 'invoker', c.tag], edges: ['e-client'] }, rt: { objects: ['client', 'invoker'], links: ['l-client'] },
            msg: { from: 'client', to: 'invoker', label: `Execute(${c.cls.replace('Command', '')})` } },
          { text: `The manager calls <code>cmd.Execute()</code>; the command calls the receiver.${k === 'upper' ? ' It first saves the current text in <code>_before</code>, so it can be undone.' : k === 'del' ? ' It saves the removed characters in <code>_removed</code>.' : ''}`,
            lines: [c.tag + '-exec', k === 'upper' ? 'doc-replace' : k === 'del' ? 'doc-remove' : 'doc-insert'], uml: { nodes: [c.tag, 'doc'], edges: ['e-doc', 'r-' + c.tag] }, rt: { objects: ['invoker', 'doc'] },
            msg: { from: 'invoker', to: 'doc', label: 'Execute()' }, after: x => { x.text = after; }, log: `Text: "${after}"` },
          { text: 'The command is pushed on the undo stack, and the redo stack is cleared (a new action invalidates the redo history).',
            lines: ['exec', 'stacks'], uml: { nodes: ['invoker'], edges: ['e-history'] }, rt: { objects: ['invoker'] },
            after: x => { x.undo.push([k, st.text]); x.redo = []; } , log: { text: `undo: ${st.undo.length + 1}, redo: 0`, kind: 'info' } }
        ].map((s, i) => (i === 2 ? Object.assign(s, { rt: { objects: ['invoker', top] } }) : s));
      },
      undo: st => {
        if (!st.undo.length) return [{ text: 'Nothing to undo.', lines: ['undo'], uml: { nodes: ['invoker'] }, rt: { objects: ['invoker'] }, log: { text: 'nothing to undo', kind: 'warn' } }];
        const [k, before] = st.undo[st.undo.length - 1];
        const c = CMDS[k];
        const ri = 'r' + st.redo.length;
        return [
          { text: `<kbd>Ctrl+Z</kbd>: the manager pops <code>${c.cls}</code> from the undo stack.`, lines: ['client-undo', 'undo'], uml: { nodes: ['client', 'invoker'], edges: ['e-client', 'e-history'] }, rt: { objects: ['invoker', 'u' + (st.undo.length - 1)] },
            msg: { from: 'client', to: 'invoker', label: 'Undo()' } },
          { text: `It calls <code>Undo()</code> on the command, which reverses exactly what it did, using the state it saved: ${k === 'upper' ? 'the original text' : k === 'del' ? 'the removed characters' : 'the length of the inserted text'}.`,
            lines: [c.tag + '-undo', 'undo'], uml: { nodes: [c.tag, 'doc'], edges: ['e-doc'] }, rt: { objects: ['invoker', 'doc'] },
            msg: { from: 'invoker', to: 'doc', label: 'Undo()', kind: 'return' }, after: x => { x.text = before; }, log: `Text: "${before}"` },
          { text: 'The command moves to the redo stack, ready for <kbd>Ctrl+Y</kbd>.', lines: ['undo', 'stacks'], uml: { nodes: ['invoker'] }, rt: { objects: ['invoker', ri] },
            after: x => { x.redo.push(x.undo.pop()); }, log: { text: `undo: ${st.undo.length - 1}, redo: ${st.redo.length + 1}`, kind: 'info' } }
        ];
      },
      redo: st => {
        if (!st.redo.length) return [{ text: 'Nothing to redo.', lines: ['redo'], uml: { nodes: ['invoker'] }, rt: { objects: ['invoker'] }, log: { text: 'nothing to redo', kind: 'warn' } }];
        const [k] = st.redo[st.redo.length - 1];
        const c = CMDS[k];
        const after = apply(st.text, k);
        return [
          { text: `<kbd>Ctrl+Y</kbd>: the manager pops <code>${c.cls}</code> from the redo stack and calls <code>Execute()</code> again.`, lines: ['client-redo', 'redo', c.tag + '-exec'], uml: { nodes: ['invoker', c.tag, 'doc'] }, rt: { objects: ['invoker', 'doc', 'r' + (st.redo.length - 1)] },
            msg: { from: 'invoker', to: 'doc', label: 'Execute()' }, after: x => { x.text = after; }, log: `Text: "${after}"` },
          { text: 'It goes back on the undo stack. The same object has now been executed, undone and executed again.', lines: ['redo', 'stacks'], uml: { nodes: ['invoker'] }, rt: { objects: ['invoker', 'u' + st.undo.length] },
            after: x => { const e = x.redo.pop(); x.undo.push([e[0], st.text]); }, log: { text: `undo: ${st.undo.length + 1}, redo: ${st.redo.length - 1}`, kind: 'info' } }
        ];
      }
    },
    quiz: [
      { q: 'What does the invoker know about a command?', options: ['The receiver and the methods it will call', 'Only that it has Execute() (and Undo())', 'The command\'s concrete class', 'The parameters of each command'], answer: 1, explain: 'That is the decoupling: the toolbar can trigger any command.' },
      { q: 'Why does UppercaseCommand save _before?', options: ['To log the text before the change', 'Uppercase can\'t be reversed from the result alone', 'To make Execute faster when it runs a second time', 'Because every command must store state'], answer: 1, explain: 'Commands save whatever they need to reverse their own effect.' },
      { q: 'What happens to the redo stack when a new command is executed?', options: ['Nothing', 'It is cleared', 'It is executed', 'It is merged with undo'], answer: 1, explain: 'A new action creates a new timeline; the old redo history no longer applies.' },
      { q: 'Which .NET interface is a direct Command pattern application?', options: ['System.Windows.Input.ICommand', 'IDisposable', 'System.IObservable<T>', 'System.IAsyncDisposable'], answer: 0, explain: 'Buttons bind to ICommand; the view model supplies Execute and CanExecute.' },
      { q: 'Command vs Strategy?', options: ['A strategy can be undone; a command cannot be undone', 'A command is a request (queued, undone); a strategy an algorithm', 'A command is chosen by the context; a strategy by the invoker', 'They differ only in naming and folder structure'], answer: 1, explain: 'Both are objects with a method, but their roles differ.' }
    ]
  });
})();
