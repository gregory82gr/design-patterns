using System.Globalization;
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
        foreach (var (product, quantity) in products) product.Take(quantity); // may throw: then nothing is committed

        uow.Orders.Add(order);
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
        foreach (var line in order.Lines) uow.Products.Find(line.Sku)!.Return(line.Quantity);
        uow.Commit();
    }
}

// Side effects of domain events: emails go out only for committed changes.
public sealed class SendOrderEmails(INotifier notifier) : IDomainEventHandler
{
    public void Handle(IDomainEvent domainEvent)
    {
        switch (domainEvent)
        {
            case OrderPlaced e: notifier.Send(e.CustomerEmail, $"Thank you for order #{e.OrderId}, total {Format.Money(e.Total)}"); break;
            case OrderCancelled e: notifier.Send(e.CustomerEmail, $"Order #{e.OrderId} was cancelled"); break;
        }
    }
}

public sealed class OrderQueries(IUnitOfWorkFactory unitOfWork)
{
    public string Summary(int id)
    {
        using var uow = unitOfWork.Begin();
        return Describe(uow.Orders.Get(id));
    }

    public IReadOnlyList<string> History(string email)
    {
        using var uow = unitOfWork.Begin();
        return uow.Orders.ForCustomer(email).OrderBy(o => o.Id).Select(Describe).ToList();
    }

    private static string Describe(Order o) =>
        $"Order #{o.Id} for {o.CustomerEmail}: {string.Join(", ", o.Lines.Select(l => $"{l.Quantity} x {l.Name}"))} = {Format.Money(o.Total)} ({o.Status})";
}

internal static class Format
{
    public static string Money(decimal amount) => amount.ToString("0.00", CultureInfo.InvariantCulture);
}
