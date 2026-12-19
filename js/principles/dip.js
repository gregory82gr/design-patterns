DPS.registerPattern({
  id: 'dip',
  kind: 'principle',
  name: 'Dependency Inversion Principle',
  short: 'DIP',
  section: 'solid',
  category: 'Principle',
  tagline: 'Business rules should not depend on technical details. Details should depend on the rules.',
  learn: {
    intro: {
      text: `<p>In a naive design, dependencies follow the flow of control: the order service calls the database, so it depends on the database class. The most important code, the <strong>business policy</strong>, ends up depending on the most volatile code, the <strong>technical details</strong>. Every change in a detail ripples upward.</p>
<p>The Dependency Inversion Principle reverses that direction: <q>High-level modules should not depend on low-level modules. Both should depend on abstractions. Abstractions should not depend on details. Details should depend on abstractions.</q> The high-level module defines an interface describing what it needs (<code>IOrderRepository</code>), and the low-level module implements it. Control still flows from policy to detail at runtime, but the <em>source-code dependency</em> now points the other way. That is the "inversion".</p>`,
      idea: 'The interface belongs to the code that uses it. The database implements the domain\u2019s abstraction, not the other way round.',
      how: ['Identify a high-level policy that calls a low-level detail (database, e-mail, clock, HTTP).', 'Define an interface in the high-level module, named after what the policy needs.', 'Make the policy depend only on that interface (constructor parameter).', 'Implement the interface in an infrastructure module, and wire it up in the composition root (DI container).'],
      principles: ['Abstraction', 'Ownership inversion', 'Stable Dependencies']
    },
    history: `<p>Robert C. Martin described DIP in a 1996 article for <em>C++ Report</em>, arguing that the dependency structure of well-designed object-oriented code is "inverted" compared with traditional structured, top-down designs. The idea later became the backbone of <strong>Hexagonal Architecture</strong> (Alistair Cockburn, 2005), <strong>Onion Architecture</strong> (Jeffrey Palermo, 2008) and <strong>Clean Architecture</strong> (Martin, 2012), whose "Dependency Rule" says source-code dependencies must point inward, toward the policies.</p>
<p>Three terms are often confused: <strong>Dependency Inversion</strong> is the design principle (direction of dependencies). <strong>Inversion of Control</strong> is the broader idea that a framework calls your code ("don\u2019t call us, we\u2019ll call you"). <strong>Dependency Injection</strong> is a technique (passing dependencies in, usually through the constructor) that makes DIP convenient. You can use DI without following DIP, for example by injecting concrete classes.</p>`,
    smells: [
      ['<code>new</code> of infrastructure inside business code', '<code>new SqlConnection(...)</code>, <code>new SmtpClient()</code>, <code>DateTime.Now</code> inside a domain service.'],
      ['Domain project references infrastructure', 'The core project has a package reference to Entity Framework, Azure SDKs or an e-mail library.'],
      ['Untestable without real systems', 'Unit tests need a database, a network or a real clock.'],
      ['Interfaces named after technology', '<code>ISqlOrderRepository</code> leaks the detail into the abstraction.']
    ],
    misconceptions: [
      '<strong>"DIP means using a DI container."</strong> A container is a convenience. DIP is about which module owns the abstraction and which way the arrows point.',
      '<strong>"Every class needs an interface."</strong> Stable, side-effect-free classes (value objects, <code>string</code>, <code>List&lt;T&gt;</code>) don\u2019t need to be abstracted. Invert dependencies on <em>volatile</em> details.',
      '<strong>"Putting the interface next to the implementation is enough."</strong> If <code>IOrderRepository</code> lives in the infrastructure project, the domain still depends on infrastructure. The abstraction must live with the policy.'
    ],
    dotnet: [
      'ASP.NET Core\u2019s built-in container: <code>builder.Services.AddScoped&lt;IOrderRepository, EfOrderRepository&gt;()</code> in the composition root.',
      '<code>TimeProvider</code> (.NET 8) is an abstraction for the clock, so business code no longer calls <code>DateTime.UtcNow</code> directly.',
      '<code>IHttpClientFactory</code>, <code>ILogger&lt;T&gt;</code>, <code>IOptions&lt;T&gt;</code> are framework abstractions that keep details out of your classes.',
      'Clean Architecture solution layout: <code>Domain</code> \u2190 <code>Application</code> \u2190 <code>Infrastructure</code> / <code>Web</code>. The arrows point inward.'
    ],
    relatedPatterns: [
      ['factory-method', 'The creator depends on the product abstraction, never on concrete products.'],
      ['strategy', 'The context depends on the strategy interface, not on concrete algorithms.'],
      ['observer', 'The subject depends on the observer interface, not on concrete listeners.'],
      ['abstract-factory', 'Creates families of objects behind abstractions, a common way to inject details.'],
      ['adapter', 'Implements the domain\u2019s interface on top of a third-party library.']
    ]
  },
  without: {
    title: 'Violation vs fix',
    intro: `<p>An order service in an online shop. The naive version creates its own SQL repository and SMTP sender. The DIP version declares what it needs as interfaces <em>in the domain</em>, and the infrastructure implements them.</p>`,
    naive: {
      label: 'Policy depends on details',
      code: `
// Project: Shop.Domain  (references Shop.Infrastructure!)
using Shop.Infrastructure; // @using

public sealed class OrderService // @svc
{
    private readonly SqlOrderRepository _orders = new("Server=prod;..."); // @new-repo
    private readonly SmtpEmailSender _email = new("smtp.company.com"); // @new-mail

    public async Task PlaceAsync(Order order) // @place
    {
        order.Validate(); // @rule
        order.PlacedAt = DateTime.UtcNow; // @clock
        await _orders.InsertAsync(order); // @call
        await _email.SendAsync(order.CustomerEmail, "Thanks for your order!"); // @call
    }
}

// Project: Shop.Infrastructure
public sealed class SqlOrderRepository(string cs) { public Task InsertAsync(Order o) { /* ADO.NET */ } } // @sql
public sealed class SmtpEmailSender(string host) { public Task SendAsync(string to, string body) { /* SMTP */ } } // @smtp`
    },
    pattern: {
      label: 'Details depend on the policy',
      code: `
// Project: Shop.Domain  (references nothing)
public interface IOrderRepository { Task AddAsync(Order order); } // @iface
public interface ICustomerNotifier { Task OrderPlacedAsync(Order order); } // @iface

public sealed class OrderService( // @svc
    IOrderRepository orders, ICustomerNotifier notifier, TimeProvider clock) // @svc
{
    public async Task PlaceAsync(Order order) // @place
    {
        order.Validate(); // @rule
        order.PlacedAt = clock.GetUtcNow(); // @clock
        await orders.AddAsync(order); // @call
        await notifier.OrderPlacedAsync(order); // @call
    }
}

// Project: Shop.Infrastructure  (references Shop.Domain)
public sealed class SqlOrderRepository(ShopDbContext db) : IOrderRepository { /* EF Core */ } // @sql
public sealed class EmailNotifier(IEmailSender email) : ICustomerNotifier { /* SMTP */ } // @smtp

// Composition root (Program.cs)
builder.Services.AddScoped<IOrderRepository, SqlOrderRepository>(); // @di
builder.Services.AddScoped<ICustomerNotifier, EmailNotifier>(); // @di
builder.Services.AddSingleton(TimeProvider.System); // @di`
    },
    scenarios: [
      {
        label: 'Unit-test PlaceAsync()',
        text: 'You want a fast test that checks an order gets a timestamp and is saved.',
        naive: { lines: ['new-repo', 'new-mail', 'clock'], verdict: 'err', result: 'Impossible without a real SQL Server, a real SMTP server and the real clock. The test either sends e-mails to customers or is not written at all.', metrics: { 'real systems needed': 3 } },
        pattern: { lines: ['svc', 'clock'], verdict: 'ok', result: 'Pass an in-memory repository, a fake notifier and <code>FakeTimeProvider</code>. The test runs in milliseconds and is deterministic.', added: `var repo = new InMemoryOrderRepository();
var time = new FakeTimeProvider(new DateTimeOffset(2026, 12, 18, 9, 0, 0, TimeSpan.Zero));
var sut = new OrderService(repo, new FakeNotifier(), time);
await sut.PlaceAsync(order);
Assert.Equal(time.GetUtcNow(), repo.Single().PlacedAt);`, metrics: { 'real systems needed': 0 } }
      },
      {
        label: 'Move from SQL Server to PostgreSQL',
        text: 'Operations decides to switch databases.',
        naive: { lines: ['using', 'new-repo', 'sql'], verdict: 'warn', result: 'The <em>domain</em> class is edited to construct a different repository, and the domain project now references a new infrastructure package. Business code changes for a technical reason.', metrics: { 'domain files edited': 1 } },
        pattern: { lines: ['di'], verdict: 'ok', result: 'Write <code>PostgresOrderRepository : IOrderRepository</code> in infrastructure and change one registration line. The domain is not recompiled.', added: `public sealed class PostgresOrderRepository(NpgsqlDataSource ds) : IOrderRepository { /* ... */ }
builder.Services.AddScoped<IOrderRepository, PostgresOrderRepository>();`, metrics: { 'domain files edited': 0 } }
      },
      {
        label: 'Look at the project references',
        text: 'Which way do the compile-time arrows point?',
        naive: { lines: ['using'], verdict: 'err', result: '<b>Domain \u2192 Infrastructure.</b> The stable, valuable code depends on the volatile code. Any infrastructure change can break the build of the business rules.', metrics: { 'arrow': 'outward' } },
        pattern: { lines: ['iface', 'sql', 'smtp'], verdict: 'ok', result: '<b>Infrastructure \u2192 Domain.</b> The interfaces live in the domain, so the infrastructure depends on the policy. Control still flows from policy to database at runtime; only the source dependency is inverted.', metrics: { 'arrow': 'inward' } }
      }
    ],
    smellsTitle: 'What to notice',
    smells: [
      ['Ownership', 'The interfaces are named after <em>needs</em> (<code>ICustomerNotifier.OrderPlacedAsync</code>), not after technology (<code>ISmtpSender</code>). They belong to the domain.'],
      ['The clock is a dependency too', '<code>DateTime.UtcNow</code> is a hidden dependency on a global detail. <code>TimeProvider</code> makes it explicit and replaceable.']
    ],
    takeaway: '<p>Draw the arrows. If your business rules have an arrow pointing to a database, a framework or an SDK, invert it: let the rules declare an interface, and make the detail implement it.</p>'
  },
  quiz: [
    { q: 'What exactly is "inverted" in Dependency Inversion?', options: ['The order in which the methods are called', 'The direction of the source dependency between policy and detail', 'The direction of the inheritance hierarchy between classes', 'The direction of the runtime call'], answer: 1, explain: 'At runtime the policy still calls the detail; at compile time the detail now depends on the policy\u2019s abstraction.' },
    { q: 'Where should IOrderRepository live?', options: ['In the infrastructure project, next to SqlOrderRepository', 'In the domain/application project that uses it', 'In a shared utilities project', 'It does not matter'], answer: 1, explain: 'The abstraction is owned by the high-level module that needs it.' },
    { q: 'DIP, IoC and DI: which statement is correct?', options: ['They are three names for the same technique', 'DI is a technique for DIP; IoC is broader', 'DIP requires a DI container', 'IoC is a class in .NET'], answer: 1, explain: 'You can use DI without DIP (injecting concrete classes) and apply DIP without a container.' },
    { q: 'Which .NET 8 type helps invert the dependency on the system clock?', options: ['Stopwatch', 'TimeProvider', 'DateTime.UtcNow', 'Environment.TickCount'], answer: 1, explain: 'TimeProvider abstracts the clock; tests use FakeTimeProvider.' },
    { q: 'Which architecture style is built around DIP?', options: ['Layered with direct data access from the UI', 'Clean / Onion / Hexagonal architecture', 'Monolithic stored procedures', 'Transaction Script'], answer: 1, explain: 'All three make dependencies point inward toward the domain.' }
  ]
});
