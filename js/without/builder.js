DPS.patterns.builder.without = {
  title: 'Without the pattern',
  intro: `<p>Without a builder, each output format gets its own rendering method, and each method repeats the same structure: header, lines, optional watermark, total. The <em>process</em> is copied into every format, so the two concerns that Builder separates (the order of steps and the representation) are tangled together three times.</p>`,
  naive: {
    label: 'One method per format',
    code: `
public static class InvoiceRenderer // @class
{
    public static string ToHtml(Invoice inv) // @html
    {
        var sb = new StringBuilder($"<h1>Invoice #{inv.Number}</h1><table>"); // @html-header
        foreach (var l in inv.Lines) sb.Append($"<tr><td>{l.Description}</td><td>{l.Price:C}</td></tr>"); // @html-lines
        if (inv.IsDraft) sb.Append("<div class=\\"watermark\\">DRAFT</div>"); // @html-draft
        sb.Append($"</table><b>Total {inv.Lines.Sum(l => l.Price):C}</b>"); // @html-total
        return sb.ToString(); // @html
    }

    public static string ToMarkdown(Invoice inv) // @md
    {
        var lines = new List<string> { $"# Invoice #{inv.Number}" }; // @md-header
        foreach (var l in inv.Lines) lines.Add($"| {l.Description} | {l.Price:C} |"); // @md-lines
        if (inv.IsDraft) lines.Add("> **DRAFT**"); // @md-draft
        lines.Add($"**Total: {inv.Lines.Sum(l => l.Price):C}**"); // @md-total
        return string.Join('\\n', lines); // @md
    }

    public static string ToSms(Invoice inv) // @sms
    {
        // header, lines, total... and the draft check was forgotten here // @sms-bug
    }
}`,
    uml: { width: 600, height: 220, nodes: [
      { id: 'renderer', x: 20, y: 20, w: 260, stereo: 'static', title: 'InvoiceRenderer', methods: ['+ ToHtml(inv): string', '+ ToMarkdown(inv): string', '+ ToSms(inv): string'] },
      { id: 'pdf', x: 20, y: 160, w: 260, opt: true, title: '+ ToPdf(inv)  (new method)' },
      { id: 'invoice', x: 380, y: 30, w: 190, title: 'Invoice', fields: ['Number, Customer', 'Lines, IsDraft'] }
    ], edges: [
      { id: 'e1', from: 'renderer', to: 'invoice', type: 'dep', label: 'reads' }
    ] }
  },
  pattern: {
    label: 'Director + builders',
    code: `
public sealed class InvoiceDirector // @director
{
    public void Construct(IInvoiceBuilder b, Invoice inv) // @director
    {
        b.AddHeader(inv.Number, inv.Customer); // @header
        foreach (var l in inv.Lines) b.AddLine(l.Description, l.Price); // @lines
        if (inv.IsDraft) b.AddWatermark("DRAFT"); // written once // @draft
        b.AddTotal(inv.Lines.Sum(l => l.Price)); // @total
    }
}

public interface IInvoiceBuilder { /* AddHeader, AddLine, AddWatermark, AddTotal, Build */ } // @iface

public sealed class HtmlInvoiceBuilder : IInvoiceBuilder { /* formatting only */ } // @html
public sealed class MarkdownInvoiceBuilder : IInvoiceBuilder { /* formatting only */ } // @md
public sealed class SmsInvoiceBuilder : IInvoiceBuilder { /* formatting only */ } // @sms`,
    uml: { width: 640, height: 250, nodes: [
      { id: 'director', x: 20, y: 20, w: 200, title: 'InvoiceDirector', methods: ['+ Construct(b, inv)'] },
      { id: 'iface', x: 300, y: 20, w: 200, kind: 'interface', stereo: 'interface', title: 'IInvoiceBuilder' },
      { id: 'html', x: 20, y: 180, w: 140, title: 'HtmlBuilder' },
      { id: 'md', x: 175, y: 180, w: 140, title: 'MarkdownBuilder' },
      { id: 'sms', x: 330, y: 180, w: 140, title: 'SmsBuilder' },
      { id: 'pdf', x: 485, y: 180, w: 140, opt: true, title: 'PdfBuilder' }
    ], edges: [
      { id: 'e1', from: 'director', to: 'iface', type: 'dep', label: 'steps' },
      { id: 'r1', from: 'html', to: 'iface', type: 'realize', via: [[90, 130], [400, 130]] },
      { id: 'r2', from: 'md', to: 'iface', type: 'realize', via: [[245, 130], [400, 130]] },
      { id: 'r3', from: 'sms', to: 'iface', type: 'realize', via: [[400, 130]] },
      { id: 'r4', from: 'pdf', to: 'iface', type: 'realize', via: [[555, 130], [400, 130]] }
    ] }
  },
  scenarios: [
    {
      label: 'Legal: add a VAT line to every invoice',
      text: 'From January every invoice must show "VAT 24%: \u20AC..." right before the total, in every format.',
      naive: { lines: ['html-total', 'md-total', 'sms'], nodes: ['renderer'], verdict: 'err', result: 'The same structural change is made three times, in three styles. The SMS method is already out of sync (it forgot the draft check), so expect it to miss the VAT line too.', metrics: { 'methods edited': 3, 'places the order is defined': 3 } },
      pattern: { lines: ['total', 'iface'], nodes: ['director', 'iface'], verdict: 'ok', result: 'One new step <code>AddVat(amount)</code>: called once in the director, and formatted by each builder. The compiler reports any builder that does not implement it.', metrics: { 'methods edited': '1 + one per builder', 'places the order is defined': 1 } }
    },
    {
      label: 'Add a PDF format',
      text: 'Accounting wants a PDF version for archiving.',
      naive: { lines: ['class'], nodes: ['renderer'], show: ['pdf'], verdict: 'warn', result: 'A fourth method copies the structure once more, inside a class that already changes for every format.', metrics: { 'copies of the structure': 4 } },
      pattern: { lines: [], nodes: ['pdf'], show: ['pdf'], verdict: 'ok', result: 'A new <code>PdfInvoiceBuilder</code>; the director and the other builders are untouched.', added: `public sealed class PdfInvoiceBuilder(IPdfWriter pdf) : IInvoiceBuilder
{
    public void AddHeader(int n, string c) => pdf.Heading($"Invoice #{n}", c);
    public void AddLine(string d, decimal p) => pdf.Row(d, p);
    public void AddWatermark(string t) => pdf.Watermark(t);
    public void AddTotal(decimal t) => pdf.Total(t);
    public string Build() => pdf.SaveToBase64();
}`, metrics: { 'copies of the structure': 1 } }
    },
    {
      label: 'Find the "draft" bug',
      text: 'A customer received a draft invoice by SMS that looked final.',
      naive: { lines: ['html-draft', 'md-draft', 'sms-bug'], nodes: ['renderer'], verdict: 'err', result: 'The rule "drafts are marked" is re-implemented per format, and one copy forgot it. Each format is a separate place where business rules can drift.', metrics: { 'copies of the draft rule': 2, 'missing': 1 } },
      pattern: { lines: ['draft'], nodes: ['director'], verdict: 'ok', result: 'The rule lives in the director, once. Every builder receives the <code>AddWatermark</code> call, so no format can skip it.', metrics: { 'copies of the draft rule': 1, 'missing': 0 } }
    }
  ],
  smells: [
    ['Duplicated algorithm structure', 'Each format repeats the same sequence of steps.'],
    ['Divergent change', 'The renderer class changes for every new format and for every structural rule.'],
    ['Business rule mixed with formatting', '"Mark drafts" and "show VAT" are decided inside string-formatting code.']
  ],
  solid: [
    ['srp', 'restored', 'Without it, one class holds both the process and every representation. With it, the director owns the process and each builder one representation.'],
    ['ocp', 'restored', 'New formats are new builders; the director stays closed.'],
    ['dip', 'restored', 'The director depends on <code>IInvoiceBuilder</code>, not on HTML or Markdown code.'],
    ['isp', 'tension', 'If some builders must implement steps that make no sense for them (an SMS has no watermark), the interface is too wide; give those steps a default no-op or split them.']
  ],
  takeaway: '<p>Builder pays off when <strong>the same construction process</strong> must produce <strong>different products</strong>, or when an object must be assembled and validated before anyone can see it. For a plain object with a few fields, a record and an object initializer are enough.</p>'
};
