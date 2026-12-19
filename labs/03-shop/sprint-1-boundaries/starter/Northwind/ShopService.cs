using System.Globalization;

namespace Northwind;

public class Product
{
    public string Sku = "";
    public string Name = "";
    public decimal Price;
    public int Stock;
}

public class Order
{
    public int Id;
    public string CustomerEmail = "";
    public List<(string Sku, int Quantity, decimal UnitPrice)> Lines = new();
    public decimal Total;
    public string Status = "Placed";
    public DateTime PlacedAt;
}

// Northwind Lite: the whole shop in one class. Static "database", rules, email.
// Called by the web controllers, the admin tool and a nightly job.
public class ShopService
{
    public static Dictionary<string, Product> Products = new();
    public static Dictionary<int, Order> Orders = new();
    public static List<string> SentEmails = new();
    private static int _nextId = 1;

    static ShopService() => Reset();

    // Added "temporarily" so the tests could run. Two years ago.
    public static void Reset()
    {
        Products = new()
        {
            ["KB-01"] = new Product { Sku = "KB-01", Name = "Keyboard", Price = 49.90m, Stock = 10 },
            ["MS-02"] = new Product { Sku = "MS-02", Name = "Mouse", Price = 19.90m, Stock = 25 },
            ["MN-27"] = new Product { Sku = "MN-27", Name = "Monitor", Price = 229.00m, Stock = 3 },
        };
        Orders = new();
        SentEmails = new();
        _nextId = 1;
    }

    public int PlaceOrder(string email, Dictionary<string, int> items)
    {
        if (items.Count == 0) throw new ArgumentException("Empty order");

        var order = new Order { Id = _nextId++, CustomerEmail = email, PlacedAt = DateTime.Now };
        foreach (var (sku, qty) in items)
        {
            if (!Products.ContainsKey(sku)) throw new ArgumentException("Unknown product: " + sku);
            var p = Products[sku];
            if (qty <= 0) throw new ArgumentException("Quantity must be positive");
            if (p.Stock < qty) throw new InvalidOperationException("Out of stock: " + sku);
            p.Stock -= qty;   // what if the NEXT line is out of stock?
            order.Lines.Add((sku, qty, p.Price));
        }

        var total = order.Lines.Sum(l => l.Quantity * l.UnitPrice);
        if (total > 100) total = Math.Round(total * 0.9m, 2, MidpointRounding.AwayFromZero); // 10% off big orders
        order.Total = total;

        Orders[order.Id] = order;
        SentEmails.Add($"{email}: Thank you for order #{order.Id}, total {total.ToString("0.00", CultureInfo.InvariantCulture)}");
        return order.Id;
    }

    public void CancelOrder(int id)
    {
        var order = Orders[id];
        if (order.Status == "Cancelled") throw new InvalidOperationException($"Order {id} is already cancelled");
        order.Status = "Cancelled";
        foreach (var l in order.Lines) Products[l.Sku].Stock += l.Quantity;
        SentEmails.Add($"{order.CustomerEmail}: Order #{id} was cancelled");
    }

    public string OrderSummary(int id)
    {
        var o = Orders[id];
        var lines = string.Join(", ", o.Lines.Select(l => $"{l.Quantity} x {Products[l.Sku].Name}"));
        return $"Order #{o.Id} for {o.CustomerEmail}: {lines} = {o.Total.ToString("0.00", CultureInfo.InvariantCulture)} ({o.Status})";
    }

    public List<string> History(string email) =>
        Orders.Values.Where(o => o.CustomerEmail == email).OrderBy(o => o.Id).Select(o => OrderSummary(o.Id)).ToList();

    public int StockOf(string sku) => Products[sku].Stock;
}
