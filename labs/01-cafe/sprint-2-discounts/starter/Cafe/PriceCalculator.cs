namespace Cafe;

public sealed record Discount(string Name, decimal Amount);

public sealed record Bill(IReadOnlyList<PricedLine> Lines, decimal Subtotal, IReadOnlyList<Discount> Discounts)
{
    public decimal Total => Subtotal - Discounts.Sum(d => d.Amount);
}

// Responsibility: the money. It receives the time instead of reading the clock,
// so it is a pure function of its inputs and trivial to test.
public class PriceCalculator
{
    public Bill Calculate(IReadOnlyList<PricedLine> lines, string customerType, DateTime now)
    {
        var subtotal = lines.Sum(l => l.LineTotal);
        var drinks = lines.Where(l => l.IsDrink).Sum(l => l.LineTotal);
        var discounts = new List<Discount>();

        if (now.Hour >= 15 && now.Hour < 17 && drinks > 0)
            discounts.Add(new Discount("Happy hour discount", Money.Round(drinks * 0.20m)));

        if (customerType == "student")
            discounts.Add(new Discount("Student discount", Money.Round(subtotal * 0.10m)));

        return new Bill(lines, subtotal, discounts);
    }
}

public static class Money
{
    public static decimal Round(decimal amount) => Math.Round(amount, 2, MidpointRounding.AwayFromZero);
    public static string Format(decimal amount) => amount.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture);
}
