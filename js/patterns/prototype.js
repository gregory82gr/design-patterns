(function () {
  const h = DPS.h;

  DPS.registerPattern({
    id: 'prototype',
    name: 'Prototype',
    section: 'gof',
    category: 'Creational',
    tagline: 'Create new objects by copying a fully configured example.',
    learn: {
      intro: {
        text: `<p>Prototype is a creational pattern in which new objects are made by <strong>copying</strong> an existing one instead of calling a constructor and configuring the result. The existing object is the <em>prototype</em>: a fully set-up example. Asking it to <code>Clone()</code> itself produces a new, independent object with the same state, which can then be adjusted.</p><p>Two situations make this attractive. First, when configuring an object is expensive or long (it was loaded from a database, computed, or assembled from many settings), copying a ready-made one is cheaper. Second, when the code that needs a copy only knows an <em>interface</em>, not the concrete class: an editor duplicating "the selected shapes" cannot write <code>new Circle(...)</code> because it doesn\u2019t know which ones are circles. Polymorphic <code>Clone()</code> lets each object copy itself correctly.</p><p>The pattern has one central technical question: <strong>how deep is the copy?</strong> A shallow copy duplicates the fields but shares the objects they point to; a deep copy duplicates those objects too. Getting this wrong produces some of the most confusing bugs in object-oriented code: changing the copy silently changes the original.</p>`,
        idea: 'Let objects copy themselves. The client asks an existing instance for a clone instead of knowing how to construct one.',
        how: ['Declare a Clone() operation in a common interface.', 'Implement Clone() in each concrete class, deciding what is copied deeply.', 'Keep configured prototypes in a registry keyed by name (optional).', 'Clients call registry.Create("invoice") or prototype.Clone(), then adjust the copy.'],
        principles: ['Polymorphism', 'Encapsulation of construction', 'Value vs reference semantics']
      },
      exampleTitle: 'Document templates with branding',
      problem: `<p>A document service offers templates: "Invoice", "Quote", "Reminder". Each template is assembled from database settings: a title, a <code>Style</code> (font, brand color, logo) and a list of tags. Building one takes several queries. Each new document should start as a copy of its template and then be customized, for example with a different color for a specific customer, without ever changing the template itself.</p>`,
      solution: `<p><code>DocumentTemplate</code> implements <code>IPrototype&lt;DocumentTemplate&gt;</code>. A <code>TemplateRegistry</code> loads every template once at start-up and hands out <code>Clone()</code>s. <code>Clone()</code> performs a <strong>deep copy</strong>: it copies the <code>Style</code> object and the tag list, so that a customization of the copy never reaches the prototype. The lab lets you compare that with a shallow <code>MemberwiseClone()</code>.</p>`,
      analogy: 'Cell division, or a key-cutting shop: you bring an existing key and get a new one that opens the same door, without anyone knowing how the lock was designed.',
      participants: [
        ['Prototype (IPrototype<T>)', 'Declares Clone().'],
        ['ConcretePrototype (DocumentTemplate)', 'Implements Clone() by copying itself, and decides how deep.'],
        ['Registry (TemplateRegistry)', 'Optional: stores ready prototypes by key and returns clones.'],
        ['Client', 'Gets new objects by cloning, then customizes them.']
      ],
      whenUse: [
        'Creating an object from scratch is expensive, and many objects start from the same configuration.',
        'Code must copy objects it only knows through an interface or base class.',
        'You want to avoid a parallel hierarchy of factories just to create configured variants.'
      ],
      whenNot: [
        'Objects are cheap to create and have no shared configuration.',
        'The object graph contains things that cannot be meaningfully copied (open connections, locks, file handles).',
        'Immutable records are available: <code>original with { Color = "red" }</code> is a safer, built-in form of the idea.'
      ],
      dotnet: [
        '<code>object.MemberwiseClone()</code> is a protected, <strong>shallow</strong> copy.',
        '<code>ICloneable</code> exists but is discouraged: it doesn\u2019t say whether the copy is deep or shallow and returns <code>object</code>.',
        'C# records: <code>with</code> expressions create a copy with changes. They are shallow too, but immutable members make sharing harmless.',
        'Deep copies via serialization (<code>JsonSerializer</code> round-trip) are simple but slow; prefer explicit copy code for hot paths.'
      ],
      pros: ['Copies objects without depending on their concrete classes.', 'Avoids repeated expensive initialization.', 'Configured variants without subclass explosion.'],
      cons: ['Deep vs shallow copying is easy to get wrong.', 'Cloning objects with circular references is complicated.', 'Every class in the hierarchy must implement Clone correctly.'],
      related: ['factory-method', 'abstract-factory', 'composite', 'memento']
    },
    principle: {
      uml: {
        width: 700, height: 300,
        nodes: [
          { id: 'client', x: 20, y: 20, w: 200, title: 'Client', fields: ['- prototype: Prototype'], methods: ['+ Operation()'] },
          { id: 'proto', x: 380, y: 20, w: 200, kind: 'interface', stereo: 'interface', title: 'Prototype', methods: ['+ Clone(): Prototype'] },
          { id: 'c1', x: 260, y: 200, w: 200, title: 'ConcretePrototype1', methods: ['+ Clone()'] },
          { id: 'c2', x: 480, y: 200, w: 200, title: 'ConcretePrototype2', methods: ['+ Clone()'] }
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'proto', type: 'aggregate', label: 'prototype' },
          { id: 'r1', from: 'c1', to: 'proto', type: 'realize', via: [[360, 150], [480, 150]] },
          { id: 'r2', from: 'c2', to: 'proto', type: 'realize', via: [[580, 150], [480, 150]] }
        ],
        notes: [{ x: 20, y: 120, w: 210, text: 'Operation():\n  p = prototype.Clone()' }, { x: 20, y: 200, w: 220, text: 'Clone():\n  return copy of this' }]
      },
      map: [['proto', 'Prototype', 'IPrototype<DocumentTemplate>'], ['c1', 'ConcretePrototype', 'DocumentTemplate'], ['client', 'Client', 'DocumentService (via TemplateRegistry)']]
    },
    labIntro: 'Press <b>Clone template</b>, then customize the copy. With a <b>deep copy</b> the template stays untouched. Switch to <b>shallow (MemberwiseClone)</b> and repeat: watch the arrows in the runtime diagram point to the <em>same</em> Style object.',
    uml: {
      width: 900, height: 390,
      nodes: [
        { id: 'client', x: 20, y: 30, w: 170, title: 'DocumentService', methods: ['+ NewDocument(name)'] },
        { id: 'registry', x: 230, y: 20, w: 345, title: 'TemplateRegistry', fields: ['- _items: Dictionary<string, DocumentTemplate>'], methods: ['+ Create(name): DocumentTemplate'] },
        { id: 'iface', x: 640, y: 20, w: 240, kind: 'interface', stereo: 'interface', title: 'IPrototype<T>', methods: ['+ Clone(): T'] },
        { id: 'doc', x: 400, y: 200, w: 260, title: 'DocumentTemplate', fields: ['+ Title: string', '+ Style: Style', '+ Tags: List<string>'], methods: ['+ Clone(): DocumentTemplate'] },
        { id: 'style', x: 720, y: 220, w: 160, title: 'Style', fields: ['+ Font: string', '+ Color: string'] }
      ],
      edges: [
        { id: 'e-client', from: 'client', to: 'registry', type: 'assoc', label: 'uses' },
        { id: 'e-reg', from: 'registry', to: 'doc', type: 'aggregate', label: 'prototypes', via: [[470, 150]] },
        { id: 'r-doc', from: 'doc', to: 'iface', type: 'realize', via: [[620, 150], [760, 150]] },
        { id: 'e-style', from: 'doc', to: 'style', type: 'compose', label: 'Style' }
      ],
      notes: [{ x: 20, y: 200, w: 340, text: 'Deep copy: Clone() also copies Style and\nTags, so the copy owns its own objects.\nShallow copy: only references are copied.' }]
    },
    initState: () => ({ mode: 'deep', cloned: false, styleShared: false, tagsShared: false, pColor: 'navy', cColor: 'navy', pTags: ['invoice'], cTags: ['invoice'], cTitle: 'Invoice' }),
    layoutStates: [{ cloned: true, styleShared: true, tagsShared: true }, { cloned: true }],
    code: st => `
public interface IPrototype<T> { T Clone(); } // @iface

public sealed class Style // @style
{
    public string Font { get; set; } = "Inter"; // @style
    public string Color { get; set; } = "navy"; // @style
}

public sealed class DocumentTemplate : IPrototype<DocumentTemplate> // @doc
{
    public string Title { get; set; } = ""; // @fields
    public Style Style { get; set; } = new(); // @fields
    public List<string> Tags { get; set; } = []; // @fields

${st.mode === 'deep' ? `    public DocumentTemplate Clone() => new() // deep copy // @clone
    {
        Title = Title,                                        // string: immutable, safe to share // @c-title
        Style = new Style { Font = Style.Font, Color = Style.Color }, // NEW Style object // @c-style
        Tags = [.. Tags]                                      // NEW list with the same items // @c-tags
    };` : `    // shallow copy: copies the fields, so references point to the SAME objects
    public DocumentTemplate Clone() => (DocumentTemplate)MemberwiseClone(); // @clone`}
}

public sealed class TemplateRegistry // @registry
{
    private readonly Dictionary<string, DocumentTemplate> _items = LoadAllFromDatabase(); // expensive, once // @load
    public DocumentTemplate Create(string name) => _items[name].Clone(); // @create
}

// Client
var doc = registry.Create("Invoice"); // @client-create
doc.Style.Color = "crimson";          // customize the copy // @client-color
doc.Tags.Add("customer-42"); // @client-tag`,
    runtime: st => {
      const shared = st.cloned && st.styleShared;
      const sh = n => (st.cloned && n ? ' \u00B7 shared by 2' : '');
      const objs = [
        { id: 'registry', x: 15, y: 20, w: 170, label: ': TemplateRegistry', sub: '1 prototype loaded' },
        { id: 'proto', x: 230, y: 20, w: 225, label: 'prototype : DocumentTemplate', sub: 'Title = "Invoice"', cls: 'core' },
        { id: 'pstyle', x: 530, y: shared ? 64 : 0, w: 190, label: ': Style', sub: `Color = ${st.pColor}${sh(st.styleShared)}`, cls: st.styleShared && st.pColor !== 'navy' ? 'err' : '' },
        { id: 'ptags', x: 530, y: st.cloned && st.tagsShared ? 150 : 64, w: 190, label: ': List<string>', sub: `[${st.pTags.join(', ')}]${sh(st.tagsShared)}`, cls: st.tagsShared && st.pTags.length > 1 ? 'err' : '' },
        { id: 'copy', x: 230, y: 200, w: 225, label: st.cloned ? 'doc : DocumentTemplate' : '(no copy yet)', sub: st.cloned ? `Title = "${st.cTitle}"` : '', cls: st.cloned ? 'active' : 'ghost' }
      ];
      const links = [
        { id: 'l-reg', from: 'registry', to: 'proto', type: 'aggregate' },
        { id: 'l-ps', from: 'proto', to: 'pstyle', label: 'Style' },
        { id: 'l-pt', from: 'proto', to: 'ptags', label: 'Tags' }
      ];
      if (st.cloned) {
        if (st.styleShared) links.push({ id: 'l-cs', from: 'copy', to: 'pstyle', cls: 'alt' });
        else { objs.push({ id: 'cstyle', x: 530, y: 170, w: 190, label: ': Style', sub: `Color = ${st.cColor}`, cls: 'active' }); links.push({ id: 'l-cs', from: 'copy', to: 'cstyle', label: 'Style' }); }
        if (st.tagsShared) links.push({ id: 'l-ct', from: 'copy', to: 'ptags', cls: 'alt' });
        else { objs.push({ id: 'ctags', x: 530, y: 234, w: 190, label: ': List<string>', sub: `[${st.cTags.join(', ')}]`, cls: 'active' }); links.push({ id: 'l-ct', from: 'copy', to: 'ctags', label: 'Tags' }); }
      }
      return { width: 740, height: 292, objects: objs, links };
    },
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Clone implementation' },
        h('button', { class: 'seg-btn', 'data-k': 'deep', role: 'radio', onclick: () => api.run('mode', 'deep') }, 'Deep copy'),
        h('button', { class: 'seg-btn', 'data-k': 'shallow', role: 'radio', onclick: () => api.run('mode', 'shallow') }, 'Shallow (MemberwiseClone)'));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Clone()'), seg),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('clone') }, 'Clone template'),
          h('button', { class: 'btn', onclick: () => api.run('color') }, 'Recolor the copy'),
          h('button', { class: 'btn', onclick: () => api.run('tag') }, 'Tag the copy')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.mode; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      mode: (st, m) => [{
        text: m === 'deep' ? '<code>Clone()</code> now builds a new <code>Style</code> and a new list. The template is reloaded fresh.' : '<code>Clone()</code> now calls <code>MemberwiseClone()</code>: a field-by-field copy. Reference fields will point to the same objects. The template is reloaded fresh.',
        lines: ['clone'], uml: { nodes: ['doc'] }, rt: { objects: ['proto'] },
        after: x => Object.assign(x, DPS.patterns.prototype.initState(), { mode: m }), log: { text: `// Clone() = ${m === 'deep' ? 'deep copy' : 'MemberwiseClone'}`, kind: 'info' }
      }],
      clone: st => {
        const deep = st.mode === 'deep';
        const fresh = x => { Object.assign(x, DPS.patterns.prototype.initState(), { mode: st.mode }); };
        const steps = [
          { text: '<code>registry.Create("Invoice")</code>. The registry loaded the template from the database once at start-up; creating a document must not repeat those queries.',
            lines: ['client-create', 'create', 'load'], uml: { nodes: ['client', 'registry'], edges: ['e-client'] }, rt: { objects: ['registry', 'proto'], links: ['l-reg'] },
            msg: { from: 'registry', to: 'proto', label: 'Clone()' }, after: fresh },
          { text: deep ? 'The prototype copies itself. <code>Title</code> is a string, which is immutable, so sharing it is safe.' : '<code>MemberwiseClone()</code> allocates a new <code>DocumentTemplate</code> and copies every field <em>as is</em>.',
            lines: deep ? ['clone', 'c-title'] : ['clone'], uml: { nodes: ['doc', 'iface'], edges: ['r-doc'] }, rt: { objects: ['proto', 'copy'] },
            msg: { from: 'proto', to: 'copy', label: 'new', kind: 'create' }, after: x => { x.cloned = true; x.styleShared = !deep; x.tagsShared = !deep; } }
        ];
        if (deep) steps.push(
          { text: 'A <strong>new</strong> <code>Style</code> object is created with the same values. The copy owns it.', lines: ['c-style'], uml: { nodes: ['doc', 'style'], edges: ['e-style'] }, rt: { objects: ['copy', 'cstyle'], links: ['l-cs'] },
            msg: { from: 'copy', to: 'cstyle', label: 'new Style', kind: 'create' } },
          { text: 'And a <strong>new</strong> list: <code>[.. Tags]</code> (a collection expression) copies the items into a fresh <code>List&lt;string&gt;</code>.', lines: ['c-tags'], uml: { nodes: ['doc'] }, rt: { objects: ['copy', 'ctags'], links: ['l-ct'] },
            msg: { from: 'copy', to: 'ctags', label: 'new List', kind: 'create' }, log: { text: 'doc cloned (deep): own Style, own Tags', kind: 'ok' } });
        else steps.push({ text: 'Look at the arrows: the copy\u2019s <code>Style</code> and <code>Tags</code> point to the <strong>prototype\u2019s</strong> objects. Nothing is wrong yet\u2026 now press <b>Recolor the copy</b>.',
          lines: ['clone'], uml: { nodes: ['doc', 'style'], edges: ['e-style'] }, rt: { objects: ['copy', 'pstyle', 'ptags'], links: ['l-cs', 'l-ct'] }, log: { text: 'doc cloned (shallow): Style and Tags are shared', kind: 'warn' } });
        return steps;
      },
      color: st => {
        if (!st.cloned) return [{ text: 'Clone the template first.', lines: ['client-create'], uml: { nodes: ['client'] }, rt: { objects: ['registry'] } }];
        const target = st.styleShared ? 'pstyle' : 'cstyle';
        return [
          { text: 'The client customizes its document for customer 42: <code>doc.Style.Color = "crimson"</code>.', lines: ['client-color'], uml: { nodes: ['client', 'style'] }, rt: { objects: ['copy', target], links: ['l-cs'] },
            msg: { from: 'copy', to: target, label: 'Color = crimson', kind: st.styleShared ? 'err' : 'call' }, after: x => { x.cColor = 'crimson'; if (x.styleShared) x.pColor = 'crimson'; } },
          st.styleShared
            ? { text: 'Because the <code>Style</code> object is shared, the <strong>template</strong> is now crimson too. Every future invoice for every customer will be crimson. This is the classic shallow-copy bug.', lines: ['clone', 'client-color'], uml: { nodes: ['doc', 'style'] }, rt: { objects: ['proto', 'pstyle'], links: ['l-ps', 'l-cs'] }, log: { text: 'template.Style.Color == "crimson"  \u2190 the prototype changed!', kind: 'err' } }
            : { text: 'Only the copy\u2019s own <code>Style</code> changed. The template is still navy, ready for the next customer.', lines: ['c-style'], uml: { nodes: ['style'] }, rt: { objects: ['pstyle', 'cstyle'] }, log: { text: 'template.Style.Color == "navy", doc.Style.Color == "crimson"', kind: 'ok' } }
        ];
      },
      tag: st => {
        if (!st.cloned) return [{ text: 'Clone the template first.', lines: ['client-create'], uml: { nodes: ['client'] }, rt: { objects: ['registry'] } }];
        const target = st.tagsShared ? 'ptags' : 'ctags';
        return [
          { text: '<code>doc.Tags.Add("customer-42")</code>.', lines: ['client-tag'], uml: { nodes: ['client', 'doc'] }, rt: { objects: ['copy', target], links: ['l-ct'] },
            msg: { from: 'copy', to: target, label: 'Add("customer-42")', kind: st.tagsShared ? 'err' : 'call' }, after: x => { x.cTags = x.cTags.concat('customer-42'); if (x.tagsShared) x.pTags = x.cTags.slice(); } },
          st.tagsShared
            ? { text: 'The list is shared, so the template is now tagged "customer-42" as well, and the tag will appear on every document cloned from now on.', lines: ['clone'], uml: { nodes: ['doc'] }, rt: { objects: ['proto', 'ptags'], links: ['l-pt', 'l-ct'] }, log: { text: `template.Tags = [${st.pTags.concat('customer-42').join(', ')}]  \u2190 leaked`, kind: 'err' } }
            : { text: 'Only the copy\u2019s list grew. Deep copy keeps the prototype pristine.', lines: ['c-tags'], uml: { nodes: ['doc'] }, rt: { objects: ['ptags', 'ctags'] }, log: { text: `template.Tags = [${st.pTags.join(', ')}]`, kind: 'ok' } }
        ];
      }
    },
    quiz: [
      { q: 'What does a shallow copy (MemberwiseClone) do with reference-type fields?', options: ['Clones the referenced objects too, recursively', 'Copies the references, so both share those objects', 'Sets the reference fields to null', 'Copies only the value-type fields'], answer: 1, explain: 'Only the field values are copied; for reference types that value is the reference.' },
      { q: 'Why is ICloneable discouraged?', options: ['It is slow because it always uses reflection', 'It says nothing of deep vs shallow and returns object', 'It was marked obsolete and removed in .NET Core 3', 'It only works with value types'], answer: 1, explain: 'Callers can\u2019t know what kind of copy they get. A typed IPrototype<T> or a copy constructor is clearer.' },
      { q: 'Main benefit of Prototype when the client only knows an interface (IShape)?', options: ['It can copy objects without knowing their class', 'It removes the need for interfaces', 'It makes every copy immutable and thread-safe', 'It creates objects without constructors'], answer: 0, explain: 'Each object knows how to copy itself; the client just calls Clone().' },
      { q: 'Which C# feature is a lightweight, built-in relative of Prototype?', options: ['records with `with` expressions', 'init-only properties', 'primary constructors', 'object initializers on a new instance'], answer: 0, explain: '`original with { Color = "red" }` creates a modified copy. It is shallow, so it is safest with immutable members.' },
      { q: 'Strings in a cloned object are shared after a shallow copy. Is that a problem?', options: ['Yes: changing one string changes both objects', 'No: strings are immutable, so sharing is harmless', 'Yes, unless the strings were interned by the runtime', 'Only when the strings are longer than 85,000 bytes'], answer: 1, explain: 'Sharing is only dangerous for mutable objects such as Style or List<T>.' }
    ]
  });
})();
