using Cafe;
using Xunit;

namespace Cafe.Tests;

// Sprint 2: marketing changes discounts every month. The calculator must stop changing with them.
public class Sprint2_DiscountTests
{
    private static readonly DateTime Tuesday10am = new(2026, 3, 3, 10, 0, 0);
    private static readonly DateTime Monday4pm = new(2026, 3, 2, 16, 0, 0);

    private static PricedLine Latte(decimal price = 3.40m, int qty = 1) => new("latte", "Latte", true, price, qty);

    [Fact]
    public void Tuesday_two_lattes_the_cheaper_one_is_free()
    {
        var lines = new[] { Latte(3.80m), Latte(3.40m) };

        var bill = new PriceCalculator().Calculate(lines, new PricingContext(Tuesday10am, "regular"));

        Assert.Equal(new Discount("Tuesday latte 2-for-1", 3.40m), Assert.Single(bill.Discounts));
        Assert.Equal(3.80m, bill.Total);
    }

    [Fact]
    public void Tuesday_five_lattes_means_two_free()
    {
        var bill = new PriceCalculator().Calculate(new[] { Latte(qty: 5) }, new PricingContext(Tuesday10am, "regular"));
        Assert.Equal(6.80m, bill.Discounts.Single().Amount);
    }

    [Fact]
    public void Tuesday_offer_ignores_other_drinks()
    {
        var lines = new[] { Latte(), new PricedLine("cappuccino", "Cappuccino", true, 3.20m, 1) };
        var bill = new PriceCalculator().Calculate(lines, new PricingContext(Tuesday10am, "regular"));
        Assert.Empty(bill.Discounts);
    }

    [Fact]
    public void Discounts_do_not_stack_the_customer_gets_the_best_one()
    {
        // At happy hour a student with two lattes: happy hour 1.36 vs student 0.68.
        var bill = new PriceCalculator().Calculate(new[] { Latte(qty: 2) }, new PricingContext(Monday4pm, "student"));

        var only = Assert.Single(bill.Discounts);
        Assert.Equal("Happy hour discount", only.Name);
        Assert.Equal(1.36m, only.Amount);
    }

    [Fact]
    public void Student_wins_when_the_order_is_mostly_food()
    {
        var lines = new[] { Latte(), new PricedLine("muffin", "Muffin", false, 2.50m, 4) };
        var bill = new PriceCalculator().Calculate(lines, new PricingContext(Monday4pm, "student"));
        Assert.Equal("Student discount", bill.Discounts.Single().Name); // 1.34 beats 0.68
    }

    private sealed class FreeCroissantOnFridays : IDiscountRule
    {
        public string Name => "Croissant Friday";
        public decimal AmountFor(IReadOnlyList<PricedLine> lines, PricingContext context)
            => context.Now.DayOfWeek == DayOfWeek.Friday
                ? lines.Where(l => l.Item == "croissant").Select(l => l.UnitPrice).FirstOrDefault()
                : 0m;
    }

    [Fact]
    public void A_new_rule_needs_no_change_to_the_calculator()
    {
        // This rule did not exist when PriceCalculator was written: Open/Closed in action.
        var calculator = new PriceCalculator(new IDiscountRule[] { new FreeCroissantOnFridays() });
        var friday = new DateTime(2026, 3, 6, 9, 0, 0);

        var bill = calculator.Calculate(new[] { new PricedLine("croissant", "Croissant", false, 2.10m, 2) }, new PricingContext(friday, "regular"));

        Assert.Equal(new Discount("Croissant Friday", 2.10m), bill.Discounts.Single());
    }

    [Fact]
    public void The_till_uses_the_rules_end_to_end()
    {
        var till = new OrderProcessor(new FakeClock(Tuesday10am), new InMemoryOrderLog());

        var receipt = till.Process("latte:2", "regular", null);

        Assert.Contains("Tuesday latte 2-for-1            -3.40", receipt);
        Assert.Contains("Total                             3.40", receipt);
    }

    [Fact]
    public void Discount_amounts_are_rounded_to_cents()
    {
        var bill = new PriceCalculator().Calculate(new[] { new PricedLine("tea", "Tea", true, 2.05m, 1) }, new PricingContext(Monday4pm, "regular"));
        Assert.Equal(0.41m, bill.Discounts.Single().Amount); // 0.41 not 0.410
    }
}
