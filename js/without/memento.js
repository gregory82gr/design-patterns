DPS.patterns.memento.without = {
  title: 'Without the pattern',
  intro: `<p>Without Memento, the code that wants a checkpoint copies the object\u2019s data itself. For that, the object must expose all its fields, often with public setters so they can be written back. The object\u2019s state format is now known, and duplicated, by an outsider.</p>`,
  naive: {
    label: 'The page copies the fields',
    code: `
public sealed class InvoiceDraft // @draft
{
    public string Customer { get; set; } = ""; // public setters needed for "restore" // @public
    public List<Line> Lines { get; set; } = []; // @public
    public decimal Discount { get; set; } // @public
    public string Currency { get; set; } = "EUR"; // added later // @currency
}

public sealed class InvoiceEditorPage // @page
{
    private (string, List<Line>, decimal)? _checkpoint; // @page

    void SaveCheckpoint() => _checkpoint = (draft.Customer, draft.Lines, draft.Discount); // @save
    //                                    Currency forgotten; Lines NOT copied // @save-bug

    void Restore() // @restore
    {
        (draft.Customer, draft.Lines, draft.Discount) = _checkpoint!.Value; // @restore
    }
}`,
    uml: { width: 600, height: 200, nodes: [
      { id: 'page', x: 20, y: 20, w: 275, title: 'InvoiceEditorPage', fields: ['_checkpoint: (string, List, decimal)'] },
      { id: 'draft', x: 370, y: 20, w: 220, title: 'InvoiceDraft', fields: ['+ Customer { get; set; }', '+ Lines { get; set; }', '+ Discount { get; set; }', '+ Currency { get; set; }'] }
    ], edges: [
      { id: 'e1', from: 'page', to: 'draft', type: 'dep', label: 'reads & writes fields' }
    ] }
  },
  pattern: {
    label: 'With Memento',
    code: `
public sealed class InvoiceDraft // @draft
{
    private string _customer; private List<Line> _lines; private decimal _discount; private string _currency; // @private
    private sealed record Snapshot(/* all fields, copied */) : IMemento; // @snap
    public IMemento Save(string label) => new Snapshot(/* ... */); // @save
    public void Restore(IMemento m) { var s = (Snapshot)m; /* ... */ } // @restore
}

public sealed class InvoiceEditorPage // @page
{
    void SaveCheckpoint() => history.Push(draft.Save("checkpoint")); // @page
    void Restore() => draft.Restore(history.Pop()!); // @page
}`,
    uml: { width: 600, height: 220, nodes: [
      { id: 'page', x: 20, y: 20, w: 170, title: 'InvoiceEditorPage' },
      { id: 'history', x: 20, y: 130, w: 170, title: 'DraftHistory' },
      { id: 'draft', x: 270, y: 20, w: 170, title: 'InvoiceDraft', fields: ['- private fields'] },
      { id: 'iface', x: 270, y: 140, w: 170, kind: 'interface', stereo: 'interface', title: 'IMemento' },
      { id: 'snap', x: 470, y: 130, w: 110, stereo: 'private', title: 'Snapshot' }
    ], edges: [
      { id: 'e1', from: 'page', to: 'draft', type: 'assoc' },
      { id: 'e2', from: 'page', to: 'history', type: 'assoc' },
      { id: 'e3', from: 'history', to: 'iface', type: 'aggregate' },
      { id: 'e4', from: 'snap', to: 'iface', type: 'realize' },
      { id: 'e5', from: 'draft', to: 'snap', type: 'dep', label: 'creates' }
    ] }
  },
  scenarios: [
    {
      label: 'Add a Currency field to the draft',
      text: 'Invoices can now be in EUR or USD.',
      naive: { lines: ['currency', 'save-bug', 'restore'], nodes: ['draft', 'page'], verdict: 'err', result: 'The page\u2019s checkpoint tuple must be extended too. It wasn\u2019t, so restoring keeps the new currency with the old amounts.', metrics: { 'classes that know the state format': 2 } },
      pattern: { lines: ['private', 'snap'], nodes: ['draft', 'snap'], verdict: 'ok', result: 'Add the field to the draft and to its private <code>Snapshot</code>. The page and history are untouched.', metrics: { 'classes that know the state format': 1 } }
    },
    {
      label: 'Edit after saving a checkpoint',
      text: 'Save a checkpoint, add two lines, then restore.',
      naive: { lines: ['save', 'save-bug'], nodes: ['page'], verdict: 'err', result: 'The checkpoint stored a <em>reference</em> to the same <code>List&lt;Line&gt;</code>. Adding lines changed the "checkpoint" too, so restoring keeps the new lines.', metrics: { 'snapshot is independent': 'no' } },
      pattern: { lines: ['save', 'snap'], nodes: ['snap'], verdict: 'ok', result: 'The draft copies the list into an immutable snapshot. The checkpoint can\u2019t change after it is taken.', metrics: { 'snapshot is independent': 'yes' } }
    },
    {
      label: 'Protect invariants',
      text: 'Discount must be between 0 and 30%, enforced by the draft.',
      naive: { lines: ['public', 'restore'], nodes: ['draft'], verdict: 'warn', result: 'Public setters (needed for restore) let any code set <code>Discount = 80</code>, bypassing the rule.', metrics: { 'encapsulation': 'broken' } },
      pattern: { lines: ['private', 'restore'], nodes: ['draft'], verdict: 'ok', result: 'Fields stay private; only <code>ApplyDiscount</code> (validated) and <code>Restore</code> (from a snapshot the draft created) can change them.', metrics: { 'encapsulation': 'kept' } }
    }
  ],
  smells: [
    ['Inappropriate intimacy', 'An outside class reads and writes all of another class\u2019s data.'],
    ['Public setters for persistence', 'Fields are opened up only so that someone else can save and restore them.'],
    ['Shallow snapshots', 'Checkpoints that share mutable objects with the live state.']
  ],
  solid: [
    ['srp', 'restored', 'The draft owns its state format; the history owns storage of snapshots; the page owns the UI.'],
    ['ocp', 'supports', 'The state can evolve without changing the caretaker.'],
    ['dip', 'supports', 'The caretaker depends on <code>IMemento</code>, not on the draft\u2019s fields.']
  ],
  takeaway: '<p>The question Memento answers is "who is allowed to know what my state looks like?" The answer is: only me. Everyone else gets sealed snapshots.</p>'
};
