DPS.patterns.repository.without = {
  title: 'Without the pattern',
  intro: `<p>Without repositories, services talk to the database directly, each with its own SQL. Without a unit of work, every data-access call commits on its own. Both feel simple at first. The problems come from <em>duplication</em> (the same query with slightly different meanings in many places) and from <em>partial failures</em> (half of a business operation saved).</p>`,
  naive: {
    label: 'SQL in services, one commit per call',
    code: `
public sealed class OrderService(string connString) // @svc
{
    public async Task Place(PlaceOrderDto dto) // @place
    {
        await using (var cn = new SqlConnection(connString)) // connection #1, auto-commit // @stock
            await cn.ExecuteAsync("UPDATE Products SET Stock = Stock - @q WHERE Sku = @s AND Stock >= @q", dto); // @stock
        await using (var cn = new SqlConnection(connString)) // connection #2, auto-commit // @insert
            await cn.ExecuteAsync("INSERT INTO Orders ...", dto); // if this fails, stock is already gone // @insert
    }
}

public sealed class CatalogService(string connString) // @catalog
{
    public Task<IEnumerable<Product>> Available() => // "available" defined here... // @avail1
        new SqlConnection(connString).QueryAsync<Product>("SELECT * FROM Products WHERE Stock > 0"); // @avail1
}
public sealed class SearchService(string connString) // ...and differently here // @search
{ /* "SELECT ... WHERE Stock > 0 AND IsDiscontinued = 0" */ } // @avail2`,
    uml: { width: 600, height: 200, nodes: [
      { id: 'order', x: 20, y: 20, w: 180, title: 'OrderService', fields: ['2 auto-commits'] },
      { id: 'catalog', x: 20, y: 110, w: 180, title: 'CatalogService', fields: ['SQL: available v1'] },
      { id: 'search', x: 220, y: 110, w: 180, title: 'SearchService', fields: ['SQL: available v2'] },
      { id: 'db', x: 440, y: 20, w: 140, title: 'SQL DB' }
    ], edges: [
      { id: 'a', from: 'order', to: 'db', type: 'dep' },
      { id: 'b', from: 'catalog', to: 'db', type: 'dep', via: [[110, 90], [480, 90]] },
      { id: 'c', from: 'search', to: 'db', type: 'dep', via: [[510, 136]] }
    ] }
  },
  pattern: {
    label: 'Repositories + Unit of Work',
    code: `
public interface IProductRepository { Task<Product> GetBySku(string sku, CancellationToken ct); Task<IReadOnlyList<Product>> Available(CancellationToken ct); } // @repo
public interface IOrderRepository { void Add(Order order); } // @repo
public interface IUnitOfWork { Task SaveChangesAsync(CancellationToken ct); } // @uow
// handler: product.Reserve(q); orders.Add(order); await uow.SaveChangesAsync(ct); // one transaction // @handler`,
    uml: { width: 600, height: 220, nodes: [
      { id: 'handler', x: 20, y: 20, w: 180, title: 'PlaceOrderHandler' },
      { id: 'repos', x: 250, y: 20, w: 200, title: 'IProductRepository', fields: ['Available()'] },
      { id: 'uow', x: 250, y: 130, w: 200, kind: 'interface', stereo: 'interface', title: 'IUnitOfWork' },
      { id: 'fake', x: 20, y: 130, w: 180, opt: true, title: 'InMemory repos' }
    ], edges: [
      { id: 'p1', from: 'handler', to: 'repos', type: 'dep' },
      { id: 'p2', from: 'handler', to: 'uow', type: 'dep', via: [[150, 156]] }
    ] }
  },
  scenarios: [
    {
      label: 'The order insert times out',
      text: 'The database times out on the second write while placing an order.',
      naive: { lines: ['stock', 'insert'], nodes: ['order', 'db'], verdict: 'err', result: 'Stock was already decreased and committed in connection #1. The order doesn\u2019t exist. The shop now shows one less item than it has.', metrics: { 'consistent after failure': 'no' } },
      pattern: { lines: ['handler', 'uow'], nodes: ['handler', 'uow'], verdict: 'ok', result: 'Both changes are in one transaction. The failure rolls back everything; the user retries.', metrics: { 'consistent after failure': 'yes' } }
    },
    {
      label: '\u201CAvailable\u201D now excludes discontinued',
      text: 'Products that are discontinued must never be shown as available.',
      naive: { lines: ['avail1', 'avail2'], nodes: ['catalog', 'search'], verdict: 'err', result: 'Find every SQL string that means \u201Cavailable\u201D. Two already disagree; a third may be hidden in a report.', metrics: { 'definitions of available': 'unknown' } },
      pattern: { lines: ['repo'], nodes: ['repos'], verdict: 'ok', result: 'Change <code>IProductRepository.Available()</code>. Every caller uses that one definition.', metrics: { 'definitions of available': 1 } }
    },
    {
      label: 'Unit test the reservation rule',
      text: 'Test that ordering more than the stock is refused.',
      naive: { lines: ['stock'], nodes: ['order'], verdict: 'err', result: 'The rule is a <code>WHERE Stock &gt;= @q</code> inside SQL in a service. Testing it needs a real database.', metrics: { 'needs DB': 'yes' } },
      pattern: { lines: ['repo'], nodes: ['fake', 'handler'], show: ['fake'], verdict: 'ok', result: 'The rule is <code>Product.Reserve</code>. Test it directly, or test the handler with in-memory repositories and a no-op unit of work.', metrics: { 'needs DB': 'no' } }
    }
  ],
  smells: [
    ['Auto-commit per call', 'A business operation spans several independent transactions.'],
    ['Scattered queries', 'The same concept is queried with different SQL in different places.'],
    ['Rules hidden in SQL', 'Business constraints live in WHERE clauses.']
  ],
  solid: [
    ['srp', 'restored', 'Repositories own data access for one aggregate; the unit of work owns transactions; handlers own the use case.'],
    ['dip', 'restored', 'Handlers depend on repository and unit-of-work interfaces, not on SqlConnection.'],
    ['isp', 'supports', 'Aggregate-specific repositories expose only what callers need, unlike a generic IRepository<T>.']
  ],
  takeaway: '<p>A repository gives each aggregate one home for its data access; a unit of work makes a business operation all-or-nothing. With EF Core you already have both in <code>DbContext</code>; add your own interfaces when you want the domain independent of it.</p>'
};
