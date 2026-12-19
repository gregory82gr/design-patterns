using System.Reflection;
using Northwind.Application;
using Northwind.Domain;
using Northwind.Infrastructure;
using Xunit;

namespace Northwind.Tests;

// Sprint 1: the dependency rule, enforced by tests. Dependencies point inwards only.
// (Updated in sprint 4: the application may also know the message contracts.)
public class Sprint1_ArchitectureTests
{
    private static string[] NorthwindReferencesOf(string assembly) =>
        Assembly.Load(assembly).GetReferencedAssemblies()
            .Select(a => a.Name!).Where(n => n.StartsWith("Northwind")).Order().ToArray();

    [Fact]
    public void Domain_depends_on_nothing()
    {
        Assert.Empty(NorthwindReferencesOf("Northwind.Domain"));
    }

    [Fact]
    public void Application_depends_only_on_domain_and_contracts()
    {
        Assert.Equal(new[] { "Northwind.Contracts", "Northwind.Domain" }, NorthwindReferencesOf("Northwind.Application"));
    }

    [Fact]
    public void Infrastructure_does_not_depend_on_the_api()
    {
        Assert.DoesNotContain("Northwind.Api", NorthwindReferencesOf("Northwind.Infrastructure"));
        Assert.Contains("Northwind.Application", NorthwindReferencesOf("Northwind.Infrastructure"));
    }

    [Fact]
    public void Ports_live_in_the_application_and_adapters_in_infrastructure()
    {
        Assert.Equal("Northwind.Application", typeof(IUnitOfWorkFactory).Assembly.GetName().Name);
        Assert.Equal("Northwind.Infrastructure", typeof(InMemoryUnitOfWorkFactory).Assembly.GetName().Name);
        Assert.True(typeof(IUnitOfWorkFactory).IsAssignableFrom(typeof(InMemoryUnitOfWorkFactory)));
    }

    [Fact]
    public void No_public_static_mutable_state_is_left()
    {
        var offenders = new[] { "Northwind.Domain", "Northwind.Application", "Northwind.Infrastructure", "Northwind.Api",
                                "Northwind.Contracts", "Northwind.Messaging", "Northwind.Inventory" }
            .SelectMany(a => Assembly.Load(a).GetTypes())
            .Where(t => !t.Name.StartsWith("<")) // skip compiler-generated lambda caches
            .SelectMany(t => t.GetFields(BindingFlags.Public | BindingFlags.Static).Where(f => !f.IsLiteral && !f.IsInitOnly).Select(f => t.Name + "." + f.Name));
        Assert.Empty(offenders);
    }
}

// Sprint 1: use cases tested without any real infrastructure.
// (Updated in sprint 4: placing an order asks Inventory through the outbox; emails wait for the answer.)
public class Sprint1_UseCaseTests
{
    private readonly FakeClock _clock = new(new DateTime(2026, 5, 4, 10, 30, 0));
    private readonly RecordingNotifier _notifier = new();
    private readonly InMemoryDatabase _db = new(new[] { new Product("A", "Alpha", 60m), new Product("B", "Beta", 10m) });
    private readonly InMemoryUnitOfWorkFactory _uow;

    public Sprint1_UseCaseTests() => _uow = new InMemoryUnitOfWorkFactory(_db, new DomainEventDispatcher(new SendOrderEmails(_notifier)));

    private PlaceOrderHandler Place => new(_uow, _clock);

    [Fact]
    public void Placing_an_order_uses_the_injected_clock_and_writes_to_the_outbox()
    {
        var id = Place.Handle(new PlaceOrder("ana@example.com", new Dictionary<string, int> { ["A"] = 2 }));

        using var uow = _uow.Begin();
        Assert.Equal(new DateTime(2026, 5, 4, 10, 30, 0), uow.Orders.Get(id).PlacedAt);
        Assert.Equal(1, _db.UnpublishedMessages);
        Assert.Empty(_notifier.Sent); // not confirmed yet
    }

    [Fact]
    public void Cancelling_notifies_and_asks_inventory_to_release()
    {
        var id = Place.Handle(new PlaceOrder("ana@example.com", new Dictionary<string, int> { ["B"] = 3 }));

        new CancelOrderHandler(_uow).Handle(new CancelOrder(id));

        Assert.Equal(2, _db.UnpublishedMessages);
        Assert.Equal("Order #1 was cancelled", _notifier.Sent.Last().Message);
    }

    [Theory]
    [InlineData(100.00, 100.00)]
    [InlineData(100.01, 90.01)]
    [InlineData(250.00, 225.00)]
    public void The_pricing_policy_is_a_pure_domain_rule(decimal amount, decimal expected)
    {
        Assert.Equal(expected, PricingPolicy.TotalFor(new[] { new OrderLine("X", "X", 1, amount) }));
    }

    [Fact]
    public void Two_shops_do_not_share_state()
    {
        var first = new ShopService(_clock, _notifier);
        var second = new ShopService(_clock, _notifier);

        first.PlaceOrder("a@b.c", new Dictionary<string, int> { ["KB-01"] = 5 });
        first.ProcessMessages();

        Assert.Equal(10, second.StockOf("KB-01"));
        Assert.Equal(1, second.PlaceOrder("a@b.c", new Dictionary<string, int> { ["KB-01"] = 1 }));
    }

    [Fact]
    public void The_api_accepts_a_clock_and_a_notifier()
    {
        var shop = new ShopService(_clock, _notifier);
        shop.PlaceOrder("bo@example.com", new Dictionary<string, int> { ["MS-02"] = 1 });
        shop.ProcessMessages();
        Assert.Equal("bo@example.com", Assert.Single(_notifier.Sent).To);
    }
}
