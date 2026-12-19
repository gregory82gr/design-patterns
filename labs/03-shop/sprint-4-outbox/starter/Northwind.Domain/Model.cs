namespace Northwind.Domain;

public interface IDomainEvent;

// Base for aggregates: a version for optimistic concurrency and a list of
// domain events raised by the aggregate's own methods.
public abstract class AggregateRoot
{
    private readonly List<IDomainEvent> _events = new();

    public int Version { get; protected set; }
    public IReadOnlyList<IDomainEvent> DomainEvents => _events;

    protected void Raise(IDomainEvent domainEvent) => _events.Add(domainEvent);
    public void ClearDomainEvents() => _events.Clear();
}

public sealed class Product : AggregateRoot
{
    public Product(string sku, string name, decimal price, int stock)
    {
        Sku = sku; Name = name; Price = price; Stock = stock;
    }

    public string Sku { get; }
    public string Name { get; }
    public decimal Price { get; }
    public int Stock { get; private set; }

    public void Take(int quantity)
    {
        if (Stock < quantity) throw new InvalidOperationException("Out of stock: " + Sku);
        Stock -= quantity;
    }

    public void Return(int quantity) => Stock += quantity;

    // For repositories: rebuild a stored product, version included.
    public static Product Restore(string sku, string name, decimal price, int stock, int version) =>
        new(sku, name, price, stock) { Version = version };
}

public enum OrderStatus { Placed, Cancelled }

public sealed record OrderLine(string Sku, string Name, int Quantity, decimal UnitPrice)
{
    public decimal Amount => Quantity * UnitPrice;
}

public sealed record OrderPlaced(int OrderId, string CustomerEmail, decimal Total, IReadOnlyList<OrderLine> Lines, DateTime At) : IDomainEvent;
public sealed record OrderCancelled(int OrderId, string CustomerEmail, IReadOnlyList<OrderLine> Lines, decimal Total, DateTime PlacedAt) : IDomainEvent;

// Sprint 2: the Order protects its own rules. There is no way to build an invalid order
// or to move it to an impossible status from outside.
public sealed class Order : AggregateRoot
{
    public const int MaxPerLine = 10;
    private readonly List<OrderLine> _lines;

    private Order(int id, string email, IEnumerable<OrderLine> lines, OrderStatus status, DateTime placedAt)
    {
        Id = id; CustomerEmail = email; _lines = lines.ToList(); Status = status; PlacedAt = placedAt;
    }

    public int Id { get; }
    public string CustomerEmail { get; }
    public IReadOnlyList<OrderLine> Lines => _lines;
    public OrderStatus Status { get; private set; }
    public DateTime PlacedAt { get; }
    public decimal Total => PricingPolicy.TotalFor(_lines);

    public static Order Place(int id, string customerEmail, IReadOnlyList<OrderLine> lines, DateTime at)
    {
        if (!customerEmail.Contains('@')) throw new ArgumentException("Invalid email");
        if (lines.Count == 0) throw new ArgumentException("Empty order");
        foreach (var line in lines)
        {
            if (line.Quantity <= 0) throw new ArgumentException("Quantity must be positive");
            if (line.Quantity > MaxPerLine) throw new ArgumentException($"At most {MaxPerLine} of one product per order");
        }

        var order = new Order(id, customerEmail, lines, OrderStatus.Placed, at);
        order.Raise(new OrderPlaced(id, customerEmail, order.Total, order.Lines, at));
        return order;
    }

    public void Cancel()
    {
        if (Status == OrderStatus.Cancelled) throw new InvalidOperationException($"Order {Id} is already cancelled");
        Status = OrderStatus.Cancelled;
        Raise(new OrderCancelled(Id, CustomerEmail, Lines, Total, PlacedAt));
    }

    public static Order Restore(int id, string email, IEnumerable<OrderLine> lines, OrderStatus status, DateTime placedAt, int version) =>
        new(id, email, lines, status, placedAt) { Version = version };
}

public static class PricingPolicy
{
    public const decimal BigOrderThreshold = 100m;

    public static decimal TotalFor(IEnumerable<OrderLine> lines)
    {
        var total = lines.Sum(l => l.Amount);
        return total > BigOrderThreshold ? Math.Round(total * 0.9m, 2, MidpointRounding.AwayFromZero) : total;
    }
}
