namespace Northwind.Messaging;

public sealed record Envelope(Guid MessageId, object Message);

public sealed class BrokerUnavailableException() : Exception("Message broker unavailable");

public interface IMessageBus
{
    void Publish(Envelope envelope);
}

// An in-memory broker with the two properties of real ones that matter here:
// it can be down, and it delivers at least once (sometimes twice).
public sealed class InMemoryBroker : IMessageBus
{
    private readonly Queue<Envelope> _queue = new();
    private readonly List<(Type Type, Action<Envelope> Handler)> _subscribers = new();

    public bool IsDown { get; set; }
    public bool DeliverEverythingTwice { get; set; }
    public int Pending => _queue.Count;

    public void Subscribe<TMessage>(Action<Envelope> handler) => _subscribers.Add((typeof(TMessage), handler));

    public void Publish(Envelope envelope)
    {
        if (IsDown) throw new BrokerUnavailableException();
        _queue.Enqueue(envelope);
        if (DeliverEverythingTwice) _queue.Enqueue(envelope);
    }

    public bool DeliverOne()
    {
        if (IsDown || _queue.Count == 0) return false;
        var envelope = _queue.Dequeue();
        foreach (var (type, handler) in _subscribers)
            if (type == envelope.Message.GetType()) handler(envelope);
        return true;
    }
}
