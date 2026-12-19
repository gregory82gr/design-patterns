using System.Globalization;
using Northwind.Domain;

namespace Northwind.Application;

public sealed record PlaceOrder(string CustomerEmail, IReadOnlyDictionary<string, int> Items);
public sealed record CancelOrder(int OrderId);

public sealed class PlaceOrderHandler(IProductRepository products, IOrderRepository orders, INotifier notifier, IClock clock)
{
    public int Handle(PlaceOrder command)
    {
        if (command.Items.Count == 0) throw new ArgumentException("Empty order");

        var order = new Order { Id = orders.NextId(), CustomerEmail = command.CustomerEmail, PlacedAt = clock.Now };
        foreach (var (sku, quantity) in command.Items)
        {
            var product = products.Find(sku) ?? throw new ArgumentException("Unknown product: " + sku);
            if (quantity <= 0) throw new ArgumentException("Quantity must be positive");
            product.Take(quantity); // the partial-stock bug is still here: sprint 2
            order.Lines.Add(new OrderLine(sku, product.Name, quantity, product.Price));
        }
        order.Total = PricingPolicy.TotalFor(order.Lines);

        orders.Add(order);
        notifier.Send(order.CustomerEmail, $"Thank you for order #{order.Id}, total {Format.Money(order.Total)}");
        return order.Id;
    }
}

public sealed class CancelOrderHandler(IProductRepository products, IOrderRepository orders, INotifier notifier)
{
    public void Handle(CancelOrder command)
    {
        var order = orders.Get(command.OrderId);
        if (order.Status == OrderStatus.Cancelled) throw new InvalidOperationException($"Order {order.Id} is already cancelled");
        order.Status = OrderStatus.Cancelled;
        foreach (var line in order.Lines) products.Find(line.Sku)!.Return(line.Quantity);
        notifier.Send(order.CustomerEmail, $"Order #{order.Id} was cancelled");
    }
}

public sealed class OrderQueries(IOrderRepository orders)
{
    public string Summary(int id) => Describe(orders.Get(id));

    public IReadOnlyList<string> History(string email) => orders.ForCustomer(email).OrderBy(o => o.Id).Select(Describe).ToList();

    private static string Describe(Order o) =>
        $"Order #{o.Id} for {o.CustomerEmail}: {string.Join(", ", o.Lines.Select(l => $"{l.Quantity} x {l.Name}"))} = {Format.Money(o.Total)} ({o.Status})";
}

internal static class Format
{
    public static string Money(decimal amount) => amount.ToString("0.00", CultureInfo.InvariantCulture);
}
