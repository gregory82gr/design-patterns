using System.Reflection;
using Northwind.Application;
using Northwind.Contracts;
using Northwind.Infrastructure;
using Xunit;

namespace Northwind.Tests;

// Sprint 5: checkout is a saga. Reserve stock, then charge, then confirm; when a step fails
// or never answers, undo the steps before it. There is no transaction across services.
public class Sprint5_SagaTests
{
    private static readonly DateTime Now = new(2026, 5, 4, 10, 0, 0);
    private static Dictionary<string, int> Items(params (string Sku, int Qty)[] l) => l.ToDictionary(x => x.Sku, x => x.Qty);

    private readonly FakeClock _clock = new(Now);
    private readonly RecordingNotifier _notifier = new();
    private readonly ShopService _shop;

    public Sprint5_SagaTests() => _shop = new ShopService(_clock, _notifier);

    [Fact]
    public void Payments_is_a_separate_service()
    {
        var references = Assembly.Load("Northwind.Payments").GetReferencedAssemblies().Select(a => a.Name!).Where(n => n.StartsWith("Northwind")).Order();
        Assert.Equal(new[] { "Northwind.Contracts", "Northwind.Messaging", "Northwind.Resilience" }, references); // sprint 6 added resilience
    }

    [Fact]
    public void An_order_is_confirmed_only_after_it_is_paid()
    {
        var id = _shop.PlaceOrder("ana@example.com", Items(("KB-01", 2)));
        _shop.ProcessMessages();

        Assert.EndsWith("(Confirmed)", _shop.OrderSummary(id));
        Assert.Equal((id, 99.80m), Assert.Single(_shop.Gateway.Charges));
        Assert.Equal("Thank you for order #1, total 99.80", Assert.Single(_notifier.Sent).Message);
    }

    [Fact]
    public void A_declined_card_releases_the_reserved_stock()
    {
        _shop.Gateway.DeclineWith = "Insufficient funds";

        var id = _shop.PlaceOrder("ana@example.com", Items(("KB-01", 2)));
        _shop.ProcessMessages();

        Assert.EndsWith("(Rejected: Payment declined: Insufficient funds)", _shop.OrderSummary(id));
        Assert.Equal(10, _shop.StockOf("KB-01"));
        Assert.Equal("Sorry, order #1 was rejected: Payment declined: Insufficient funds", Assert.Single(_notifier.Sent).Message);
        Assert.Empty(_shop.TopProducts(5));
    }

    [Fact]
    public void No_stock_no_charge()
    {
        _shop.PlaceOrder("ana@example.com", Items(("MN-27", 4)));
        _shop.ProcessMessages();
        Assert.Empty(_shop.Gateway.Charges);
    }

    [Fact]
    public void The_saga_remembers_where_it_is()
    {
        _shop.Broker.Pause<ChargePayment>();

        var id = _shop.PlaceOrder("ana@example.com", Items(("KB-01", 1)));
        _shop.ProcessMessages();

        // A fresh unit of work, like a process that just restarted, sees the saga mid-way.
        using var uow = new InMemoryUnitOfWorkFactory(_shop.Database, new DomainEventDispatcher()).Begin();
        var checkout = uow.Checkouts.Get(id);
        Assert.Equal(CheckoutStep.Charging, checkout.Step);
        Assert.Equal(Now.AddMinutes(15), checkout.PaymentDeadline);
        Assert.Equal(9, _shop.StockOf("KB-01"));
    }

    [Fact]
    public void A_payment_that_never_answers_times_out_and_releases_the_stock()
    {
        _shop.Broker.Pause<ChargePayment>();
        var id = _shop.PlaceOrder("ana@example.com", Items(("KB-01", 1)));
        _shop.ProcessMessages();

        _clock.Advance(TimeSpan.FromMinutes(14));
        _shop.ProcessMessages();
        Assert.EndsWith("(Pending)", _shop.OrderSummary(id));

        _clock.Advance(TimeSpan.FromMinutes(1));
        _shop.ProcessMessages();
        Assert.EndsWith("(Rejected: Payment timed out)", _shop.OrderSummary(id));
        Assert.Equal(10, _shop.StockOf("KB-01"));
    }

    [Fact]
    public void Money_that_arrives_after_the_timeout_is_refunded()
    {
        _shop.Broker.Pause<ChargePayment>();
        var id = _shop.PlaceOrder("ana@example.com", Items(("KB-01", 1)));
        _shop.ProcessMessages();
        _clock.Advance(TimeSpan.FromMinutes(20));
        _shop.ProcessMessages();

        _shop.Broker.Resume<ChargePayment>(); // the payment service wakes up and charges the card
        _shop.ProcessMessages();

        Assert.Single(_shop.Gateway.Charges);
        Assert.Equal((id, 49.90m), Assert.Single(_shop.Gateway.Refunds));
        Assert.EndsWith("(Rejected: Payment timed out)", _shop.OrderSummary(id));
        Assert.DoesNotContain(_notifier.Sent, m => m.Message.StartsWith("Thank you"));
    }

    [Fact]
    public void Cancelling_a_paid_order_refunds_it()
    {
        var id = _shop.PlaceOrder("ana@example.com", Items(("MN-27", 1)));
        _shop.ProcessMessages();

        _shop.CancelOrder(id);
        _shop.ProcessMessages();

        Assert.Equal((id, 206.10m), Assert.Single(_shop.Gateway.Refunds)); // 229.00 less the big-order discount
        Assert.Equal(3, _shop.StockOf("MN-27"));
    }

    [Fact]
    public void Cancelling_while_the_card_is_being_charged_refunds_the_charge()
    {
        _shop.Broker.Pause<ChargePayment>();
        var id = _shop.PlaceOrder("ana@example.com", Items(("MN-27", 1)));
        _shop.ProcessMessages();

        _shop.CancelOrder(id);
        _shop.Broker.Resume<ChargePayment>();
        _shop.ProcessMessages();

        Assert.EndsWith("(Cancelled)", _shop.OrderSummary(id));
        Assert.Single(_shop.Gateway.Charges);
        Assert.Single(_shop.Gateway.Refunds);
        Assert.Equal(3, _shop.StockOf("MN-27"));
    }

    [Fact]
    public void Duplicated_commands_charge_the_card_once()
    {
        _shop.Broker.DeliverEverythingTwice = true;

        var id = _shop.PlaceOrder("ana@example.com", Items(("MS-02", 1)));
        _shop.ProcessMessages();

        Assert.Single(_shop.Gateway.Charges);
        Assert.EndsWith("(Confirmed)", _shop.OrderSummary(id));
    }
}
