DPS.patterns.cqrs.without = {
  title: 'Without the pattern',
  intro: `<p>The default is <strong>one model for everything</strong>: the same <code>Order</code> entity and the same service are used to place orders and to show lists, dashboards and reports. Each screen adds includes, computed properties and DTO mappings to that one model. Writes get cluttered with read concerns, and reads pay for the structure that writes need.</p>`,
  naive: {
    label: 'One model and one service for reads and writes',
    code: `
public sealed class Order // used for writes AND for every screen // @entity
{
    public List<OrderLine> Lines { get; } = []; // @entity
    public string DisplayStatus => Status switch { /* UI text in the domain */ }; // screen-only // @clutter
    public int ItemCountForList => Lines.Sum(l => l.Quantity); // screen-only // @clutter
}

public sealed class OrderService(ShopDbContext db) // @svc
{
    public async Task<Guid> Place(PlaceOrderDto dto) { /* rules, then SaveChanges */ return default; } // @place
    public Task<List<OrderListDto>> GetMyOrders(Guid customerId) => db.Orders // @read
        .Include(o => o.Lines).ThenInclude(l => l.Product) // loads whole aggregates // @read
        .Where(o => o.CustomerId == customerId) // @read
        .Select(o => new OrderListDto(o.Id, o.ItemCountForList, o.Lines.Sum(l => l.Price * l.Quantity), o.DisplayStatus)) // @read
        .ToListAsync(); // @read
}`,
    uml: { width: 600, height: 190, nodes: [
      { id: 'svc', x: 20, y: 20, w: 200, title: 'OrderService', methods: ['+ Place(dto)', '+ GetMyOrders(id)', '+ GetDashboard()'] },
      { id: 'entity', x: 300, y: 20, w: 260, title: 'Order', fields: ['Lines, rules', 'DisplayStatus (UI)', 'ItemCountForList (UI)'] },
      { id: 'db', x: 300, y: 140, w: 260, title: 'Orders + Lines + Products' }
    ], edges: [
      { id: 'a', from: 'svc', to: 'entity', type: 'dep' },
      { id: 'b', from: 'entity', to: 'db', type: 'dep' }
    ] }
  },
  pattern: {
    label: 'CQRS: separate command and query paths',
    code: `
public sealed class Order { /* rules only, no screen properties */ } // @domain
public sealed class PlaceOrderHandler(ShopDbContext db) { /* command: aggregate + SaveChanges */ } // @cmd
public sealed class GetMyOrdersHandler(DbConnection cn) { /* query: SELECT FROM OrderSummaries */ } // @query
public sealed class OrderSummaryProjector { /* keeps OrderSummaries current */ } // @proj`,
    uml: { width: 600, height: 220, nodes: [
      { id: 'cmd', x: 20, y: 20, w: 190, title: 'PlaceOrderHandler' },
      { id: 'domain', x: 260, y: 20, w: 140, title: 'Order' },
      { id: 'query', x: 20, y: 140, w: 190, title: 'GetMyOrdersHandler' },
      { id: 'summary', x: 260, y: 140, w: 140, title: 'OrderSummaries' },
      { id: 'dash', x: 440, y: 140, w: 140, opt: true, title: 'DashboardView' }
    ], edges: [
      { id: 'p1', from: 'cmd', to: 'domain', type: 'dep' },
      { id: 'p2', from: 'query', to: 'summary', type: 'dep' },
      { id: 'p3', from: 'domain', to: 'summary', type: 'dep', dashed: true, label: 'projection' }
    ] }
  },
  scenarios: [
    {
      label: 'The \u201CMy orders\u201D page is slow',
      text: 'Customers with many orders wait seconds for their list.',
      naive: { lines: ['read'], nodes: ['svc', 'entity', 'db'], verdict: 'err', result: 'The query loads every aggregate with lines and products (3 joins) to compute a count and a total per row.', metrics: { 'joins per request': 3 } },
      pattern: { lines: ['query'], nodes: ['query', 'summary'], verdict: 'ok', result: 'One indexed <code>SELECT</code> from a flat table with precomputed count and total.', metrics: { 'joins per request': 0 } }
    },
    {
      label: 'Add a sales dashboard',
      text: 'Management wants revenue per day and top products.',
      naive: { lines: ['clutter', 'svc'], nodes: ['svc', 'entity'], verdict: 'warn', result: 'Another method in <code>OrderService</code> with heavy LINQ over aggregates, and maybe more computed properties on <code>Order</code>. The domain model grows for a report.', metrics: { 'domain classes changed': 1 } },
      pattern: { lines: ['proj'], nodes: ['dash'], show: ['dash'], verdict: 'ok', result: 'A new read model (<code>DailySales</code>) with its own projection. The write side doesn\u2019t change.', metrics: { 'domain classes changed': 0 } }
    },
    {
      label: 'Admin CRUD for countries',
      text: 'A simple admin page lists, edits and deletes countries.',
      naive: { lines: ['svc'], nodes: ['svc'], verdict: 'ok', result: 'One model is perfect here: the list and the edit form have the same shape.', metrics: { 'models': 1 } },
      pattern: { lines: ['cmd', 'query', 'proj'], nodes: ['cmd', 'query'], verdict: 'warn', result: 'Separate commands, queries and a read model for a table of countries is pure overhead. Apply CQRS where reads and writes really differ.', metrics: { 'models': 2 } }
    }
  ],
  smells: [
    ['Screen properties in the domain', '<code>DisplayStatus</code>, <code>ItemCountForList</code> on the entity.'],
    ['Heavy read queries', 'Loading whole aggregates with many includes to display a list.'],
    ['One service for everything', 'Reads and writes, with different needs, share one class.']
  ],
  solid: [
    ['srp', 'restored', 'Command handlers change state; query handlers read it; each model has one purpose.'],
    ['ocp', 'restored', 'New screens are new read models and projections; the write model stays closed.'],
    ['isp', 'supports', 'Clients depend on small query or command contracts, not on a large service.']
  ],
  takeaway: '<p>CQRS is about admitting that writing and reading are different problems. Start with separate handlers over one database; add separate read models, and asynchronous projections, only where the read side needs them.</p>'
};
