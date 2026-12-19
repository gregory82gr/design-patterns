DPS.patterns.outbox.without = {
  title: 'Without the pattern',
  intro: `<p>Without an outbox, a service that must both save data and publish an event writes to two systems one after the other. Most of the time both succeed, so the code passes every test. The failures happen in production, rarely and silently: an event lost during a deployment, a phantom event for a rolled-back order. They show up weeks later as \u201Cpaid but never shipped\u201D tickets.</p>`,
  naive: {
    label: 'Two writes, two systems',
    code: `
db.Orders.Add(order); // @save
await db.SaveChangesAsync(ct); // write 1: database // @save
// crash here = event lost // @gap
await bus.Publish(new OrderPlaced(order.Id), ct); // write 2: broker // @publish

// "fix": publish first? // @alt
await bus.Publish(new OrderPlaced(order.Id), ct); // @alt
await db.SaveChangesAsync(ct); // fails = phantom event // @alt`,
    uml: { width: 560, height: 170, nodes: [
      { id: 'ep', x: 20, y: 60, w: 170, title: 'OrdersEndpoint' },
      { id: 'db', x: 330, y: 20, w: 200, title: 'Database' },
      { id: 'bus', x: 330, y: 110, w: 200, title: 'Broker' }
    ], edges: [
      { id: 'a', from: 'ep', to: 'db', type: 'dep', label: '1' },
      { id: 'b', from: 'ep', to: 'bus', type: 'dep', label: '2' }
    ] }
  },
  pattern: {
    label: 'One transaction, then a relay',
    code: `
db.Orders.Add(order); // @save
db.Outbox.Add(OutboxMessage.From(new OrderPlaced(order.Id))); // @outbox
await db.SaveChangesAsync(ct); // atomic // @save
// OutboxPublisher (background): publish pending rows, mark sent // @relay`,
    uml: { width: 560, height: 180, nodes: [
      { id: 'ep', x: 20, y: 20, w: 170, title: 'OrdersEndpoint' },
      { id: 'db', x: 280, y: 20, w: 250, title: 'Database', fields: ['Orders + Outbox'] },
      { id: 'relay', x: 20, y: 120, w: 170, title: 'OutboxPublisher' },
      { id: 'bus', x: 280, y: 120, w: 250, title: 'Broker' }
    ], edges: [
      { id: 'p1', from: 'ep', to: 'db', type: 'dep', label: '1 tx' },
      { id: 'p2', from: 'relay', to: 'db', type: 'dep' },
      { id: 'p3', from: 'relay', to: 'bus', type: 'dep' }
    ] }
  },
  scenarios: [
    {
      label: 'Deployment during peak',
      text: 'A rolling deployment kills pods every few seconds while orders keep arriving.',
      naive: { lines: ['gap'], nodes: ['ep', 'db', 'bus'], verdict: 'err', result: 'Some pods die between the commit and the publish. Those orders exist but are never shipped, and nothing in the system knows.', metrics: { 'lost events': 'a few per deploy' } },
      pattern: { lines: ['save', 'relay'], nodes: ['db', 'relay'], verdict: 'ok', result: 'Each order and its message commit together. A pod that dies leaves pending rows that the next relay run publishes.', metrics: { 'lost events': 0 } }
    },
    {
      label: 'Publish first instead?',
      text: 'A developer swaps the order: publish, then save. The save then hits a unique-constraint violation.',
      naive: { lines: ['alt'], nodes: ['bus', 'db'], verdict: 'err', result: 'Shipping has already received <code>OrderPlaced</code> for an order that was never saved: a phantom shipment.', metrics: { 'phantom events': 1 } },
      pattern: { lines: ['save'], nodes: ['db'], verdict: 'ok', result: 'The failed transaction rolls back the outbox row too. Nothing is published for an order that doesn\u2019t exist.', metrics: { 'phantom events': 0 } }
    },
    {
      label: 'When simple is fine',
      text: 'The service sends a \u201Cpage viewed\u201D analytics event after rendering a page.',
      naive: { lines: ['publish'], nodes: ['ep', 'bus'], verdict: 'ok', result: 'Losing one analytics ping in a million doesn\u2019t matter. A direct, fire-and-forget publish is fine.', metrics: { 'moving parts': 1 } },
      pattern: { lines: ['outbox', 'relay'], nodes: ['db', 'relay'], verdict: 'warn', result: 'An outbox row per page view would add database writes and a relay for data nobody needs to be exact.', metrics: { 'moving parts': 3 } }
    }
  ],
  smells: [
    ['SaveChanges followed by Publish', 'The classic dual write: a crash between them loses the event.'],
    ['try/catch around Publish that \u201Clogs and continues\u201D', 'Turns a lost event into a log line nobody reads.'],
    ['Reconciliation jobs that compare tables with queues', 'Often a symptom of missing atomic publishing.'],
    ['TransactionScope across DB and broker', 'Distributed transactions: slow, fragile, often unsupported.']
  ],
  solid: [
    ['srp', 'restored', 'The endpoint only records what happened; the relay owns delivery.'],
    ['dip', 'supports', 'The endpoint no longer depends on the broker being available, only on its own database.']
  ],
  takeaway: '<p>You cannot atomically write to two systems, so write to one. Put the message in the same database transaction as the change, and let a relay deliver it at least once. Then make consumers idempotent.</p>'
};
