(function () {
  const h = DPS.h;

  DPS.registerPattern({
    id: 'layered',
    name: 'Layered (N-tier)',
    section: 'architectural',
    category: 'Application',
    tagline: 'Stack the application in layers, each using only the layer below it.',
    learn: {
      intro: {
        text: `<p>The Layered architecture is the most common way to organize a business application, and the starting point for most of the others. Code is split into horizontal <strong>layers</strong>, each with one kind of responsibility, stacked on top of each other. The classic three are:</p><ul><li><strong>Presentation</strong>: controllers, pages, API endpoints. Turns user or HTTP input into calls.</li><li><strong>Business logic</strong> (domain or service layer): the rules of the business, such as pricing, validation and workflows.</li><li><strong>Data access</strong>: repositories, ORM mappings, SQL. Talks to the database.</li></ul><p>The rule is that a layer may only call the layer <strong>below</strong> it, never the one above. In <em>strict</em> layering each layer calls only the next one down; in <em>relaxed</em> layering it may skip layers. The idea is old: Dijkstra\u2019s THE operating system (1968) was built as layers, network stacks (OSI, TCP/IP) are layers, and POSA (1996) documented Layers as an architectural pattern. In .NET it often appears as separate projects (<code>Web</code>, <code>BLL</code>, <code>DAL</code>) with project references pointing down.</p><p>Layering gives clear places for code and lets teams work on different layers. Its weakness is the <strong>direction of dependencies</strong>: because business logic sits <em>above</em> data access, it depends on it. Database types and ORM details leak upward, and changing the data technology ripples into the business layer. Clean, Onion and Hexagonal architectures keep the layers but <em>invert</em> that one dependency.</p>`,
        idea: 'Group code into horizontal layers by technical responsibility, and let each layer depend only on the layers beneath it.',
        how: ['Decide the layers: usually presentation, business logic and data access.', 'Put each layer in its own folder or project and allow references only downward.', 'Pass data between layers as DTOs or entities, keeping UI concerns out of lower layers.', 'Decide whether layering is strict (no skipping) or relaxed, and enforce it with project references or architecture tests.'],
        principles: ['Separation of concerns', 'Abstraction levels', 'Information hiding']
      },
      exampleTitle: 'Placing an order in a three-layer web shop',
      problem: `<p>A web shop started as a few controllers with SQL inside. Pricing rules are copied into the checkout controller, the admin controller and a nightly job; table names appear in dozens of files. Nobody knows where a new rule should go.</p>`,
      solution: `<p>Three projects. <code>Shop.Web</code> has <code>OrdersController</code>, which only maps HTTP to calls. <code>Shop.Business</code> has <code>OrderService</code> and <code>PricingRules</code>. <code>Shop.Data</code> has <code>OrderRepository</code>, the EF Core <code>ShopDbContext</code> and the entity classes. Web references Business, Business references Data. Every pricing question has one home.</p>`,
      analogy: 'A restaurant: waiters (presentation) talk to guests, cooks (business) prepare dishes, the storeroom staff (data) fetch ingredients. A waiter doesn\u2019t raid the storeroom, and the storeroom doesn\u2019t talk to guests.',
      participants: [
        ['Presentation layer (OrdersController)', 'Receives input and returns responses; no business rules.'],
        ['Business layer (OrderService, PricingRules)', 'Implements use cases and rules.'],
        ['Data access layer (OrderRepository, ShopDbContext, OrderEntity)', 'Reads and writes persistent data.'],
        ['Database', 'The storage itself, outside the code.']
      ],
      whenUse: [
        'Typical CRUD-heavy business applications with moderate logic.',
        'Teams new to architecture who need simple, widely understood rules.',
        'You want a quick, conventional structure and the data technology is unlikely to change.'
      ],
      whenNot: [
        'The domain is complex and must be protected from infrastructure: use Clean or Hexagonal.',
        'Features change across all layers at once and the layers add only pass-through code: consider Vertical Slice.',
        'You need to test business rules without a database: the downward dependency makes this hard.'
      ],
      dotnet: [
        'Separate class library projects with project references only downward (<code>Web \u2192 Business \u2192 Data</code>).',
        'Enforce the rules with NetArchTest or ArchUnitNET tests, e.g. \u201CBusiness must not reference Web\u201D.',
        'EF Core entities in the data layer often leak upward; mapping to business models adds code but reduces coupling.',
        '<code>IQueryable</code> returned from repositories is a common leak of data concerns into upper layers.'
      ],
      pros: ['Simple and universally understood.', 'Clear location for each kind of code.', 'Layers can be developed and replaced (in theory) independently.'],
      cons: ['Business logic depends on data access, so DB details leak upward.', 'Many pass-through methods (controller \u2192 service \u2192 repository) for simple features.', 'A feature change often touches every layer.'],
      related: ['clean', 'hexagonal', 'vertical-slice', 'repository', 'mvc', 'facade']
    },
    principle: {
      uml: {
        width: 620, height: 340,
        nodes: [
          { id: 'pres', x: 160, y: 20, w: 300, stereo: 'layer', title: 'Presentation', fields: ['controllers, pages, endpoints'] },
          { id: 'biz', x: 160, y: 110, w: 300, stereo: 'layer', title: 'Business logic', fields: ['services, rules, workflows'] },
          { id: 'data', x: 160, y: 200, w: 300, stereo: 'layer', title: 'Data access', fields: ['repositories, ORM, SQL'] },
          { id: 'db', x: 210, y: 290, w: 200, title: 'Database' }
        ],
        edges: [
          { id: 'd1', from: 'pres', to: 'biz', type: 'dep', label: 'depends on' },
          { id: 'd2', from: 'biz', to: 'data', type: 'dep', label: 'depends on' },
          { id: 'd3', from: 'data', to: 'db', type: 'dep' },
          { id: 'skip', from: 'pres', to: 'data', type: 'dep', dashed: true, label: 'relaxed only', via: [[500, 48], [500, 228]] }
        ],
        notes: [{ x: 10, y: 20, w: 135, text: 'Calls go down.' }, { x: 470, y: 290, w: 140, text: 'Results go up.' }]
      },
      map: [['pres', 'Presentation', 'OrdersController (Shop.Web)'], ['biz', 'Business logic', 'OrderService, PricingRules (Shop.Business)'], ['data', 'Data access', 'OrderRepository, ShopDbContext (Shop.Data)'], ['db', 'Database', 'SQL Server']]
    },
    labIntro: 'Place an order and watch it travel down the layers and back. Then try two things layered code is known for: a controller that <b>skips</b> the business layer, and <b>replacing EF Core with Dapper</b>, which ripples upward because the business layer depends on the data layer.',
    uml: {
      width: 880, height: 360,
      frames: [
        { x: 10, y: 8, w: 860, h: 92, label: 'Shop.Web (presentation)' },
        { x: 10, y: 110, w: 860, h: 100, label: 'Shop.Business' },
        { x: 10, y: 220, w: 860, h: 132, label: 'Shop.Data' }
      ],
      nodes: [
        { id: 'ctrl', x: 30, y: 35, w: 270, title: 'OrdersController', methods: ['+ Place(dto): IActionResult'] },
        { id: 'dto', x: 360, y: 35, w: 200, title: 'PlaceOrderDto', fields: ['CustomerId, Lines'] },
        { id: 'home', x: 620, y: 35, w: 230, title: 'HomeController', methods: ['+ TopProducts()'] },
        { id: 'svc', x: 30, y: 137, w: 270, title: 'OrderService', methods: ['+ PlaceOrder(dto): int'] },
        { id: 'pricing', x: 360, y: 137, w: 200, title: 'PricingRules', methods: ['+ Total(lines)'] },
        { id: 'repo', x: 30, y: 250, w: 270, title: 'OrderRepository', methods: ['+ Add(OrderEntity)', '+ Products: IQueryable'] },
        { id: 'entity', x: 360, y: 250, w: 200, stereo: 'EF entity', title: 'OrderEntity', fields: ['[Table] Id, Total, Lines'] },
        { id: 'dbctx', x: 620, y: 250, w: 230, title: 'ShopDbContext : DbContext' }
      ],
      edges: [
        { id: 'e-ctrl', from: 'ctrl', to: 'svc', type: 'assoc' },
        { id: 'e-dto', from: 'ctrl', to: 'dto', type: 'dep' },
        { id: 'e-pricing', from: 'svc', to: 'pricing', type: 'assoc' },
        { id: 'e-repo', from: 'svc', to: 'repo', type: 'assoc' },
        { id: 'e-leak', from: 'svc', to: 'entity', type: 'dep', label: 'uses DAL type', via: [[325, 163], [325, 282]] },
        { id: 'e-entity', from: 'repo', to: 'entity', type: 'dep', via: [[165, 340], [460, 340]] },
        { id: 'e-db', from: 'repo', to: 'dbctx', type: 'assoc', via: [[310, 300], [600, 300], [600, 264]] },
        { id: 'e-skip', from: 'home', to: 'repo', type: 'dep', dashed: true, label: 'skips business', via: [[735, 232], [240, 232]] }
      ]
    },
    umlHighlight: () => ({ dim: [] }),
    initState: () => ({ tech: 'EF Core', orders: 0, broken: [] }),
    layoutStates: [{ tech: 'Dapper', broken: ['service', 'home', 'repo'] }],
    code: st => `
// ===== Shop.Web (references Shop.Business) ===== // @web
[ApiController, Route("orders")] // @ctrl
public sealed class OrdersController(OrderService orders) : ControllerBase // @ctrl
{
    [HttpPost] public async Task<IActionResult> Place(PlaceOrderDto dto) // @ctrl-place
        => Ok(new { id = await orders.PlaceOrder(dto) }); // @ctrl-place
}

// Relaxed layering: the web layer reaches into Shop.Data directly // @home
public sealed class HomeController(OrderRepository repo) : Controller // @home
{
    public IActionResult TopProducts() => View(repo.Products // IQueryable from the DAL // @home-q
        .OrderByDescending(p => p.Sales).Take(5).ToList()); // forgets "hide discontinued" // @home-q
}

// ===== Shop.Business (references Shop.Data) ===== // @biz
public sealed class OrderService(OrderRepository repo, PricingRules pricing) // @svc
{
    public async Task<int> PlaceOrder(PlaceOrderDto dto) // @svc-place
    {
        var order = new OrderEntity // an EF Core entity from Shop.Data // @svc-entity
        { CustomerId = dto.CustomerId, Lines = dto.Lines.Select(l => new OrderLineEntity(l.Sku, l.Qty)).ToList() }; // @svc-entity
        order.Total = pricing.Total(order.Lines); // business rule // @svc-price
        if (order.Total <= 0) throw new ValidationException("Empty order"); // @svc-price
        await repo.Add(order); // @svc-save
        return order.Id; // @svc-save
    }
}
public sealed class PricingRules { public decimal Total(IEnumerable<OrderLineEntity> lines) => /* prices, VAT, discounts */ 0; } // @pricing

// ===== Shop.Data (${st.tech}) ===== // @data
[Table("Orders")] public class OrderEntity { public int Id { get; set; } public decimal Total { get; set; } public List<OrderLineEntity> Lines { get; set; } = []; /* ... */ } // @entity
public sealed class OrderRepository(ShopDbContext db) // @repo
{
    public async Task Add(OrderEntity o) { db.Orders.Add(o); await db.SaveChangesAsync(); } // @repo-add
    public IQueryable<ProductEntity> Products => db.Products; // leaks EF to callers // @repo-q
}`,
    runtime: st => {
      const bad = id => st.broken.includes(id) ? 'err' : '';
      return {
        width: 790, height: 375,
        objects: [
          { id: 'client', x: 10, y: 40, w: 150, label: ': Client', sub: 'HTTP', round: true },
          { id: 'controller', x: 195, y: 38, w: 220, label: ': OrdersController', sub: 'maps HTTP', cls: bad('controller') },
          { id: 'home', x: 520, y: 38, w: 220, label: ': HomeController', sub: 'relaxed layering', cls: bad('home') || 'ghost' },
          { id: 'service', x: 195, y: 134, w: 220, label: ': OrderService', sub: 'use case', cls: bad('service') || 'core' },
          { id: 'pricing', x: 520, y: 134, w: 220, label: ': PricingRules', sub: 'VAT, discounts' },
          { id: 'repo', x: 195, y: 230, w: 220, label: ': OrderRepository', sub: st.tech, cls: bad('repo') },
          { id: 'ef', x: 520, y: 230, w: 220, label: st.tech === 'EF Core' ? ': ShopDbContext' : ': DbConnection', sub: st.tech },
          { id: 'db', x: 195, y: 318, w: 220, label: ': SQL Server', sub: `orders: ${st.orders}`, round: true }
        ],
        links: [
          { id: 'l-client', from: 'client', to: 'controller', type: 'dep' },
          { id: 'l-svc', from: 'controller', to: 'service', type: 'dep' },
          { id: 'l-pricing', from: 'service', to: 'pricing', type: 'dep' },
          { id: 'l-repo', from: 'service', to: 'repo', type: 'dep' },
          { id: 'l-ef', from: 'repo', to: 'ef', type: 'dep' },
          { id: 'l-db', from: 'repo', to: 'db', type: 'dep' },
          { id: 'l-skip', from: 'home', to: 'repo', type: 'dep', dashed: true, via: [[765, 61], [765, 196], [380, 196]] }
        ],
        frames: [
          { x: 180, y: 8, w: 605, h: 88, label: 'Presentation' },
          { x: 180, y: 104, w: 605, h: 88, label: 'Business' },
          { x: 180, y: 200, w: 605, h: 88, label: 'Data access' }
        ]
      };
    },
    controls: api => h('div', { class: 'ctl-row' },
      h('div', { class: 'ctl ctl-actions' },
        h('button', { class: 'btn btn-primary', onclick: () => api.run('place') }, 'Place an order'),
        h('button', { class: 'btn', onclick: () => api.run('skip') }, 'Skip a layer'),
        h('button', { class: 'btn', onclick: () => api.run('swap') }, 'Replace EF Core with Dapper'))),
    updateControls: () => {},
    actions: {
      place: st => [
        { text: 'The client posts an order. The presentation layer only maps HTTP to a call on the layer below.', lines: ['ctrl', 'ctrl-place'], uml: { nodes: ['ctrl', 'dto'], edges: ['e-dto'] },
          rt: { objects: ['client', 'controller'], links: ['l-client'] }, msg: { from: 'client', to: 'controller', label: 'POST /orders' }, after: x => { x.broken = []; } },
        { text: 'Down one layer: <code>OrderService.PlaceOrder(dto)</code> runs the use case.', lines: ['svc', 'svc-place'], uml: { nodes: ['ctrl', 'svc'], edges: ['e-ctrl'] },
          rt: { objects: ['controller', 'service'], links: ['l-svc'] }, msg: { from: 'controller', to: 'service', label: 'PlaceOrder(dto)' } },
        { text: 'The business layer builds the order and applies the pricing rules. Notice it builds an <code>OrderEntity</code>, a class from the data layer: business code already knows about persistence types.', lines: ['svc-entity', 'svc-price', 'pricing'],
          uml: { nodes: ['svc', 'pricing', 'entity'], edges: ['e-pricing', 'e-leak'] }, rt: { objects: ['service', 'pricing'], links: ['l-pricing'] }, msg: { from: 'service', to: 'pricing', label: 'Total(lines)' } },
        { text: 'Down again: the repository saves through EF Core.', lines: ['svc-save', 'repo-add'], uml: { nodes: ['svc', 'repo', 'dbctx'], edges: ['e-repo', 'e-db'] },
          rt: { objects: ['service', 'repo', 'ef'], links: ['l-repo', 'l-ef'] }, msg: [{ from: 'service', to: 'repo', label: 'Add(order)' }, { from: 'repo', to: 'ef', label: 'SaveChanges()' }] },
        { text: 'The database stores the row.', lines: ['repo-add'], uml: { nodes: ['repo'] }, rt: { objects: ['repo', 'db'], links: ['l-db'] }, msg: { from: 'repo', to: 'db', label: 'INSERT Orders' }, after: x => { x.orders++; } },
        { text: 'The id travels back up through each layer to the client. Calls went strictly downward; results came back upward.', lines: ['svc-save', 'ctrl-place'], uml: { nodes: ['ctrl', 'svc'] },
          rt: { objects: ['service', 'controller', 'client'], links: ['l-svc', 'l-client'] }, msg: [{ kind: 'return', from: 'service', to: 'controller', label: 'id' }, { kind: 'return', from: 'controller', to: 'client', label: '200 { id }' }], log: { text: 'Order placed through Presentation \u2192 Business \u2192 Data', kind: 'ok' } }
      ],
      skip: st => [
        { text: '<code>HomeController.TopProducts</code> is in the presentation layer, but it takes <code>OrderRepository</code> directly. With <em>relaxed</em> layering this compiles.', lines: ['home'], uml: { nodes: ['home', 'repo'], edges: ['e-skip'] },
          rt: { objects: ['client', 'home'] }, msg: { from: 'client', to: 'home', label: 'GET /home/top' }, after: x => { x.broken = []; } },
        { text: 'It queries <code>repo.Products</code>, an <code>IQueryable</code> from EF Core, bypassing the business layer entirely.', lines: ['home-q', 'repo-q'], uml: { nodes: ['home', 'repo', 'dbctx'], edges: ['e-skip', 'e-db'] },
          rt: { objects: ['home', 'repo', 'db'], links: ['l-skip', 'l-db'] }, msg: [{ from: 'home', to: 'repo', label: 'Products.Take(5)' }, { from: 'repo', to: 'db', label: 'SELECT TOP 5' }] },
        { text: 'The business rule \u201Chide discontinued products\u201D lives in the business layer, which was skipped. The home page now shows a product you can\u2019t buy. Layer skipping looks harmless but bypasses rules.', lines: ['home-q'],
          uml: { nodes: ['home', 'svc'] }, rt: { objects: ['home', 'service'] }, msg: { kind: 'err', from: 'repo', to: 'home', label: 'incl. discontinued' }, after: x => { x.broken = ['home']; },
          log: { text: 'Top products include a discontinued item: the business rule was bypassed', kind: 'err' } }
      ],
      swap: st => {
        const to = st.tech === 'EF Core' ? 'Dapper' : 'EF Core';
        return [
          { text: `The team replaces ${st.tech} with ${to} for performance. The data layer changes, as expected: the repository is rewritten.`, lines: ['data', 'repo', 'repo-add'],
            uml: { nodes: ['repo', 'dbctx'] }, rt: { objects: ['repo', 'ef'] }, after: x => { x.tech = to; x.broken = ['repo']; } },
          { text: '<code>Products</code> returned an <code>IQueryable</code>. Every caller that composed queries on it, like <code>HomeController</code>, breaks.', lines: ['repo-q', 'home-q'],
            uml: { nodes: ['repo', 'home'], edges: ['e-skip'] }, rt: { objects: ['repo', 'home'], links: ['l-skip'] }, msg: { kind: 'err', from: 'repo', to: 'home', label: 'IQueryable gone' }, after: x => { x.broken = ['repo', 'home']; } },
          { text: '<code>OrderService</code> creates <code>OrderEntity</code> with EF navigation properties and <code>[Table]</code> attributes. Those types change too, so the <b>business layer</b> must be edited and retested, although no business rule changed.', lines: ['svc-entity', 'entity'],
            uml: { nodes: ['svc', 'entity'], edges: ['e-leak'] }, rt: { objects: ['repo', 'service'], links: ['l-repo'] }, msg: { kind: 'err', from: 'repo', to: 'service', label: 'entity changed' }, after: x => { x.broken = ['repo', 'home', 'service']; } },
          { text: 'The ripple goes <em>upward</em> because dependencies point <em>downward</em>, towards the database. Clean and Hexagonal architectures fix exactly this by making the data layer depend on interfaces owned by the business layer.', lines: [],
            uml: { nodes: ['svc', 'repo', 'home'] }, rt: { objects: ['service', 'home', 'repo'] }, log: { text: `Switching to ${to}: 3 layers touched (Data, Business, Presentation) for a pure infrastructure change`, kind: 'err' } }
        ];
      }
    },
    quiz: [
      { q: 'In a layered architecture, which direction may calls go?', options: ['Any direction', 'Downward: a layer uses only layers below it', 'Upward only', 'Only between adjacent pairs, both ways'], answer: 1, explain: 'Upper layers depend on lower ones; never the reverse.' },
      { q: 'What is the difference between strict and relaxed layering?', options: ['Strict: any lower layer; relaxed: only the layer below', 'Strict: only the layer below; relaxed: any lower layer', 'Strict layers use interfaces; relaxed ones do not', 'Relaxed layering allows calls upwards'], answer: 1, explain: 'Skipping is convenient but can bypass the rules in intermediate layers.' },
      { q: 'Why does changing the data technology often affect the business layer?', options: ['Business code uses data-layer types like IQueryable', 'The UI layer references the database directly', 'Layers share one deployment unit', 'The business layer is compiled with the data layer'], answer: 0, explain: 'The dependency points from business to data, so data details leak upward.' },
      { q: 'Which architectures keep layers but invert the business \u2192 data dependency?', options: ['MVC and MVP', 'Clean, Onion and Hexagonal', 'Pipes and Filters', 'Vertical Slice and CQRS'], answer: 1, explain: 'They let the data layer implement interfaces owned by the core.' },
      { q: 'How can you enforce layer rules in .NET?', options: ['XML comments on each layer', 'Project references plus architecture tests', 'Folder names in one project', 'Namespaces that match the layer names'], answer: 1, explain: 'Project references prevent upward dependencies; tests catch finer rules.' }
    ]
  });
})();
