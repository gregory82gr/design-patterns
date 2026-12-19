(function () {
  const h = DPS.h;
  const STEPS = [
    { id: 'open', m: 'Open(path)', kind: 'final', note: 'opens the file' },
    { id: 'read', m: 'ReadRecords(stream)', kind: 'abstract', note: 'parses rows' },
    { id: 'validate', m: 'Validate(record)', kind: 'hook', note: 'checks required fields' },
    { id: 'save', m: 'SaveAsync(records)', kind: 'final', note: 'bulk insert' },
    { id: 'done', m: 'OnCompleted(result)', kind: 'hook', note: 'does nothing by default' }
  ];
  const I = {
    csv: { cls: 'CsvImporter', label: 'CSV', overrides: ['read'], read: 'split lines on ";"', rows: 120 },
    json: { cls: 'JsonImporter', label: 'JSON', overrides: ['read', 'validate'], read: 'JsonSerializer.DeserializeAsyncEnumerable', validate: 'also checks the schema version', rows: 85 },
    excel: { cls: 'ExcelImporter', label: 'Excel', overrides: ['read', 'done'], read: 'reads sheet "Products"', done: 'e-mails the purchasing team', rows: 240 }
  };

  DPS.registerPattern({
    id: 'template-method',
    name: 'Template Method',
    section: 'gof',
    category: 'Behavioral',
    tagline: 'Fix the skeleton of an algorithm in a base class; let subclasses fill in some steps.',
    learn: {
      intro: {
        text: `<p>Template Method is a behavioral pattern based on <strong>inheritance</strong>. Many algorithms share the same overall structure and differ only in a few steps. Importing data always means: open the source, read records, validate them, save them, report. Only "read records" differs between CSV, JSON and Excel.</p><p>The pattern puts the fixed sequence in one <strong>template method</strong> of an abstract base class (<code>Import</code>), which is not overridable. The varying steps are separate methods: <strong>abstract</strong> ones that every subclass must provide, and <strong>hooks</strong>, virtual methods with a sensible default that subclasses may override. Subclasses supply the details but cannot change the order or skip the mandatory steps.</p><p>This is the <em>Hollywood principle</em>: "don\u2019t call us, we\u2019ll call you". The base class calls the subclass, not the other way round. Template Method is to inheritance what Strategy is to composition: in modern C# you often see the same idea expressed with injected delegates or strategies instead, but frameworks still use it widely (<code>BackgroundService.ExecuteAsync</code>, <code>Stream</code>, ASP.NET Core <code>AuthenticationHandler&lt;T&gt;</code>).</p>`,
        idea: 'Write the invariant sequence once, in a base-class method that calls overridable steps; subclasses vary the steps, never the sequence.',
        how: ['Write the algorithm as a non-virtual method in an abstract base class.', 'Turn each varying step into an abstract method (must be implemented).', 'Turn each optional step into a virtual hook with a default (may be overridden).', 'Create subclasses that implement only the steps that differ.'],
        principles: ['Hollywood principle', 'Don\u2019t repeat yourself', 'Inversion of control']
      },
      exampleTitle: 'Importing product data from different formats',
      problem: `<p>Suppliers send product lists as CSV, JSON and Excel. Three importer classes were written separately. Each opens the file, parses it, validates, saves and logs, but each in a slightly different way: one forgot to trim whitespace, one saves row by row instead of in bulk, one doesn\u2019t log failures. Every bug fix in the common part has to be made three times.</p>`,
      solution: `<p><code>DataImporter.ImportAsync(path)</code> is the template method: <code>Open</code> \u2192 <code>ReadRecords</code> \u2192 <code>Validate</code> for each record \u2192 <code>SaveAsync</code> \u2192 <code>OnCompleted</code>. <code>ReadRecords</code> is abstract. <code>Validate</code> and <code>OnCompleted</code> are hooks with defaults. <code>CsvImporter</code> only parses; <code>JsonImporter</code> also extends validation; <code>ExcelImporter</code> also e-mails a summary. The common steps exist once.</p>`,
      analogy: 'A building contractor\u2019s standard plan: foundation, frame, plumbing, electrics, roof, always in that order. Clients choose the tiles and the kitchen (the steps), not the order of construction.',
      participants: [
        ['AbstractClass (DataImporter)', 'Defines the template method and the primitive operations (abstract steps and hooks).'],
        ['ConcreteClass (CsvImporter, JsonImporter, ExcelImporter)', 'Implements the abstract steps and optionally overrides hooks.']
      ],
      whenUse: [
        'Several classes share an algorithm whose structure is fixed but some steps differ.',
        'You want to control where subclasses may extend the algorithm (only at the hooks).',
        'Common code is duplicated across classes that do "the same thing, slightly differently".'
      ],
      whenNot: [
        'Variation should be chosen at runtime or combined: prefer Strategy (composition).',
        'The hierarchy would get deep. Inheritance couples subclasses tightly to the base class.',
        'Only one implementation exists: just write the method.'
      ],
      dotnet: [
        '<code>BackgroundService</code>: <code>StartAsync</code> is the template; you override <code>ExecuteAsync</code>.',
        '<code>System.IO.Stream</code>: <code>CopyTo</code>, <code>ReadByte</code> and others are built on the abstract <code>Read</code>/<code>Write</code>.',
        'ASP.NET Core <code>AuthenticationHandler&lt;TOptions&gt;</code>: you override <code>HandleAuthenticateAsync</code>.',
        'EF Core <code>DbContext</code>: <code>OnModelCreating</code> and <code>OnConfiguring</code> are hooks called by the framework.'
      ],
      pros: ['Common code is written once.', 'Subclasses can only change what the base class allows.', 'Easy to add a new variant (one subclass).'],
      cons: ['Inheritance-based: tight coupling, one axis of variation per hierarchy.', 'Hard to follow when the flow jumps between base and subclass.', 'Risk of LSP violations if a subclass breaks a step\u2019s contract.'],
      related: ['strategy', 'factory-method', 'builder']
    },
    principle: {
      uml: {
        width: 640, height: 300,
        nodes: [
          { id: 'abs', x: 20, y: 20, w: 280, stereo: 'abstract', title: 'AbstractClass', methods: ['+ TemplateMethod()  (not virtual)', '~# PrimitiveOperation1()', '~# PrimitiveOperation2()', '# Hook()  (virtual, default)'] },
          { id: 'concrete', x: 20, y: 210, w: 280, title: 'ConcreteClass', methods: ['# PrimitiveOperation1()', '# PrimitiveOperation2()'] }
        ],
        edges: [{ id: 'i', from: 'concrete', to: 'abs', type: 'inherit' }],
        notes: [{ x: 360, y: 30, w: 250, text: 'TemplateMethod():\n  ...\n  PrimitiveOperation1()\n  ...\n  PrimitiveOperation2()\n  Hook()\n  ...' }]
      },
      map: [['abs', 'AbstractClass', 'DataImporter'], ['concrete', 'ConcreteClass', 'CsvImporter, JsonImporter, ExcelImporter']]
    },
    labIntro: 'Pick an importer and press <b>Import</b>. The skeleton below always runs in the same order. Purple steps run in the <em>subclass</em>, grey steps in the base class. Compare which steps each importer overrides.',
    uml: {
      width: 900, height: 380,
      nodes: [
        { id: 'client', x: 20, y: 30, w: 150, title: 'SupplierSync' },
        { id: 'base', x: 240, y: 20, w: 400, stereo: 'abstract', title: 'DataImporter', methods: ['+ ImportAsync(path): ImportResult  (template)', '# Open(path): Stream', '~# ReadRecords(stream): IEnumerable<Product>', '# Validate(p): bool  (hook)', '# SaveAsync(products)', '# OnCompleted(result)  (hook)'] },
        { id: 'csv', x: 60, y: 270, w: 220, title: 'CsvImporter', methods: ['# ReadRecords(stream)'] },
        { id: 'json', x: 330, y: 270, w: 240, title: 'JsonImporter', methods: ['# ReadRecords(stream)', '# Validate(p)'] },
        { id: 'excel', x: 620, y: 270, w: 260, title: 'ExcelImporter', methods: ['# ReadRecords(stream)', '# OnCompleted(result)'] }
      ],
      edges: [
        { id: 'e-client', from: 'client', to: 'base', type: 'assoc' },
        { id: 'i-csv', from: 'csv', to: 'base', type: 'inherit', via: [[170, 230], [440, 230]] },
        { id: 'i-json', from: 'json', to: 'base', type: 'inherit', via: [[450, 230], [440, 230]] },
        { id: 'i-excel', from: 'excel', to: 'base', type: 'inherit', via: [[750, 230], [440, 230]] }
      ],
      notes: [{ x: 680, y: 40, w: 200, text: 'Italic = abstract:\nevery subclass must\nimplement it. Hooks\nhave a default.' }]
    },
    umlHighlight: st => ({ dim: Object.keys(I).filter(k => k !== st.imp) }),
    initState: () => ({ imp: 'csv', at: null, done: [] }),
    code: st => `
public abstract class DataImporter(IProductRepository repo, ILogger log) // @base
{
    // The template method: fixed order, not virtual
    public async Task<ImportResult> ImportAsync(string path) // @template
    {
        await using Stream s = Open(path); // @t-open
        var valid = ReadRecords(s).Where(Validate).ToList(); // @t-read
        await SaveAsync(valid); // @t-save
        var result = new ImportResult(path, valid.Count); // @t-save
        OnCompleted(result); // @t-done
        return result; // @template
    }

    protected Stream Open(string path) => File.OpenRead(path); // @open
    protected abstract IEnumerable<Product> ReadRecords(Stream s); // step: must implement // @read
    protected virtual bool Validate(Product p) => // hook: default rule // @validate
        !string.IsNullOrWhiteSpace(p.Sku) && p.Price > 0; // @validate
    protected Task SaveAsync(List<Product> ps) => repo.BulkInsertAsync(ps); // @save
    protected virtual void OnCompleted(ImportResult r) { } // hook: no-op by default // @done
}

public sealed class CsvImporter(IProductRepository r, ILogger l) : DataImporter(r, l) // @csv
{
    protected override IEnumerable<Product> ReadRecords(Stream s) => // @csv-read
        new StreamReader(s).ReadLines().Skip(1).Select(line => Product.FromCsv(line.Split(';'))); // @csv-read
}

public sealed class JsonImporter(IProductRepository r, ILogger l) : DataImporter(r, l) // @json
{
    protected override IEnumerable<Product> ReadRecords(Stream s) => // @json-read
        JsonSerializer.DeserializeAsyncEnumerable<Product>(s).ToBlockingEnumerable()!; // @json-read
    protected override bool Validate(Product p) => base.Validate(p) && p.SchemaVersion == 2; // extends the hook // @json-validate
}

public sealed class ExcelImporter(IProductRepository r, ILogger l, IMailer mail) : DataImporter(r, l) // @excel
{
    protected override IEnumerable<Product> ReadRecords(Stream s) => ExcelReader.Rows(s, "Products"); // @excel-read
    protected override void OnCompleted(ImportResult r) => mail.Send("purchasing@shop.gr", $"{r.Count} products imported"); // @excel-done
}

// Client
DataImporter importer = new ${I[st.imp].cls}(repo, log); // @client
await importer.ImportAsync("supplier-feed.${st.imp === 'excel' ? 'xlsx' : st.imp}"); // @client-call`,
    runtime: st => {
      const imp = I[st.imp];
      const objs = [
        { id: 'client', x: 15, y: 20, w: 150, label: ': SupplierSync' },
        { id: 'importer', x: 230, y: 20, w: 230, label: `importer : ${imp.cls}`, sub: 'is-a DataImporter', cls: 'active' }
      ];
      STEPS.forEach((s, i) => {
        const sub = imp.overrides.includes(s.id);
        objs.push({ id: 's-' + s.id, x: 15 + i * 146, y: 130, w: 136, label: s.m.split('(')[0], sub: sub ? `${imp.cls.replace('Importer', '')} override` : (s.kind === 'hook' ? 'base (default)' : 'base'), cls: (sub ? 'active' : 'core') + (st.done.includes(s.id) ? '' : ' ghost') });
      });
      const links = [{ id: 'l-client', from: 'client', to: 'importer' }];
      for (let i = 0; i < STEPS.length - 1; i++) links.push({ id: `l-${i}`, from: 's-' + STEPS[i].id, to: 's-' + STEPS[i + 1].id });
      return { width: 740, height: 200, objects: objs, links, frames: [{ x: 5, y: 105, w: 730, h: 85, label: 'ImportAsync(): the fixed skeleton' }] };
    },
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Importer' },
        ...Object.keys(I).map(k => h('button', { class: 'seg-btn', 'data-k': k, role: 'radio', onclick: () => api.run(s => { s.imp = k; s.done = []; }) }, I[k].cls)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Concrete class'), seg),
        h('div', { class: 'ctl ctl-actions' }, h('button', { class: 'btn btn-primary', onclick: () => api.run('import') }, 'Import')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.imp; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      import: st => {
        const k = st.imp, imp = I[k];
        const steps = [{
          text: `The client calls <code>importer.ImportAsync(...)</code>. That method is defined only in <code>DataImporter</code> and is not virtual: <code>${imp.cls}</code> cannot change the order of steps.`,
          lines: ['client', 'client-call', 'template'], uml: { nodes: ['client', 'base'], edges: ['e-client'] }, rt: { objects: ['client', 'importer'], links: ['l-client'] },
          msg: { from: 'client', to: 'importer', label: 'ImportAsync(path)' }, after: x => { x.done = []; }
        }];
        STEPS.forEach((s, i) => {
          const sub = imp.overrides.includes(s.id);
          const text = {
            open: 'Step 1, <code>Open</code>: implemented once in the base class, identical for every format.',
            read: `Step 2, <code>ReadRecords</code>: <strong>abstract</strong>, so the base class calls down into <code>${imp.cls}</code>, which ${imp.read}. "Don\u2019t call us, we\u2019ll call you."`,
            validate: sub ? `Step 3, <code>Validate</code>: a <strong>hook</strong>. <code>${imp.cls}</code> overrides it and ${imp.validate}, calling <code>base.Validate</code> first.` : 'Step 3, <code>Validate</code>: a <strong>hook</strong>. This importer keeps the default rule (SKU present, price &gt; 0).',
            save: 'Step 4, <code>SaveAsync</code>: bulk insert in the base class. A performance fix here benefits every importer.',
            done: sub ? `Step 5, <code>OnCompleted</code>: a hook. <code>${imp.cls}</code> overrides it and ${imp.done}.` : 'Step 5, <code>OnCompleted</code>: a hook whose default does nothing. This importer doesn\u2019t need it.'
          }[s.id];
          const lines = ['t-' + (s.id === 'validate' ? 'read' : s.id), sub ? `${k}-${s.id}` : s.id];
          steps.push({ text, lines, uml: { nodes: sub ? ['base', k] : ['base'], edges: sub ? ['i-' + k] : [] }, rt: { objects: ['importer', 's-' + s.id], links: i ? [`l-${i - 1}`] : [] },
            msg: sub ? [{ from: 'importer', to: 's-' + s.id, label: `${imp.cls.replace('Importer', '')}.${s.m.split('(')[0]}` }, { on: 'uml', from: 'base', to: k, label: s.m.split('(')[0] }] : { from: 'importer', to: 's-' + s.id, label: `base.${s.m.split('(')[0]}` },
            after: x => { x.done.push(s.id); },
            log: { text: s.id === 'read' ? `${imp.cls}: read ${imp.rows} rows` : s.id === 'validate' ? `${sub ? imp.cls : 'DataImporter'}: ${imp.rows - 3} valid, 3 rejected` : s.id === 'save' ? `DataImporter: bulk insert ${imp.rows - 3} products` : s.id === 'done' ? (sub ? `${imp.cls}: e-mail sent to purchasing` : 'DataImporter: OnCompleted (no-op)') : 'DataImporter: opened supplier-feed', kind: sub ? 'ok' : 'out' } });
        });
        return steps;
      }
    },
    quiz: [
      { q: 'Why is the template method itself usually not virtual?', options: ['For performance: non-virtual calls are faster', 'So subclasses cannot change the order of the steps', 'C# does not allow virtual template methods', 'So the base class can be sealed'], answer: 1, explain: 'The invariant sequence is the whole point; subclasses only fill in steps.' },
      { q: 'What is a hook?', options: ['An abstract method that every subclass must implement', 'A virtual method with a default that subclasses may override', 'An event that subclasses subscribe to in their constructor', 'A private method called by the template'], answer: 1, explain: 'Hooks are optional extension points; abstract steps are mandatory.' },
      { q: 'The "Hollywood principle" means\u2026', options: ['Subclasses call base methods when they need them', 'The base class calls the subclass\'s steps, not the reverse', 'The subclass decides the order of the steps', 'Callers create subclasses, never the base class directly'], answer: 1, explain: '"Don\u2019t call us, we\u2019ll call you."' },
      { q: 'Template Method vs Strategy?', options: ['TM varies steps by inheritance; Strategy swaps the algorithm by composition', 'TM swaps the algorithm by composition; Strategy varies steps by inheritance', 'TM is chosen at runtime; Strategy at compile time', 'They differ only in naming'], answer: 0, explain: 'Same goal (vary part of an algorithm), different mechanism.' },
      { q: 'Which .NET class uses Template Method?', options: ['BackgroundService (override ExecuteAsync)', 'IHostedService (implement StartAsync)', 'Task.Run', 'HttpClient'], answer: 0, explain: 'The host calls StartAsync, which calls your ExecuteAsync.' }
    ]
  });
})();
