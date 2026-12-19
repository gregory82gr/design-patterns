using Northwind.Domain;

namespace Northwind.Application;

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

// Sprint 2: one unit of work per use case. Everything loaded through it is saved
// together on Commit, or not at all. Disposing without Commit discards the changes.
public interface IUnitOfWork : IDisposable
{
    IOrderRepository Orders { get; }
    IProductRepository Products { get; }
    void Commit();
}

public interface IUnitOfWorkFactory
{
    IUnitOfWork Begin();
}

public sealed class ConcurrencyException(string message) : Exception(message);

public interface INotifier
{
    void Send(string to, string message);
}

public interface IClock
{
    DateTime Now { get; }
}

// Called after a successful commit, never before.
public interface IDomainEventHandler
{
    void Handle(IDomainEvent domainEvent);
}

public sealed class DomainEventDispatcher(params IDomainEventHandler[] handlers)
{
    public void Dispatch(IEnumerable<IDomainEvent> events)
    {
        foreach (var e in events)
            foreach (var handler in handlers) handler.Handle(e);
    }
}
