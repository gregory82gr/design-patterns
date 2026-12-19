namespace Cafe;

// The Strategy interface: one way of computing a discount.
public interface IDiscountRule
{
    string Name { get; }
    decimal AmountFor(IReadOnlyList<PricedLine> lines, PricingContext context);
}

public sealed class HappyHourRule : IDiscountRule
{
    public string Name => "Happy hour discount";

    public decimal AmountFor(IReadOnlyList<PricedLine> lines, PricingContext context)
        => context.Now.Hour is >= 15 and < 17
            ? lines.Where(l => l.IsDrink).Sum(l => l.LineTotal) * 0.20m
            : 0m;
}

public sealed class StudentRule : IDiscountRule
{
    public string Name => "Student discount";

    public decimal AmountFor(IReadOnlyList<PricedLine> lines, PricingContext context)
        => context.CustomerType == "student" ? lines.Sum(l => l.LineTotal) * 0.10m : 0m;
}

// Tuesdays: buy two lattes, the cheaper one is free. With 5 lattes, 2 are free.
public sealed class TuesdayLatteRule : IDiscountRule
{
    public string Name => "Tuesday latte 2-for-1";

    public decimal AmountFor(IReadOnlyList<PricedLine> lines, PricingContext context)
    {
        if (context.Now.DayOfWeek != DayOfWeek.Tuesday) return 0m;

        var lattePrices = lines
            .Where(l => l.Item == "latte")
            .SelectMany(l => Enumerable.Repeat(l.UnitPrice, l.Quantity))
            .OrderByDescending(p => p)
            .ToList();

        // pair the most expensive with the next one: every second latte is free
        return lattePrices.Where((_, index) => index % 2 == 1).Sum();
    }
}

public static class DiscountRules
{
    public static IReadOnlyList<IDiscountRule> Default { get; } =
        new IDiscountRule[] { new HappyHourRule(), new StudentRule(), new TuesdayLatteRule() };
}
