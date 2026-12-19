using Northwind.Domain;

namespace Northwind.Application;

// Ports: what the use cases need from the outside world, in the use cases' own words.
// Infrastructure implements them; the use cases never know how.
public interface IProductRepository
{
    Product? Find(string sku);
}

public interface IOrderRepository
{
    int NextId();
    void Add(Order order);
    Order Get(int id);
    IReadOnlyList<Order> ForCustomer(string email);
}

public interface INotifier
{
    void Send(string to, string message);
}

public interface IClock
{
    DateTime Now { get; }
}
