using Northwind.Application;
using Northwind.Domain;
using Northwind.Infrastructure;
using Xunit;

namespace Northwind.Tests;

// Sprint 2: the order protects its invariants; a use case saves all or nothing.
// (Updated in sprint 4: stock moved to Inventory, emails wait for confirmation.)
public class Sprint2_AggregateTests
{
    private static readonly DateTime Now = new(2026, 5, 4, 10, 0, 0);
    private static OrderLine Line(int qty = 1) => new("A", "Alpha", qty, 10m);

    [Theory]
    [InlineData("no-at-sign", 1, "Invalid email")]
    [InlineData("a@b.c", 0, "Quantity must be positive")]
    [InlineData("a@b.c", 11, "At most 10 of one product per order")]
    public void An_invalid_order_cannot_be_created(string email, int qty, string message)
    {
        var ex = Assert.Throws<ArgumentException>(() => Order.Place(1, email, new[] { Line(qty) }, Now));
        Assert.Equal(message, ex.Message);
    }

    [Fact]
    public void Placing_raises_an_event_and_cancelling_twice_is_refused()
    {
        var order = Order.Place(7, "a@b.c", new[] { Line(2) }, Now);
        var placed = Assert.IsType<OrderPlaced>(Assert.Single(order.DomainEvents));
        Assert.Equal((7, 20m), (placed.OrderId, placed.Total));

        order.Cancel();
        Assert.IsType<OrderCancelled>(order.DomainEvents.Last());
        Assert.Throws<InvalidOperationException>(() => order.Cancel());
    }

    [Fact]
    public void The_order_cannot_be_changed_from_outside()
    {
        Assert.False(typeof(Order).GetProperty(nameof(Order.Status))!.SetMethod?.IsPublic ?? false);
        Assert.False(typeof(Order).GetProperty(nameof(Order.Total))!.CanWrite);
        Assert.False(typeof(IList<OrderLine>).IsAssignableFrom(typeof(Order).GetProperty(nameof(Order.Lines))!.PropertyType));
        Assert.Empty(typeof(Order).GetConstructors()); // only Order.Place and Order.Restore create orders
    }

    [Fact]
    public void Uncommitted_changes_are_discarded()
    {
        var factory = new InMemoryUnitOfWorkFactory(new InMemoryDatabase(), new DomainEventDispatcher());
        var id = new PlaceOrderHandler(factory, new FakeClock(Now)).Handle(new PlaceOrder("a@b.c", new Dictionary<string, int> { ["MS-02"] = 1 }));
        using (var uow = factory.Begin())
            uow.Orders.Get(id).Cancel(); // no Commit

        using var check = factory.Begin();
        Assert.Equal(OrderStatus.Pending, check.Orders.Get(id).Status);
    }

    // Updated in sprint 4: the last monitors are now Inventory's problem. It handles one
    // message at a time, so the second order is rejected instead of overselling.
    [Fact]
    public void Two_people_cannot_buy_the_same_last_monitors()
    {
        var shop = new ShopService(new FakeClock(Now));
        var first = shop.PlaceOrder("ana@example.com", new Dictionary<string, int> { ["MN-27"] = 2 });
        var second = shop.PlaceOrder("bo@example.com", new Dictionary<string, int> { ["MN-27"] = 2 });

        shop.ProcessMessages();

        Assert.EndsWith("(Confirmed)", shop.OrderSummary(first));
        Assert.EndsWith("(Rejected: Out of stock: MN-27)", shop.OrderSummary(second));
        Assert.Equal(1, shop.StockOf("MN-27"));
    }

    [Fact]
    public void Concurrent_cancellations_are_detected()
    {
        var factory = new InMemoryUnitOfWorkFactory(new InMemoryDatabase(), new DomainEventDispatcher());
        var id = new PlaceOrderHandler(factory, new FakeClock(Now)).Handle(new PlaceOrder("a@b.c", new Dictionary<string, int> { ["MS-02"] = 1 }));

        // Two admins open the same order in their own units of work and both cancel it.
        using var admin1 = factory.Begin();
        using var admin2 = factory.Begin();
        admin1.Orders.Get(id).Cancel();
        admin2.Orders.Get(id).Cancel();
        admin1.Commit();

        Assert.Throws<ConcurrencyException>(() => admin2.Commit());
        using var check = factory.Begin();
        Assert.Equal(OrderStatus.Cancelled, check.Orders.Get(id).Status);
    }

    [Fact]
    public void No_email_for_an_order_that_was_not_saved()
    {
        var notifier = new RecordingNotifier();
        var shop = new ShopService(new FakeClock(Now), notifier);

        Assert.Throws<ArgumentException>(() => shop.PlaceOrder("not-an-email", new Dictionary<string, int> { ["MN-27"] = 1 }));
        shop.ProcessMessages();

        Assert.Empty(notifier.Sent);
    }

    private sealed class CheckingNotifier : INotifier
    {
        public ShopService? Shop { get; set; }
        public List<string> SeenWhileSending { get; } = new();
        public void Send(string to, string message) => SeenWhileSending.Add(Shop!.OrderSummary(1));
    }

    [Fact]
    public void Emails_are_sent_only_after_the_order_is_saved()
    {
        var notifier = new CheckingNotifier();
        var shop = new ShopService(new FakeClock(Now), notifier);
        notifier.Shop = shop;

        shop.PlaceOrder("ana@example.com", new Dictionary<string, int> { ["MS-02"] = 1 });
        shop.ProcessMessages();

        Assert.Equal("Order #1 for ana@example.com: 1 x Mouse = 19.90 (Confirmed)", Assert.Single(notifier.SeenWhileSending));
    }

    [Fact]
    public void A_unit_of_work_commits_once()
    {
        var factory = new InMemoryUnitOfWorkFactory(new InMemoryDatabase(), new DomainEventDispatcher());
        using var uow = factory.Begin();
        uow.Commit();
        Assert.Throws<InvalidOperationException>(() => uow.Commit());
    }
}
