DPS.patterns['saga-choreography'].without = {
  title: 'Without the pattern',
  intro: `<p>Many teams arrive at event-driven services before they arrive at sagas. Services publish events for the happy path (<code>OrderPlaced</code>, <code>StockReserved</code>, <code>PaymentCharged</code>) and react to them. What is missing is the other half: <strong>failure events</strong> and the <strong>compensating handlers</strong> that listen to them. When a step fails, the failing service logs an error and stops, and the services that already did their part never find out.</p>`,
  naive: {
    label: 'Happy-path events only',
    code: `
// Payments service
public async Task Handle(StockReserved e) // @charge
{
    var result = await gateway.Charge(e.OrderId, e.Total); // @charge
    if (result.Declined) // @declined
    {
        log.LogError("Payment declined for {OrderId}", e.OrderId); // and then? // @declined
        return; // nobody else is told // @declined
    }
    await bus.Publish(new PaymentCharged(e.OrderId)); // @publish
}`,
    uml: { width: 560, height: 180, nodes: [
      { id: 'inv', x: 20, y: 20, w: 200, title: 'Inventory', fields: ['stock reserved'] },
      { id: 'pay', x: 330, y: 20, w: 200, title: 'Payments', fields: ['declined: log only'] },
      { id: 'ord', x: 20, y: 120, w: 200, title: 'Orders', fields: ['pending forever'] }
    ], edges: [
      { id: 'a', from: 'inv', to: 'pay', type: 'dep', label: 'StockReserved' }
    ] }
  },
  pattern: {
    label: 'Failure events and compensating handlers',
    code: `
if (result.Declined) { await bus.Publish(new PaymentDeclined(e.OrderId, result.Reason)); return; } // @fail
// Inventory: public Task Handle(PaymentDeclined e) => Release(e.OrderId); // @comp
// Orders:    public Task Handle(PaymentDeclined e) => Reject(e.OrderId, e.Reason); // @comp`,
    uml: { width: 560, height: 180, nodes: [
      { id: 'pay', x: 20, y: 20, w: 200, title: 'Payments' },
      { id: 'bus', x: 330, y: 20, w: 200, title: 'PaymentDeclined' },
      { id: 'inv', x: 330, y: 115, w: 200, title: 'Inventory: release' },
      { id: 'ord', x: 20, y: 115, w: 200, title: 'Orders: reject' }
    ], edges: [
      { id: 'p1', from: 'pay', to: 'bus', type: 'dep', label: 'publish' },
      { id: 'p2', from: 'bus', to: 'inv', type: 'dep' },
      { id: 'p3', from: 'bus', to: 'ord', type: 'dep' }
    ] }
  },
  scenarios: [
    {
      label: 'A card is declined',
      text: 'The customer\u2019s card is declined after Inventory has reserved the last two units.',
      naive: { lines: ['declined'], nodes: ['inv', 'pay', 'ord'], verdict: 'err', result: 'The stock stays reserved and the order stays \u201Cpending\u201D forever. Other customers see the item as out of stock.', metrics: { 'stuck reservations': 2, 'order status': 'pending forever' } },
      pattern: { lines: ['fail', 'comp'], nodes: ['bus', 'inv', 'ord'], verdict: 'ok', result: '<code>PaymentDeclined</code> reaches Inventory and Orders. The stock is released and the order rejected, each by its own service.', metrics: { 'stuck reservations': 0, 'order status': 'rejected' } }
    },
    {
      label: 'A loyalty service joins',
      text: 'Marketing adds a Loyalty service that should award points only for completed orders and remove them if an order is cancelled.',
      naive: { lines: ['publish'], nodes: ['pay'], verdict: 'warn', result: 'Loyalty can listen to success events, but there is no event for failures or cancellations, so it can\u2019t take points back.', metrics: { 'changes needed': 'new events in other services' } },
      pattern: { lines: ['comp'], nodes: ['bus'], verdict: 'ok', result: 'Loyalty subscribes to <code>ShipmentScheduled</code> and the failure events. No existing service changes.', metrics: { 'changes needed': 0 } }
    },
    {
      label: 'The flow grows to 8 steps',
      text: 'Fraud check, tax calculation, gift wrapping and invoicing are added to the order flow.',
      naive: { lines: ['publish'], nodes: ['inv', 'pay'], verdict: 'err', result: 'Without explicit failure handling the number of ways to get stuck multiplies with every step.', metrics: { 'visible flow': 'none' } },
      pattern: { lines: ['fail', 'comp'], nodes: ['bus'], verdict: 'warn', result: 'Choreography still works, but the process is now spread over eight services\u2019 subscriptions. This is where an orchestrated saga is usually the better choice.', metrics: { 'visible flow': 'only via tracing' } }
    }
  ],
  smells: [
    ['log.LogError and return in a handler', 'A failure that no other service hears about.'],
    ['Orders stuck in \u201Cpending\u201D', 'A missing failure event or compensating handler.'],
    ['Nightly clean-up jobs for reservations', 'Patching over missing compensations.'],
    ['Nobody can draw the whole flow', 'Time to document events, or switch to orchestration.']
  ],
  solid: [
    ['ocp', 'supports', 'New participants join by subscribing to events, without modifying publishers.'],
    ['dip', 'supports', 'Services depend on event contracts, not on each other.'],
    ['srp', 'tension', 'The business process itself has no single owner; its logic is spread across services.']
  ],
  takeaway: '<p>Event-driven is not the same as a saga. A choreographed saga needs failure events and a compensating handler for every completed step. Keep it for short flows; when the flow grows, give it an orchestrator.</p>'
};
