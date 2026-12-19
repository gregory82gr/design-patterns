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
    ICheckoutRepository Checkouts { get; }
    IOutbox Outbox { get; }
    IInbox Inbox { get; }
    void Commit();
}

// Sprint 4: messages for other services are saved in the same commit as the change
// that caused them, and published later by a relay. No commit, no message; no message lost.
public interface IOutbox
{
    void Enqueue(object message);
}

// Sprint 4: remembers which incoming messages were already handled, in the same commit
// as the handling, so a duplicate delivery changes nothing.
public interface IInbox
{
    bool TryRecord(Guid messageId); // false: seen before, skip it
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

// Sprint 3: handlers are isolated. A failing email must not stop the read models
// from being updated (the order is already committed; there is no going back).
public sealed class DomainEventDispatcher(params IDomainEventHandler[] handlers)
{
    private readonly List<string> _errors = new();

    public IReadOnlyList<string> Errors => _errors;

    public void Dispatch(IEnumerable<IDomainEvent> events)
    {
        foreach (var e in events)
            foreach (var handler in handlers)
            {
                try { handler.Handle(e); }
                catch (Exception ex) { _errors.Add($"{handler.GetType().Name} failed on {e.GetType().Name}: {ex.Message}"); }
            }
    }
}
