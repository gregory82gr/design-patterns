namespace Cafe;

// An order line with its price worked out.
public sealed record PricedLine(string Item, string Description, bool IsDrink, decimal UnitPrice, int Quantity)
{
    public decimal LineTotal => UnitPrice * Quantity;
    public IReadOnlySet<string> Allergens { get; init; } = new HashSet<string>();
}

// Responsibility: what we sell. It builds a product by wrapping the base item in one
// decorator per extra. The rules about WHICH extras are allowed live here; the effect
// of each extra lives in its decorator.
public class Menu
{
    public static IReadOnlyDictionary<string, Func<IProduct>> StandardItems { get; } = new Dictionary<string, Func<IProduct>>
    {
        ["espresso"] = () => new BaseProduct("Espresso", 2.20m, true),
        ["latte"] = () => new BaseProduct("Latte", 3.40m, true, "milk"),
        ["cappuccino"] = () => new BaseProduct("Cappuccino", 3.20m, true, "milk"),
        ["tea"] = () => new BaseProduct("Tea", 2.00m, true),
        ["muffin"] = () => new BaseProduct("Muffin", 2.50m, false, "gluten", "egg"),
        ["croissant"] = () => new BaseProduct("Croissant", 2.10m, false, "gluten", "milk"),
    };

    private readonly IReadOnlyDictionary<string, Func<IProduct>> _items;
    private readonly decimal _markup;

    // Sprint 5: a branch can bring its own items and a price markup.
    public Menu() : this(StandardItems) { }

    public Menu(IReadOnlyDictionary<string, Func<IProduct>> items, decimal markup = 1m)
    {
        _items = items;
        _markup = markup;
    }

    private static readonly Dictionary<string, Func<IProduct, IProduct>> Extras = new()
    {
        ["oat"] = p => new PlantMilk(p, "oat milk", "oats"),
        ["soy"] = p => new PlantMilk(p, "soy milk", "soy"),
        ["shot"] = p => new ExtraShot(p),
        ["syrup"] = p => new Syrup(p),
        ["cream"] = p => new WhippedCream(p),
    };

    public IProduct Build(OrderLine line)
    {
        if (!_items.TryGetValue(line.Item, out var create))
            throw new ArgumentException("Unknown item: " + line.Item);

        var product = create();
        var large = false;
        foreach (var extra in line.Extras)
        {
            if (!product.IsDrink) throw new ArgumentException("Extras are only allowed on drinks");
            if (extra == "large") { large = true; continue; } // applied last, whatever the order typed
            if (extra == "shot" && line.Item == "tea") throw new ArgumentException("No shots in tea");
            if (!Extras.TryGetValue(extra, out var wrap)) throw new ArgumentException("Unknown extra: " + extra);
            product = wrap(product);
        }
        if (large) product = new Large(product);
        return _markup == 1m ? product : new PriceMarkup(product, _markup); // one more decorator
    }

    public PricedLine Price(OrderLine line)
    {
        var product = Build(line);
        return new PricedLine(line.Item, product.Description, product.IsDrink, product.Cost, line.Quantity)
        {
            Allergens = product.Allergens
        };
    }
}
