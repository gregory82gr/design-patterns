using Cafe;
using Xunit;

namespace Cafe.Tests;

// Sprint 3: new extras every season, and allergens on every product.
public class Sprint3_ExtrasTests
{
    private static IProduct Build(string text) => new Menu().Build(OrderParser.Parse(text).Single());

    [Fact]
    public void Decorators_stack_description_and_cost()
    {
        IProduct drink = new ExtraShot(new Syrup(new BaseProduct("Latte", 3.40m, true, "milk")));

        Assert.Equal("Latte, syrup, extra shot", drink.Description);
        Assert.Equal(4.30m, drink.Cost);
    }

    [Fact]
    public void The_menu_wraps_one_decorator_per_extra()
    {
        var drink = Build("cappuccino+cream+syrup");
        Assert.Equal("Cappuccino, whipped cream, syrup", drink.Description);
        Assert.Equal(4.00m, drink.Cost);
    }

    [Fact]
    public void Plant_milk_replaces_the_milk_allergen()
    {
        Assert.Equal(new[] { "oats" }, Build("latte+oat").Allergens.Order());
        Assert.Equal(new[] { "soy" }, Build("cappuccino+soy").Allergens.Order());
    }

    [Fact]
    public void Whipped_cream_brings_the_milk_back()
    {
        Assert.Equal(new[] { "milk", "oats" }, Build("latte+oat+cream").Allergens.Order());
    }

    [Fact]
    public void Food_keeps_its_own_allergens()
    {
        Assert.Equal(new[] { "egg", "gluten" }, Build("muffin").Allergens.Order());
        Assert.Empty(Build("espresso").Allergens);
    }

    [Theory]
    [InlineData("latte+large", 4.25)]
    [InlineData("latte+shot+large", 5.00)]
    [InlineData("latte+large+shot", 5.00)] // large is always applied last
    [InlineData("tea+large", 2.50)]
    public void Large_costs_25_percent_more_than_everything_inside_it(string order, decimal expected)
    {
        Assert.Equal(expected, Build(order).Cost);
    }

    [Fact]
    public void Large_appears_once_at_the_end_of_the_description()
    {
        Assert.Equal("Latte, extra shot, large", Build("latte+large+shot").Description);
    }

    [Fact]
    public void Priced_lines_carry_the_allergens()
    {
        var line = new Menu().Price(new OrderLine("croissant", Array.Empty<string>(), 1));
        Assert.Contains("gluten", line.Allergens);
    }

    [Fact]
    public void The_old_rules_still_hold()
    {
        Assert.Throws<ArgumentException>(() => Build("muffin+cream"));
        Assert.Throws<ArgumentException>(() => Build("tea+shot"));
        Assert.Throws<ArgumentException>(() => Build("latte+sprinkles"));
    }

    private sealed class Honey(IProduct inner) : ProductDecorator(inner)
    {
        public override string Description => Inner.Description + ", honey";
        public override decimal Cost => Inner.Cost + 0.25m;
    }

    [Fact]
    public void A_new_extra_is_just_a_new_decorator()
    {
        IProduct tea = new Honey(new BaseProduct("Tea", 2.00m, true));
        Assert.Equal("Tea, honey", tea.Description);
        Assert.Equal(2.25m, tea.Cost);
        Assert.True(tea.IsDrink);
    }

    [Fact]
    public void The_receipt_shows_the_decorated_description()
    {
        var till = new OrderProcessor(FakeClock.At(10), new InMemoryOrderLog());
        var receipt = till.Process("latte+soy+large:2", "regular", null);
        Assert.Contains("2 x Latte, soy milk, large        9.50", receipt);
    }
}
