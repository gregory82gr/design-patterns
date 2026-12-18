DPS.patterns.clean.without = {
  title: 'Without the pattern',
  intro: `<p>The \u201Cwithout\u201D version here is not chaos; it is ordinary <strong>layered</strong> code where the business service depends directly on infrastructure: EF Core and the Stripe SDK. It is well organised, yet the most important code (the rules) is chained to the most volatile code (frameworks and vendors). The scenarios also show one case where Clean Architecture is the worse choice.</p>`,
  naive: {
    label: 'Business layer depends on EF Core and Stripe',
    code: `
public sealed class OrderService(ShopDbContext db, StripeClient stripe) // concrete infrastructure // @svc
{
    public async Task<int> PlaceOrder(PlaceOrderDto dto) // @svc
    {
        var order = new OrderEntity { Lines = dto.Lines.Select(...).ToList() }; // EF entity // @entity
        if (order.Lines.Count == 0) throw new ValidationException("Empty"); // @rule
        await new PaymentIntentService(stripe).CreateAsync(new() { Amount = (long)(order.Total * 100) }); // Stripe SDK // @stripe
        db.Orders.Add(order); await db.SaveChangesAsync(); // EF Core // @ef
        return order.Id; // @svc
    }
}

public sealed class CountriesController(ShopDbContext db) : ControllerBase // @crud
{ [HttpGet] public Task<List<Country>> Get() => db.Countries.ToListAsync(); } // @crud`,
    uml: { width: 600, height: 200, nodes: [
      { id: 'svc', x: 20, y: 20, w: 200, title: 'OrderService', fields: ['rules'] },
      { id: 'ef', x: 300, y: 20, w: 140, title: 'EF Core' },
      { id: 'stripe', x: 300, y: 110, w: 140, title: 'Stripe SDK' },
      { id: 'paypal', x: 460, y: 110, w: 120, opt: true, title: 'PayPal SDK' },
      { id: 'crud', x: 20, y: 130, w: 200, title: 'CountriesController' }
    ], edges: [
      { id: 'a', from: 'svc', to: 'ef', type: 'dep' },
      { id: 'b', from: 'svc', to: 'stripe', type: 'dep' },
      { id: 'c', from: 'crud', to: 'ef', type: 'dep', via: [[260, 156], [260, 40]] }
    ] }
  },
  pattern: {
    label: 'Clean: the core owns the interfaces',
    code: `
public sealed class Order { public static Order Create(...) { /* rules */ } } // Domain // @domain
public interface IPaymentGateway { Task Charge(Money amount, CancellationToken ct); } // Application port // @port
public sealed class PlaceOrderHandler(IOrderRepository orders, IPaymentGateway payments) { /* use case */ } // @handler
public sealed class StripeGateway(StripeClient s) : IPaymentGateway { /* adapter */ } // Infrastructure // @adapter
// Countries lookup: use case + port + adapter + mapping... for one SELECT // @crud`,
    uml: { width: 600, height: 230, nodes: [
      { id: 'handler', x: 20, y: 20, w: 190, title: 'PlaceOrderHandler' },
      { id: 'port', x: 260, y: 20, w: 170, kind: 'interface', stereo: 'port', title: 'IPaymentGateway' },
      { id: 'stripe', x: 260, y: 150, w: 150, title: 'StripeGateway' },
      { id: 'paypal', x: 430, y: 150, w: 150, opt: true, title: 'PayPalGateway' },
      { id: 'fake', x: 20, y: 150, w: 190, opt: true, title: 'FakePaymentGateway' },
      { id: 'crud', x: 445, y: 20, w: 150, opt: true, title: '4 types, 1 query' }
    ], edges: [
      { id: 'p1', from: 'handler', to: 'port', type: 'dep' },
      { id: 'p2', from: 'stripe', to: 'port', type: 'realize', via: [[335, 120]] },
      { id: 'p3', from: 'paypal', to: 'port', type: 'realize', via: [[505, 120], [345, 120]] },
      { id: 'p4', from: 'fake', to: 'port', type: 'realize', via: [[115, 120], [325, 120]] }
    ] }
  },
  scenarios: [
    {
      label: 'Switch Stripe to PayPal',
      text: 'Finance negotiates better fees with PayPal.',
      naive: { lines: ['stripe', 'svc'], nodes: ['svc', 'stripe', 'paypal'], show: ['paypal'], verdict: 'err', result: '<code>OrderService</code>, the business class, is edited to use another SDK, and so is every other service that charges cards. Business code is retested for a vendor change.', metrics: { 'business classes edited': 'all that pay' } },
      pattern: { lines: ['adapter'], nodes: ['paypal', 'port'], show: ['paypal'], verdict: 'ok', result: 'Write <code>PayPalGateway : IPaymentGateway</code> and change one DI line. The use case and domain are untouched.', metrics: { 'business classes edited': 0 } }
    },
    {
      label: 'Test the \u201Cempty order\u201D rule',
      text: 'Write a fast unit test for the rule and for \u201Cpayment happens before save\u201D.',
      naive: { lines: ['svc', 'ef', 'stripe'], nodes: ['svc', 'ef', 'stripe'], verdict: 'err', result: 'The constructor needs a real <code>ShopDbContext</code> and <code>StripeClient</code>: a test database and a Stripe sandbox, or heavy mocking of SDK classes.', metrics: { 'test needs': 'DB + Stripe' } },
      pattern: { lines: ['handler', 'domain'], nodes: ['handler', 'fake'], show: ['fake'], verdict: 'ok', result: 'Pass an in-memory repository and a <code>FakePaymentGateway</code> that records calls. Runs in milliseconds.', added: `var payments = new FakePaymentGateway();
var handler = new PlaceOrderHandler(new InMemoryOrderRepository(), payments);
await Assert.ThrowsAsync<DomainException>(() => handler.Handle(new(id, []), default));
Assert.Empty(payments.Charges);`, metrics: { 'test needs': 'nothing' } }
    },
    {
      label: 'A simple lookup: list countries',
      text: 'The UI needs <code>GET /countries</code>, a plain list from a table.',
      naive: { lines: ['crud'], nodes: ['crud'], verdict: 'ok', result: 'One line of EF Core in a controller. For a lookup with no rules, this is the right amount of code.', metrics: { 'types added': 0 } },
      pattern: { lines: ['crud'], nodes: ['crud'], show: ['crud'], verdict: 'warn', result: 'Followed dogmatically: a query object, handler, port, adapter and DTO mapping for one SELECT. Clean Architecture pays off for rules, not for lookups; many teams let simple queries read the database directly.', metrics: { 'types added': 4 } }
    }
  ],
  smells: [
    ['Business code imports vendor SDKs', '<code>using Stripe;</code> inside a business service.'],
    ['Untestable rules', 'A unit test of a rule needs a database or an external sandbox.'],
    ['Volatile dependencies', 'The most stable code depends on the least stable code.']
  ],
  solid: [
    ['dip', 'restored', 'High-level policy (use cases) owns the abstractions; low-level details implement them.'],
    ['ocp', 'restored', 'New infrastructure is a new adapter; the core is closed for modification.'],
    ['srp', 'supports', 'Domain rules, use-case orchestration and technology each have their own place.'],
    ['isp', 'supports', 'Ports are small and shaped by what each use case needs.']
  ],
  takeaway: '<p>Clean Architecture changes one thing compared with layering: the core owns the interfaces and the infrastructure implements them. Use it where the rules are valuable, and don\u2019t force it on code that has no rules to protect.</p>'
};
