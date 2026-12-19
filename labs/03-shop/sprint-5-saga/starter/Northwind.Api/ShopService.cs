using Northwind.Application;
using Northwind.Contracts;
using Northwind.Infrastructure;
using Northwind.Inventory;
using Northwind.Messaging;

namespace Northwind;

// Composition root and backwards-compatible facade.
// Sprint 4: two services, Ordering and Inventory, joined only by a message broker.
// In production they would be two processes; here ProcessMessages() plays the role of time passing.
public class ShopService
{
    private readonly IUnitOfWorkFactory _unitOfWork;
    private readonly DomainEventDispatcher _dispatcher;
    private readonly PlaceOrderHandler _place;
    private readonly CancelOrderHandler _cancel;
    private readonly OrderQueries _orders;
    private readonly SalesQueries _sales;
    private readonly OutboxRelay _relay;
    private readonly InventoryService _inventory;

    public ShopService(IClock? clock = null, INotifier? notifier = null)
    {
        var views = new InMemoryOrderReadModel();
        var sales = new InMemorySalesReadModel();
        _dispatcher = new DomainEventDispatcher(
            new OrderSummaryProjector(views),
            new SalesProjector(sales),
            new SendOrderEmails(notifier ?? new InMemoryNotifier()));
        Database = new InMemoryDatabase();
        _unitOfWork = new InMemoryUnitOfWorkFactory(Database, _dispatcher);
        _place = new PlaceOrderHandler(_unitOfWork, clock ?? new SystemClock());
        _cancel = new CancelOrderHandler(_unitOfWork);
        _orders = new OrderQueries(views);
        _sales = new SalesQueries(sales);

        _relay = new OutboxRelay(Database, Broker);
        _inventory = new InventoryService(Broker, InventoryService.InitialStock());
        var replies = new StockReplyHandler(_unitOfWork);
        Broker.Subscribe<OrderSubmitted>(_inventory.Handle);
        Broker.Subscribe<OrderWithdrawn>(_inventory.Handle);
        Broker.Subscribe<StockReserved>(e => replies.Handle(e.MessageId, e.Message));
        Broker.Subscribe<StockRejected>(e => replies.Handle(e.MessageId, e.Message));
    }

    public InMemoryBroker Broker { get; } = new();
    public InMemoryDatabase Database { get; }

    public int PlaceOrder(string email, Dictionary<string, int> items) => _place.Handle(new PlaceOrder(email, items));
    public void CancelOrder(int id) => _cancel.Handle(new CancelOrder(id));
    public string OrderSummary(int id) => _orders.Summary(id);
    public List<string> History(string email) => _orders.History(email).ToList();
    public IReadOnlyList<ProductSales> TopProducts(int count) => _sales.TopProducts(count);
    public decimal RevenueOn(DateOnly day) => _sales.RevenueOn(day);
    public IReadOnlyList<string> HandlerErrors => _dispatcher.Errors;
    public int StockOf(string sku) => _inventory.StockOf(sku);

    // Relays both outboxes and delivers until nothing moves. Returns the messages delivered.
    public int ProcessMessages()
    {
        var delivered = 0;
        while (true)
        {
            var published = _relay.PublishPending() + _inventory.PublishPending();
            var before = delivered;
            while (Broker.DeliverOne()) delivered++;
            if (published == 0 && delivered == before) return delivered;
        }
    }
}
