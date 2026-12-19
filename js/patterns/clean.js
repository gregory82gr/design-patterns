(function () {
  const h = DPS.h;
  const AD = {
    prod: { repo: 'EfOrderRepository', gw: 'StripeGateway', driver: ': POST /orders', repoSub: 'EF Core \u2192 SQL', gwSub: 'Stripe API' },
    dapper: { repo: 'DapperOrderRepository', gw: 'StripeGateway', driver: ': POST /orders', repoSub: 'Dapper \u2192 SQL', gwSub: 'Stripe API' },
    test: { repo: 'InMemoryOrderRepository', gw: 'FakePaymentGateway', driver: ': xUnit test', repoSub: 'List<Order>', gwSub: 'records charges' }
  };

  DPS.registerPattern({
    id: 'clean',
    name: 'Clean / Onion Architecture',
    section: 'architectural',
    category: 'Application',
    tagline: 'Put the domain at the center and make every dependency point inward.',
    learn: {
      intro: {
        text: `<p>Clean Architecture (Robert C. Martin, 2012) and Onion Architecture (Jeffrey Palermo, 2008) are two names for the same core idea, which also underlies Hexagonal Architecture. Draw the application as <strong>concentric circles</strong>: the <strong>domain</strong> (entities and business rules) in the center, the <strong>application</strong> layer (use cases) around it, and everything technical (web framework, database, message brokers, external APIs) on the outside.</p><p>Then apply one rule, the <strong>Dependency Rule</strong>: <em>source code dependencies point only inward</em>. The domain references nothing. The application layer references only the domain. Infrastructure references the application and the domain. When a use case needs something from the outside, such as saving an order or charging a card, it does not call the database. It declares an <strong>interface</strong> (a port) such as <code>IOrderRepository</code>, and an outer class (<code>EfOrderRepository</code>) implements it. At runtime the call still goes outward, but the compile-time dependency points inward. That is the Dependency Inversion Principle applied to a whole application.</p><p>Compared with plain layering, only one arrow changed direction, but the consequences are large: the business rules compile and run without any database or web framework, so they can be tested in milliseconds; infrastructure can be replaced by writing a new adapter; and the most valuable code is protected from the most volatile code. The cost is more projects, interfaces and mapping, which is not worth it for simple CRUD.</p>`,
        idea: 'Keep business rules in the center with no outward dependencies; the outer layers implement interfaces the inner layers define.',
        how: ['Create a Domain project with entities and rules and no references.', 'Create an Application project with use cases that depends only on Domain and defines interfaces for what it needs (repositories, gateways, clock).', 'Implement those interfaces in an Infrastructure project.', 'Wire implementations to interfaces in the composition root (Program.cs) of the Web project.'],
        principles: ['Dependency Inversion', 'Dependency Rule', 'Stable Dependencies']
      },
      exampleTitle: 'Placing an order, with the core independent of EF Core and Stripe',
      problem: `<p>In the layered shop, <code>OrderService</code> uses EF Core entities and the Stripe SDK directly. Testing a pricing change needs a database and a Stripe sandbox. When the team wanted Dapper for performance, the business layer had to change. The rules that make the company money depend on the details that change most.</p>`,
      solution: `<p>Four projects. <code>Shop.Domain</code> holds <code>Order</code> and its rules. <code>Shop.Application</code> holds <code>PlaceOrderHandler</code> and the ports <code>IOrderRepository</code> and <code>IPaymentGateway</code>. <code>Shop.Infrastructure</code> holds <code>EfOrderRepository</code> and <code>StripeGateway</code>. <code>Shop.Web</code> maps the endpoint and registers which adapter implements which port. Changing to Dapper is a new class and one DI line; tests use in-memory fakes.</p>`,
      analogy: 'A power socket. Your laptop (the core) defines the plug it needs. Each country (infrastructure) provides an adapter to that plug. You travel by changing adapters, never by rewiring the laptop.',
      participants: [
        ['Domain (Order, OrderLine, Money)', 'Entities and business rules. No dependencies on anything else.'],
        ['Application (PlaceOrderHandler)', 'Use cases that orchestrate domain objects.'],
        ['Ports (IOrderRepository, IPaymentGateway)', 'Interfaces owned by the application, describing what it needs from outside.'],
        ['Adapters / Infrastructure (EfOrderRepository, StripeGateway)', 'Implement the ports with real technology.'],
        ['Composition root (Program.cs)', 'The one place that knows which adapter implements which port.']
      ],
      whenUse: [
        'Complex business rules that must be protected, tested and kept for years.',
        'Infrastructure is likely to change (database, payment provider, messaging).',
        'Several entry points (API, jobs, messages) share the same use cases.'
      ],
      whenNot: [
        'Simple CRUD over a database: the extra interfaces and mapping are ceremony.',
        'Prototypes and short-lived apps.',
        'The team treats every layer as mandatory pass-through: that creates abstraction without benefit.'
      ],
      dotnet: [
        'Typical solution: <code>Domain</code>, <code>Application</code>, <code>Infrastructure</code>, <code>Web</code> projects; references enforce the rule at compile time.',
        'Popular templates: Jason Taylor\u2019s and Ardalis\u2019 Clean Architecture templates (<code>dotnet new</code>).',
        'Register adapters in <code>Program.cs</code>: <code>builder.Services.AddScoped&lt;IOrderRepository, EfOrderRepository&gt;()</code>.',
        'Architecture tests (NetArchTest) can assert \u201CDomain has no dependency on Microsoft.EntityFrameworkCore\u201D.',
        'A pragmatic variant lets the Application use <code>DbContext</code> directly for queries while commands go through the domain.'
      ],
      pros: ['Business rules are testable without infrastructure.', 'Infrastructure is replaceable by writing an adapter.', 'Clear, enforceable dependency rule.'],
      cons: ['More projects, interfaces and mapping code.', 'Can feel heavy for simple features.', 'Teams may over-abstract (an interface for everything).'],
      related: ['hexagonal', 'layered', 'vertical-slice', 'repository', 'cqrs', 'adapter']
    },
    principle: {
      uml: {
        width: 760, height: 350,
        frames: [
          { x: 10, y: 10, w: 740, h: 330, label: 'Infrastructure & presentation (outer ring)' },
          { x: 190, y: 42, w: 380, h: 265, label: 'Application (use cases)' },
          { x: 280, y: 150, w: 200, h: 95, label: 'Domain' }
        ],
        nodes: [
          { id: 'controller', x: 25, y: 75, w: 150, title: 'Controller' },
          { id: 'usecase', x: 205, y: 75, w: 170, title: 'UseCase', methods: ['+ Handle(cmd)'] },
          { id: 'port', x: 395, y: 72, w: 160, kind: 'interface', stereo: 'port', title: 'IRepository' },
          { id: 'entity', x: 295, y: 178, w: 170, title: 'Entity', methods: ['+ business rules'] },
          { id: 'impl', x: 590, y: 75, w: 150, title: 'RepositoryImpl' },
          { id: 'db', x: 590, y: 200, w: 150, title: 'Database' }
        ],
        edges: [
          { id: 'c-u', from: 'controller', to: 'usecase', type: 'dep', label: 'calls' },
          { id: 'u-e', from: 'usecase', to: 'entity', type: 'dep' },
          { id: 'u-p', from: 'usecase', to: 'port', type: 'dep' },
          { id: 'i-p', from: 'impl', to: 'port', type: 'realize', label: 'implements' },
          { id: 'i-d', from: 'impl', to: 'db', type: 'dep' }
        ],
        notes: [{ x: 205, y: 262, w: 350, text: 'Dependency Rule: all arrows point inward.' }]
      },
      map: [['entity', 'Entity (domain)', 'Order'], ['usecase', 'Use case', 'PlaceOrderHandler'], ['port', 'Port (owned by the core)', 'IOrderRepository, IPaymentGateway'], ['impl', 'Adapter (outer ring)', 'EfOrderRepository, StripeGateway'], ['controller', 'Delivery mechanism', 'Minimal API endpoint']]
    },
    labIntro: 'Place an order and see the call go outward at runtime while every compile-time arrow points <b>inward</b>. Then switch the adapters to <b>Dapper</b> or to <b>test fakes</b>: the domain and the use case don\u2019t change at all. Try the empty order to see a rule enforced by the domain itself.',
    uml: {
      width: 900, height: 380,
      frames: [
        { x: 10, y: 8, w: 880, h: 365, label: 'Shop.Infrastructure + Shop.Web (outer)' },
        { x: 200, y: 38, w: 480, h: 305, label: 'Shop.Application' },
        { x: 215, y: 150, w: 230, h: 120, label: 'Shop.Domain' }
      ],
      nodes: [
        { id: 'endpoint', x: 25, y: 62, w: 165, title: 'Endpoint', methods: ['+ MapPost("/orders")'] },
        { id: 'fakes', x: 25, y: 250, w: 165, title: 'Test fakes', fields: ['InMemory*, Fake*'] },
        { id: 'handler', x: 215, y: 62, w: 230, title: 'PlaceOrderHandler', methods: ['+ Handle(cmd): OrderId'] },
        { id: 'irepo', x: 460, y: 62, w: 205, kind: 'interface', stereo: 'port', title: 'IOrderRepository', methods: ['+ Add(order)'] },
        { id: 'igw', x: 460, y: 250, w: 205, kind: 'interface', stereo: 'port', title: 'IPaymentGateway', methods: ['+ Charge(amount)'] },
        { id: 'order', x: 225, y: 178, w: 195, title: 'Order', methods: ['+ Create(lines)', '+ Total'] },
        { id: 'ef', x: 700, y: 62, w: 185, title: 'EfOrderRepository' },
        { id: 'dapper', x: 700, y: 140, w: 185, title: 'DapperOrderRepository' },
        { id: 'stripe', x: 700, y: 262, w: 185, title: 'StripeGateway' }
      ],
      edges: [
        { id: 'e-end', from: 'endpoint', to: 'handler', type: 'dep' },
        { id: 'e-order', from: 'handler', to: 'order', type: 'dep', label: 'creates' },
        { id: 'e-irepo', from: 'handler', to: 'irepo', type: 'dep' },
        { id: 'e-igw', from: 'handler', to: 'igw', type: 'dep', via: [[432, 282]] },
        { id: 'r-ef', from: 'ef', to: 'irepo', type: 'realize' },
        { id: 'r-dapper', from: 'dapper', to: 'irepo', type: 'realize', via: [[690, 154], [690, 112]] },
        { id: 'r-stripe', from: 'stripe', to: 'igw', type: 'realize' },
        { id: 'e-fakes', from: 'fakes', to: 'handler', type: 'dep', dashed: true, label: 'tests', via: [[107, 140], [240, 140]] }
      ]
    },
    umlHighlight: st => ({ dim: st.ad === 'test' ? ['endpoint', 'ef', 'dapper', 'stripe'] : st.ad === 'dapper' ? ['ef', 'fakes'] : ['dapper', 'fakes'] }),
    initState: () => ({ ad: 'prod', orders: 0, charged: 0, err: false }),
    layoutStates: [{ ad: 'test', orders: 3, charged: 3, err: true }, { ad: 'dapper' }],
    code: st => `
// ===== Shop.Domain: references NOTHING ===== // @domain
public sealed class Order // @order
{
    public OrderId Id { get; } = OrderId.New(); // @order
    public IReadOnlyList<OrderLine> Lines { get; } // @order
    public Money Total => Money.Sum(Lines.Select(l => l.Price * l.Quantity)); // @order-total
    private Order(IReadOnlyList<OrderLine> lines) => Lines = lines; // @order
    public static Order Create(IReadOnlyList<OrderLine> lines) => // the rule lives in the domain // @order-create
        lines.Count == 0 ? throw new DomainException("An order needs at least one line.") : new Order(lines); // @order-create
}

// ===== Shop.Application: references Shop.Domain only ===== // @app
public interface IOrderRepository { Task Add(Order order, CancellationToken ct); } // a port the CORE owns // @irepo
public interface IPaymentGateway { Task Charge(Money amount, CancellationToken ct); } // @igw
public sealed record PlaceOrder(Guid CustomerId, IReadOnlyList<OrderLine> Lines); // @cmd

public sealed class PlaceOrderHandler(IOrderRepository orders, IPaymentGateway payments) // @handler
{
    public async Task<OrderId> Handle(PlaceOrder cmd, CancellationToken ct) // @handler
    {
        var order = Order.Create(cmd.Lines); // domain rules // @h-create
        await payments.Charge(order.Total, ct); // runtime call goes OUT, compile-time arrow points IN // @h-charge
        await orders.Add(order, ct); // @h-save
        return order.Id; // @h-save
    }
}

// ===== Shop.Infrastructure: references Application + Domain ===== // @infra
public sealed class EfOrderRepository(ShopDbContext db) : IOrderRepository // @ef
{ public async Task Add(Order o, CancellationToken ct) { db.Orders.Add(o); await db.SaveChangesAsync(ct); } } // @ef
public sealed class DapperOrderRepository(DbConnection cn) : IOrderRepository // @dapper
{ public Task Add(Order o, CancellationToken ct) => cn.ExecuteAsync("INSERT INTO Orders ...", OrderRow.From(o)); } // @dapper
public sealed class StripeGateway(StripeClient stripe) : IPaymentGateway { /* calls Stripe */ } // @stripe

// ===== Shop.Web: the composition root ===== // @web
builder.Services.AddScoped<IOrderRepository, ${st.ad === 'dapper' ? 'DapperOrderRepository' : 'EfOrderRepository'}>(); // the ONLY line that picks the adapter // @di
builder.Services.AddScoped<IPaymentGateway, StripeGateway>(); // @di
app.MapPost("/orders", (PlaceOrder cmd, PlaceOrderHandler h, CancellationToken ct) => h.Handle(cmd, ct)); // @endpoint

// ===== Tests: no database, no Stripe ===== // @test
var handler = new PlaceOrderHandler(new InMemoryOrderRepository(), new FakePaymentGateway()); // @test
var id = await handler.Handle(new(customerId, [new("SKU-1", 2, 10m)]), default); // @test-run`,
    runtime: st => {
      const a = AD[st.ad];
      return {
        width: 790, height: 330,
        objects: [
          { id: 'driver', x: 15, y: 75, w: 160, label: a.driver, sub: st.ad === 'test' ? 'no web host' : 'Minimal API', round: true },
          { id: 'handler', x: 200, y: 72, w: 175, label: ': PlaceOrderHandler', sub: 'use case', cls: 'core' },
          { id: 'irepo', x: 415, y: 72, w: 180, label: '\u00ABport\u00BB IOrderRepository', sub: 'owned by the core' },
          { id: 'igw', x: 415, y: 255, w: 180, label: '\u00ABport\u00BB IPaymentGateway', sub: 'owned by the core' },
          { id: 'order', x: 300, y: 172, w: 195, label: ': Order', sub: st.err ? 'rule: needs a line' : 'rules + Total', cls: st.err ? 'err' : '' },
          { id: 'repo', x: 620, y: 72, w: 160, label: ': ' + a.repo.replace('OrderRepository', 'Repo'), sub: `${a.repoSub} \u00B7 ${st.orders}` },
          { id: 'gw', x: 620, y: 255, w: 160, label: ': ' + a.gw.replace('PaymentGateway', 'Gateway'), sub: `${a.gwSub} \u00B7 ${st.charged}` }
        ],
        links: [
          { id: 'l-driver', from: 'driver', to: 'handler', type: 'dep' },
          { id: 'l-order', from: 'handler', to: 'order', type: 'dep' },
          { id: 'l-irepo', from: 'handler', to: 'irepo', type: 'dep' },
          { id: 'l-igw', from: 'handler', to: 'igw', type: 'dep', via: [[230, 278]] },
          { id: 'l-repo', from: 'repo', to: 'irepo', type: 'realize' },
          { id: 'l-gw', from: 'gw', to: 'igw', type: 'realize' }
        ],
        frames: [
          { x: 5, y: 5, w: 780, h: 320, label: 'Infrastructure & Web' },
          { x: 190, y: 40, w: 415, h: 275, label: 'Application' },
          { x: 290, y: 142, w: 215, h: 98, label: 'Domain' }
        ]
      };
    },
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Adapters' },
        ...[['prod', 'EF Core + Stripe'], ['dapper', 'Dapper + Stripe'], ['test', 'Test fakes']].map(([k, l]) => h('button', { class: 'seg-btn', 'data-k': k, role: 'radio', onclick: () => api.run('adapters', k) }, l)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Adapters plugged in'), seg),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('place', true) }, 'Place an order'),
          h('button', { class: 'btn', onclick: () => api.run('place', false) }, 'Place an empty order')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.ad; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      adapters: (st, k) => {
        if (k === st.ad) return [{ text: 'Those adapters are already plugged in.', lines: [] }];
        const a = AD[k];
        const what = k === 'test'
          ? 'The test constructs the handler with <code>InMemoryOrderRepository</code> and <code>FakePaymentGateway</code>. No web host, no database, no Stripe.'
          : `One line in <code>Program.cs</code> now maps <code>IOrderRepository</code> to <code>${a.repo}</code>${k === 'dapper' ? ', a new class in Shop.Infrastructure' : ''}.`;
        return [
          { text: what, lines: k === 'test' ? ['test'] : ['di', k === 'dapper' ? 'dapper' : 'ef'], uml: { nodes: k === 'test' ? ['fakes', 'handler'] : [k === 'dapper' ? 'dapper' : 'ef', 'irepo'], edges: k === 'test' ? ['e-fakes'] : [k === 'dapper' ? 'r-dapper' : 'r-ef'] },
            rt: { objects: ['repo', 'gw', 'driver'] }, after: x => { x.ad = k; x.orders = 0; x.charged = 0; x.err = false; } },
          { text: 'Compare what had to change: Shop.Domain <b>0 lines</b>, Shop.Application <b>0 lines</b>. The arrows from the adapters point inward, so the core never knew which adapter it was using.', lines: ['domain', 'app'],
            uml: { nodes: ['handler', 'order', 'irepo', 'igw'] }, rt: { objects: ['handler', 'order', 'irepo', 'igw'] },
            log: { text: `Adapters: ${a.repo} + ${a.gw}. Changed: ${k === 'test' ? 'test project only' : k === 'dapper' ? 'Infrastructure (+1 class), Program.cs (1 line)' : 'Program.cs (1 line)'}; Domain and Application unchanged`, kind: 'ok' } }
        ];
      },
      place: (st, valid) => {
        const a = AD[st.ad];
        const steps = [
          { text: st.ad === 'test' ? 'The test calls <code>handler.Handle(cmd)</code> directly.' : 'The endpoint binds the JSON body to a <code>PlaceOrder</code> command and calls the handler. The web layer is only a delivery mechanism.',
            lines: st.ad === 'test' ? ['test-run'] : ['endpoint'], uml: { nodes: [st.ad === 'test' ? 'fakes' : 'endpoint', 'handler'], edges: [st.ad === 'test' ? 'e-fakes' : 'e-end'] }, rt: { objects: ['driver', 'handler'], links: ['l-driver'] },
            msg: { from: 'driver', to: 'handler', label: valid ? 'Handle(2 \u00D7 SKU-1)' : 'Handle(no lines)' }, after: x => { x.err = false; } },
          { text: 'The use case asks the domain to create the order. <code>Order.Create</code> enforces the rule \u201Can order needs at least one line\u201D, whoever the caller is.', lines: ['h-create', 'order-create'],
            uml: { nodes: ['handler', 'order'], edges: ['e-order'] }, rt: { objects: ['handler', 'order'], links: ['l-order'] }, msg: { kind: 'create', from: 'handler', to: 'order', label: 'Order.Create(lines)' } }
        ];
        if (!valid) {
          steps.push({ text: 'The domain throws <code>DomainException</code>. Nothing was charged or saved, and this rule was checked without touching any infrastructure.', lines: ['order-create'],
            uml: { nodes: ['order'] }, rt: { objects: ['order', 'handler'] }, msg: { kind: 'err', from: 'order', to: 'handler', label: 'DomainException' }, after: x => { x.err = true; },
            log: { text: 'DomainException: An order needs at least one line. (0 charges, 0 saves)', kind: 'err' } });
          return steps;
        }
        steps.push(
          { text: `The handler charges the total through <code>IPaymentGateway</code>, an interface declared in Shop.Application. At runtime the call reaches <code>${a.gw}</code>, but the handler\u2019s code only knows the port.`, lines: ['h-charge', 'igw', st.ad === 'test' ? 'test' : 'stripe'],
            uml: { nodes: ['handler', 'igw', st.ad === 'test' ? 'fakes' : 'stripe'], edges: ['e-igw', 'r-stripe'] }, rt: { objects: ['handler', 'igw', 'gw'], links: ['l-igw', 'l-gw'] },
            msg: [{ from: 'handler', to: 'igw', label: 'Charge(\u20AC20.00)' }, { from: 'igw', to: 'gw', label: 'dispatch' }], after: x => { x.charged++; } },
          { text: `Then it saves through <code>IOrderRepository</code>; the plugged-in adapter is <code>${a.repo}</code>.`, lines: ['h-save', 'irepo', st.ad === 'test' ? 'test' : st.ad === 'dapper' ? 'dapper' : 'ef'],
            uml: { nodes: ['handler', 'irepo', st.ad === 'test' ? 'fakes' : st.ad === 'dapper' ? 'dapper' : 'ef'], edges: ['e-irepo', st.ad === 'dapper' ? 'r-dapper' : 'r-ef'] }, rt: { objects: ['handler', 'irepo', 'repo'], links: ['l-irepo', 'l-repo'] },
            msg: [{ from: 'handler', to: 'irepo', label: 'Add(order)' }, { from: 'irepo', to: 'repo', label: 'dispatch' }], after: x => { x.orders++; } },
          { text: 'The id goes back to the caller. Runtime flow: inside \u2192 outside. Source dependencies: outside \u2192 inside. That inversion is the whole architecture.', lines: ['h-save'],
            uml: { nodes: ['handler'] }, rt: { objects: ['handler', 'driver'], links: ['l-driver'] }, msg: { kind: 'return', from: 'handler', to: 'driver', label: 'OrderId' },
            log: { text: `Order placed via ${a.repo} + ${a.gw}${st.ad === 'test' ? ' in 3 ms, no infrastructure' : ''}`, kind: 'ok' } }
        );
        return steps;
      }
    },
    quiz: [
      { q: 'What does the Dependency Rule say?', options: ['Outer layers may never call the inner layers', 'Source dependencies point only inward, to the domain', 'Every class must have an interface', 'Dependencies point outward, toward the database'], answer: 1, explain: 'Inner circles know nothing about outer ones.' },
      { q: 'Who owns the IOrderRepository interface?', options: ['The Infrastructure project', 'The Application (core), which needs it', 'The Web (API) project', 'A shared Contracts project used by all'], answer: 1, explain: 'The core declares what it needs; infrastructure implements it. That is Dependency Inversion.' },
      { q: 'At runtime the handler calls the database adapter. Doesn\u2019t that break the rule?', options: ['Yes: runtime calls must also point inward', 'No: the rule is about compile-time dependencies', 'Only if the adapter is in the same project', 'Yes, unless the call is asynchronous'], answer: 1, explain: 'Control flows outward, the source dependency points inward.' },
      { q: 'Where does the code that picks EfOrderRepository for IOrderRepository live?', options: ['In the domain entities', 'In the use case handler', 'In the composition root (Program.cs)', 'In the Infrastructure project\'s repository'], answer: 2, explain: 'Only the outermost layer knows all concrete types.' },
      { q: 'When is Clean Architecture probably overkill?', options: ['Complex domains', 'Simple CRUD apps and prototypes', 'Long-lived systems', 'Systems with many integrations'], answer: 1, explain: 'The extra interfaces and mapping pay off only when the rules are worth protecting.' },
      { q: 'How do Clean and Onion Architecture relate?', options: ['Opposites: Onion points outward, Clean inward', 'Variations of one idea: domain at the center', 'Onion is for microservices and Clean for monoliths', 'Clean is Onion plus a database ring at the center'], answer: 1, explain: 'Palermo (2008) and Martin (2012) describe the same structure with different names.' }
    ]
  });
})();
