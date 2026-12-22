(function () {
  const h = DPS.h;

  DPS.registerPattern({
    id: 'repository',
    name: 'Repository & Unit of Work',
    section: 'architectural',
    category: 'Application',
    tagline: 'Access aggregates like an in-memory collection, and commit all their changes as one unit.',
    learn: {
      intro: {
        text: `<p class="muted small">New to aggregates? Read <a href="#/architectural/aggregates">Aggregates</a> first.</p><p>These two patterns from Martin Fowler\u2019s <em>Patterns of Enterprise Application Architecture</em> (2002) usually work together.</p><p>A <strong>Repository</strong> \u201Cmediates between the domain and data mapping layers using a collection-like interface for accessing domain objects\u201D. Business code asks <code>orders.GetById(id)</code> or calls <code>orders.Add(order)</code> as if the orders lived in memory; how they are loaded and saved (SQL, EF Core, a document DB) is hidden behind the interface. In Domain-Driven Design there is one repository per <strong>aggregate</strong>, and its methods speak the language of the domain, such as <code>GetOverdueInvoices()</code>, not of tables.</p><p>A <strong>Unit of Work</strong> \u201Cmaintains a list of objects affected by a business transaction and coordinates the writing out of changes\u201D. While a use case runs, it tracks which objects were added, changed or removed, and at the end <code>Commit()</code> writes them all in <strong>one transaction</strong>. Either every change is saved or none is. Without it, each repository would save on its own, and a failure halfway would leave the data inconsistent.</p><p>In .NET, EF Core already implements both: <code>DbSet&lt;T&gt;</code> is a repository and <code>DbContext</code> is a unit of work whose <code>SaveChanges()</code> commits tracked changes atomically. Whether to wrap them in your own interfaces is a design choice: it pays off when you want the domain independent of EF Core (Clean Architecture) or domain-specific queries in one place; otherwise using <code>DbContext</code> directly is simpler.</p>`,
        idea: 'Repositories give collection-like access to aggregates; a unit of work tracks changes across them and commits everything in one transaction.',
        how: ['Define one repository interface per aggregate with domain-named methods (GetById, Add, specific queries).', 'Implement it with your data technology; hide SQL/ORM details.', 'Let all repositories in a request share one unit of work (e.g. one scoped DbContext).', 'Make the application service call Commit/SaveChanges once, at the end of the use case.'],
        principles: ['Persistence ignorance', 'Atomic transactions', 'Dependency Inversion']
      },
      exampleTitle: 'Placing an order and reserving stock atomically',
      problem: `<p>Placing an order must create the order <em>and</em> reduce stock. In the current code <code>OrderDal.Insert</code> and <code>StockDal.Decrease</code> each open a connection and commit immediately. Last week the second call timed out: the order was saved but the stock wasn\u2019t reduced, and the shop oversold. SQL is also scattered across services, so the meaning of \u201Cavailable product\u201D differs between pages.</p>`,
      solution: `<p><code>IOrderRepository</code> and <code>IProductRepository</code> expose domain operations. Both are implemented over the same scoped <code>ShopDbContext</code>, which acts as the unit of work. <code>PlaceOrderHandler</code> loads the product, reserves stock, adds the order, and calls <code>unitOfWork.SaveChangesAsync()</code> once. One transaction: both changes or neither.</p>`,
      analogy: 'A shopping basket and the checkout. You pick items from different shelves (repositories) into one basket (unit of work); nothing is paid until checkout, and if the card is declined, nothing is bought.',
      participants: [
        ['Repository interface (IOrderRepository, IProductRepository)', 'Collection-like access to one aggregate type, in domain terms.'],
        ['Repository implementation (EfOrderRepository)', 'Maps between the aggregate and storage.'],
        ['Unit of Work (IUnitOfWork / DbContext)', 'Tracks changes during a business transaction and commits them atomically.'],
        ['Application service (PlaceOrderHandler)', 'Uses repositories and decides when to commit.'],
        ['Aggregates (Order, Product)', 'Domain objects with rules; persistence-ignorant.']
      ],
      whenUse: [
        'A use case changes several aggregates that must be saved together.',
        'You want domain code independent of the ORM (Clean/Hexagonal), or testable with in-memory repositories.',
        'Queries with business meaning should be defined once (\u201Cactive customers\u201D).'
      ],
      whenNot: [
        'Simple apps using EF Core directly: <code>DbContext</code> already is a repository and unit of work.',
        'Generic <code>IRepository&lt;T&gt;</code> with every possible query method: it leaks and adds nothing.',
        'Read-heavy query paths: query handlers can read directly (see CQRS).'
      ],
      dotnet: [
        'EF Core: <code>DbSet&lt;T&gt;</code> (repository) and <code>DbContext.SaveChanges()</code> (unit of work), with change tracking.',
        'Register <code>DbContext</code> as scoped so all repositories in one HTTP request share it.',
        'Explicit transactions across several <code>SaveChanges</code> calls: <code>db.Database.BeginTransactionAsync()</code>.',
        'Dapper has no change tracking: a unit of work there is usually an explicit <code>DbTransaction</code> passed to repositories.',
        'Ardalis.Specification lets repositories accept reusable query specifications.'
      ],
      pros: ['Domain code is persistence-ignorant and testable.', 'Atomic commits across aggregates.', 'Query logic with business meaning lives in one place.'],
      cons: ['Extra abstraction over an ORM that already provides both.', 'Generic repositories tend to leak IQueryable or grow huge.', 'Hides performance details (N+1 queries) if used naively.'],
      related: ['clean', 'hexagonal', 'layered', 'cqrs', 'facade', 'proxy']
    },
    principle: {
      uml: {
        width: 760, height: 265,
        nodes: [
          { id: 'svc', x: 20, y: 30, w: 190, title: 'Application service', methods: ['+ Execute()'] },
          { id: 'repo', x: 280, y: 20, w: 210, kind: 'interface', stereo: 'interface', title: 'Repository<A>', methods: ['+ GetById(id): A', '+ Add(a: A)'] },
          { id: 'uow', x: 280, y: 180, w: 210, kind: 'interface', stereo: 'interface', title: 'UnitOfWork', methods: ['+ RegisterNew/Dirty(a)', '+ Commit()'] },
          { id: 'impl', x: 560, y: 30, w: 180, title: 'SqlRepository' },
          { id: 'agg', x: 20, y: 190, w: 190, title: 'Aggregate', fields: ['rules, no SQL'] },
          { id: 'db', x: 560, y: 190, w: 180, title: 'Database' }
        ],
        edges: [
          { id: 's-r', from: 'svc', to: 'repo', type: 'dep' },
          { id: 's-u', from: 'svc', to: 'uow', type: 'dep', label: 'Commit()', via: [[245, 56], [245, 210]] },
          { id: 'i-r', from: 'impl', to: 'repo', type: 'realize' },
          { id: 'r-a', from: 'svc', to: 'agg', type: 'dep', label: 'loads, changes' },
          { id: 'i-u', from: 'impl', to: 'uow', type: 'dep', label: 'registers changes', via: [[650, 140], [460, 140]] },
          { id: 'u-d', from: 'uow', to: 'db', type: 'dep', label: 'commit' }
        ]
      },
      map: [['repo', 'Repository', 'IOrderRepository, IProductRepository'], ['uow', 'Unit of Work', 'IUnitOfWork (ShopDbContext)'], ['impl', 'Repository implementation', 'EfOrderRepository, EfProductRepository'], ['svc', 'Application service', 'PlaceOrderHandler'], ['agg', 'Aggregate', 'Order, Product']]
    },
    labIntro: 'Place an order that also reserves stock. With the <b>unit of work</b>, both changes are tracked and committed together. Then simulate a <b>database failure</b> on commit, and compare with <b>no unit of work</b>, where each repository saves immediately.',
    uml: {
      width: 900, height: 330,
      nodes: [
        { id: 'handler', x: 20, y: 20, w: 230, title: 'PlaceOrderHandler', methods: ['+ Handle(cmd)'] },
        { id: 'iorders', x: 310, y: 20, w: 240, kind: 'interface', stereo: 'interface', title: 'IOrderRepository', methods: ['+ Add(order)', '+ GetById(id)'] },
        { id: 'iproducts', x: 310, y: 150, w: 240, kind: 'interface', stereo: 'interface', title: 'IProductRepository', methods: ['+ GetBySku(sku)'] },
        { id: 'iuow', x: 20, y: 250, w: 230, kind: 'interface', stereo: 'interface', title: 'IUnitOfWork', methods: ['+ SaveChangesAsync()'] },
        { id: 'eforders', x: 620, y: 30, w: 260, title: 'EfOrderRepository(...)' },
        { id: 'efproducts', x: 620, y: 160, w: 260, title: 'EfProductRepository(...)' },
        { id: 'ctx', x: 620, y: 260, w: 260, title: 'ShopDbContext : IUnitOfWork', fields: ['ChangeTracker'] },
        { id: 'product', x: 310, y: 265, w: 240, title: 'Product', methods: ['+ Reserve(qty)'] }
      ],
      edges: [
        { id: 'e-orders', from: 'handler', to: 'iorders', type: 'dep' },
        { id: 'e-products', from: 'handler', to: 'iproducts', type: 'dep', via: [[280, 46], [280, 176]] },
        { id: 'e-uow', from: 'handler', to: 'iuow', type: 'dep' },
        { id: 'r-orders', from: 'eforders', to: 'iorders', type: 'realize' },
        { id: 'r-products', from: 'efproducts', to: 'iproducts', type: 'realize' },
        { id: 'r-ctx', from: 'ctx', to: 'iuow', type: 'realize', via: [[750, 320], [135, 320]] },
        { id: 'e-ctx1', from: 'eforders', to: 'ctx', type: 'dep', dashed: true, via: [[870, 44], [870, 274]] },
        { id: 'e-ctx2', from: 'efproducts', to: 'ctx', type: 'dep', dashed: true, label: 'shared', via: [[845, 174], [845, 260]] },
        { id: 'e-product', from: 'iproducts', to: 'product', type: 'dep', label: 'returns' }
      ]
    },
    umlHighlight: st => ({ dim: st.uow ? [] : ['iuow', 'ctx'] }),
    initState: () => ({ uow: true, fail: false, tracked: [], orders: 0, stock: 10, last: '' }),
    layoutStates: [{ uow: false, fail: true, tracked: ['Order (Added)', 'Product (Modified)'], orders: 3, stock: 9, last: 'inconsistent' }],
    code: st => `
// Domain-facing interfaces (Application layer) // @ifaces
public interface IOrderRepository { void Add(Order order); Task<Order?> GetById(OrderId id, CancellationToken ct); } // @iorders
public interface IProductRepository { Task<Product> GetBySku(string sku, CancellationToken ct); } // @iproducts
public interface IUnitOfWork { Task SaveChangesAsync(CancellationToken ct); } // @iuow

public sealed class PlaceOrderHandler(IOrderRepository orders, IProductRepository products${st.uow ? ', IUnitOfWork uow' : ''}) // @handler
{
    public async Task<OrderId> Handle(PlaceOrder cmd, CancellationToken ct) // @handler
    {
        var product = await products.GetBySku(cmd.Sku, ct); // looks like an in-memory collection // @get
        product.Reserve(cmd.Quantity); // domain rule: enough stock // @reserve
        var order = Order.Place(cmd.CustomerId, product, cmd.Quantity); // @place
        orders.Add(order); // just tracked, not yet written // @add
${st.uow ? `        await uow.SaveChangesAsync(ct); // ONE commit: order + stock, or nothing // @commit` : `        // no unit of work: each repository saved its own change immediately // @nouow`}
        return order.Id; // @handler
    }
}

// Infrastructure: EF Core // @infra
public sealed class ShopDbContext(DbContextOptions o) : DbContext(o), IUnitOfWork // DbContext IS a unit of work // @ctx
{ Task IUnitOfWork.SaveChangesAsync(CancellationToken ct) => SaveChangesAsync(ct); } // @ctx
public sealed class EfOrderRepository(ShopDbContext db) : IOrderRepository // @eforders
{
    public void Add(Order o) => db.Orders.Add(o); // ChangeTracker: Added // @eforders
    public Task<Order?> GetById(OrderId id, CancellationToken ct) => db.Orders.Include(o => o.Lines).SingleOrDefaultAsync(o => o.Id == id, ct); // @eforders
}
public sealed class EfProductRepository(ShopDbContext db) : IProductRepository // same scoped DbContext // @efproducts
{ public Task<Product> GetBySku(string sku, CancellationToken ct) => db.Products.SingleAsync(p => p.Sku == sku, ct); } // @efproducts

// Program.cs: one DbContext per request, shared by all repositories // @di
builder.Services.AddDbContext<ShopDbContext>(); // scoped // @di
builder.Services.AddScoped<IUnitOfWork>(sp => sp.GetRequiredService<ShopDbContext>()); // @di`,
    runtime: st => ({
      width: 790, height: 260,
      objects: [
        { id: 'handler', x: 10, y: 100, w: 170, label: ': PlaceOrderHandler', sub: 'use case', cls: 'core' },
        { id: 'orders', x: 230, y: 30, w: 190, label: ': EfOrderRepository', sub: 'Add(order)' },
        { id: 'products', x: 230, y: 170, w: 190, label: ': EfProductRepository', sub: 'GetBySku(...)' },
        { id: 'uow', x: 455, y: 100, w: 175, label: st.uow ? ': ShopDbContext (UoW)' : ': (no unit of work)', sub: st.uow ? (st.tracked.length ? `tracking ${st.tracked.length} change${st.tracked.length > 1 ? 's' : ''}` : 'nothing tracked') : 'each repo commits', cls: st.uow ? '' : 'ghost' },
        { id: 'db', x: 668, y: 100, w: 118, label: ': SQL DB', sub: `orders ${st.orders} \u00B7 stock ${st.stock}`, round: true, cls: st.last === 'inconsistent' ? 'err' : st.last === 'ok' ? 'active' : '' }
      ],
      links: [
        { id: 'l-orders', from: 'handler', to: 'orders', type: 'dep' },
        { id: 'l-products', from: 'handler', to: 'products', type: 'dep' },
        { id: 'l-ou', from: 'orders', to: 'uow', type: 'dep', dashed: true },
        { id: 'l-pu', from: 'products', to: 'uow', type: 'dep', dashed: true },
        { id: 'l-hu', from: 'handler', to: 'uow', type: 'dep' },
        { id: 'l-db', from: 'uow', to: 'db', type: 'dep' },
        { id: 'l-odb', from: 'orders', to: 'db', type: 'dep', via: [[727, 53]] },
        { id: 'l-pdb', from: 'products', to: 'db', type: 'dep', via: [[727, 193]] }
      ]
    }),
    controls: api => {
      const seg = (g, opts, label) => h('div', { class: 'seg', role: 'radiogroup', 'aria-label': label },
        ...opts.map(([k, l]) => h('button', { class: 'seg-btn', 'data-g': g, 'data-k': String(k), role: 'radio', onclick: () => api.run(s => { s[g] = k; s.tracked = []; s.last = ''; }) }, l)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Unit of Work'), seg('uow', [[true, 'On (one commit)'], [false, 'Off (save per repository)']], 'Unit of Work')),
        h('div', { class: 'ctl' }, h('span', null, 'Database'), seg('fail', [[false, 'Healthy'], [true, 'Fails on 2nd write']], 'Database')),
        h('div', { class: 'ctl ctl-actions' }, h('button', { class: 'btn btn-primary', onclick: () => api.run('place') }, 'Place order (qty 1)')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === String(st[b.dataset.g]); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      place: st => {
        const steps = [
          { text: 'The handler asks the product repository for the product, as if from a collection. EF Core loads it and starts <b>tracking</b> it.', lines: ['get', 'iproducts', 'efproducts'], uml: { nodes: ['handler', 'iproducts', 'efproducts'], edges: ['e-products', 'r-products'] },
            rt: { objects: ['handler', 'products'], links: ['l-products'] }, msg: { from: 'handler', to: 'products', label: 'GetBySku("SKU-1")' }, after: x => { x.tracked = []; x.last = ''; } },
          { text: '<code>product.Reserve(1)</code> applies the domain rule and changes stock in memory. Nothing is written yet; the unit of work just notes the product as <i>Modified</i>.', lines: ['reserve'],
            uml: { nodes: ['product'], edges: ['e-product'] }, rt: { objects: ['products', 'uow'], links: ['l-pu'] }, msg: { from: 'products', to: 'uow', label: 'Product: Modified' }, after: x => { if (x.uow) x.tracked.push('Product (Modified)'); } }
        ];
        if (!st.uow) {
          steps[1].text = '<code>product.Reserve(1)</code> changes stock. Without a unit of work, the product repository saves <b>immediately</b> in its own transaction.';
          steps[1].msg = { from: 'products', to: 'db', label: 'UPDATE stock (commit #1)' };
          steps[1].rt = { objects: ['products', 'db'], links: ['l-pdb'] };
          steps[1].after = x => { x.stock--; };
        }
        steps.push({ text: st.uow ? '<code>orders.Add(order)</code> only registers the new order as <i>Added</i>. Two changes are now pending in one unit of work.' : 'The order repository also saves on its own, in a second, separate transaction.', lines: ['add', 'place', 'eforders'],
          uml: { nodes: ['handler', 'iorders', 'eforders'], edges: ['e-orders', 'r-orders'] }, rt: { objects: ['handler', 'orders', st.uow ? 'uow' : 'db'], links: ['l-orders', st.uow ? 'l-ou' : 'l-odb'] },
          msg: [{ from: 'handler', to: 'orders', label: 'Add(order)' }, st.uow ? { from: 'orders', to: 'uow', label: 'Order: Added' } : { kind: st.fail ? 'err' : 'call', from: 'orders', to: 'db', label: st.fail ? 'INSERT \u2716 timeout' : 'INSERT order (commit #2)' }],
          after: x => { if (x.uow) x.tracked.push('Order (Added)'); else if (!x.fail) x.orders++; } });
        if (st.uow) {
          steps.push({ text: st.fail ? '<code>SaveChangesAsync()</code> opens one transaction and writes both rows. The second write fails, so the <b>whole transaction is rolled back</b>: no order, and stock unchanged. The database is still consistent; the user can retry.' : '<code>SaveChangesAsync()</code> writes the stock update and the new order in <b>one transaction</b>. Both are saved together.',
            lines: ['commit', 'ctx'], uml: { nodes: ['iuow', 'ctx'], edges: ['e-uow', 'r-ctx'] }, rt: { objects: ['handler', 'uow', 'db'], links: ['l-hu', 'l-db'] },
            msg: [{ from: 'handler', to: 'uow', label: 'SaveChangesAsync()' }, { kind: st.fail ? 'err' : 'call', from: 'uow', to: 'db', label: st.fail ? 'BEGIN \u2026 \u2716 ROLLBACK' : 'BEGIN; UPDATE; INSERT; COMMIT' }],
            after: x => { x.tracked = []; if (!x.fail) { x.orders++; x.stock--; x.last = 'ok'; } else x.last = 'rolled back'; },
            log: st.fail ? { text: 'Commit failed and rolled back: 0 orders added, stock unchanged (consistent)', kind: 'warn' } : { text: 'Committed in 1 transaction: +1 order, stock \u22121', kind: 'ok' } });
        } else {
          steps.push({ text: st.fail ? 'The stock was already reduced and committed, but the order insert failed. The database is now <b>inconsistent</b>: one item is reserved for an order that doesn\u2019t exist. This is exactly the bug from the problem statement.' : 'Both saves succeeded this time, but in two separate transactions. Any failure between them would have left the data inconsistent.',
            lines: ['nouow'], uml: { nodes: ['handler'] }, rt: { objects: ['db'] }, after: x => { x.last = x.fail ? 'inconsistent' : 'ok'; },
            log: st.fail ? { text: 'Inconsistent: stock reduced but no order saved', kind: 'err' } : { text: 'Saved with 2 separate commits (works only while nothing fails)', kind: 'warn' } });
        }
        return steps;
      }
    },
    quiz: [
      { q: 'What does a Repository provide?', options: ['A cache in front of the database', 'Collection-like access to aggregates', 'A queue of pending database writes', 'Direct access to SQL for every kind of query'], answer: 1, explain: 'Fowler: it mediates between the domain and data mapping using a collection-like interface.' },
      { q: 'What does a Unit of Work do?', options: ['Schedules background jobs for the request', 'Tracks changes and commits them atomically', 'Validates input before saving', 'Maps entities to DTOs for the API'], answer: 1, explain: 'Either all tracked changes are saved, or none.' },
      { q: 'Which EF Core types already implement these patterns?', options: ['DbSet is a repository; DbContext a unit of work', 'DbContext is a repository; DbSet a unit of work', 'Only the migrations do', 'IQueryable is the unit of work'], answer: 0, explain: 'SaveChanges commits the change tracker in one transaction.' },
      { q: 'Why should all repositories in one request share a DbContext?', options: ['So they share one database connection pool', 'So their changes commit together in one unit of work', 'So queries are cached across repositories', 'So each repository can commit its own changes'], answer: 1, explain: 'Separate contexts would mean separate transactions.' },
      { q: 'What is a common problem with a generic IRepository<T> exposing IQueryable?', options: ['It makes every query slower than raw SQL', 'It leaks persistence details and adds little', 'It cannot be mocked in unit tests', 'It only works with Dapper'], answer: 1, explain: 'Prefer aggregate-specific repositories with domain-named methods, or use DbContext directly.' }
    ]
  });
})();
