DPS.patterns['saga-orchestration'].without = {
  title: 'Without the pattern',
  intro: `<p>Without a saga, the usual first attempt is a <strong>synchronous chain</strong>: the Orders API calls Inventory, Payments and Shipping over HTTP, one after the other, and tries to undo earlier calls in a <code>catch</code> block. It reads like a local transaction, but it isn\u2019t one. The \u201Cundo\u201D lives only in memory, every service must be up at the same moment, and a crash in the middle leaves the system in a state nobody recorded.</p>`,
  naive: {
    label: 'A synchronous chain with try/catch compensation',
    code: `
public async Task<IResult> PlaceOrder(PlaceOrder cmd) // @method
{
    var reservation = await inventory.Reserve(cmd.Lines); // HTTP // @reserve
    try // @try
    {
        var payment = await payments.Charge(cmd.Total); // HTTP // @charge
        try { await shipping.Schedule(cmd.OrderId); } // HTTP // @ship
        catch { await payments.Refund(payment.Id); throw; } // undo in memory // @undo
    }
    catch { await inventory.Release(reservation.Id); throw; } // what if this call fails too? // @undo
    // a crash anywhere above: no record of what was done // @crash
    return Results.Ok(); // @method
}`,
    uml: { width: 560, height: 180, nodes: [
      { id: 'api', x: 20, y: 70, w: 160, title: 'Orders API', fields: ['try/catch undo'] },
      { id: 'inv', x: 330, y: 10, w: 200, title: 'Inventory' },
      { id: 'pay', x: 330, y: 70, w: 200, title: 'Payments' },
      { id: 'ship', x: 330, y: 130, w: 200, title: 'Shipping' }
    ], edges: [
      { id: 'a', from: 'api', to: 'inv', type: 'dep', label: 'HTTP' },
      { id: 'b', from: 'api', to: 'pay', type: 'dep', label: 'HTTP' },
      { id: 'c', from: 'api', to: 'ship', type: 'dep', label: 'HTTP' }
    ] }
  },
  pattern: {
    label: 'A persistent orchestrator',
    code: `
During(Scheduling, // @state
    When(Scheduled).Send(c => new ApproveOrder(c.Saga.CorrelationId)).Finalize(), // @happy
    When(NoCourier) // @comp
        .Send(c => new RefundPayment(c.Saga.PaymentId!.Value)) // @comp
        .Send(c => new ReleaseStock(c.Saga.ReservationId!.Value)) // @comp
        .Send(c => new RejectOrder(c.Saga.CorrelationId, "no courier")).Finalize()); // @comp`,
    uml: { width: 560, height: 180, nodes: [
      { id: 'saga', x: 20, y: 60, w: 180, title: 'OrderSaga', fields: ['state in DB'] },
      { id: 'inv', x: 330, y: 10, w: 200, title: 'Inventory' },
      { id: 'pay', x: 330, y: 70, w: 200, title: 'Payments' },
      { id: 'ship', x: 330, y: 130, w: 200, title: 'Shipping' }
    ], edges: [
      { id: 'a', from: 'saga', to: 'inv', type: 'dep', label: 'msg' },
      { id: 'b', from: 'saga', to: 'pay', type: 'dep', label: 'msg' },
      { id: 'c', from: 'saga', to: 'ship', type: 'dep', label: 'msg' }
    ] }
  },
  scenarios: [
    {
      label: 'The Orders pod crashes after charging',
      text: 'A deployment kills the Orders pod right after the payment succeeded and before shipping was called.',
      naive: { lines: ['charge', 'crash'], nodes: ['api', 'inv', 'pay'], verdict: 'err', result: 'Stock stays reserved and the card stays charged. The compensation code was in memory and died with the pod. Nobody knows this order is half done.', metrics: { 'orphaned charges': 1, 'state recorded': 'no' } },
      pattern: { lines: ['state'], nodes: ['saga'], verdict: 'ok', result: 'The saga state (Charging, payment id) is in the database. After the restart the saga continues when the next reply arrives.', metrics: { 'orphaned charges': 0, 'state recorded': 'yes' } }
    },
    {
      label: 'Shipping is down for 5 minutes',
      text: 'The Shipping service is being redeployed during a sale.',
      naive: { lines: ['ship', 'undo'], nodes: ['api', 'ship'], verdict: 'err', result: 'Every order in those 5 minutes fails, is refunded and released, and the customer sees an error. Availability is the product of all services\u2019 availability.', metrics: { 'failed orders': 'all in 5 min' } },
      pattern: { lines: ['happy'], nodes: ['saga', 'ship'], verdict: 'ok', result: '<code>ScheduleShipment</code> waits in the queue. When Shipping is back, it processes the backlog and the sagas complete. Customers just see \u201Cpending\u201D a bit longer.', metrics: { 'failed orders': 0 } }
    },
    {
      label: 'When simple is fine',
      text: 'A small internal tool updates two tables owned by the same service.',
      naive: { lines: ['method'], nodes: ['api'], verdict: 'ok', result: 'If everything is in one database, use one local transaction. No saga needed.', metrics: { 'moving parts': 1 } },
      pattern: { lines: ['state'], nodes: ['saga'], verdict: 'warn', result: 'A saga for a single-database change adds messages, state and eventual consistency for nothing.', metrics: { 'moving parts': 'broker + saga store' } }
    }
  ],
  smells: [
    ['Chains of HTTP calls with try/catch undo', 'Looks transactional, isn\u2019t: compensation is lost on crash.'],
    ['TransactionScope across services', 'Distributed transactions: blocking and fragile.'],
    ['Orders stuck in \u201Cprocessing\u201D forever', 'No record of which steps completed.'],
    ['Availability = product of all services', 'Synchronous coupling makes any outage a total outage.']
  ],
  solid: [
    ['srp', 'restored', 'The workflow lives in the saga; services only do their local step and its undo.'],
    ['ocp', 'supports', 'Adding a step means adding a state and a transition to the saga, not editing every service.'],
    ['dip', 'supports', 'The orchestrator depends on message contracts, not on services\u2019 HTTP endpoints being up.']
  ],
  takeaway: '<p>Across services there is no rollback, only compensation. Make the workflow explicit and persistent, so every step and every undo is recorded and survives crashes.</p>'
};
