/* Practice steps: Saga with choreography. The format is described in js/practice.js. */
DPS.practice['saga-choreography'] = [
  {
    kind: 'draw',
    task: 'Nobody is in charge here. Service A <b>publishes</b> that it has finished, and the event bus <b>delivers</b> this to service B. Later, service C <b>publishes</b> that it failed, and the bus <b>delivers</b> this to service A, so that A can undo its part.',
    palette: [['pub', 'publishes to', 'dep'], ['del', 'delivers to', 'dep']],
    missing: ['e1', 'e2', 'e5', 'e6'],
    picks: { e1: ['pub', 'A service has something to tell.'], e2: ['del', 'The bus passes the news on.'], e5: ['pub', 'A service has something to tell.'], e6: ['del', 'The bus passes the news on.'] },
    why: { e6: 'No service calls another one. Each of them only listens and tells.' }
  },
  {
    kind: 'gaps',
    task: 'The stock service in such a system. It reacts to two events, a good one and a bad one, and each time it tells the others what it did. Complete it.',
    code: `
public record OrderPlaced(int OrderId);
public record StockReserved(int OrderId);
public record PaymentDeclined(int OrderId);
public record StockReleased(int OrderId);
public interface IBus { void Publish(object happened); }

public class StockService(IBus bus)
{
    public void On(OrderPlaced e) => bus.Publish(new [[StockReserved]](e.OrderId));

    public void On([[PaymentDeclined]] e) => bus.[[Publish]](new StockReleased(e.OrderId));
}`,
    hints: ['an order came in: what did the stock service do?', 'after which bad news must the product go back?', 'how does it tell the others?'],
    after: 'Read the two lines again: the whole behavior of this service is \u201Cwhen this happens, I do that\u201D.'
  },
  {
    kind: 'write',
    task: 'Write the <code>ShippingService</code>. When it hears <code>PaymentCharged</code>, it publishes <code>OrderShipped</code> for the same order.',
    given: `
public record PaymentCharged(int OrderId);
public record OrderShipped(int OrderId);
public interface IBus { void Publish(object happened); }`,
    start: `// the class ShippingService

`,
    checks: [
      ['<code>ShippingService</code> receives the bus', /\bShippingService\(IBus \w+\)/, 'write <code>public class ShippingService(IBus bus)</code>.'],
      ['it listens to <code>PaymentCharged</code>', /void \w+\(PaymentCharged \w+\)/, 'write <code>public void On(PaymentCharged e)</code>.'],
      ['it publishes <code>OrderShipped</code>', /\w+\.Publish\([\s\S]*OrderShipped|new OrderShipped\([\s\S]*\.Publish\(/, 'call <code>bus.Publish(new OrderShipped(...))</code>.'],
      ['for the same order', /OrderShipped\w*\(\w+\.OrderId\)|new\(\w+\.OrderId\)/, 'pass the number on: <code>e.OrderId</code>.']],
    solution: `
public class ShippingService(IBus bus)
{
    public void On(PaymentCharged e) => bus.Publish(new OrderShipped(e.OrderId));
}`
  }
];
