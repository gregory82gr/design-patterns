(function () {
  const h = DPS.h;
  const ITEMS = [['Keyboard', 49], ['Mouse', 19.9], ['USB-C hub', 34.5]];
  const TOTAL = ITEMS.reduce((a, i) => a + i[1], 0);
  const eur = n => '\u20AC' + n.toFixed(2);
  const B = {
    html: { cls: 'HtmlInvoiceBuilder', label: 'HTML', product: 'HtmlDocument', tag: 'html',
      header: n => `<h1>Invoice #${n}</h1><p>Maria Papadopoulou</p><table>`,
      line: (d, p) => `  <tr><td>${d}</td><td>${eur(p)}</td></tr>`,
      draft: () => '<div class="watermark">DRAFT</div>',
      total: t => `</table><p><b>Total ${eur(t)}</b></p>` },
    md: { cls: 'MarkdownInvoiceBuilder', label: 'Markdown', product: 'string (Markdown)', tag: 'md',
      header: n => `# Invoice #${n}\n**Maria Papadopoulou**\n| Item | Price |\n|---|---:|`,
      line: (d, p) => `| ${d} | ${eur(p)} |`,
      draft: () => '> **DRAFT**: not a valid tax document',
      total: t => `\n**Total: ${eur(t)}**` },
    text: { cls: 'PlainTextInvoiceBuilder', label: 'Plain text (SMS)', product: 'string', tag: 'text',
      header: n => `INVOICE ${n} - M. Papadopoulou`,
      line: (d, p) => `${d.padEnd(10, '.')}${eur(p).padStart(8)}`,
      draft: () => '(draft)',
      total: t => `TOTAL${eur(t).padStart(13)}` }
  };
  const KEYS = Object.keys(B);

  DPS.registerPattern({
    id: 'builder',
    name: 'Builder',
    section: 'gof',
    category: 'Creational',
    tagline: 'Build a complex object step by step; the same steps can produce different representations.',
    learn: {
      intro: {
        text: `<p>Builder is a creational pattern for objects that are <em>assembled</em> rather than simply constructed: documents, SQL queries, HTTP requests, configuration graphs. Such objects have many parts, some optional, some repeated, and often an order in which they must be added. A single constructor with ten parameters cannot express that well, and an object that is half-built and already visible to the rest of the program is a source of bugs.</p><p>The GoF version separates two concerns. A <strong>Director</strong> knows the <em>construction process</em>: which steps to call and in which order ("header, one line per item, optional watermark, total"). A <strong>Builder</strong> knows the <em>representation</em>: how each step is turned into HTML, Markdown or plain text. Because the director talks only to the builder interface, the same process can produce completely different products.</p><p>The modern, everyday variant is the <strong>fluent builder</strong> (<code>WebApplication.CreateBuilder()</code>, <code>new StringBuilder()</code>, <code>UriBuilder</code>). It keeps the core idea, accumulate parts and only produce the finished, valid object in <code>Build()</code>, but usually without a separate director.</p>`,
        idea: 'Separate how an object is assembled (the sequence of steps) from what it is assembled into (the representation), and hand out the product only when it is complete.',
        how: ['Define a builder interface with one method per construction step.', 'Write a concrete builder per representation; each accumulates its own product.', 'Put the step sequence in a director that works against the builder interface.', 'Retrieve the finished product from the concrete builder (GetResult / Build).'],
        principles: ['Separation of concerns', 'Single Responsibility', 'Immutability of the result']
      },
      exampleTitle: 'One invoice, three formats',
      problem: `<p>The shop must produce each invoice as an HTML page (e-mail), as Markdown (the customer portal) and as a short plain-text version (SMS). The <em>structure</em> is always the same: header, one line per item, an optional "DRAFT" watermark, the total. Writing three separate methods duplicates that structure, and when the legal team adds a mandatory VAT line, all three must change in exactly the same way.</p>`,
      solution: `<p><code>InvoiceDirector.Construct(builder, invoice)</code> holds the sequence once. <code>IInvoiceBuilder</code> declares the steps (<code>AddHeader</code>, <code>AddLine</code>, <code>AddWatermark</code>, <code>AddTotal</code>). <code>HtmlInvoiceBuilder</code>, <code>MarkdownInvoiceBuilder</code> and <code>PlainTextInvoiceBuilder</code> each translate the steps into their own format and return the result from <code>Build()</code>. A new step is added once, in the director; a new format is one new builder.</p>`,
      analogy: 'A recipe (director) says "base, sauce, toppings, bake". A pizzeria and a home kitchen (builders) follow the same recipe with different equipment, and each produces its own pizza.',
      participants: [
        ['Builder (IInvoiceBuilder)', 'Declares the construction steps.'],
        ['ConcreteBuilder (Html/Markdown/PlainTextInvoiceBuilder)', 'Implements the steps for one representation and keeps the product being built.'],
        ['Director (InvoiceDirector)', 'Calls the steps in the right order. Knows the process, not the format.'],
        ['Product (string / HtmlDocument)', 'The finished result, returned by Build().']
      ],
      whenUse: [
        'The construction process must allow different representations of the product.',
        'An object needs many optional parts or must be assembled in several steps.',
        'You want the finished object to be immutable and always valid, with validation in one place (Build).'
      ],
      whenNot: [
        'The object has a few properties: a constructor, a record, or an object initializer with <code>required</code> members is clearer.',
        'There is only one representation and no step ordering: a fluent builder without a director, or no builder at all.',
        'The builder just mirrors every property with a setter and adds no validation or structure.'
      ],
      dotnet: [
        '<code>WebApplication.CreateBuilder(args)</code> \u2192 configure <code>Services</code>, <code>Configuration</code>, <code>Logging</code> \u2192 <code>Build()</code>.',
        '<code>StringBuilder</code>, <code>UriBuilder</code>, <code>DbConnectionStringBuilder</code>, <code>ImmutableArray.CreateBuilder&lt;T&gt;()</code>.',
        'EF Core <code>ModelBuilder</code> and the <code>HostBuilder</code> are directors and builders for complex configuration graphs.',
        'C# 11 <code>required</code> members and records with <code>with</code> expressions cover many cases that once needed a builder.'
      ],
      pros: ['The same process yields different representations.', 'Construction code is isolated from business code.', 'The product can be immutable and validated once.', 'Fine control over each step.'],
      cons: ['More classes (director, interface, builders).', 'Builders must be kept in sync with the product.'],
      related: ['abstract-factory', 'composite', 'template-method']
    },
    principle: {
      uml: {
        width: 760, height: 320,
        nodes: [
          { id: 'director', x: 20, y: 20, w: 230, title: 'Director', fields: ['- builder: Builder'], methods: ['+ Construct()'] },
          { id: 'builder', x: 380, y: 20, w: 220, kind: 'interface', stereo: 'interface', title: 'Builder', methods: ['+ BuildPartA()', '+ BuildPartB()'] },
          { id: 'cb', x: 380, y: 200, w: 220, title: 'ConcreteBuilder', fields: ['- product: Product'], methods: ['+ BuildPartA()', '+ BuildPartB()', '+ GetResult(): Product'] },
          { id: 'product', x: 640, y: 228, w: 100, title: 'Product' }
        ],
        edges: [
          { id: 'e1', from: 'director', to: 'builder', type: 'aggregate', label: 'builder' },
          { id: 'e2', from: 'cb', to: 'builder', type: 'realize' },
          { id: 'e3', from: 'cb', to: 'product', type: 'dep', label: 'builds' }
        ],
        notes: [{ x: 20, y: 150, w: 290, text: 'Construct():\n  for each part in structure\n    builder.BuildPart...()\n\nClient: director.Construct();\n        cb.GetResult();' }]
      },
      map: [['director', 'Director', 'InvoiceDirector'], ['builder', 'Builder', 'IInvoiceBuilder'], ['cb', 'ConcreteBuilder', 'HtmlInvoiceBuilder, MarkdownInvoiceBuilder, PlainTextInvoiceBuilder'], ['product', 'Product', 'string / HtmlDocument']]
    },
    labIntro: 'Choose a concrete builder, optionally mark the invoice as a draft, and press <b>Build invoice</b>. Watch the director call the same steps every time while each builder assembles a different product in the console.',
    uml: {
      width: 900, height: 420,
      nodes: [
        { id: 'client', x: 20, y: 30, w: 130, title: 'Client' },
        { id: 'director', x: 200, y: 20, w: 300, title: 'InvoiceDirector', methods: ['+ Construct(b: IInvoiceBuilder, inv)'] },
        { id: 'iface', x: 580, y: 20, w: 300, kind: 'interface', stereo: 'interface', title: 'IInvoiceBuilder', methods: ['+ AddHeader(number, customer)', '+ AddLine(description, price)', '+ AddWatermark(text)', '+ AddTotal(total)', '+ Build(): string'] },
        { id: 'html', x: 300, y: 300, w: 190, title: 'HtmlInvoiceBuilder', fields: ['- _sb: StringBuilder'] },
        { id: 'md', x: 500, y: 300, w: 200, title: 'MarkdownInvoiceBuilder', fields: ['- _lines: List<string>'] },
        { id: 'text', x: 710, y: 300, w: 180, title: 'PlainTextInvoiceBuilder', fields: ['- _sb: StringBuilder'] }
      ],
      edges: [
        { id: 'e-client', from: 'client', to: 'director', type: 'assoc', label: 'uses' },
        { id: 'e-dir', from: 'director', to: 'iface', type: 'dep', label: 'calls steps' },
        { id: 'r-html', from: 'html', to: 'iface', type: 'realize', via: [[395, 250], [730, 250]] },
        { id: 'r-md', from: 'md', to: 'iface', type: 'realize', via: [[600, 250], [730, 250]] },
        { id: 'r-text', from: 'text', to: 'iface', type: 'realize', via: [[800, 250], [730, 250]] },
        { id: 'e-cb', from: 'client', to: 'html', type: 'dep', label: '\u00ABcreates\u00BB', via: [[85, 330]] }
      ],
      notes: [{ x: 130, y: 120, w: 300, text: 'The director knows the ORDER of steps,\nnever the output format. The client\npicks a builder and reads Build().' }]
    },
    umlHighlight: st => ({ dim: KEYS.filter(k => k !== st.builder) }),
    initState: () => ({ builder: 'html', draft: false, parts: [], number: 1041, done: false }),
    layoutStates: [{ parts: ['h', 'l', 'l', 'l', 't'], done: true }],
    code: st => {
      const b = B[st.builder];
      return `
public interface IInvoiceBuilder // @iface
{
    void AddHeader(int number, string customer); // @s-header
    void AddLine(string description, decimal price); // @s-line
    void AddWatermark(string text); // @s-draft
    void AddTotal(decimal total); // @s-total
    string Build(); // @s-build
}

// Director: the construction PROCESS, written once
public sealed class InvoiceDirector // @director
{
    public void Construct(IInvoiceBuilder b, Invoice inv) // @construct
    {
        b.AddHeader(inv.Number, inv.Customer); // @d-header
        foreach (var line in inv.Lines) // @d-line
            b.AddLine(line.Description, line.Price); // @d-line
        if (inv.IsDraft) b.AddWatermark("DRAFT"); // @d-draft
        b.AddTotal(inv.Lines.Sum(l => l.Price)); // @d-total
    }
}

// Concrete builders: the REPRESENTATION
public sealed class HtmlInvoiceBuilder : IInvoiceBuilder // @html
{
    private readonly StringBuilder _sb = new(); // @html
    public void AddHeader(int n, string c) => _sb.Append($"<h1>Invoice #{n}</h1><p>{c}</p><table>"); // @html-header
    public void AddLine(string d, decimal p) => _sb.Append($"<tr><td>{d}</td><td>{p:C}</td></tr>"); // @html-line
    public void AddWatermark(string t) => _sb.Append($"<div class=\\"watermark\\">{t}</div>"); // @html-draft
    public void AddTotal(decimal t) => _sb.Append($"</table><p><b>Total {t:C}</b></p>"); // @html-total
    public string Build() => _sb.ToString(); // @html-build
}

public sealed class MarkdownInvoiceBuilder : IInvoiceBuilder // @md
{
    private readonly List<string> _lines = []; // @md
    public void AddHeader(int n, string c) => _lines.AddRange([$"# Invoice #{n}", $"**{c}**", "| Item | Price |", "|---|---:|"]); // @md-header
    public void AddLine(string d, decimal p) => _lines.Add($"| {d} | {p:C} |"); // @md-line
    public void AddWatermark(string t) => _lines.Add($"> **{t}**: not a valid tax document"); // @md-draft
    public void AddTotal(decimal t) => _lines.Add($"\\n**Total: {t:C}**"); // @md-total
    public string Build() => string.Join('\\n', _lines); // @md-build
}

public sealed class PlainTextInvoiceBuilder : IInvoiceBuilder { /* short SMS lines */ } // @text

// Client
var builder = new ${b.cls}(); // @client
new InvoiceDirector().Construct(builder, invoice with { IsDraft = ${st.draft} }); // @client-construct
string document = builder.Build(); // @client-build`;
    },
    runtime: st => {
      const b = B[st.builder];
      const counts = { h: 'header', l: 'line', d: 'watermark', t: 'total' };
      const summary = st.parts.length ? st.parts.reduce((a, p) => { a[counts[p]] = (a[counts[p]] || 0) + 1; return a; }, {}) : null;
      const sub = summary ? Object.entries(summary).map(([k, v]) => v > 1 ? `${v} ${k}s` : k).join(' + ') : 'empty';
      return {
        width: 700, height: 220,
        objects: [
          { id: 'client', x: 15, y: 20, w: 130, label: ': Program' },
          { id: 'director', x: 200, y: 20, w: 190, label: ': InvoiceDirector', sub: `invoice #${st.number}${st.draft ? ' (draft)' : ''}` },
          { id: 'builder', x: 200, y: 140, w: 220, label: `builder : ${b.cls}`, sub: `${st.parts.length} parts added`, cls: 'active' },
          { id: 'product', x: 480, y: 140, w: 200, label: st.done ? `: ${b.product}` : '(product in progress)', sub, cls: st.done ? 'active' : (st.parts.length ? '' : 'ghost') }
        ],
        links: [
          { id: 'l-dir', from: 'client', to: 'director' },
          { id: 'l-cb', from: 'client', to: 'builder', type: 'dep', via: [[80, 166]] },
          { id: 'l-steps', from: 'director', to: 'builder', type: 'dep', label: 'steps' },
          { id: 'l-prod', from: 'builder', to: 'product', type: 'compose' }
        ]
      };
    },
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Concrete builder' },
        ...KEYS.map(k => h('button', { class: 'seg-btn', 'data-k': k, role: 'radio', onclick: () => { if (api.state.builder !== k) api.run(s => { s.builder = k; s.parts = []; s.done = false; }); } }, B[k].label)));
      const chk = h('input', { type: 'checkbox', class: 'draft-chk', onchange: e => api.run(s => { s.draft = e.target.checked; s.parts = []; s.done = false; }) });
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Concrete builder'), seg),
        h('label', { class: 'ctl ctl-check' }, chk, h('span', null, 'Draft invoice (adds an optional step)')),
        h('div', { class: 'ctl ctl-actions' }, h('button', { class: 'btn btn-primary', onclick: () => api.run('build') }, 'Build invoice')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.builder; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      const c = root.querySelector('.draft-chk'); if (c) c.checked = st.draft;
    },
    actions: {
      build: st => {
        const k = st.builder, b = B[k], n = st.number;
        const t = s => (k === 'text' ? ['text'] : [k + '-' + s]);
        const steps = [
          { text: `The client creates a <code>${b.cls}</code> and passes it to the director. Choosing the builder is choosing the <em>format</em>.`,
            lines: ['client', 'client-construct', 'construct'], uml: { nodes: ['client', 'director', k], edges: ['e-client', 'e-cb'] }, rt: { objects: ['client', 'director', 'builder'], links: ['l-dir', 'l-cb'] },
            msg: { from: 'client', to: 'director', label: 'Construct(builder, inv)' }, after: x => { x.parts = []; x.done = false; }, log: { text: `// building with ${b.cls}`, kind: 'info' } },
          { text: 'Step 1: the director calls <code>AddHeader</code>. It doesn\u2019t know whether that becomes an <code>&lt;h1&gt;</code>, a <code>#</code> heading or a line of capitals.',
            lines: ['d-header', 's-header', ...t('header')], uml: { nodes: ['director', 'iface', k], edges: ['e-dir', 'r-' + k] }, rt: { objects: ['director', 'builder', 'product'], links: ['l-steps', 'l-prod'] },
            msg: { from: 'director', to: 'builder', label: 'AddHeader(1041, \u2026)' }, after: x => { x.parts.push('h'); }, log: b.header(n) }
        ];
        ITEMS.forEach(([d, p], i) => steps.push({
          text: `Step ${2 + i}: <code>AddLine("${d}", ${p})</code>, inside the director\u2019s <code>foreach</code>. The builder appends one more part to the product it is holding.`,
          lines: ['d-line', 's-line', ...t('line')], uml: { nodes: ['director', k], edges: ['e-dir'] }, rt: { objects: ['director', 'builder', 'product'], links: ['l-steps', 'l-prod'] },
          msg: { from: 'director', to: 'builder', label: `AddLine(${d})` }, after: x => { x.parts.push('l'); }, log: b.line(d, p)
        }));
        if (st.draft) steps.push({
          text: 'Draft invoice: the director decides to call the optional <code>AddWatermark</code> step. The <em>process</em> varies here, not the format.',
          lines: ['d-draft', 's-draft', ...t('draft')], uml: { nodes: ['director', k], edges: ['e-dir'] }, rt: { objects: ['director', 'builder', 'product'], links: ['l-steps'] },
          msg: { from: 'director', to: 'builder', label: 'AddWatermark("DRAFT")' }, after: x => { x.parts.push('d'); }, log: { text: b.draft(), kind: 'warn' }
        });
        steps.push(
          { text: `Last step: <code>AddTotal(${TOTAL.toFixed(2)})</code>. The director is done; it never saw the product.`,
            lines: ['d-total', 's-total', ...t('total')], uml: { nodes: ['director', k], edges: ['e-dir'] }, rt: { objects: ['director', 'builder', 'product'], links: ['l-steps', 'l-prod'] },
            msg: { from: 'director', to: 'builder', label: 'AddTotal(\u2026)' }, after: x => { x.parts.push('t'); }, log: b.total(TOTAL) },
          { text: `The client asks the <em>builder</em> (not the director) for the result: <code>builder.Build()</code> returns the finished ${b.label} document. Switch builder and build again: same steps, different product.`,
            lines: ['client-build', 's-build', ...t('build')], uml: { nodes: ['client', k], edges: ['e-cb'] }, rt: { objects: ['client', 'builder', 'product'], links: ['l-cb', 'l-prod'] },
            msg: { from: 'builder', to: 'client', label: 'Build()', kind: 'return' }, after: x => { x.done = true; }, log: { text: `// done: ${st.draft ? 6 : 5} steps \u2192 ${b.product}`, kind: 'ok' } }
        );
        return steps;
      }
    },
    quiz: [
      { q: 'What does the Director know?', options: ['The output format', 'The order of construction steps', 'The concrete product class', 'Nothing; it is optional decoration'], answer: 1, explain: 'The director encodes the process. Builders encode the representation.' },
      { q: 'Who returns the finished product?', options: ['The director, after the last step', 'The concrete builder (Build / GetResult)', 'The product interface', 'The client, by calling the product\'s constructor'], answer: 1, explain: 'Products of different builders may share no common type, so the client gets the result from the concrete builder.' },
      { q: 'Which .NET API follows the builder idea?', options: ['WebApplication.CreateBuilder(args) ... Build()', 'new HttpClient { BaseAddress = uri, Timeout = t }', 'Enumerable.Range(1, 10)', 'Activator.CreateInstance<T>()'], answer: 0, explain: 'Parts (services, configuration, logging) are accumulated and the immutable WebApplication is produced in Build().' },
      { q: 'A legal requirement adds a VAT line to every invoice. With Builder you\u2026', options: ['Edit the rendering code of every output format separately', 'Add a step to each builder and call it from the director', 'Create a new director for each format, with the VAT line', 'Change the client code that requests invoices'], answer: 1, explain: 'The sequence changes in one place; each builder only adds its own formatting.' },
      { q: 'When is a builder overkill in modern C#?', options: ['When the object has three properties and no rules', 'When there are several output formats', 'When construction has optional steps', 'When you need validation before the object exists'], answer: 0, explain: 'A record with required members or an object initializer is simpler and just as safe.' }
    ]
  });
})();
