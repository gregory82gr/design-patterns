using Northwind.Application;
using Northwind.Infrastructure;

namespace Northwind;

// Composition root and backwards-compatible facade.
// Commands go to the write side (aggregates + unit of work); queries go to read models.
public class ShopService
{
    private readonly IUnitOfWorkFactory _unitOfWork;
    private readonly DomainEventDispatcher _dispatcher;
    private readonly PlaceOrderHandler _place;
    private readonly CancelOrderHandler _cancel;
    private readonly OrderQueries _orders;
    private readonly SalesQueries _sales;

    public ShopService(IClock? clock = null, INotifier? notifier = null)
    {
        var views = new InMemoryOrderReadModel();
        var sales = new InMemorySalesReadModel();
        _dispatcher = new DomainEventDispatcher(
            new OrderSummaryProjector(views),
            new SalesProjector(sales),
            new SendOrderEmails(notifier ?? new InMemoryNotifier()));
        _unitOfWork = new InMemoryUnitOfWorkFactory(new InMemoryDatabase(), _dispatcher);
        _place = new PlaceOrderHandler(_unitOfWork, clock ?? new SystemClock());
        _cancel = new CancelOrderHandler(_unitOfWork);
        _orders = new OrderQueries(views);
        _sales = new SalesQueries(sales);
    }

    public int PlaceOrder(string email, Dictionary<string, int> items) => _place.Handle(new PlaceOrder(email, items));
    public void CancelOrder(int id) => _cancel.Handle(new CancelOrder(id));
    public string OrderSummary(int id) => _orders.Summary(id);
    public List<string> History(string email) => _orders.History(email).ToList();
    public IReadOnlyList<ProductSales> TopProducts(int count) => _sales.TopProducts(count);
    public decimal RevenueOn(DateOnly day) => _sales.RevenueOn(day);
    public IReadOnlyList<string> HandlerErrors => _dispatcher.Errors;

    public int StockOf(string sku)
    {
        using var uow = _unitOfWork.Begin();
        return uow.Products.Find(sku)!.Stock;
    }
}
