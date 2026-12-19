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
    private readonly List<Envelope> _queue = new();
    private readonly HashSet<Type> _paused = new();
    private readonly List<(Type Type, Action<Envelope> Handler)> _subscribers = new();

    public bool IsDown { get; set; }
    public bool DeliverEverythingTwice { get; set; }
    public int Pending => _queue.Count;

    // Sprint 5: hold back one kind of message, as if its consumer were slow or offline.
    public void Pause<TMessage>() => _paused.Add(typeof(TMessage));
    public void Resume<TMessage>() => _paused.Remove(typeof(TMessage));

    public void Subscribe<TMessage>(Action<Envelope> handler) => Subscribe(typeof(TMessage), handler);
    public void Subscribe(Type messageType, Action<Envelope> handler) => _subscribers.Add((messageType, handler));

    public void Publish(Envelope envelope)
    {
        if (IsDown) throw new BrokerUnavailableException();
        _queue.Add(envelope);
        if (DeliverEverythingTwice) _queue.Add(envelope);
    }

    public bool DeliverOne()
    {
        if (IsDown) return false;
        var index = _queue.FindIndex(e => !_paused.Contains(e.Message.GetType()));
        if (index < 0) return false;
        var envelope = _queue[index];
        _queue.RemoveAt(index);
        foreach (var (type, handler) in _subscribers)
            if (type == envelope.Message.GetType()) handler(envelope);
        return true;
    }
}
