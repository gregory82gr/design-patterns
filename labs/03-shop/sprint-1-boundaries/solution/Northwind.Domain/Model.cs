namespace Northwind.Domain;

public sealed class Product(string sku, string name, decimal price, int stock)
{
    public string Sku { get; } = sku;
    public string Name { get; } = name;
    public decimal Price { get; } = price;
    public int Stock { get; private set; } = stock;

    public void Take(int quantity)
    {
        if (Stock < quantity) throw new InvalidOperationException("Out of stock: " + Sku);
        Stock -= quantity;
    }

    public void Return(int quantity) => Stock += quantity;
}

public enum OrderStatus { Placed, Cancelled }

public sealed record OrderLine(string Sku, string Name, int Quantity, decimal UnitPrice)
{
    public decimal Amount => Quantity * UnitPrice;
}

// Still a bag of data in sprint 1: the rules live in the use cases. Sprint 2 changes that.
public sealed class Order
{
    public int Id { get; set; }
    public string CustomerEmail { get; set; } = "";
    public List<OrderLine> Lines { get; } = new();
    public decimal Total { get; set; }
    public OrderStatus Status { get; set; } = OrderStatus.Placed;
    public DateTime PlacedAt { get; set; }
}

// A pure business rule: no I/O, no clock, no database. Trivial to test.
public static class PricingPolicy
{
    public const decimal BigOrderThreshold = 100m;

    public static decimal TotalFor(IEnumerable<OrderLine> lines)
    {
        var total = lines.Sum(l => l.Amount);
        return total > BigOrderThreshold ? Math.Round(total * 0.9m, 2, MidpointRounding.AwayFromZero) : total;
    }
}
