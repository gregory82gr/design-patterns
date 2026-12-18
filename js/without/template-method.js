DPS.patterns['template-method'].without = {
  title: 'Without the pattern',
  intro: `<p>Without a template method, each importer is a complete, independent class. They were usually created by copying the first one and changing the parser. The shared steps now exist in several copies, and the copies drift apart: each fix and improvement must be applied to all of them, and usually isn\u2019t.</p>`,
  naive: {
    label: 'Three copied importers',
    code: `
public sealed class CsvImporter(IProductRepository repo) // @csv
{
    public async Task ImportAsync(string path) // @csv
    {
        using var s = File.OpenRead(path); // @csv-open
        var rows = ParseCsv(s).Where(p => p.Price > 0 && p.Sku != null).ToList(); // @csv-validate
        await repo.BulkInsertAsync(rows); // @csv-save
    }
}

public sealed class JsonImporter(IProductRepository repo) // @json
{
    public async Task ImportAsync(string path) // @json
    {
        using var s = File.OpenRead(path); // @json-open
        var rows = ParseJson(s).Where(p => p.Price > 0).ToList(); // forgot the SKU check // @json-validate
        foreach (var r in rows) await repo.InsertAsync(r); // row by row: slow // @json-save
    }
}

public sealed class ExcelImporter(IProductRepository repo, IMailer mail) // @excel
{
    // copy #3, with its own variations... // @excel
}`,
    uml: { width: 600, height: 200, nodes: [
      { id: 'csv', x: 20, y: 20, w: 170, title: 'CsvImporter', methods: ['open, parse, validate,', 'save'] },
      { id: 'json', x: 210, y: 20, w: 170, title: 'JsonImporter', methods: ['open, parse, validate,', 'save'] },
      { id: 'excel', x: 400, y: 20, w: 180, title: 'ExcelImporter', methods: ['open, parse, validate,', 'save, mail'] },
      { id: 'xml', x: 200, y: 130, w: 185, opt: true, title: 'XmlImporter (copy #4)' }
    ], edges: [] }
  },
  pattern: {
    label: 'With Template Method',
    code: `
public abstract class DataImporter(IProductRepository repo) // @base
{
    public async Task<ImportResult> ImportAsync(string path) // @template
    {
        await using var s = Open(path); // @open
        var valid = ReadRecords(s).Where(Validate).ToList(); // @validate
        await repo.BulkInsertAsync(valid); // @save
        OnCompleted(new(path, valid.Count)); // @template
        return new(path, valid.Count); // @template
    }
    protected abstract IEnumerable<Product> ReadRecords(Stream s); // @read
    protected virtual bool Validate(Product p) => p.Sku != null && p.Price > 0; // @validate
    protected virtual void OnCompleted(ImportResult r) { } // @hook
    private Stream Open(string path) => File.OpenRead(path); // @open
}

public sealed class CsvImporter(IProductRepository r) : DataImporter(r) { /* ReadRecords only */ } // @subs
public sealed class JsonImporter(IProductRepository r) : DataImporter(r) { /* ReadRecords */ } // @subs
public sealed class ExcelImporter(IProductRepository r, IMailer m) : DataImporter(r) { /* + OnCompleted */ } // @subs`,
    uml: { width: 600, height: 240, nodes: [
      { id: 'base', x: 150, y: 20, w: 300, stereo: 'abstract', title: 'DataImporter', methods: ['+ ImportAsync()  (template)', '~# ReadRecords()'] },
      { id: 'csv', x: 20, y: 170, w: 130, title: 'Csv' },
      { id: 'json', x: 165, y: 170, w: 130, title: 'Json' },
      { id: 'excel', x: 310, y: 170, w: 130, title: 'Excel' },
      { id: 'xml', x: 455, y: 170, w: 130, opt: true, title: 'Xml' }
    ], edges: [
      { id: 'i1', from: 'csv', to: 'base', type: 'inherit', via: [[85, 135], [300, 135]] },
      { id: 'i2', from: 'json', to: 'base', type: 'inherit', via: [[230, 135], [300, 135]] },
      { id: 'i3', from: 'excel', to: 'base', type: 'inherit', via: [[375, 135], [300, 135]] },
      { id: 'i4', from: 'xml', to: 'base', type: 'inherit', via: [[520, 135], [300, 135]] }
    ] }
  },
  scenarios: [
    {
      label: 'Trim whitespace in every SKU',
      text: 'Suppliers send " AB-123 " and duplicates appear. All SKUs must be trimmed before validation.',
      naive: { lines: ['csv-validate', 'json-validate', 'excel'], nodes: ['csv', 'json', 'excel'], verdict: 'err', result: 'Three edits, in three slightly different validation expressions.', metrics: { 'classes edited': 3 } },
      pattern: { lines: ['validate'], nodes: ['base'], verdict: 'ok', result: 'One edit in the base class\u2019s default <code>Validate</code> (or a new normalization step in the template).', metrics: { 'classes edited': 1 } }
    },
    {
      label: 'Performance: always bulk insert',
      text: 'The JSON import takes 20 minutes because it inserts row by row.',
      naive: { lines: ['json-save', 'csv-save'], nodes: ['json'], verdict: 'err', result: 'The copies drifted: only CSV uses bulk insert. Nothing guarantees the same saving strategy everywhere.', metrics: { 'saving strategies': 2 } },
      pattern: { lines: ['save'], nodes: ['base'], verdict: 'ok', result: 'Saving is a fixed step in the template. Every importer uses bulk insert by construction.', metrics: { 'saving strategies': 1 } }
    },
    {
      label: 'Add an XML importer',
      text: 'A new supplier only offers XML.',
      naive: { lines: ['csv'], nodes: ['csv'], show: ['xml'], verdict: 'warn', result: 'Copy one of the existing importers (which one is the "good" copy?) and change the parser.', metrics: { 'lines written': '~40' } },
      pattern: { lines: ['read', 'subs'], nodes: ['xml'], show: ['xml'], verdict: 'ok', result: 'Implement <code>ReadRecords</code> and nothing else.', added: `public sealed class XmlImporter(IProductRepository r) : DataImporter(r)
{
    protected override IEnumerable<Product> ReadRecords(Stream s) =>
        XDocument.Load(s).Descendants("product").Select(Product.FromXml);
}`, metrics: { 'lines written': '~5' } }
    }
  ],
  smells: [
    ['Duplicated code', 'The same algorithm structure is copied into several classes.'],
    ['Drifting copies', 'Copies of shared steps acquire different bugs and optimizations.'],
    ['Shotgun surgery', 'One change to the common process touches every variant.']
  ],
  solid: [
    ['ocp', 'restored', 'New formats extend the base class at the designated steps; the process is closed.'],
    ['srp', 'supports', 'Subclasses only deal with their format; the base class owns the process.'],
    ['lsp', 'tension', 'Subclasses must respect each step\u2019s contract. A <code>ReadRecords</code> that returns nulls or a hook that throws breaks the template for everyone.'],
    ['dip', 'tension', 'Inheritance couples subclasses to the base class\u2019s implementation details. If variation grows, switch to injected strategies.']
  ],
  takeaway: '<p>Template Method removes duplication between variants of the same process by fixing the process and opening a few named steps. When you need more than one axis of variation, or runtime choice, prefer composition (Strategy).</p>'
};
