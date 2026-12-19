(function () {
  const h = DPS.h;
  const CUSTOMERS = ['Maria P.', 'Acme S.A.', 'Kostas D.'];
  const desc = s => `${s.customer} \u00B7 ${s.lines} line${s.lines === 1 ? '' : 's'} \u00B7 ${s.discount}% off`;

  DPS.registerPattern({
    id: 'memento',
    name: 'Memento',
    section: 'gof',
    category: 'Behavioral',
    tagline: 'Capture and restore an object\u2019s state without exposing its internals.',
    learn: {
      intro: {
        text: `<p>Memento is a behavioral pattern for <strong>snapshots</strong>: saving an object\u2019s state so it can be restored later (undo, "discard changes", checkpoints, rollback after a failed operation). The challenge is not copying the data; it is copying it <em>without breaking encapsulation</em>. If the code that stores snapshots must read and write the object\u2019s private fields, those fields are no longer private.</p><p>The pattern assigns three roles. The <strong>originator</strong> (the invoice draft) creates a <strong>memento</strong> containing its own internal state, and later restores itself from one. The <strong>caretaker</strong> (the history) keeps mementos and decides <em>when</em> to save and restore, but treats them as opaque tokens: it cannot look inside or modify them. Only the originator understands a memento.</p><p>In C#, a nested private class or an immutable <code>record</code> with internal members works well as a memento, and records make snapshots naturally immutable. Memento is often paired with Command: commands describe <em>how</em> to undo a change, mementos store <em>what</em> the state was.</p>`,
        idea: 'Let the object itself produce an opaque, immutable snapshot of its state, and let others store that snapshot without being able to read it.',
        how: ['Give the originator a Save() method that returns a memento with its current state.', 'Make the memento immutable and opaque to everyone but the originator (private nested type or internal members).', 'Give the originator a Restore(memento) method.', 'Let a caretaker store mementos (stack, list, dictionary) and call Restore when needed.'],
        principles: ['Encapsulation', 'Immutability', 'Separation of concerns']
      },
      exampleTitle: 'Checkpoints in an invoice editor',
      problem: `<p>An accountant edits a draft invoice: changes the customer, adds lines, tries a discount. They want to save a checkpoint before experimenting and go back to it with one click. The first implementation let the editor page copy <code>draft.Customer</code>, <code>draft.Lines</code> and <code>draft.Discount</code> into its own variables. Then a <code>Currency</code> field was added to the draft, the page wasn\u2019t updated, and restoring a checkpoint silently kept the wrong currency.</p>`,
      solution: `<p><code>InvoiceDraft</code> (originator) gets <code>Save()</code>, which returns an <code>IMemento</code> wrapping a private snapshot record, and <code>Restore(IMemento)</code>. <code>DraftHistory</code> (caretaker) keeps a stack of <code>IMemento</code> objects but can only see their label and timestamp. When a field is added to the draft, only the draft\u2019s own snapshot changes; the history and the page don\u2019t.</p>`,
      analogy: 'A game save file. The game writes it and reads it; you can copy, rename or delete the file, but you can\u2019t meaningfully edit what is inside.',
      participants: [
        ['Originator (InvoiceDraft)', 'Creates mementos of its own state and restores itself from them.'],
        ['Memento (IMemento / DraftSnapshot)', 'An immutable, opaque snapshot of the originator\u2019s state.'],
        ['Caretaker (DraftHistory)', 'Stores mementos and decides when to save or restore; never inspects them.']
      ],
      whenUse: [
        'You need snapshots for undo, checkpoints or rollback.',
        'Direct access to the object\u2019s fields would break its encapsulation.',
        'The state is small enough (or can be shared/compacted) to store several copies.'
      ],
      whenNot: [
        'The state is huge and changes are small: store commands or diffs instead.',
        'The object is already immutable: keep references to old versions; they are their own mementos.',
        'The state includes external resources (open files, connections) that cannot be snapshotted.'
      ],
      dotnet: [
        'Immutable <code>record</code> types make cheap, safe snapshots; <code>with</code> creates modified copies.',
        'Immutable collections (<code>ImmutableList&lt;T&gt;</code>) share structure between versions, so many snapshots are cheap.',
        'EF Core\u2019s change tracker keeps original values (<code>entry.OriginalValues</code>) and can reset entities to them.',
        'Event sourcing stores the events; periodic <em>snapshots</em> of aggregates are mementos for fast rebuilding.'
      ],
      pros: ['Snapshots without exposing internals.', 'The originator stays the only owner of its state format.', 'Simple undo/checkpoint support.'],
      cons: ['Memory use if snapshots are large or frequent.', 'Caretakers must manage the lifetime of mementos (limit history size).'],
      related: ['command', 'iterator', 'prototype', 'state']
    },
    principle: {
      uml: {
        width: 720, height: 270,
        nodes: [
          { id: 'originator', x: 20, y: 20, w: 240, title: 'Originator', fields: ['- state'], methods: ['+ Save(): Memento', '+ Restore(m: Memento)'] },
          { id: 'memento', x: 330, y: 30, w: 170, title: 'Memento', fields: ['- state'], methods: ['~ GetState()'] },
          { id: 'caretaker', x: 560, y: 20, w: 140, title: 'Caretaker', fields: ['- history'] }
        ],
        edges: [
          { id: 'e1', from: 'originator', to: 'memento', type: 'dep', label: 'creates' },
          { id: 'e2', from: 'caretaker', to: 'memento', type: 'aggregate', label: 'stores' }
        ],
        notes: [{ x: 20, y: 160, w: 300, text: 'Save(): return new Memento(state)\nRestore(m): state = m.GetState()' }, { x: 380, y: 160, w: 320, text: 'The caretaker keeps mementos but\ncannot read or change their state.' }]
      },
      map: [['originator', 'Originator', 'InvoiceDraft'], ['memento', 'Memento', 'IMemento (private DraftSnapshot record)'], ['caretaker', 'Caretaker', 'DraftHistory']]
    },
    labIntro: 'Edit the draft, press <b>Save checkpoint</b>, edit some more, then <b>Restore last checkpoint</b>. The history holds sealed snapshots: it can show their label and time, but only the draft can open them.',
    uml: {
      width: 900, height: 350,
      nodes: [
        { id: 'page', x: 20, y: 20, w: 170, title: 'InvoiceEditorPage' },
        { id: 'draft', x: 260, y: 20, w: 290, title: 'InvoiceDraft', fields: ['- _customer: string', '- _lines: List<Line>', '- _discount: decimal'], methods: ['+ Save(label): IMemento', '+ Restore(m: IMemento)'] },
        { id: 'iface', x: 640, y: 20, w: 230, kind: 'interface', stereo: 'interface', title: 'IMemento', methods: ['+ Label: string', '+ CreatedAt: DateTime'] },
        { id: 'snap', x: 600, y: 200, w: 280, stereo: 'private nested record', title: 'InvoiceDraft.Snapshot', fields: ['Customer, Lines, Discount', '(immutable copy)'] },
        { id: 'history', x: 20, y: 220, w: 280, title: 'DraftHistory', fields: ['- _stack: Stack<IMemento>'], methods: ['+ Push(m)', '+ Pop(): IMemento'] }
      ],
      edges: [
        { id: 'e-page', from: 'page', to: 'draft', type: 'assoc' },
        { id: 'e-page-h', from: 'page', to: 'history', type: 'assoc' },
        { id: 'e-create', from: 'draft', to: 'snap', type: 'dep', label: 'creates / reads', via: [[480, 260]] },
        { id: 'r-snap', from: 'snap', to: 'iface', type: 'realize' },
        { id: 'e-stores', from: 'history', to: 'iface', type: 'aggregate', label: 'stores (opaque)', via: [[340, 290], [340, 170], [755, 170]] }
      ]
    },
    initState: () => ({ customer: 0, lines: 1, discount: 0, saved: [] }),
    layoutStates: [{ saved: [{ customer: 0, lines: 1, discount: 0, t: '10:01' }, { customer: 1, lines: 2, discount: 0, t: '10:04' }, { customer: 1, lines: 3, discount: 15, t: '10:09' }, { customer: 2, lines: 3, discount: 15, t: '10:12' }] }],
    code: () => `
public interface IMemento { string Label { get; } DateTime CreatedAt { get; } } // @iface

public sealed class InvoiceDraft // @draft
{
    private string _customer = "Maria P."; // @fields
    private List<Line> _lines = [new("Consulting", 400m)]; // @fields
    private decimal _discount; // @fields

    public void SetCustomer(string c) => _customer = c; // @edit
    public void AddLine(Line l) => _lines.Add(l); // @edit
    public void ApplyDiscount(decimal pct) => _discount = pct; // @edit

    // Only InvoiceDraft can see inside: Snapshot is a PRIVATE nested type
    private sealed record Snapshot(string Customer, ImmutableList<Line> Lines, decimal Discount, // @snap
                                   string Label, DateTime CreatedAt) : IMemento; // @snap

    public IMemento Save(string label) => // @save
        new Snapshot(_customer, [.. _lines], _discount, label, DateTime.Now); // copies the list // @save

    public void Restore(IMemento m) // @restore
    {
        var s = (Snapshot)m;                 // only the originator can do this cast // @restore
        (_customer, _lines, _discount) = (s.Customer, [.. s.Lines], s.Discount); // @restore
    }
}

// Caretaker: stores tokens, never looks inside
public sealed class DraftHistory // @history
{
    private readonly Stack<IMemento> _stack = new(); // @history
    public void Push(IMemento m) => _stack.Push(m); // @push
    public IMemento? Pop() => _stack.TryPop(out var m) ? m : null; // @pop
}

// Page (client)
history.Push(draft.Save("before discount")); // @client-save
draft.Restore(history.Pop()!); // @client-restore`,
    runtime: st => {
      const objs = [
        { id: 'page', x: 15, y: 20, w: 175, label: ': InvoiceEditorPage' },
        { id: 'draft', x: 250, y: 12, w: 240, label: 'draft : InvoiceDraft', sub: desc({ customer: CUSTOMERS[st.customer], lines: st.lines, discount: st.discount }), cls: 'active' },
        { id: 'history', x: 15, y: 150, w: 175, label: ': DraftHistory', sub: `${st.saved.length} checkpoint${st.saved.length === 1 ? '' : 's'}`, cls: 'core' }
      ];
      const links = [{ id: 'l-draft', from: 'page', to: 'draft' }, { id: 'l-history', from: 'page', to: 'history' }];
      st.saved.slice(-4).forEach((m, i, a) => {
        const idx = st.saved.length - a.length + i;
        objs.push({ id: 'm' + idx, x: 250 + i * 122, y: 150, w: 112, label: `\uD83D\uDD12 #${idx + 1}`, sub: m.t, cls: i === a.length - 1 ? 'active' : '' });
      });
      if (st.saved.length) links.push({ id: 'l-top', from: 'history', to: 'm' + (st.saved.length - 1), type: 'aggregate', via: [[102, 230], [250 + (Math.min(4, st.saved.length) - 1) * 122 + 56, 230]] });
      return { width: 740, height: 245, objects: objs, links };
    },
    controls: api => h('div', { class: 'ctl-row' },
      h('div', { class: 'ctl ctl-actions' },
        h('button', { class: 'btn', onclick: () => api.run('edit', 'customer') }, 'Change customer'),
        h('button', { class: 'btn', onclick: () => api.run('edit', 'line') }, 'Add a line'),
        h('button', { class: 'btn', onclick: () => api.run('edit', 'discount') }, 'Apply 15% discount'),
        h('button', { class: 'btn btn-primary', onclick: () => api.run('save') }, 'Save checkpoint'),
        h('button', { class: 'btn btn-primary', onclick: () => api.run('restore') }, 'Restore last checkpoint'))),
    actions: {
      edit: (st, what) => {
        const after = x => { if (what === 'customer') x.customer = (x.customer + 1) % CUSTOMERS.length; if (what === 'line') x.lines++; if (what === 'discount') x.discount = x.discount ? 0 : 15; };
        const preview = Object.assign({}, st); after(preview);
        return [{ text: `The accountant edits the draft (${what}). The draft changes its <em>private</em> fields through its own methods.`, lines: ['edit'], uml: { nodes: ['page', 'draft'], edges: ['e-page'] }, rt: { objects: ['page', 'draft'], links: ['l-draft'] },
          msg: { from: 'page', to: 'draft', label: what === 'customer' ? 'SetCustomer' : what === 'line' ? 'AddLine' : 'ApplyDiscount' }, after, log: desc({ customer: CUSTOMERS[preview.customer], lines: preview.lines, discount: preview.discount }) }];
      },
      save: st => {
        const id = 'm' + st.saved.length;
        const t = `10:${String(1 + st.saved.length * 3).padStart(2, '0')}`;
        return [
          { text: 'The page asks the draft itself for a snapshot: <code>draft.Save(label)</code>. The page never reads the draft\u2019s fields.', lines: ['client-save', 'save'], uml: { nodes: ['page', 'draft'], edges: ['e-page'] }, rt: { objects: ['page', 'draft'], links: ['l-draft'] },
            msg: { from: 'page', to: 'draft', label: 'Save("checkpoint")' } },
          { text: 'The draft creates a private, immutable <code>Snapshot</code> record, copying the list so later edits can\u2019t leak into it.', lines: ['snap', 'save'], uml: { nodes: ['draft', 'snap'], edges: ['e-create'] }, rt: { objects: ['draft', id] },
            msg: { from: 'draft', to: id, label: 'new Snapshot', kind: 'create' }, after: x => { x.saved.push({ customer: x.customer, lines: x.lines, discount: x.discount, t }); } },
          { text: 'The page pushes it onto the history. The history sees only an <code>IMemento</code>: a label and a time. To it, the contents are sealed (\uD83D\uDD12).', lines: ['push', 'iface'], uml: { nodes: ['history', 'iface'], edges: ['e-stores'] }, rt: { objects: ['history', id], links: ['l-top'] },
            log: { text: `checkpoint #${st.saved.length + 1} saved at ${t}: ${desc({ customer: CUSTOMERS[st.customer], lines: st.lines, discount: st.discount })}`, kind: 'ok' } }
        ];
      },
      restore: st => {
        if (!st.saved.length) return [{ text: 'No checkpoint saved yet. Press <b>Save checkpoint</b> first.', lines: ['pop'], uml: { nodes: ['history'] }, rt: { objects: ['history'] }, log: { text: 'history is empty', kind: 'warn' } }];
        const m = st.saved[st.saved.length - 1];
        const id = 'm' + (st.saved.length - 1);
        return [
          { text: 'The page pops the last memento from the history.', lines: ['client-restore', 'pop'], uml: { nodes: ['page', 'history'], edges: ['e-page-h'] }, rt: { objects: ['history', id], links: ['l-top'] },
            msg: { from: id, to: 'page', label: `#${st.saved.length}` } },
          { text: 'It hands the memento back to the draft. Only <code>InvoiceDraft</code> can cast it to its private <code>Snapshot</code> type and read the values.', lines: ['restore'], uml: { nodes: ['draft', 'snap'], edges: ['e-create'] }, rt: { objects: ['page', 'draft'], links: ['l-draft'] },
            msg: { from: 'page', to: 'draft', label: 'Restore(m)' } },
          { text: `The draft is back to the checkpoint: ${desc({ customer: CUSTOMERS[m.customer], lines: m.lines, discount: m.discount })}.`, lines: ['restore', 'fields'], uml: { nodes: ['draft'] }, rt: { objects: ['draft'] },
            after: x => { const s = x.saved.pop(); x.customer = s.customer; x.lines = s.lines; x.discount = s.discount; }, log: { text: `restored #${st.saved.length}: ${desc({ customer: CUSTOMERS[m.customer], lines: m.lines, discount: m.discount })}`, kind: 'ok' } }
        ];
      }
    },
    quiz: [
      { q: 'Who creates a memento?', options: ['The caretaker', 'The originator, from its own state', 'The client by copying fields', 'The client, by copying the fields it can see'], answer: 1, explain: 'Only the originator knows its internal state and how to capture it.' },
      { q: 'What can the caretaker do with a memento?', options: ['Read and change its saved state before restoring', 'Store it and give it back; it cannot read its contents', 'Restore the originator by itself', 'Merge two mementos into one'], answer: 1, explain: 'Opaqueness is what preserves encapsulation.' },
      { q: 'Why copy the list when creating a snapshot?', options: ['To sort the snapshot', 'Otherwise later edits to the list would change the snapshot', 'To make the snapshot smaller than the original list', 'Because a snapshot must be smaller than the original'], answer: 1, explain: 'A snapshot that shares mutable state is not a snapshot.' },
      { q: 'Memento vs Command for undo?', options: ['Memento stores the state before; Command stores how to reverse', 'Command stores the state before; Memento stores how to reverse', 'Memento runs operations; Command stores them', 'They store exactly the same data'], answer: 0, explain: 'They are often combined: a command can keep a memento for its Undo.' },
      { q: 'Which C# feature makes mementos easy and safe?', options: ['Immutable records (and immutable collections)', 'dynamic objects with ExpandoObject', 'struct types with public mutable fields', 'static fields that hold the last state'], answer: 0, explain: 'Immutable snapshots can be shared freely and never change after creation.' }
    ]
  });
})();
