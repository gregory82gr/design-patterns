using System.Reflection;
using Cafe;
using Xunit;

namespace Cafe.Tests;

// Sprint 4: kitchen, email, loyalty app and customer display all want to know about orders.
public class Sprint4_ListenerTests
{
    private sealed class FakeEmail : IEmailGateway
    {
        public List<(string To, string Subject, string Body)> Sent { get; } = new();
        public void Send(string to, string subject, string body) => Sent.Add((to, subject, body));
    }

    private sealed class Exploding : IOrderListener
    {
        public void OnOrderPlaced(OrderPlaced order) => throw new InvalidOperationException("SMTP timeout");
    }

    private sealed class Spy(IOrderLog log) : IOrderListener
    {
        public List<OrderPlaced> Seen { get; } = new();
        public int LogEntriesWhenNotified { get; private set; } = -1;
        public void OnOrderPlaced(OrderPlaced order)
        {
            Seen.Add(order);
            LogEntriesWhenNotified = ((InMemoryOrderLog)log).Entries.Count;
        }
    }

    [Fact]
    public void The_kitchen_gets_a_ticket_for_food_only()
    {
        var kitchen = new KitchenScreen();
        var till = new OrderProcessor(FakeClock.At(9), new InMemoryOrderLog(), new[] { kitchen });

        till.Process("latte;muffin:2;croissant", "regular", null);

        Assert.Equal(new[] { "#1: 2 x Muffin", "#1: 1 x Croissant" }, kitchen.Tickets);
    }

    [Fact]
    public void An_email_receipt_is_sent_only_when_an_address_is_given()
    {
        var email = new FakeEmail();
        var till = new OrderProcessor(FakeClock.At(9), new InMemoryOrderLog(), new[] { new EmailReceipts(email) });

        till.Process("tea", "regular", null);
        till.Process("tea", "regular", "ana@example.com");

        var sent = Assert.Single(email.Sent);
        Assert.Equal(("ana@example.com", "Your Brew & Byte order #2", "Total: 2.00"), sent);
    }

    [Fact]
    public void Loyalty_gives_one_point_per_whole_euro()
    {
        var loyalty = new LoyaltyProgram();
        var till = new OrderProcessor(FakeClock.At(9), new InMemoryOrderLog(), new[] { loyalty });

        till.Process("latte:2", "regular", "ana@example.com");   // 6.80 -> 6
        till.Process("muffin", "regular", "ana@example.com");    // 2.50 -> 2

        Assert.Equal(8, loyalty.PointsOf("ana@example.com"));
    }

    [Fact]
    public void Order_numbers_increase_per_till()
    {
        var display = new CustomerDisplay();
        var till = new OrderProcessor(FakeClock.At(9), new InMemoryOrderLog(), new[] { display });

        till.Process("tea", "regular", null);
        till.Process("tea", "regular", null);

        Assert.Equal(new[] { "Order #1 is being prepared", "Order #2 is being prepared" }, display.Messages);
    }

    [Fact]
    public void A_failing_listener_does_not_lose_the_sale_or_stop_the_others()
    {
        var log = new InMemoryOrderLog();
        var kitchen = new KitchenScreen();
        var till = new OrderProcessor(FakeClock.At(9), log, new IOrderListener[] { new Exploding(), kitchen });

        var receipt = till.Process("muffin", "regular", null);

        Assert.Contains("Total                             2.50", receipt);
        Assert.Single(kitchen.Tickets);
        Assert.Contains(log.Entries, e => e == "WARN: Exploding failed for order #1: SMTP timeout");
    }

    [Fact]
    public void Listeners_hear_about_an_order_only_after_it_is_recorded()
    {
        var log = new InMemoryOrderLog();
        var spy = new Spy(log);
        var till = new OrderProcessor(FakeClock.At(9), log, new[] { spy });

        till.Process("tea", "regular", null);

        Assert.Equal(1, spy.LogEntriesWhenNotified);
    }

    [Fact]
    public void The_event_carries_lines_total_and_time()
    {
        var log = new InMemoryOrderLog();
        var spy = new Spy(log);
        var till = new OrderProcessor(FakeClock.At(15, 30), log, new[] { spy });

        till.Process("latte+oat", "regular", "bo@example.com");

        var e = Assert.Single(spy.Seen);
        Assert.Equal(3.04m, e.Total); // 3.80 - 20% happy hour
        Assert.Equal("Latte, oat milk", e.Lines.Single().Description);
        Assert.Equal(new DateTime(2026, 3, 2, 15, 30, 0), e.At);
    }

    [Fact]
    public void Invalid_orders_notify_nobody()
    {
        var kitchen = new KitchenScreen();
        var till = new OrderProcessor(FakeClock.At(9), new InMemoryOrderLog(), new[] { kitchen });

        Assert.Throws<ArgumentException>(() => till.Process("muffin;pizza", "regular", null));
        Assert.Empty(kitchen.Tickets);
    }

    [Fact]
    public void The_static_log_is_gone()
    {
        var field = typeof(OrderProcessor).GetField("Log", BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Static);
        Assert.Null(field);
    }
}
