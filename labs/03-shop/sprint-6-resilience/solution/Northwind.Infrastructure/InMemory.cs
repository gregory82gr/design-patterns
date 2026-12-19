using Northwind.Application;
using Northwind.Domain;
using Northwind.Messaging;

namespace Northwind.Infrastructure;

public static class SeedData
{
    // Sprint 4: the catalogue only. Stock belongs to Inventory now.
    public static IEnumerable<Product> Products() => new[]
    {
        new Product("KB-01", "Keyboard", 49.90m),
        new Product("MS-02", "Mouse", 19.90m),
        new Product("MN-27", "Monitor", 229.00m),
    };
}

// Ordering's "database": stores plain records, never live objects, so nothing changes
// in it except through a commit. Sprint 4 adds two tables: the outbox and the inbox.
public sealed class InMemoryDatabase
{
    internal sealed record StoredOrder(int Id, string Email, OrderLine[] Lines, OrderStatus Status, DateTime PlacedAt, string? RejectionReason, int Version);
    internal sealed record OutboxRecord(Guid MessageId, object Message)
    {
        public bool Published { get; set; }
    }

    internal readonly object Gate = new();
    internal readonly Dictionary<int, StoredOrder> Orders = new();
    internal readonly Dictionary<string, Product> Products = new();
    internal sealed record StoredCheckout(int OrderId, decimal Amount, CheckoutStep Step, DateTime? PaymentDeadline, int Version);
    internal readonly Dictionary<int, StoredCheckout> Checkouts = new();
    internal readonly List<OutboxRecord> Outbox = new();
    internal readonly HashSet<Guid> Inbox = new();
    private int _lastOrderId;

    public InMemoryDatabase(IEnumerable<Product>? products = null)
    {
        foreach (var p in products ?? SeedData.Products()) Products[p.Sku] = p; // read-only catalogue
    }

    public int UnpublishedMessages { get { lock (Gate) return Outbox.Count(o => !o.Published); } }

    // Like a database sequence: ids are never reused, gaps after failures are normal.
    internal int NextOrderId() { lock (Gate) return ++_lastOrderId; }
}

public sealed class InMemoryUnitOfWorkFactory(InMemoryDatabase database, DomainEventDispatcher dispatcher) : IUnitOfWorkFactory
{
    public IUnitOfWork Begin() => new InMemoryUnitOfWork(database, dispatcher);
}

internal sealed class InMemoryUnitOfWork : IUnitOfWork, IOrderRepository, IProductRepository, ICheckoutRepository, IOutbox, IInbox
{
    private readonly InMemoryDatabase _db;
    private readonly DomainEventDispatcher _dispatcher;
    private readonly Dictionary<int, Order> _orders = new();
    private readonly HashSet<int> _newOrders = new();
    private readonly Dictionary<int, CheckoutState> _checkouts = new();
    private readonly HashSet<int> _newCheckouts = new();
    private readonly List<object> _outgoing = new();
    private readonly HashSet<Guid> _handled = new();
    private bool _committed;

    public InMemoryUnitOfWork(InMemoryDatabase db, DomainEventDispatcher dispatcher) { _db = db; _dispatcher = dispatcher; }

    public IOrderRepository Orders => this;
    public IProductRepository Products => this;
    public ICheckoutRepository Checkouts => this;
    public IOutbox Outbox => this;
    public IInbox Inbox => this;

    public int NextId() => _db.NextOrderId();

    public void Add(Order order) { _orders[order.Id] = order; _newOrders.Add(order.Id); }

    public Order Get(int id)
    {
        if (_orders.TryGetValue(id, out var tracked)) return tracked;
        InMemoryDatabase.StoredOrder s;
        lock (_db.Gate)
            if (!_db.Orders.TryGetValue(id, out s!)) throw new KeyNotFoundException($"Order {id} not found");
        return _orders[id] = Order.Restore(s.Id, s.Email, s.Lines, s.Status, s.PlacedAt, s.RejectionReason, s.Version);
    }

