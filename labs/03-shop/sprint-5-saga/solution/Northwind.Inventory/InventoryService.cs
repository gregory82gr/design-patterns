using Northwind.Contracts;
using Northwind.Messaging;

namespace Northwind.Inventory;

// Sprint 4: stock lives here now (sprint 5: it obeys the saga's commands), in its own "database" (the fields below, guarded by one lock).
// It talks to Ordering only through messages, with its own inbox and outbox.
public sealed class InventoryService(IMessageBus bus, IReadOnlyDictionary<string, int> initialStock)
{
    private readonly object _gate = new();
    private readonly Dictionary<string, int> _stock = new(initialStock);
    private readonly Dictionary<int, StockLine[]> _reservations = new();
    private readonly HashSet<int> _withdrawnBeforeSubmitted = new();
    private readonly HashSet<int> _rejected = new();
    private readonly HashSet<Guid> _inbox = new();
    private readonly List<(Envelope Envelope, bool Sent)> _outbox = new();

    public static IReadOnlyDictionary<string, int> InitialStock() =>
        new Dictionary<string, int> { ["KB-01"] = 10, ["MS-02"] = 25, ["MN-27"] = 3 };

    public int StockOf(string sku) { lock (_gate) return _stock.GetValueOrDefault(sku); }

    public void Handle(Envelope envelope)
    {
        lock (_gate)
        {
            // Idempotent consumer: the broker may deliver the same message twice.
            if (!_inbox.Add(envelope.MessageId)) return;

            switch (envelope.Message)
            {
                case ReserveStock m: Reserve(m); break;
                case ReleaseStock m: Release(m.OrderId); break;
            }
        }
    }

    private void Reserve(ReserveStock m)
    {
        if (_withdrawnBeforeSubmitted.Remove(m.OrderId)) return; // cancelled before we even saw it
        var missing = m.Lines.FirstOrDefault(l => _stock.GetValueOrDefault(l.Sku) < l.Quantity);
        if (missing is not null)
        {
            _rejected.Add(m.OrderId);
            Send(new StockRejected(m.OrderId, "Out of stock: " + missing.Sku));
            return;
        }
        foreach (var l in m.Lines) _stock[l.Sku] -= l.Quantity; // all lines or none
        _reservations[m.OrderId] = m.Lines.ToArray();
        Send(new StockReserved(m.OrderId));
    }

    private void Release(int orderId)
    {
        if (_reservations.Remove(orderId, out var lines))
            foreach (var l in lines) _stock[l.Sku] += l.Quantity;
        else if (!_rejected.Contains(orderId))
            _withdrawnBeforeSubmitted.Add(orderId);
    }

    // Written under the same lock as the stock change: the outbox pattern.
    private void Send(object message) => _outbox.Add((new Envelope(Guid.NewGuid(), message), false));

    public int PublishPending()
    {
        lock (_gate)
        {
            var published = 0;
            for (var i = 0; i < _outbox.Count; i++)
            {
                if (_outbox[i].Sent) continue;
                try { bus.Publish(_outbox[i].Envelope); }
                catch (BrokerUnavailableException) { break; } // try again later, in order
                _outbox[i] = (_outbox[i].Envelope, true);
                published++;
            }
            return published;
        }
    }
}
