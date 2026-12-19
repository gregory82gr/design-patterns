using Northwind.Contracts;
using Northwind.Domain;

namespace Northwind.Application;

public enum CheckoutStep { ReservingStock, Charging, Completed, Failed, Cancelled }

// Sprint 5: the saga's memory. Saved with the order in the same commit, so a restart
// in the middle of a checkout continues where it stopped.
public sealed class CheckoutState
{
    public static readonly TimeSpan PaymentTimeout = TimeSpan.FromMinutes(15);

    public CheckoutState(int orderId, decimal amount, CheckoutStep step = CheckoutStep.ReservingStock, DateTime? paymentDeadline = null, int version = 0)
    {
        OrderId = orderId; Amount = amount; Step = step; PaymentDeadline = paymentDeadline; Version = version;
    }

    public int OrderId { get; }
    public decimal Amount { get; }
    public CheckoutStep Step { get; private set; }
    public DateTime? PaymentDeadline { get; private set; }
    public int Version { get; }

    // Each transition says what happens next. The outbox carries the commands out.

    public void StockReserved(Order order, IOutbox outbox, DateTime now)
    {
        if (Step != CheckoutStep.ReservingStock) return; // cancelled meanwhile: release was already sent
        Step = CheckoutStep.Charging;
        PaymentDeadline = now + PaymentTimeout;
        outbox.Enqueue(new ChargePayment(OrderId, Amount));
    }

    public void StockRejected(Order order, string reason)
    {
        if (Step != CheckoutStep.ReservingStock) return;
        Step = CheckoutStep.Failed;
        order.Reject(reason);
    }

    public void PaymentSucceeded(Order order, IOutbox outbox)
    {
        if (Step == CheckoutStep.Charging)
        {
            Step = CheckoutStep.Completed;
            order.Confirm();
        }
        else if (Step is CheckoutStep.Failed or CheckoutStep.Cancelled)
        {
            outbox.Enqueue(new RefundPayment(OrderId, Amount)); // the money arrived after we gave up
        }
    }

    public void PaymentFailed(Order order, IOutbox outbox, string reason)
    {
        if (Step != CheckoutStep.Charging) return;
        Fail(order, outbox, "Payment declined: " + reason);
    }

    // Sprint 6: fail fast with an honest message rather than keep the customer waiting.
    public void PaymentUnavailable(Order order, IOutbox outbox)
    {
        if (Step != CheckoutStep.Charging) return;
        Fail(order, outbox, "Payment provider unavailable, please try again later");
    }

    public void CheckDeadline(Order order, IOutbox outbox, DateTime now)
    {
        if (Step == CheckoutStep.Charging && now >= PaymentDeadline) Fail(order, outbox, "Payment timed out");
    }

    // Compensation: undo the steps that already happened, in reverse order.
    private void Fail(Order order, IOutbox outbox, string reason)
    {
        Step = CheckoutStep.Failed;
        outbox.Enqueue(new ReleaseStock(OrderId));
        order.Reject(reason);
    }

    public void Cancelled(IOutbox outbox)
    {
        var wasCompleted = Step == CheckoutStep.Completed;
        Step = CheckoutStep.Cancelled;
        outbox.Enqueue(new ReleaseStock(OrderId));
        if (wasCompleted) outbox.Enqueue(new RefundPayment(OrderId, Amount));
    }
}

public interface ICheckoutRepository
{
    void Add(CheckoutState checkout);
    CheckoutState Get(int orderId);
    IReadOnlyList<int> WaitingForPayment();
}

// Sprint 5: the orchestrator. It reacts to replies from Inventory and Payments and to the
// passing of time. Every reply is handled in one unit of work: inbox + saga + order + outbox.
public sealed class CheckoutSaga(IUnitOfWorkFactory unitOfWork, IClock clock)
{
    public void Handle(Guid messageId, object message)
    {
        using var uow = unitOfWork.Begin();
        if (!uow.Inbox.TryRecord(messageId)) return;

        var orderId = message switch
        {
            StockReserved m => m.OrderId,
            StockRejected m => m.OrderId,
            PaymentSucceeded m => m.OrderId,
            PaymentFailed m => m.OrderId,
            PaymentUnavailable m => m.OrderId,
            _ => (int?)null
        };
        if (orderId is int id)
        {
            var checkout = uow.Checkouts.Get(id);
            var order = uow.Orders.Get(id);
            switch (message)
            {
                case StockReserved: checkout.StockReserved(order, uow.Outbox, clock.Now); break;
                case StockRejected m: checkout.StockRejected(order, m.Reason); break;
                case PaymentSucceeded: checkout.PaymentSucceeded(order, uow.Outbox); break;
                case PaymentFailed m: checkout.PaymentFailed(order, uow.Outbox, m.Reason); break;
                case PaymentUnavailable: checkout.PaymentUnavailable(order, uow.Outbox); break;
            }
        }
        uow.Commit();
    }

    public void CheckTimeouts()
    {
        using var query = unitOfWork.Begin();
        foreach (var id in query.Checkouts.WaitingForPayment())
        {
            using var uow = unitOfWork.Begin();
            uow.Checkouts.Get(id).CheckDeadline(uow.Orders.Get(id), uow.Outbox, clock.Now);
            uow.Commit();
        }
    }
}
