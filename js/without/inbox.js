DPS.patterns.inbox.without = {
  title: 'Without the pattern',
  intro: `<p>Without an inbox, the consumer assumes each message arrives once. Testing confirms it, because test brokers rarely redeliver. In production, consumer restarts, network blips, ack timeouts and outbox re-publishes all produce duplicates, and every duplicate repeats the side effect.</p>`,
  naive: {
    label: 'Handle every delivery as new',
    code: `
public async Task Handle(Envelope<OrderPlaced> msg, CancellationToken ct) // @handler
{
    db.Shipments.Add(Shipment.For(msg.Body.OrderId)); // @apply
    await db.SaveChangesAsync(ct); // @commit
}

// "fix" attempt: check by business key in memory // @mem
static readonly HashSet<Guid> _seen = new(); // lost on restart, not shared by replicas // @mem`,
    uml: { width: 560, height: 170, nodes: [
      { id: 'q', x: 20, y: 30, w: 170, title: 'Queue' },
      { id: 'h', x: 280, y: 30, w: 250, title: 'OrderPlacedHandler' },
      { id: 'db', x: 280, y: 110, w: 250, title: 'Shipments' }
    ], edges: [
      { id: 'a', from: 'q', to: 'h', type: 'dep', label: '1..n times' },
      { id: 'b', from: 'h', to: 'db', type: 'dep', label: 'insert each time' }
    ] }
  },
  pattern: {
    label: 'Check and record in one transaction',
    code: `
if (await db.Inbox.AnyAsync(m => m.MessageId == msg.Id, ct)) return; // @check
db.Shipments.Add(Shipment.For(msg.Body.OrderId)); // @apply
db.Inbox.Add(new InboxMessage(msg.Id, msg.Type, DateTime.UtcNow)); // @record
await db.SaveChangesAsync(ct); // @commit`,
    uml: { width: 560, height: 180, nodes: [
      { id: 'q', x: 20, y: 30, w: 170, title: 'Queue' },
      { id: 'h', x: 20, y: 115, w: 170, title: 'Handler' },
      { id: 'db', x: 290, y: 30, w: 240, title: 'ShippingDb', fields: ['Shipments', 'Inbox (MessageId PK)'] }
    ], edges: [
      { id: 'p1', from: 'q', to: 'h', type: 'dep' },
      { id: 'p2', from: 'h', to: 'db', type: 'dep', label: 'one tx' }
    ] }
  },
  scenarios: [
    {
      label: 'Consumer restarts mid-batch',
      text: 'A deployment restarts the Shipping consumer while 50 messages are processed but not yet acknowledged.',
      naive: { lines: ['apply', 'commit'], nodes: ['q', 'h', 'db'], verdict: 'err', result: 'All 50 are redelivered and processed again: 50 duplicate courier pickups.', metrics: { 'duplicate shipments': 50 } },
      pattern: { lines: ['check'], nodes: ['h', 'db'], verdict: 'ok', result: 'The 50 ids are already in the inbox. The redeliveries are acknowledged and skipped.', metrics: { 'duplicate shipments': 0 } }
    },
    {
      label: 'Scale out to 3 replicas',
      text: 'Traffic grows and the consumer runs on three pods; a redelivered message lands on a different pod.',
      naive: { lines: ['mem'], nodes: ['h'], verdict: 'err', result: 'An in-memory <code>HashSet</code> only knows what its own pod saw since its last restart, so the duplicate passes.', metrics: { 'dedup scope': 'one pod' } },
      pattern: { lines: ['check', 'record'], nodes: ['db'], verdict: 'ok', result: 'The inbox lives in the database shared by all replicas, and the primary key stops concurrent copies.', metrics: { 'dedup scope': 'all replicas' } }
    },
    {
      label: 'When simple is fine',
      text: 'A consumer sets <code>Order.Status = Shipped</code> when it receives <code>OrderShipped</code>.',
      naive: { lines: ['apply'], nodes: ['h', 'db'], verdict: 'ok', result: 'Setting the same status twice changes nothing: the operation is naturally idempotent.', metrics: { 'extra writes': 0 } },
      pattern: { lines: ['record'], nodes: ['db'], verdict: 'warn', result: 'An inbox row per message adds a write and a table to clean up, for no benefit here.', metrics: { 'extra writes': '1 per message' } }
    }
  ],
  smells: [
    ['Handlers that INSERT on every message', 'Each redelivery repeats the effect.'],
    ['Deduplication in memory', 'Lost on restart and invisible to other replicas.'],
    ['Checking \u201Cprocessed?\u201D outside the transaction', 'A crash between check, work and record breaks it.'],
    ['Messages without a stable id', 'Nothing to deduplicate on.']
  ],
  solid: [
    ['srp', 'supports', 'Deduplication is a clear, separate concern that frameworks can implement once for all handlers.'],
    ['ocp', 'supports', 'New handlers get idempotency from the shared inbox without changing their logic.']
  ],
  takeaway: '<p>Assume every message can arrive more than once. Either make the operation naturally idempotent, or record the message id in the same transaction as its effect and skip ids you have already seen.</p>'
};
