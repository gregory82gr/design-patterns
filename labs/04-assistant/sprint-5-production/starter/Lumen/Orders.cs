namespace Lumen;

public sealed record Order(int Id, string CustomerId, string Product, decimal Total, DateOnly Delivered);

/// <summary>Where orders live. The agent never touches it directly, only through <see cref="SupportTools"/>.</summary>
public interface IOrderStore
{
    Order? Find(int id);
    void Refund(int id);
    int CreateReplacement(int id);
}

public sealed class InMemoryOrderStore : IOrderStore
{
    private readonly Dictionary<int, Order> _orders;
    private int _nextId = 2000;

    public InMemoryOrderStore(params Order[] orders) => _orders = orders.ToDictionary(o => o.Id);

    public List<int> Refunded { get; } = [];
    public List<int> Replaced { get; } = [];

    public Order? Find(int id) => _orders.GetValueOrDefault(id);
    public void Refund(int id) => Refunded.Add(id);

    public int CreateReplacement(int id)
    {
        Replaced.Add(id);
        return _nextId++;
    }
}

/// <summary>Who is signed in. Comes from the login, never from the chat.</summary>
public interface ICurrentCustomer
{
    string Id { get; }
}
