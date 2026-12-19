namespace Cafe;

// Sprint 5: Factory Method. Branch fixes the recipe for building a till (CreateProcessor);
// each subclass decides WHICH menu and WHICH discount rules go into it.
// There is no "if (branch == airport)" anywhere else in the code.
public abstract class Branch
{
    public abstract string Name { get; }

    protected abstract Menu CreateMenu();
    protected abstract IEnumerable<IDiscountRule> CreateDiscountRules();

    protected virtual string ReceiptHeader => "Brew & Byte - " + Name;

    public OrderProcessor CreateProcessor(IClock clock, IOrderLog orderLog, IEnumerable<IOrderListener>? listeners = null)
        => new(clock, orderLog, listeners, CreateMenu(), new PriceCalculator(CreateDiscountRules()), ReceiptHeader);
}

public sealed class TownBranch : Branch
{
    public override string Name => "Town";
    protected override string ReceiptHeader => "Brew & Byte"; // the original shop keeps its receipts
    protected override Menu CreateMenu() => new();
    protected override IEnumerable<IDiscountRule> CreateDiscountRules() => DiscountRules.Default;
}

// Open 24 hours, so no happy hour; 15% airport prices; no tea, but bagels.
public sealed class AirportBranch : Branch
{
    public override string Name => "Airport";

    protected override Menu CreateMenu()
    {
        var items = Menu.StandardItems
            .Where(kv => kv.Key != "tea")
            .ToDictionary(kv => kv.Key, kv => kv.Value);
        items["bagel"] = () => new BaseProduct("Bagel", 2.80m, false, "gluten", "sesame");
        return new Menu(items, markup: 1.15m);
    }

    protected override IEnumerable<IDiscountRule> CreateDiscountRules() => new IDiscountRule[] { new StudentRule() };
}