    public IReadOnlyList<Order> ForCustomer(string email)
    {
        int[] ids;
        lock (_db.Gate) ids = _db.Orders.Values.Where(o => o.Email == email).Select(o => o.Id).ToArray();
        return ids.Select(Get).ToList();
    }

    public void Add(CheckoutState checkout) { _checkouts[checkout.OrderId] = checkout; _newCheckouts.Add(checkout.OrderId); }

    CheckoutState ICheckoutRepository.Get(int orderId)
    {
        if (_checkouts.TryGetValue(orderId, out var tracked)) return tracked;
        InMemoryDatabase.StoredCheckout s;
        lock (_db.Gate)
            if (!_db.Checkouts.TryGetValue(orderId, out s!)) throw new KeyNotFoundException($"No checkout for order {orderId}");
        return _checkouts[orderId] = new CheckoutState(s.OrderId, s.Amount, s.Step, s.PaymentDeadline, s.Version);
    }

    public IReadOnlyList<int> WaitingForPayment()
    {
        lock (_db.Gate) return _db.Checkouts.Values.Where(c => c.Step == CheckoutStep.Charging).Select(c => c.OrderId).ToList();
    }

    public Product? Find(string sku) { lock (_db.Gate) return _db.Products.GetValueOrDefault(sku); }

    public void Enqueue(object message) => _outgoing.Add(message);

    public bool TryRecord(Guid messageId)
    {
        lock (_db.Gate) if (_db.Inbox.Contains(messageId)) return false;
        return _handled.Add(messageId);
    }

    public void Commit()
    {
        if (_committed) throw new InvalidOperationException("A unit of work commits once.");
        lock (_db.Gate)
        {
            // 1. Check everything first (optimistic concurrency, and a duplicate handled meanwhile)...
            foreach (var o in _orders.Values.Where(o => !_newOrders.Contains(o.Id)))
                if (_db.Orders[o.Id].Version != o.Version)
                    throw new ConcurrencyException($"Order {o.Id} was changed by someone else.");
            foreach (var c in _checkouts.Values.Where(c => !_newCheckouts.Contains(c.OrderId)))
                if (_db.Checkouts[c.OrderId].Version != c.Version)
                    throw new ConcurrencyException($"Checkout {c.OrderId} was changed by someone else.");
            if (_handled.Any(_db.Inbox.Contains))
                throw new ConcurrencyException("Message already handled by someone else.");

            // 2. ...then write everything: orders, checkouts, inbox and outbox in one atomic step.
            foreach (var o in _orders.Values)
                _db.Orders[o.Id] = new(o.Id, o.CustomerEmail, o.Lines.ToArray(), o.Status, o.PlacedAt, o.RejectionReason, o.Version + 1);
            foreach (var c in _checkouts.Values)
                _db.Checkouts[c.OrderId] = new(c.OrderId, c.Amount, c.Step, c.PaymentDeadline, c.Version + 1);
            _db.Inbox.UnionWith(_handled);
            foreach (var m in _outgoing) _db.Outbox.Add(new(Guid.NewGuid(), m));
        }
        _committed = true;

        // 3. Only now tell our own read side and email sender.
        var events = _orders.Values.SelectMany(a => a.DomainEvents).ToList();
        foreach (var a in _orders.Values) a.ClearDomainEvents();
        _dispatcher.Dispatch(events);
    }

    public void Dispose() { /* uncommitted changes simply disappear with this object */ }
}

// Sprint 4: publishes what the outbox holds, oldest first. If the broker is down it stops
// and tries again next time. Marking happens after publishing, so a crash in between
// sends a message twice: at-least-once. That is why every consumer has an inbox.
public sealed class OutboxRelay(InMemoryDatabase database, IMessageBus bus)
{
    public int PublishPending()
    {
        lock (database.Gate)
        {
            var published = 0;
            foreach (var record in database.Outbox.Where(o => !o.Published))
            {
                try { bus.Publish(new Envelope(record.MessageId, record.Message)); }
                catch (BrokerUnavailableException) { break; }
                record.Published = true;
                published++;
            }
            return published;
        }
    }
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
