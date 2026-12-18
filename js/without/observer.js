DPS.patterns.observer.without = {
  title: 'Without the pattern',
  intro: `<p>The natural first version: the ticker knows everyone who cares about prices and calls them directly. It is easy to follow, which is a real advantage. Look at what happens as the list of consumers changes.</p>`,
  naive: {
    label: 'Direct calls to every consumer',
    code: `
public sealed class StockTicker( // @ticker
    PriceDisplay display, // @deps
    AlertService alerts, // @deps
    AuditLog audit) // @deps
{
    private decimal _price;

    public void SetPrice(decimal price) // @set
    {
        _price = price; // @set
        display.Show("MSFT", price); // @call-display
        alerts.Check("MSFT", price); // @call-alert
        audit.Write("MSFT", price); // @call-audit
    }
}

// Composition root and every test
var ticker = new StockTicker(new PriceDisplay(), new AlertService(150m), new AuditLog()); // @wiring`
  },
  pattern: {
    label: 'With Observer',
    code: `
public sealed class StockTicker(string symbol) // @ticker
{
    private readonly List<IStockObserver> _observers = []; // @list
    public void Subscribe(IStockObserver o) => _observers.Add(o); // @sub
    public void Unsubscribe(IStockObserver o) => _observers.Remove(o); // @sub

    public void SetPrice(decimal price) // @set
    {
        foreach (var o in _observers.ToList()) // @notify
            o.Update(symbol, price); // @notify
    }
}

// Composition root
var ticker = new StockTicker("MSFT"); // @wiring
ticker.Subscribe(display); // @wiring
ticker.Subscribe(alerts); // @wiring
ticker.Subscribe(audit); // @wiring`
  },
  scenarios: [
    {
      label: 'Add a mobile push notifier',
      text: 'Users want a push notification on their phone when the price moves.',
      naive: { lines: ['deps', 'set', 'wiring'], verdict: 'err', result: 'The ticker gets a fourth constructor parameter and a fourth call. Every place that constructs a <code>StockTicker</code>, including every test, must be updated.', metrics: { 'ticker edited': 'yes', 'constructor params': 4 } },
      pattern: { lines: ['wiring'], verdict: 'ok', result: 'A new class and one <code>Subscribe</code> line in the composition root. <code>StockTicker</code> is not touched.', added: `public sealed class PushNotifier(IPushService push) : IStockObserver
{
    public void Update(string symbol, decimal price) =>
        push.Send($"{symbol} is now {price:F2}");
}
ticker.Subscribe(new PushNotifier(push));`, metrics: { 'ticker edited': 'no', 'new classes': 1 } }
    },
    {
      label: 'Turn alerts off outside trading hours',
      text: 'Operations wants alerts only between 09:00 and 17:30, switchable at runtime.',
      naive: { lines: ['call-alert', 'ticker'], verdict: 'warn', result: 'The ticker grows a flag or a time check around <code>alerts.Check</code>. A class about prices now contains scheduling policy.', metrics: { 'new responsibilities in ticker': 1 } },
      pattern: { lines: ['sub'], verdict: 'ok', result: 'A scheduler calls <code>ticker.Unsubscribe(alerts)</code> at 17:30 and <code>Subscribe</code> at 09:00. The ticker doesn\u2019t know.', metrics: { 'new responsibilities in ticker': 0 } }
    },
    {
      label: 'Reuse the ticker in an app without an audit log',
      text: 'A lightweight dashboard needs only the display.',
      naive: { lines: ['deps'], verdict: 'err', result: 'The constructor <em>requires</em> an <code>AuditLog</code> and an <code>AlertService</code>. You end up passing <code>null</code> and adding null checks, or writing dummy classes.', metrics: { 'forced dependencies': 2 } },
      pattern: { lines: ['sub'], verdict: 'ok', result: 'Subscribe only the display. Unused consumers simply don\u2019t exist.', metrics: { 'forced dependencies': 0 } }
    },
    {
      label: 'AlertService throws an exception',
      text: 'A bug in the alerting code throws during a price update. Be honest: does the pattern fix this?',
      naive: { lines: ['call-alert', 'call-audit'], verdict: 'err', result: 'The exception stops <code>SetPrice</code>: the audit entry is never written.', metrics: { 'later consumers skipped': 1 } },
      pattern: { lines: ['notify'], verdict: 'warn', result: '<b>Same problem!</b> A plain <code>foreach</code> also stops at the first exception. Observer removes coupling, not failure propagation. Production code catches and logs per observer, or publishes through a message broker.', metrics: { 'later consumers skipped': 1 } }
    }
  ],
  smells: [
    ['Divergent change', 'The ticker changes whenever a new consumer appears, although its own job (holding the price) did not change.'],
    ['Constructor over-injection', 'A growing list of constructor parameters for things the class only "informs".'],
    ['Concrete coupling', 'The ticker names <code>PriceDisplay</code>, <code>AlertService</code> and <code>AuditLog</code> explicitly; it can\u2019t be reused without them.']
  ],
  solid: [
    ['ocp', 'restored', 'New consumers are added by subscribing, not by editing the ticker.'],
    ['dip', 'restored', 'The ticker depends on the <code>IStockObserver</code> abstraction instead of three concrete classes.'],
    ['srp', 'restored', 'The ticker is responsible for the price and for notifying, not for knowing what each consumer does with it.'],
    ['isp', 'supports', '<code>IStockObserver</code> is a one-method role interface: exactly what the subject needs, nothing more.'],
    ['lsp', 'tension', 'Every observer must honor the contract of <code>Update</code>: return quickly, don\u2019t throw, don\u2019t call back into the ticker in a way that breaks it.']
  ],
  takeaway: '<p>Direct calls are clearer when there is one fixed consumer. Observer pays off when consumers <strong>come and go</strong>, or when the source must not know them. It doesn\u2019t make failures disappear; it only moves who handles them.</p>'
};
