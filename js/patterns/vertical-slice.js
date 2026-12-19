(function () {
  const h = DPS.h;
  const F = [['place', 'PlaceOrder'], ['get', 'GetOrder'], ['cancel', 'CancelOrder']];
  const R = [['ep', 'Endpoint'], ['logic', 'Handler / logic'], ['data', 'Data access']];
  const LAYER = { ep: 'OrdersController', logic: 'OrderService', data: 'OrderRepository' };
  const X = { place: 170, get: 380, cancel: 590 }, Y = { ep: 45, logic: 125, data: 205 };

  DPS.registerPattern({
    id: 'vertical-slice',
    name: 'Vertical Slice',
    section: 'architectural',
    category: 'Application',
    tagline: 'Organize code by feature, so each request is one self-contained slice through all technical concerns.',
    learn: {
      intro: {
        text: `<p>Layered, Clean and Hexagonal architectures all split code <strong>horizontally</strong>, by technical concern: controllers here, services there, repositories somewhere else. But most changes are <em>features</em>: \u201Cadd cancel order\u201D, \u201Cspeed up the order details page\u201D. A feature cuts <em>across</em> every layer, so each change touches many folders, and shared services grow into large classes used by everything.</p><p>Vertical Slice Architecture, popularized by Jimmy Bogard around 2018, turns the axis by 90 degrees. Each <strong>request</strong> (command or query) becomes a <strong>slice</strong> that contains everything it needs: its endpoint, its request and response types, its validation, its handler and its data access. Slices live together, e.g. <code>Features/Orders/CancelOrder.cs</code>. The guiding rule is <strong>minimize coupling between slices, maximize cohesion within a slice</strong>.</p><p>Because slices are independent, each can use the simplest approach that works: a read slice can run one Dapper query and return a DTO; a write slice with complex rules can use a rich domain model. Shared code is extracted only when real duplication appears, not in advance. The pattern pairs naturally with CQRS (each slice is a command or a query) and with libraries such as MediatR, though plain Minimal API endpoints work too. Its risks are duplication between slices and inconsistency if the team has no shared conventions.</p>`,
        idea: 'Group all the code for one request (endpoint, validation, logic, data access) in one place, and keep slices independent of each other.',
        how: ['Create a folder per feature area and a file or folder per request (command or query).', 'Inside a slice, put the endpoint, request/response types, validator and handler together.', 'Let each slice choose its own data access, from raw SQL to a rich domain model.', 'Extract shared code (domain entities, cross-cutting behaviors) only when duplication becomes real.'],
        principles: ['High cohesion', 'Low coupling', 'Common Closure Principle']
      },
      exampleTitle: 'Order features in a web shop API',
      problem: `<p>The shop\u2019s orders code is layered: <code>OrdersController</code> has 14 actions, <code>OrderService</code> 1,200 lines, <code>OrderRepository</code> 40 methods used by everyone. Adding \u201Ccancel order\u201D means editing four files in four folders. Optimizing the \u201Corder details\u201D query risks breaking three other features that share the same repository method.</p>`,
      solution: `<p>Each request becomes a slice: <code>Features/Orders/PlaceOrder.cs</code>, <code>GetOrder.cs</code>, <code>CancelOrder.cs</code>. <code>CancelOrder.cs</code> contains its endpoint mapping, <code>Command</code> record, validator and handler, and loads the <code>Order</code> aggregate to apply the domain rule. <code>GetOrder.cs</code> reads with a single SQL query into a DTO. Adding a feature means adding a file.</p>`,
      analogy: 'A food court versus a single big kitchen. In the big kitchen (layers), one station chops for every dish, one fries for every dish; changing a dish means negotiating with every station. In a food court (slices), each stall makes its own dish end to end and can change its recipe alone.',
      participants: [
        ['Slice (CancelOrder)', 'One request end to end: endpoint, request/response, validation, handler, data access.'],
        ['Feature folder (Features/Orders)', 'Groups related slices.'],
        ['Shared kernel (Order aggregate, DbContext)', 'Code genuinely shared by slices, extracted when needed.'],
        ['Cross-cutting behaviors (logging, validation, transactions)', 'Pipelines or filters applied to all slices.']
      ],
      whenUse: [
        'Feature-heavy applications where most changes are \u201Cadd or change one request\u201D.',
        'Teams frustrated by large shared services and repositories.',
        'Read and write paths have different needs (fits CQRS).'
      ],
      whenNot: [
        'Teams without conventions: slices may diverge into many different styles.',
        'A rich, shared domain model drives everything: keep it, and slice only the application layer around it.',
        'Very small apps, where any structure works.'
      ],
      dotnet: [
        'Minimal APIs: each slice exposes <code>static void Map(IEndpointRouteBuilder app)</code> and is registered at start-up.',
        'MediatR or Wolverine: each slice has a request and a handler; pipeline behaviors add validation and logging.',
        'FluentValidation validators live next to their request.',
        'Libraries such as Carter, FastEndpoints and ErrorOr are popular in slice-based .NET code.'
      ],
      pros: ['A feature change is local: usually one file or folder.', 'Each slice can use the simplest suitable technique.', 'No giant shared services or repositories.'],
      cons: ['Duplication between slices if not watched.', 'Needs team conventions to stay consistent.', 'Shared domain rules must still be placed deliberately (in entities, not copied).'],
      related: ['cqrs', 'layered', 'clean', 'mediator', 'command']
    },
    principle: {
      uml: {
        width: 760, height: 330,
        frames: [
          { x: 150, y: 10, w: 190, h: 245, label: 'Slice: CommandA' },
          { x: 355, y: 10, w: 190, h: 245, label: 'Slice: QueryB' },
          { x: 560, y: 10, w: 190, h: 245, label: 'Slice: CommandC' }
        ],
        nodes: [
          { id: 'l1', x: 10, y: 50, w: 120, title: 'Endpoint' },
          { id: 'l2', x: 10, y: 125, w: 120, title: 'Logic' },
          { id: 'l3', x: 10, y: 200, w: 120, title: 'Data' },
          { id: 'a1', x: 165, y: 50, w: 160, title: 'A.Endpoint' },
          { id: 'a2', x: 165, y: 125, w: 160, title: 'A.Handler' },
          { id: 'a3', x: 165, y: 200, w: 160, title: 'A.Data' },
          { id: 'b1', x: 370, y: 50, w: 160, title: 'B.Endpoint' },
          { id: 'b3', x: 370, y: 125, w: 160, title: 'B.SqlQuery' },
          { id: 'c1', x: 575, y: 50, w: 160, title: 'C.Endpoint' },
          { id: 'c2', x: 575, y: 125, w: 160, title: 'C.Handler' },
          { id: 'c3', x: 575, y: 200, w: 160, title: 'C.Data' },
          { id: 'shared', x: 300, y: 275, w: 280, title: 'Shared kernel (domain, DbContext)' }
        ],
        edges: [
          { id: 'ea', from: 'a1', to: 'a2', type: 'dep' }, { id: 'eb', from: 'a2', to: 'a3', type: 'dep' },
          { id: 'ec', from: 'b1', to: 'b3', type: 'dep' },
          { id: 'ed', from: 'c1', to: 'c2', type: 'dep' }, { id: 'ee', from: 'c2', to: 'c3', type: 'dep' },
          { id: 'sa', from: 'a3', to: 'shared', type: 'dep', via: [[245, 290]] },
          { id: 'sc', from: 'c3', to: 'shared', type: 'dep', via: [[655, 290]] }
        ],
        notes: [{ x: 10, y: 260, w: 120, text: 'Rows = layers.' }]
      },
      map: [['a1', 'Slice (command)', 'PlaceOrder.cs, CancelOrder.cs'], ['b1', 'Slice (query)', 'GetOrder.cs: one SQL query'], ['shared', 'Shared kernel', 'Order aggregate, ShopDbContext'], ['l2', 'Technical concerns', 'endpoint, validation, handler, data, inside each slice']]
    },
    labIntro: 'The grid shows the same order features organized two ways. Choose <b>By layer</b> or <b>By feature</b>, then add the <b>Cancel order</b> feature or optimize the <b>Get order</b> query, and count how many files and folders each change touches.',
    uml: {
      width: 900, height: 300,
      frames: [{ x: 10, y: 8, w: 880, h: 200, label: 'Features/Orders' }],
      nodes: [
        { id: 'place', x: 25, y: 35, w: 270, title: 'PlaceOrder.cs', fields: ['Command, Validator', 'Handler (uses Order)', 'Map(app): POST /orders'] },
        { id: 'get', x: 315, y: 35, w: 270, title: 'GetOrder.cs', fields: ['Query, OrderDto', 'Handler: 1 Dapper query', 'Map(app): GET /orders/{id}'] },
        { id: 'cancel', x: 605, y: 35, w: 270, title: 'CancelOrder.cs', fields: ['Command, Validator', 'Handler (uses Order)', 'Map(app): POST .../cancel'] },
        { id: 'order', x: 170, y: 230, w: 220, title: 'Order (shared domain)', methods: ['+ Cancel()'] },
        { id: 'db', x: 470, y: 230, w: 200, title: 'ShopDbContext' }
      ],
      edges: [
        { id: 'e-place', from: 'place', to: 'order', type: 'dep', via: [[100, 256]] },
        { id: 'e-cancel', from: 'cancel', to: 'order', type: 'dep', via: [[740, 220], [280, 220]] },
        { id: 'e-get', from: 'get', to: 'db', type: 'dep', label: 'raw SQL', via: [[500, 190]] }
      ]
    },
    umlHighlight: st => ({ dim: st.cancel ? [] : ['cancel'] }),
    initState: () => ({ mode: 'layer', cancel: false, touched: [], fast: false, risk: false }),
    layoutStates: [{ mode: 'slice', cancel: true, touched: ['cancel-ep', 'cancel-logic', 'cancel-data'] }, { mode: 'layer', cancel: true, touched: ['get-data', 'place-data', 'cancel-data'] }],
    code: st => `
// ===== Features/Orders/CancelOrder.cs: one file = one slice ===== // @cancel
public static class CancelOrder // @cancel
{
    public sealed record Command(Guid OrderId, string Reason); // @cancel-req
    public sealed class Validator : AbstractValidator<Command> // @cancel-req
    { public Validator() => RuleFor(c => c.Reason).NotEmpty(); } // @cancel-req

    public static void Map(IEndpointRouteBuilder app) => // @cancel-ep
        app.MapPost("/orders/{id:guid}/cancel", (Guid id, string reason, ShopDbContext db, CancellationToken ct) // @cancel-ep
            => Handle(new(id, reason), db, ct)); // @cancel-ep

    public static async Task<IResult> Handle(Command cmd, ShopDbContext db, CancellationToken ct) // @cancel-logic
    {
        var order = await db.Orders.FindAsync([cmd.OrderId], ct); // @cancel-data
        if (order is null) return Results.NotFound(); // @cancel-logic
        order.Cancel(cmd.Reason); // shared domain rule: can't cancel a shipped order // @cancel-logic
        await db.SaveChangesAsync(ct); // @cancel-data
        return Results.NoContent(); // @cancel-logic
    }
}

// ===== Features/Orders/GetOrder.cs: a read slice can be as simple as one query ===== // @get
public static class GetOrder // @get
{
    public sealed record OrderDto(Guid Id, string Status, decimal Total, int Lines); // @get
    public static void Map(IEndpointRouteBuilder app) => app.MapGet("/orders/{id:guid}", Handle); // @get-ep
    static Task<OrderDto?> Handle(Guid id, DbConnection cn) => cn.QuerySingleOrDefaultAsync<OrderDto>( // @get-data
        "${st.fast ? 'SELECT o.Id, o.Status, o.Total, o.LineCount AS Lines FROM Orders o WHERE o.Id = @id' : 'SELECT o.Id, o.Status, SUM(l.Price*l.Qty) AS Total, COUNT(*) AS Lines FROM Orders o JOIN Lines l ... GROUP BY ...'}", new { id }); // @get-data
}

// ===== Shared: only what is genuinely shared ===== // @shared
public sealed class Order { public void Cancel(string reason) { if (Status == OrderStatus.Shipped) throw new DomainException("Already shipped"); /* ... */ } } // @shared

// ===== Program.cs ===== // @program
PlaceOrder.Map(app); GetOrder.Map(app); CancelOrder.Map(app); // @program

// ----- For comparison: the layered version of "cancel" touches 4 files ----- // @layered
// Controllers/OrdersController.cs  -> new action Cancel(...)            (+ endpoint) // @layered
// Services/IOrderService.cs + OrderService.cs -> new method Cancel(...)  (+ logic) // @layered
// Repositories/IOrderRepository.cs + OrderRepository.cs -> GetForUpdate (+ data) // @layered
// Dtos/CancelOrderDto.cs // @layered`,
    runtime: st => {
      const slice = st.mode === 'slice';
      const objs = [];
      F.forEach(([f, fname]) => R.forEach(([r, rname]) => {
        if (f === 'get' && r === 'logic' && slice) return; // a query slice can skip a separate handler layer
        const exists = f !== 'cancel' || st.cancel;
        const label = slice ? `${fname}.${r === 'ep' ? 'Map' : r === 'logic' ? 'Handle' : 'Data'}` : `${LAYER[r]}.${fname.replace('Order', '')}`;
        objs.push({ id: `${f}-${r}`, x: X[f], y: Y[r], w: 190, label, sub: rname, cls: st.touched.includes(`${f}-${r}`) ? (st.risk && f !== 'get' ? 'err' : 'active') : exists ? '' : 'ghost' });
      }));
      objs.push({ id: 'order', x: 380, y: 280, w: 190, label: ': Order', sub: 'shared domain' });
      const links = [];
      F.forEach(([f]) => { if (!(slice && f === 'get')) links.push({ id: `l-${f}-1`, from: `${f}-ep`, to: `${f}-logic`, type: 'dep' }, { id: `l-${f}-2`, from: `${f}-logic`, to: `${f}-data`, type: 'dep' }); else links.push({ id: `l-${f}-1`, from: `${f}-ep`, to: `${f}-data`, type: 'dep' }); });
      const frames = slice
        ? F.map(([f, fname]) => ({ x: X[f] - 10, y: 12, w: 210, h: 250, label: `Features/Orders/${fname}.cs` }))
        : R.map(([r]) => ({ x: 160, y: Y[r] - 22, w: 630, h: 72, label: { ep: 'Controllers/', logic: 'Services/', data: 'Repositories/' }[r] }));
      return { width: 800, height: 335, objects: objs, links, frames };
    },
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Organize code' },
        ...[['layer', 'By layer'], ['slice', 'By feature (slices)']].map(([k, l]) => h('button', { class: 'seg-btn', 'data-k': k, role: 'radio', onclick: () => api.run(s => { s.mode = k; s.cancel = false; s.touched = []; s.fast = false; s.risk = false; }) }, l)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Organize code'), seg),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('add') }, 'Add \u201CCancel order\u201D'),
          h('button', { class: 'btn', onclick: () => api.run('tune') }, 'Optimize \u201CGet order\u201D query')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.mode; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      add: st => {
        const slice = st.mode === 'slice';
        if (st.cancel) return [{ text: 'Cancel order already exists. Switch the organization to reset.', lines: [] }];
        if (slice) return [
          { text: 'Create one new file, <code>Features/Orders/CancelOrder.cs</code>, with the request and its validator.', lines: ['cancel', 'cancel-req'], uml: { nodes: ['cancel'] },
            rt: { objects: ['cancel-ep'] }, after: x => { x.cancel = true; x.touched = ['cancel-ep']; x.risk = false; } },
          { text: 'In the same file: the endpoint mapping and the handler. The handler loads the <code>Order</code> and calls <code>order.Cancel</code>, so the shared domain rule (no cancelling shipped orders) is reused, not copied.', lines: ['cancel-ep', 'cancel-logic', 'shared'],
            uml: { nodes: ['cancel', 'order'], edges: ['e-cancel'] }, rt: { objects: ['cancel-ep', 'cancel-logic', 'order'], links: ['l-cancel-1'] }, after: x => { x.touched = ['cancel-ep', 'cancel-logic']; } },
          { text: 'Data access is two lines inside the handler. One line in <code>Program.cs</code> registers the slice. Nothing else in the codebase was opened.', lines: ['cancel-data', 'program'],
            uml: { nodes: ['cancel', 'db'] }, rt: { objects: ['cancel-ep', 'cancel-logic', 'cancel-data'], links: ['l-cancel-1', 'l-cancel-2'] }, after: x => { x.touched = ['cancel-ep', 'cancel-logic', 'cancel-data']; },
            log: { text: 'Cancel order (slices): 1 new file + 1 line in Program.cs; no existing feature touched', kind: 'ok' } }
        ];
        return [
          { text: 'Layered: add a <code>Cancel</code> action to <code>OrdersController</code>, a file shared by every order feature.', lines: ['layered'], rt: { objects: ['cancel-ep'] }, after: x => { x.cancel = true; x.touched = ['cancel-ep']; x.risk = false; } },
          { text: 'Add <code>Cancel</code> to <code>IOrderService</code> and <code>OrderService</code>, which already contain all other order logic.', lines: ['layered'], rt: { objects: ['cancel-logic'], links: ['l-cancel-1'] }, after: x => { x.touched = ['cancel-ep', 'cancel-logic']; } },
          { text: 'Add a <code>GetForUpdate</code> method to <code>IOrderRepository</code> and <code>OrderRepository</code>, plus a <code>CancelOrderDto</code>. The feature is spread over 3 folders and 6 files, and each file is also used by unrelated features.', lines: ['layered'],
            rt: { objects: ['cancel-ep', 'cancel-logic', 'cancel-data'], links: ['l-cancel-1', 'l-cancel-2'] }, after: x => { x.touched = ['cancel-ep', 'cancel-logic', 'cancel-data']; },
            log: { text: 'Cancel order (layers): 6 files edited or added across Controllers/, Services/, Repositories/, Dtos/', kind: 'warn' } }
        ];
      },
      tune: st => {
        const slice = st.mode === 'slice';
        if (slice) return [
          { text: 'The Get order query is slow. In the slice, the query belongs to <code>GetOrder</code> alone.', lines: ['get', 'get-data'], uml: { nodes: ['get'] }, rt: { objects: ['get-ep', 'get-data'], links: ['l-get-1'] }, after: x => { x.touched = ['get-data']; x.risk = false; } },
          { text: 'Rewrite it to read a denormalized column, without a JOIN. No other feature uses this SQL, so nothing else can break.', lines: ['get-data'], uml: { nodes: ['get', 'db'], edges: ['e-get'] },
            rt: { objects: ['get-data'] }, after: x => { x.fast = true; }, log: { text: 'GetOrder optimized: 1 file changed, 0 other features at risk', kind: 'ok' } }
        ];
        return [
          { text: 'Layered: the details page calls <code>OrderRepository.GetWithLines(id)</code>. That method is shared.', lines: ['layered'], rt: { objects: ['get-data'] }, after: x => { x.touched = ['get-data']; } },
          { text: 'It is also used by PlaceOrder (to return the created order) and by Cancel (to check status). Changing its query or return shape risks both, so you either add a near-duplicate method or retest everything.', lines: ['layered'],
            rt: { objects: ['get-data', 'place-data', 'cancel-data'] }, after: x => { x.touched = ['get-data', 'place-data', 'cancel-data']; x.fast = true; x.risk = true; }, log: { text: 'GetOrder optimized: shared repository method changed; 2 other features must be retested', kind: 'warn' } }
        ];
      }
    },
    quiz: [
      { q: 'How does Vertical Slice Architecture organize code?', options: ['By technical layer: UI, business logic and data', 'By feature: each slice holds all code for one request', 'By database table: one folder per table', 'By team: one folder per developer'], answer: 1, explain: 'Slices cut through all technical concerns for one request.' },
      { q: 'What is the guiding rule of vertical slices?', options: ['All slices must use the same data access', 'Low coupling between slices, high cohesion within one', 'Every slice must go through MediatR and pipelines', 'Slices may share no code at all'], answer: 1, explain: 'Shared code is allowed, but extracted deliberately.' },
      { q: 'May a read slice bypass the domain model and query SQL directly?', options: ['Never; every read must go through the domain model', 'Yes, if it is a simple query with no business rules', 'Only when it uses EF Core', 'Only for admin screens'], answer: 1, explain: 'Each slice uses the simplest suitable approach.' },
      { q: 'Which pattern pairs naturally with vertical slices?', options: ['Abstract Factory: one factory per slice', 'CQRS: each slice is a command or a query', 'Layered architecture: layers per slice', 'Singleton: one handler per slice'], answer: 1, explain: 'Commands and queries map one-to-one to slices.' },
      { q: 'What is the main risk of vertical slices?', options: ['Strong coupling between slices', 'Duplication and inconsistent styles between slices', 'Builds that become much slower as slices grow', 'They require microservices'], answer: 1, explain: 'Team conventions and deliberate shared code manage that risk.' }
    ]
  });
})();
