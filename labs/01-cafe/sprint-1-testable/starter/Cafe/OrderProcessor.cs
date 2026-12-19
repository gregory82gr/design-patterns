using System.Globalization;
using System.Text;

namespace Cafe;

// Brew & Byte till software, version 1.
// "It works, don't touch it." - the previous developer
public class OrderProcessor
{
    // Everything that "goes out" of the till ends up here: kitchen tickets, emails...
    public static List<string> Log = new();

    public string Process(string orderText, string customerType, string? email)
    {
        if (string.IsNullOrWhiteSpace(orderText))
            throw new ArgumentException("Empty order");

        var sb = new StringBuilder();
        sb.AppendLine("Brew & Byte");
        sb.AppendLine("-----------");

        decimal subtotal = 0;
        decimal drinksTotal = 0;
        var foodLines = new List<string>();

        foreach (var rawLine in orderText.Split(';', StringSplitOptions.RemoveEmptyEntries))
        {
            var line = rawLine.Trim();
            int qty = 1;
            if (line.Contains(':'))
            {
                var p = line.Split(':');
                line = p[0];
                qty = int.Parse(p[1]);
                if (qty <= 0) throw new ArgumentException("Quantity must be positive");
            }

            var bits = line.Split('+');
            var item = bits[0].Trim().ToLowerInvariant();
            decimal price;
            bool isDrink;
            string description;

            switch (item)
            {
                case "espresso": price = 2.20m; isDrink = true; description = "Espresso"; break;
                case "latte": price = 3.40m; isDrink = true; description = "Latte"; break;
                case "cappuccino": price = 3.20m; isDrink = true; description = "Cappuccino"; break;
                case "tea": price = 2.00m; isDrink = true; description = "Tea"; break;
                case "muffin": price = 2.50m; isDrink = false; description = "Muffin"; break;
                case "croissant": price = 2.10m; isDrink = false; description = "Croissant"; break;
                default: throw new ArgumentException("Unknown item: " + item);
            }

            for (int i = 1; i < bits.Length; i++)
            {
                var extra = bits[i].Trim().ToLowerInvariant();
                if (!isDrink) throw new ArgumentException("Extras are only allowed on drinks");
                if (extra == "oat") { price += 0.40m; description += ", oat milk"; }
                else if (extra == "shot")
                {
                    if (item == "tea") throw new ArgumentException("No shots in tea");
                    price += 0.60m; description += ", extra shot";
                }
                else if (extra == "syrup") { price += 0.30m; description += ", syrup"; }
                else throw new ArgumentException("Unknown extra: " + extra);
            }

            var lineTotal = price * qty;
            subtotal += lineTotal;
            if (isDrink) drinksTotal += lineTotal;
            else foodLines.Add(qty + " x " + description);

            sb.AppendLine((qty + " x " + description).PadRight(30) + lineTotal.ToString("0.00", CultureInfo.InvariantCulture).PadLeft(8));
        }

        sb.AppendLine("-----------");
        sb.AppendLine("Subtotal".PadRight(30) + subtotal.ToString("0.00", CultureInfo.InvariantCulture).PadLeft(8));

        decimal total = subtotal;

        // happy hour! 20% off drinks between 15:00 and 17:00
        if (DateTime.Now.Hour >= 15 && DateTime.Now.Hour < 17 && drinksTotal > 0)
        {
            var d = Math.Round(drinksTotal * 0.20m, 2, MidpointRounding.AwayFromZero);
            total -= d;
            sb.AppendLine("Happy hour discount".PadRight(30) + ("-" + d.ToString("0.00", CultureInfo.InvariantCulture)).PadLeft(8));
        }

        // students get 10% off everything
        if (customerType == "student")
        {
            var d = Math.Round(subtotal * 0.10m, 2, MidpointRounding.AwayFromZero);
            total -= d;
            sb.AppendLine("Student discount".PadRight(30) + ("-" + d.ToString("0.00", CultureInfo.InvariantCulture)).PadLeft(8));
        }

        sb.AppendLine("Total".PadRight(30) + total.ToString("0.00", CultureInfo.InvariantCulture).PadLeft(8));

        // keep a record for the accountant
        File.AppendAllText("orders.log", DateTime.Now.ToString("O") + " " + orderText + " " + total.ToString(CultureInfo.InvariantCulture) + Environment.NewLine);

        // tell the kitchen
        foreach (var f in foodLines) Log.Add("KITCHEN: " + f);

        // email the receipt
        if (email != null) Log.Add("EMAIL " + email + ": total " + total.ToString("0.00", CultureInfo.InvariantCulture));

        return sb.ToString();
    }
}
