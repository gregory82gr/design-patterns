using Northwind.Application;
using Northwind.Infrastructure;

namespace Northwind;

// The old public API, kept for the controllers, the admin tool and the nightly job.
// It is now the composition root: it chooses the adapters and wires the use cases.
// Each instance has its own state: no more statics.
public class ShopService
{
    private readonly InMemoryProductRepository _products = new();
    private readonly PlaceOrderHandler _place;
    private readonly CancelOrderHandler _cancel;
    private readonly OrderQueries _queries;

    public ShopService(IClock? clock = null, INotifier? notifier = null)
    {
        var orders = new InMemoryOrderRepository();
        notifier ??= new InMemoryNotifier();
        _place = new PlaceOrderHandler(_products, orders, notifier, clock ?? new SystemClock());
        _cancel = new CancelOrderHandler(_products, orders, notifier);
        _queries = new OrderQueries(orders);
    }

    public int PlaceOrder(string email, Dictionary<string, int> items) => _place.Handle(new PlaceOrder(email, items));
    public void CancelOrder(int id) => _cancel.Handle(new CancelOrder(id));
    public string OrderSummary(int id) => _queries.Summary(id);
    public List<string> History(string email) => _queries.History(email).ToList();
    public int StockOf(string sku) => _products.Find(sku)!.Stock;
}
