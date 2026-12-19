using Northwind.Application;
using Northwind.Contracts;
using Northwind.Infrastructure;
using Northwind.Inventory;
using Northwind.Messaging;
using Northwind.Payments;
using Northwind.Resilience;

namespace Northwind;

// Composition root and backwards-compatible facade.
// Sprint 4: two services, Ordering and Inventory, joined only by a message broker.
// Sprint 5: a third, Payments, and a checkout saga in Ordering that coordinates them.
// Sprint 6: the payment provider is wrapped in retry and circuit-breaker policies.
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
    private readonly PaymentsService _payments;
    private readonly CheckoutSaga _saga;

    public ShopService(IClock? clock = null, INotifier? notifier = null, IPaymentGateway? gateway = null, Action<TimeSpan>? sleep = null)
    {
        clock ??= new SystemClock();
        var now = clock;
        PaymentsBreaker = new CircuitBreaker(() => now.Now, failureThreshold: 3, openFor: TimeSpan.FromSeconds(30));
        var views = new InMemoryOrderReadModel();
        var sales = new InMemorySalesReadModel();
        _dispatcher = new DomainEventDispatcher(
            new OrderSummaryProjector(views),
            new SalesProjector(sales),
            new SendOrderEmails(notifier ?? new InMemoryNotifier()));
        Database = new InMemoryDatabase();
        _unitOfWork = new InMemoryUnitOfWorkFactory(Database, _dispatcher);
        _place = new PlaceOrderHandler(_unitOfWork, clock);
        _cancel = new CancelOrderHandler(_unitOfWork);
        _orders = new OrderQueries(views);
        _sales = new SalesQueries(sales);

        _relay = new OutboxRelay(Database, Broker);
        _inventory = new InventoryService(Broker, InventoryService.InitialStock());
        var resilient = new ResilientPaymentGateway(gateway ?? Gateway,
            RetryPolicy.Exponential(ResilientPaymentGateway.IsTransient, sleep ?? Thread.Sleep), PaymentsBreaker);
        _payments = new PaymentsService(Broker, resilient);
        _saga = new CheckoutSaga(_unitOfWork, clock);

        Broker.Subscribe<ReserveStock>(_inventory.Handle);
        Broker.Subscribe<ReleaseStock>(_inventory.Handle);
        Broker.Subscribe<ChargePayment>(_payments.Handle);
        Broker.Subscribe<RefundPayment>(_payments.Handle);
        foreach (var reply in new[] { typeof(StockReserved), typeof(StockRejected), typeof(PaymentSucceeded), typeof(PaymentFailed), typeof(PaymentUnavailable) })
            Broker.Subscribe(reply, e => _saga.Handle(e.MessageId, e.Message));
    }

    public InMemoryBroker Broker { get; } = new();
    public InMemoryDatabase Database { get; }
    public SandboxPaymentGateway Gateway { get; } = new();
    public CircuitBreaker PaymentsBreaker { get; }
    public int PendingRefunds => _payments.PendingRefunds;

    public int PlaceOrder(string email, Dictionary<string, int> items) => _place.Handle(new PlaceOrder(email, items));
    public void CancelOrder(int id) => _cancel.Handle(new CancelOrder(id));
    public string OrderSummary(int id) => _orders.Summary(id);
    public List<string> History(string email) => _orders.History(email).ToList();
    public IReadOnlyList<ProductSales> TopProducts(int count) => _sales.TopProducts(count);
    public decimal RevenueOn(DateOnly day) => _sales.RevenueOn(day);
    public IReadOnlyList<string> HandlerErrors => _dispatcher.Errors;
    public int StockOf(string sku) => _inventory.StockOf(sku);

    // Checks the saga's deadlines, retries pending refunds, relays every outbox and delivers until nothing moves.
    // Returns the messages delivered.
    public int ProcessMessages()
    {
        _saga.CheckTimeouts();
        _payments.RetryRefunds();
        var delivered = 0;
        while (true)
        {
            var published = _relay.PublishPending() + _inventory.PublishPending() + _payments.PublishPending();
            var before = delivered;
            while (Broker.DeliverOne()) delivered++;
            if (published == 0 && delivered == before) return delivered;
        }
    }
}
