namespace Cafe;

public sealed record Discount(string Name, decimal Amount);

public sealed record Bill(IReadOnlyList<PricedLine> Lines, decimal Subtotal, IReadOnlyList<Discount> Discounts)
{
    public decimal Total => Subtotal - Discounts.Sum(d => d.Amount);
}

// Everything a rule may look at, in one object, so adding a fact later
// (say, the branch or a loyalty tier) does not change every rule's signature.
public sealed record PricingContext(DateTime Now, string CustomerType);

// Sprint 2: the calculator no longer knows any discount. It asks each rule
// (Strategy) and applies the single best one, as marketing decided.
// New rules are new classes: this file stays closed for modification (OCP).
public class PriceCalculator(IEnumerable<IDiscountRule> rules)
{
    private readonly IReadOnlyList<IDiscountRule> _rules = rules.ToList();

    public PriceCalculator() : this(DiscountRules.Default) { }

    public Bill Calculate(IReadOnlyList<PricedLine> lines, string customerType, DateTime now)
        => Calculate(lines, new PricingContext(now, customerType));

    public Bill Calculate(IReadOnlyList<PricedLine> lines, PricingContext context)
    {
        var subtotal = lines.Sum(l => l.LineTotal);

        var best = _rules
            .Select(rule => new Discount(rule.Name, Money.Round(rule.AmountFor(lines, context))))
            .Where(d => d.Amount > 0)
            .MaxBy(d => d.Amount); // MaxBy keeps the first rule on a tie

        return new Bill(lines, subtotal, best is null ? Array.Empty<Discount>() : new[] { best });
    }
}

public static class Money
{
    public static decimal Round(decimal amount) => Math.Round(amount, 2, MidpointRounding.AwayFromZero);
    public static string Format(decimal amount) => amount.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture);
}
