(function () {
  const h = DPS.h;
  const FAIL = {
    none: { label: 'All steps succeed' },
    pay: { label: 'Payment declined' },
    ship: { label: 'No courier available' }
  };
  const fresh = () => ({ fail: 'none', state: 'Idle', tl: [], inv: 'idle', pay: 'idle', ship: 'idle', order: 'new' });
  const SVC = { inv: 'inv', pay: 'pay', ship: 'ship' };

  DPS.registerPattern({
    id: 'saga-orchestration',
    name: 'Saga (Orchestration)',
    section: 'microservices',
    category: 'Coordination',
    tagline: 'A central orchestrator runs a business transaction as a sequence of local steps, and undoes them if one fails.',
    learn: {
      intro: {
        text: `<p>In a monolith, placing an order is one database transaction: reserve stock, charge the card, create the shipment, and if anything fails, roll everything back. In a microservice system each of those steps belongs to a different service with its <strong>own database</strong>. There is no shared transaction, and distributed transactions (two-phase commit) are slow, block resources while waiting, and are not supported by most brokers and cloud databases.</p><p>A <strong>saga</strong> replaces the one big transaction with a sequence of <strong>local transactions</strong>, one per service. Each step commits on its own and triggers the next. If a step fails, the saga runs <strong>compensating transactions</strong> for the steps that already completed, in reverse order: refund the payment, release the stock, reject the order. The idea goes back to Hector Garcia-Molina and Kenneth Salem\u2019s 1987 paper on long-lived transactions.</p><p>Compensation is not a rollback. The payment really happened and is then refunded; other services may briefly see intermediate states. Sagas give up isolation (the \u201CI\u201D in ACID) in exchange for availability, so designs often use <em>semantic locks</em> (a status such as <code>PENDING</code>) and order the steps so the ones that can fail come early and the ones that can\u2019t be undone (sending an email) come last.</p><p>In the <strong>orchestration</strong> style, one component, the <strong>orchestrator</strong>, owns the saga. It is a persistent state machine: it sends a command to each service, waits for the reply event, records the new state, and decides what comes next or what to compensate. The whole flow is visible in one place, which makes it easy to understand, monitor and change.</p>`,
        idea: 'Coordinate a multi-service business transaction through a central, persistent state machine that issues commands step by step and triggers compensations on failure.',
        how: ['Split the business transaction into local steps, each with a compensating action.', 'Model the orchestrator as a state machine, persisted per saga instance (correlated by order id).', 'Send commands, react to reply events, and transition state; on failure, send compensations in reverse.', 'Make every step and compensation idempotent, and send messages via an outbox.'],
        principles: ['Eventual consistency', 'Compensation over rollback', 'Explicit workflow']
      },
      exampleTitle: 'Placing an order across four services',
      problem: `<p>Placing an order touches Orders, Inventory, Payments and Shipping, each with its own database. The first version called them one after another over HTTP from the Orders API and tried to undo things in a <code>catch</code> block. When the Orders pod crashed halfway, stock stayed reserved and cards stayed charged for orders that never completed, and nobody could tell which orders were in which state.</p>`,
      solution: `<p>An <code>OrderSaga</code> state machine (MassTransit) runs in the Orders service. For each order it sends <code>ReserveStock</code>, then <code>ChargePayment</code>, then <code>ScheduleShipment</code>, moving through states <em>Reserving \u2192 Charging \u2192 Scheduling</em>, and persists its state after every step. If payment is declined it sends <code>ReleaseStock</code>; if no courier is available it sends <code>RefundPayment</code> and <code>ReleaseStock</code>. Finally it approves or rejects the order.</p>`,
      analogy: 'A wedding planner. They book the venue, then the caterer, then the band, keeping a checklist. If the band cancels and the date must move, the planner calls the caterer and the venue to cancel, in reverse order, because they know exactly what was booked.',
      participants: [
        ['Orchestrator (OrderSaga)', 'Persistent state machine; sends commands and reacts to replies.'],
        ['Saga state (OrderState)', 'Current step and data needed for compensations (reservation id, payment id).'],
        ['Participants (Inventory, Payments, Shipping)', 'Perform local transactions on command and reply with events.'],
        ['Compensating actions', 'Semantic undo for each completed step (ReleaseStock, RefundPayment).'],
        ['Message broker', 'Carries commands and replies asynchronously.']
      ],
      whenUse: [
        'A business process spans several services and must end consistently.',
        'The flow has many steps, branches or timeouts that benefit from being explicit.',
        'You need to see and query the state of each running process.'
      ],
      whenNot: [
        'All data lives in one service: use a local transaction.',
        'Two services and one simple event: a choreographed reaction is enough.',
        'Steps that truly can\u2019t be compensated and can\u2019t be moved to the end.'
      ],
      dotnet: [
        'MassTransit: <code>MassTransitStateMachine&lt;TState&gt;</code> with EF Core or Redis saga repositories.',
        'NServiceBus: <code>Saga&lt;TData&gt;</code> with <code>IAmStartedByMessages&lt;T&gt;</code> and timeouts.',
        'Wolverine sagas; Temporal and Azure Durable Functions for code-first durable workflows.',
        'Combine with the Outbox (send commands reliably) and Inbox (idempotent participants).'
      ],
      pros: ['The whole workflow is in one place.', 'Easy to add steps, timeouts and monitoring.', 'Participants stay simple and don\u2019t know about each other.'],
      cons: ['The orchestrator is extra infrastructure and a central dependency.', 'Risk of putting too much business logic in it.', 'Eventual consistency and no isolation between sagas.'],
      related: ['saga-choreography', 'outbox', 'inbox', 'state', 'mediator']
    },
    principle: {
      uml: {
        width: 760, height: 340,
        nodes: [
          { id: 'client', x: 20, y: 40, w: 140, title: 'Client' },
          { id: 'orch', x: 240, y: 20, w: 280, title: 'SagaOrchestrator', fields: ['- state, data'], methods: ['+ Start(request)', '+ On(reply)', '- Compensate()'] },
          { id: 'p1', x: 20, y: 230, w: 200, title: 'Participant A', methods: ['+ Do() / Undo()'] },
          { id: 'p2', x: 280, y: 230, w: 200, title: 'Participant B', methods: ['+ Do() / Undo()'] },
          { id: 'p3', x: 540, y: 230, w: 200, title: 'Participant C', methods: ['+ Do() / Undo()'] }
        ],
        edges: [
          { id: 'c', from: 'client', to: 'orch', type: 'dep', label: 'start' },
          { id: 'a', from: 'orch', to: 'p1', type: 'dep', label: 'command' },
          { id: 'b', from: 'orch', to: 'p2', type: 'dep' },
          { id: 'd', from: 'orch', to: 'p3', type: 'dep', label: 'command' }
        ],
        notes: [{ x: 20, y: 300, w: 400, text: 'replies return to the orchestrator as events' }]
      },
      map: [['orch', 'Orchestrator', 'OrderSaga : MassTransitStateMachine<OrderState>'], ['p1', 'Participant', 'Inventory: ReserveStock / ReleaseStock'], ['p2', 'Participant', 'Payments: ChargePayment / RefundPayment'], ['p3', 'Participant', 'Shipping: ScheduleShipment'], ['client', 'Client', 'Orders API (OrderSubmitted)']]
    },
    labIntro: 'Choose which step fails and place an order. The orchestrator moves through its states, sending one command at a time. When a step fails, watch it run the <b>compensations in reverse order</b>. The timeline at the bottom is the saga log.',
    uml: {
      width: 900, height: 330,
      nodes: [
        { id: 'api', x: 20, y: 30, w: 160, title: 'Orders API', methods: ['+ POST /orders'] },
        { id: 'saga', x: 290, y: 20, w: 300, stereo: 'state machine', title: 'OrderSaga', fields: ['Reserving \u2192 Charging', '\u2192 Scheduling \u2192 Final'] },
        { id: 'state', x: 660, y: 20, w: 220, title: 'OrderState', fields: ['CorrelationId', 'CurrentState', 'ReservationId?', 'PaymentId?'] },
        { id: 'inv', x: 20, y: 230, w: 260, title: 'Inventory', methods: ['ReserveStock / ReleaseStock'] },
        { id: 'pay', x: 310, y: 230, w: 270, title: 'Payments', methods: ['ChargePayment / RefundPayment'] },
        { id: 'ship', x: 610, y: 230, w: 270, title: 'Shipping', methods: ['ScheduleShipment'] }
      ],
      edges: [
        { id: 'e-api', from: 'api', to: 'saga', type: 'dep', label: 'submitted' },
        { id: 'e-state', from: 'saga', to: 'state', type: 'compose' },
        { id: 'e-inv', from: 'saga', to: 'inv', type: 'dep' },
        { id: 'e-pay', from: 'saga', to: 'pay', type: 'dep' },
        { id: 'e-ship', from: 'saga', to: 'ship', type: 'dep' }
      ]
    },
    umlHighlight: () => ({ dim: [] }),
    initState: fresh,
    layoutStates: [Object.assign(fresh(), { fail: 'ship', state: 'Rejected', order: 'rejected', inv: 'released', pay: 'refunded', ship: 'failed',
      tl: [['1 ReserveStock', 'ok'], ['2 ChargePayment', 'ok'], ['3 Schedule', 'err'], ['\u21A9 Refund', 'comp'], ['\u21A9 Release', 'comp'], ['RejectOrder', 'err']] })],
    code: () => `
public sealed class OrderSaga : MassTransitStateMachine<OrderState> // @saga
{
    public State Reserving { get; private set; } = null!; // @states
    public State Charging { get; private set; } = null!; // @states
    public State Scheduling { get; private set; } = null!; // @states
    public Event<OrderSubmitted> Submitted { get; private set; } = null!; // @events
    public Event<StockReserved> Reserved { get; private set; } = null!; // @events
    public Event<PaymentCharged> Charged { get; private set; } = null!; // @events
    public Event<PaymentDeclined> Declined { get; private set; } = null!; // @events
    public Event<ShipmentScheduled> Scheduled { get; private set; } = null!; // @events
    public Event<ShippingUnavailable> NoCourier { get; private set; } = null!; // @events

    public OrderSaga() // @saga
    {
        InstanceState(s => s.CurrentState); // persisted after every transition // @persist

        Initially(When(Submitted) // @start
            .Send(c => new ReserveStock(c.Saga.CorrelationId, c.Message.Lines)) // @reserve
            .TransitionTo(Reserving)); // @reserve

        During(Reserving, When(Reserved) // @charge
            .Then(c => c.Saga.ReservationId = c.Message.ReservationId) // @charge
            .Send(c => new ChargePayment(c.Saga.CorrelationId, c.Saga.Total)) // @charge
            .TransitionTo(Charging)); // @charge

        During(Charging, // @charging
            When(Charged).Then(c => c.Saga.PaymentId = c.Message.PaymentId) // @schedule
                .Send(c => new ScheduleShipment(c.Saga.CorrelationId)).TransitionTo(Scheduling), // @schedule
            When(Declined) // compensate step 1 // @declined
                .Send(c => new ReleaseStock(c.Saga.ReservationId!.Value)) // @release
                .Send(c => new RejectOrder(c.Saga.CorrelationId, "payment declined")).Finalize()); // @reject

        During(Scheduling, // @scheduling
            When(Scheduled).Send(c => new ApproveOrder(c.Saga.CorrelationId)).Finalize(), // @approve
            When(NoCourier) // compensate steps 2 and 1, in reverse // @nocourier
                .Send(c => new RefundPayment(c.Saga.PaymentId!.Value)) // @refund
                .Send(c => new ReleaseStock(c.Saga.ReservationId!.Value)) // @release
                .Send(c => new RejectOrder(c.Saga.CorrelationId, "no courier")).Finalize()); // @reject
    }
}`,
    runtime: st => {
      const cls = v => v === 'done' ? 'active' : v === 'failed' ? 'err' : v === 'refunded' || v === 'released' ? '' : v === 'idle' ? '' : 'core';
      const sub = { idle: 'idle', done: 'done', failed: 'failed', refunded: 'refunded (compensated)', released: 'released (compensated)', reserved: 'stock reserved', charged: '\u20AC120 charged' };
      const objs = [
        { id: 'api', x: 10, y: 30, w: 180, label: ': Orders API', sub: `order: ${st.order}`, cls: st.order === 'approved' ? 'active' : st.order === 'rejected' ? 'err' : '' },
        { id: 'saga', x: 260, y: 30, w: 270, label: ': OrderSaga', sub: `state: ${st.state}`, cls: 'core' },
        { id: 'inv', x: 10, y: 140, w: 240, label: ': Inventory', sub: sub[st.inv] || st.inv, cls: cls(st.inv) },
        { id: 'pay', x: 275, y: 140, w: 240, label: ': Payments', sub: sub[st.pay] || st.pay, cls: cls(st.pay) },
        { id: 'ship', x: 540, y: 140, w: 240, label: ': Shipping', sub: sub[st.ship] || st.ship, cls: cls(st.ship) }
      ];
      st.tl.forEach(([t, k], i) => objs.push({ id: 't' + i, x: 15 + i * 128, y: 255, w: 120, label: t, cls: k === 'ok' ? 'active' : k === 'err' ? 'err' : '' }));
      return {
        width: 790, height: 310, objects: objs,
        links: [{ id: 'l-api', from: 'api', to: 'saga', type: 'dep' }, { id: 'l-inv', from: 'saga', to: 'inv', type: 'dep' }, { id: 'l-pay', from: 'saga', to: 'pay', type: 'dep' }, { id: 'l-ship', from: 'saga', to: 'ship', type: 'dep' }],
        frames: [{ x: 8, y: 228, w: 775, h: 72, label: 'saga log' }]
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
        const tl = (t, k) => s => { s.tl.push([t, k]); };
        const steps = [
          { text: 'The Orders API saves the order as <b>PENDING</b> and publishes <code>OrderSubmitted</code>. A new <code>OrderSaga</code> instance starts, correlated by the order id.', lines: ['start', 'persist'],
            uml: { nodes: ['api', 'saga', 'state'], edges: ['e-api', 'e-state'] }, rt: { objects: ['api', 'saga'], links: ['l-api'] }, msg: { from: 'api', to: 'saga', label: 'OrderSubmitted' },
            after: s => { Object.assign(s, fresh(), { fail: f, order: 'pending', state: 'Initial' }); } },
          { text: 'Step 1: the orchestrator sends <code>ReserveStock</code> and moves to <b>Reserving</b>. Inventory reserves the items in its own database and replies <code>StockReserved</code>.', lines: ['reserve'],
            uml: { nodes: ['saga', 'inv'], edges: ['e-inv'] }, rt: { objects: ['saga', 'inv'], links: ['l-inv'] }, msg: [{ from: 'saga', to: 'inv', label: 'ReserveStock' }, { kind: 'return', from: 'inv', to: 'saga', label: 'StockReserved' }],
            after: s => { s.state = 'Reserving'; s.inv = 'reserved'; tl('1 ReserveStock', 'ok')(s); } }
        ];
        if (f === 'pay') {
          steps.push({ text: 'Step 2: <code>ChargePayment</code>. The card is declined; Payments replies <code>PaymentDeclined</code>. Nothing was charged, so only step 1 needs to be undone.', lines: ['charge', 'declined'],
            uml: { nodes: ['saga', 'pay'], edges: ['e-pay'] }, rt: { objects: ['saga', 'pay'], links: ['l-pay'] }, msg: [{ from: 'saga', to: 'pay', label: 'ChargePayment' }, { kind: 'err', from: 'pay', to: 'saga', label: 'PaymentDeclined' }],
            after: s => { s.state = 'Charging'; s.pay = 'failed'; tl('2 ChargePayment', 'err')(s); } });
          steps.push({ text: 'Compensation: the orchestrator sends <code>ReleaseStock</code> with the reservation id it stored in the saga state. The items are available to other customers again.', lines: ['release'],
            uml: { nodes: ['saga', 'inv', 'state'], edges: ['e-inv'] }, rt: { objects: ['saga', 'inv'], links: ['l-inv'] }, msg: { from: 'saga', to: 'inv', label: 'ReleaseStock' },
            after: s => { s.inv = 'released'; tl('\u21A9 ReleaseStock', 'comp')(s); } });
          steps.push({ text: 'Finally <code>RejectOrder</code>: the order becomes <b>REJECTED</b> (\u201Cpayment declined\u201D) and the saga finishes. Every service is consistent again, without a distributed transaction.', lines: ['reject'],
            uml: { nodes: ['saga', 'api'] }, rt: { objects: ['saga', 'api'], links: ['l-api'] }, msg: { kind: 'err', from: 'saga', to: 'api', label: 'RejectOrder' },
            after: s => { s.state = 'Final (rejected)'; s.order = 'rejected'; tl('RejectOrder', 'err')(s); }, log: { text: 'Payment declined \u2192 stock released \u2192 order rejected', kind: 'warn' } });
          return steps;
        }
        steps.push({ text: 'Step 2: <code>ChargePayment</code>. Payments charges \u20AC120 and replies <code>PaymentCharged</code>; the orchestrator stores the payment id (needed if it has to refund) and moves to <b>Charging</b> \u2192 <b>Scheduling</b>.', lines: ['charge', 'schedule'],
          uml: { nodes: ['saga', 'pay', 'state'], edges: ['e-pay'] }, rt: { objects: ['saga', 'pay'], links: ['l-pay'] }, msg: [{ from: 'saga', to: 'pay', label: 'ChargePayment' }, { kind: 'return', from: 'pay', to: 'saga', label: 'PaymentCharged' }],
          after: s => { s.state = 'Charging'; s.pay = 'charged'; tl('2 ChargePayment', 'ok')(s); } });
        if (f === 'ship') {
          steps.push({ text: 'Step 3: <code>ScheduleShipment</code>. No courier is available for the address; Shipping replies <code>ShippingUnavailable</code>. Two completed steps must now be compensated.', lines: ['nocourier'],
            uml: { nodes: ['saga', 'ship'], edges: ['e-ship'] }, rt: { objects: ['saga', 'ship'], links: ['l-ship'] }, msg: [{ from: 'saga', to: 'ship', label: 'ScheduleShipment' }, { kind: 'err', from: 'ship', to: 'saga', label: 'ShippingUnavailable' }],
            after: s => { s.state = 'Scheduling'; s.ship = 'failed'; tl('3 Schedule', 'err')(s); } });
          steps.push({ text: 'Compensate in <b>reverse order</b>. First <code>RefundPayment</code>: the charge really happened, so it is undone with a refund, not erased.', lines: ['refund'],
            uml: { nodes: ['saga', 'pay'], edges: ['e-pay'] }, rt: { objects: ['saga', 'pay'], links: ['l-pay'] }, msg: { from: 'saga', to: 'pay', label: 'RefundPayment' },
            after: s => { s.pay = 'refunded'; tl('\u21A9 Refund', 'comp')(s); } });
          steps.push({ text: 'Then <code>ReleaseStock</code>.', lines: ['release'],
            uml: { nodes: ['saga', 'inv'], edges: ['e-inv'] }, rt: { objects: ['saga', 'inv'], links: ['l-inv'] }, msg: { from: 'saga', to: 'inv', label: 'ReleaseStock' },
            after: s => { s.inv = 'released'; tl('\u21A9 Release', 'comp')(s); } });
          steps.push({ text: 'And <code>RejectOrder</code> with the reason \u201Cno courier\u201D. The saga log shows exactly what happened and in which order, which is what support needs when the customer calls.', lines: ['reject'],
            uml: { nodes: ['saga', 'api'] }, rt: { objects: ['saga', 'api'], links: ['l-api'] }, msg: { kind: 'err', from: 'saga', to: 'api', label: 'RejectOrder' },
            after: s => { s.state = 'Final (rejected)'; s.order = 'rejected'; tl('RejectOrder', 'err')(s); }, log: { text: 'No courier \u2192 refund \u2192 release \u2192 order rejected', kind: 'warn' } });
          return steps;
        }
        steps.push({ text: 'Step 3: <code>ScheduleShipment</code>. Shipping books a courier and replies <code>ShipmentScheduled</code>.', lines: ['schedule'],
          uml: { nodes: ['saga', 'ship'], edges: ['e-ship'] }, rt: { objects: ['saga', 'ship'], links: ['l-ship'] }, msg: [{ from: 'saga', to: 'ship', label: 'ScheduleShipment' }, { kind: 'return', from: 'ship', to: 'saga', label: 'ShipmentScheduled' }],
          after: s => { s.state = 'Scheduling'; s.ship = 'done'; s.inv = 'done'; s.pay = 'done'; tl('3 Schedule', 'ok')(s); } });
        steps.push({ text: 'All steps succeeded. The orchestrator sends <code>ApproveOrder</code>; the order goes from PENDING to <b>APPROVED</b> and the saga instance is finalized.', lines: ['approve'],
          uml: { nodes: ['saga', 'api'] }, rt: { objects: ['saga', 'api'], links: ['l-api'] }, msg: { kind: 'return', from: 'saga', to: 'api', label: 'ApproveOrder' },
          after: s => { s.state = 'Final (approved)'; s.order = 'approved'; tl('ApproveOrder', 'ok')(s); }, log: { text: 'Order approved after 3 steps', kind: 'ok' } });
        return steps;
      }
    },
    quiz: [
      { q: 'Why can\u2019t a multi-service order use one ACID transaction?', options: ['JSON payloads cannot be part of a transaction', 'Each service owns its DB; 2PC is slow or unsupported', 'HTTP does not support transactions', 'Message brokers forbid transactions across queues'], answer: 1, explain: 'Sagas use local transactions plus compensations instead.' },
      { q: 'What is a compensating transaction?', options: ['A database rollback of the completed step', 'A new action that semantically undoes a step', 'A retry of the failed step', 'A timeout that cancels the step'], answer: 1, explain: 'E.g. a refund undoes a charge that really happened.' },
      { q: 'In which order are compensations run?', options: ['The same order as the steps', 'Reverse order of the completed steps', 'All at once, in parallel', 'Only the failed step is compensated'], answer: 1, explain: 'Like unwinding a stack.' },
      { q: 'What does the orchestrator persist?', options: ['Nothing; it is stateless', 'Its state and compensation data, per saga', 'Every message, forever', 'A copy of each participant\'s database'], answer: 1, explain: 'So it can resume after a crash.' },
      { q: 'Which ACID property do sagas give up?', options: ['Atomicity of each local step', 'Durability', 'Isolation', 'Consistency of each service'], answer: 2, explain: 'Other transactions can see intermediate states; use semantic locks like PENDING.' }
    ]
  });
})();
