DPS.patterns['dead-letter'].without = {
  title: 'Without the pattern',
  intro: `<p>Without a dead letter queue, a consumer has only two bad options for a message it can\u2019t process: put it back and try again forever, or acknowledge it and lose it. Both look reasonable in code review. The first turns one bad message into an outage; the second turns it into silent data loss.</p>`,
  naive: {
    label: 'Requeue forever, or swallow',
    code: `
catch (Exception ex) // @catchall
{
    log.LogError(ex, "Invoice failed"); // @catchall
    await ch.BasicNackAsync(ea.DeliveryTag, false, requeue: true); // option A: forever // @requeue
}

catch (Exception ex) // @swallow
{
    log.LogError(ex, "Invoice failed, skipping"); // @swallow
    await ch.BasicAckAsync(ea.DeliveryTag, false); // option B: message gone // @swallow
}`,
    uml: { width: 560, height: 170, nodes: [
      { id: 'q', x: 20, y: 40, w: 170, title: 'invoices' },
      { id: 'c', x: 330, y: 40, w: 200, title: 'InvoiceConsumer' },
      { id: 'void', x: 330, y: 120, w: 200, opt: true, title: '(lost)' }
    ], edges: [
      { id: 'a', from: 'q', to: 'c', type: 'dep', label: 'again and again' },
      { id: 'b', from: 'c', to: 'void', type: 'dep', label: 'ack' }
    ] }
  },
  pattern: {
    label: 'Limit, classify, dead-letter',
    code: `
["x-delivery-limit"] = 3, ["x-dead-letter-exchange"] = "invoices.dlx" // @limit
catch (ValidationException) { await ch.BasicNackAsync(tag, false, requeue: false); } // -> DLQ // @permanent
catch (Exception) { await ch.BasicNackAsync(tag, false, requeue: true); } // counted // @transient`,
    uml: { width: 560, height: 180, nodes: [
      { id: 'q', x: 20, y: 30, w: 170, title: 'invoices' },
      { id: 'c', x: 330, y: 30, w: 200, title: 'InvoiceConsumer' },
      { id: 'dlq', x: 330, y: 120, w: 200, title: 'invoices.dlq' },
      { id: 'ops', x: 20, y: 120, w: 170, kind: 'actor', title: 'Operator' }
    ], edges: [
      { id: 'p1', from: 'q', to: 'c', type: 'dep' },
      { id: 'p2', from: 'c', to: 'dlq', type: 'dep' },
      { id: 'p3', from: 'ops', to: 'dlq', type: 'dep', label: 'replay' }
    ] }
  },
  scenarios: [
    {
      label: 'A partner sends a malformed order',
      text: 'One <code>OrderPlaced</code> has a VAT number the validator rejects.',
      naive: { lines: ['requeue'], nodes: ['q', 'c'], verdict: 'err', result: 'The message is redelivered thousands of times a minute. The logs fill up, CPU is wasted, and orders behind it are not invoiced.', metrics: { 'invoices blocked': 'all', 'attempts': '\u221E' } },
      pattern: { lines: ['permanent'], nodes: ['c', 'dlq'], verdict: 'ok', result: 'A validation error is permanent: the message goes to the DLQ on the first attempt, and the queue keeps flowing.', metrics: { 'invoices blocked': 0, 'attempts': 1 } }
    },
    {
      label: '\u201CJust skip it then\u201D',
      text: 'To stop the loop, someone changes the catch block to acknowledge failed messages.',
      naive: { lines: ['swallow'], nodes: ['c', 'void'], show: ['void'], verdict: 'err', result: 'The queue flows again, but every failed order is silently gone. Months later finance finds orders that were never invoiced.', metrics: { 'lost invoices': 'unknown' } },
      pattern: { lines: ['permanent'], nodes: ['dlq', 'ops'], verdict: 'ok', result: 'Failed messages are kept with their reason. An alert fires, the data is fixed, and the messages are replayed.', metrics: { 'lost invoices': 0 } }
    },
    {
      label: 'A dependency blips',
      text: 'The invoice database has a deadlock for a second.',
      naive: { lines: ['requeue'], nodes: ['q', 'c'], verdict: 'ok', result: 'Requeueing works here: the second attempt succeeds. That is why the naive code seemed fine.', metrics: { 'attempts': 2 } },
      pattern: { lines: ['transient'], nodes: ['c'], verdict: 'ok', result: 'Same outcome: transient errors are retried, within the delivery limit.', metrics: { 'attempts': 2 } }
    }
  ],
  smells: [
    ['catch (Exception) \u2192 requeue: true', 'Treats permanent errors like transient ones.'],
    ['catch (Exception) \u2192 ack', 'Silent data loss.'],
    ['Queues without a delivery limit', 'Nothing stops a poison loop.'],
    ['Restarting consumers to \u201Cunstick\u201D the queue', 'A manual workaround for a missing DLQ.']
  ],
  solid: [
    ['srp', 'supports', 'Handlers process messages; the broker\u2019s DLQ and the ops tooling handle failures.'],
    ['ocp', 'supports', 'Delivery limits and dead-letter routing are configured on the queue, not coded in each handler.']
  ],
  takeaway: '<p>Retry what is transient, dead-letter what is permanent, cap everything else with a delivery limit, and make sure someone is alerted and can replay. Neither infinite retries nor silent acks are acceptable.</p>'
};
