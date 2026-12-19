(function () {
  const h = DPS.h;

  DPS.registerPattern({
    id: 'facade',
    name: 'Facade',
    section: 'gof',
    category: 'Structural',
    tagline: 'One simple entry point in front of a complex subsystem.',
    learn: {
      intro: {
        text: `<p>Facade is a structural pattern about <em>simplifying access</em>. Large systems are built from subsystems with many classes, each with its own API and rules: inventory, payments, shipping, notifications. Each subsystem may be well designed, yet using them <em>together</em> correctly requires knowing the right order of calls, the data each one needs, and how to undo earlier steps when a later one fails.</p><p>A <strong>facade</strong> is a class that offers a small, task-oriented interface (<code>PlaceOrderAsync</code>) and internally coordinates the subsystem classes. Clients talk to the facade; the subsystems don\u2019t know the facade exists. Crucially, the facade does not <em>hide</em> the subsystem: clients that need fine-grained control can still use it directly. It just makes the common case simple.</p><p>Facade is mainly a tool for <strong>reducing coupling</strong> between layers. In layered and Clean architectures, application services ("use cases") are often facades over the domain and infrastructure. In microservices, an API gateway or a "backend for frontend" plays the same role at network level.</p>`,
        idea: 'Put a simple, use-case-shaped interface in front of a group of classes, so that most clients depend on one class instead of many.',
        how: ['Identify a common task that needs several subsystem classes.', 'Create a facade class with a method for that task.', 'Inject the subsystem services into the facade and orchestrate them there (order, data mapping, compensation).', 'Let clients depend on the facade; keep the subsystem available for advanced uses.'],
        principles: ['Least knowledge (Law of Demeter)', 'Loose coupling', 'Layering']
      },
      exampleTitle: 'Placing an order',
      problem: `<p>The web controller, the mobile API and a nightly import all place orders. Each needs to reserve stock, charge the card, book a courier and send a confirmation, in that order, and release the stock if the payment fails. Three copies of that choreography exist; one of them forgets to release stock on failure, and every client depends on four subsystems.</p>`,
      solution: `<p><code>OrderFacade.PlaceOrderAsync(cart, card)</code> encapsulates the choreography once, including the compensation step. The controller, the API and the import job depend on one class. The subsystems remain usable directly (for example, the warehouse admin screen still talks to <code>InventoryService</code>).</p>`,
      analogy: 'A restaurant waiter. You order "the menu of the day"; the waiter coordinates kitchen, bar and cashier. You could walk into the kitchen yourself, but you rarely need to.',
      participants: [
        ['Facade (OrderFacade)', 'Knows which subsystem classes handle a request and delegates in the right order.'],
        ['Subsystem classes (InventoryService, PaymentService, ShippingService, EmailService)', 'Do the actual work; unaware of the facade.'],
        ['Clients (OrdersController, ImportJob)', 'Use the facade for the common task.']
      ],
      whenUse: [
        'A common task needs several subsystem classes in a specific order.',
        'You want to decouple clients (UI, API, jobs) from subsystem details.',
        'You are layering a system and want each layer to expose a narrow entry point.'
      ],
      whenNot: [
        'The facade turns into a "god class" with dozens of unrelated methods. Split it by use case.',
        'It just forwards one call to one class: that adds indirection with no simplification.',
        'Clients genuinely need the full flexibility of the subsystem.'
      ],
      dotnet: [
        '<code>HttpClient</code> is a facade over handlers, connection pooling, DNS, TLS and HTTP/2 framing.',
        '<code>File.ReadAllTextAsync</code> hides streams, encodings and buffers behind one call.',
        'ASP.NET Core <code>WebApplication</code> fronts hosting, configuration, DI and the middleware pipeline.',
        'MediatR-style command handlers and application services are per-use-case facades in Clean Architecture.'
      ],
      pros: ['Simple API for common tasks.', 'Clients are decoupled from subsystem details (fewer dependencies).', 'Cross-cutting orchestration (order, compensation) is written once.'],
      cons: ['Can grow into a god object.', 'One more layer to maintain and test.'],
      related: ['adapter', 'mediator', 'abstract-factory', 'singleton']
    },
    principle: {
      uml: {
        width: 680, height: 320,
        nodes: [
          { id: 'client', x: 20, y: 30, w: 120, title: 'Client' },
          { id: 'facade', x: 220, y: 20, w: 200, title: 'Facade', methods: ['+ Operation()'] },
          { id: 's1', x: 210, y: 200, w: 110, title: 'ClassA' },
          { id: 's2', x: 340, y: 200, w: 110, title: 'ClassB' },
          { id: 's3', x: 470, y: 200, w: 110, title: 'ClassC' },
          { id: 's4', x: 340, y: 260, w: 110, title: 'ClassD' }
        ],
        frames: [{ x: 195, y: 170, w: 470, h: 135, label: 'subsystem' }],
        edges: [
          { id: 'e1', from: 'client', to: 'facade', type: 'assoc' },
          { id: 'f1', from: 'facade', to: 's1', type: 'assoc' },
          { id: 'f2', from: 'facade', to: 's2', type: 'assoc' },
          { id: 'f3', from: 'facade', to: 's3', type: 'assoc' },
          { id: 'x1', from: 's2', to: 's4', type: 'assoc' },
          { id: 'x2', from: 's3', to: 's4', type: 'dep' }
        ],
        notes: [{ x: 450, y: 30, w: 210, text: 'Subsystem classes do\nnot know the facade.\nClients may still use\nthem directly.' }]
      },
      map: [['facade', 'Facade', 'OrderFacade'], ['s1', 'Subsystem classes', 'InventoryService, PaymentService, ShippingService, EmailService'], ['client', 'Client', 'OrdersController, ImportJob']]
    },
    labIntro: 'Press <b>Place order</b>: one call from the controller, four coordinated subsystem calls behind the facade. Then tick <b>Card is declined</b> and place it again to see the facade compensate by releasing the stock.',
    uml: {
      width: 900, height: 380,
      nodes: [
        { id: 'client', x: 20, y: 30, w: 200, title: 'OrdersController', methods: ['+ Post(cart)'] },
        { id: 'facade', x: 290, y: 20, w: 325, title: 'OrderFacade', methods: ['+ PlaceOrderAsync(cart, card): OrderResult'] },
        { id: 'inv', x: 20, y: 230, w: 200, title: 'InventoryService', methods: ['+ Reserve(items)', '+ Release(reservation)'] },
        { id: 'pay', x: 240, y: 230, w: 200, title: 'PaymentService', methods: ['+ Charge(card, amount)'] },
        { id: 'ship', x: 460, y: 230, w: 200, title: 'ShippingService', methods: ['+ BookCourier(address)'] },
        { id: 'mail', x: 680, y: 230, w: 200, title: 'EmailService', methods: ['+ SendConfirmation(order)'] }
      ],
      frames: [{ x: 10, y: 200, w: 880, h: 125, label: 'subsystem (unchanged, still usable directly)' }],
      edges: [
        { id: 'e-client', from: 'client', to: 'facade', type: 'assoc', label: 'one dependency' },
        { id: 'f-inv', from: 'facade', to: 'inv', type: 'assoc', via: [[340, 150], [120, 150]] },
        { id: 'f-pay', from: 'facade', to: 'pay', type: 'assoc', via: [[400, 160], [340, 160]] },
        { id: 'f-ship', from: 'facade', to: 'ship', type: 'assoc', via: [[500, 160], [560, 160]] },
        { id: 'f-mail', from: 'facade', to: 'mail', type: 'assoc', via: [[560, 150], [780, 150]] }
      ],
      notes: [{ x: 640, y: 30, w: 240, text: 'Order of calls and the\ncompensation on failure\nare written once, here.' }]
    },
    initState: () => ({ declined: false, stock: 5, reserved: 0, charged: false, booked: false, mailed: false, status: null }),
    layoutStates: [{ reserved: 1, charged: true, booked: true, mailed: true, status: 'ok' }],
    code: st => `
public sealed class OrderFacade( // @facade
    InventoryService inventory, PaymentService payments, // @facade
    ShippingService shipping, EmailService email, ILogger<OrderFacade> log) // @facade
{
    public async Task<OrderResult> PlaceOrderAsync(Cart cart, Card card) // @place
    {
        Reservation r = await inventory.ReserveAsync(cart.Items); // 1 // @reserve
        try // @try
        {
            Receipt receipt = await payments.ChargeAsync(card, cart.Total); // 2 // @charge
            Tracking t = await shipping.BookCourierAsync(cart.Address); // 3 // @ship
            await email.SendConfirmationAsync(cart.Customer, receipt, t); // 4 // @mail
            return OrderResult.Ok(receipt.Id, t.Number); // @ok
        }
        catch (PaymentDeclinedException ex) // @catch
        {
            await inventory.ReleaseAsync(r); // compensation, written once // @release
            log.LogWarning(ex, "Payment declined"); // @release
            return OrderResult.Declined(ex.Reason); // @declined
        }
    }
}

// Client: depends on ONE class instead of four
[HttpPost("orders")] // @client
public async Task<IActionResult> Post(CartDto dto, OrderFacade orders) // @client
{
    var result = await orders.PlaceOrderAsync(dto.ToCart(), dto.Card); // @client-call
    return result.Success ? Ok(result) : UnprocessableEntity(result.Error); // @client-ret
}${st.declined ? '\n\n// (lab) the test card 4000 0000 0000 0002 is always declined // @note' : ''}`,
    runtime: st => ({
      width: 740, height: 250,
      objects: [
        { id: 'client', x: 15, y: 20, w: 170, label: ': OrdersController', sub: st.status ? (st.status === 'ok' ? '201 Created' : '422 Declined') : 'POST /orders', cls: st.status === 'declined' ? 'err' : (st.status ? 'active' : '') },
        { id: 'facade', x: 270, y: 20, w: 190, label: ': OrderFacade', cls: 'core' },
        { id: 'inv', x: 15, y: 160, w: 165, label: ': InventoryService', sub: `stock ${st.stock - st.reserved} \u00B7 reserved ${st.reserved}` },
        { id: 'pay', x: 195, y: 160, w: 165, label: ': PaymentService', sub: st.charged === 'declined' ? 'declined' : (st.charged ? 'charged \u20AC979.01' : 'idle'), cls: st.charged === 'declined' ? 'err' : (st.charged ? 'active' : '') },
        { id: 'ship', x: 375, y: 160, w: 165, label: ': ShippingService', sub: st.booked ? 'courier booked' : 'idle', cls: st.booked ? 'active' : '' },
        { id: 'mail', x: 555, y: 160, w: 165, label: ': EmailService', sub: st.mailed ? 'confirmation sent' : 'idle', cls: st.mailed ? 'active' : '' }
      ],
      frames: [{ x: 5, y: 135, w: 725, h: 95, label: 'subsystem' }],
      links: [
        { id: 'l-client', from: 'client', to: 'facade' },
        { id: 'l-inv', from: 'facade', to: 'inv' },
        { id: 'l-pay', from: 'facade', to: 'pay' },
        { id: 'l-ship', from: 'facade', to: 'ship' },
        { id: 'l-mail', from: 'facade', to: 'mail' }
      ]
    }),
    controls: api => {
      const chk = h('input', { type: 'checkbox', class: 'decl-chk', onchange: e => api.run(s => { s.declined = e.target.checked; }) });
      return h('div', { class: 'ctl-row' },
        h('label', { class: 'ctl ctl-check' }, chk, h('span', null, 'Card is declined')),
        h('div', { class: 'ctl ctl-actions' }, h('button', { class: 'btn btn-primary', onclick: () => api.run('place') }, 'Place order')));
    },
    updateControls: (root, st) => { const c = root.querySelector('.decl-chk'); if (c) c.checked = st.declined; },
    actions: {
      place: st => {
        const reset = x => { x.reserved = 0; x.charged = false; x.booked = false; x.mailed = false; x.status = null; };
        const steps = [
          { text: 'The controller makes <strong>one</strong> call: <code>orders.PlaceOrderAsync(cart, card)</code>. It doesn\u2019t know four services are involved.',
            lines: ['client', 'client-call', 'place'], uml: { nodes: ['client', 'facade'], edges: ['e-client'] }, rt: { objects: ['client', 'facade'], links: ['l-client'] },
            msg: { from: 'client', to: 'facade', label: 'PlaceOrderAsync()' }, after: reset },
          { text: 'Step 1: the facade reserves stock, so nobody else can buy the last laptop while payment runs.',
            lines: ['reserve'], uml: { nodes: ['facade', 'inv'], edges: ['f-inv'] }, rt: { objects: ['facade', 'inv'], links: ['l-inv'] },
            msg: { from: 'facade', to: 'inv', label: 'ReserveAsync(items)' }, after: x => { x.reserved = 1; }, log: 'inventory: reserved 1 \u00D7 Laptop' },
          { text: 'Step 2: charge the card.',
            lines: ['try', 'charge'], uml: { nodes: ['facade', 'pay'], edges: ['f-pay'] }, rt: { objects: ['facade', 'pay'], links: ['l-pay'] },
            msg: { from: 'facade', to: 'pay', label: 'ChargeAsync(card, \u20AC979.01)' } }
        ];
        if (st.declined) steps.push(
          { text: 'The payment service throws <code>PaymentDeclinedException</code>.', lines: ['charge', 'catch'], uml: { nodes: ['pay'] }, rt: { objects: ['pay', 'facade'], links: ['l-pay'] },
            msg: { from: 'pay', to: 'facade', label: 'Declined', kind: 'err' }, after: x => { x.charged = 'declined'; }, log: { text: 'payments: card declined (insufficient funds)', kind: 'err' } },
          { text: '<strong>Compensation:</strong> the facade releases the reservation. Because this logic lives in the facade, every client (web, mobile, import job) gets it for free.', lines: ['release'], uml: { nodes: ['facade', 'inv'], edges: ['f-inv'] }, rt: { objects: ['facade', 'inv'], links: ['l-inv'] },
            msg: { from: 'facade', to: 'inv', label: 'ReleaseAsync(r)' }, after: x => { x.reserved = 0; }, log: { text: 'inventory: reservation released', kind: 'warn' } },
          { text: 'The controller gets <code>OrderResult.Declined</code> and returns 422. Shipping and e-mail were never touched.', lines: ['declined', 'client-ret'], uml: { nodes: ['client', 'facade'], edges: ['e-client'] }, rt: { objects: ['client', 'facade'], links: ['l-client'] },
            msg: { from: 'facade', to: 'client', label: 'Declined', kind: 'err' }, after: x => { x.status = 'declined'; }, log: { text: 'HTTP 422: payment declined', kind: 'err' } });
        else steps.push(
          { text: 'Payment succeeds and returns a receipt.', lines: ['charge'], uml: { nodes: ['pay'] }, rt: { objects: ['pay', 'facade'], links: ['l-pay'] },
            msg: { from: 'pay', to: 'facade', label: 'Receipt', kind: 'return' }, after: x => { x.charged = true; }, log: 'payments: charged \u20AC979.01' },
          { text: 'Step 3: book the courier with the shipping address.', lines: ['ship'], uml: { nodes: ['facade', 'ship'], edges: ['f-ship'] }, rt: { objects: ['facade', 'ship'], links: ['l-ship'] },
            msg: { from: 'facade', to: 'ship', label: 'BookCourierAsync()' }, after: x => { x.booked = true; }, log: 'shipping: courier booked, tracking GR-55120' },
          { text: 'Step 4: send the confirmation e-mail, which needs data from steps 2 and 3. The facade maps that data; the client never sees receipts or tracking objects.', lines: ['mail'], uml: { nodes: ['facade', 'mail'], edges: ['f-mail'] }, rt: { objects: ['facade', 'mail'], links: ['l-mail'] },
            msg: { from: 'facade', to: 'mail', label: 'SendConfirmationAsync()' }, after: x => { x.mailed = true; x.stock -= 1; x.reserved = 0; }, log: 'email: confirmation sent to maria@example.com' },
          { text: 'The controller receives a simple <code>OrderResult</code> and returns 201. One dependency instead of four.', lines: ['ok', 'client-ret'], uml: { nodes: ['client', 'facade'], edges: ['e-client'] }, rt: { objects: ['client', 'facade'], links: ['l-client'] },
            msg: { from: 'facade', to: 'client', label: 'OrderResult.Ok', kind: 'return' }, after: x => { x.status = 'ok'; }, log: { text: 'HTTP 201: order placed', kind: 'ok' } });
        return steps;
      }
    },
    quiz: [
      { q: 'What is the main goal of a facade?', options: ['Converting one interface into another', 'A simple interface for a common task over a subsystem', 'Controlling access to one object', 'Adding behavior to one object at runtime by wrapping it'], answer: 1, explain: 'Facade simplifies; Adapter converts.' },
      { q: 'Do subsystem classes know about the facade?', options: ['Yes, they call it back with results', 'No, the dependency points only from facade to subsystem', 'Yes, they register with it at application startup', 'Only the subsystem\'s entry class does'], answer: 1, explain: 'Subsystems remain independent and reusable without the facade.' },
      { q: 'Can clients still use the subsystem directly?', options: ['No, the facade makes the subsystem classes internal', 'Yes; it simplifies the common case, it need not hide', 'Only through reflection', 'Only from unit tests'], answer: 1, explain: 'A facade is a convenience, not necessarily an access barrier.' },
      { q: 'Main risk of a facade?', options: ['It becomes a god object with many unrelated methods', 'It changes the subsystem\'s interface for everyone', 'It needs one subclass for every subsystem class', 'It cannot be replaced by a fake in tests'], answer: 0, explain: 'Keep facades focused on use cases; split when they grow.' },
      { q: 'Facade vs Mediator?', options: ['Facade: one-way to a subsystem; Mediator: two-way between colleagues', 'Mediator: one-way to a subsystem; Facade: two-way between colleagues', 'Facade adds behavior; Mediator removes it', 'They are two names for the same pattern'], answer: 0, explain: 'Subsystem classes don\u2019t know the facade; colleagues in Mediator talk through the mediator.' }
    ]
  });
})();
