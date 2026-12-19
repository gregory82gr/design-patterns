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

// Sprint 4: Ordering keeps only the catalogue. Stock moved to the Inventory service.
public sealed class Product
{
    public Product(string sku, string name, decimal price)
    {
        Sku = sku; Name = name; Price = price;
    }

    public string Sku { get; }
    public string Name { get; }
    public decimal Price { get; }
}

// Sprint 4: an order waits for Inventory's answer before it is confirmed.
public enum OrderStatus { Pending, Confirmed, Rejected, Cancelled }

public sealed record OrderLine(string Sku, string Name, int Quantity, decimal UnitPrice)
{
    public decimal Amount => Quantity * UnitPrice;
}

public sealed record OrderPlaced(int OrderId, string CustomerEmail, decimal Total, IReadOnlyList<OrderLine> Lines, DateTime At) : IDomainEvent;
public sealed record OrderConfirmed(int OrderId, string CustomerEmail, decimal Total, IReadOnlyList<OrderLine> Lines, DateTime PlacedAt) : IDomainEvent;
public sealed record OrderRejected(int OrderId, string CustomerEmail, string Reason) : IDomainEvent;
public sealed record OrderCancelled(int OrderId, string CustomerEmail, IReadOnlyList<OrderLine> Lines, decimal Total, DateTime PlacedAt, bool WasConfirmed) : IDomainEvent;

// Sprint 2: the Order protects its own rules. Sprint 4: it also copes with answers
// that arrive late, twice, or after the customer changed their mind.
public sealed class Order : AggregateRoot
{
    public const int MaxPerLine = 10;
    private readonly List<OrderLine> _lines;

    private Order(int id, string email, IEnumerable<OrderLine> lines, OrderStatus status, DateTime placedAt, string? rejectionReason)
    {
        Id = id; CustomerEmail = email; _lines = lines.ToList(); Status = status; PlacedAt = placedAt; RejectionReason = rejectionReason;
    }

    public int Id { get; }
    public string CustomerEmail { get; }
    public IReadOnlyList<OrderLine> Lines => _lines;
    public OrderStatus Status { get; private set; }
    public DateTime PlacedAt { get; }
    public string? RejectionReason { get; private set; }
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

        var order = new Order(id, customerEmail, lines, OrderStatus.Pending, at, null);
        order.Raise(new OrderPlaced(id, customerEmail, order.Total, order.Lines, at));
        return order;
    }

    // Inventory reserved the stock. A late answer for a cancelled order changes nothing.
    public void Confirm()
    {
        if (Status != OrderStatus.Pending) return;
        Status = OrderStatus.Confirmed;
        Raise(new OrderConfirmed(Id, CustomerEmail, Total, Lines, PlacedAt));
    }

    public void Reject(string reason)
    {
        if (Status != OrderStatus.Pending) return;
        Status = OrderStatus.Rejected;
        RejectionReason = reason;
        Raise(new OrderRejected(Id, CustomerEmail, reason));
    }

    public void Cancel()
    {
        if (Status == OrderStatus.Cancelled) throw new InvalidOperationException($"Order {Id} is already cancelled");
        if (Status == OrderStatus.Rejected) throw new InvalidOperationException($"Order {Id} was rejected");
        var wasConfirmed = Status == OrderStatus.Confirmed;
        Status = OrderStatus.Cancelled;
        Raise(new OrderCancelled(Id, CustomerEmail, Lines, Total, PlacedAt, wasConfirmed));
    }

    public static Order Restore(int id, string email, IEnumerable<OrderLine> lines, OrderStatus status, DateTime placedAt, string? rejectionReason, int version) =>
        new(id, email, lines, status, placedAt, rejectionReason) { Version = version };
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
