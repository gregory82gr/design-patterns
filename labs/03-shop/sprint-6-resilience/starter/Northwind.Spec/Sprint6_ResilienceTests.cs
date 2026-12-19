using System.Reflection;
using Northwind.Payments;
using Northwind.Resilience;
using Xunit;

namespace Northwind.Tests;

// Sprint 6: the payment provider has bad days. Retry what may succeed, stop calling what
// keeps failing, never charge twice and never lose a refund.
public class Sprint6_ResilienceTests
{
    private static readonly DateTime Now = new(2026, 5, 4, 10, 0, 0);
    private static readonly TimeSpan[] Backoff = { TimeSpan.FromMilliseconds(200), TimeSpan.FromMilliseconds(400), TimeSpan.FromMilliseconds(800) };
    private static Dictionary<string, int> Items(params (string Sku, int Qty)[] l) => l.ToDictionary(x => x.Sku, x => x.Qty);
    private static Exception Transient() => new PaymentGatewayException("Gateway timeout", isTransient: true);

    private readonly FakeClock _clock = new(Now);
    private readonly List<TimeSpan> _sleeps = new();

    private RetryPolicy Retry() => RetryPolicy.Exponential(ResilientPaymentGateway.IsTransient, _sleeps.Add);
    private CircuitBreaker Breaker() => new(() => _clock.Now, failureThreshold: 3, openFor: TimeSpan.FromSeconds(30));

    // ---- the policies on their own ----

    [Fact]
    public void Resilience_depends_on_nothing()
    {
        Assert.DoesNotContain(Assembly.Load("Northwind.Resilience").GetReferencedAssemblies(), a => a.Name!.StartsWith("Northwind"));
    }

    [Fact]
    public void Transient_failures_are_retried_with_exponential_backoff()
    {
        var calls = 0;
        var result = Retry().Execute(() => ++calls < 3 ? throw Transient() : "ok");

        Assert.Equal("ok", result);
        Assert.Equal(new[] { Backoff[0], Backoff[1] }, _sleeps);
    }

    [Fact]
    public void Retrying_stops_after_three_retries()
    {
        var calls = 0;
        Assert.Throws<PaymentGatewayException>(() => Retry().Execute<int>(() => { calls++; throw Transient(); }));
        Assert.Equal(4, calls);
        Assert.Equal(Backoff, _sleeps);
    }

    [Fact]
    public void Permanent_failures_are_not_retried()
    {
        var calls = 0;
        Assert.Throws<PaymentGatewayException>(() => Retry().Execute<int>(() => { calls++; throw new PaymentGatewayException("Invalid merchant id", isTransient: false); }));
        Assert.Equal(1, calls);
        Assert.Empty(_sleeps);
    }

    [Fact]
    public void The_breaker_opens_after_three_failures_and_then_fails_fast()
    {
        var breaker = Breaker();
        var calls = 0;
        for (var i = 0; i < 3; i++)
            Assert.Throws<PaymentGatewayException>(() => breaker.Execute<int>(() => { calls++; throw Transient(); }));

        Assert.Equal(CircuitState.Open, breaker.State);
        var ex = Assert.Throws<BrokenCircuitException>(() => breaker.Execute(() => ++calls));
        Assert.Equal(3, calls); // the dependency was not called at all
        Assert.Equal(Now.AddSeconds(30), ex.RetryAt);
    }

    [Fact]
    public void A_success_resets_the_count()
    {
        var breaker = Breaker();
        void Fail() => Assert.Throws<PaymentGatewayException>(() => breaker.Execute<int>(() => throw Transient()));

        Fail(); Fail();
        breaker.Execute(() => 1);
        Fail(); Fail();

        Assert.Equal(CircuitState.Closed, breaker.State);
    }

