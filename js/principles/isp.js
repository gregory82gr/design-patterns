DPS.registerPattern({
  id: 'isp',
  kind: 'principle',
  name: 'Interface Segregation Principle',
  short: 'ISP',
  section: 'solid',
  category: 'Principle',
  tagline: 'Many small, client-shaped interfaces beat one large general-purpose one.',
  learn: {
    intro: {
      text: `<p>An interface is a promise to its <strong>clients</strong>. When one big interface serves many different clients, each client ends up depending on methods it never calls. That dependency is not free: when any of those methods changes, every client must be recompiled, re-tested and possibly redeployed, and every implementer must provide methods that may make no sense for it.</p>
<p>The Interface Segregation Principle says: <q>Clients should not be forced to depend upon interfaces that they do not use.</q> Design interfaces from the point of view of the code that <em>uses</em> them, not the class that implements them. One class can still implement several small interfaces.</p>`,
      idea: 'Shape interfaces around what each client needs (role interfaces), not around everything an implementation can do (header interfaces).',
      how: ['For each client, list the members it actually uses.', 'Group members that are always used together into a role interface.', 'Let a concrete class implement as many role interfaces as it supports.', 'Have each client depend only on the role interface it needs.'],
      principles: ['Low coupling', 'Role interfaces', 'Least knowledge']
    },
    history: `<p>Robert C. Martin formulated ISP in the mid-1990s while consulting for <strong>Xerox</strong>. Their printer system had a single <code>Job</code> class used by every task: printing, stapling, faxing. A change for one task forced a rebuild of all of them, and builds took about an hour. Splitting <code>Job</code> into role-specific interfaces, one per kind of client, removed the coupling. Martin Fowler later called such client-shaped abstractions <strong>role interfaces</strong>, in contrast to <strong>header interfaces</strong> that simply mirror all public methods of a class.</p>`,
    smells: [
      ['NotImplementedException in implementations', 'A class is forced to implement members it cannot support. This is also an LSP violation.'],
      ['"Fat" interfaces', 'Interfaces with ten or more members, named after a class (<code>IOrderService</code>) rather than a role (<code>IOrderReader</code>).'],
      ['Mocks with many unused setups', 'Tests must stub members the code under test never calls.'],
      ['Header interfaces', 'Interfaces extracted mechanically from a class with "Extract Interface", one per class.']
    ],
    misconceptions: [
      '<strong>"Every interface should have one method."</strong> Cohesive members that clients use together belong together. ISP is about clients, not counts.',
      '<strong>"ISP only matters for compiled languages."</strong> Recompilation was Martin\u2019s original pain, but the conceptual coupling (what a client must know and mock) matters in any language.',
      '<strong>"Big interfaces are fine if one class implements them."</strong> The problem is on the <em>client</em> side: each client is coupled to all members.'
    ],
    dotnet: [
      '<code>IReadOnlyList&lt;T&gt;</code> vs <code>IList&lt;T&gt;</code>: a client that only reads should ask only for reading.',
      '<code>IDisposable</code> and <code>IAsyncDisposable</code> are separate role interfaces; a type implements what it supports.',
      'CQRS separates read and write interfaces (<code>IOrderQueries</code>, <code>IOrderCommands</code>), an ISP decision at architecture level.',
      '<code>Stream</code> is a counter-example: one big class with <code>CanRead</code>/<code>CanSeek</code>/<code>CanWrite</code> flags instead of segregated interfaces.'
    ],
    relatedPatterns: [
      ['observer', 'The observer interface is a perfect role interface: one method, exactly what the subject needs.'],
      ['decorator', 'Small interfaces keep decorators cheap; every extra member must be forwarded.'],
      ['adapter', 'Adapts a wide API to the narrow interface a client wants.'],
      ['facade', 'Offers a simplified interface over a complex subsystem.']
    ]
  },
  without: {
    title: 'Violation vs fix',
    intro: `<p>An office device library. The naive design has one interface for everything a multifunction printer can do. A cheap printer, a scanner app and a fax gateway all depend on it.</p>`,
    naive: {
      label: 'One fat interface',
      code: `
public interface IMultiFunctionDevice // @iface
{
    void Print(Document d); // @print
    Document Scan(); // @scan
    void Fax(Document d, string number); // @fax
    void Staple(int copies); // @staple
}

public sealed class OfficeMachine : IMultiFunctionDevice { /* all four */ } // @office

public sealed class BasicPrinter : IMultiFunctionDevice // @basic
{
    public void Print(Document d) => Spooler.Send(d); // @basic
    public Document Scan() => throw new NotImplementedException(); // @basic-throw
    public void Fax(Document d, string number) => throw new NotImplementedException(); // @basic-throw
    public void Staple(int copies) => throw new NotImplementedException(); // @basic-throw
}

// A client that only prints still depends on Scan, Fax and Staple
public sealed class InvoicePrinter(IMultiFunctionDevice device) // @client
{
    public void PrintInvoice(Invoice i) => device.Print(i.ToDocument()); // @client
}`
    },
    pattern: {
      label: 'Role interfaces',
      code: `
public interface IPrinter { void Print(Document d); } // @print
public interface IScanner { Document Scan(); } // @scan
public interface IFax { void Fax(Document d, string number); } // @fax
public interface IStapler { void Staple(int copies); } // @staple

// One class can play several roles
public sealed class OfficeMachine : IPrinter, IScanner, IFax, IStapler { /* ... */ } // @office

public sealed class BasicPrinter : IPrinter // @basic
{
    public void Print(Document d) => Spooler.Send(d); // @basic
}

// The client asks only for the role it needs
public sealed class InvoicePrinter(IPrinter printer) // @client
{
    public void PrintInvoice(Invoice i) => printer.Print(i.ToDocument()); // @client
}`
    },
    scenarios: [
      {
        label: 'Add a cheap print-only device',
        text: 'Purchasing buys a small printer that can only print.',
        naive: { lines: ['basic', 'basic-throw'], verdict: 'err', result: 'Three members implemented as <code>throw new NotImplementedException()</code>. The type <em>claims</em> it can scan and fax: an ISP violation that becomes an LSP violation.', metrics: { 'fake members': 3 } },
        pattern: { lines: ['basic'], verdict: 'ok', result: '<code>BasicPrinter</code> implements only <code>IPrinter</code>. It cannot be passed to code that needs scanning, so the mistake is a compile error.', metrics: { 'fake members': 0 } }
      },
      {
        label: 'Change Fax() to add a resolution parameter',
        text: 'The fax gateway needs <code>Fax(Document d, string number, int dpi)</code>.',
        naive: { lines: ['fax', 'iface', 'office', 'basic-throw', 'client'], verdict: 'warn', result: 'Every implementer must change, even <code>BasicPrinter</code>, which cannot fax. Every client, including <code>InvoicePrinter</code>, is recompiled and must be re-tested and redeployed.', metrics: { 'types affected': 4 } },
        pattern: { lines: ['fax', 'office'], verdict: 'ok', result: 'Only <code>IFax</code> and the classes that really fax change. <code>InvoicePrinter</code> does not depend on <code>IFax</code> and is unaffected.', metrics: { 'types affected': 2 } }
      },
      {
        label: 'Unit-test InvoicePrinter',
        text: 'You want to verify that an invoice is printed.',
        naive: { lines: ['client', 'iface'], verdict: 'warn', result: 'The fake or mock must satisfy a four-member interface. The test reader cannot tell which members actually matter.', metrics: { 'members to stub': 4 } },
        pattern: { lines: ['client', 'print'], verdict: 'ok', result: 'A one-member fake: <code>class FakePrinter : IPrinter</code>. The dependency documents itself.', metrics: { 'members to stub': 1 } }
      }
    ],
    smellsTitle: 'What to notice',
    smells: [
      ['Who owns the interface?', 'Role interfaces are designed by and for their clients. That idea leads straight to DIP, where the high-level client owns the abstraction.'],
      ['ISP and LSP together', 'A fat interface forces implementers to lie (throwing for unsupported members), which breaks substitutability.']
    ],
    takeaway: '<p>When you write an interface, picture the <strong>caller</strong>, not the implementer. Ask: what is the smallest promise this client needs?</p>'
  },
  quiz: [
    { q: 'ISP says clients should not be forced to depend on\u2026', options: ['Concrete classes they do not own', 'Methods they do not use', 'Abstract classes', 'Other clients'], answer: 1, explain: 'Clients should depend only on the members they actually call.' },
    { q: 'Where did Martin first apply ISP?', options: ['At Microsoft, while designing COM', 'At Xerox, splitting a large Job class', 'In the GoF book, for Facade', 'In Smalltalk-80, for MVC'], answer: 1, explain: 'A change for one task rebuilt everything; segregated interfaces fixed it.' },
    { q: 'A class implements an interface member with throw new NotImplementedException(). This suggests\u2026', options: ['ISP and LSP problems', 'Good defensive coding', 'A Singleton', 'Nothing'], answer: 0, explain: 'The interface is too wide (ISP) and the class cannot honor it (LSP).' },
    { q: 'What is a "role interface"?', options: ['An interface that mirrors all public methods of a class', 'An interface shaped around what one kind of client needs', 'An interface for user roles', 'An abstract class'], answer: 1, explain: 'Role interfaces are client-shaped; header interfaces mirror an implementation.' },
    { q: 'Which .NET API choice follows ISP?', options: ['Taking IReadOnlyList<T> when you only read', 'Taking List<T> in every method', 'Checking Stream.CanSeek first', 'Taking object and casting it'], answer: 0, explain: 'Asking only for read access keeps the client\u2019s dependency minimal.' }
  ]
});
