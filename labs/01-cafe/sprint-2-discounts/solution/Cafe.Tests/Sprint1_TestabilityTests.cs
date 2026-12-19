using Cafe;
using Xunit;

namespace Cafe.Tests;

// Sprint 1: the till must be testable. These tests describe the API you need to create.
public class Sprint1_TestabilityTests
{
    [Fact]
    public void Happy_hour_takes_20_percent_off_drinks()
    {
        var till = new OrderProcessor(FakeClock.At(15, 30), new InMemoryOrderLog());

        var receipt = till.Process("latte", "regular", null);

        Assert.Contains("Happy hour discount              -0.68", receipt);
        Assert.Contains("Total                             2.72", receipt);
    }

    [Theory]
    [InlineData(14, 59)]
    [InlineData(17, 0)]
    public void Outside_happy_hour_drinks_are_full_price(int hour, int minute)
    {
        var till = new OrderProcessor(FakeClock.At(hour, minute), new InMemoryOrderLog());

        var receipt = till.Process("latte", "regular", null);

        Assert.DoesNotContain("Happy hour", receipt);
        Assert.Contains("Total                             3.40", receipt);
    }

    [Fact]
    public void Happy_hour_does_not_apply_to_food()
    {
        var till = new OrderProcessor(FakeClock.At(16), new InMemoryOrderLog());
        var receipt = till.Process("muffin", "regular", null);
        Assert.DoesNotContain("Happy hour", receipt);
    }

    [Fact]
    public void Each_order_is_written_to_the_order_log_with_the_clock_time()
    {
        var log = new InMemoryOrderLog();
        var till = new OrderProcessor(FakeClock.At(9, 15), log);

        till.Process("muffin:2", "regular", null);

        var entry = Assert.Single(log.Entries);
        Assert.StartsWith("2026-03-02T09:15:00", entry);
        Assert.EndsWith("muffin:2 5.00", entry);
    }

    [Fact]
    public void The_parser_turns_text_into_order_lines()
    {
        var lines = OrderParser.Parse("Latte+oat+shot:2; muffin");

        Assert.Equal(2, lines.Count);
        Assert.Equal("latte", lines[0].Item);
        Assert.Equal(new[] { "oat", "shot" }, lines[0].Extras);
        Assert.Equal(2, lines[0].Quantity);
        Assert.Equal(new OrderLine("muffin", Array.Empty<string>(), 1).Item, lines[1].Item);
        Assert.Empty(lines[1].Extras);
    }

    [Fact]
    public void The_menu_prices_one_line_including_extras()
    {
        var priced = new Menu().Price(new OrderLine("latte", new[] { "oat" }, 2));

        Assert.Equal("Latte, oat milk", priced.Description);
        Assert.True(priced.IsDrink);
        Assert.Equal(3.80m, priced.UnitPrice);
        Assert.Equal(7.60m, priced.LineTotal);
    }

    [Fact]
    public void The_calculator_is_a_pure_function_of_lines_customer_and_time()
    {
        var lines = new[] { new PricedLine("muffin", "Muffin", false, 2.50m, 2) };

        var bill = new PriceCalculator().Calculate(lines, "student", new DateTime(2026, 3, 2, 10, 0, 0));

        Assert.Equal(5.00m, bill.Subtotal);
        var discount = Assert.Single(bill.Discounts);
        Assert.Equal(new Discount("Student discount", 0.50m), discount);
        Assert.Equal(4.50m, bill.Total);
    }

    [Fact]
    public void The_formatter_only_formats()
    {
        var bill = new Bill(
            new[] { new PricedLine("tea", "Tea", true, 2.00m, 1) },
            2.00m,
            new[] { new Discount("Student discount", 0.20m) });

        var text = ReceiptFormatter.Format(bill);

        Assert.Equal(string.Join(Environment.NewLine,
            "Brew & Byte",
            "-----------",
            "1 x Tea                           2.00",
            "-----------",
            "Subtotal                          2.00",
            "Student discount                 -0.20",
            "Total                             1.80") + Environment.NewLine, text);
    }
}
