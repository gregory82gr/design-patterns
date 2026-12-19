namespace Cafe;

// One line of the order text, e.g. "latte+oat+shot:2", before anything is priced.
public sealed record OrderLine(string Item, IReadOnlyList<string> Extras, int Quantity);

// Responsibility: turn the text typed at the till into OrderLines. Nothing else.
public static class OrderParser
{
    public static IReadOnlyList<OrderLine> Parse(string orderText)
    {
        if (string.IsNullOrWhiteSpace(orderText))
            throw new ArgumentException("Empty order");

        var lines = new List<OrderLine>();
        foreach (var raw in orderText.Split(';', StringSplitOptions.RemoveEmptyEntries))
        {
            var text = raw.Trim();
            var quantity = 1;
            if (text.Contains(':'))
            {
                var parts = text.Split(':');
                text = parts[0];
                quantity = int.Parse(parts[1]);
                if (quantity <= 0) throw new ArgumentException("Quantity must be positive");
            }

            var bits = text.Split('+');
            var extras = bits.Skip(1).Select(e => e.Trim().ToLowerInvariant()).ToList();
            lines.Add(new OrderLine(bits[0].Trim().ToLowerInvariant(), extras, quantity));
        }
        return lines;
    }
}
