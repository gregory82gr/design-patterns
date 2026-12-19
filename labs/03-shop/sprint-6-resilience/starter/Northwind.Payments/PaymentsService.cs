using Northwind.Contracts;
using Northwind.Messaging;

namespace Northwind.Payments;

public sealed record PaymentResult(bool Approved, string? TransactionId, string? Reason)
{
    public static PaymentResult Approve(string transactionId) => new(true, transactionId, null);
    public static PaymentResult Decline(string reason) => new(false, null, reason);
}

// The card processor, a third party. Its own requests are idempotent per order id.
public interface IPaymentGateway
{
    PaymentResult Charge(int orderId, decimal amount);
    void Refund(int orderId, decimal amount);
}

// The processor's sandbox: approves everything unless told otherwise.
public sealed class SandboxPaymentGateway : IPaymentGateway
{
    private int _nextTransaction;

    public string? DeclineWith { get; set; }
    public List<(int OrderId, decimal Amount)> Charges { get; } = new();
    public List<(int OrderId, decimal Amount)> Refunds { get; } = new();

    public PaymentResult Charge(int orderId, decimal amount)
    {
        if (DeclineWith is not null) return PaymentResult.Decline(DeclineWith);
        Charges.Add((orderId, amount));
        return PaymentResult.Approve($"TX-{++_nextTransaction:000}");
    }

    public void Refund(int orderId, decimal amount) => Refunds.Add((orderId, amount));
}

// Sprint 5: takes the money. Same shape as Inventory: inbox, work, outbox, one lock.
public sealed class PaymentsService(IMessageBus bus, IPaymentGateway gateway)
{
    private readonly object _gate = new();
    private readonly HashSet<Guid> _inbox = new();
    private readonly List<(Envelope Envelope, bool Sent)> _outbox = new();

    public void Handle(Envelope envelope)
    {
        lock (_gate)
        {
            if (!_inbox.Add(envelope.MessageId)) return;

            switch (envelope.Message)
            {
                case ChargePayment m:
                    var result = gateway.Charge(m.OrderId, m.Amount);
                    Send(result.Approved
                        ? new PaymentSucceeded(m.OrderId, result.TransactionId!)
                        : new PaymentFailed(m.OrderId, result.Reason!));
                    break;
                case RefundPayment m:
                    gateway.Refund(m.OrderId, m.Amount);
                    Send(new PaymentRefunded(m.OrderId));
                    break;
            }
        }
    }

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
                catch (BrokerUnavailableException) { break; }
                _outbox[i] = (_outbox[i].Envelope, true);
                published++;
            }
            return published;
        }
    }
}
