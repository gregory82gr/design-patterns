(function () {
  const h = DPS.h;
  const FAIL = {
    none: { label: 'All steps succeed' },
    pay: { label: 'Payment declined' },
    ship: { label: 'No courier available' }
  };
  const fresh = () => ({ fail: 'none', events: [], ord: 'idle', inv: 'idle', pay: 'idle', ship: 'idle' });

  DPS.registerPattern({
    id: 'saga-choreography',
    name: 'Saga (Choreography)',
    section: 'microservices',
    category: 'Coordination',
    tagline: 'Each service does its local step when it hears an event, then publishes its own; no one is in charge.',
    learn: {
      intro: {
        text: `<p>A saga turns a multi-service business transaction into a series of local transactions with compensations (see <em>Saga (Orchestration)</em> for the background). The <strong>choreography</strong> style coordinates those steps without any central coordinator. Each service subscribes to the events it cares about, does its local work, and publishes a new event saying what happened. The next service reacts to that event, and so on, like dancers who each know their part and respond to each other\u2019s moves.</p><p>Compensation works the same way: when a step fails, the failing service publishes a failure event (<code>PaymentDeclined</code>), and the services that completed earlier steps listen for it and undo their own work. Nobody holds the overall state; it is spread across the services and the event history.</p><p>Choreography is attractive because it is <strong>loosely coupled</strong> and simple to start: services only know event contracts, there is no extra component to run, and adding a new <em>listener</em> (say, a loyalty-points service) needs no change anywhere else. The cost appears as the flow grows. The business process is no longer written down in one place; to understand it you must read the subscriptions of every service. Cycles and race conditions become possible, and answering \u201Cwhere is order 42 stuck?\u201D needs distributed tracing and correlation ids.</p><p>A common rule of thumb: choreography for short flows with few participants, orchestration once a process has more than three or four steps, branches or timeouts.</p>`,
        idea: 'Coordinate a distributed transaction purely through domain events: each participant reacts to events, performs its local transaction, and publishes the outcome; failure events trigger compensations in the services concerned.',
        how: ['Define the domain events for each step and each failure (OrderPlaced, StockReserved, PaymentDeclined ...).', 'Each service subscribes to the events that trigger its step or its compensation.', 'Publish outcome events reliably (outbox) and handle them idempotently (inbox).', 'Propagate a correlation id and use tracing to see the end-to-end flow.'],
        principles: ['Loose coupling', 'Event-driven', 'Decentralized control']
      },
      exampleTitle: 'The same order flow, driven by events',
      problem: `<p>The team wants Orders, Inventory, Payments and Shipping to cooperate on placing an order without Orders knowing the details of the others, and without running a separate workflow engine. Each team should be able to deploy independently, and new services (loyalty, analytics) should be able to join the flow by listening to existing events.</p>`,
      solution: `<p>Orders publishes <code>OrderPlaced</code>. Inventory reserves stock and publishes <code>StockReserved</code>. Payments charges and publishes <code>PaymentCharged</code> or <code>PaymentDeclined</code>. Shipping schedules and publishes <code>ShipmentScheduled</code> or <code>ShippingUnavailable</code>. Orders approves on <code>ShipmentScheduled</code> and rejects on any failure; Inventory releases on failures; Payments refunds on <code>ShippingUnavailable</code>.</p>`,
      analogy: 'A relay race. No coach runs alongside shouting instructions; each runner starts when the baton reaches them. If a runner falls, the others see it and stop on their own.',
      participants: [
        ['Participants (Orders, Inventory, Payments, Shipping)', 'Each reacts to events, performs a local transaction and publishes an outcome event.'],
        ['Domain events', 'The contract between services: success and failure events.'],
        ['Event bus / broker', 'Delivers each event to every subscriber.'],
        ['Compensating handlers', 'Listen for failure events and undo the service\u2019s own earlier step.']
      ],
      whenUse: [
        'Short flows (2\u20134 steps) with few participants.',
        'Teams that want maximum autonomy and no central component.',
        'Many independent listeners that react to the same business events.'
      ],
      whenNot: [
        'Long or branching processes: the flow becomes hard to see and change.',
        'When you must answer \u201Cwhat state is this process in?\u201D easily.',
        'Cyclic dependencies between services\u2019 events.'
      ],
      dotnet: [
        'Any broker client: MassTransit <code>IConsumer&lt;T&gt;</code>, NServiceBus <code>IHandleMessages&lt;T&gt;</code>, Wolverine handlers, Azure Service Bus topics.',
        'Publish via the Outbox; consume via the Inbox.',
        'OpenTelemetry (<code>System.Diagnostics.Activity</code>) to trace a flow across services.',
        'AsyncAPI documents to describe who publishes and who subscribes.'
      ],
      pros: ['Loose coupling; no central point of failure.', 'Easy to add listeners.', 'Simple for small flows.'],
      cons: ['The process is implicit, spread over many services.', 'Harder to monitor, debug and change.', 'Risk of cycles and \u201Cevent spaghetti\u201D as it grows.'],
      related: ['saga-orchestration', 'observer', 'outbox', 'inbox', 'event-sourcing']
    },
    principle: {
      uml: {
        width: 760, height: 320,
        nodes: [
          { id: 'a', x: 20, y: 30, w: 190, title: 'Service A', methods: ['+ On(Started)'] },
          { id: 'b', x: 550, y: 30, w: 190, title: 'Service B', methods: ['+ On(AFinished)'] },
          { id: 'bus', x: 280, y: 130, w: 200, kind: 'interface', title: 'Event bus' },
          { id: 'c', x: 550, y: 230, w: 190, title: 'Service C', methods: ['+ On(BFinished)'] },
          { id: 'd', x: 20, y: 230, w: 190, title: 'Service A (undo)', methods: ['+ On(CFailed)'] }
        ],
        edges: [
          { id: 'e1', from: 'a', to: 'bus', type: 'dep', label: 'AFinished' },
          { id: 'e2', from: 'bus', to: 'b', type: 'dep' },
          { id: 'e3', from: 'b', to: 'bus', type: 'dep', label: 'BFinished', via: [[645, 150]] },
          { id: 'e4', from: 'bus', to: 'c', type: 'dep' },
          { id: 'e5', from: 'c', to: 'bus', type: 'dep', label: 'CFailed', via: [[440, 265]] },
          { id: 'e6', from: 'bus', to: 'd', type: 'dep' }
        ]
      },
      map: [['a', 'Participant', 'Orders / Inventory'], ['bus', 'Event bus', 'RabbitMQ topic exchange'], ['b', 'Participant', 'Payments (on StockReserved)'], ['c', 'Participant', 'Shipping (on PaymentCharged)'], ['d', 'Compensating handler', 'Inventory.On(PaymentDeclined) \u2192 release']]
    },
    labIntro: 'The same order flow as the orchestration saga, but with no orchestrator. Place an order and follow the <b>events</b> through the bus. When a step fails, see which services react to the failure event. Notice that no single object knows the whole state.',
    uml: {
      width: 900, height: 330,
      nodes: [
        { id: 'orders', x: 20, y: 20, w: 260, title: 'Orders', methods: ['On(ShipmentScheduled) approve', 'On(*Failed) reject'] },
        { id: 'inv', x: 620, y: 20, w: 260, title: 'Inventory', methods: ['On(OrderPlaced) reserve', 'On(*Failed) release'] },
        { id: 'bus', x: 340, y: 130, w: 220, kind: 'interface', title: 'IEventBus', methods: ['+ Publish(event)'] },
        { id: 'pay', x: 620, y: 230, w: 260, title: 'Payments', methods: ['On(StockReserved) charge', 'On(ShippingUnavailable) refund'] },
        { id: 'ship', x: 20, y: 230, w: 260, title: 'Shipping', methods: ['On(PaymentCharged) schedule'] }
      ],
      edges: [
        { id: 'e-o', from: 'orders', to: 'bus', type: 'dep' },
        { id: 'e-i', from: 'inv', to: 'bus', type: 'dep' },
        { id: 'e-p', from: 'pay', to: 'bus', type: 'dep' },
        { id: 'e-s', from: 'ship', to: 'bus', type: 'dep' }
      ]
    },
    umlHighlight: () => ({ dim: [] }),
    initState: fresh,
    layoutStates: [Object.assign(fresh(), { fail: 'ship', ord: 'rejected', inv: 'released', pay: 'refunded', ship: 'no courier', events: [['OrderPlaced', 'ok'], ['StockReserved', 'ok'], ['PaymentCharged', 'ok'], ['ShippingUnavailable', 'err'], ['PaymentRefunded', 'comp']] })],
    code: () => `
// Orders service
public sealed class PlaceOrderHandler(OrdersDb db) // @orders
{
    public async Task Handle(PlaceOrder cmd, CancellationToken ct) // @place
    {
        db.Orders.Add(Order.Pending(cmd)); // @place
        db.Outbox.Add(new OrderPlaced(cmd.OrderId, cmd.Lines, cmd.Total)); // via outbox // @place
        await db.SaveChangesAsync(ct); // @place
    }
    public Task Handle(ShipmentScheduled e) => Approve(e.OrderId); // @approve
    public Task Handle(PaymentDeclined e) => Reject(e.OrderId, "payment declined"); // @reject
    public Task Handle(ShippingUnavailable e) => Reject(e.OrderId, "no courier"); // @reject
}

// Inventory service
public Task Handle(OrderPlaced e) => ReserveAndPublish(e, new StockReserved(e.OrderId, e.Total)); // @reserve
public Task Handle(PaymentDeclined e) => Release(e.OrderId); // compensation // @release
public Task Handle(PaymentRefunded e) => Release(e.OrderId); // compensation // @release

// Payments service
public Task Handle(StockReserved e) => ChargeAndPublish(e); // -> PaymentCharged | PaymentDeclined // @charge
public Task Handle(ShippingUnavailable e) => RefundAndPublish(e.OrderId); // -> PaymentRefunded // @refund

// Shipping service
public Task Handle(PaymentCharged e) => ScheduleAndPublish(e); // -> ShipmentScheduled | ShippingUnavailable // @ship`,
    runtime: st => {
      const c = v => v === 'idle' ? '' : /approved|reserved|charged|scheduled/.test(v) ? 'active' : /declined|rejected|courier/.test(v) ? 'err' : 'core';
      const objs = [
        { id: 'orders', x: 10, y: 20, w: 220, label: ': Orders', sub: st.ord, cls: c(st.ord) },
        { id: 'inv', x: 560, y: 20, w: 220, label: ': Inventory', sub: st.inv, cls: c(st.inv) },
        { id: 'bus', x: 285, y: 100, w: 220, label: ': Event bus', sub: `${st.events.length} event${st.events.length === 1 ? '' : 's'}`, round: true, cls: 'core' },
        { id: 'pay', x: 560, y: 180, w: 220, label: ': Payments', sub: st.pay, cls: c(st.pay) },
        { id: 'ship', x: 10, y: 180, w: 220, label: ': Shipping', sub: st.ship, cls: c(st.ship) }
      ];
      st.events.slice(-5).forEach(([t, k], i) => objs.push({ id: 'ev' + i, x: 15 + i * 154, y: 290, w: 146, label: t, cls: k === 'ok' ? 'active' : k === 'err' ? 'err' : '' }));
      return {
        width: 790, height: 345, objects: objs,
        links: ['orders', 'inv', 'pay', 'ship'].map(id => ({ id: 'l-' + id, from: id, to: 'bus', type: 'dep' })),
        frames: [{ x: 8, y: 262, w: 775, h: 76, label: 'event history (the only place the whole flow is visible)' }]
      };
    },
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Failure' },
        ...Object.entries(FAIL).map(([k, v]) => h('button', { class: 'seg-btn', 'data-k': k, role: 'radio', onclick: () => api.run(s => Object.assign(s, fresh(), { fail: k })) }, v.label)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Scenario'), seg),
        h('div', { class: 'ctl ctl-actions' }, h('button', { class: 'btn btn-primary', onclick: () => api.run('place') }, 'Place order')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.fail; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      place: st => {
        const f = st.fail;
        const ev = (name, kind) => s => { s.events.push([name, kind]); };
        const pub = (from, name, kind, text, lines, set, subs) => ({
          text, lines, uml: { nodes: [from, 'bus'].concat(subs), edges: ['e-' + from[0]] }, rt: { objects: [from, 'bus'].concat(subs), links: ['l-' + from].concat(subs.map(s => 'l-' + s)) },
          msg: [{ kind: kind === 'err' ? 'err' : 'call', from, to: 'bus', label: name }].concat(subs.map(s => ({ from: 'bus', to: s, label: name }))),
          after: s => { ev(name, kind)(s); Object.assign(s, set); }
        });
        const steps = [
          Object.assign(pub('orders', 'OrderPlaced', 'ok', 'Orders saves the order as <b>pending</b> and publishes <code>OrderPlaced</code> (through its outbox). It doesn\u2019t know or care who listens.', ['place'], { ord: 'pending' }, ['inv']),
            { after: s => { Object.assign(s, fresh(), { fail: f, ord: 'pending' }); ev('OrderPlaced', 'ok')(s); } }),
          pub('inv', 'StockReserved', 'ok', 'Inventory is subscribed to <code>OrderPlaced</code>. It reserves the items in its own database and publishes <code>StockReserved</code>. Payments is listening.', ['reserve'], { inv: 'reserved' }, ['pay'])
        ];
        if (f === 'pay') {
          steps.push(pub('pay', 'PaymentDeclined', 'err', 'Payments tries to charge on <code>StockReserved</code>; the card is declined, so it publishes <code>PaymentDeclined</code>. <b>Two</b> services subscribe to that event.', ['charge'], { pay: 'declined' }, ['inv', 'orders']));
          steps.push({ text: 'Each subscriber reacts on its own: Inventory <b>releases</b> the stock (its compensation) and Orders marks the order <b>rejected</b>. Nobody coordinated this; it follows from the subscriptions.', lines: ['release', 'reject'],
            uml: { nodes: ['inv', 'orders'] }, rt: { objects: ['inv', 'orders'] }, after: s => { s.inv = 'released'; s.ord = 'rejected'; }, log: { text: 'PaymentDeclined \u2192 Inventory released, Orders rejected', kind: 'warn' } });
          return steps;
        }
        steps.push(pub('pay', 'PaymentCharged', 'ok', 'Payments charges \u20AC120 on <code>StockReserved</code> and publishes <code>PaymentCharged</code>. Shipping is listening.', ['charge'], { pay: 'charged' }, ['ship']));
        if (f === 'ship') {
          steps.push(pub('ship', 'ShippingUnavailable', 'err', 'Shipping can\u2019t find a courier and publishes <code>ShippingUnavailable</code>. Payments and Orders subscribe to it.', ['ship'], { ship: 'no courier' }, ['pay', 'orders']));
          steps.push(Object.assign(pub('pay', 'PaymentRefunded', 'comp', 'Payments compensates: it refunds the charge and publishes <code>PaymentRefunded</code>. Orders marks the order <b>rejected</b> in parallel.', ['refund', 'reject'], { pay: 'refunded', ord: 'rejected' }, ['inv'])));
          steps.push({ text: 'Inventory hears <code>PaymentRefunded</code> and releases the stock. The saga is complete, but to understand <em>why</em> stock was released you have to follow a chain of three events across four services. That is the price of choreography.', lines: ['release'],
            uml: { nodes: ['inv'] }, rt: { objects: ['inv'] }, after: s => { s.inv = 'released'; }, log: { text: 'ShippingUnavailable \u2192 refund \u2192 PaymentRefunded \u2192 release', kind: 'warn' } });
          return steps;
        }
        steps.push(pub('ship', 'ShipmentScheduled', 'ok', 'Shipping books a courier on <code>PaymentCharged</code> and publishes <code>ShipmentScheduled</code>.', ['ship'], { ship: 'scheduled' }, ['orders']));
        steps.push({ text: 'Orders hears <code>ShipmentScheduled</code> and marks the order <b>approved</b>. Four services cooperated without a coordinator. The full flow exists only as the event history and in each service\u2019s subscriptions.', lines: ['approve'],
          uml: { nodes: ['orders'] }, rt: { objects: ['orders'] }, after: s => { s.ord = 'approved'; }, log: { text: 'Order approved through 4 events', kind: 'ok' } });
        return steps;
      }
    },
    quiz: [
      { q: 'Who decides the next step in a choreographed saga?', options: ['A central orchestrator', 'Each service, by reacting to events', 'The message broker, by routing rules', 'The client application'], answer: 1, explain: 'Control is decentralized.' },
      { q: 'How are compensations triggered in choreography?', options: ['By the orchestrator\'s compensation step', 'By failure events the affected services handle', 'By a database trigger in each service', 'By the broker\'s retry and redelivery policy'], answer: 1, explain: 'E.g. Inventory handles PaymentDeclined by releasing stock.' },
      { q: 'What is the main drawback as flows grow?', options: ['Each event needs its own database', 'The process is implicit and spread out', 'Choreography cannot use queues', 'Every service must know every other one'], answer: 1, explain: 'Hence the advice to switch to orchestration for complex flows.' },
      { q: 'What helps answer \u201Cwhere is order 42 stuck?\u201D in choreography?', options: ['A central orchestrator added just for logs', 'Correlation ids and distributed tracing', 'Bigger queues', 'Polling each service'], answer: 1, explain: 'OpenTelemetry traces follow the events across services.' },
      { q: 'What is easy in choreography and harder in orchestration?', options: ['Seeing the current state of one order', 'Adding a listener without changing anyone', 'Running compensations in order', 'Handling timeouts'], answer: 1, explain: 'New subscribers join without touching the publishers.' }
    ]
  });
})();
