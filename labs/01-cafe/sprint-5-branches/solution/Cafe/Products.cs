namespace Cafe;

// Sprint 3: everything we sell is a product with a description, a cost and allergens.
public interface IProduct
{
    string Description { get; }
    decimal Cost { get; }
    IReadOnlySet<string> Allergens { get; }
    bool IsDrink { get; }
}

public sealed class BaseProduct(string description, decimal cost, bool isDrink, params string[] allergens) : IProduct
{
    public string Description { get; } = description;
    public decimal Cost { get; } = cost;
    public bool IsDrink { get; } = isDrink;
    public IReadOnlySet<string> Allergens { get; } = new HashSet<string>(allergens);
}

// The Decorator base: it IS a product and HAS a product. By default it changes nothing,
// so each concrete extra overrides only what it actually changes.
public abstract class ProductDecorator(IProduct inner) : IProduct
{
    protected IProduct Inner { get; } = inner;
    public virtual string Description => Inner.Description;
    public virtual decimal Cost => Inner.Cost;
    public virtual IReadOnlySet<string> Allergens => Inner.Allergens;
    public bool IsDrink => Inner.IsDrink;
}

public sealed class ExtraShot(IProduct inner) : ProductDecorator(inner)
{
    public override string Description => Inner.Description + ", extra shot";
    public override decimal Cost => Inner.Cost + 0.60m;
}

public sealed class Syrup(IProduct inner) : ProductDecorator(inner)
{
    public override string Description => Inner.Description + ", syrup";
    public override decimal Cost => Inner.Cost + 0.30m;
}

public sealed class WhippedCream(IProduct inner) : ProductDecorator(inner)
{
    public override string Description => Inner.Description + ", whipped cream";
    public override decimal Cost => Inner.Cost + 0.50m;
    public override IReadOnlySet<string> Allergens => Inner.Allergens.Union(new[] { "milk" }).ToHashSet();
}

// A plant milk REPLACES the cow's milk: not something a price table can express.
public sealed class PlantMilk(IProduct inner, string name, string allergen) : ProductDecorator(inner)
{
    public override string Description => Inner.Description + ", " + name;
    public override decimal Cost => Inner.Cost + 0.40m;
    public override IReadOnlySet<string> Allergens => Inner.Allergens.Except(new[] { "milk" }).Append(allergen).ToHashSet();
}

// Large costs 25% more than everything inside it, so it must be the outermost wrapper.
public sealed class Large(IProduct inner) : ProductDecorator(inner)
{
    public override string Description => Inner.Description + ", large";
    public override decimal Cost => Money.Round(Inner.Cost * 1.25m);
}

// A branch-wide markup is just another decorator around the finished product.
public sealed class PriceMarkup(IProduct inner, decimal factor) : ProductDecorator(inner)
{
    public override decimal Cost => Money.Round(Inner.Cost * factor);
}
