using Northwind.Application;
using Northwind.Domain;

namespace Northwind.Infrastructure;

public static class SeedData
{
    public static IEnumerable<Product> Products() => new[]
    {
        new Product("KB-01", "Keyboard", 49.90m, 10),
        new Product("MS-02", "Mouse", 19.90m, 25),
        new Product("MN-27", "Monitor", 229.00m, 3),
    };
}

// The "database": stores plain records, never live objects, so nothing changes
// in it except through a commit.
public sealed class InMemoryDatabase
{
    internal sealed record StoredOrder(int Id, string Email, OrderLine[] Lines, OrderStatus Status, DateTime PlacedAt, int Version);
    internal sealed record StoredProduct(string Sku, string Name, decimal Price, int Stock, int Version);

    internal readonly object Gate = new();
    internal readonly Dictionary<int, StoredOrder> Orders = new();
    internal readonly Dictionary<string, StoredProduct> Products = new();
    private int _lastOrderId;

    public InMemoryDatabase(IEnumerable<Product>? products = null)
    {
        foreach (var p in products ?? SeedData.Products())
            Products[p.Sku] = new StoredProduct(p.Sku, p.Name, p.Price, p.Stock, 0);
    }

    // Like a database sequence: ids are never reused, gaps after failures are normal.
    internal int NextOrderId() { lock (Gate) return ++_lastOrderId; }
}

public sealed class InMemoryUnitOfWorkFactory(InMemoryDatabase database, DomainEventDispatcher dispatcher) : IUnitOfWorkFactory
{
    public IUnitOfWork Begin() => new InMemoryUnitOfWork(database, dispatcher);
}

internal sealed class InMemoryUnitOfWork : IUnitOfWork, IOrderRepository, IProductRepository
{
    private readonly InMemoryDatabase _db;
    private readonly DomainEventDispatcher _dispatcher;
    private readonly Dictionary<int, Order> _orders = new();
    private readonly HashSet<int> _newOrders = new();
    private readonly Dictionary<string, Product> _products = new();
    private bool _committed;

    public InMemoryUnitOfWork(InMemoryDatabase db, DomainEventDispatcher dispatcher) { _db = db; _dispatcher = dispatcher; }

    public IOrderRepository Orders => this;
    public IProductRepository Products => this;

    public int NextId() => _db.NextOrderId();

    public void Add(Order order) { _orders[order.Id] = order; _newOrders.Add(order.Id); }

    public Order Get(int id)
    {
        if (_orders.TryGetValue(id, out var tracked)) return tracked;
        InMemoryDatabase.StoredOrder s;
        lock (_db.Gate)
            if (!_db.Orders.TryGetValue(id, out s!)) throw new KeyNotFoundException($"Order {id} not found");
        return _orders[id] = Order.Restore(s.Id, s.Email, s.Lines, s.Status, s.PlacedAt, s.Version);
    }

    public IReadOnlyList<Order> ForCustomer(string email)
    {
        int[] ids;
        lock (_db.Gate) ids = _db.Orders.Values.Where(o => o.Email == email).Select(o => o.Id).ToArray();
        return ids.Select(Get).ToList();
    }

    public Product? Find(string sku)
    {
        if (_products.TryGetValue(sku, out var tracked)) return tracked;
        InMemoryDatabase.StoredProduct? s;
        lock (_db.Gate) s = _db.Products.GetValueOrDefault(sku);
        return s is null ? null : _products[sku] = Product.Restore(s.Sku, s.Name, s.Price, s.Stock, s.Version);
    }

    public void Commit()
    {
        if (_committed) throw new InvalidOperationException("A unit of work commits once.");
        lock (_db.Gate)
        {
            // 1. Check every version first (optimistic concurrency)...
            foreach (var o in _orders.Values.Where(o => !_newOrders.Contains(o.Id)))
                if (_db.Orders[o.Id].Version != o.Version)
                    throw new ConcurrencyException($"Order {o.Id} was changed by someone else.");
            foreach (var p in _products.Values)
                if (_db.Products[p.Sku].Version != p.Version)
                    throw new ConcurrencyException($"Product {p.Sku} was changed by someone else.");

            // 2. ...then write everything. Nothing above can fail halfway through this block.
            foreach (var o in _orders.Values)
                _db.Orders[o.Id] = new(o.Id, o.CustomerEmail, o.Lines.ToArray(), o.Status, o.PlacedAt, o.Version + 1);
            foreach (var p in _products.Values)
                _db.Products[p.Sku] = new(p.Sku, p.Name, p.Price, p.Stock, p.Version + 1);
        }
        _committed = true;

        // 3. Only now tell the world.
        var events = _orders.Values.Concat<AggregateRoot>(_products.Values).SelectMany(a => a.DomainEvents).ToList();
        foreach (var a in _orders.Values.Concat<AggregateRoot>(_products.Values)) a.ClearDomainEvents();
        _dispatcher.Dispatch(events);
    }

    public void Dispose() { /* uncommitted changes simply disappear with this object */ }
}

public sealed class InMemoryNotifier : INotifier
{
    public List<(string To, string Message)> Sent { get; } = new();
    public void Send(string to, string message) => Sent.Add((to, message));
}

public sealed class SystemClock : IClock
{
    public DateTime Now => DateTime.Now;
}

public sealed class InMemoryOrderReadModel : IOrderReadModel
{
    private readonly Dictionary<int, OrderSummaryView> _views = new();
    public void Upsert(OrderSummaryView view) => _views[view.OrderId] = view;
    public OrderSummaryView? Find(int orderId) => _views.GetValueOrDefault(orderId);
    public IReadOnlyList<OrderSummaryView> ForCustomer(string email) => _views.Values.Where(v => v.CustomerEmail == email).ToList();
}

public sealed class InMemorySalesReadModel : ISalesReadModel
{
    private readonly Dictionary<string, ProductSales> _products = new();
    private readonly Dictionary<DateOnly, decimal> _revenue = new();

    public void AddSale(string sku, string name, int quantity) =>
        _products[sku] = new ProductSales(sku, name, (_products.GetValueOrDefault(sku)?.Quantity ?? 0) + quantity);

    public void AddRevenue(DateOnly day, decimal amount) => _revenue[day] = _revenue.GetValueOrDefault(day) + amount;
    public IReadOnlyList<ProductSales> Products() => _products.Values.ToList();
    public decimal RevenueOn(DateOnly day) => _revenue.GetValueOrDefault(day);
}
