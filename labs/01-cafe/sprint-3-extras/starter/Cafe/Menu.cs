namespace Cafe;

// An order line with its price worked out.
public sealed record PricedLine(string Item, string Description, bool IsDrink, decimal UnitPrice, int Quantity)
{
    public decimal LineTotal => UnitPrice * Quantity;
}

// Responsibility: what we sell and what it costs.
public class Menu
{
    public PricedLine Price(OrderLine line)
    {
        var (description, price, isDrink) = line.Item switch
        {
            "espresso" => ("Espresso", 2.20m, true),
            "latte" => ("Latte", 3.40m, true),
            "cappuccino" => ("Cappuccino", 3.20m, true),
            "tea" => ("Tea", 2.00m, true),
            "muffin" => ("Muffin", 2.50m, false),
            "croissant" => ("Croissant", 2.10m, false),
            _ => throw new ArgumentException("Unknown item: " + line.Item)
        };

        foreach (var extra in line.Extras)
        {
            if (!isDrink) throw new ArgumentException("Extras are only allowed on drinks");
            switch (extra)
            {
                case "oat": price += 0.40m; description += ", oat milk"; break;
                case "shot":
                    if (line.Item == "tea") throw new ArgumentException("No shots in tea");
                    price += 0.60m; description += ", extra shot"; break;
                case "syrup": price += 0.30m; description += ", syrup"; break;
                default: throw new ArgumentException("Unknown extra: " + extra);
            }
        }

        return new PricedLine(line.Item, description, isDrink, price, line.Quantity);
    }
}
