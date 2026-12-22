DPS.registerPattern({
  id: 'ocp',
  kind: 'principle',
  name: 'Open/Closed Principle',
  short: 'OCP',
  section: 'solid',
  category: 'Principle',
  tagline: 'Add new behavior by adding new code, not by editing code that already works.',
  learn: {
    intro: {
      text: `<p>Bertrand Meyer stated it in 1988: <q>Software entities (classes, modules, functions, etc.) should be open for extension, but closed for modification.</q> At first the two halves sound contradictory. How can something be extended without being changed?</p>
<p>The answer is <strong>abstraction</strong>. If a module depends on an abstraction (an interface or abstract class) instead of on concrete cases, new behavior can be added by writing a <em>new</em> implementation of that abstraction. The existing module, already reviewed, tested and deployed, does not have to be opened again. "Closed" does not mean frozen forever; it means closed <em>with respect to a particular kind of change</em> that you anticipated.</p>`,
      idea: 'Identify the axis along which your code is likely to vary, put an abstraction on that axis, and let new variants plug in from the outside.',
      how: ['Notice the change that keeps recurring (a new format, a new rule, a new provider).', 'Introduce an abstraction that captures what all variants have in common.', 'Make the stable code depend only on that abstraction.', 'Add each new variant as a new class, registered from the outside (constructor, DI, plugin).'],
      principles: ['Abstraction', 'Polymorphism', 'Protected variations']
    },
    history: `<p><strong>Bertrand Meyer</strong> introduced the principle in <em>Object-Oriented Software Construction</em> (1988). His version relied on <em>implementation inheritance</em>: a finished class is closed, and you extend it by subclassing. In 1996 <strong>Robert C. Martin</strong> reformulated it as the <em>polymorphic</em> OCP: depend on abstract interfaces, and add new implementations. Craig Larman later described the same idea as <strong>Protected Variations</strong> (2001), tracing it back to Parnas\u2019 information hiding.</p>
<p>A deeper view comes from the <strong>Expression Problem</strong> (Philip Wadler, 1998). Object-oriented code makes it easy to add new <em>types</em> (a new class) but hard to add new <em>operations</em> (every class needs a new method). Functional code with a <code>switch</code> over a closed set of cases is the opposite. No design is closed against every change. OCP asks you to choose the axis wisely. The Visitor pattern exists precisely to open the other axis.</p>`,
    smells: [
      ['Repeated switches', 'The same <code>switch</code> or <code>if/else</code> chain on a type code appears in several places. Each new case means finding and editing all of them.'],
      ['Shotgun surgery', 'One new requirement forces small edits in many classes.'],
      ['Rigidity', 'Simple changes are expensive because they ripple through code that already works.'],
      ['Fear of change', 'People avoid touching a class because it is central and fragile. That class is not closed; it is merely untouched.']
    ],
    misconceptions: [
      '<strong>"Never modify existing code."</strong> Bug fixes, refactoring and changes of requirements are normal. OCP is about the <em>anticipated</em> axes of variation.',
      '<strong>"Add an interface everywhere, just in case."</strong> Speculative abstractions cost readability. Wait until a second variant is real or clearly coming, then refactor (the "rule of three").',
      '<strong>"A switch is always an OCP violation."</strong> A <code>switch</code> expression over a truly closed set (for example a <code>sealed</code> record hierarchy that you own) is fine and often clearer. The problem is a switch over an <em>open</em> set that keeps growing.'
    ],
    dotnet: [
      'ASP.NET Core middleware: add behavior to the pipeline by registering new middleware, not by editing the framework.',
      'Dependency injection with <code>IEnumerable&lt;IValidator&lt;T&gt;&gt;</code>: register one more validator and every consumer picks it up.',
      'Extension methods add operations to types without modifying them (a limited form of extension).',
      'Keyed services in .NET 8 (<code>AddKeyedScoped&lt;IReportFormatter, PdfFormatter&gt;("pdf")</code>) select a variant without a switch.'
    ],
    relatedPatterns: [
      ['strategy', 'New algorithms are new classes; the context stays closed.'],
      ['decorator', 'New behavior is added by wrapping, without editing the wrapped class.'],
      ['observer', 'New listeners subscribe without the subject being changed.'],
      ['factory-method', 'New products come with new creators; the workflow is untouched.'],
      ['visitor', 'Opens the other axis: new operations over a fixed set of types.']
    ]
  },
  without: {
    title: 'Violation vs fix',
    intro: `<p>A reporting module exports reports in several formats. The naive version decides with a <code>switch</code> on a string. The OCP version depends on an <code>IReportFormatter</code> abstraction and lets each format live in its own class.</p>`,
    naive: {
      label: 'A switch on the format',
      code: `
public sealed class ReportExporter // @class
{
    public byte[] Export(Report report, string format) // @export
    {
        switch (format) // @switch
        {
            case "pdf": // @pdf
                return PdfWriter.Write(report.Title, report.Rows); // @pdf
            case "csv": // @csv
                return Encoding.UTF8.GetBytes(string.Join('\\n', report.Rows.Select(r => string.Join(',', r)))); // @csv
            case "json": // @json
                return JsonSerializer.SerializeToUtf8Bytes(report); // @json
            default: // @default
                throw new NotSupportedException(format); // @default
        }
    }

    public string ContentType(string format) => format switch // @ctype
    {
        "pdf" => "application/pdf", // @ctype
        "csv" => "text/csv", // @ctype
        "json" => "application/json", // @ctype
        _ => throw new NotSupportedException(format) // @ctype
    };
}`
    },
    pattern: {
      label: 'An abstraction per format',
      code: `
public interface IReportFormatter // @iface
{
    string Format { get; } // @iface
    string ContentType { get; } // @iface
    byte[] Write(Report report); // @iface
}

public sealed class PdfFormatter : IReportFormatter { /* ... */ } // @pdf
public sealed class CsvFormatter : IReportFormatter { /* ... */ } // @csv
public sealed class JsonFormatter : IReportFormatter { /* ... */ } // @json

// Closed for modification: never changes when a format is added
public sealed class ReportExporter(IEnumerable<IReportFormatter> formatters) // @class
{
    private readonly Dictionary<string, IReportFormatter> _byName = // @class
        formatters.ToDictionary(f => f.Format); // @class

    public (byte[] Bytes, string ContentType) Export(Report report, string format) // @export
    {
        var f = _byName.GetValueOrDefault(format) ?? throw new NotSupportedException(format); // @export
        return (f.Write(report), f.ContentType); // @export
    }
}

// Composition root
builder.Services.AddSingleton<IReportFormatter, PdfFormatter>(); // @di
builder.Services.AddSingleton<IReportFormatter, CsvFormatter>(); // @di
builder.Services.AddSingleton<IReportFormatter, JsonFormatter>(); // @di`
    },
    scenarios: [
      {
        label: 'Add an Excel (xlsx) export',
        text: 'Sales wants reports in Excel.',
        naive: { lines: ['switch', 'default', 'ctype'], verdict: 'warn', result: 'Two switches in a tested class must both be edited. Miss the second one and the export works but the download has no content type: a runtime <code>NotSupportedException</code> nobody saw coming.', metrics: { 'places edited': 2, 'tested classes reopened': 1 } },
        pattern: { lines: ['di'], verdict: 'ok', result: 'One new class and one registration line. <code>ReportExporter</code> is not opened, so its tests stay valid. The compiler forces <code>XlsxFormatter</code> to provide <code>ContentType</code>.', added: `public sealed class XlsxFormatter : IReportFormatter
{
    public string Format => "xlsx";
    public string ContentType => "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    public byte[] Write(Report report) => XlsxWriter.Write(report);
}
builder.Services.AddSingleton<IReportFormatter, XlsxFormatter>();`, metrics: { 'places edited': 1, 'new class': 1 } }
      },
      {
        label: 'A customer ships its own format as a plugin',
        text: 'A large customer wants a proprietary XML layout, delivered in their own assembly.',
        naive: { lines: ['switch'], verdict: 'err', result: 'Impossible without changing and redeploying <em>your</em> code for <em>their</em> format. The set of formats is closed inside one method.', metrics: { 'your code edited': 'yes' } },
        pattern: { lines: ['class'], verdict: 'ok', result: 'The plugin implements <code>IReportFormatter</code> and registers itself. Your module is open for extension by code you have never seen.', metrics: { 'your code edited': 'no' } }
      },
      {
        label: 'Add a new operation: "preview first 10 rows"',
        text: 'Product wants a preview for every format. This is a new <em>operation</em>, not a new type.',
        naive: { lines: ['class'], verdict: 'ok', result: 'Honest answer: here the switch is easy. Add one method with one switch.', metrics: { 'places edited': 1 } },
        pattern: { lines: ['iface', 'pdf', 'csv', 'json'], verdict: 'warn', result: 'Every formatter must implement the new member. This is the <strong>Expression Problem</strong>: the design is closed against new types but open to pain for new operations. Choose the axis that actually changes more often; Visitor is the tool when operations change more than types.', metrics: { 'classes edited': 4 } }
      }
    ],
    smellsTitle: 'What to notice',
    smells: [
      ['Strategic closure', 'No design is closed against every change. The third scenario shows that the OCP version pays for new <em>operations</em>. Decide which axis is volatile, and close against that one.'],
      ['Type codes as strings', 'The string <code>"pdf"</code> is a type code. Every place that inspects it is a place that must change when the set grows.']
    ],
    takeaway: '<p>OCP is not about never touching code; it is about making the <strong>most frequent change</strong> the cheapest and safest one: a new class instead of an edit to tested code.</p>'
  },
  quiz: [
    { q: 'Who first stated the Open/Closed Principle, and when?', options: ['Robert C. Martin, 2000', 'Bertrand Meyer, 1988', 'Barbara Liskov, 1987', 'The Gang of Four, 1994'], answer: 1, explain: 'Meyer, in Object-Oriented Software Construction (1988). Martin later reformulated it with abstract interfaces.' },
    { q: 'How can a module be closed for modification and open for extension at the same time?', options: ['By making all classes sealed', 'By depending on an abstraction new code can plug into', 'By using reflection to discover new types at runtime', 'By copying the class for each change'], answer: 1, explain: 'Abstraction is the hinge: stable code depends on it, new variants implement it.' },
    { q: 'What does the Expression Problem teach about OCP?', options: ['OCP cannot be achieved in practice', 'Easy to extend along one axis, harder along the other', 'Switch statements are always wrong', 'Interfaces solve every kind of change equally well'], answer: 1, explain: 'OO designs make new types cheap and new operations expensive; switch-based designs the reverse. Close against the axis that changes most.' },
    { q: 'Which is a misconception about OCP?', options: ['It relies on abstractions', 'You must never edit existing code, not even for bugs', 'Repeated switches on a type are a warning sign', 'It relates to Protected Variations'], answer: 1, explain: 'Bug fixes and refactoring are normal. OCP concerns the anticipated kinds of change.' },
    { q: 'A shop adds a new discount type every month. Which design follows OCP?', options: ['A switch on the discount type in the calculator', 'One class per discount behind a common interface', 'A copy of the calculator for each discount', 'A boolean parameter for each discount'], answer: 1, explain: 'The calculator depends on the interface, so a new discount is a new class and the tested code stays closed.' }
  ]
});
