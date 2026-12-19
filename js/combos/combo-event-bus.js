(function () {
  const { S, G, rcls, legend, line, poly, note, small } = DPS.uk;

  const svg =
    legend(20, 24, [['violet', 'Mediator'], ['blue', 'Observer']]) +
    S(0, rcls('ibus', 305, 45, 310, 'IEventBus', [['violet', 'Mediator: Mediator']], null, ['+ Publish<T>(T event)', '+ Subscribe<T>(Action<T>) : IDisposable'])) +
    S(1, rcls('bus', 290, 190, 340, 'EventBus', [['violet', 'Mediator: Concrete mediator'], ['blue', 'Observer: Subject (one list per event type)']], ['- handlers : Dictionary<Type, List<Delegate>>'], ['+ Publish<T>(event)   // notify all', '+ Subscribe<T>(handler)']) +
      G('real', line(460, 190, 460, 131, { end: 'tri', dash: true }))) +
    S(2, rcls('orders', 10, 400, 200, 'OrderModule', [['violet', 'Colleague'], ['blue', 'Publisher']], null, ['+ Place(product, qty)']) +
      rcls('evt1', 60, 560, 230, 'OrderPlaced', [['blue', 'Event (the message)']], ['+ Product, Qty'], null) +
      G('pub', line(110, 484, 110, 560, { end: 'open', dash: true }) + small(118, 530, '\u00ABpublishes\u00BB', 'start')) +
      G('talk', poly([[110, 400], [110, 360], [460, 360]], { end: 'none' }) + line(460, 360, 460, 314, { end: 'open' }) + small(468, 340, 'only the bus', 'start'))) +
    S(3, rcls('inv', 225, 400, 220, 'InventoryModule', [['violet', 'Colleague'], ['blue', 'Observer and publisher']], null, ['- OnOrderPlaced(e)']) +
      rcls('evt2', 330, 560, 230, 'StockLow', [['blue', 'Event (the message)']], ['+ Product, Left'], null) +
      G('talk', line(335, 400, 335, 360, { end: 'none' })) +
      G('pub', line(380, 484, 420, 560, { end: 'open', dash: true }))) +
    S(4, rcls('email', 460, 400, 200, 'EmailModule', [['violet', 'Colleague'], ['blue', 'Observer']], null, ['+ Dispose()   // unsubscribe']) +
      rcls('analytics', 675, 400, 215, 'AnalyticsModule', [['violet', 'Colleague'], ['blue', 'Observer']], ['+ Count : int'], null) +
      G('talk', poly([[560, 400], [560, 360], [782, 360], [782, 400]], { end: 'none' }) + line(460, 360, 560, 360, { end: 'none' }))) +
    S(5, note('note', 590, 540, 300, 'Mediator: modules never reference\neach other, only the bus.\nObserver: the bus keeps a subscriber\nlist per event type and calls them all.\nRemove a module: nothing else changes.'));

  const code = `// Program.cs
IEventBus bus = new EventBus(); // @bus
var inventory = new InventoryModule(bus, new() { ["mug"] = 3 }); // @inv
var email = new EmailModule(bus); // @email
var analytics = new AnalyticsModule(bus); // @analytics
var orders = new OrderModule(bus); // @orders

orders.Place("mug", 1); // @run
orders.Place("mug", 1);   // stock drops to 1: InventoryModule publishes StockLow // @run
email.Dispose();          // unsubscribe: no more e-mails // @unsub
orders.Place("mug", 1); // @run
Console.WriteLine($"Analytics saw {analytics.Count} events"); // 5 // @analytics

// ---- Events: the only thing modules share ----
public sealed record OrderPlaced(string Product, int Qty); // @evt1
public sealed record StockLow(string Product, int Left); // @evt2

// ---- Mediator ----
public interface IEventBus // @ibus
{
    void Publish<T>(T evt); // @ibus
    IDisposable Subscribe<T>(Action<T> handler); // @ibus
}

// ---- Concrete mediator, built from Observer subscriber lists ----
public sealed class EventBus : IEventBus // @bus
{
    private readonly Dictionary<Type, List<Delegate>> _handlers = new(); // one observer list per event type // @bus

    public IDisposable Subscribe<T>(Action<T> handler) // @bus
    {
        if (!_handlers.TryGetValue(typeof(T), out var list)) _handlers[typeof(T)] = list = []; // @bus
        list.Add(handler); // attach // @bus
        return new Subscription(() => list.Remove(handler)); // detach later // @bus,unsub
    }

    public void Publish<T>(T evt) // @bus
    {
        if (!_handlers.TryGetValue(typeof(T), out var list)) return; // @bus
        foreach (var handler in list.ToArray()) ((Action<T>)handler)(evt); // notify; copy: handlers may unsubscribe // @bus
    }

    private sealed class Subscription(Action dispose) : IDisposable { public void Dispose() => dispose(); } // @unsub
}

// ---- Colleagues: they know the bus and the events, never each other ----
public sealed class OrderModule(IEventBus bus) // @orders
{
    public void Place(string product, int qty) // @orders
    {
        Console.WriteLine($"Orders: {qty} x {product}"); // @orders
        bus.Publish(new OrderPlaced(product, qty)); // @orders
    }
}

public sealed class InventoryModule // @inv
{
    private readonly IEventBus _bus; // @inv
    private readonly Dictionary<string, int> _stock; // @inv
    public InventoryModule(IEventBus bus, Dictionary<string, int> stock) // @inv
    {
        (_bus, _stock) = (bus, stock); // @inv
        bus.Subscribe<OrderPlaced>(OnOrderPlaced); // @inv
    }
    private void OnOrderPlaced(OrderPlaced e) // @inv
    {
        var left = _stock[e.Product] -= e.Qty; // @inv
        Console.WriteLine($"Inventory: {left} {e.Product} left"); // @inv
        if (left <= 1) _bus.Publish(new StockLow(e.Product, left)); // an observer that publishes in turn // @inv
    }
}

public sealed class EmailModule : IDisposable // @email
{
    private readonly IDisposable _subscription; // @email
    public EmailModule(IEventBus bus) => // @email
        _subscription = bus.Subscribe<OrderPlaced>(e => Console.WriteLine($"Email: thanks for your {e.Product}")); // @email
    public void Dispose() => _subscription.Dispose(); // @email,unsub
}

public sealed class AnalyticsModule // @analytics
{
    public int Count { get; private set; } // @analytics
    public AnalyticsModule(IEventBus bus) // @analytics
    {
        bus.Subscribe<OrderPlaced>(_ => Count++); // @analytics
        bus.Subscribe<StockLow>(e => { Count++; Console.WriteLine($"Analytics: low stock of {e.Product}"); }); // @analytics
    }
}`;

  const parts = {
    ibus: ['IEventBus', 'The <b>Mediator</b> interface: the only thing modules depend on. Publish an event, or subscribe to a type of event.'],
    bus: ['EventBus', 'The concrete mediator. Inside, it is plain <b>Observer</b>: a list of subscribers per event type, notified one by one in <code>Publish</code>. The mediator decides <em>who gets what</em>; Observer is <em>how</em> they get it.'],
    real: ['Realization', 'Modules see only the interface, so tests can use a fake bus that records what was published.'],
    orders: ['OrderModule', 'A colleague that only publishes. It has no idea that inventory, e-mail or analytics exist.'],
    inv: ['InventoryModule', 'An observer of OrderPlaced that publishes StockLow in turn. Events can cascade through the mediator without modules knowing each other.'],
    email: ['EmailModule', 'An observer that can leave: <code>Dispose</code> removes its handler from the bus.'],
    analytics: ['AnalyticsModule', 'Observes two event types. Adding it required no change to any other module.'],
    evt1: ['OrderPlaced', 'An event is a message: an immutable record of something that happened. Events, not method calls, are the contract between modules.'],
    evt2: ['StockLow', 'A second event, raised by an observer.'],
    pub: ['publishes', 'Who creates which event.'],
    talk: ['Only the bus', 'Every arrow from a module goes to the bus. No arrow goes from module to module: that is the Mediator\u2019s promise.'],
    note: ['Two patterns, two promises', 'Mediator removes many-to-many references between modules. Observer delivers one event to many subscribers.']
  };

  DPS.figures['combo-event-bus'] = [{ title: 'An in-process event bus', w: 900, h: 660, svg: svg.replace(/data-s="\d+"/g, ''), parts,
    caption: 'Modules talk through one object instead of to each other (Mediator). That object keeps a list of subscribers for each event type and notifies them (Observer).' }];

  DPS.registerPattern({
    id: 'combo-event-bus', kind: 'combo', name: 'Mediator + Observer: event bus', section: 'gof', category: 'Combination',
    tagline: 'Decoupled modules: one hub, many subscribers.',
    combo: [
      { id: 'mediator', c: 'violet', job: 'Puts one hub between all modules so none of them references another.' },
      { id: 'observer', c: 'blue', job: 'Is how the hub delivers: subscriber lists per event type, notified on publish.' }
    ],
    learn: {
      intro: {
        text: `<p>A modular monolith: orders, inventory, e-mail, analytics. Placing an order must update stock, send an e-mail and record a metric. If <code>OrderModule</code> calls the other three directly, it depends on all of them, and every new reaction means editing it. Plain <strong>Observer</strong> helps (inventory subscribes to an event on OrderModule), but then every subscriber must know every publisher, and with ten modules that is a web of references.</p>
<p><strong>Mediator</strong> cuts the web: everyone talks to one hub. The GoF book notes that a mediator is often implemented <em>with</em> Observer: colleagues are subjects and observers of the mediator. An <strong>event bus</strong> is that idea in its purest form, and the in-process version on this page is the same shape as MediatR notifications or a message broker inside one app.</p>`,
        idea: 'Mediator decides that everyone talks to one hub; Observer is how the hub fans each message out.',
        why: [
          '<b>Observer alone</b>: subscribers must hold a reference to each publisher (<code>orders.Placed += ...</code>). Ten modules can mean dozens of cross-references.',
          '<b>Mediator alone</b>: a hand-written mediator with a method per interaction (<code>OnOrderPlaced</code> calling inventory, email, analytics) becomes a god class that knows every module.',
          'Together, the hub is generic (it only knows event types), and modules only know the hub and the events.'
        ]
      },
      roles: [
        ['IEventBus', [['mediator', 'Mediator']], 'The single dependency of every module.'],
        ['EventBus', [['mediator', 'Concrete mediator'], ['observer', 'Subject']], 'Keeps handler lists by event type; notifies on publish.'],
        ['OrderModule', [['mediator', 'Colleague']], 'Publishes OrderPlaced.'],
        ['InventoryModule', [['mediator', 'Colleague'], ['observer', 'Observer']], 'Reacts to OrderPlaced; publishes StockLow.'],
        ['EmailModule, AnalyticsModule', [['mediator', 'Colleague'], ['observer', 'Observer']], 'React to events; e-mail can unsubscribe.'],
        ['OrderPlaced, StockLow', [['observer', 'Event']], 'Immutable messages: the contract between modules.']
      ],
      interplay: `<p>The two patterns divide the work cleanly. <strong>Mediator</strong> is a decision about the <em>topology</em>: a star instead of a mesh. <strong>Observer</strong> is the <em>mechanism</em> inside the star: attach, detach, notify. Because the hub is generic (keyed by <code>Type</code>), it never needs to change when modules are added. That is what separates an event bus from the "god mediator" anti-pattern.</p>
<p>The price is <strong>indirection</strong>. Reading OrderModule, you cannot see who reacts to OrderPlaced; you must search for <code>Subscribe&lt;OrderPlaced&gt;</code>. Errors are also indirect: if the e-mail handler throws, should the order fail? This tiny bus lets the exception escape; real buses catch, log and retry per handler.</p>
<p>Notice the cascade: InventoryModule reacts to one event by publishing another. Cascades are powerful and dangerous: a handler that publishes the event it handles loops forever.</p>`,
      flowTitle: 'Placing the second mug',
      flow: [
        '<code>orders.Place("mug", 1)</code> publishes <code>OrderPlaced</code> on the bus.',
        'The bus finds the handler list for <code>OrderPlaced</code> and calls each one: inventory, e-mail, analytics, in subscription order.',
        'Inventory drops to 1 and publishes <code>StockLow</code> <em>while</em> the first event is still being delivered.',
        'The bus calls the <code>StockLow</code> handlers: analytics prints a warning. Then delivery of OrderPlaced continues.',
        'After <code>email.Dispose()</code>, the third order produces no e-mail: the handler was removed from the list.'
      ],
      whenUse: [
        'Several modules must react to things that happen in other modules, and the list of reactions grows.',
        'You want modules to be removable or testable in isolation.',
        'You are preparing to split a monolith: in-process events today can become broker messages tomorrow.'
      ],
      whenNot: [
        'One sender, one receiver, fixed: a direct method call is clearer and easier to debug.',
        'The caller needs a result or must fail when a reaction fails: that is a request/response call, not an event.',
        'Across processes: use a real broker with the outbox and inbox patterns, not an in-memory bus.'
      ],
      mistakes: [
        '<b>Events used as commands.</b> <code>SendEmail</code> published on a bus is a command in disguise: exactly one module must handle it. Name events in the past tense and let zero or more react.',
        '<b>Never unsubscribing.</b> The bus holds a reference to every handler: short-lived objects that subscribe and never dispose leak memory.',
        '<b>Modifying the list while notifying.</b> A handler that unsubscribes during Publish would break a <code>foreach</code> over the live list; iterate a copy.',
        '<b>Hidden ordering assumptions.</b> If analytics must run after inventory, that dependency is invisible. Don\u2019t rely on subscription order.'
      ],
      dotnet: [
        '<b>MediatR</b>: <code>INotification</code> and <code>Publish</code> are this compound; <code>IRequest</code>/<code>Send</code> is the one-handler variant.',
        '<b>C# events</b> are Observer without the Mediator: subscribers must know the publisher.',
        '<b>System.Threading.Channels</b> and <b>Reactive Extensions</b> (<code>IObservable&lt;T&gt;</code>, <code>Subject&lt;T&gt;</code>) are asynchronous versions of the same hub.',
        '<b>MassTransit</b> and <b>NServiceBus</b> take the idea across processes, with a broker as the mediator.'
      ],
      senior: `<p>A senior developer uses an event bus where the business speaks in events ("order placed", "payment failed") and keeps direct calls where it speaks in requests ("get the price"). They insist on past-tense, immutable event types, they log every publish with a correlation id so the indirection can be debugged, and they decide explicitly what happens when one subscriber fails, because "the e-mail server was down, so the order was lost" is not acceptable.</p>`,
      related: ['mediator', 'observer', 'saga-choreography', 'outbox']
    },
    build: {
      intro: '<p>Replace a web of module-to-module calls with a hub, then look inside the hub.</p>',
      w: 900, h: 660, svg, code,
      steps: [
        { t: '<p><b>The hub\u2019s contract.</b> Publish an event, subscribe to a type of event. Modules will depend on nothing else.</p>', tags: ['ibus'], k: ['ibus'] },
        { t: '<p><b>Inside the hub: Observer.</b> A dictionary from event type to a list of handlers. Subscribe attaches and returns a token to detach; Publish notifies every handler in the list.</p>', tags: ['bus'], k: ['bus', 'real'] },
        { t: '<p><b>A publisher.</b> OrderModule publishes <code>OrderPlaced</code>. It knows the bus and the event, nothing else.</p>', tags: ['orders', 'evt1'], k: ['orders', 'evt1', 'pub', 'talk'] },
        { t: '<p><b>An observer that publishes.</b> Inventory reacts to OrderPlaced and raises StockLow when stock is low: a cascade through the mediator.</p>', tags: ['inv', 'evt2'], k: ['inv', 'evt2'] },
        { t: '<p><b>More observers.</b> E-mail and analytics plug in without touching any other module. E-mail can unsubscribe with <code>Dispose</code>.</p>', tags: ['email', 'analytics', 'unsub'], k: ['email', 'analytics'] },
        { t: '<p><b>Run it.</b> Three orders, one low-stock warning, one module leaving halfway through.</p>', tags: ['run'], k: ['note'] }
      ]
    },
    quiz: [
      { q: 'Which pattern decides that modules talk only to the bus?', options: ['Observer', 'Mediator', 'Facade', 'Proxy'], answer: 1, explain: 'Mediator replaces many-to-many references with a hub.' },
      { q: 'Which pattern is inside EventBus.Publish?', options: ['Observer: notify every subscriber', 'Mediator: route to one colleague', 'Strategy: pick one handler', 'Command: queue the event'], answer: 0, explain: 'A list of subscribers per event type, notified one by one.' },
      { q: 'Why does Publish iterate over list.ToArray()?', options: ['Arrays are faster to iterate than lists', 'A handler may unsubscribe during notification', 'Arrays are thread-safe for writes', 'Delegates cannot be stored in a List'], answer: 1, explain: 'Iterating a copy avoids "collection was modified" exceptions.' },
      { q: 'A module publishes "SendInvoiceEmail" and expects exactly one handler. What is wrong?', options: ['Events must not carry data', 'It is a command disguised as an event', 'An event bus cannot have one handler', 'The name should be in the past tense'], answer: 1, explain: 'Events are facts that zero or more modules may react to.' },
      { q: 'Which patterns are in this code?', code: 'services.AddMediatR(cfg => cfg.RegisterServicesFromAssemblyContaining<Program>());\n// ...\nawait mediator.Publish(new OrderPlaced(id));\n// several INotificationHandler<OrderPlaced> classes react', options: ['Mediator + Observer', 'Decorator + Proxy', 'Builder + Composite', 'Singleton only'], answer: 0, explain: 'MediatR notifications are an event bus: one hub, many handlers.' },
      { q: 'What is the main cost of an event bus?', options: ['Every event is stored in memory forever', 'You can\'t see who reacts by reading the publisher', 'It needs a database to store and deliver every event', 'Handlers cannot be unit tested'], answer: 1, explain: 'Decoupling hides the flow; logging and conventions compensate.' }
    ]
  });
})();
