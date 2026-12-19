using Northwind.Application;
using Northwind.Domain;
using Northwind.Infrastructure;
using Xunit;

namespace Northwind.Tests;

// Sprint 3: reads and writes take different paths.
// (Updated in sprint 4: a sale is a confirmed order; messages must travel first.)
public class Sprint3_CqrsTests
{
    private static readonly DateTime Monday = new(2026, 5, 4, 9, 0, 0);
    private static Dictionary<string, int> Items(params (string Sku, int Qty)[] l) => l.ToDictionary(x => x.Sku, x => x.Qty);

    [Theory]
    [InlineData(typeof(OrderQueries))]
    [InlineData(typeof(SalesQueries))]
    public void Queries_never_touch_the_write_side(Type queries)
    {
        var parameterTypes = queries.GetConstructors().SelectMany(c => c.GetParameters()).Select(p => p.ParameterType).ToList();

        Assert.DoesNotContain(typeof(IUnitOfWorkFactory), parameterTypes);
        Assert.DoesNotContain(typeof(IOrderRepository), parameterTypes);
        Assert.NotEmpty(parameterTypes);
    }

    [Fact]
    public void A_view_is_built_from_events_alone()
    {
        var views = new InMemoryOrderReadModel();
        var projector = new OrderSummaryProjector(views);
        var lines = new[] { new OrderLine("KB-01", "Keyboard", 1, 49.90m) };

        projector.Handle(new OrderPlaced(42, "ana@example.com", 49.90m, lines, Monday));
        projector.Handle(new OrderConfirmed(42, "ana@example.com", 49.90m, lines, Monday));
        projector.Handle(new OrderCancelled(42, "ana@example.com", lines, 49.90m, Monday, WasConfirmed: true));

        Assert.Equal("Order #42 for ana@example.com: 1 x Keyboard = 49.90 (Cancelled)", new OrderQueries(views).Summary(42));
    }

    [Fact]
    public void Top_products_count_sales_and_subtract_cancellations()
    {
        var shop = new ShopService(new FakeClock(Monday));
        shop.PlaceOrder("ana@example.com", Items(("KB-01", 2), ("MS-02", 1)));
        var bo = shop.PlaceOrder("bo@example.com", Items(("MS-02", 5)));
        shop.PlaceOrder("cy@example.com", Items(("MN-27", 1)));
        shop.ProcessMessages();
        shop.CancelOrder(bo);
        shop.ProcessMessages();

        Assert.Equal(new[] { new ProductSales("KB-01", "Keyboard", 2), new ProductSales("MN-27", "Monitor", 1) }, shop.TopProducts(2));
    }

    [Fact]
    public void Revenue_is_booked_on_the_day_the_order_was_placed()
    {
        var clock = new FakeClock(Monday);
        var shop = new ShopService(clock);
        var first = shop.PlaceOrder("a@b.c", Items(("MS-02", 2)));      // 39.80 on Monday
        shop.ProcessMessages();
        clock.Advance(TimeSpan.FromDays(1));
        shop.PlaceOrder("a@b.c", Items(("KB-01", 3)));                  // 149.70 -10% = 134.73 on Tuesday
        shop.CancelOrder(first);                                        // cancelled on Tuesday, refunds Monday
        shop.ProcessMessages();

        Assert.Equal(0m, shop.RevenueOn(DateOnly.FromDateTime(Monday)));
        Assert.Equal(134.73m, shop.RevenueOn(DateOnly.FromDateTime(Monday.AddDays(1))));
    }

    private sealed class BrokenNotifier : INotifier
    {
        public void Send(string to, string message) => throw new InvalidOperationException("SMTP down");
    }

    [Fact]
    public void A_failing_email_does_not_stop_the_read_models()
    {
        var shop = new ShopService(new FakeClock(Monday), new BrokenNotifier());

        var id = shop.PlaceOrder("ana@example.com", Items(("MS-02", 1)));
        shop.ProcessMessages();

        Assert.EndsWith("(Confirmed)", shop.OrderSummary(id));
        Assert.Equal("SendOrderEmails failed on OrderConfirmed: SMTP down", Assert.Single(shop.HandlerErrors));
        Assert.Equal(1, shop.TopProducts(1).Single().Quantity);
    }

    [Fact]
    public void A_rejected_order_is_shown_but_never_counted_as_a_sale()
    {
        var shop = new ShopService(new FakeClock(Monday));

        shop.PlaceOrder("a@b.c", Items(("KB-01", 1), ("MN-27", 9)));
        shop.ProcessMessages();

        Assert.EndsWith("(Rejected: Out of stock: MN-27)", Assert.Single(shop.History("a@b.c")));
        Assert.Empty(shop.TopProducts(5));
    }

    [Fact]
    public void Unknown_orders_are_reported_by_the_query_side()
    {
        var ex = Assert.Throws<KeyNotFoundException>(() => new ShopService().OrderSummary(99));
        Assert.Equal("Order 99 not found", ex.Message);
    }
}
