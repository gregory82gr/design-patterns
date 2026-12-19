namespace Cafe;

// Sprint 4: the event the till announces. Immutable, so no listener can change
// what the next listener sees.
public sealed record OrderPlaced(int Number, IReadOnlyList<PricedLine> Lines, decimal Total, string? Email, DateTime At);

// The Observer interface. The till knows only this, never the kitchen or the email server.
public interface IOrderListener
{
    void OnOrderPlaced(OrderPlaced order);
}

public sealed class KitchenScreen : IOrderListener
{
    public List<string> Tickets { get; } = new();

    public void OnOrderPlaced(OrderPlaced order)
    {
        foreach (var food in order.Lines.Where(l => !l.IsDrink))
            Tickets.Add($"#{order.Number}: {food.Quantity} x {food.Description}");
    }
}

public interface IEmailGateway
{
    void Send(string to, string subject, string body);
}

public sealed class EmailReceipts(IEmailGateway gateway) : IOrderListener
{
    public void OnOrderPlaced(OrderPlaced order)
    {
        if (order.Email is null) return;
        gateway.Send(order.Email, $"Your Brew & Byte order #{order.Number}", $"Total: {Money.Format(order.Total)}");
    }
}

public sealed class LoyaltyProgram : IOrderListener
{
    private readonly Dictionary<string, int> _points = new();

    public int PointsOf(string email) => _points.GetValueOrDefault(email);

    public void OnOrderPlaced(OrderPlaced order)
    {
        if (order.Email is null) return;
        _points[order.Email] = PointsOf(order.Email) + (int)Math.Floor(order.Total); // 1 point per whole euro
    }
}

public sealed class CustomerDisplay : IOrderListener
{
    public List<string> Messages { get; } = new();
    public void OnOrderPlaced(OrderPlaced order) => Messages.Add($"Order #{order.Number} is being prepared");
}
