using Northwind.Domain;

namespace Northwind.Application;

// Sprint 3: the read side. Views are shaped for the screens that show them,
// built from domain events, and queried without ever loading an aggregate.
public sealed record OrderSummaryView(int OrderId, string CustomerEmail, string Lines, decimal Total, string Status)
{
    public string Describe() => $"Order #{OrderId} for {CustomerEmail}: {Lines} = {Format.Money(Total)} ({Status})";
}

public interface IOrderReadModel
{
    void Upsert(OrderSummaryView view);
    OrderSummaryView? Find(int orderId);
    IReadOnlyList<OrderSummaryView> ForCustomer(string email);
}

public sealed record ProductSales(string Sku, string Name, int Quantity);

public interface ISalesReadModel
{
    void AddSale(string sku, string name, int quantity);
    void AddRevenue(DateOnly day, decimal amount);
    IReadOnlyList<ProductSales> Products();
    decimal RevenueOn(DateOnly day);
}

// Projectors: event handlers that keep the views up to date.
public sealed class OrderSummaryProjector(IOrderReadModel views) : IDomainEventHandler
{
    public void Handle(IDomainEvent domainEvent)
    {
        switch (domainEvent)
        {
            case OrderPlaced e:
                views.Upsert(new OrderSummaryView(e.OrderId, e.CustomerEmail,
                    string.Join(", ", e.Lines.Select(l => $"{l.Quantity} x {l.Name}")), e.Total, "Pending"));
                break;
            case OrderConfirmed e: SetStatus(e.OrderId, "Confirmed"); break;
            case OrderRejected e: SetStatus(e.OrderId, "Rejected: " + e.Reason); break;
            case OrderCancelled e: SetStatus(e.OrderId, "Cancelled"); break;
        }
    }

    private void SetStatus(int orderId, string status)
    {
        var view = views.Find(orderId) ?? throw new InvalidOperationException($"No view for order {orderId}");
        views.Upsert(view with { Status = status });
    }
}

public sealed class SalesProjector(ISalesReadModel sales) : IDomainEventHandler
{
    public void Handle(IDomainEvent domainEvent)
    {
        switch (domainEvent)
        {
            // Sprint 4: a sale is a confirmed order, not a pending one.
            case OrderConfirmed e:
                foreach (var l in e.Lines) sales.AddSale(l.Sku, l.Name, l.Quantity);
                sales.AddRevenue(DateOnly.FromDateTime(e.PlacedAt), e.Total);
                break;
            case OrderCancelled { WasConfirmed: true } e:
                foreach (var l in e.Lines) sales.AddSale(l.Sku, l.Name, -l.Quantity);
                sales.AddRevenue(DateOnly.FromDateTime(e.PlacedAt), -e.Total);
                break;
        }
    }
}

// Queries depend on read models only.
public sealed class OrderQueries(IOrderReadModel views)
{
    public string Summary(int id) => (views.Find(id) ?? throw new KeyNotFoundException($"Order {id} not found")).Describe();

    public IReadOnlyList<string> History(string email) => views.ForCustomer(email).OrderBy(v => v.OrderId).Select(v => v.Describe()).ToList();
}

public sealed class SalesQueries(ISalesReadModel sales)
{
    public IReadOnlyList<ProductSales> TopProducts(int count) =>
        sales.Products().Where(p => p.Quantity > 0).OrderByDescending(p => p.Quantity).ThenBy(p => p.Sku).Take(count).ToList();

    public decimal RevenueOn(DateOnly day) => sales.RevenueOn(day);
}
