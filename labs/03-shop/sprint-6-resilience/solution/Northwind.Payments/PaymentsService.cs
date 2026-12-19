using Northwind.Contracts;
using Northwind.Messaging;
using Northwind.Resilience;

namespace Northwind.Payments;

public sealed record PaymentResult(bool Approved, string? TransactionId, string? Reason)
{
    public static PaymentResult Approve(string transactionId) => new(true, transactionId, null);
    public static PaymentResult Decline(string reason) => new(false, null, reason);
}

// Sprint 6: the provider can fail. Transient failures (timeouts, 503) may succeed if tried again;
// permanent ones (bad configuration) will not. A declined card is not a failure: it is an answer.
public sealed class PaymentGatewayException(string message, bool isTransient) : Exception(message)
{
    public bool IsTransient { get; } = isTransient;
}

// The card processor, a third party. Requests are idempotent per order id:
// charging the same order twice returns the first transaction. That is what makes retries safe.
public interface IPaymentGateway
{
    PaymentResult Charge(int orderId, decimal amount);
    void Refund(int orderId, decimal amount);
}

// The processor's sandbox, with switches for the bad days.
public sealed class SandboxPaymentGateway : IPaymentGateway
{
    private readonly Dictionary<int, string> _transactions = new();
    private int _failNext;

    public string? DeclineWith { get; set; }
    public bool IsDown { get; set; }
    public bool TimeOutAfterNextCharge { get; set; }
    public int Calls { get; private set; }
    public List<(int OrderId, decimal Amount)> Charges { get; } = new();
    public List<(int OrderId, decimal Amount)> Refunds { get; } = new();

    public void FailNext(int calls) => _failNext = calls;

    public PaymentResult Charge(int orderId, decimal amount)
    {
        Calls++;
        ThrowIfUnavailable();
        if (DeclineWith is not null) return PaymentResult.Decline(DeclineWith);
        if (_transactions.TryGetValue(orderId, out var existing)) return PaymentResult.Approve(existing);

        Charges.Add((orderId, amount));
        var transaction = _transactions[orderId] = $"TX-{_transactions.Count + 1:000}";
        if (TimeOutAfterNextCharge)
        {
            TimeOutAfterNextCharge = false;
            throw new PaymentGatewayException("Gateway timeout", isTransient: true); // charged, but we never heard back
        }
        return PaymentResult.Approve(transaction);
    }

    public void Refund(int orderId, decimal amount)
    {
        Calls++;
        ThrowIfUnavailable();
        if (!Refunds.Contains((orderId, amount))) Refunds.Add((orderId, amount));
    }

    private void ThrowIfUnavailable()
    {
        if (IsDown) throw new PaymentGatewayException("Gateway timeout", isTransient: true);
        if (_failNext > 0) { _failNext--; throw new PaymentGatewayException("Gateway timeout", isTransient: true); }
    }
}

// Sprint 6: a decorator that adds the policies around the real gateway.
// Retry is outside the breaker: every attempt counts as a call, and once the circuit
// opens the BrokenCircuitException (not transient) stops the retries at once.
public sealed class ResilientPaymentGateway(IPaymentGateway inner, RetryPolicy retry, CircuitBreaker breaker) : IPaymentGateway
{
    public static bool IsTransient(Exception ex) => ex is PaymentGatewayException { IsTransient: true };

    public PaymentResult Charge(int orderId, decimal amount) =>
        retry.Execute(() => breaker.Execute(() => inner.Charge(orderId, amount)));

    public void Refund(int orderId, decimal amount) =>
        retry.Execute(() => breaker.Execute(() => inner.Refund(orderId, amount)));
}

// Sprint 5: takes the money. Same shape as Inventory: inbox, work, outbox, one lock.
// Sprint 6: when the provider is unavailable, a charge fails fast with a clear answer,
// and a refund is kept and retried until it succeeds. A compensation must never be lost.
public sealed class PaymentsService(IMessageBus bus, IPaymentGateway gateway)
{
    private readonly object _gate = new();
    private readonly HashSet<Guid> _inbox = new();
    private readonly List<(Envelope Envelope, bool Sent)> _outbox = new();
    private readonly List<RefundPayment> _pendingRefunds = new();

    public int PendingRefunds { get { lock (_gate) return _pendingRefunds.Count; } }

    public void Handle(Envelope envelope)
    {
        lock (_gate)
        {
            if (!_inbox.Add(envelope.MessageId)) return;

            switch (envelope.Message)
            {
                case ChargePayment m: Charge(m); break;
                case RefundPayment m: _pendingRefunds.Add(m); RetryRefunds(); break;
            }
        }
    }

    private void Charge(ChargePayment m)
    {
        try
        {
            var result = gateway.Charge(m.OrderId, m.Amount);
            Send(result.Approved
                ? new PaymentSucceeded(m.OrderId, result.TransactionId!)
                : new PaymentFailed(m.OrderId, result.Reason!));
        }
        catch (Exception ex) when (ex is PaymentGatewayException or BrokenCircuitException)
        {
            Send(new PaymentUnavailable(m.OrderId));
        }
    }

    public void RetryRefunds()
    {
        lock (_gate)
        {
            foreach (var refund in _pendingRefunds.ToList())
            {
                try { gateway.Refund(refund.OrderId, refund.Amount); }
                catch (Exception ex) when (ex is PaymentGatewayException or BrokenCircuitException) { return; } // later, in order
                _pendingRefunds.Remove(refund);
                Send(new PaymentRefunded(refund.OrderId));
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
