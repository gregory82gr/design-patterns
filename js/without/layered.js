DPS.patterns.layered.without = {
  title: 'Without the pattern',
  intro: `<p>Without any layering, an application becomes a <strong>Big Ball of Mud</strong> (Foote and Yoder, 1997): every class may call every other, SQL sits in controllers, a background job calls a controller action to reuse its logic, and pricing is copied wherever it is needed. Layers are the first, simplest cure. This tab also shows honestly where plain layering stops helping.</p>`,
  naive: {
    label: 'Big Ball of Mud: no layers',
    code: `
public sealed class CheckoutController(SqlConnection cn) : ControllerBase // @checkout
{
    [HttpPost] public async Task<IActionResult> Place(PlaceOrderDto dto) // @checkout
    {
        var prices = await cn.QueryAsync<decimal>("SELECT Price FROM Products WHERE Sku IN @s", new { s = dto.Skus }); // @sql1
        var total = prices.Sum() * 1.24m; // VAT rule, copy #1 // @rule1
        await cn.ExecuteAsync("INSERT INTO Orders (CustomerId, Total) VALUES (@c, @t)", new { c = dto.CustomerId, t = total }); // @sql1
        return Ok(); // @checkout
    }
}

public sealed class InvoiceJob(SqlConnection cn, CheckoutController checkout) // a job using a controller! // @job
{
    public async Task Run() { var total = (await cn.QueryAsync<decimal>("SELECT Price ...")).Sum() * 1.24m; /* copy #2 */ } // @rule2
}

public sealed class AdminController(SqlConnection cn) { /* more SQL, VAT copy #3 */ } // @admin`,
    uml: { width: 600, height: 200, nodes: [
      { id: 'checkout', x: 20, y: 20, w: 180, title: 'CheckoutController', fields: ['SQL + VAT rule'] },
      { id: 'job', x: 220, y: 110, w: 160, title: 'InvoiceJob', fields: ['SQL + VAT rule'] },
      { id: 'admin', x: 400, y: 20, w: 180, title: 'AdminController', fields: ['SQL + VAT rule'] },
      { id: 'db', x: 240, y: 20, w: 120, title: 'Database' }
    ], edges: [
      { id: 'a', from: 'checkout', to: 'db', type: 'dep' },
      { id: 'b', from: 'admin', to: 'db', type: 'dep' },
      { id: 'c', from: 'job', to: 'db', type: 'dep' },
      { id: 'd', from: 'job', to: 'checkout', type: 'dep', label: 'calls', via: [[110, 136]] }
    ] }
  },
  pattern: {
    label: 'Three layers',
    code: `
// Shop.Web // @web
public sealed class OrdersController(OrderService orders) : ControllerBase { /* maps HTTP only */ } // @web
// Shop.Business // @biz
public sealed class OrderService(OrderRepository repo, PricingRules pricing) { /* use cases */ } // @biz
public sealed class PricingRules { public decimal Total(...) => /* the ONE VAT rule */ 0; } // @pricing
// Shop.Data // @data
public sealed class OrderRepository(ShopDbContext db) { /* all SQL / EF here */ } // @data`,
    uml: { width: 600, height: 230, nodes: [
      { id: 'web', x: 20, y: 20, w: 200, stereo: 'layer', title: 'Shop.Web' },
      { id: 'biz', x: 20, y: 100, w: 200, stereo: 'layer', title: 'Shop.Business' },
      { id: 'data', x: 20, y: 180, w: 200, stereo: 'layer', title: 'Shop.Data' },
      { id: 'job', x: 300, y: 20, w: 140, opt: true, title: 'InvoiceJob' },
      { id: 'test', x: 300, y: 100, w: 140, opt: true, title: 'Unit test' },
      { id: 'dapper', x: 300, y: 180, w: 140, opt: true, title: 'Dapper rewrite' }
    ], edges: [
      { id: 'p1', from: 'web', to: 'biz', type: 'dep' },
      { id: 'p2', from: 'biz', to: 'data', type: 'dep' },
      { id: 'p3', from: 'job', to: 'biz', type: 'dep', via: [[370, 80], [180, 80]] },
      { id: 'p4', from: 'test', to: 'biz', type: 'dep' }
    ] }
  },
  scenarios: [
    {
      label: 'VAT changes from 24% to 22%',
      text: 'The VAT rate changes. Every total must use the new rate from tomorrow.',
      naive: { lines: ['rule1', 'rule2', 'admin'], nodes: ['checkout', 'job', 'admin'], verdict: 'err', result: 'Search the code for <code>1.24m</code> and hope you find every copy. Missing one means wrong invoices.', metrics: { 'places to edit': 3 } },
      pattern: { lines: ['pricing'], nodes: ['biz'], verdict: 'ok', result: 'Change <code>PricingRules</code>. Every caller goes through the business layer.', metrics: { 'places to edit': 1 } }
    },
    {
      label: 'A nightly job needs the order logic',
      text: 'A background job must create orders from imported files.',
      naive: { lines: ['job'], nodes: ['job', 'checkout'], verdict: 'err', result: 'The job injects a controller (or copies its code). Controllers depend on HTTP context, so this is fragile and wrong.', metrics: { 'reuse via': 'controller' } },
      pattern: { lines: ['biz'], nodes: ['job', 'biz'], show: ['job'], verdict: 'ok', result: 'The job calls <code>OrderService</code>, exactly like the controller does.', metrics: { 'reuse via': 'business layer' } }
    },
    {
      label: 'Unit test the pricing in OrderService',
      text: 'Test <code>OrderService.PlaceOrder</code> without a database.',
      naive: { lines: ['checkout'], nodes: ['checkout'], verdict: 'err', result: 'Impossible: SQL and rules are in the same method.', metrics: { 'needs DB': 'yes' } },
      pattern: { lines: ['biz', 'data'], nodes: ['test', 'biz', 'data'], show: ['test'], verdict: 'warn', result: 'Better, but not solved: <code>OrderService</code> takes a concrete <code>OrderRepository</code> from Shop.Data, so the test still needs a database or a refactor. This is the limit of plain layering; Clean Architecture inverts that dependency.', metrics: { 'needs DB': 'still yes' } }
    },
    {
      label: 'Replace EF Core with Dapper',
      text: 'The data technology changes for performance.',
      naive: { lines: ['sql1', 'rule2', 'admin'], nodes: ['checkout', 'job', 'admin'], verdict: 'err', result: 'SQL is everywhere; every class is touched.', metrics: { 'layers touched': 'all code' } },
      pattern: { lines: ['data', 'biz'], nodes: ['data', 'biz', 'dapper'], show: ['dapper'], verdict: 'warn', result: 'Mostly contained in Shop.Data, but EF entities and <code>IQueryable</code> used by the business layer leak, so Shop.Business changes too.', metrics: { 'layers touched': 2 } }
    }
  ],
  smells: [
    ['Big Ball of Mud', 'No structure: any class can depend on any other.'],
    ['Duplicated business rules', 'The VAT formula is copied in several places.'],
    ['Wrong-way reuse', 'A job injects a controller to reuse its logic.']
  ],
  solid: [
    ['srp', 'restored', 'Each layer has one kind of responsibility.'],
    ['dip', 'tension', 'Business depends on the concrete data layer: high-level policy depends on low-level detail. Clean/Hexagonal fix this.'],
    ['ocp', 'tension', 'New features usually modify every layer (controller, service, repository).']
  ],
  takeaway: '<p>Layering is the first step out of the mud: one home for each kind of code. Its remaining weakness is the direction of one arrow, business \u2192 data. Keep that in mind; the next patterns (Clean, Hexagonal) are about flipping it.</p>'
};
