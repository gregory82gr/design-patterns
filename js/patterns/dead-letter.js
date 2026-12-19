(function () {
  const h = DPS.h;
  const MODE = { naive: { label: 'Requeue on any error' }, dlq: { label: 'Retry limit + DLQ' } };
  const LIMIT = 3;
  const clone = o => JSON.parse(JSON.stringify(o));
  const fresh = mode => ({ mode, q: [], dlq: [], done: 0, next: 1, stuck: false, deliveries: 0, cur: null });
  const KIND = { good: 'valid order', flaky: 'DB deadlock twice', poison: 'invalid VAT number' };

  // simulate the consumer draining the queue; returns steps
  function drain(x, steps) {
    const dl = x.mode === 'dlq';
    let guard = 0;
    while (x.q.length && !x.stuck && guard++ < 20) {
      const m = x.q[0];
      if (m.kind === 'good' || (m.kind === 'flaky' && m.tries >= 2)) {
        x.deliveries++; x.q.shift(); x.done++; x.cur = null;
        const s = clone(x);
        steps.push({ text: `Message <b>#${m.id}</b> (${m.kind === 'flaky' ? 'third try, the deadlock is gone' : KIND.good}) is delivered, the invoice is created, and the consumer <b>acks</b> it.`, lines: ['handle', 'ack'],
          uml: { nodes: ['consumer', 'handler'], edges: ['e-handle'] }, rt: { objects: ['consumer', 'mDone'], links: ['l-q'] },
          msg: { from: 'm' + m.id, to: 'consumer', label: `#${m.id}` }, after: z => Object.assign(z, clone(s)), log: { text: `#${m.id} OK \u2192 invoice created`, kind: 'ok' } });
        continue;
      }
      if (m.kind === 'flaky') {
        x.deliveries++; m.tries++; x.cur = m.id;
        const s = clone(x);
        steps.push({ text: `Message <b>#${m.id}</b> fails with a SQL deadlock (attempt ${m.tries}). That is <em>transient</em>: the consumer nacks with <code>requeue: true</code> and the broker delivers it again${dl ? ` (redelivery ${m.tries} of ${LIMIT})` : ''}.`, lines: ['transient'],
          uml: { nodes: ['consumer'] }, rt: { objects: ['consumer'], links: ['l-q'] }, msg: [{ from: 'm' + m.id, to: 'consumer', label: `#${m.id}` }, { kind: 'err', from: 'consumer', to: 'm' + m.id, label: 'nack, requeue' }],
          after: z => Object.assign(z, clone(s)), log: { text: `#${m.id} deadlock \u2192 requeued`, kind: 'warn' } });
        continue;
      }
      // poison
      if (dl) {
        x.deliveries++; x.q.shift(); x.dlq.push({ id: m.id, kind: m.kind, reason: 'ValidationException: VAT' }); x.cur = null;
        const s = clone(x);
        steps.push({ text: `Message <b>#${m.id}</b> fails validation: the VAT number is malformed. That will never succeed, so the consumer nacks with <code>requeue: false</code>. The queue\u2019s dead-letter exchange routes it to <b>invoices.dlq</b> with the reason in its headers. The queue keeps moving.`, lines: ['permanent', 'dlx'],
          uml: { nodes: ['consumer', 'dlq'], edges: ['e-dlq'] }, rt: { objects: ['consumer', 'm' + m.id], links: ['l-q'] },
          msg: [{ from: 'm' + m.id, to: 'consumer', label: `#${m.id}` }, { kind: 'err', from: 'consumer', to: 'dlqBox', label: 'nack \u2192 DLQ' }],
          after: z => Object.assign(z, clone(s)), log: { text: `#${m.id} invalid \u2192 dead-lettered`, kind: 'warn' } });
        continue;
      }
      for (let i = 0; i < 3; i++) {
        x.deliveries++; m.tries++; x.cur = m.id;
        const s = clone(x), last = i === 2;
        steps.push({ text: last ? `Attempt ${m.tries} ... and it will go on forever. The poison message sits at the head of the queue, burning CPU and filling the logs, and ${x.q.length > 1 ? `<b>${x.q.length - 1} message${x.q.length - 1 === 1 ? '' : 's'} behind it ${x.q.length - 1 === 1 ? 'waits' : 'wait'}</b>` : '<b>every new message will wait behind it</b>'}. Invoicing has stopped.` : `Message <b>#${m.id}</b> fails validation (attempt ${m.tries}). The consumer catches the exception and nacks with <code>requeue: true</code>, as it does for every error. The broker puts it straight back.`,
          lines: ['catchall'], uml: { nodes: ['consumer'] }, rt: { objects: ['consumer', 'm' + m.id], links: ['l-q'] },
          msg: [{ from: 'm' + m.id, to: 'consumer', label: `#${m.id}` }, { kind: 'err', from: 'consumer', to: 'm' + m.id, label: 'requeue' }],
          after: z => Object.assign(z, clone(s), last ? { stuck: true } : {}), log: last ? { text: `#${m.id} poison loop: queue blocked`, kind: 'err' } : { text: `#${m.id} failed \u2192 requeued`, kind: 'warn' } });
      }
      x.stuck = true;
    }
    return steps;
  }

  DPS.registerPattern({
    id: 'dead-letter',
    name: 'Dead Letter Queue',
    section: 'microservices',
    category: 'Messaging',
    tagline: 'Move messages that can\u2019t be processed out of the way, keep them safe, and fix them later.',
    learn: {
      intro: {
        text: `<p>Some messages will never be processed successfully, however often you try: a payload with a malformed field, a reference to an entity that was deleted, a message from a newer producer version the consumer doesn\u2019t understand, or a bug that crashes the handler for one specific input. These are called <strong>poison messages</strong>.</p><p>A consumer that retries every failure forever turns one poison message into an outage. The message is redelivered again and again, burning CPU and filling logs, and on an ordered queue it blocks every message behind it (<em>head-of-line blocking</em>). A consumer that simply drops failing messages is no better: it silently loses data.</p><p>A <strong>Dead Letter Queue</strong> (DLQ) is the middle way. After a limited number of attempts, or immediately for errors that are clearly permanent, the message is moved to a separate queue, together with the reason it failed. The main queue keeps flowing. The DLQ is monitored and alerts someone; once the cause is fixed (a bug fix, corrected data), the dead-lettered messages can be inspected and <strong>replayed</strong> into the main queue.</p><p>The key distinction is between <strong>transient</strong> errors (timeouts, deadlocks, a dependency briefly down) which deserve retries, and <strong>permanent</strong> errors (validation, deserialization) which should be dead-lettered at once. Most brokers support DLQs natively: RabbitMQ\u2019s dead-letter exchanges and delivery limits, Azure Service Bus\u2019s <code>MaxDeliveryCount</code> and <code>$DeadLetterQueue</code> sub-queue, Amazon SQS redrive policies, Kafka \u201Cdead letter topics\u201D.</p>`,
        idea: 'Bound the retries for each message; move messages that keep failing, or fail permanently, to a separate queue with the failure reason, so the main flow continues and nothing is lost.',
        how: ['Classify failures: transient errors retry, permanent errors dead-letter immediately.', 'Configure a maximum delivery count so even unexpected failures end in the DLQ.', 'Store the reason, exception and original headers with the dead-lettered message.', 'Alert on DLQ depth; provide tooling to inspect, fix and replay messages.'],
        principles: ['Fault isolation', 'No silent data loss', 'Operability']
      },
      exampleTitle: 'Invoicing consumes OrderPlaced',
      problem: `<p>The Invoicing service consumes <code>OrderPlaced</code> from RabbitMQ. Its consumer catches every exception and nacks with <code>requeue: true</code>, \u201Cso that no message is ever lost\u201D. One day a partner integration sends an order with a malformed VAT number. The validation exception repeats thousands of times per minute and no invoices are created for anybody until someone restarts the service and deletes the message by hand.</p>`,
      solution: `<p>The <code>invoices</code> queue is a quorum queue with <code>x-delivery-limit: ${LIMIT}</code> and a dead-letter exchange. The consumer nacks transient errors with <code>requeue: true</code> (counted against the limit) and permanent ones with <code>requeue: false</code>, which sends them straight to <code>invoices.dlq</code>. An alert fires when the DLQ is not empty; after the fix, an operator replays the messages.</p>`,
      analogy: 'The post office\u2019s dead letter office. A letter that can\u2019t be delivered isn\u2019t retried every day forever, and it isn\u2019t thrown away either. It goes to a special office where people work out what to do with it.',
      participants: [
        ['Main queue', 'Normal flow of messages to the consumer.'],
        ['Consumer', 'Processes messages; classifies failures as transient or permanent.'],
        ['Retry / delivery limit', 'Caps how often one message can be redelivered.'],
        ['Dead letter queue', 'Holds failed messages with failure details.'],
        ['Operator / replay tool', 'Inspects, fixes and resubmits dead-lettered messages.']
      ],
      whenUse: [
        'Any asynchronous consumer: a DLQ should be the default.',
        'Integrations with external producers whose data you don\u2019t control.',
        'Ordered processing where one stuck message would block the rest.'
      ],
      whenNot: [
        'As a dumping ground nobody watches: an unmonitored DLQ is silent data loss with extra steps.',
        'For transient failures that should simply be retried with backoff.',
        'When ordering per key is critical: skipping a message may break later ones; consider parking the whole key.'
      ],
      dotnet: [
        'RabbitMQ.Client: queue arguments <code>x-dead-letter-exchange</code>, <code>x-delivery-limit</code> (quorum queues), <code>BasicNackAsync(tag, false, requeue: false)</code>.',
        'Azure Service Bus: <code>MaxDeliveryCount</code>, <code>args.DeadLetterMessageAsync(msg, reason, description)</code>, read from <code>EntityNameHelper.FormatDeadLetterPath</code>.',
        'MassTransit: <code>UseMessageRetry</code> then <code>_error</code> queues; NServiceBus: recoverability with an error queue and ServicePulse for replay.',
        'Amazon SQS: a redrive policy with <code>maxReceiveCount</code> and DLQ redrive to source.'
      ],
      pros: ['One bad message can\u2019t stop the flow.', 'Failed messages are kept, with reasons.', 'Clear operational workflow: alert, fix, replay.'],
      cons: ['Messages processed out of order after replay.', 'Needs monitoring and replay tooling.', 'Choosing delivery limits needs care.'],
      related: ['retry', 'inbox', 'outbox', 'circuit-breaker']
    },
    principle: {
      uml: {
        width: 760, height: 240,
        nodes: [
          { id: 'prod', x: 20, y: 40, w: 140, title: 'Producer' },
          { id: 'main', x: 220, y: 40, w: 160, title: 'Main queue' },
          { id: 'cons', x: 450, y: 20, w: 290, title: 'Consumer', methods: ['+ Handle(msg)', '- IsTransient(error): bool'] },
          { id: 'dlq', x: 450, y: 170, w: 290, title: 'Dead letter queue', fields: ['msg + reason + attempts'] },
          { id: 'ops', x: 120, y: 180, w: 200, kind: 'actor', title: 'Operator' }
        ],
        edges: [
          { id: 'a', from: 'prod', to: 'main', type: 'dep' },
          { id: 'b', from: 'main', to: 'cons', type: 'dep', label: 'deliver' },
          { id: 'c', from: 'cons', to: 'dlq', type: 'dep', label: 'permanent / limit' },
          { id: 'd', from: 'ops', to: 'dlq', type: 'dep', label: 'inspect' },
          { id: 'e', from: 'ops', to: 'main', type: 'dep', label: 'replay', dashed: true }
        ]
      },
      map: [['main', 'Main queue', 'invoices (quorum, x-delivery-limit 3)'], ['cons', 'Consumer', 'InvoiceConsumer'], ['dlq', 'Dead letter queue', 'invoices.dlq via invoices.dlx'], ['ops', 'Operator', 'alert + replay tool']]
    },
    labIntro: 'Send valid, flaky (transient deadlock) and <b>poison</b> (invalid VAT) messages to the Invoicing consumer. Compare a consumer that requeues every error with one that uses a <b>retry limit and a DLQ</b>, then fix the bug and replay the dead letters.',
    uml: {
      width: 900, height: 300,
      nodes: [
        { id: 'queue', x: 20, y: 30, w: 230, stereo: 'quorum queue', title: 'invoices', fields: ['x-delivery-limit: 3', 'x-dead-letter-exchange'] },
        { id: 'consumer', x: 330, y: 30, w: 250, title: 'InvoiceConsumer', methods: ['+ OnReceived(ea)'] },
        { id: 'handler', x: 660, y: 30, w: 220, title: 'CreateInvoice', methods: ['+ Handle(order)'] },
        { id: 'dlx', x: 330, y: 180, w: 250, stereo: 'exchange', title: 'invoices.dlx' },
        { id: 'dlq', x: 660, y: 180, w: 220, title: 'invoices.dlq', fields: ['x-first-death-reason'] }
      ],
      edges: [
        { id: 'e-deliver', from: 'queue', to: 'consumer', type: 'dep', label: 'deliver' },
        { id: 'e-handle', from: 'consumer', to: 'handler', type: 'dep' },
        { id: 'e-dlx', from: 'queue', to: 'dlx', type: 'dep', label: 'rejected / limit', via: [[135, 214]] },
        { id: 'e-dlq', from: 'dlx', to: 'dlq', type: 'dep', label: 'route' }
      ]
    },
    umlHighlight: st => ({ dim: st.mode === 'naive' ? ['dlx', 'dlq', 'e-dlx', 'e-dlq'] : [] }),
    initState: () => fresh('naive'),
    layoutStates: [Object.assign(fresh('naive'), { q: [{ id: 3, kind: 'poison', tries: 3 }, { id: 4, kind: 'good', tries: 0 }, { id: 5, kind: 'good', tries: 0 }, { id: 6, kind: 'flaky', tries: 0 }, { id: 7, kind: 'good', tries: 0 }, { id: 8, kind: 'good', tries: 0 }], done: 2, stuck: true, cur: 3 }),
      Object.assign(fresh('dlq'), { dlq: [{ id: 3 }, { id: 5 }, { id: 9 }, { id: 11 }, { id: 12 }, { id: 13 }], done: 6 })],
    code: st => st.mode === 'naive' ? `
await ch.QueueDeclareAsync("invoices", durable: true, exclusive: false, autoDelete: false); // @declare

consumer.ReceivedAsync += async (_, ea) => // @recv
{
    try // @recv
    {
        await createInvoice.Handle(Deserialize<OrderPlaced>(ea.Body), ct); // @handle
        await ch.BasicAckAsync(ea.DeliveryTag, multiple: false); // @ack
    }
    catch (Exception ex) // transient or permanent: no difference // @catchall
    {
        log.LogError(ex, "Invoice failed, requeueing"); // @catchall
        await ch.BasicNackAsync(ea.DeliveryTag, multiple: false, requeue: true); // forever // @catchall
    }
};` : `
await ch.ExchangeDeclareAsync("invoices.dlx", ExchangeType.Fanout, durable: true); // @dlx
await ch.QueueDeclareAsync("invoices.dlq", durable: true, exclusive: false, autoDelete: false); // @dlx
await ch.QueueBindAsync("invoices.dlq", "invoices.dlx", routingKey: ""); // @dlx
await ch.QueueDeclareAsync("invoices", durable: true, exclusive: false, autoDelete: false, arguments: new Dictionary<string, object?> // @declare
{
    ["x-queue-type"] = "quorum", // @declare
    ["x-delivery-limit"] = ${LIMIT}, // too many redeliveries -> dead-letter // @limit
    ["x-dead-letter-exchange"] = "invoices.dlx" // @dlx
});

consumer.ReceivedAsync += async (_, ea) => // @recv
{
    try // @recv
    {
        await createInvoice.Handle(Deserialize<OrderPlaced>(ea.Body), ct); // @handle
        await ch.BasicAckAsync(ea.DeliveryTag, multiple: false); // @ack
    }
    catch (Exception ex) when (ex is ValidationException or JsonException) // permanent // @permanent
    {
        log.LogWarning(ex, "Dead-lettering invalid message {Id}", ea.BasicProperties.MessageId); // @permanent
        await ch.BasicNackAsync(ea.DeliveryTag, multiple: false, requeue: false); // -> invoices.dlq now // @permanent
    }
    catch (Exception) // transient: retry, counted by x-delivery-limit // @transient
    {
        await ch.BasicNackAsync(ea.DeliveryTag, multiple: false, requeue: true); // @transient
    }
};`,
    runtime: st => {
      const dl = st.mode === 'dlq';
      const objs = [
        { id: 'prod', x: 10, y: 45, w: 150, label: ': Orders', sub: 'publishes' },
        { id: 'consumer', x: 560, y: 45, w: 220, label: ': InvoiceConsumer', sub: st.stuck ? `looping on #${st.cur}` : `${st.deliveries} deliveries`, cls: st.stuck ? 'err' : 'core' },
        { id: 'mDone', x: 560, y: 170, w: 220, label: 'Invoices created', sub: String(st.done), cls: st.done ? 'active' : 'ghost' },
        { id: 'dlqBox', x: 200, y: 255, w: 320, label: dl ? 'DLQ alert' : 'no dead letter queue', sub: dl ? `${st.dlq.length} message${st.dlq.length === 1 ? '' : 's'} (alert when > 0)` : 'failures stay in the main queue', cls: dl ? (st.dlq.length ? 'err' : '') : 'ghost' }
      ];
      for (let i = 0; i < 6; i++) {
        const m = st.q[i];
        const qx = 200 + (5 - i) * 54;
        objs.push(m ? { id: 'm' + m.id, x: qx, y: 52, w: 46, label: `#${m.id}`, cls: m.kind === 'poison' ? 'err' : m.kind === 'flaky' ? '' : 'active' } : { id: 'qe' + i, x: qx, y: 52, w: 46, label: '\u00B7', cls: 'ghost' });
      }
      st.dlq.slice(-6).forEach((m, i) => objs.push({ id: 'd' + m.id, x: 200 + i * 54, y: 175, w: 46, label: `#${m.id}`, cls: 'err' }));
      if (!st.dlq.length) for (let i = 0; i < 6; i++) objs.push({ id: 'de' + i, x: 200 + i * 54, y: 175, w: 46, label: '\u00B7', cls: 'ghost' });
      const slotId = i => st.q[i] ? 'm' + st.q[i].id : 'qe' + i;
      return {
        width: 790, height: 320, objects: objs,
        links: [{ id: 'l-p', from: 'prod', to: slotId(5), type: 'dep' }, { id: 'l-q', from: slotId(0), to: 'consumer', type: 'dep' }],
        frames: [{ x: 188, y: 22, w: 336, h: 80, label: 'invoices queue (head on the right)' }, { x: 188, y: 145, w: 336, h: 80, label: dl ? 'invoices.dlq' : 'dead letters' }]
      };
    },
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Consumer' },
        ...Object.entries(MODE).map(([k, v]) => h('button', { class: 'seg-btn', 'data-k': k, role: 'radio', onclick: () => api.run(s => Object.assign(s, fresh(k))) }, v.label)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Consumer'), seg),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('send', 'good') }, 'Valid order'),
          h('button', { class: 'btn', onclick: () => api.run('send', 'flaky') }, 'Flaky (deadlock)'),
          h('button', { class: 'btn', onclick: () => api.run('send', 'poison') }, 'Poison (bad VAT)'),
          h('button', { class: 'btn', onclick: () => api.run('replay') }, 'Fix & replay DLQ')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.mode; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      send: (st, kind) => {
        const x = clone(st), id = x.next++;
        x.q.push({ id, kind, tries: 0 });
        const s0 = clone(x);
        const steps = [{ text: `Orders publishes <code>OrderPlaced</code> <b>#${id}</b> (${KIND[kind]}). It joins the <code>invoices</code> queue${st.q.length ? ` behind ${st.q.length} other message${st.q.length === 1 ? '' : 's'}` : ''}.`, lines: ['declare'],
          uml: { nodes: ['queue'] }, rt: { objects: ['prod'], links: ['l-p'] }, after: z => Object.assign(z, clone(s0)) }];
        if (x.stuck) {
          steps.push({ text: `The consumer is still stuck redelivering poison message <b>#${x.cur}</b>. #${id} just waits in the queue. Nothing will be invoiced until someone intervenes by hand.`, lines: ['catchall'], rt: { objects: ['consumer'] }, log: { text: `#${id} waiting behind poison #${x.cur}`, kind: 'err' } });
          return steps;
        }
        return drain(x, steps);
      },
      replay: st => {
        if (st.mode !== 'dlq') return [{ text: 'There is no DLQ to replay from. The only fix is manual: stop the consumer, delete or edit the poison message in the broker UI, restart. Any message deleted by hand is gone for good.', lines: ['catchall'], rt: { objects: ['consumer'] }, log: { text: 'No DLQ: manual intervention needed', kind: 'warn' } }];
        if (!st.dlq.length) return [{ text: 'The DLQ is empty. Nothing to replay.', lines: ['dlx'], rt: { objects: ['dlqBox'] }, log: { text: 'DLQ empty', kind: 'info' } }];
        const x = clone(st), n = x.dlq.length;
        x.q = x.q.concat(x.dlq.map(m => ({ id: m.id, kind: 'good', tries: 0 }))); x.dlq = [];
        const s0 = clone(x);
        const steps = [{ text: `The on-call engineer sees the DLQ alert, reads the reason header (<code>ValidationException: VAT</code>), and the partner corrects the VAT numbers. The ${n} dead-lettered message${n === 1 ? ' is' : 's are'} replayed into <code>invoices</code>.`, lines: ['dlx'],
          uml: { nodes: ['dlq', 'queue'] }, rt: { objects: ['dlqBox'] }, after: z => Object.assign(z, clone(s0)), log: { text: `Replayed ${n} message(s) from DLQ`, kind: 'info' } }];
        return drain(x, steps);
      }
    },
    quiz: [
      { q: 'What is a poison message?', options: ['A message containing malware', 'A message that fails every time it is processed', 'A duplicate of an earlier message', 'A message that expired before it was read'], answer: 1, explain: 'Retrying it can never succeed.' },
      { q: 'What happens with \u201Crequeue on any error\u201D and a poison message?', options: ['It is dropped after the first error', 'It loops forever and can block messages behind it', 'It goes to the DLQ at once', 'It is retried with backoff and finally succeeds'], answer: 1, explain: 'Head-of-line blocking plus wasted CPU and log noise.' },
      { q: 'Which error should be dead-lettered immediately?', options: ['SQL deadlock', 'HTTP 503 from a downstream service', 'Deserialization / validation error', 'A timeout'], answer: 2, explain: 'Permanent errors won\u2019t change on retry.' },
      { q: 'What makes a DLQ useful rather than a data graveyard?', options: ['Keeping messages forever', 'Monitoring, alerts, failure reasons and replay', 'Deleting the messages automatically after a week', 'Encrypting the messages'], answer: 1, explain: 'Someone must notice, fix and replay.' },
      { q: 'In RabbitMQ, how does a consumer send a message to the dead-letter exchange?', options: ['BasicAck', 'BasicNack with requeue: false', 'Closing the channel', 'Publishing to the same queue'], answer: 1, explain: 'Rejected messages without requeue go to the queue\u2019s DLX.' }
    ]
  });
})();
