DPS.patterns.facade.without = {
  title: 'Without the pattern',
  intro: `<p>Without a facade, every client that places an order performs the choreography itself. Each client depends on four subsystem services, knows their order and their failure rules, and those rules are copied as many times as there are clients.</p>`,
  naive: {
    label: 'Each client orchestrates',
    code: `
public sealed class OrdersController(InventoryService inv, PaymentService pay, // @web
                                     ShippingService ship, EmailService mail) : ControllerBase // @web
{
    [HttpPost] public async Task<IActionResult> Post(CartDto dto) // @web
    {
        var r = await inv.ReserveAsync(dto.Items); // @web-steps
        try { var rc = await pay.ChargeAsync(dto.Card, dto.Total); /* ship, mail */ } // @web-steps
        catch (PaymentDeclinedException) { await inv.ReleaseAsync(r); return UnprocessableEntity(); } // @web-comp
        return Created(); // @web
    }
}

public sealed class MobileOrdersEndpoint(InventoryService inv, PaymentService pay, // @mobile
                                         ShippingService ship, EmailService mail) // @mobile
{
    // same four steps, copied // @mobile
}

public sealed class NightlyImportJob(InventoryService inv, PaymentService pay, // @job
                                     ShippingService ship, EmailService mail) // @job
{
    // same steps, but the release on failure was forgotten // @job-bug
}`,
    uml: { width: 640, height: 260, nodes: [
      { id: 'web', x: 20, y: 20, w: 180, title: 'OrdersController' },
      { id: 'mobile', x: 230, y: 20, w: 180, title: 'MobileEndpoint' },
      { id: 'job', x: 440, y: 20, w: 180, title: 'NightlyImportJob' },
      { id: 'inv', x: 20, y: 190, w: 140, title: 'Inventory' },
      { id: 'pay', x: 175, y: 190, w: 140, title: 'Payment' },
      { id: 'ship', x: 330, y: 190, w: 140, title: 'Shipping' },
      { id: 'mail', x: 485, y: 190, w: 140, title: 'Email' }
    ], edges: [
      { id: 'a1', from: 'web', to: 'inv', type: 'dep' }, { id: 'a2', from: 'web', to: 'pay', type: 'dep' }, { id: 'a3', from: 'web', to: 'ship', type: 'dep' }, { id: 'a4', from: 'web', to: 'mail', type: 'dep' },
      { id: 'b1', from: 'mobile', to: 'inv', type: 'dep' }, { id: 'b2', from: 'mobile', to: 'pay', type: 'dep' }, { id: 'b3', from: 'mobile', to: 'ship', type: 'dep' }, { id: 'b4', from: 'mobile', to: 'mail', type: 'dep' },
      { id: 'c1', from: 'job', to: 'inv', type: 'dep' }, { id: 'c2', from: 'job', to: 'pay', type: 'dep' }, { id: 'c3', from: 'job', to: 'ship', type: 'dep' }, { id: 'c4', from: 'job', to: 'mail', type: 'dep' }
    ] }
  },
  pattern: {
    label: 'With Facade',
    code: `
public sealed class OrderFacade(InventoryService inv, PaymentService pay, // @facade
                                ShippingService ship, EmailService mail) // @facade
{
    public async Task<OrderResult> PlaceOrderAsync(Cart cart, Card card) // @facade
    {
        var r = await inv.ReserveAsync(cart.Items); // @steps
        try { /* charge, ship, mail */ return OrderResult.Ok(); } // @steps
        catch (PaymentDeclinedException e) { await inv.ReleaseAsync(r); return OrderResult.Declined(e.Reason); } // @comp
    }
}

public sealed class OrdersController(OrderFacade orders) { /* orders.PlaceOrderAsync(...) */ } // @clients
public sealed class MobileOrdersEndpoint(OrderFacade orders) { /* same one call */ } // @clients
public sealed class NightlyImportJob(OrderFacade orders) { /* same one call */ } // @clients`,
    uml: { width: 640, height: 300, nodes: [
      { id: 'web', x: 20, y: 20, w: 180, title: 'OrdersController' },
      { id: 'mobile', x: 230, y: 20, w: 180, title: 'MobileEndpoint' },
      { id: 'job', x: 440, y: 20, w: 180, title: 'NightlyImportJob' },
      { id: 'facade', x: 230, y: 120, w: 180, title: 'OrderFacade' },
      { id: 'inv', x: 20, y: 230, w: 140, title: 'Inventory' },
      { id: 'pay', x: 175, y: 230, w: 140, title: 'Payment' },
      { id: 'ship', x: 330, y: 230, w: 140, title: 'Shipping' },
      { id: 'mail', x: 485, y: 230, w: 140, title: 'Email' }
    ], edges: [
      { id: 'a', from: 'web', to: 'facade', type: 'dep' }, { id: 'b', from: 'mobile', to: 'facade', type: 'dep' }, { id: 'c', from: 'job', to: 'facade', type: 'dep' },
      { id: 'f1', from: 'facade', to: 'inv', type: 'assoc' }, { id: 'f2', from: 'facade', to: 'pay', type: 'assoc' }, { id: 'f3', from: 'facade', to: 'ship', type: 'assoc' }, { id: 'f4', from: 'facade', to: 'mail', type: 'assoc' }
    ] }
  },
  scenarios: [
    {
      label: 'Add a fraud check before charging',
      text: 'Compliance requires a fraud score check between reserving stock and charging the card.',
      naive: { lines: ['web-steps', 'mobile', 'job'], nodes: ['web', 'mobile', 'job'], verdict: 'err', result: 'Three clients must be changed identically, and each gets a fifth dependency.', metrics: { 'classes edited': 3, 'dependencies per client': 5 } },
      pattern: { lines: ['steps', 'facade'], nodes: ['facade'], verdict: 'ok', result: 'One change in <code>OrderFacade</code>. Clients still have exactly one dependency.', metrics: { 'classes edited': 1, 'dependencies per client': 1 } }
    },
    {
      label: 'Find the stock leak',
      text: 'Stock counts drift down every night. Some reservations are never released.',
      naive: { lines: ['web-comp', 'job-bug'], nodes: ['job', 'inv'], verdict: 'err', result: 'The import job copied the happy path but not the compensation. Each copy of a workflow is a place for such a bug to hide.', metrics: { 'copies of the compensation': '2 of 3' } },
      pattern: { lines: ['comp'], nodes: ['facade', 'inv'], verdict: 'ok', result: 'Compensation is written once; every client gets it.', metrics: { 'copies of the compensation': 1 } }
    },
    {
      label: 'Unit-test the controller',
      text: 'Test that the controller returns 422 when an order is declined.',
      naive: { lines: ['web'], nodes: ['web', 'inv', 'pay', 'ship', 'mail'], verdict: 'warn', result: 'Four subsystem fakes, configured in the right order, just to test an HTTP status code.', metrics: { 'fakes needed': 4 } },
      pattern: { lines: ['clients'], nodes: ['web', 'facade'], verdict: 'ok', result: 'Fake one facade (extract <code>IOrderFacade</code>) that returns <code>Declined</code>.', metrics: { 'fakes needed': 1 } }
    }
  ],
  smells: [
    ['Feature envy / duplicated workflow', 'Several clients reach into the same group of services to perform the same task.'],
    ['Too many constructor parameters', 'Clients depend on everything the workflow needs, not on what they need.'],
    ['Inconsistent error handling', 'Compensation rules exist in some copies and not in others.']
  ],
  solid: [
    ['srp', 'restored', 'Controllers handle HTTP; the facade handles the ordering workflow.'],
    ['dip', 'supports', 'Clients depend on one coarse-grained service (ideally behind an <code>IOrderFacade</code>) instead of four details.'],
    ['isp', 'supports', 'A facade per use case gives each client a small interface shaped by its needs.'],
    ['srp', 'tension', 'A facade that collects every order-related operation becomes a god class. Split by use case (PlaceOrder, CancelOrder, ...).']
  ],
  takeaway: '<p>A facade is the natural home for a <strong>use case</strong>: the order of steps and what happens when one fails. Keep subsystems independent and let one class own the choreography.</p>'
};
