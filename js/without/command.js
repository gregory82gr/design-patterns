DPS.patterns.command.without = {
  title: 'Without the pattern',
  intro: `<p>Without Command, each UI element edits the document directly in its event handler. That is the simplest thing that works, until someone asks for undo, a macro recorder, or the same action from a keyboard shortcut. Actions that are only method calls leave no trace, so there is nothing to reverse, replay or queue.</p>`,
  naive: {
    label: 'Handlers edit the document',
    code: `
public sealed class EditorWindow(Document doc) // @window
{
    void OnInsertClicked(string s) => doc.Insert(s); // @insert
    void OnDeleteClicked() => doc.Remove(3); // what was removed? lost // @delete
    void OnUppercaseClicked() => doc.Replace(doc.Text.ToUpperInvariant()); // original lost // @upper

    void OnCtrlShiftU() => doc.Replace(doc.Text.ToUpperInvariant()); // duplicated // @shortcut

    void OnCtrlZ() // @undo
    {
        // ??? which operation was last, and what did the text look like before it? // @undo
        // Common hack: save a full copy of the document before EVERY action. // @snapshot
    }
}`,
    uml: { width: 600, height: 220, nodes: [
      { id: 'window', x: 20, y: 20, w: 230, title: 'EditorWindow', methods: ['OnInsertClicked', 'OnDeleteClicked', 'OnUppercaseClicked', 'OnCtrlShiftU', 'OnCtrlZ  ???'] },
      { id: 'doc', x: 370, y: 40, w: 190, title: 'Document', fields: ['Text'] },
      { id: 'macro', x: 370, y: 150, w: 190, opt: true, title: 'MacroRecorder' }
    ], edges: [
      { id: 'e1', from: 'window', to: 'doc', type: 'dep', label: 'edits directly' },
      { id: 'e2', from: 'macro', to: 'window', type: 'dep', label: '???' }
    ] }
  },
  pattern: {
    label: 'With Command',
    code: `
public interface ICommand { void Execute(); void Undo(); } // @iface

public sealed class InsertTextCommand(Document d, string s) : ICommand { /* Insert / Remove(s.Length) */ } // @insert
public sealed class DeleteCommand(Document d, int n) : ICommand { /* saves _removed */ } // @delete
public sealed class UppercaseCommand(Document d) : ICommand { /* saves _before */ } // @upper

public sealed class CommandManager // @invoker
{
    public void Execute(ICommand c) { c.Execute(); _undo.Push(c); _redo.Clear(); } // @invoker
    public void Undo() { /* pop, Undo, push to redo */ } // @undo
}

// buttons AND shortcuts: // @window
void OnUppercaseClicked() => manager.Execute(new UppercaseCommand(doc)); // @window
void OnCtrlShiftU() => manager.Execute(new UppercaseCommand(doc)); // @window`,
    uml: { width: 620, height: 260, nodes: [
      { id: 'window', x: 20, y: 20, w: 160, title: 'EditorWindow' },
      { id: 'invoker', x: 220, y: 20, w: 170, title: 'CommandManager' },
      { id: 'iface', x: 430, y: 20, w: 160, kind: 'interface', stereo: 'interface', title: 'ICommand' },
      { id: 'insert', x: 220, y: 160, w: 120, title: 'Insert' },
      { id: 'delete', x: 350, y: 160, w: 120, title: 'Delete' },
      { id: 'upper', x: 480, y: 160, w: 120, title: 'Uppercase' },
      { id: 'doc', x: 20, y: 160, w: 160, title: 'Document' },
      { id: 'macro', x: 20, y: 90, w: 160, opt: true, title: 'MacroCommand' }
    ], edges: [
      { id: 'e1', from: 'window', to: 'invoker', type: 'assoc' },
      { id: 'e2', from: 'invoker', to: 'iface', type: 'aggregate', label: 'history' },
      { id: 'r1', from: 'insert', to: 'iface', type: 'realize', via: [[280, 125], [510, 125]] },
      { id: 'r2', from: 'delete', to: 'iface', type: 'realize', via: [[410, 125], [510, 125]] },
      { id: 'r3', from: 'upper', to: 'iface', type: 'realize', via: [[540, 125], [510, 125]] },
      { id: 'd1', from: 'insert', to: 'doc', type: 'assoc' },
      { id: 'm1', from: 'macro', to: 'iface', type: 'realize', via: [[200, 110], [200, 75], [480, 75]] }
    ] }
  },
  scenarios: [
    {
      label: 'Add undo / redo',
      text: 'Users want Ctrl+Z and Ctrl+Y for every editing action.',
      naive: { lines: ['undo', 'snapshot', 'delete', 'upper'], nodes: ['window'], verdict: 'err', result: 'Nothing records what happened. The usual workaround is a full document copy before every keystroke: memory grows with document size \u00D7 history length, and it still can\u2019t undo actions outside the document.', metrics: { 'what is stored per action': 'whole document' } },
      pattern: { lines: ['iface', 'invoker', 'undo'], nodes: ['invoker', 'iface'], verdict: 'ok', result: 'Each command stores only what it needs (a few characters), and the manager keeps two stacks.', metrics: { 'what is stored per action': 'minimal delta' } }
    },
    {
      label: 'Same action from a shortcut',
      text: 'Ctrl+Shift+U should do exactly what the Uppercase button does.',
      naive: { lines: ['upper', 'shortcut'], nodes: ['window'], verdict: 'warn', result: 'The logic is copied into a second handler. Fix a bug in one and the other stays broken.', metrics: { 'copies of the action': 2 } },
      pattern: { lines: ['window', 'upper'], nodes: ['upper'], verdict: 'ok', result: 'Both handlers create the same command object.', metrics: { 'copies of the action': 1 } }
    },
    {
      label: 'Record and replay macros',
      text: 'Power users want to record a sequence of actions and replay it on another document.',
      naive: { lines: ['window'], nodes: ['window'], show: ['macro'], verdict: 'err', result: 'Actions are method calls that vanish after they run. There is nothing to record.', metrics: { 'feasible': 'no' } },
      pattern: { lines: ['iface'], nodes: ['iface'], show: ['macro'], verdict: 'ok', result: 'A <code>MacroCommand</code> is a list of commands that is itself an <code>ICommand</code> (Command + Composite). Undo works for whole macros.', added: `public sealed class MacroCommand(IReadOnlyList<ICommand> steps) : ICommand
{
    public void Execute() { foreach (var s in steps) s.Execute(); }
    public void Undo() { for (int i = steps.Count - 1; i >= 0; i--) steps[i].Undo(); }
}`, metrics: { 'feasible': 'yes' } }
    }
  ],
  smells: [
    ['Logic in event handlers', 'Business operations live in UI callbacks and are duplicated between triggers.'],
    ['No record of operations', 'Without operation objects, history, audit and replay are impossible.'],
    ['Snapshot-everything undo', 'Copying the whole state before each action is a symptom of missing commands.']
  ],
  solid: [
    ['srp', 'restored', 'The window handles input; each command owns one operation and its reversal; the manager owns history.'],
    ['ocp', 'restored', 'New operations are new command classes; the invoker never changes.'],
    ['dip', 'restored', 'The invoker depends on <code>ICommand</code>, not on editing code.'],
    ['lsp', 'tension', 'Every command must honor "Undo reverses Execute". A command that cannot be undone should say so (e.g. a <code>CanUndo</code> flag) instead of silently doing nothing.']
  ],
  takeaway: '<p>Once an action is an object, you can do with it everything you can do with data: store it, send it, reverse it, replay it. That is why Command is the foundation of undo, job queues and event-driven systems.</p>'
};
