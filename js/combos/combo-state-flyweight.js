(function () {
  const { S, G, rcls, legend, line, poly, note, small, obj, T } = DPS.uk;

  const svg =
    legend(20, 24, [['blue', 'State'], ['green', 'Flyweight']]) +
    S(0, rcls('order', 20, 60, 270, 'Order', [['blue', 'State: Context'], ['green', 'Flyweight: Client (extrinsic state)']], ['+ Id : int', '+ PaidAt : DateTime?', '- state : OrderState'], ['+ Pay()', '+ Ship()'])) +
    S(1, rcls('state', 420, 60, 330, 'OrderState', [['blue', 'State: State'], ['green', 'Flyweight: Flyweight']], ['_+ New, Paid, Shipped : OrderState', '~+ Name : string   (intrinsic)'], ['+ Pay(Order order)', '+ Ship(Order order)'], { abstract: true }) +
      G('assoc', line(290, 130, 420, 130, { end: 'open' }) + small(355, 122, 'state (shared)') + small(298, 146, '*', 'start') + small(412, 146, '1', 'end'))) +
    S(2, rcls('new', 300, 290, 180, 'NewState', [['blue', 'Concrete state'], ['green', 'Concrete flyweight']], null, ['+ Pay(order)']) +
      rcls('paid', 500, 290, 180, 'PaidState', [['blue', 'Concrete state'], ['green', 'Concrete flyweight']], null, ['+ Ship(order)']) +
      rcls('shipped', 700, 290, 190, 'ShippedState', [['blue', 'Concrete state'], ['green', 'Concrete flyweight']], null, ['(no transitions)']) +
      G('gen', poly([[390, 290], [390, 260], [795, 260], [795, 290]], { end: 'none' }) + line(590, 290, 590, 260, { end: 'none' }) + line(585, 260, 585, 200, { end: 'tri' }))) +
    S(3, G('pool', `<rect class="fhit" x="424" y="94" width="322" height="20"/>`)) +
    S(4, G('runtime', T(20, 425, 'At runtime: 10,000 orders, 3 state objects', { cls: 'fbold fsm', a: 'start' }) +
      obj(null, 20, 440, 170, 'o1 : Order', ['Id = 1']) + obj(null, 20, 510, 170, 'o2 : Order', ['Id = 2']) + obj(null, 20, 580, 170, 'o3 : Order', ['Id = 3']) +
      `<rect class="fs c-neutral fdash" x="20" y="650" width="170" height="40" rx="3"/>` + T(105, 675, '9,997 more : Order', { cls: 'fsm' }) +
      obj(null, 330, 440, 200, ': ShippedState', []) + obj(null, 330, 545, 200, ': PaidState', []) + obj(null, 330, 655, 200, ': NewState', []) +
      line(190, 466, 330, 454, { end: 'none' }) + line(190, 536, 330, 559, { end: 'none' }) + line(190, 606, 330, 559, { end: 'none' }) + line(190, 670, 330, 669, { end: 'none' }))) +
    S(5, note('note', 580, 440, 310, 'A state object holds no data about\nany one order. Everything order-specific\n(Id, PaidAt) is passed in as a parameter:\nFlyweight\u2019s extrinsic state.\nSo one shared instance per state\nis enough, however many orders exist.'));

  const code = `// Program.cs
var orders = Enumerable.Range(1, 10_000).Select(i => new Order(i)).ToList(); // @order
foreach (var o in orders.Take(3)) o.Pay(); // @run
orders[0].Ship(); // @run

Console.WriteLine($"{orders[0].Status}, {orders[1].Status}, {orders[9].Status}"); // Shipped, Paid, New // @run
try { orders[9].Ship(); } // @run
catch (InvalidOperationException ex) { Console.WriteLine(ex.Message); } // Order 10: cannot ship when New // @run

var stateObjects = orders.Select(o => o.CurrentState).Distinct().Count(); // reference equality // @runtime
Console.WriteLine($"{orders.Count} orders share {stateObjects} state objects"); // 10000 ... 3 // @runtime

// ---- State: Context.  Flyweight: client that owns the extrinsic state ----
public sealed class Order(int id) // @order
{
    public int Id { get; } = id; // extrinsic: different for each order // @order
    public DateTime? PaidAt { get; internal set; } // extrinsic // @order
    internal OrderState CurrentState { get; set; } = OrderState.New; // a shared flyweight // @order,assoc
    public string Status => CurrentState.Name; // @order
    public void Pay() => CurrentState.Pay(this);   // delegate to the state, passing the context // @order,assoc
    public void Ship() => CurrentState.Ship(this); // @order,assoc
}

// ---- State: State.  Flyweight: Flyweight ----
public abstract class OrderState // @state
{
    // The flyweight pool: one instance per state, created once. // @pool
    public static readonly OrderState New = new NewState(), Paid = new PaidState(), Shipped = new ShippedState(); // @pool

    public abstract string Name { get; } // intrinsic: the same for every order in this state // @state
    public virtual void Pay(Order order) => throw Invalid(order, "pay"); // @state
    public virtual void Ship(Order order) => throw Invalid(order, "ship"); // @state
    private Exception Invalid(Order order, string action) => // @state
        new InvalidOperationException($"Order {order.Id}: cannot {action} when {Name}"); // @state
}

public sealed class NewState : OrderState // @new
{
    public override string Name => "New"; // @new
    public override void Pay(Order order) // @new
    {
        order.PaidAt = DateTime.UtcNow; // writes to the context, never to itself // @new
        order.CurrentState = Paid;      // transition: point at another shared object // @new
    }
}

public sealed class PaidState : OrderState // @paid
{
    public override string Name => "Paid"; // @paid
    public override void Ship(Order order) => order.CurrentState = Shipped; // @paid
}

public sealed class ShippedState : OrderState // @shipped
{
    public override string Name => "Shipped"; // final: every action throws // @shipped
}`;

  const parts = {
    order: ['Order', 'The <b>Context</b> of State: it forwards <code>Pay</code> and <code>Ship</code> to its current state object. For <b>Flyweight</b> it is the client that owns the <em>extrinsic</em> state (Id, PaidAt) and passes itself in.'],
    state: ['OrderState', 'The <b>State</b> interface and, at the same time, the <b>Flyweight</b>. It has only intrinsic data (<code>Name</code>), identical for every order in that state, so its instances can be shared.'],
    assoc: ['state (shared)', 'Many orders point at one state object: <code>*</code> to <code>1</code>. Changing state means pointing at another shared object, never modifying one.'],
    new: ['NewState', 'A concrete state: Pay is allowed and moves the order to Paid. Note that it writes PaidAt <em>into the order</em>, never into itself.'],
    paid: ['PaidState', 'Only Ship is allowed.'],
    shipped: ['ShippedState', 'The final state: every action throws.'],
    gen: ['State hierarchy', 'Each state overrides only the actions it allows; the base throws for the rest.'],
    pool: ['The flyweight pool', 'The static fields <code>New</code>, <code>Paid</code> and <code>Shipped</code> are a minimal flyweight factory: created once, shared by everyone.'],
    runtime: ['At runtime', 'An object diagram: 10,000 orders, but only three state objects. Without Flyweight, a naive State implementation (<code>new PaidState()</code> at each transition) would create one object per order per transition.'],
    note: ['Why sharing is safe', 'A shared object must not hold data that differs per user of it. Move that data to the context and pass it in: then sharing is free.']
  };

  DPS.figures['combo-state-flyweight'] = [{ title: 'Shared state objects for thousands of orders', w: 900, h: 710, svg: svg.replace(/data-s="\d+"/g, ''), parts,
    caption: 'The State pattern makes each state an object. When those objects hold no per-order data they are Flyweights, and a handful of them can serve any number of contexts.' }];

  DPS.registerPattern({
    id: 'combo-state-flyweight', kind: 'combo', name: 'State + Flyweight', section: 'gof', category: 'Combination',
    tagline: 'Thousands of objects, a handful of shared states.',
    combo: [
      { id: 'state', c: 'blue', job: 'Each order status is an object that decides which actions are allowed and what comes next.' },
      { id: 'flyweight', c: 'green', job: 'State objects keep no per-order data, so one instance per state is shared by every order.' }
    ],
    learn: {
      intro: {
        text: `<p>The <strong>State</strong> pattern replaces a <code>switch (status)</code> in every method with one object per state. A natural first implementation creates a new state object at each transition: <code>order.State = new PaidState()</code>. With ten orders nobody notices. With ten thousand orders in memory (a back-office grid, a simulation, a game with many units) you have ten thousand state objects that are all identical.</p>
<p>The GoF State chapter has the answer in its implementation notes: <em>"State objects can be shared"</em> when they have no instance variables, and then they are <strong>Flyweights</strong>. The trick is the Flyweight split: <em>intrinsic</em> state (the same for all users: the state\u2019s name, its rules) stays in the shared object; <em>extrinsic</em> state (different per order: id, payment time) stays in the context and is passed in as a parameter.</p>`,
        idea: 'If a state object holds no data about any one context, it can be shared by all of them. Pass the context in; never store it.',
        why: [
          '<b>State alone</b> gives clean transitions but, implemented naively, allocates an object per context per transition.',
          '<b>Flyweight alone</b> is about sharing; it doesn\u2019t tell you how to organize behavior per status.',
          'Together, behavior is organized by state, and memory cost is constant: three objects for three states, whatever the number of orders.'
        ]
      },
      roles: [
        ['Order', [['state', 'Context'], ['flyweight', 'Client']], 'Owns the per-order data and points at a shared state.'],
        ['OrderState', [['state', 'State'], ['flyweight', 'Flyweight']], 'Defines actions; keeps only intrinsic data (Name).'],
        ['NewState, PaidState, ShippedState', [['state', 'Concrete state'], ['flyweight', 'Concrete flyweight']], 'One shared instance each.'],
        ['OrderState.New / Paid / Shipped', [['flyweight', 'Flyweight factory (pool)']], 'Static, created once.']
      ],
      interplay: `<p>The two patterns meet in <strong>one method signature</strong>: <code>Pay(Order order)</code>. Because the state receives the order as a parameter, it doesn\u2019t need a field pointing at "its" order, and without that field it can serve every order. That parameter is the Flyweight\u2019s extrinsic state.</p>
<p>A transition is a <em>pointer change</em>: <code>order.CurrentState = Paid</code>. Nothing is allocated, nothing is copied. Comparing states becomes reference equality, and the static fields double as named constants, like an enum with behavior.</p>
<p>This is safe only while the state classes stay <strong>immutable</strong>. The day someone adds <code>public DateTime EnteredAt</code> to PaidState, all paid orders share one timestamp. If a state really needs per-context data, either move that data into the context or give up sharing for that one state.</p>`,
      flowTitle: 'Paying and shipping the first order',
      flow: [
        'All 10,000 orders start pointing at <code>OrderState.New</code>: one object.',
        '<code>orders[0].Pay()</code> calls <code>New.Pay(order0)</code>, which sets <code>order0.PaidAt</code> and points order0 at <code>OrderState.Paid</code>.',
        '<code>orders[0].Ship()</code> calls <code>Paid.Ship(order0)</code>: order0 now points at <code>Shipped</code>.',
        '<code>orders[9].Ship()</code> calls <code>New.Ship</code>, which is not overridden: the base throws "cannot ship when New".',
        'Counting distinct state objects across all orders gives 3.'
      ],
      whenUse: [
        'Many objects follow the same state machine (orders, tickets, connections, game units, document workflows).',
        'State classes contain behavior and rules, not per-object data.',
        'You want states to be comparable and usable as named constants.'
      ],
      whenNot: [
        'Few contexts: sharing saves nothing measurable; clarity matters more.',
        'States need per-context data (timers, retry counts): keep that data in the context, or use separate instances.',
        'The state machine is tiny: an enum plus a <code>switch</code> expression may be clearer than five classes.'
      ],
      mistakes: [
        '<b>A field in a shared state.</b> Any instance field in a state class is shared by every context in that state: a silent, cross-order data bug.',
        '<b>A back-reference to the context.</b> <code>PaidState(Order order)</code> makes sharing impossible. Pass the context as a method parameter instead.',
        '<b>Allocating at each transition.</b> <code>new PaidState()</code> works but defeats the point; use the shared instances.',
        '<b>Static initialization order.</b> Shared instances in static fields are created on first use of the class; avoid states that depend on other static state at construction.'
      ],
      dotnet: [
        '<b>Stateless</b> (NuGet) and similar libraries model state machines with shared configuration and per-instance current state: the same split.',
        '<b>StringComparer.Ordinal</b>, <b>EqualityComparer&lt;T&gt;.Default</b>: shared, stateless strategy objects. The same idea of a stateless behavior object shared by everyone.',
        '<b>string.Intern</b> and the string literal pool are the classic .NET Flyweight.',
        'Smart enums (a class with static readonly instances and behavior) are this compound in everyday C# code.'
      ],
      senior: `<p>A senior developer reaches for this compound almost automatically, not because of memory, but because stateless state objects are easier to reason about: no hidden data, no lifecycle, no allocation. The memory saving is a bonus. The habit behind it, "pass context in, don\u2019t store it", applies far beyond State: it is what makes services safe to register as singletons in DI.</p>`,
      related: ['state', 'flyweight', 'singleton', 'uml-state']
    },
    build: {
      intro: '<p>Build an order state machine, then notice that the state objects can be shared.</p>',
      w: 900, h: 710, svg, code,
      steps: [
        { t: '<p><b>The context.</b> <code>Order</code> owns its id and payment time and forwards actions to its current state.</p>', tags: ['order'], k: ['order'] },
        { t: '<p><b>State.</b> <code>OrderState</code> defines the actions; each method receives the order as a parameter. That parameter is what will make sharing possible.</p>', tags: ['state', 'assoc'], k: ['state', 'assoc'] },
        { t: '<p><b>Concrete states.</b> Each overrides only the actions it allows. Transitions write to the order, never to the state.</p>', tags: ['new', 'paid', 'shipped'], k: ['new', 'paid', 'shipped', 'gen'] },
        { t: '<p><b>Flyweight.</b> Since states hold no per-order data, keep one instance of each in static fields: a tiny flyweight pool.</p>', tags: ['pool'], k: ['pool'] },
        { t: '<p><b>Run it.</b> 10,000 orders, three state objects. Transitions are pointer changes.</p>', tags: ['run', 'runtime'], k: ['runtime'] },
        { t: '<p><b>The rule that keeps it safe.</b> Intrinsic data in the state, extrinsic data in the context, passed in.</p>', tags: [], k: ['note'] }
      ]
    },
    quiz: [
      { q: 'What makes it safe to share one PaidState among all paid orders?', options: ['It is sealed, so no subclass can add per-order fields', 'It holds no per-order data; the order is passed in', 'It is a struct, so it is copied', 'Its methods are static'], answer: 1, explain: 'No extrinsic state inside the flyweight means sharing is safe.' },
      { q: 'A developer adds "public int RetryCount" to PaidState. What happens?', options: ['Nothing', 'All paid orders share one counter', 'It doesn\u2019t compile', 'Each order gets its own counter'], answer: 1, explain: 'Instance data in a shared object is shared by every context.' },
      { q: 'In Flyweight terms, Order.PaidAt is\u2026', options: ['Intrinsic state', 'Extrinsic state', 'A flyweight factory', 'A memento'], answer: 1, explain: 'It differs per order, so it stays in the context.' },
      { q: 'How is a transition implemented here?', options: ['Creating a new PaidState object and storing it in the order', 'Changing which shared object the order points to', 'Copying the state into the order', 'Changing a field on the state object'], answer: 1, explain: 'order.CurrentState = Paid: a reference change.' },
      { q: 'Which patterns are in this code?', code: 'public abstract class Shape\n{\n    public static readonly Shape Circle = new CircleShape();\n    public abstract double Area(double size);\n}\nsealed class CircleShape : Shape\n{\n    public override double Area(double size) => Math.PI * size * size;\n}', options: ['Flyweight (shared stateless instances)', 'Prototype (cloned shape objects)', 'Decorator (wrapping each shape)', 'Builder (shapes built step by step)'], answer: 0, explain: 'One shared CircleShape; the varying size is passed as a parameter.' }
    ]
  });
})();
