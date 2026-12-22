(function () {
  const h = DPS.h;
  const FAIL = {
    none: { label: 'Everything works' },
    broker: { label: 'Broker unreachable' },
    crash: { label: 'Crash after commit' }
  };
  const MODE = { dual: { label: 'Save, then publish' }, outbox: { label: 'Transactional outbox' } };
  const clone = o => JSON.parse(JSON.stringify(o));
  const fresh = mode => ({ mode, fail: 'none', orders: 0, outbox: [], published: [], lost: 0, next: 101, last: '' });

  DPS.registerPattern({
    id: 'outbox',
    name: 'Transactional Outbox',
    section: 'microservices',
    category: 'Messaging',
    tagline: 'Save the data and the message it announces in one local transaction; publish from there.',
    learn: {
      intro: {
        text: `<p class="muted small">New to brokers and queues? Read <a href="#/microservices/messaging-basics">Messaging basics</a> first.</p><p>Services in a microservice system talk through <strong>events</strong>: the Orders service saves an order and publishes <code>OrderPlaced</code>, and Shipping, Invoicing and Email react to it. That simple sentence hides the <strong>dual-write problem</strong>. Saving to the database and publishing to the message broker are two separate systems, and there is no transaction that spans both (distributed transactions with 2PC are slow, fragile and unsupported by most brokers).</p><p>So whatever order you choose, something can go wrong between the two writes:</p><ul><li><strong>Save, then publish</strong>: if the broker is down or the process crashes after the commit, the order exists but no one is ever told. Shipping never ships.</li><li><strong>Publish, then save</strong>: if the save fails, the world has been told about an order that doesn\u2019t exist.</li></ul><p>The <strong>Transactional Outbox</strong> removes the second system from the critical moment. The service writes the business data <em>and</em> the outgoing message into its own database, in an <code>Outbox</code> table, in <strong>one local ACID transaction</strong>. Either both are saved or neither is. A separate <strong>message relay</strong> (a background worker, or change data capture on the table) reads pending outbox rows, publishes them to the broker and marks them as sent. If the broker is down, the rows simply wait.</p><p>The relay can crash after publishing but before marking a row as sent, so it may publish the same message twice. The outbox therefore gives <strong>at-least-once</strong> delivery, and consumers must be idempotent: the <em>Inbox</em> pattern is its partner on the receiving side. Chris Richardson popularized the name in his microservices pattern catalog; MassTransit, NServiceBus, Wolverine and Debezium all implement it.</p>`,
        idea: 'Make \u201Cstate changed\u201D and \u201Cmessage to send\u201D one atomic database write, then deliver the message asynchronously and reliably.',
        how: ['Add an Outbox table to the service\u2019s own database (id, type, payload, occurred, sent).', 'In the same transaction as the business change, insert the message into the Outbox.', 'A relay (polling worker or CDC) publishes pending rows in order and marks them sent.', 'Consumers deduplicate by message id, because delivery is at-least-once.'],
        principles: ['Atomicity', 'At-least-once delivery', 'Eventual consistency']
      },
      exampleTitle: 'OrderPlaced from the Orders service',
      problem: `<p>The Orders API saves an order with EF Core and then publishes <code>OrderPlaced</code> to RabbitMQ so Shipping can create a shipment. Every few days support finds orders that were paid but never shipped. The logs show broker timeouts and pod restarts during deployments, right between <code>SaveChangesAsync</code> and <code>Publish</code>.</p>`,
      solution: `<p><code>OrdersDb</code> gets an <code>Outbox</code> table. The endpoint adds the order and an <code>OutboxMessage</code> and calls <code>SaveChangesAsync</code> once: one transaction. An <code>OutboxPublisher</code> background service polls pending rows every second, publishes them and stamps <code>SentAt</code>. A broker outage now only delays shipping; it never loses an order.</p>`,
      analogy: 'Posting a letter through the office mail room. You put the signed contract in the filing cabinet and the letter in the out-tray in one go. The mail room takes letters from the tray whenever the post office is open; if it\u2019s closed today, the letter waits in the tray.',
      participants: [
        ['Service (OrdersEndpoint)', 'Changes business state and records the message in one transaction.'],
        ['Outbox table', 'Durable list of messages waiting to be published, in the service\u2019s own database.'],
        ['Message relay (OutboxPublisher)', 'Reads pending rows, publishes them, marks them sent; retries on failure.'],
        ['Message broker', 'Delivers the events to subscribers.'],
        ['Consumers', 'Must handle duplicates (Inbox / idempotent consumer).']
      ],
      whenUse: [
        'A service must change its data and notify others, and losing the notification is unacceptable.',
        'Event-driven integration between services that own their databases.',
        'Publishing domain events from an aggregate reliably.'
      ],
      whenNot: [
        'Fire-and-forget notifications where an occasional loss is fine (analytics pings).',
        'When the broker <em>is</em> the database (event sourcing on an event store already gives atomic append + publish).',
        'Synchronous request/response integrations.'
      ],
      dotnet: [
        'MassTransit: <code>AddEntityFrameworkOutbox&lt;OrdersDb&gt;(o =&gt; o.UseBusOutbox())</code>.',
        'NServiceBus: <code>endpointConfiguration.EnableOutbox()</code> with SQL persistence.',
        'Wolverine: <code>opts.PersistMessagesWithSqlServer(...)</code> and <code>UseEntityFrameworkCoreTransactions()</code>.',
        'Hand-rolled: an <code>OutboxMessage</code> entity plus a <code>BackgroundService</code>, or Debezium CDC on the table.'
      ],
      pros: ['No lost or phantom events.', 'The broker can be down without failing requests.', 'Uses only the local database transaction.'],
      cons: ['At-least-once: duplicates must be handled downstream.', 'Extra table, relay process and latency (polling).', 'Outbox needs cleanup and monitoring.'],
      related: ['inbox', 'dead-letter', 'saga-orchestration', 'saga-choreography', 'event-sourcing']
    },
    principle: {
      uml: {
        width: 760, height: 330,
        nodes: [
          { id: 'svc', x: 20, y: 40, w: 160, title: 'Service' },
          { id: 'ent', x: 270, y: 30, w: 200, title: 'Business table' },
          { id: 'box', x: 270, y: 110, w: 200, title: 'Outbox table', fields: ['id, type, payload', 'sentAt?'] },
          { id: 'relay', x: 270, y: 250, w: 200, title: 'Message relay', methods: ['+ PublishPending()'] },
          { id: 'broker', x: 570, y: 120, w: 170, title: 'Message broker' }
        ],
        edges: [
          { id: 'a', from: 'svc', to: 'ent', type: 'dep', label: 'insert' },
          { id: 'b', from: 'svc', to: 'box', type: 'dep', label: 'insert' },
          { id: 'c', from: 'relay', to: 'box', type: 'dep', label: 'read pending' },
          { id: 'd', from: 'relay', to: 'broker', type: 'dep', label: 'publish' }
        ],
        frames: [{ x: 255, y: 0, w: 230, h: 200, label: 'one local transaction' }]
      },
      map: [['svc', 'Service', 'OrdersEndpoint'], ['ent', 'Business data', 'Orders table'], ['box', 'Outbox', 'Outbox table (OutboxMessage)'], ['relay', 'Message relay', 'OutboxPublisher : BackgroundService'], ['broker', 'Broker', 'RabbitMQ / Azure Service Bus']]
    },
    labIntro: 'Choose how the Orders service publishes events and what goes wrong, then place orders. With <b>Save, then publish</b>, watch events get lost. With the <b>outbox</b>, run the relay to publish pending rows, even after the broker comes back.',
    uml: {
      width: 900, height: 320,
      nodes: [
        { id: 'ep', x: 20, y: 30, w: 210, title: 'OrdersEndpoint', methods: ['+ PlaceOrder(cmd)'] },
        { id: 'db', x: 300, y: 20, w: 250, stereo: 'DbContext', title: 'OrdersDb', fields: ['Orders: DbSet<Order>', 'Outbox: DbSet<OutboxMessage>'] },
        { id: 'msg', x: 300, y: 170, w: 250, title: 'OutboxMessage', fields: ['Id, Type, Payload', 'OccurredAt, SentAt?'] },
        { id: 'relay', x: 20, y: 200, w: 210, stereo: 'BackgroundService', title: 'OutboxPublisher' },
        { id: 'bus', x: 630, y: 30, w: 250, kind: 'interface', title: 'IMessageBus', methods: ['+ Publish(type, payload)'] },
        { id: 'ship', x: 630, y: 190, w: 250, title: 'Shipping service', methods: ['+ On(OrderPlaced)'] }
      ],
      edges: [
        { id: 'e-db', from: 'ep', to: 'db', type: 'dep', label: 'save' },
        { id: 'e-msg', from: 'db', to: 'msg', type: 'compose' },
        { id: 'e-relay', from: 'relay', to: 'db', type: 'dep', label: 'poll' },
        { id: 'e-bus', from: 'relay', to: 'bus', type: 'dep', via: [[590, 290], [755, 290]], label: 'publish' },
        { id: 'e-direct', from: 'ep', to: 'bus', type: 'dep', dashed: true, via: [[125, 8], [755, 8]] },
        { id: 'e-ship', from: 'bus', to: 'ship', type: 'dep', label: 'deliver' }
      ]
    },
    umlHighlight: st => ({ dim: st.mode === 'dual' ? ['relay', 'msg', 'e-relay', 'e-bus', 'e-msg'] : ['e-direct'] }),
    initState: () => fresh('dual'),
    layoutStates: [Object.assign(fresh('outbox'), { orders: 3, outbox: [{ id: 101, sent: true }, { id: 102, sent: false }, { id: 103, sent: false }], published: [101] }), Object.assign(fresh('dual'), { orders: 3, published: [101], lost: 2, fail: 'crash' })],
    code: st => st.mode === 'dual' ? `
app.MapPost("/orders", async (PlaceOrder cmd, OrdersDb db, IMessageBus bus, CancellationToken ct) => // @ep
{
    var order = Order.Place(cmd); // @ep
    db.Orders.Add(order); // @save
    await db.SaveChangesAsync(ct); // commit #1: the order exists now // @save

    // --- a crash, deploy or timeout here loses the event --- // @gap

    await bus.Publish("OrderPlaced", new OrderPlaced(order.Id, order.Total), ct); // write #2: separate system // @publish
    return Results.Created($"/orders/{order.Id}", order.Id); // @ret
});` : `
app.MapPost("/orders", async (PlaceOrder cmd, OrdersDb db, CancellationToken ct) => // @ep
{
    var order = Order.Place(cmd); // @ep
    db.Orders.Add(order); // @save
    db.Outbox.Add(OutboxMessage.From(new OrderPlaced(order.Id, order.Total))); // @outbox
    await db.SaveChangesAsync(ct); // ONE transaction: both rows or neither // @save
    return Results.Created($"/orders/{order.Id}", order.Id); // @ret
});

public sealed class OutboxPublisher(IServiceScopeFactory scopes, IMessageBus bus, ILogger<OutboxPublisher> log) : BackgroundService // @relay
{
    protected override async Task ExecuteAsync(CancellationToken stop) // @relay
    {
        while (!stop.IsCancellationRequested) // @relay
        {
            using var scope = scopes.CreateScope(); // @relay
            var db = scope.ServiceProvider.GetRequiredService<OrdersDb>(); // @relay
            var pending = await db.Outbox.Where(m => m.SentAt == null).OrderBy(m => m.OccurredAt).Take(50).ToListAsync(stop); // @poll
            foreach (var m in pending) // @poll
            {
                try { await bus.Publish(m.Type, m.Payload, stop); } // @publish
                catch (Exception ex) { log.LogWarning(ex, "Broker unavailable, will retry"); break; } // row stays pending // @retry
                m.SentAt = DateTime.UtcNow; // crash before this line = duplicate later // @mark
                await db.SaveChangesAsync(stop); // @mark
            }
            await Task.Delay(TimeSpan.FromSeconds(1), stop); // @relay
        }
    }
}`,
    runtime: st => {
      const ob = st.mode === 'outbox';
      const pend = st.outbox.filter(m => !m.sent).length, sent = st.outbox.length - pend;
      const shipErr = st.lost > 0;
      return {
        width: 790, height: 320,
        objects: [
          { id: 'ep', x: 10, y: 40, w: 170, label: ': OrdersEndpoint', sub: st.last || 'POST /orders', cls: st.last.startsWith('500') ? 'err' : '' },
          { id: 'tOrders', x: 225, y: 40, w: 220, label: 'Orders', sub: `${st.orders} row${st.orders === 1 ? '' : 's'}`, cls: 'core' },
          { id: 'tOutbox', x: 225, y: 125, w: 220, label: 'Outbox', sub: ob ? `${pend} pending, ${sent} sent` : 'not used', cls: ob ? (pend ? '' : 'core') : 'ghost' },
          { id: 'relay', x: 225, y: 245, w: 220, label: ': OutboxPublisher', sub: 'polls every 1 s', cls: ob ? '' : 'ghost' },
          { id: 'broker', x: 520, y: 40, w: 260, label: ': Message broker', sub: st.fail === 'broker' ? 'unreachable' : 'RabbitMQ', cls: st.fail === 'broker' ? 'err' : 'active' },
          { id: 'ship', x: 520, y: 245, w: 260, label: ': Shipping service', sub: `knows ${st.published.length} of ${st.orders} orders`, cls: shipErr ? 'err' : st.published.length === st.orders ? 'active' : '' }
        ],
        links: [
          { id: 'l-o', from: 'ep', to: 'tOrders', type: 'dep' },
          { id: 'l-ob', from: 'ep', to: 'tOutbox', type: 'dep', dashed: !ob },
          { id: 'l-direct', from: 'ep', to: 'broker', type: 'dep', dashed: ob, via: [[95, 20], [650, 20]] },
          { id: 'l-poll', from: 'relay', to: 'tOutbox', type: 'dep', dashed: !ob },
          { id: 'l-pub', from: 'relay', to: 'broker', type: 'dep', dashed: !ob },
          { id: 'l-ship', from: 'broker', to: 'ship', type: 'dep' }
        ],
        frames: [{ x: 210, y: 12, w: 250, h: 180, label: 'OrdersDb: one transaction' }]
      };
    },
    controls: api => {
      const seg = (g, opts, label) => h('div', { class: 'seg', role: 'radiogroup', 'aria-label': label },
        ...Object.entries(opts).map(([k, v]) => h('button', { class: 'seg-btn', 'data-g': g, 'data-k': k, role: 'radio', onclick: () => api.run(s => { if (g === 'mode') Object.assign(s, fresh(k)); else s[g] = k; }) }, v.label)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Publishing'), seg('mode', MODE, 'Publishing')),
        h('div', { class: 'ctl' }, h('span', null, 'Failure'), seg('fail', FAIL, 'Failure')),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('place') }, 'Place order'),
          h('button', { class: 'btn', onclick: () => api.run('relay') }, 'Relay runs')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st[b.dataset.g]; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      place: st => {
        const id = st.next, x = clone(st);
        x.orders++; x.next++;
        const steps = [];
        if (st.mode === 'outbox') {
          x.outbox.push({ id, sent: false }); x.last = `201 order ${id}`;
          steps.push({ text: `Order ${id}: the endpoint adds the <code>Order</code> <em>and</em> an <code>OutboxMessage</code> for <code>OrderPlaced</code> to the same <code>DbContext</code>.`, lines: ['ep', 'outbox'],
            uml: { nodes: ['ep', 'db', 'msg'], edges: ['e-db', 'e-msg'] }, rt: { objects: ['ep', 'tOrders', 'tOutbox'], links: ['l-o', 'l-ob'] },
            msg: [{ from: 'ep', to: 'tOrders', label: 'INSERT order' }, { from: 'ep', to: 'tOutbox', label: 'INSERT OrderPlaced' }] });
          steps.push({ text: `One <code>SaveChangesAsync</code> commits both rows atomically. The request is finished: no broker was involved${st.fail === 'broker' ? ', so the broker outage doesn\u2019t matter yet' : ''}.${st.fail === 'crash' ? ' The process crashes right after the commit, but the message is safely in the outbox table and will be published after the restart.' : ''}`, lines: ['save', 'ret'],
            uml: { nodes: ['db'] }, rt: { objects: ['tOrders', 'tOutbox', 'ep'] }, after: s => Object.assign(s, clone(x)), log: { text: `Order ${id} + OrderPlaced committed together`, kind: 'ok' } });
          return steps;
        }
        steps.push({ text: `Order ${id}: the endpoint saves the order and commits. The order now exists.`, lines: ['ep', 'save'], uml: { nodes: ['ep', 'db'], edges: ['e-db'] }, rt: { objects: ['ep', 'tOrders'], links: ['l-o'] },
          msg: { from: 'ep', to: 'tOrders', label: 'INSERT + COMMIT' }, after: s => { s.orders++; s.next++; } });
        if (st.fail === 'none') {
          x.published.push(id); x.last = `201 order ${id}`;
          steps.push({ text: 'Then it publishes <code>OrderPlaced</code> to the broker, which delivers it to Shipping. On a good day, this works.', lines: ['publish', 'ret'],
            uml: { nodes: ['ep', 'bus', 'ship'], edges: ['e-direct', 'e-ship'] }, rt: { objects: ['ep', 'broker', 'ship'], links: ['l-direct', 'l-ship'] },
            msg: [{ from: 'ep', to: 'broker', label: 'OrderPlaced' }, { from: 'broker', to: 'ship', label: 'deliver' }], after: s => Object.assign(s, clone(x)), log: { text: `Order ${id} saved and published`, kind: 'ok' } });
        } else if (st.fail === 'broker') {
          x.lost++; x.last = '500 (order saved!)';
          steps.push({ text: 'Publishing fails: the broker is unreachable. The order is already committed, so it can\u2019t be rolled back. The customer sees a <b>500 error</b> for an order that exists. Shipping will never hear of it, and if the customer retries, they may place a duplicate order.', lines: ['publish'],
            uml: { nodes: ['ep', 'bus'], edges: ['e-direct'] }, rt: { objects: ['ep', 'broker', 'ship'], links: ['l-direct'] }, msg: { kind: 'err', from: 'ep', to: 'broker', label: 'OrderPlaced \u2717' },
            after: s => Object.assign(s, clone(x)), log: { text: `Order ${id} saved, event LOST (broker down)`, kind: 'err' } });
        } else {
          x.lost++; x.last = 'crashed';
          steps.push({ text: 'The pod is killed (a deployment, an OOM) between the commit and the publish. The order exists; the event was never sent, and nothing records that it should have been. <b>Silent data loss</b>: the worst kind.', lines: ['gap'],
            uml: { nodes: ['ep'] }, rt: { objects: ['ep', 'ship'] }, after: s => Object.assign(s, clone(x)), log: { text: `Order ${id} saved, event LOST (crash)`, kind: 'err' } });
        }
        return steps;
      },
      relay: st => {
        if (st.mode !== 'outbox') return [{ text: 'There is no outbox and no relay in this version. A lost event is simply gone.', lines: ['publish'], rt: { objects: ['relay'] }, log: { text: 'No relay: nothing to recover', kind: 'warn' } }];
        const pend = st.outbox.filter(m => !m.sent);
        const steps = [{ text: `The <code>OutboxPublisher</code> wakes up and queries pending rows: <b>${pend.length}</b> found.`, lines: ['poll'], uml: { nodes: ['relay', 'db'], edges: ['e-relay'] }, rt: { objects: ['relay', 'tOutbox'], links: ['l-poll'] },
          msg: [{ from: 'relay', to: 'tOutbox', label: 'SELECT pending' }, { kind: 'return', from: 'tOutbox', to: 'relay', label: `${pend.length} rows` }] }];
        if (!pend.length) { steps[0].log = { text: 'Relay: nothing pending', kind: 'info' }; return steps; }
        if (st.fail === 'broker') {
          steps.push({ text: 'Publishing fails: the broker is still down. The relay logs a warning and stops this round. The rows stay <b>pending</b> and will be tried again in a second. Nothing is lost; shipping is only delayed. (Switch the failure to <i>Everything works</i> and run the relay again.)', lines: ['publish', 'retry'],
            uml: { nodes: ['relay', 'bus'], edges: ['e-bus'] }, rt: { objects: ['relay', 'broker'], links: ['l-pub'] }, msg: { kind: 'err', from: 'relay', to: 'broker', label: 'publish \u2717' }, log: { text: `Relay: broker down, ${pend.length} row(s) stay pending`, kind: 'warn' } });
          return steps;
        }
        const x = clone(st);
        x.outbox.forEach(m => { if (!m.sent) { m.sent = true; x.published.push(m.id); } });
        steps.push({ text: `It publishes the ${pend.length} message${pend.length === 1 ? '' : 's'} in order and the broker delivers them to Shipping.`, lines: ['publish'],
          uml: { nodes: ['relay', 'bus', 'ship'], edges: ['e-bus', 'e-ship'] }, rt: { objects: ['relay', 'broker', 'ship'], links: ['l-pub', 'l-ship'] },
          msg: [{ from: 'relay', to: 'broker', label: `${pend.length} \u00D7 OrderPlaced` }, { from: 'broker', to: 'ship', label: 'deliver' }] });
        steps.push({ text: 'Finally it stamps <code>SentAt</code> on each row. If the relay crashed just before this, the rows would be published again on the next run: delivery is <b>at-least-once</b>, so Shipping should deduplicate (Inbox pattern).', lines: ['mark'],
          uml: { nodes: ['relay', 'db'] }, rt: { objects: ['relay', 'tOutbox', 'ship'], links: ['l-poll'] }, msg: { from: 'relay', to: 'tOutbox', label: 'SET SentAt' }, after: s => Object.assign(s, clone(x)),
          log: { text: `Relay published ${pend.length}; Shipping knows ${x.published.length} of ${x.orders}`, kind: 'ok' } });
        return steps;
      }
    },
    quiz: [
      { q: 'What is the dual-write problem?', options: ['Writing the same row twice in one transaction', 'Writing to a DB and a broker without one transaction', 'Two services writing to one shared table', 'Publishing the same event to two brokers'], answer: 1, explain: 'Any order of the two writes leaves a window for inconsistency.' },
      { q: 'What makes the outbox reliable?', options: ['A distributed transaction with the broker', 'The message is saved in the same local transaction', 'Publishing before the database commit', 'Retrying the publish in the endpoint until it works'], answer: 1, explain: 'Both rows commit or neither does.' },
      { q: 'What delivery guarantee does the outbox relay give?', options: ['At-most-once', 'Exactly-once', 'At-least-once', 'None'], answer: 2, explain: 'A crash between publish and marking sent causes a re-publish.' },
      { q: 'What happens to outbox rows while the broker is down?', options: ['They are deleted after a short timeout', 'They stay pending and are published later', 'The orders are rolled back', 'The API rejects new orders'], answer: 1, explain: 'The outage delays delivery but loses nothing.' },
      { q: 'Which pattern should consumers of outbox messages use?', options: ['Circuit Breaker', 'Inbox / idempotent consumer', 'Bulkhead', 'Retry with exponential backoff'], answer: 1, explain: 'It turns at-least-once delivery into effectively-once processing.' }
    ]
  });
})();
