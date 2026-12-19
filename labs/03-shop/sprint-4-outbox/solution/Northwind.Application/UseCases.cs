using System.Globalization;
using Northwind.Contracts;
using Northwind.Domain;

namespace Northwind.Application;

public sealed record PlaceOrder(string CustomerEmail, IReadOnlyDictionary<string, int> Items);
public sealed record CancelOrder(int OrderId);

// The use case orchestrates; the aggregates decide.
public sealed class PlaceOrderHandler(IUnitOfWorkFactory unitOfWork, IClock clock)
{
    public int Handle(PlaceOrder command)
    {
        if (command.Items.Count == 0) throw new ArgumentException("Empty order");
        using var uow = unitOfWork.Begin();

        var products = new List<(Product Product, int Quantity)>();
        foreach (var (sku, quantity) in command.Items)
            products.Add((uow.Products.Find(sku) ?? throw new ArgumentException("Unknown product: " + sku), quantity));

        var lines = products.Select(p => new OrderLine(p.Product.Sku, p.Product.Name, p.Quantity, p.Product.Price)).ToList();
        var order = Order.Place(uow.Orders.NextId(), command.CustomerEmail, lines, clock.Now);

        // Stock is no longer ours to take. We ask Inventory, in the same commit as the order.
        uow.Orders.Add(order);
        uow.Outbox.Enqueue(new OrderSubmitted(order.Id, lines.Select(l => new StockLine(l.Sku, l.Quantity)).ToList()));
        uow.Commit();
        return order.Id;
    }
}

public sealed class CancelOrderHandler(IUnitOfWorkFactory unitOfWork)
{
    public void Handle(CancelOrder command)
    {
        using var uow = unitOfWork.Begin();
        var order = uow.Orders.Get(command.OrderId);
        order.Cancel();
        uow.Outbox.Enqueue(new OrderWithdrawn(order.Id)); // Inventory releases whatever it reserved
        uow.Commit();
    }
}

// Sprint 4: Inventory's answers. Idempotent: the broker delivers at least once.
public sealed class StockReplyHandler(IUnitOfWorkFactory unitOfWork)
{
    public void Handle(Guid messageId, object message)
    {
        using var uow = unitOfWork.Begin();
        if (!uow.Inbox.TryRecord(messageId)) return;

        switch (message)
        {
            case StockReserved m: uow.Orders.Get(m.OrderId).Confirm(); break;
            case StockRejected m: uow.Orders.Get(m.OrderId).Reject(m.Reason); break;
        }
        uow.Commit();
    }
}

// Side effects of domain events: emails go out only for committed changes.
// Sprint 4: the thank-you email waits for the confirmation.
public sealed class SendOrderEmails(INotifier notifier) : IDomainEventHandler
{
    public void Handle(IDomainEvent domainEvent)
    {
        switch (domainEvent)
        {
            case OrderConfirmed e: notifier.Send(e.CustomerEmail, $"Thank you for order #{e.OrderId}, total {Format.Money(e.Total)}"); break;
            case OrderRejected e: notifier.Send(e.CustomerEmail, $"Sorry, order #{e.OrderId} was rejected: {e.Reason}"); break;
            case OrderCancelled e: notifier.Send(e.CustomerEmail, $"Order #{e.OrderId} was cancelled"); break;
        }
    }
}

internal static class Format
{
    public static string Money(decimal amount) => amount.ToString("0.00", CultureInfo.InvariantCulture);
}
