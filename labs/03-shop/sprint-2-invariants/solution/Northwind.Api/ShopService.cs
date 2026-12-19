using Northwind.Application;
using Northwind.Infrastructure;

namespace Northwind;

// Composition root and backwards-compatible facade.
public class ShopService
{
    private readonly IUnitOfWorkFactory _unitOfWork;
    private readonly PlaceOrderHandler _place;
    private readonly CancelOrderHandler _cancel;
    private readonly OrderQueries _queries;

    public ShopService(IClock? clock = null, INotifier? notifier = null)
    {
        var dispatcher = new DomainEventDispatcher(new SendOrderEmails(notifier ?? new InMemoryNotifier()));
        _unitOfWork = new InMemoryUnitOfWorkFactory(new InMemoryDatabase(), dispatcher);
        _place = new PlaceOrderHandler(_unitOfWork, clock ?? new SystemClock());
        _cancel = new CancelOrderHandler(_unitOfWork);
        _queries = new OrderQueries(_unitOfWork);
    }

    public int PlaceOrder(string email, Dictionary<string, int> items) => _place.Handle(new PlaceOrder(email, items));
    public void CancelOrder(int id) => _cancel.Handle(new CancelOrder(id));
    public string OrderSummary(int id) => _queries.Summary(id);
    public List<string> History(string email) => _queries.History(email).ToList();

    public int StockOf(string sku)
    {
        using var uow = _unitOfWork.Begin();
        return uow.Products.Find(sku)!.Stock;
    }
}
