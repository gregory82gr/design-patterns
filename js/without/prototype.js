DPS.patterns.prototype.without = {
  title: 'Without the pattern',
  intro: `<p>Without Prototype, the code that needs a copy builds it itself: it calls <code>new</code> and copies the fields one by one, or it reloads the template from the database every time. The knowledge of "what does a complete copy of this object look like?" leaves the class and spreads into its clients.</p>`,
  naive: {
    label: 'Clients copy field by field',
    code: `
public sealed class DocumentService(ITemplateRepository repo) // @service
{
    public DocumentTemplate NewInvoice() // @invoice
    {
        var t = repo.Load("Invoice"); // 3 queries, every time // @load
        return new DocumentTemplate // @copy
        { // @copy
            Title = t.Title, // @copy
            Style = t.Style, // oops: same Style object // @shared
            Tags = t.Tags // @shared
        }; // @copy
    }
}

public sealed class Editor // @editor
{
    public IShape Duplicate(IShape s) => s switch // @dup
    {
        Circle c => new Circle(c.Center, c.Radius) { Fill = c.Fill }, // @dup
        Rect r => new Rect(r.TopLeft, r.Size) { Fill = r.Fill }, // @dup
        _ => throw new NotSupportedException() // new shape = new arm // @dup-default
    };
}`,
    uml: { width: 620, height: 250, nodes: [
      { id: 'service', x: 20, y: 20, w: 200, title: 'DocumentService' },
      { id: 'repo', x: 20, y: 140, w: 200, title: 'TemplateRepository', methods: ['+ Load(name)  (3 queries)'] },
      { id: 'doc', x: 300, y: 20, w: 190, title: 'DocumentTemplate', fields: ['Title', 'Style', 'Tags'] },
      { id: 'editor', x: 300, y: 150, w: 120, title: 'Editor' },
      { id: 'circle', x: 470, y: 130, w: 120, title: 'Circle' },
      { id: 'rect', x: 470, y: 180, w: 120, title: 'Rect' },
      { id: 'tri', x: 470, y: 220, w: 120, opt: true, title: 'Triangle' }
    ], edges: [
      { id: 'e1', from: 'service', to: 'repo', type: 'dep', label: 'every time' },
      { id: 'e2', from: 'service', to: 'doc', type: 'dep', label: 'copies fields' },
      { id: 'e3', from: 'editor', to: 'circle', type: 'dep' },
      { id: 'e4', from: 'editor', to: 'rect', type: 'dep' }
    ] }
  },
  pattern: {
    label: 'With Prototype',
    code: `
public interface IPrototype<T> { T Clone(); } // @iface

public sealed class DocumentTemplate : IPrototype<DocumentTemplate> // @doc
{
    public DocumentTemplate Clone() => new() // @clone
    {
        Title = Title, // @clone
        Style = Style.Clone(),  // deep: own Style // @deep
        Tags = [.. Tags]        // deep: own list // @deep
    };
}

public sealed class TemplateRegistry(ITemplateRepository repo) // @registry
{
    private readonly Dictionary<string, DocumentTemplate> _items = repo.LoadAll(); // once // @load
    public DocumentTemplate Create(string name) => _items[name].Clone(); // @create
}

public abstract class Shape : IPrototype<Shape> { public abstract Shape Clone(); } // @shape
public sealed class Editor // @editor
{
    public Shape Duplicate(Shape s) => s.Clone(); // works for every shape // @dup
}`,
    uml: { width: 640, height: 260, nodes: [
      { id: 'registry', x: 20, y: 20, w: 200, title: 'TemplateRegistry', methods: ['+ Create(name)'] },
      { id: 'iface', x: 290, y: 20, w: 170, kind: 'interface', stereo: 'interface', title: 'IPrototype<T>', methods: ['+ Clone(): T'] },
      { id: 'doc', x: 20, y: 160, w: 190, title: 'DocumentTemplate', methods: ['+ Clone()'] },
      { id: 'shape', x: 300, y: 160, w: 150, stereo: 'abstract', title: 'Shape', methods: ['~+ Clone()'] },
      { id: 'editor', x: 500, y: 20, w: 120, title: 'Editor' },
      { id: 'circle', x: 490, y: 130, w: 130, title: 'Circle' },
      { id: 'rect', x: 490, y: 180, w: 130, title: 'Rect' },
      { id: 'tri', x: 490, y: 225, w: 130, opt: true, title: 'Triangle' }
    ], edges: [
      { id: 'e1', from: 'registry', to: 'doc', type: 'aggregate', label: 'prototypes' },
      { id: 'r1', from: 'doc', to: 'iface', type: 'realize', via: [[115, 120], [375, 120]] },
      { id: 'r2', from: 'shape', to: 'iface', type: 'realize' },
      { id: 'e2', from: 'editor', to: 'shape', type: 'dep', via: [[560, 110], [430, 110]] },
      { id: 'i1', from: 'circle', to: 'shape', type: 'inherit' },
      { id: 'i2', from: 'rect', to: 'shape', type: 'inherit' },
      { id: 'i3', from: 'tri', to: 'shape', type: 'inherit' }
    ] }
  },
  scenarios: [
    {
      label: 'Create 500 documents per minute',
      text: 'A batch job creates hundreds of invoices per minute from the same template.',
      naive: { lines: ['load'], nodes: ['service', 'repo'], verdict: 'err', result: 'Every document reloads the template: 3 queries \u00D7 500 = 1,500 queries a minute for data that never changes.', metrics: { 'queries per minute': 1500 } },
      pattern: { lines: ['load', 'create'], nodes: ['registry'], verdict: 'ok', result: 'The registry loads each template once; every document is an in-memory <code>Clone()</code>.', metrics: { 'queries per minute': 0 } }
    },
    {
      label: 'Customize one customer\u2019s color',
      text: 'Customer 42 wants crimson invoices. Nobody else should be affected.',
      naive: { lines: ['shared'], nodes: ['service', 'doc'], verdict: 'err', result: 'The hand-written copy shares <code>Style</code> and <code>Tags</code> with the cached template. Changing the copy changes the template: the classic shallow-copy bug, hidden in client code where nobody looks for it.', metrics: { 'objects shared by accident': 2 } },
      pattern: { lines: ['deep'], nodes: ['doc'], verdict: 'ok', result: 'The class that owns the data decides how to copy it, once, deeply. Clients cannot get it wrong.', metrics: { 'objects shared by accident': 0 } }
    },
    {
      label: 'Add a Triangle shape',
      text: 'The editor gets a new shape type; "Duplicate" must work for it.',
      naive: { lines: ['dup', 'dup-default'], nodes: ['editor'], show: ['tri'], verdict: 'err', result: 'The <code>Editor</code> must learn how to copy triangles. Forget it and duplicating a triangle throws <code>NotSupportedException</code> at runtime.', metrics: { 'classes edited': 1, 'runtime failures possible': 'yes' } },
      pattern: { lines: [], nodes: ['tri'], show: ['tri'], verdict: 'ok', result: '<code>Triangle</code> must override the abstract <code>Clone()</code>, so the compiler enforces it. <code>Editor</code> is untouched.', added: `public sealed class Triangle(Point a, Point b, Point c) : Shape
{
    public override Shape Clone() => new Triangle(a, b, c) { Fill = Fill };
}`, metrics: { 'classes edited': 0, 'runtime failures possible': 'no' } }
    }
  ],
  smells: [
    ['Copy logic outside the class', 'Clients know every field of the object they copy, and must be updated when a field is added.'],
    ['Type switch for copying', 'A <code>switch</code> on the concrete type duplicates knowledge that belongs in each class.'],
    ['Accidental aliasing', 'Copying references instead of objects makes two "independent" objects share state.']
  ],
  solid: [
    ['ocp', 'restored', 'New prototype types plug in through <code>Clone()</code>; the code that copies them does not change.'],
    ['srp', 'restored', 'Knowing how to copy an object becomes the responsibility of that object, not of every client.'],
    ['dip', 'restored', 'Clients depend on <code>IPrototype&lt;T&gt;</code> / <code>Shape</code>, not on concrete constructors.'],
    ['lsp', 'tension', 'Every subclass must override <code>Clone()</code> correctly and return its own type. A subclass that forgets returns a base-class copy and loses data.']
  ],
  takeaway: '<p>Prototype moves the question "how do I copy this?" to the only class that can answer it correctly. In modern C#, combine it with <strong>immutable</strong> members (records, <code>ImmutableList</code>) and most deep-copy worries disappear.</p>'
};
