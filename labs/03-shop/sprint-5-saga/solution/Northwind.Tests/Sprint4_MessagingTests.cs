using System.Reflection;
using Northwind.Application;
using Northwind.Contracts;
using Northwind.Domain;
using Northwind.Infrastructure;
using Xunit;

namespace Northwind.Tests;

// Sprint 4: Inventory becomes its own service. Ordering talks to it through messages only,
// with an outbox (nothing lost) and inboxes (nothing done twice).
// (Updated in sprint 5: the messages are now the saga's commands and replies.)
public class Sprint4_MessagingTests
{
    private static readonly DateTime Now = new(2026, 5, 4, 10, 0, 0);
    private static Dictionary<string, int> Items(params (string Sku, int Qty)[] l) => l.ToDictionary(x => x.Sku, x => x.Qty);

    private static string[] NorthwindReferencesOf(string assembly) =>
        Assembly.Load(assembly).GetReferencedAssemblies().Select(a => a.Name!).Where(n => n.StartsWith("Northwind")).Order().ToArray();

    [Fact]
    public void Inventory_shares_only_contracts_and_transport_with_ordering()
    {
        Assert.Equal(new[] { "Northwind.Contracts", "Northwind.Messaging" }, NorthwindReferencesOf("Northwind.Inventory"));
        foreach (var ordering in new[] { "Northwind.Domain", "Northwind.Application", "Northwind.Infrastructure" })
            Assert.DoesNotContain("Northwind.Inventory", NorthwindReferencesOf(ordering));
        Assert.DoesNotContain("Northwind.Messaging", NorthwindReferencesOf("Northwind.Application"));
    }

    [Fact]
    public void An_order_is_pending_until_inventory_answers()
    {
        var notifier = new RecordingNotifier();
        var shop = new ShopService(new FakeClock(Now), notifier);

        var id = shop.PlaceOrder("ana@example.com", Items(("KB-01", 2)));

        Assert.EndsWith("(Pending)", shop.OrderSummary(id));
        Assert.Equal(10, shop.StockOf("KB-01"));
        Assert.Empty(notifier.Sent);

        shop.ProcessMessages();

        Assert.EndsWith("(Confirmed)", shop.OrderSummary(id));
        Assert.Equal(8, shop.StockOf("KB-01"));
        Assert.Equal(("ana@example.com", "Thank you for order #1, total 99.80"), Assert.Single(notifier.Sent));
    }

    [Fact]
    public void Out_of_stock_is_an_answer_and_the_customer_is_told()
    {
        var notifier = new RecordingNotifier();
        var shop = new ShopService(new FakeClock(Now), notifier);

        shop.PlaceOrder("bo@example.com", Items(("MS-02", 1), ("MN-27", 4)));
        shop.ProcessMessages();

        Assert.Equal(("bo@example.com", "Sorry, order #1 was rejected: Out of stock: MN-27"), Assert.Single(notifier.Sent));
        Assert.Equal(25, shop.StockOf("MS-02"));
        Assert.Equal("Order 1 was rejected", Assert.Throws<InvalidOperationException>(() => shop.CancelOrder(1)).Message);
    }

    [Fact]
    public void Nothing_is_lost_while_the_broker_is_down()
    {
        var shop = new ShopService(new FakeClock(Now));
        shop.Broker.IsDown = true;

        var id = shop.PlaceOrder("ana@example.com", Items(("MS-02", 3))); // the order is saved anyway

        Assert.Equal(0, shop.ProcessMessages());
        Assert.Equal(1, shop.Database.UnpublishedMessages);
        Assert.EndsWith("(Pending)", shop.OrderSummary(id));

        shop.Broker.IsDown = false;
        shop.ProcessMessages();

        Assert.Equal(0, shop.Database.UnpublishedMessages);
        Assert.EndsWith("(Confirmed)", shop.OrderSummary(id));
        Assert.Equal(22, shop.StockOf("MS-02"));
    }

    [Fact]
    public void A_failed_order_writes_no_message()
    {
        var shop = new ShopService(new FakeClock(Now));
        Assert.Throws<ArgumentException>(() => shop.PlaceOrder("ana@example.com", Items(("KB-01", 1), ("XX-99", 1))));
        Assert.Equal(0, shop.Database.UnpublishedMessages);
    }

    [Fact]
    public void Every_message_delivered_twice_still_changes_things_once()
    {
        var notifier = new RecordingNotifier();
        var shop = new ShopService(new FakeClock(Now), notifier);
        shop.Broker.DeliverEverythingTwice = true;

        var id = shop.PlaceOrder("ana@example.com", Items(("KB-01", 2)));
        shop.ProcessMessages();
        shop.CancelOrder(id);
        shop.ProcessMessages();

        Assert.Equal(10, shop.StockOf("KB-01"));            // reserved once, released once
        Assert.Equal(2, notifier.Sent.Count);               // one thank-you, one cancellation
        Assert.Empty(shop.TopProducts(5));
    }

    [Fact]
    public void Cancelling_before_inventory_has_seen_the_order_takes_no_stock()
    {
        var notifier = new RecordingNotifier();
        var shop = new ShopService(new FakeClock(Now), notifier);

        var id = shop.PlaceOrder("ana@example.com", Items(("MN-27", 3)));
        shop.CancelOrder(id);  // both messages are still in the outbox
        shop.ProcessMessages();

        Assert.EndsWith("(Cancelled)", shop.OrderSummary(id));
        Assert.Equal(3, shop.StockOf("MN-27"));
        Assert.DoesNotContain(notifier.Sent, m => m.Message.StartsWith("Thank you"));
    }

    [Fact]
    public void A_late_answer_does_not_bring_a_cancelled_order_back()
    {
        var order = Order.Place(1, "a@b.c", new[] { new OrderLine("A", "Alpha", 1, 10m) }, Now);
        order.Cancel();

        order.Confirm();
        order.Reject("Out of stock: A");

        Assert.Equal(OrderStatus.Cancelled, order.Status);
        Assert.DoesNotContain(order.DomainEvents, e => e is OrderConfirmed or OrderRejected);
    }

    // Updated in sprint 5: the replies now go to the checkout saga.
    [Fact]
    public void Ordering_handles_a_redelivered_reply_once()
    {
        var factory = new InMemoryUnitOfWorkFactory(new InMemoryDatabase(), new DomainEventDispatcher());
        var clock = new FakeClock(Now);
        var id = new PlaceOrderHandler(factory, clock).Handle(new PlaceOrder("a@b.c", Items(("MS-02", 1))));
        var saga = new CheckoutSaga(factory, clock);
        var messageId = Guid.NewGuid();

        saga.Handle(messageId, new StockReserved(id));
        saga.Handle(messageId, new StockReserved(id));

        using var uow = factory.Begin();
        Assert.Equal(2, uow.Checkouts.Get(id).Version); // saved when started, and once more for the reply
    }
}
