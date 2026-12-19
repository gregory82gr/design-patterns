using Northwind;
using Xunit;

namespace Northwind.Tests;

// Characterization tests for the public ShopService API. Static state means
// every test must call Reset() and the class cannot run in parallel with others.
[Collection("Shop")]
public class CharacterizationTests
{
    public CharacterizationTests() => ShopService.Reset();

    private static Dictionary<string, int> Items(params (string Sku, int Qty)[] lines) => lines.ToDictionary(l => l.Sku, l => l.Qty);

    [Fact]
    public void Placing_an_order_reserves_stock_and_applies_the_big_order_discount()
    {
        var shop = new ShopService();

        var id = shop.PlaceOrder("ana@example.com", Items(("KB-01", 2), ("MS-02", 1)));

        Assert.Equal("Order #1 for ana@example.com: 2 x Keyboard, 1 x Mouse = 107.73 (Placed)", shop.OrderSummary(id));
        Assert.Equal(8, shop.StockOf("KB-01"));
        Assert.Equal(24, shop.StockOf("MS-02"));
    }

    [Fact]
    public void Small_orders_pay_full_price()
    {
        var shop = new ShopService();
        var id = shop.PlaceOrder("bo@example.com", Items(("MS-02", 2)));
        Assert.EndsWith("= 39.80 (Placed)", shop.OrderSummary(id));
    }

    [Fact]
    public void Cancelling_returns_the_stock()
    {
        var shop = new ShopService();
        var id = shop.PlaceOrder("ana@example.com", Items(("MN-27", 2)));

        shop.CancelOrder(id);

        Assert.EndsWith("(Cancelled)", shop.OrderSummary(id));
        Assert.Equal(3, shop.StockOf("MN-27"));
        Assert.Throws<InvalidOperationException>(() => shop.CancelOrder(id));
    }

    [Fact]
    public void History_lists_a_customers_orders_in_order()
    {
        var shop = new ShopService();
        shop.PlaceOrder("ana@example.com", Items(("MS-02", 1)));
        shop.PlaceOrder("bo@example.com", Items(("MS-02", 1)));
        shop.PlaceOrder("ana@example.com", Items(("KB-01", 1)));

        Assert.Equal(new[]
        {
            "Order #1 for ana@example.com: 1 x Mouse = 19.90 (Placed)",
            "Order #3 for ana@example.com: 1 x Keyboard = 49.90 (Placed)"
        }, shop.History("ana@example.com"));
    }

    [Theory]
    [InlineData("XX-99", 1, "Unknown product: XX-99")]
    [InlineData("KB-01", 0, "Quantity must be positive")]
    public void Invalid_lines_are_rejected(string sku, int qty, string message)
    {
        var ex = Assert.Throws<ArgumentException>(() => new ShopService().PlaceOrder("a@b.c", Items((sku, qty))));
        Assert.Equal(message, ex.Message);
    }

    [Fact]
    public void Out_of_stock_is_rejected()
    {
        var ex = Assert.Throws<InvalidOperationException>(() => new ShopService().PlaceOrder("a@b.c", Items(("MN-27", 4))));
        Assert.Equal("Out of stock: MN-27", ex.Message);
    }

    // KNOWN BUG, recorded on purpose: when a later line is out of stock, the earlier
    // lines' stock has already been taken and is never given back.
    [Fact]
    public void Known_bug_a_rejected_order_still_takes_stock_for_earlier_lines()
    {
        var shop = new ShopService();
        Assert.Throws<InvalidOperationException>(() => shop.PlaceOrder("a@b.c", Items(("KB-01", 1), ("MN-27", 9))));
        Assert.Equal(9, shop.StockOf("KB-01"));
    }
}
