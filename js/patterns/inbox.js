(function () {
  const h = DPS.h;
  const MODE = { naive: { label: 'Process every delivery' }, inbox: { label: 'Inbox (dedupe by MessageId)' } };
  const ACK = { ok: { label: 'Ack normally' }, crash: { label: 'Crash before ack' } };
  const clone = o => JSON.parse(JSON.stringify(o));
  const fresh = mode => ({ mode, ack: 'ok', next: 17, last: null, inbox: [], ships: [], deliveries: 0 });

  DPS.registerPattern({
    id: 'inbox',
    name: 'Inbox / Idempotent Consumer',
    section: 'microservices',
    category: 'Messaging',
    tagline: 'Remember which messages were processed, in the same transaction as their effects, and ignore repeats.',
    learn: {
      intro: {
        text: `<p>Message brokers almost never promise <em>exactly-once</em> delivery; they promise <strong>at-least-once</strong>. A consumer receives a message, does its work, and then <em>acknowledges</em> it. If the consumer crashes, times out or loses its connection after doing the work but before the ack, the broker assumes the message was not handled and delivers it again. Producers add duplicates of their own: an outbox relay that crashes before marking a row as sent publishes it twice. Duplicates are not an edge case; they are part of the contract.</p><p>A consumer that blindly processes every delivery turns those duplicates into real damage: two shipments, two emails, a customer charged twice, a counter incremented twice. The fix is to make the consumer <strong>idempotent</strong>: processing the same message twice has the same effect as processing it once.</p><p>Some operations are naturally idempotent (\u201Cset status to Shipped\u201D). Most are not, and the general solution is the <strong>Inbox</strong>: every message carries a unique <code>MessageId</code>; the consumer stores the ids it has processed in an <code>Inbox</code> table <strong>in the same database transaction</strong> as the business change. Before processing, it checks the inbox; a repeat is acknowledged and skipped. A unique key on <code>MessageId</code> protects against two copies being processed concurrently. Outbox on the sending side plus Inbox on the receiving side gives <em>effectively-once</em> processing.</p>`,
        idea: 'Make message handling idempotent by recording each processed message id atomically with its side effects and skipping ids already seen.',
        how: ['Give every message a stable unique id (set by the producer, kept across retries).', 'In one transaction: check the Inbox, apply the business change, insert the id.', 'Enforce uniqueness on the id so concurrent duplicates fail safely.', 'Acknowledge after commit; acknowledge duplicates too. Clean up old inbox rows.'],
        principles: ['Idempotency', 'At-least-once delivery', 'Atomicity']
      },
      exampleTitle: 'Shipping consumes OrderPlaced',
      problem: `<p>The Shipping service consumes <code>OrderPlaced</code> and books a courier pickup for each order. After a network blip, RabbitMQ redelivered a batch of messages that had already been processed but not yet acknowledged, and the warehouse received duplicate pickup requests: two couriers came for the same parcel, and both were billed.</p>`,
      solution: `<p>The handler opens a transaction on <code>ShippingDb</code>, looks up the message id in the <code>Inbox</code> table, and if it is new, inserts the <code>Shipment</code> and the inbox row together. A redelivered message finds its id already there and is simply acknowledged.</p>`,
      analogy: 'A cashier stamping each invoice \u201CPAID\u201D when paying it. If the same invoice arrives again in the post, the stamp shows it was already handled.',
      participants: [
        ['Message with MessageId', 'Carries a unique, stable id across redeliveries.'],
        ['Consumer / handler', 'Applies the business change for a message.'],
        ['Inbox table', 'Ids of processed messages, stored with the business data.'],
        ['Business data (Shipments)', 'The side effect that must happen once.'],
        ['Broker', 'Delivers at least once; redelivers unacknowledged messages.']
      ],
      whenUse: [
        'Any consumer of an at-least-once broker whose effect is not naturally idempotent.',
        'Consumers of outbox-published events.',
        'Webhook receivers (providers retry on timeouts).'
      ],
      whenNot: [
        'The operation is naturally idempotent (upserts, \u201Cset X to Y\u201D): a check may be enough.',
        'Side effects outside the database (sending an email, calling an API): the inbox can\u2019t share a transaction with them; use idempotency keys at the target.',
        'Truly fire-and-forget data where duplicates are harmless.'
      ],
      dotnet: [
        'MassTransit: the EF Core outbox includes an inbox (<code>InboxState</code>) for consumers.',
        'NServiceBus: the Outbox feature also deduplicates incoming messages.',
        'Wolverine: durable inbox with <code>UseDurableInbox()</code>.',
        'Hand-rolled: an <code>InboxMessage</code> entity with <code>MessageId</code> as primary key, checked inside the handler\u2019s transaction.'
      ],
      pros: ['Duplicates have no effect.', 'Simple, local, transactional.', 'Pairs with outbox for effectively-once processing.'],
      cons: ['Extra table and write per message.', 'Inbox needs cleanup (retention window).', 'Doesn\u2019t cover external side effects without help.'],
      related: ['outbox', 'dead-letter', 'retry', 'saga-choreography']
    },
    principle: {
      uml: {
        width: 760, height: 300,
        nodes: [
          { id: 'broker', x: 20, y: 40, w: 150, title: 'Broker' },
          { id: 'cons', x: 240, y: 20, w: 240, title: 'IdempotentConsumer', methods: ['+ Handle(message)', '- AlreadySeen(id): bool'] },
          { id: 'inbox', x: 570, y: 20, w: 170, title: 'Inbox table', fields: ['MessageId (PK)'] },
          { id: 'data', x: 570, y: 140, w: 170, title: 'Business table' },
          { id: 'msg', x: 20, y: 160, w: 150, title: 'Message', fields: ['Id, Type, Body'] }
        ],
        edges: [
          { id: 'a', from: 'broker', to: 'cons', type: 'dep', label: 'at least once' },
          { id: 'b', from: 'cons', to: 'inbox', type: 'dep', label: 'check + insert' },
          { id: 'c', from: 'cons', to: 'data', type: 'dep', label: 'apply' },
          { id: 'd', from: 'broker', to: 'msg', type: 'assoc' }
        ],
        frames: [{ x: 555, y: 0, w: 200, h: 205, label: 'one transaction' }]
      },
      map: [['broker', 'Broker', 'RabbitMQ (redelivers unacked)'], ['cons', 'Idempotent consumer', 'OrderPlacedHandler'], ['inbox', 'Inbox', 'Inbox table, MessageId PK'], ['data', 'Business data', 'Shipments table'], ['msg', 'Message', 'OrderPlaced with MessageId']]
    },
    labIntro: 'Deliver <code>OrderPlaced</code> messages to the Shipping consumer. Make it <b>crash before the ack</b> so the broker redelivers, or redeliver a message yourself. Count the courier bookings with and without the inbox.',
    uml: {
      width: 900, height: 300,
      nodes: [
        { id: 'broker', x: 20, y: 30, w: 200, title: 'RabbitMQ queue', fields: ['shipping.order-placed'] },
        { id: 'handler', x: 290, y: 30, w: 270, title: 'OrderPlacedHandler', methods: ['+ Handle(envelope, ct)'] },
        { id: 'db', x: 290, y: 160, w: 270, stereo: 'DbContext', title: 'ShippingDb', fields: ['Shipments', 'Inbox (MessageId PK)'] },
        { id: 'env', x: 20, y: 170, w: 200, title: 'Envelope<OrderPlaced>', fields: ['Id: Guid', 'Body: OrderPlaced'] },
        { id: 'courier', x: 640, y: 30, w: 240, title: 'Courier booking', fields: ['one per Shipment'] }
      ],
      edges: [
        { id: 'e-deliver', from: 'broker', to: 'handler', type: 'dep', label: 'deliver' },
        { id: 'e-db', from: 'handler', to: 'db', type: 'dep', label: 'one tx' },
        { id: 'e-env', from: 'broker', to: 'env', type: 'assoc' },
        { id: 'e-courier', from: 'db', to: 'courier', type: 'dep', via: [[760, 200]], label: 'shipment \u2192 pickup' }
      ]
    },
    umlHighlight: () => ({ dim: [] }),
    initState: () => fresh('naive'),
    layoutStates: [Object.assign(fresh('naive'), { ships: [17, 17, 18, 19, 19, 19], last: 19, deliveries: 6, next: 20 }), Object.assign(fresh('inbox'), { ships: [17, 18], inbox: [17, 18], last: 18, deliveries: 4, next: 19 })],
    code: st => st.mode === 'naive' ? `
public sealed class OrderPlacedHandler(ShippingDb db) : IMessageHandler<OrderPlaced> // @handler
{
    public async Task Handle(Envelope<OrderPlaced> msg, CancellationToken ct) // @handler
    {
        db.Shipments.Add(Shipment.For(msg.Body.OrderId)); // books a courier pickup // @apply
        await db.SaveChangesAsync(ct); // @commit
    } // the consumer acks after Handle returns // @ack
}` : `
public sealed class OrderPlacedHandler(ShippingDb db) : IMessageHandler<OrderPlaced> // @handler
{
    public async Task Handle(Envelope<OrderPlaced> msg, CancellationToken ct) // @handler
    {
        if (await db.Inbox.AnyAsync(m => m.MessageId == msg.Id, ct)) // @check
            return; // already processed: just ack // @skip

        db.Shipments.Add(Shipment.For(msg.Body.OrderId)); // @apply
        db.Inbox.Add(new InboxMessage(msg.Id, msg.Type, DateTime.UtcNow)); // @record
        try { await db.SaveChangesAsync(ct); } // both rows in ONE transaction // @commit
        catch (DbUpdateException ex) when (ex.IsUniqueViolation()) { } // a concurrent copy won: fine // @race
    } // the consumer acks after Handle returns // @ack
}`,
    runtime: st => {
      const ib = st.mode === 'inbox';
      const objs = [
        { id: 'queue', x: 10, y: 30, w: 190, label: ': Queue', sub: `${st.deliveries} deliveries so far` },
        { id: 'handler', x: 250, y: 30, w: 230, label: ': OrderPlacedHandler', sub: ACK[st.ack].label, cls: st.ack === 'crash' ? 'err' : 'core' },
        { id: 'tInbox', x: 545, y: 30, w: 230, label: 'Inbox', sub: ib ? (st.inbox.length ? 'ids: ' + st.inbox.slice(-4).join(', ') : 'empty') : 'not used', cls: ib ? '' : 'ghost' },
        { id: 'tShip', x: 545, y: 125, w: 230, label: 'Shipments', sub: `${st.ships.length} row${st.ships.length === 1 ? '' : 's'}`, cls: 'core' }
      ];
      const seen = {};
      st.ships.slice(-8).forEach((o, i) => { const dup = seen[o]; seen[o] = true; objs.push({ id: 'b' + i, x: 25 + i * 92, y: 245, w: 80, label: `#${o}`, sub: dup ? 'duplicate' : 'pickup', cls: dup ? 'err' : 'active' }); });
      return {
        width: 790, height: 315, objects: objs,
        links: [{ id: 'l-del', from: 'queue', to: 'handler', type: 'dep' }, { id: 'l-ib', from: 'handler', to: 'tInbox', type: 'dep', dashed: !ib }, { id: 'l-sh', from: 'handler', to: 'tShip', type: 'dep' }],
        frames: [{ x: 530, y: 8, w: 255, h: 172, label: 'ShippingDb: one transaction' }, { x: 10, y: 215, w: 770, h: 95, label: 'courier pickups booked' }]
      };
    },
    controls: api => {
      const seg = (g, opts, label) => h('div', { class: 'seg', role: 'radiogroup', 'aria-label': label },
        ...Object.entries(opts).map(([k, v]) => h('button', { class: 'seg-btn', 'data-g': g, 'data-k': k, role: 'radio', onclick: () => api.run(s => { if (g === 'mode') Object.assign(s, fresh(k), { ack: s.ack }); else s[g] = k; }) }, v.label)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Consumer'), seg('mode', MODE, 'Consumer')),
        h('div', { class: 'ctl' }, h('span', null, 'After processing'), seg('ack', ACK, 'Ack')),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('deliver') }, 'Deliver new message'),
          h('button', { class: 'btn', onclick: () => api.run('redeliver') }, 'Redeliver last one')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st[b.dataset.g]; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      deliver: st => deliverSteps(st, st.next, false),
      redeliver: st => st.last == null ? [{ text: 'Nothing has been delivered yet. Deliver a message first.', lines: ['handler'], log: { text: 'No message to redeliver', kind: 'info' } }] : deliverSteps(st, st.last, true)
    },
    quiz: [
      { q: 'Why do consumers receive duplicate messages?', options: ['Brokers copy each message to every consumer', 'At-least-once delivery redelivers unacked ones', 'JSON serialization duplicates messages on retries', 'Only HTTP-based brokers do that'], answer: 1, explain: 'Duplicates are part of the delivery contract.' },
      { q: 'Why must the inbox insert be in the same transaction as the business change?', options: ['So the inbox insert is faster', 'So a crash can\'t save one without the other', 'So the broker sees the acknowledgement sooner', 'So the message is removed from the queue'], answer: 1, explain: 'Atomicity keeps \u201Cprocessed\u201D and \u201Ceffect applied\u201D in sync.' },
      { q: 'What should the consumer do with a duplicate?', options: ['Throw so the broker retries it', 'Move it to the dead-letter queue', 'Acknowledge it and do nothing', 'Process it again to be safe'], answer: 2, explain: 'Otherwise the broker keeps redelivering it.' },
      { q: 'What protects against two copies processed at the same moment?', options: ['A lock object in memory', 'A unique key on MessageId', 'A short Thread.Sleep', 'Ordering the queue by id'], answer: 1, explain: 'The second insert fails and the duplicate is treated as already processed.' },
      { q: 'Outbox + Inbox together give ...', options: ['At-most-once delivery', 'Effectively-once processing', 'Guaranteed message order', 'Exactly-once delivery'], answer: 1, explain: 'At-least-once delivery, deduplicated on arrival.' }
    ]
  });

  function deliverSteps(st, id, manual) {
    const x = clone(st), ib = st.mode === 'inbox';
    const steps = [];
    let first = true;
    const once = (redelivery) => {
      x.deliveries++;
      if (!redelivery) { x.next = Math.max(x.next, id + 1); x.last = id; }
      const seen = ib && x.inbox.includes(id);
      steps.push({ text: redelivery ? `The broker delivers message <b>#${id}</b> again (same MessageId).` : `The broker delivers <code>OrderPlaced</code> message <b>#${id}</b> to the handler.`,
        lines: ['handler'], uml: { nodes: ['broker', 'handler', 'env'], edges: ['e-deliver'] }, rt: { objects: ['queue', 'handler'], links: ['l-del'] },
        msg: { from: 'queue', to: 'handler', label: `#${id}${redelivery ? ' (again)' : ''}` }, after: (s => { const c = clone(x); return z => Object.assign(z, { deliveries: c.deliveries, next: c.next, last: c.last }); })() });
      if (seen) {
        steps.push({ text: `The inbox already contains #${id}: it was processed before. The handler returns without touching Shipments, and the message is acknowledged. <b>No duplicate pickup.</b>`, lines: ['check', 'skip', 'ack'],
          uml: { nodes: ['handler', 'db'], edges: ['e-db'] }, rt: { objects: ['handler', 'tInbox'], links: ['l-ib'] }, msg: [{ from: 'handler', to: 'tInbox', label: `seen #${id}?` }, { kind: 'return', from: 'tInbox', to: 'handler', label: 'yes \u2192 skip' }],
          log: { text: `#${id} duplicate ignored (inbox)`, kind: 'ok' } });
        return;
      }
      x.ships.push(id); if (ib) x.inbox.push(id);
      const dup = x.ships.filter(o => o === id).length > 1;
      const snap = clone(x);
      steps.push({ text: ib ? `#${id} is not in the inbox. The handler adds the <code>Shipment</code> and the inbox row, and commits them together.` : `The handler adds a <code>Shipment</code> and commits. ${dup ? `<b>This is the second shipment for order #${id}</b>: a second courier is booked and billed.` : 'A courier pickup is booked.'}`,
        lines: ib ? ['check', 'apply', 'record', 'commit'] : ['apply', 'commit'], uml: { nodes: ['handler', 'db', 'courier'], edges: ['e-db', 'e-courier'] }, rt: { objects: ib ? ['handler', 'tInbox', 'tShip'] : ['handler', 'tShip'], links: ib ? ['l-ib', 'l-sh'] : ['l-sh'] },
        msg: ib ? [{ from: 'handler', to: 'tInbox', label: `INSERT #${id}` }, { from: 'handler', to: 'tShip', label: 'INSERT shipment' }] : { from: 'handler', to: 'tShip', label: 'INSERT shipment' },
        after: s => Object.assign(s, clone(snap)), log: dup ? { text: `#${id} processed AGAIN \u2192 duplicate pickup`, kind: 'err' } : { text: `#${id} processed \u2192 pickup booked`, kind: 'ok' } });
    };
    once(manual);
    if (st.ack === 'crash' && !(ib && st.inbox.includes(id))) {
      steps.push({ text: 'The work is committed, but the consumer process crashes before it can <b>acknowledge</b> the message. The broker never got the ack, so as far as it knows, the message was not handled.', lines: ['ack'],
        uml: { nodes: ['handler'] }, rt: { objects: ['handler', 'queue'] }, msg: { kind: 'err', from: 'handler', to: 'queue', label: 'ack \u2717 (crash)' } });
      once(true);
    }
    steps.push({ text: ib ? `Done. Shipments for #${id}: <b>${x.ships.filter(o => o === id).length}</b>, however many times it was delivered.` : `Done. Shipments for #${id}: <b>${x.ships.filter(o => o === id).length}</b>.${x.ships.filter(o => o === id).length > 1 ? ' Each redelivery created another one.' : ''}`,
      lines: ['ack'], rt: { objects: ['queue', 'handler'] }, msg: { kind: 'return', from: 'handler', to: 'queue', label: 'ack' } });
    return steps;
  }
})();
