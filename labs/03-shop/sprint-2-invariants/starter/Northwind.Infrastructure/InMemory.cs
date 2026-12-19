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

// Adapters: in-memory today, a database tomorrow. Only this project would change.
public sealed class InMemoryProductRepository(IEnumerable<Product>? products = null) : IProductRepository
{
    private readonly Dictionary<string, Product> _products = (products ?? SeedData.Products()).ToDictionary(p => p.Sku);
    public Product? Find(string sku) => _products.GetValueOrDefault(sku);
}

public sealed class InMemoryOrderRepository : IOrderRepository
{
    private readonly Dictionary<int, Order> _orders = new();
    private int _lastId;

    public int NextId() => ++_lastId;
    public void Add(Order order) => _orders[order.Id] = order;
    public Order Get(int id) => _orders.TryGetValue(id, out var o) ? o : throw new KeyNotFoundException($"Order {id} not found");
    public IReadOnlyList<Order> ForCustomer(string email) => _orders.Values.Where(o => o.CustomerEmail == email).ToList();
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
