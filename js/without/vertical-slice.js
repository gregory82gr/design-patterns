DPS.patterns['vertical-slice'].without = {
  title: 'Without the pattern',
  intro: `<p>The alternative here is the usual <strong>layer-first</strong> folder structure: <code>Controllers/</code>, <code>Services/</code>, <code>Repositories/</code>, <code>Dtos/</code>. Each folder holds a slice of <em>every</em> feature, and the shared classes inside them keep growing. The structure tells you what the code is made of, but not what the application does.</p>`,
  naive: {
    label: 'Folders by technical layer',
    code: `
// Controllers/OrdersController.cs  (14 actions) // @ctrl
public sealed class OrdersController(IOrderService orders) : ControllerBase { /* Place, Get, Cancel, Refund, ... */ } // @ctrl

// Services/OrderService.cs  (1,200 lines) // @svc
public sealed class OrderService(IOrderRepository repo, IMapper mapper) : IOrderService { /* every order use case */ } // @svc

// Repositories/OrderRepository.cs  (40 methods, shared) // @repo
public sealed class OrderRepository(ShopDbContext db) : IOrderRepository // @repo
{
    public Task<Order?> GetWithLines(Guid id) => db.Orders.Include(o => o.Lines).SingleOrDefaultAsync(o => o.Id == id); // used by 3 features // @shared
}

// Dtos/PlaceOrderDto.cs, Dtos/OrderDto.cs, Dtos/CancelOrderDto.cs ... // @dto`,
    uml: { width: 600, height: 200, nodes: [
      { id: 'ctrl', x: 20, y: 20, w: 170, title: 'OrdersController', fields: ['14 actions'] },
      { id: 'svc', x: 215, y: 20, w: 170, title: 'OrderService', fields: ['1,200 lines'] },
      { id: 'repo', x: 410, y: 20, w: 170, title: 'OrderRepository', fields: ['40 methods'] },
      { id: 'dto', x: 20, y: 120, w: 170, title: 'Dtos/', fields: ['one per request'] },
      { id: 'iface', x: 215, y: 120, w: 365, title: 'IOrderService, IOrderRepository' }
    ], edges: [
      { id: 'a', from: 'ctrl', to: 'svc', type: 'dep' },
      { id: 'b', from: 'svc', to: 'repo', type: 'dep' }
    ] }
  },
  pattern: {
    label: 'Folders by feature',
    code: `
// Features/Orders/PlaceOrder.cs   endpoint + command + validator + handler // @place
// Features/Orders/GetOrder.cs     endpoint + query + one SQL statement // @get
// Features/Orders/CancelOrder.cs  endpoint + command + validator + handler // @cancel
// Domain/Order.cs                 shared rules (Cancel, AddLine, ...) // @domain`,
    uml: { width: 600, height: 210, nodes: [
      { id: 'place', x: 20, y: 20, w: 170, title: 'PlaceOrder.cs' },
      { id: 'get', x: 215, y: 20, w: 170, title: 'GetOrder.cs' },
      { id: 'cancel', x: 410, y: 20, w: 170, opt: true, title: 'CancelOrder.cs' },
      { id: 'order', x: 120, y: 140, w: 170, title: 'Domain/Order' },
      { id: 'dup', x: 330, y: 140, w: 250, opt: true, title: 'Duplicated mapping code' }
    ], edges: [
      { id: 'p1', from: 'place', to: 'order', type: 'dep' },
      { id: 'p2', from: 'cancel', to: 'order', type: 'dep', via: [[495, 110], [240, 110]] }
    ] }
  },
  scenarios: [
    {
      label: 'Add \u201CCancel order\u201D',
      text: 'Customers can cancel an order that hasn\u2019t shipped.',
      naive: { lines: ['ctrl', 'svc', 'repo', 'dto'], nodes: ['ctrl', 'svc', 'repo', 'dto', 'iface'], verdict: 'warn', result: 'Edit the controller, the service and its interface, the repository and its interface, and add a DTO: 6 files in 4 folders, each shared with other features.', metrics: { 'files touched': 6, 'folders': 4 } },
      pattern: { lines: ['cancel'], nodes: ['cancel', 'order'], show: ['cancel'], verdict: 'ok', result: 'Add <code>CancelOrder.cs</code>. The rule \u201Ccan\u2019t cancel a shipped order\u201D lives in <code>Order.Cancel</code> and is reused.', metrics: { 'files touched': 1, 'folders': 1 } }
    },
    {
      label: 'Speed up the order details query',
      text: 'The order details page is slow; the DBA suggests a different query.',
      naive: { lines: ['shared'], nodes: ['repo'], verdict: 'err', result: '<code>GetWithLines</code> is used by three features. Changing it risks them all, so you add <code>GetWithLinesFast</code> next to it. The repository grows again.', metrics: { 'features at risk': 3 } },
      pattern: { lines: ['get'], nodes: ['get'], verdict: 'ok', result: 'Change the SQL in <code>GetOrder.cs</code>. No other slice uses it.', metrics: { 'features at risk': 0 } }
    },
    {
      label: 'Five slices map orders to DTOs',
      text: 'Several slices return almost the same order summary.',
      naive: { lines: ['svc'], nodes: ['svc'], verdict: 'ok', result: 'One shared mapping method in the service. Layers encourage reuse by default.', metrics: { 'copies of the mapping': 1 } },
      pattern: { lines: ['place', 'get'], nodes: ['dup'], show: ['dup'], verdict: 'warn', result: 'The honest cost: similar mapping in several slices. Extract a shared mapper only when the duplication is real and stable, not in advance.', metrics: { 'copies of the mapping': 5 } }
    }
  ],
  smells: [
    ['God service', 'One service class holds every use case of an area.'],
    ['Shotgun surgery', 'A single feature touches many folders.'],
    ['Shared methods with many callers', 'Repository methods that nobody dares to change.']
  ],
  solid: [
    ['srp', 'restored', 'Each slice changes for one reason: its feature.'],
    ['ocp', 'restored', 'New features are new slices; existing slices stay closed.'],
    ['isp', 'supports', 'No large service interfaces that every caller depends on.']
  ],
  takeaway: '<p>Vertical slices optimise for the most common kind of change: one feature at a time. Keep business rules in shared domain objects, and accept a little duplication as the price of independence.</p>'
};
