/* LABS, project 3: Northwind e-shop (advanced). Six sprints from a static monolith to three services that survive lost, duplicated and late messages and a failing payment provider. */
(function () {
  const { cls, line, poly, note, small, T, G } = DPS.uk;
  const base = { section: 'labs', category: 'Advanced' };
  const S = (n, slug, extra) => Object.assign({ proj: 'shop', n, prefix: 'Northwind', folder: `labs/03-shop/sprint-${n}-${slug}` }, extra);

  /* ================= Project page ================= */
  const overview =
    G('ordering', cls('ord', 20, 20, 300, 'Ordering service', ['Domain: Order aggregate', 'Application: use cases, CheckoutSaga', 'Read side: views, sales', 'DB: orders, checkouts, inbox, outbox'], null, { stereo: 'service', c: 'c-green' })) +
    G('broker', cls('bus', 380, 60, 160, 'Message broker', ['at least once', 'may be down'], null, { stereo: 'transport', c: 'c-violet' }) +
      line(320, 90, 380, 90, { start: 'open', end: 'open' })) +
    G('inventory', cls('inv', 600, 20, 290, 'Inventory service', ['stock, reservations', 'inbox, outbox'], null, { stereo: 'service', c: 'c-amber' }) +
      line(540, 75, 600, 60, { start: 'open', end: 'open' })) +
    G('payments', cls('pay', 600, 170, 290, 'Payments service', ['retry + circuit breaker', 'pending refunds, inbox, outbox'], null, { stereo: 'service', c: 'c-amber' }) +
      line(540, 110, 600, 200, { start: 'open', end: 'open' }) +
      cls('gw', 600, 310, 290, 'Payment provider', ['slow, flaky, sometimes down'], null, { stereo: 'third party' }) + line(745, 268, 745, 310, { end: 'open' })) +
    G('api', cls('api', 20, 230, 300, 'ShopService (composition root)', ['wires everything', 'old public API kept working'], null, { stereo: 'facade' }) + line(170, 230, 170, 158, { end: 'open', dash: true })) +
    G('rules', note('rules', 20, 340, 520, 'Rules of the road:\n\u2022 services share contracts and transport, never code or databases\n\u2022 every message may arrive twice, late, or not until the broker is back\n\u2022 no transaction spans two services: undo with compensations'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'lab-shop', kind: 'labproject', name: 'Northwind: the project',
    tagline: 'Take a static monolith to three services that keep their promises when the network and the payment provider do not.',
    project: {
      story: `<p>Northwind Lite is a small online shop for computer accessories: three products, a few hundred orders a day, and plans to grow. Its whole back end is one class, <code>ShopService</code>, with static dictionaries for a database, <code>DateTime.Now</code> for a clock and a list of strings for an email server. The web controllers, the admin tool and a nightly job all call it.</p>
<p>Over six sprints the company wants to grow it into a shop that can be scaled and deployed in parts: first a clean architecture, then a real domain model, then separate read models, and finally separate services for stock and payments that talk only through messages. You are the senior developer on the team. The spec tests check behavior at the boundary; everything inside is yours to design, defend and test.</p>`,
      cast: [
        ['Marta (CTO)', 'Sets the direction: \u201Cservices we can deploy separately, without losing a single order\u201D.'],
        ['Jonas (operations)', 'Runs the shop at night. Tells you exactly what broke at 3 a.m. and why it was your fault.'],
        ['Sofia (finance)', 'Cares about one thing: the money in the bank matches the orders in the system.'],
        ['You', 'Senior developer. You finished the Quill lab or have similar experience, and you know the architectural and microservices pages of this app.']
      ],
      start: `<p>One class, about 80 lines. Static state means tests must call <code>Reset()</code> and cannot run in parallel. <code>PlaceOrder</code> takes stock line by line and throws on the first line that is out of stock, so the earlier lines keep their stock: a real bug, recorded on purpose by a characterization test called <code>Known_bug_a_rejected_order_still_takes_stock_for_earlier_lines</code>.</p>
<p>Eight characterization tests record today\u2019s behavior. Unlike the other projects, you will <b>change some of them on purpose</b> as the system becomes asynchronous: an order that used to be \u201CPlaced\u201D at once becomes \u201CPending\u201D until other services answer. Every such change is a decision you must be able to explain to Marta.</p>`,
      figure: { title: 'Where the project ends: three services and a broker', w: 910, h: 440, svg: overview, parts: {
        ordering: ['Ordering', 'The original shop, now in four projects (Domain, Application, Infrastructure, Api). It owns orders and runs the checkout saga.'],
        broker: ['Broker', 'An in-memory broker that behaves like a real one on a bad day: it can be down, and it can deliver a message twice.'],
        inventory: ['Inventory', 'Owns the stock. Reserves all lines of an order or none, and releases them on request.'],
        payments: ['Payments', 'Charges and refunds through a third-party provider, protected by retries and a circuit breaker.'],
        api: ['Composition root', 'The only place that knows every project. The old ShopService API still works on top.'],
        rules: ['The rules', 'What every sprint after the third one is about.'] } },
      howto: `<p>Same rhythm as before (Brief, Diagnose, Design, Refactor, Tests, Reflect), and the least support of the three projects:</p>
<ul>
<li>One hint per sprint, and some sprints have none.</li>
<li>Several projects per solution, and <b>architecture tests</b> that fail when a project references one it should not.</li>
<li>From sprint 4 on, the system is asynchronous. A test calls <code>ProcessMessages()</code> to let time pass. Your code must give the right answer whatever the order, number and timing of deliveries.</li>
<li>Write a short design note before each sprint (half a page): the states, the messages, and what happens when each message is lost, duplicated or late.</li>
</ul>`,
      shock: `<ul>
<li><b>Sprint 1</b>: moving code into four projects is mechanical; making the compiler <em>forbid</em> the wrong dependencies is not.</li>
<li><b>Sprint 2</b>: the bug fix is easy. Two admins cancelling the same order at the same time is not.</li>
<li><b>Sprint 3</b>: the read model is wrong for a whole day, and nobody notices because every test reads through it.</li>
<li><b>Sprint 4</b>: the shop no longer knows at once whether an order succeeded. Half of the old tests turn red, correctly, and you have to decide which behavior is now right.</li>
<li><b>Sprint 5</b>: there is no rollback across services. And money can arrive after you have already told the customer their order failed.</li>
<li><b>Sprint 6</b>: retries charge a card twice unless something you cannot see, idempotency, is in place. And the order of two decorators changes the behavior.</li>
</ul>`
    }
  }));

  /* ================= Sprint 1: Clean Architecture ================= */
  const s1 =
    G('api', cls('api', 20, 20, 250, 'Northwind.Api', ['ShopService (facade)', 'composition root'], null, { stereo: 'project' })) +
    G('infra', cls('infra', 20, 190, 250, 'Northwind.Infrastructure', ['InMemoryProductRepository', 'InMemoryOrderRepository', 'InMemoryNotifier, SystemClock', 'SeedData'], null, { stereo: 'project', c: 'c-amber' }) +
      line(145, 104, 145, 190, { end: 'open', dash: true, label: 'uses', lx: 152, ly: 150, la: 'start' })) +
    G('app', cls('app', 340, 20, 280, 'Northwind.Application', ['PlaceOrderHandler', 'CancelOrderHandler', 'OrderQueries', 'ports: IProductRepository,', '  IOrderRepository, INotifier, IClock'], null, { stereo: 'project', c: 'c-green' }) +
      line(270, 60, 340, 60, { end: 'open', dash: true }) + line(270, 230, 340, 150, { end: 'tri', dash: true, label: 'implements ports', lx: 300, ly: 205, la: 'start' })) +
    G('domain', cls('domain', 680, 20, 210, 'Northwind.Domain', ['Product, Order', 'OrderLine', 'PricingPolicy'], null, { stereo: 'project', c: 'c-green' }) +
      line(620, 60, 680, 60, { end: 'open', dash: true })) +
    G('rule', note('rule', 340, 230, 550, 'The dependency rule: every arrow points inwards (towards Domain).\nDomain references nothing. Application references only Domain.\nInfrastructure implements the ports the Application defines.\nOnly the Api, the composition root, knows every project.')) +
    G('tests', note('tests', 340, 340, 550, 'Architecture tests read the compiled references:\nAssembly.Load("Northwind.Domain").GetReferencedAssemblies()\nso a wrong ProjectReference turns a test red, not a code review.'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'shop-1', kind: 'sprint', name: 'Sprint 1: Draw the boundaries',
    tagline: 'Split the static monolith into Domain, Application, Infrastructure and Api, and let tests enforce the dependency rule.',
    sprint: S(1, 'boundaries', {
      difficulty: 7, hours: '5\u20136 hours', practices: ['clean', 'hexagonal', 'dip', 'srp'],
      brief: {
        id: 'NW-101', from: 'Marta, CTO',
        subject: 'Before we split anything: boundaries',
        body: `<p>We will eventually run parts of the shop as separate services. Before that, the code must have real boundaries. Today everything is in one class with static fields, and our tests have to call <code>Reset()</code> and run one at a time.</p>
<p>Please restructure into four projects: <b>Domain</b> (business rules, no dependencies), <b>Application</b> (use cases and the interfaces they need), <b>Infrastructure</b> (in-memory implementations of those interfaces) and <b>Api</b> (the existing <code>ShopService</code>, now just wiring things together). I want tests that fail if someone adds a wrong project reference.</p>
<p>Jonas adds: \u201CThe nightly job sends emails at odd times and the tests can\u2019t check them. Make the clock and the email sender replaceable.\u201D</p>`,
        acceptance: [
          'Domain references no other Northwind project; Application references only Domain; Infrastructure does not reference Api.',
          'The repository, notifier and clock interfaces live in Application; their implementations live in Infrastructure.',
          'No public static mutable state is left anywhere; two ShopService instances do not share data.',
          'Use cases can be tested with a fake clock and a recording notifier.',
          'The pricing rule (10% off totals over 100) is a pure domain rule.',
          'The old public API (PlaceOrder, CancelOrder, OrderSummary, History, StockOf) behaves exactly as before. The known stock bug stays for now.'
        ],
        constraints: ['Do not fix the stock bug in this sprint. Restructuring and changing behavior in one step makes both harder to review.', 'No dependency-injection container: wire things by hand in the Api.']
      },
      diagnose: {
        file: 'Northwind/ShopService.cs',
        intro: '<p>One class, every concern. Before you move a line, label each line of <code>PlaceOrder</code> with its layer: business rule, use-case orchestration, persistence, or infrastructure (clock, email).</p>',
        smells: [
          { t: 'Static mutable state', find: ['public static Dictionary<string, Product> Products', 'public static Dictionary<int, Order> Orders', 'private static int _nextId'], html: '<p>Every <code>ShopService</code> shares the same data. Tests leak into each other, so they need <code>Reset()</code> and a <code>[Collection]</code> that stops parallel runs. In production, it is a hidden singleton nobody can replace.</p>' },
          { t: 'A clock and an email server you cannot replace', find: ['DateTime.Now', 'SentEmails.Add('], html: '<p>The order date and the email are side effects hard-wired into the business logic. A test cannot fix the time or check an email without reading a global list. These are the first two ports.</p>' },
          { t: 'A business rule buried in a use case', find: ['if (total > 100) total = Math.Round(total * 0.9m, 2, MidpointRounding.AwayFromZero);'], html: '<p>The discount is the most important rule in the class and it lives in the middle of a method that also talks to the database and the email server. It belongs to the domain, testable with no infrastructure at all.</p>' },
          { t: 'The known bug', find: ['p.Stock -= qty;   // what if the NEXT line is out of stock?'], html: '<p>Stock is taken line by line; an exception on line two leaves line one taken. Note it, keep it, and resist fixing it now: the characterization test pins it, and sprint 2 is about exactly this.</p>' }
        ],
        questions: [
          ['Why should the interfaces (ports) live in Application and not in Infrastructure?', '<p>Because the use cases <em>own</em> what they need. If <code>IOrderRepository</code> lived in Infrastructure, Application would depend on Infrastructure, and every change of storage would ripple inwards. With the interface in Application, the dependency is inverted: Infrastructure depends on Application. That is DIP at the architecture level.</p>'],
          ['Is four projects for 80 lines of code over-engineering?', '<p>For 80 lines, yes. The point is that this shop is about to become three services, and project references are the only boundary the compiler enforces. Folders and namespaces are suggestions; a missing <code>ProjectReference</code> is a build error.</p>'],
          ['Where does the order id come from now?', '<p>From the order repository (<code>NextId()</code>), like a database sequence. It is persistence, not a business rule, and it must not be a static counter.</p>']
        ]
      },
      design: {
        intro: '<p>Four projects with dependencies pointing inwards. Use-case handlers in Application depend on ports; Infrastructure provides adapters; Api builds the object graph per <code>ShopService</code> instance, so no state is shared.</p>',
        figures: [{ title: 'Clean Architecture with enforced references', w: 910, h: 430, svg: s1, parts: {
          api: ['Api', 'ShopService keeps its public methods but only creates the parts and delegates to handlers.'],
          infra: ['Infrastructure', 'Adapters: in-memory repositories, a notifier that records emails, the system clock.'],
          app: ['Application', 'One handler per use case, plus the ports they need.'],
          domain: ['Domain', 'Entities and the pricing policy. No references, no I/O.'],
          rule: ['The dependency rule', 'Source-code dependencies point only inwards.'],
          tests: ['Architecture tests', 'Reading assembly references in a test makes the rule executable.'] } }],
        decisions: [
          ['Handlers or one big application service?', '<p>One class per use case (<code>PlaceOrderHandler</code>, <code>CancelOrderHandler</code>) keeps each small, with only the ports it needs. A single <code>OrderService</code> would collect every dependency of every method. Later sprints add behavior per use case, so this split pays off quickly.</p>'],
          ['Should Domain entities stay anemic for now?', '<p>Yes, in this sprint. Moving code and redesigning the model together is how restructurings fail. Sprint 2 gives the order its behavior. Write that down in the PR so reviewers know it is deliberate.</p>'],
          ['What about the compiler-generated static fields?', '<p>Lambdas create hidden static caches (classes named <code>&lt;&gt;c</code>). The architecture test skips types whose name starts with <code>&lt;</code>. When a rule is checked by reflection, expect such exceptions and document them in the test.</p>']
        ],
        hints: ['<p>Start with the projects and references, empty. Make the architecture tests pass first, then move code in. The compiler will tell you every place that crossed a boundary.</p>']
      },
      refactor: {
        intro: '<p>A structural refactoring: lots of moves, very little new logic. Keep the characterization tests green after every step.</p>',
        steps: [
          'Create the four projects and set the references (Application \u2192 Domain, Infrastructure \u2192 Application, Api \u2192 Infrastructure).',
          'Move <code>Product</code>, <code>Order</code> and <code>OrderLine</code> to Domain; extract <code>PricingPolicy.TotalFor</code>.',
          'Define the four ports in Application, write the handlers against them.',
          'Write the in-memory adapters in Infrastructure, seeding the same three products.',
          'Make <code>ShopService</code> build its own repositories and handlers in the constructor; accept an optional clock and notifier.',
          'Delete <code>Reset()</code> and the static fields. Remove <code>[Collection]</code> from the tests: they may now run in parallel.'
        ],
        mistakes: [
          'Putting <code>IOrderRepository</code> next to its implementation in Infrastructure: Application then references Infrastructure and the architecture test fails.',
          'Making the in-memory repository a static field \u201Cfor convenience\u201D: the no-static-state test fails, and two shops share orders again.',
          'Using <code>DateTime.Now</code> in a handler because \u201Cit is just one line\u201D.',
          'Fixing the stock bug \u201Cwhile you are there\u201D: the characterization test that pins it goes red and the review mixes two changes.'
        ],
        first: ['Northwind.Application/Ports.cs', 'Northwind.Application/UseCases.cs', 'Northwind.Api/ShopService.cs'],
        after: '<p>Look at <code>PlaceOrderHandler</code>: it changes <code>Product.Stock</code> and creates an <code>Order</code> with public setters. Nothing stops a caller from making an order with a negative quantity or a wrong total. That is sprint 2.</p>'
      },
      tests: {
        intro: '<p>Two kinds of tests: <b>architecture tests</b> read assembly references with reflection, and <b>use-case tests</b> run handlers with fakes from <code>TestDoubles.cs</code> (<code>FakeClock</code>, <code>RecordingNotifier</code>). The characterization tests lose <code>Reset()</code> and run in parallel.</p>',
        run: '<p>On the starter, the spec does not even compile: the projects it references do not exist yet. That is the normal first red for a structural sprint.</p>',
        challenge: '<p>Write <code>Api_is_the_only_project_that_references_infrastructure</code>: list every Northwind assembly, and assert that only Northwind.Api references Northwind.Infrastructure.</p>'
      },
      reflect: {
        questions: [
          ['Which of your changes would a reviewer find hardest to check?', '<p>Usually the move of the order-id counter and the seed data, because moved code looks new in a diff. Moving in separate commits (move, then change) makes reviews readable.</p>'],
          ['What did the architecture tests catch that the compiler did not?', '<p>The compiler only stops references that do not exist. It happily lets you add a wrong one. The tests turn \u201Cwe agreed not to\u201D into \u201Cthe build fails if you do\u201D.</p>'],
          ['What is still wrong with the model?', '<p>Orders can be built in any state from anywhere, the total is a settable field, and a failed order still takes stock. The structure is clean; the behavior is not protected.</p>']
        ],
        review: [
          { code: 'public class InMemoryOrderRepository : IOrderRepository\n{\n    private static readonly Dictionary<int, Order> _orders = new();\n}', comment: '<p><code>static readonly</code> passes a naive \u201Cno static mutable fields\u201D check (the field is read-only) but the dictionary inside is shared by every shop. Read-only reference, mutable contents. Make it an instance field.</p>' },
          { code: 'public sealed class PlaceOrderHandler(ShopDbContext db, SmtpClient smtp) { ... }', comment: '<p>The handler depends on concrete infrastructure, so the Application project needs a reference to it. Depend on <code>IOrderRepository</code> and <code>INotifier</code>; let Infrastructure provide the adapters.</p>' }
        ],
        rubric: ['All tests green, and the characterization tests run without Reset().', 'Every ProjectReference points inwards.', 'I wrote the Api-only test.', 'I kept the stock bug and wrote down why.'],
        next: '<p>Sprint 2: fix the stock bug for real, and find out what happens when two people change the same thing at once.</p>'
      }
    })
  }));

  /* ================= Sprint 2: Aggregates and unit of work ================= */
  const s2 =
    G('order', cls('order', 20, 20, 330, 'Order', ['+ Id, CustomerEmail, PlacedAt', '+ Lines : IReadOnlyList<OrderLine>', '+ Status { get; private set; }', '+ Total => PricingPolicy.TotalFor(lines)'], ['_+ Place(id, email, lines, at) : Order', '+ Cancel()', '_+ Restore(..., version) : Order'], { stereo: 'aggregate root', c: 'c-green' })) +
    G('line', cls('line', 20, 290, 330, 'OrderLine', ['+ Sku, Name, Quantity, UnitPrice'], ['+ Amount'], { stereo: 'record', c: 'c-green' }) + line(185, 240, 185, 290, { start: 'dia', end: 'open', label: '1..*', lx: 192, ly: 270, la: 'start' })) +
    G('root', cls('root', 420, 20, 230, 'AggregateRoot', ['+ Version { get; protected set; }', '+ DomainEvents'], ['# Raise(event)', '+ ClearDomainEvents()'], { abstract: true }) + line(350, 70, 420, 70, { end: 'tri' })) +
    G('events', cls('placed', 690, 20, 200, 'OrderPlaced', null, null, { stereo: 'domain event', c: 'c-violet' }) + cls('cancelled', 690, 90, 200, 'OrderCancelled', null, null, { stereo: 'domain event', c: 'c-violet' })) +
    G('uow', cls('uow', 420, 200, 280, 'IUnitOfWork', ['+ Orders : IOrderRepository', '+ Products : IProductRepository'], ['+ Commit()', '+ Dispose()  // no commit: discard'], { stereo: 'interface' })) +
    G('commit', note('commit', 420, 360, 470, 'Commit, in this order:\n1. check every version: someone else changed it? ConcurrencyException\n2. write every change (nothing can fail halfway)\n3. only then dispatch the domain events (emails)')) +
    G('invariants', note('inv', 720, 200, 170, 'Invariants:\n\u2022 valid email\n\u2022 1..10 per line\n\u2022 cancel once\n\u2022 total is computed'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'shop-2', kind: 'sprint', name: 'Sprint 2: Protect the invariants',
    tagline: 'An order aggregate that cannot be put in an invalid state, and a unit of work that saves all or nothing.',
    sprint: S(2, 'invariants', {
      difficulty: 8, hours: '6 hours', practices: ['repository', 'clean', 'observer'],
      brief: {
        id: 'NW-117', from: 'Jonas, operations',
        subject: 'Stock is wrong again, and a customer got two cancellation emails',
        body: `<p>Two incidents this week:</p>
<ul><li>A customer ordered a keyboard and nine monitors. We have three monitors. The order failed, correctly, but the keyboard is gone from stock. This is the \u201Cknown bug\u201D. It is not funny anymore.</li>
<li>Two of my colleagues cancelled the same order at the same moment from the admin tool. Both succeeded. The stock was returned twice and the customer got two emails.</li></ul>
<p>Also, marketing wants a limit: at most 10 of one product per order. And please, no more \u201CThank you for your order\u201D emails for orders that were never saved.</p>`,
        acceptance: [
          'An order cannot be created with an invalid email, no lines, a non-positive quantity, or more than 10 of one product.',
          'The status and total cannot be set from outside; the only ways to create an order are placing it and restoring it from storage.',
          'A failed order changes nothing: no stock taken, no order saved, no email.',
          'Changes that are not committed are discarded.',
          'Two units of work that change the same product or order: the second commit fails with a concurrency error.',
          'Emails are sent only after the order is saved, from domain events.',
          'The known-bug characterization test is replaced by one that pins the fixed behavior.'
        ]
      },
      diagnose: {
        file: 'Northwind.Application/UseCases.cs',
        intro: '<p>The handlers do the right steps in the wrong places. Find every line that changes state, and ask: what if the <em>next</em> line throws?</p>',
        smells: [
          { t: 'Half-done work stays done', find: ['product.Take(quantity); // the partial-stock bug is still here: sprint 2'], html: '<p>Stock is changed directly on the shared object as the loop goes. There is no transaction: an exception later leaves earlier changes in place. A unit of work collects changes and applies them at the end, all together.</p>' },
          { t: 'An anemic order', find: ['var order = new Order { Id = orders.NextId(), CustomerEmail = command.CustomerEmail, PlacedAt = clock.Now };', 'order.Total = PricingPolicy.TotalFor(order.Lines);'], html: '<p>The handler builds the order field by field and sets the total itself. Any other code could build a different, invalid order. The rules about what a valid order is should live in <code>Order</code>.</p>' },
          { t: 'Check-then-act without protection', find: ['if (order.Status == OrderStatus.Cancelled) throw new InvalidOperationException($"Order {order.Id} is already cancelled");'], html: '<p>Two requests both read \u201Cnot cancelled\u201D, then both cancel. The check is right; it is just not atomic. Optimistic concurrency (a version per aggregate, checked at commit) is the usual answer.</p>' },
          { t: 'Email before commit', find: ['notifier.Send(order.CustomerEmail, $"Thank you for order #{order.Id}, total {Format.Money(order.Total)}");'], html: '<p>The email is sent in the middle of the use case. If anything after it fails, the customer has a thank-you for an order that does not exist. Side effects outside the database go out <em>after</em> commit.</p>' }
        ],
        questions: [
          ['Is Product part of the Order aggregate?', '<p>No. An aggregate is a consistency boundary: what must be consistent in one transaction. Orders and products change for different reasons, at different rates. Here one use case changes one order and several products in a single unit of work. That is acceptable in one database; sprint 4 will show what happens when it is not.</p>'],
          ['Why optimistic and not a lock?', '<p>Locks held during a web request block other users and deadlock easily. Conflicts on the same order are rare, so it is cheaper to detect them at commit (version mismatch) and let the loser retry or show an error.</p>'],
          ['Why domain events for emails, rather than calling the notifier after Commit in the handler?', '<p>Both work. Events put the decision \u201Cthis deserves an email\u201D in the aggregate, where the change happens, and let the unit of work deliver them after commit for every use case. Sprint 3 adds more listeners to the same events.</p>']
        ]
      },
      design: {
        intro: '<p>An <code>Order</code> aggregate root with a private constructor, a factory method that checks the rules, and events for what happened. A unit of work tracks every loaded aggregate and saves them all at once, with a version check.</p>',
        figures: [{ title: 'Order aggregate and unit of work', w: 910, h: 460, svg: s2, parts: {
          order: ['Order (aggregate root)', 'Place checks every rule before creating anything. Cancel checks the status. Total is computed, never stored.'],
          line: ['OrderLine', 'An immutable record inside the aggregate.'],
          root: ['AggregateRoot', 'Version for optimistic concurrency; events raised by the aggregate\u2019s own methods.'],
          events: ['Domain events', 'Facts in the past tense. Delivered only after a successful commit.'],
          uow: ['Unit of work', 'One per use case. Loads aggregates as copies, so nothing changes in the store until Commit.'],
          commit: ['Commit', 'Check, then write, then publish. The order of the three is the whole point.'],
          invariants: ['Invariants', 'Each one has a spec test.'] } }],
        decisions: [
          ['Where does the stock check go?', '<p>In <code>Product.Take</code>, as before. The difference: the product is the unit of work\u2019s copy, so a failure later in the use case simply discards it.</p>'],
          ['Store objects or records?', '<p>The in-memory database stores plain records, never the live objects. Otherwise a handler that changes a loaded object changes the \u201Cdatabase\u201D without a commit, and the test <code>Uncommitted_changes_are_discarded</code> catches you.</p>'],
          ['Ids for failed orders', '<p>The id comes from a sequence before the order is saved. A failed order leaves a gap. Real databases do the same; do not \u201Cfix\u201D it by reusing ids.</p>']
        ],
        hints: ['<p>Make <code>InMemoryUnitOfWork</code> implement both repository interfaces itself and keep two dictionaries of tracked objects. Commit takes the database lock, checks versions, writes records with <code>Version + 1</code>, releases the lock, then dispatches.</p>']
      },
      refactor: {
        intro: '<p>Model first, persistence second, handlers last.</p>',
        steps: [
          'Give <code>Order</code> a private constructor, <code>Place</code>, <code>Cancel</code>, <code>Restore</code>, and events. Write the aggregate tests first.',
          'Add <code>AggregateRoot</code> with <code>Version</code> and events; add <code>Product.Restore</code>.',
          'Write <code>IUnitOfWork</code> and the factory port; implement them over an <code>InMemoryDatabase</code> of records.',
          'Rewrite both handlers on a unit of work. Move emails into a <code>SendOrderEmails</code> event handler.',
          'Replace the known-bug characterization test with <code>A_rejected_order_takes_no_stock_at_all</code>.'
        ],
        mistakes: [
          'Raising the event in the handler instead of in <code>Order.Place</code>: then any code path that creates an order can forget it.',
          'Dispatching events inside the lock: a slow email holds every other commit.',
          'Incrementing the version on load instead of on commit, so every second read conflicts.',
          'A unit of work that can commit twice: the second commit dispatches the same events again (a test checks this).'
        ],
        first: ['Northwind.Domain/Model.cs', 'Northwind.Infrastructure/InMemory.cs', 'Northwind.Application/UseCases.cs']
      },
      tests: {
        intro: '<p>The concurrency tests do what a race does, deterministically: open two units of work, change the same thing in both, commit both. No threads needed.</p>',
        run: '<p>From this sprint on, the regression suite includes the previous sprints\u2019 specs, so some older tests were updated (they now use a unit of work). Read the comments in <code>override/</code> to see what changed and why.</p>',
        challenge: '<p>Write <code>A_cancelled_order_raises_no_email_if_the_commit_fails</code>: cancel in one unit of work, make a second one commit first, and check that the notifier saw nothing from the loser.</p>'
      },
      reflect: {
        questions: [
          ['What is the difference between validation in the handler and an invariant in the aggregate?', '<p>Validation in a handler protects one path. An invariant in the aggregate protects every path, including the ones written next year by someone else. If it must always be true, it belongs in the aggregate.</p>'],
          ['What would you show Jonas to prove the double cancellation cannot happen again?', '<p>The test <code>Concurrent_cancellations_are_detected</code>: two units of work, one wins, the other gets a <code>ConcurrencyException</code>, the order is cancelled once.</p>'],
          ['What is still slow or awkward?', '<p>Every query loads full aggregates through a unit of work just to build a string. Reports will need more than that. Sprint 3.</p>']
        ],
        review: [
          { code: 'public void Commit()\n{\n    foreach (var o in _orders.Values) Save(o);   // may throw ConcurrencyException\n    foreach (var p in _products.Values) Save(p);\n}', comment: '<p>Check and write are interleaved: if the third product conflicts, the orders and two products are already written. Check everything, then write everything.</p>' },
          { code: 'public decimal Total { get; set; }', comment: '<p>A settable total can disagree with the lines. Compute it from the lines; there is then nothing to keep in sync.</p>' }
        ],
        rubric: ['All tests green.', 'No public setter on Order changes its state.', 'Events are dispatched only after a successful commit.', 'I wrote the failing-commit email test.'],
        next: '<p>Sprint 3: finance wants sales reports, and the summary screen is too slow.</p>'
      }
    })
  }));

  /* ================= Sprint 3: CQRS ================= */
  const s3 =
    G('write', T(20, 30, 'Write side', { cls: 'fbold', a: 'start' }) +
      cls('cmd', 20, 45, 180, 'PlaceOrder / CancelOrder', null, null, { stereo: 'command' }) +
      cls('handler', 20, 130, 180, 'Handlers', ['load, decide, commit'], null, { c: 'c-green' }) + line(110, 100, 110, 130, { end: 'open' }) +
      cls('agg', 20, 235, 180, 'Order aggregate', ['+ Version, events'], null, { stereo: 'aggregate', c: 'c-green' }) + line(110, 190, 110, 235, { end: 'open' })) +
    G('dispatch', cls('disp', 260, 130, 250, 'DomainEventDispatcher', ['each handler isolated', '+ Errors'], ['+ Dispatch(events)'], { c: 'c-violet' }) +
      line(200, 160, 260, 160, { end: 'open', label: 'after commit', lx: 230, ly: 150 })) +
    G('projectors', cls('p1', 260, 280, 250, 'OrderSummaryProjector', null, null, { stereo: 'event handler', c: 'c-violet' }) + cls('p2', 260, 350, 250, 'SalesProjector', null, null, { stereo: 'event handler', c: 'c-violet' }) +
      cls('mail', 260, 420, 250, 'SendOrderEmails', null, null, { stereo: 'event handler', c: 'c-violet' }) +
      poly([[385, 226], [385, 255], [530, 255], [530, 440], [510, 440]], { end: 'open' }) + line(530, 300, 510, 300, { end: 'open' }) + line(530, 370, 510, 370, { end: 'open' })) +
    G('read', T(600, 30, 'Read side', { cls: 'fbold', a: 'start' }) +
      cls('views', 600, 45, 290, 'IOrderReadModel', ['OrderSummaryView per order', '(already formatted lines)'], null, { stereo: 'read model', c: 'c-amber' }) +
      cls('sales', 600, 160, 290, 'ISalesReadModel', ['quantity per product', 'revenue per day'], null, { stereo: 'read model', c: 'c-amber' }) +
      poly([[510, 300], [560, 300], [560, 90], [600, 90]], { end: 'open', dash: true }) + poly([[510, 370], [575, 370], [575, 205], [600, 205]], { end: 'open', dash: true })) +
    G('queries', cls('q', 600, 290, 290, 'OrderQueries / SalesQueries', ['depend on read models only'], ['+ Summary, History', '+ TopProducts, RevenueOn'], { c: 'c-amber' }) +
      line(745, 290, 745, 250, { end: 'open' })) +
    G('lag', note('lag', 600, 420, 290, 'Views are derived data: rebuildable\nfrom events, never the source of truth.'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'shop-3', kind: 'sprint', name: 'Sprint 3: Split reads from writes',
    tagline: 'Commands change aggregates; queries read views built from domain events. CQRS without a second database.',
    sprint: S(3, 'cqrs', {
      difficulty: 8, hours: '5\u20136 hours', practices: ['cqrs', 'observer', 'repository'],
      brief: {
        id: 'NW-130', from: 'Sofia, finance',
        subject: 'Sales report and revenue per day',
        body: `<p>I need two numbers every morning: the best-selling products (quantity sold, cancellations subtracted) and the revenue per day. A cancellation must reduce the revenue of the day the order was <b>placed</b>, not the day it was cancelled, or my daily totals never match the bank.</p>
<p>Jonas adds: \u201CThe order history page loads every order through the write model and formats it each time. Also, last Tuesday the email server was down and that made <em>placing orders</em> fail. Emails must never break anything else.\u201D</p>`,
        acceptance: [
          'Order summary and history are answered from a read model, without loading aggregates.',
          'Query classes do not depend on the unit of work or repositories.',
          'A view can be built from events alone, without the write side.',
          'Top products count quantities sold minus cancellations; revenue is booked on the day the order was placed, and a cancellation refunds that day.',
          'A failing event handler (email) does not stop other handlers (read models); its error is recorded.',
          'A rejected order never appears on the read side.'
        ]
      },
      diagnose: {
        file: 'Northwind.Application/UseCases.cs',
        intro: '<p>Reads and writes share one model. Look at what a query needs (a formatted string, totals per day) and what the aggregate is designed for (protecting invariants).</p>',
        smells: [
          { t: 'Queries go through the write model', find: ['public sealed class OrderQueries(IUnitOfWorkFactory unitOfWork)', 'uow.Orders.ForCustomer(email)'], html: '<p>A history page opens a unit of work, rebuilds every aggregate, and formats it. The write model is optimized for consistency, not for reading many things in a shape a screen needs.</p>' },
          { t: 'Formatting on every read', find: ['private static string Describe(Order o)'], html: '<p>The same string is built on every request. A view stores the answer in the shape it is read; it is updated when something changes, which is far less often.</p>' },
          { t: 'One handler can break the others', find: ['case OrderPlaced e: notifier.Send('], html: '<p>Event handlers run in a loop; if the email handler throws, the next handlers never run. After commit there is no going back, so every handler must be isolated.</p>' }
        ],
        questions: [
          ['Is this CQRS if both sides live in the same process and memory?', '<p>Yes. CQRS is about separate <em>models</em> for reading and writing. Separate databases are an option you may add later; the separation of code paths and models is what makes that option cheap.</p>'],
          ['The read model is updated after commit. What if the process crashes in between?', '<p>The order is saved and the view is not. With in-process events, that window exists. Sprint 4 introduces the outbox, which closes it for messages between services; the same idea can rebuild views.</p>'],
          ['Why is revenue booked on the placing day, even for a cancellation?', '<p>Because that is the business rule from finance. It also shows why events must carry enough data: <code>OrderCancelled</code> needs the placing date and the total, or the projector would have to query the write side.</p>']
        ]
      },
      design: {
        intro: '<p>Projectors are domain event handlers that update read models. Queries read only those. The dispatcher catches each handler\u2019s exception and keeps going.</p>',
        figures: [{ title: 'Two paths: commands and queries', w: 910, h: 480, svg: s3, parts: {
          write: ['Write side', 'Unchanged from sprint 2, except that events carry more data.'],
          dispatch: ['Dispatcher', 'Runs every handler for every event; one failure is recorded, not thrown.'],
          projectors: ['Projectors and side effects', 'Each handler is independent and could become a separate process.'],
          read: ['Read models', 'Shaped for the screen or report that reads them.'],
          queries: ['Queries', 'Thin classes over read models.'],
          lag: ['Derived data', 'If a view is wrong, rebuild it from the events.'] } }],
        decisions: [
          ['Who formats the summary line?', '<p>The view (<code>OrderSummaryView.Describe</code>). The projector stores the parts, so a new screen can format differently without a migration.</p>'],
          ['What should a projector do with an event it cannot apply?', '<p>Throw, so the dispatcher records it. A projector that silently ignores a cancellation for an unknown order hides a real bug (out-of-order or lost events).</p>']
        ],
        hints: []
      },
      refactor: {
        intro: '<p>Add the read side next to the write side, switch the queries, then harden the dispatcher.</p>',
        steps: [
          'Add <code>Total</code> and <code>PlacedAt</code> to <code>OrderCancelled</code>.',
          'Write the read-model ports and the two projectors; register them in the dispatcher.',
          'Switch <code>OrderQueries</code> to the read model; add <code>SalesQueries</code>.',
          'Isolate handlers in the dispatcher and expose <code>Errors</code>.'
        ],
        mistakes: [
          'Subtracting the cancellation on the day it happens: Sofia\u2019s daily totals stop matching the bank.',
          'A projector that calls a repository to \u201Cfill in\u201D missing data: the read side depends on the write side again.',
          'Catching exceptions inside each projector instead of in the dispatcher: every new handler must remember to do it.'
        ],
        first: ['Northwind.Application/ReadSide.cs', 'Northwind.Application/Ports.cs', 'Northwind.Api/ShopService.cs']
      },
      tests: {
        intro: '<p><code>A_view_is_built_from_events_alone</code> feeds a projector two events by hand: no shop, no unit of work. If your projector needs anything else, the test shows it.</p>',
        run: '<p>Regression now has 31 tests.</p>',
        challenge: '<p>Write <code>Views_can_be_rebuilt</code>: record every event the dispatcher sees, create a fresh read model, replay the events into a new projector, and compare the history.</p>'
      },
      reflect: {
        questions: [
          ['What did you gain, and what did you pay?', '<p>Gained: fast, shaped reads; reports without touching aggregates; isolated side effects. Paid: two models to keep in step, and events that must carry everything the read side needs.</p>'],
          ['Would you add event sourcing now?', '<p>Not without a reason. Event sourcing makes events the source of truth for the write side too. It helps with audits and rebuilding, and costs a lot in versioning and tooling. CQRS alone is often enough.</p>'],
          ['What happens to these in-process events when Inventory becomes a separate service?', '<p>They cannot cross a process boundary inside a transaction. You will need a way to send messages reliably: sprint 4.</p>']
        ],
        review: [
          { code: 'case OrderCancelled e:\n    var view = views.Find(e.OrderId);\n    if (view is null) return;   // shouldn\'t happen', comment: '<p>\u201CShouldn\u2019t happen\u201D is exactly what you want to know about when it does. Throw, and let the dispatcher record it.</p>' }
        ],
        rubric: ['All tests green.', 'Queries depend on read models only.', 'A failing email cannot stop a projector.', 'I wrote the rebuild test.'],
        next: '<p>Sprint 4: stock moves to its own service. Nothing will ever be immediate again.</p>'
      }
    })
  }));

  /* ================= Sprint 4: Outbox and inbox ================= */
  const s4 =
    G('ordering', cls('odb', 20, 20, 270, 'Ordering: one commit', ['orders', 'outbox  (messages to send)', 'inbox   (message ids handled)'], null, { stereo: 'database', c: 'c-green' }) +
      cls('handlers', 20, 170, 270, 'PlaceOrderHandler', null, ['uow.Orders.Add(order)', 'uow.Outbox.Enqueue(OrderSubmitted)', 'uow.Commit()'], { c: 'c-green' }) + line(155, 170, 155, 120, { end: 'open' })) +
    G('relay', cls('relay', 340, 20, 200, 'OutboxRelay', null, ['+ PublishPending()'], { c: 'c-violet' }) + line(290, 50, 340, 50, { end: 'open', label: 'unsent, oldest first', lx: 315, ly: 15 })) +
    G('broker', cls('bus', 340, 140, 200, 'InMemoryBroker', ['+ IsDown', '+ DeliverEverythingTwice'], ['+ DeliverOne()'], { stereo: 'transport', c: 'c-violet' }) + line(440, 74, 440, 140, { end: 'open' })) +
    G('inventory', cls('inv', 610, 20, 280, 'InventoryService', ['stock, reservations', 'inbox, outbox'], ['Handle(envelope)', '+ PublishPending()'], { stereo: 'service', c: 'c-amber' }) +
      poly([[540, 160], [575, 160], [575, 60], [610, 60]], { end: 'open', label: 'OrderSubmitted', lx: 568, ly: 120, la: 'end' }) +
      poly([[750, 146], [750, 200], [540, 200]], { end: 'open', label: 'StockReserved / StockRejected', lx: 600, ly: 218, la: 'start' })) +
    G('replies', cls('reply', 340, 270, 250, 'StockReplyHandler', null, ['inbox.TryRecord(id)? else skip', 'order.Confirm() / Reject(reason)'], { c: 'c-green' }) + line(440, 246, 440, 270, { end: 'open' })) +
    G('status', note('states', 610, 260, 280, 'Order status now:\nPending \u2192 Confirmed\nPending \u2192 Rejected (reason)\nPending or Confirmed \u2192 Cancelled\nlate answers for a cancelled order: ignored')) +
    G('guarantee', note('g', 20, 300, 290, 'Outbox: no commit, no message;\ncommit, then the message goes out\neventually, maybe twice.\nInbox: twice is the same as once.'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'shop-4', kind: 'sprint', name: 'Sprint 4: Two services, no lost messages',
    tagline: 'Stock moves to an Inventory service. A transactional outbox, idempotent consumers, and orders that wait for an answer.',
    sprint: S(4, 'outbox', {
      difficulty: 9, hours: '7\u20138 hours', practices: ['outbox', 'inbox', 'saga-choreography', 'dead-letter'],
      prereq: 'Read the Microservices pages Transactional Outbox and Inbox / Idempotent Consumer first. This sprint assumes them.',
      brief: {
        id: 'NW-150', from: 'Marta, CTO',
        subject: 'Inventory becomes its own service',
        body: `<p>The warehouse team will own stock from now on, in their own service with their own data. Ordering may not read or write stock directly. The two talk through the message broker, and only through it.</p>
<p>The broker is reliable in the way brokers are: it is sometimes down for maintenance, and after a failover it may deliver a message twice. Jonas has seen both in production this year.</p>
<p>What I need: no order is ever lost, stock is never taken twice, and an order that Inventory cannot serve is <b>rejected</b> with a reason, and the customer is told. The \u201Cthank you\u201D email must wait until the stock is really reserved.</p>`,
        acceptance: [
          'Inventory is a separate project that references only the message contracts and the transport; Ordering does not reference Inventory.',
          'A new order is Pending; stock is unchanged until the messages are processed; then it is Confirmed and the customer gets the thank-you email.',
          'An order Inventory cannot serve becomes Rejected with the reason, and the customer gets a \u201Csorry\u201D email. A rejected order cannot be cancelled.',
          'When the broker is down, placing an order still succeeds; the message is sent once the broker is back.',
          'An order that fails validation writes no message.',
          'If every message is delivered twice, stock, emails and sales change exactly once.',
          'Cancelling before Inventory has seen the order takes no stock; a late confirmation does not bring a cancelled order back.'
        ],
        constraints: ['No distributed transaction and no shared database. The only thing the two services share is the <code>Northwind.Contracts</code> project (message records) and the transport.']
      },
      diagnose: {
        file: 'Northwind.Application/UseCases.cs',
        intro: '<p>Find every line that will be impossible once stock lives in another process, and every place where \u201Csave, then send\u201D could be interrupted between the two.</p>',
        smells: [
          { t: 'Direct access to another service\u2019s data', find: ['foreach (var (product, quantity) in products) product.Take(quantity); // may throw: then nothing is committed'], html: '<p>After the split, <code>Product.Stock</code> is not ours. Ordering can only <em>ask</em> Inventory, and the answer comes later. The use case can no longer know at once whether the order succeeds.</p>' },
          { t: 'The dual-write trap waiting to happen', find: ['uow.Commit();'], html: '<p>The obvious next step is \u201Ccommit, then publish to the broker\u201D. If the process dies or the broker is down between the two, the order exists and Inventory never hears of it. Publishing <em>before</em> commit is worse: Inventory reserves stock for an order that was never saved.</p>' },
          { t: 'Emails assume immediate success', find: ['case OrderPlaced e: notifier.Send(e.CustomerEmail, $"Thank you for order #{e.OrderId}, total {Format.Money(e.Total)}"); break;'], html: '<p>\u201CThank you\u201D on placing is now a promise we cannot keep: the order may still be rejected. The email must follow the confirmation.</p>' }
        ],
        questions: [
          ['Why is "commit then publish" not good enough, if it works 99.9% of the time?', '<p>At a few hundred orders a day, 0.1% is an order lost every few days, silently. The outbox makes the message part of the same commit as the order, so the two can never disagree. Publishing becomes a separate, retryable step.</p>'],
          ['If the relay may publish twice, what makes that safe?', '<p>Every consumer remembers the ids of messages it has handled (an inbox) in the same transaction as the effect. A second delivery finds the id and does nothing. At-least-once delivery plus idempotent consumers gives effectively-once processing.</p>'],
          ['Which characterization tests must change, and why is that not cheating?', '<p>Every test that expected stock to change at once, or an out-of-stock exception. The behavior genuinely changed: the system is now eventually consistent. The tests now call <code>ProcessMessages()</code> and expect a Confirmed or Rejected order. Write the reason for each change in the test, as the overrides do.</p>']
        ]
      },
      design: {
        intro: '<p>Ordering writes the order and an <code>OrderSubmitted</code> message to its outbox in one commit. A relay publishes the outbox. Inventory reserves all lines or none and answers. A reply handler in Ordering, with an inbox, confirms or rejects the order.</p>',
        figures: [{ title: 'Outbox, broker, inbox', w: 910, h: 420, svg: s4, parts: {
          ordering: ['Ordering', 'The outbox and inbox are tables in Ordering\u2019s own database, written in the same commit as the orders.'],
          relay: ['Relay', 'Publishes unsent messages in order, marks them sent after publishing. Stops when the broker is down; tries again later.'],
          broker: ['Broker', 'Two switches simulate the bad days: down, and duplicate delivery.'],
          inventory: ['Inventory', 'Same structure in miniature: inbox, stock change and outbox under one lock.'],
          replies: ['Reply handler', 'Idempotent, and tolerant of late answers.'],
          status: ['Order states', 'The aggregate decides what a late or repeated answer means.'],
          guarantee: ['Guarantees', 'Nothing lost, nothing done twice, but nothing immediate either.'] } }],
        decisions: [
          ['Domain events or integration messages?', '<p>Different things. Domain events (<code>OrderPlaced</code>) are internal and may change freely. Integration messages (<code>OrderSubmitted</code>) are a public contract between teams, in their own project, versioned with care. Translate at the boundary.</p>'],
          ['Cancel before Inventory has answered', '<p>Ordering sends <code>OrderWithdrawn</code>. Inventory may see it before or after <code>OrderSubmitted</code>, so it remembers withdrawals for orders it has not reserved yet. Every message pair needs this \u201Cwhat if they arrive in the other order\u201D question.</p>'],
          ['Why does Inventory reserve all lines or none?', '<p>Because the partial-stock bug from sprint 2 would otherwise come back in a distributed form. The all-or-nothing rule now lives inside one service, where a lock or transaction can protect it.</p>']
        ],
        hints: ['<p>Order of work in <code>ProcessMessages</code>: relay Ordering\u2019s outbox, relay Inventory\u2019s outbox, deliver until the broker is empty, and repeat until nothing moves.</p>']
      },
      refactor: {
        intro: '<p>The biggest sprint. Do it in this order and run the spec after each step; expect many old tests to go red at step 3.</p>',
        steps: [
          'Create <code>Northwind.Contracts</code> (records only) and <code>Northwind.Messaging</code> (envelope, bus, in-memory broker).',
          'Create <code>Northwind.Inventory</code> with its stock, reservations, inbox and outbox. Unit-test it on its own.',
          'Remove stock from Ordering\u2019s <code>Product</code>. Add Pending, Confirmed and Rejected to <code>Order</code> with <code>Confirm</code> and <code>Reject</code>.',
          'Add <code>IOutbox</code> and <code>IInbox</code> to the unit of work; persist both in the same commit.',
          'Write the relay and the reply handler; wire everything in <code>ShopService</code>, with <code>ProcessMessages()</code>.',
          'Update the old tests one by one, writing down why each expectation changed.'
        ],
        mistakes: [
          'Publishing to the broker inside <code>Commit</code>: works in tests, and loses messages when the broker is down (a test checks it).',
          'Marking the outbox entry as sent <em>before</em> publishing: a failure in between loses the message forever. Mark after, and accept duplicates.',
          'Recording the inbox id in a separate commit from the effect: a crash between them either loses or repeats the effect.',
          'Throwing when a confirmation arrives for a cancelled order: late messages are normal, not errors.',
          'Ordering referencing Inventory \u201Cjust for the message types\u201D: that is what Contracts is for.'
        ],
        first: ['Northwind.Contracts/Messages.cs', 'Northwind.Inventory/InventoryService.cs', 'Northwind.Infrastructure/InMemory.cs', 'Northwind.Api/ShopService.cs']
      },
      tests: {
        intro: '<p>The spec controls time and failure: <code>Broker.IsDown</code>, <code>Broker.DeliverEverythingTwice</code> and <code>ProcessMessages()</code>. Read <code>Cancelling_before_inventory_has_seen_the_order_takes_no_stock</code>: the order of messages in it is the hardest case.</p>',
        run: '<p>Expect a wall of red in <code>Northwind.Tests</code> when you remove stock from Ordering. That is the shock of this sprint: the regression suite was written for a synchronous system. The <code>override/</code> files in the solution show the updated tests.</p>',
        challenge: '<p>Write <code>Messages_published_twice_by_the_relay_are_harmless</code>: simulate a relay crash after publishing but before marking (call <code>PublishPending</code> on a copy, or publish manually), then process and check stock.</p>'
      },
      reflect: {
        questions: [
          ['What did the customer lose in this sprint?', '<p>Immediacy. The thank-you comes a moment later, and an order can be rejected after it was accepted. In exchange, Inventory can be deployed, scaled and fail on its own. Say this trade out loud to the product owner; it is a product decision too.</p>'],
          ['What happens to a message that always fails in Inventory?', '<p>Today, nothing good: our broker has no retry limit. A real system moves it to a dead-letter queue after a few attempts, so it does not block others, and alerts a human.</p>'],
          ['Where is the saga?', '<p>It is already here, as choreography: Ordering and Inventory react to each other\u2019s messages and nobody is in charge. With one more service (payments) that gets hard to follow. Sprint 5.</p>']
        ],
        review: [
          { code: 'uow.Commit();\n_bus.Publish(new OrderSubmitted(order.Id, lines));', comment: '<p>The dual write. If <code>Publish</code> throws or the process dies, the order exists and Inventory never knows. Put the message in the outbox before <code>Commit</code>.</p>' },
          { code: 'public void Handle(Envelope e)\n{\n    Reserve((OrderSubmitted)e.Message);\n    _inbox.Add(e.MessageId);\n}', comment: '<p>Effect first, inbox second, with no lock or transaction around both: a duplicate delivery between the two lines reserves twice. Check and record the id atomically with the effect.</p>' }
        ],
        rubric: ['All tests green, including the updated regression tests.', 'Inventory references only Contracts and Messaging.', 'Every changed old test has a comment that says why.', 'I wrote the relay-crash test.'],
        next: '<p>Sprint 5: payments. Three services, one checkout, and no transaction that spans them.</p>'
      }
    })
  }));

  /* ================= Sprint 5: Saga ================= */
  const st = (k, x, y, w, name, c) => cls(k, x, y, w, name, null, null, { stereo: 'step', c });
  const s5 =
    G('start', T(20, 40, 'PlaceOrder', { cls: 'fbold fsm', a: 'start' }) + T(20, 58, 'sends ReserveStock', { cls: 'fsm', a: 'start' }) + line(105, 36, 140, 36, { end: 'open' }) +
      st('rs', 140, 15, 170, 'ReservingStock', 'c-green')) +
    G('charging', st('ch', 400, 15, 150, 'Charging', 'c-green') + line(310, 36, 400, 36, { end: 'open', label: 'StockReserved', lx: 355, ly: 20 }) +
      small(620, 100, 'sends ChargePayment, deadline = now + 15 min')) +
    G('done', st('ok', 690, 15, 190, 'Completed', 'c-green') + line(550, 36, 690, 36, { end: 'open', label: 'PaymentSucceeded', lx: 620, ly: 20 }) + small(785, 82, 'order.Confirm()')) +
    G('failed', st('fail', 400, 170, 150, 'Failed', 'c-rose') +
      poly([[225, 58], [225, 190], [400, 190]], { end: 'open', label: 'StockRejected', lx: 232, ly: 150, la: 'start' }) +
      line(475, 58, 475, 170, { end: 'open', label: 'PaymentFailed / timeout', lx: 482, ly: 130, la: 'start' }) +
      small(475, 238, 'compensate: ReleaseStock, order.Reject(reason)')) +
    G('cancelled', st('can', 690, 170, 190, 'Cancelled', 'c-amber') + line(785, 58, 785, 170, { end: 'open', label: 'customer cancels', lx: 792, ly: 120, la: 'start' }) +
      small(785, 238, 'ReleaseStock (+ RefundPayment if paid)')) +
    G('late', note('late', 20, 280, 420, 'PaymentSucceeded arrives in Failed or Cancelled?\nThe money was taken after we gave up: send RefundPayment.\nEvery other late or repeated reply: ignore.')) +
    G('state', note('persist', 470, 280, 420, 'CheckoutState is saved with the order, in the same commit\nas the inbox and outbox: a restart continues the saga\nfrom its last step, it never starts again.'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'shop-5', kind: 'sprint', name: 'Sprint 5: A distributed checkout',
    tagline: 'A Payments service, and a checkout saga that reserves, charges, confirms, and undoes what it must when a step fails or never answers.',
    sprint: S(5, 'saga', {
      difficulty: 10, hours: '8 hours', practices: ['saga-orchestration', 'saga-choreography', 'timeout', 'state'],
      prereq: 'Read the Microservices pages Saga (Orchestration) and Saga (Choreography), and the GoF State pattern. The saga is a persistent state machine.',
      brief: {
        id: 'NW-171', from: 'Sofia, finance',
        subject: 'Card payments, and the money must add up',
        body: `<p>We are adding card payments through a payment provider, in a new Payments service. An order is confirmed only when the stock is reserved <b>and</b> the card is charged.</p>
<p>My rules, non-negotiable:</p>
<ul><li>No charge without reserved stock. No reserved stock without a charge, for longer than 15 minutes.</li>
<li>If the card is declined, the stock goes back and the customer is told why.</li>
<li>If the provider does not answer within 15 minutes, we give up and release the stock. If the money arrives after that, we refund it. Automatically.</li>
<li>A cancelled paid order is refunded. A card is never charged twice for one order.</li></ul>
<p>Marta adds: \u201CWith three services, the message ping-pong of sprint 4 is getting hard to follow. I want one place where I can read the checkout process.\u201D</p>`,
        acceptance: [
          'Payments is a separate service that references only the contracts and the transport.',
          'An order is confirmed only after stock is reserved and the payment succeeds; the thank-you email follows confirmation.',
          'A declined card rejects the order with \u201CPayment declined: reason\u201D and releases the reserved stock; nothing is counted as a sale.',
          'An order without stock is never charged.',
          'The checkout state is persisted: a fresh unit of work sees the current step and the payment deadline.',
          'A payment that does not answer within 15 minutes rejects the order (\u201CPayment timed out\u201D) and releases the stock; money that arrives later is refunded.',
          'Cancelling a paid order refunds it; cancelling while the card is being charged refunds the charge when it arrives.',
          'Duplicated commands charge the card once.'
        ],
        constraints: ['Orchestration, not choreography: one <code>CheckoutSaga</code> in Ordering sends commands (<code>ReserveStock</code>, <code>ChargePayment</code>, <code>ReleaseStock</code>, <code>RefundPayment</code>) and reacts to replies. Inventory and Payments know nothing about checkouts.']
      },
      diagnose: {
        file: 'Northwind.Application/UseCases.cs',
        intro: '<p>Sprint 4\u2019s choreography works for two services. Imagine adding payments to it: which handler would decide to charge, which one to release stock after a decline, and where would you read the whole process?</p>',
        smells: [
          { t: 'The process is spread across handlers', find: ['uow.Outbox.Enqueue(new OrderSubmitted(order.Id, lines.Select(l => new StockLine(l.Sku, l.Quantity)).ToList()));', 'case StockReserved m: uow.Orders.Get(m.OrderId).Confirm(); break;'], html: '<p>The checkout is \u201Cwhatever these handlers do in reaction to each other\u201D. With payments, the reply handler would have to send a charge, a third handler would confirm, a fourth would release stock on decline. Nobody owns the sequence.</p>' },
          { t: 'Events named for one listener', find: ['uow.Outbox.Enqueue(new OrderWithdrawn(order.Id)); // Inventory releases whatever it reserved'], html: '<p><code>OrderWithdrawn</code> is really a command to Inventory dressed as an event. With orchestration you can say what you mean: <code>ReleaseStock</code>.</p>' },
          { t: 'No memory of where the process is', find: ['public sealed class StockReplyHandler(IUnitOfWorkFactory unitOfWork)'], html: '<p>The order status is all we know. \u201CStock reserved, waiting for payment since 10:02\u201D cannot be expressed, so timeouts and late payments cannot be handled.</p>' }
        ],
        questions: [
          ['Why is there no rollback, and what replaces it?', '<p>Each service committed its own step in its own database; there is no transaction to roll back. A saga undoes completed steps with <b>compensating actions</b> (release stock, refund), in reverse order. A compensation is a new business action, visible in the history, not an erasure.</p>'],
          ['Why must the saga state be saved in the same commit as the inbox and outbox?', '<p>Otherwise a crash between saving the state and sending the next command either loses the command (the saga waits forever) or repeats a step. One commit for \u201Cthis reply was handled, this is my new step, this is my next command\u201D makes every transition atomic.</p>'],
          ['What is the hardest case in this sprint?', '<p>Money that arrives after the saga gave up. The customer was told the order failed, the stock is released, and now the card is charged. The only correct answer is a refund, and it must be automatic, because no human will notice.</p>']
        ]
      },
      design: {
        intro: '<p>An orchestrated saga: <code>CheckoutState</code> is a small state machine persisted with the order; <code>CheckoutSaga</code> loads it for every reply and for timeout checks, applies the transition, and writes the next command to the outbox.</p>',
        figures: [{ title: 'The checkout saga as a state machine', w: 910, h: 370, svg: s5, parts: {
          start: ['Start', 'PlaceOrderHandler saves the order, a CheckoutState and a ReserveStock command in one commit.'],
          charging: ['Charging', 'Stock is held. The deadline is set from the injected clock.'],
          done: ['Completed', 'The happy path: the order is confirmed and the email goes out.'],
          failed: ['Failed', 'Compensation releases the stock; the order is rejected with a reason the customer can read.'],
          cancelled: ['Cancelled', 'The customer can cancel at any step; the saga undoes what was done.'],
          late: ['Late replies', 'Every transition is guarded by the current step.'],
          state: ['Persistence', 'The saga survives restarts because its memory is in the database, not in a variable.'] } }],
        decisions: [
          ['Orchestration or choreography?', '<p>Choreography (sprint 4) has no central point of failure and no coupling to an orchestrator, but the process is implicit. Orchestration puts the process in one readable class and makes timeouts and compensations explicit. With three or more steps and money involved, choose orchestration.</p>'],
          ['Who checks the timeouts?', '<p>The saga, on a schedule (<code>CheckTimeouts</code>, called from <code>ProcessMessages</code> here, a timer in production). Deadlines are data in the state, compared with the injected clock, so tests can jump 15 minutes in a line.</p>'],
          ['Why does Payments not decide to refund on its own?', '<p>It does not know about checkouts, timeouts or cancellations, and it should not. It does what it is told, once per command (inbox), and answers. The saga is the only place with the whole picture.</p>']
        ],
        hints: []
      },
      refactor: {
        intro: '<p>Rename the messages to commands and replies first; then add Payments; then the saga.</p>',
        steps: [
          'Change the contracts: <code>ReserveStock</code>, <code>ReleaseStock</code>, <code>ChargePayment</code>, <code>RefundPayment</code> and their replies. Update Inventory.',
          'Create <code>Northwind.Payments</code> with a gateway port, a sandbox gateway, an inbox and an outbox.',
          'Write <code>CheckoutState</code> with one method per transition; unit-test it without any infrastructure.',
          'Persist it through the unit of work (a checkout repository with version checks).',
          'Write <code>CheckoutSaga</code>; replace the reply handler; start the saga in <code>PlaceOrderHandler</code> and let <code>CancelOrderHandler</code> tell it.',
          'Add timeouts and wire the broker subscriptions in <code>ShopService</code>.'
        ],
        mistakes: [
          'Keeping the saga state in a dictionary in memory: a restart loses every checkout in progress.',
          'Confirming the order on <code>StockReserved</code> out of habit from sprint 4: orders are confirmed before they are paid.',
          'Refunding by default in every failure, even when nothing was charged: refund only on <code>PaymentSucceeded</code> or on cancelling a completed checkout.',
          'Using <code>DateTime.Now</code> for the deadline: the timeout tests cannot control time.',
          'Ignoring <code>PaymentSucceeded</code> after a timeout because the order is already rejected: the customer keeps paying for nothing.'
        ],
        first: ['Northwind.Application/Checkout.cs', 'Northwind.Contracts/Messages.cs', 'Northwind.Payments/PaymentsService.cs', 'Northwind.Api/ShopService.cs']
      },
      tests: {
        intro: '<p>Two new controls: <code>Broker.Pause&lt;T&gt;()</code> / <code>Resume&lt;T&gt;()</code> hold back one kind of message (a slow service), and <code>Gateway.DeclineWith</code> makes the sandbox decline cards. Together with the fake clock they produce every interleaving the brief describes.</p>',
        run: '<p>Regression now has 48 tests, and one sprint 4 test was updated because its reply handler became the saga.</p>',
        challenge: '<p>Write <code>A_restart_in_the_middle_of_a_checkout_continues_it</code>: pause payments, place an order, then build a <em>second</em> <code>CheckoutSaga</code> on the same database and let it handle the payment reply. The order must be confirmed.</p>'
      },
      reflect: {
        questions: [
          ['List every way money and stock could disagree, and which test covers it.', '<p>Charge without stock (<code>No_stock_no_charge</code>), stock without charge (<code>A_declined_card_releases_the_reserved_stock</code>, the timeout test), double charge (<code>Duplicated_commands_charge_the_card_once</code>), money after giving up (<code>Money_that_arrives_after_the_timeout_is_refunded</code>), cancellation (two tests). If a row has no test, that is your next test.</p>'],
          ['What does the customer see while the saga runs?', '<p>\u201CPending\u201D. Sagas trade immediacy for availability. Good user interfaces say so honestly (\u201CWe are confirming your payment\u201D) instead of pretending.</p>'],
          ['What if the refund itself fails?', '<p>Today, the refund is sent once and Payments calls the gateway once. If the provider is down at that moment, the money is gone until someone notices. Compensations must be retried until they succeed. Sprint 6.</p>']
        ],
        review: [
          { code: 'case PaymentFailed m:\n    order.Reject("Payment declined: " + m.Reason);\n    break;', comment: '<p>The order is rejected, but the stock reserved in the previous step is never released. Every failure after a completed step needs a compensation for that step.</p>' },
          { code: 'if (now > checkout.PaymentDeadline) Fail(...);', comment: '<p>Strictly greater: at exactly 15:00 the payment is still \u201Cin time\u201D. Decide whether the boundary is in or out, and test the boundary itself (the spec checks 14 and 15 minutes).</p>' }
        ],
        rubric: ['All tests green.', 'The whole checkout can be read in one class.', 'Every transition is atomic with its inbox entry and next command.', 'I wrote the restart test.'],
        next: '<p>Sprint 6: the payment provider has a bad night, and Jonas is on call.</p>'
      }
    })
  }));

  /* ================= Sprint 6: Resilience ================= */
  const s6 =
    G('chain', cls('pay', 20, 20, 210, 'PaymentsService', null, ['Charge / RetryRefunds'], { c: 'c-amber' }) +
      cls('res', 290, 20, 250, 'ResilientPaymentGateway', null, ['retry(breaker(inner))'], { stereo: 'decorator', c: 'c-violet' }) +
      cls('sb', 600, 20, 290, 'SandboxPaymentGateway', ['+ IsDown, FailNext(n)', '+ TimeOutAfterNextCharge'], null, { stereo: 'IPaymentGateway' }) +
      line(230, 50, 290, 50, { end: 'open' }) + line(540, 50, 600, 50, { end: 'open' })) +
    G('retry', cls('retry', 290, 150, 250, 'RetryPolicy', ['delays: 200, 400, 800 ms', 'isTransient(ex)', 'sleep : Action<TimeSpan>'], ['+ Execute<T>(Func<T>)'], { c: 'c-violet' }) + line(380, 94, 380, 150, { end: 'open', dash: true })) +
    G('breaker', cls('cb', 600, 150, 290, 'CircuitBreaker', ['threshold 3, open for 30 s', 'now : Func<DateTime>'], ['+ State', '+ Execute<T>(Func<T>)'], { c: 'c-violet' }) + poly([[480, 94], [480, 125], [745, 125], [745, 150]], { end: 'open', dash: true })) +
    G('states', st('closed', 20, 330, 150, 'Closed', 'c-green') + st('open', 330, 330, 150, 'Open', 'c-rose') + st('half', 640, 330, 170, 'HalfOpen', 'c-amber') +
      line(170, 345, 330, 345, { end: 'open', label: '3 failures in a row', lx: 250, ly: 335 }) +
      line(480, 345, 640, 345, { end: 'open', label: '30 s passed', lx: 560, ly: 335 }) +
      poly([[725, 373], [725, 405], [405, 405], [405, 373]], { end: 'open', label: 'trial fails', lx: 565, ly: 420 }) +
      poly([[810, 352], [880, 352], [880, 300], [95, 300], [95, 330]], { end: 'open', label: 'trial succeeds', lx: 490, ly: 292 }) +
      small(405, 395, 'fail fast: BrokenCircuitException')) +
    G('safe', note('safe', 20, 150, 240, 'Retrying is safe only because\nthe provider is idempotent per\norder id: a timeout after the\ncharge does not charge twice.'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'shop-6', kind: 'sprint', name: 'Sprint 6: When payment is down',
    tagline: 'Retries with backoff, a circuit breaker, idempotent charges and refunds that are never lost, all tested with a fake clock.',
    sprint: S(6, 'resilience', {
      difficulty: 10, hours: '6\u20137 hours', practices: ['retry', 'circuit-breaker', 'timeout', 'decorator', 'bulkhead'],
      prereq: 'Read the Microservices pages Retry with Backoff, Circuit Breaker and Timeout & Fallback. In real code you would use a library such as Polly; here you write the policies yourself to understand them.',
      brief: {
        id: 'NW-190', from: 'Jonas, operations',
        subject: 'Post-mortem: Friday night, payment provider outage',
        body: `<p>Timeline of Friday night:</p>
<ul><li>21:40 The provider starts timing out on some calls. Every timeout rejects an order that would have worked a second later.</li>
<li>22:05 The provider is fully down. Every checkout waits for a timeout before failing. The Payments service is busy waiting on dead calls.</li>
<li>22:30 Someone adds a retry loop as a hotfix. Three customers are charged twice: the provider charged them, then timed out on the answer, and we tried again.</li>
<li>23:10 The provider is back. Two refunds requested during the outage were never made.</li></ul>
<p>Fix all four. Sofia will review the money part personally.</p>`,
        acceptance: [
          'Transient failures are retried up to 3 times with backoff of 200, 400 and 800 ms; permanent failures are not retried.',
          'After 3 failures in a row the circuit opens and calls fail at once, without reaching the provider; after 30 seconds one trial call decides whether it closes or opens again. A success resets the count.',
          'A flaky provider (two failures, then success) leads to a confirmed order.',
          'A timeout after the card was charged does not charge it twice.',
          'When the provider is down, orders are rejected quickly with \u201CPayment provider unavailable, please try again later\u201D and release their stock; later orders do not even call the provider.',
          'When the provider recovers, the shop recovers without a restart.',
          'A refund that fails is kept and retried until it succeeds.'
        ],
        constraints: ['The resilience policies live in their own project with no Northwind dependencies (it could be a NuGet package).', 'Waiting and time are injected: tests never sleep for real.']
      },
      diagnose: {
        file: 'Northwind.Payments/PaymentsService.cs',
        intro: '<p>One line calls the provider. Ask of it: what if it throws, what if it hangs, what if it succeeds and then throws?</p>',
        smells: [
          { t: 'Every failure is final', find: ['var result = gateway.Charge(m.OrderId, m.Amount);'], html: '<p>A timeout escapes the handler, so a short hiccup rejects or loses a checkout. Most network failures are transient; trying again after a short pause often succeeds.</p>' },
          { t: 'Nothing stops a pile-up', find: ['public sealed class PaymentsService(IMessageBus bus, IPaymentGateway gateway)'], html: '<p>When the provider is down, every checkout pays the full timeout before failing. Retries make it worse: three times the waiting, on a provider that is already struggling. Something must notice \u201Cit is down\u201D and stop calling.</p>' },
          { t: 'A compensation that can fail once and be lost', find: ['gateway.Refund(m.OrderId, m.Amount);'], html: '<p>The refund is attempted once. If it throws, the inbox has already recorded the message, so it will never be tried again. Compensations must eventually succeed.</p>' }
        ],
        questions: [
          ['Why exponential backoff, not a fixed 1-second retry?', '<p>A fixed short delay hammers a provider that is trying to recover; every client retries in lockstep. Growing delays (and in production, random jitter) spread the load. Three retries cap the extra wait at 1.4 seconds.</p>'],
          ['Which goes outside: retry or circuit breaker?', '<p>Here retry is outside: each attempt counts as a call for the breaker, and once it opens, the <code>BrokenCircuitException</code> is not transient, so the retries stop at once. With the breaker outside, one checkout\u2019s four attempts would count as a single failure and the circuit would open much later. A test pins the resulting behavior: three calls, three sleeps, then fail fast.</p>'],
          ['What made the 22:30 hotfix charge customers twice?', '<p>Retrying a non-idempotent operation. The provider charged the card, the answer was lost, and the retry was a new charge. The fix is not \u201Cfewer retries\u201D but an idempotency key (the order id): the provider returns the first transaction for a repeated request.</p>']
        ]
      },
      design: {
        intro: '<p>Two generic policies in <code>Northwind.Resilience</code>, combined by a decorator around the gateway. Payments catches what remains and answers <code>PaymentUnavailable</code>; the saga fails fast with an honest message. Refunds wait in a list and are retried on every processing round.</p>',
        figures: [{ title: 'Policies around the payment provider', w: 910, h: 440, svg: s6, parts: {
          chain: ['Decorator chain', 'PaymentsService still depends on IPaymentGateway; the policies are added from outside, in the composition root.'],
          retry: ['RetryPolicy', 'Retries only what may succeed next time. The sleep function is injected.'],
          breaker: ['CircuitBreaker', 'Counts consecutive failures. Reads time through an injected function.'],
          states: ['Breaker states', 'Closed lets calls through; Open fails fast; HalfOpen lets exactly one trial through.'],
          safe: ['Idempotency', 'The condition that makes retries safe.'] } }],
        decisions: [
          ['Is a declined card a failure for the breaker?', '<p>No. It is a successful call with a business answer. Counting declines would open the circuit on a busy day full of expired cards. Only technical failures count.</p>'],
          ['What does the customer see when the circuit is open?', '<p>A quick, honest rejection instead of a long wait. An alternative fallback is to queue the order and charge later; that is a product decision with its own risks (stock held for hours). Ask before building it.</p>'],
          ['Why a list of pending refunds and not a retry loop?', '<p>A loop blocks the service while the provider is down. A pending list is retried on the next round, survives the breaker being open, and keeps the order of refunds. In production it would be a table, and an alert if it grows.</p>']
        ],
        hints: ['<p>Make the breaker\u2019s state a computed property: Open becomes HalfOpen simply because enough time has passed. No timers needed.</p>']
      },
      refactor: {
        intro: '<p>Build and test the policies in isolation first; they have no Northwind dependencies and their tests are pure.</p>',
        steps: [
          'Create <code>Northwind.Resilience</code> with <code>RetryPolicy</code> and <code>CircuitBreaker</code>. Make the policy tests pass.',
          'Add <code>PaymentGatewayException</code> with <code>IsTransient</code>; make the sandbox fail on demand and charge idempotently.',
          'Write <code>ResilientPaymentGateway</code> as a decorator; wire it in <code>ShopService</code> with the shop clock and an injected sleep.',
          'Add the <code>PaymentUnavailable</code> reply and its saga transition.',
          'Keep refunds in a pending list in Payments and retry them on every processing round.'
        ],
        mistakes: [
          '<code>Thread.Sleep</code> inside the retry policy: the tests take seconds and cannot check the delays.',
          'Retrying every exception, including <code>BrokenCircuitException</code>: the breaker opens and the retries keep knocking.',
          'A half-open state that lets every waiting call through: the recovering provider gets a stampede.',
          'Resetting the failure count only on a timer, not on success: three failures spread over a day open the circuit.',
          'Recording the inbox id for a refund and dropping it on failure: Friday night\u2019s lost refunds again.'
        ],
        first: ['Northwind.Resilience/CircuitBreaker.cs', 'Northwind.Resilience/RetryPolicy.cs', 'Northwind.Payments/PaymentsService.cs', 'Northwind.Api/ShopService.cs']
      },
      tests: {
        intro: '<p>Half the spec tests the policies on their own (a fake clock and a list that records sleeps), half tests them in the shop with the sandbox\u2019s failure switches. Not one test waits for real time.</p>',
        run: '<p>The final regression suite has 58 tests across six sprints, and the last spec 12. All of them run in well under a second.</p>',
        challenge: '<p>Add jitter: <code>RetryPolicy</code> takes a <code>Func&lt;double&gt;</code> random source and multiplies each delay by a factor between 0.5 and 1.5. Write a test with a fixed random source that pins the delays.</p>'
      },
      reflect: {
        questions: [
          ['Walk through Friday night again with your code. What happens at 21:40, 22:05, 22:30 and 23:10?', '<p>21:40: timeouts are retried and most orders succeed. 22:05: after three failures the circuit opens and checkouts fail in milliseconds with a clear message, stock released. 22:30: no hotfix needed; retries are idempotent. 23:10: the next trial call closes the circuit, and pending refunds go through on the next round.</p>'],
          ['What would you monitor in production?', '<p>Circuit state changes, the number of pending refunds, the age of the oldest unpublished outbox message, sagas waiting past their deadline. Each one is a symptom you met in this project.</p>'],
          ['Looking back at six sprints: which decision made the later sprints possible?', '<p>Most students name the ports of sprint 1 (everything later is a new adapter or decorator) or the unit of work of sprint 2 (the outbox and the saga state are just more things saved in one commit). Both are right. Write your own answer down; it is the summary of this project.</p>']
        ],
        review: [
          { code: 'for (var i = 0; i < 3; i++)\n{\n    try { return gateway.Charge(id, amount); }\n    catch { Thread.Sleep(1000); }\n}', comment: '<p>Retries every exception (including bugs), sleeps for real, has no backoff, and returns nothing after the last attempt (does it compile?). It is the 22:30 hotfix. Extract a policy, retry only transient errors, inject the sleep.</p>' },
          { code: 'public CircuitState State { get; private set; }\n// a timer sets HalfOpen after 30 seconds', comment: '<p>Timers make tests slow and racy. Store when the circuit opened and compute the state from the injected clock.</p>' }
        ],
        rubric: ['All tests green, the whole suite in under a second.', 'No real sleeping or DateTime.Now in any policy.', 'I can explain why retry wraps the breaker here.', 'I added jitter with a test.'],
        next: '<p>You have finished the Labs. Go back to the project page and compare the first and last diagrams; then try the Microservices pages you have not used yet (Bulkhead, Dead Letter Queue) as extra sprints of your own.</p>'
      }
    })
  }));
})();