    [Fact]
    public void After_the_pause_one_trial_decides()
    {
        var breaker = Breaker();
        for (var i = 0; i < 3; i++) Assert.Throws<PaymentGatewayException>(() => breaker.Execute<int>(() => throw Transient()));

        _clock.Advance(TimeSpan.FromSeconds(30));
        Assert.Equal(CircuitState.HalfOpen, breaker.State);
        Assert.Throws<PaymentGatewayException>(() => breaker.Execute<int>(() => throw Transient()));
        Assert.Equal(CircuitState.Open, breaker.State); // one failed trial is enough to open it again

        _clock.Advance(TimeSpan.FromSeconds(30));
        Assert.Equal(7, breaker.Execute(() => 7));
        Assert.Equal(CircuitState.Closed, breaker.State);
    }

    // ---- the policies in the shop ----

    private ShopService Shop() => new(_clock, sleep: _sleeps.Add);

    [Fact]
    public void A_flaky_provider_is_retried_and_the_order_confirmed()
    {
        var shop = Shop();
        shop.Gateway.FailNext(2);

        var id = shop.PlaceOrder("ana@example.com", Items(("KB-01", 1)));
        shop.ProcessMessages();

        Assert.EndsWith("(Confirmed)", shop.OrderSummary(id));
        Assert.Equal(new[] { Backoff[0], Backoff[1] }, _sleeps);
        Assert.Single(shop.Gateway.Charges);
    }

    [Fact]
    public void A_timeout_after_the_card_was_charged_does_not_charge_it_twice()
    {
        var shop = Shop();
        shop.Gateway.TimeOutAfterNextCharge = true;

        var id = shop.PlaceOrder("ana@example.com", Items(("KB-01", 1)));
        shop.ProcessMessages();

        Assert.EndsWith("(Confirmed)", shop.OrderSummary(id));
        Assert.Equal((id, 49.90m), Assert.Single(shop.Gateway.Charges));
    }

    [Fact]
    public void When_the_provider_is_down_orders_fail_fast_and_release_their_stock()
    {
        var shop = Shop();
        shop.Gateway.IsDown = true;

        var first = shop.PlaceOrder("ana@example.com", Items(("KB-01", 1)));
        shop.ProcessMessages();
        Assert.EndsWith("(Rejected: Payment provider unavailable, please try again later)", shop.OrderSummary(first));
        Assert.Equal(CircuitState.Open, shop.PaymentsBreaker.State);
        Assert.Equal(3, shop.Gateway.Calls);

        var second = shop.PlaceOrder("bo@example.com", Items(("KB-01", 1)));
        shop.ProcessMessages();
        Assert.EndsWith("(Rejected: Payment provider unavailable, please try again later)", shop.OrderSummary(second));
        Assert.Equal(3, shop.Gateway.Calls);          // not called again: the breaker answered
        Assert.Equal(Backoff, _sleeps);               // and nobody waited for it
        Assert.Equal(10, shop.StockOf("KB-01"));
    }

    [Fact]
    public void The_shop_recovers_when_the_provider_does()
    {
        var shop = Shop();
        shop.Gateway.IsDown = true;
        shop.PlaceOrder("ana@example.com", Items(("KB-01", 1)));
        shop.ProcessMessages();

        shop.Gateway.IsDown = false;
        _clock.Advance(TimeSpan.FromSeconds(31));
        var id = shop.PlaceOrder("bo@example.com", Items(("KB-01", 1)));
        shop.ProcessMessages();

        Assert.EndsWith("(Confirmed)", shop.OrderSummary(id));
        Assert.Equal(CircuitState.Closed, shop.PaymentsBreaker.State);
    }

    [Fact]
    public void A_refund_is_kept_until_it_succeeds()
    {
        var shop = Shop();
        var id = shop.PlaceOrder("ana@example.com", Items(("MS-02", 1)));
        shop.ProcessMessages();

        shop.Gateway.IsDown = true;
        shop.CancelOrder(id);
        shop.ProcessMessages();
        Assert.Empty(shop.Gateway.Refunds);
        Assert.Equal(1, shop.PendingRefunds);

        shop.Gateway.IsDown = false;
        _clock.Advance(TimeSpan.FromMinutes(1));
        shop.ProcessMessages();

        Assert.Equal((id, 19.90m), Assert.Single(shop.Gateway.Refunds));
        Assert.Equal(0, shop.PendingRefunds);
    }
}
