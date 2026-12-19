using Cafe;
using Xunit;

namespace Cafe.Tests;

// Sprint 5: a second shop opens at the airport, and a campus kiosk is already planned.
public class Sprint5_BranchTests
{
    private static OrderProcessor Till(Branch branch, int hour = 10, int minute = 0)
        => branch.CreateProcessor(FakeClock.At(hour, minute), new InMemoryOrderLog());

    [Fact]
    public void Airport_prices_are_15_percent_higher_and_rounded_per_item()
    {
        var receipt = Till(new AirportBranch()).Process("latte;croissant", "regular", null);

        Assert.Contains("1 x Latte                         3.91", receipt);
        Assert.Contains("1 x Croissant                     2.42", receipt);
        Assert.Contains("Total                             6.33", receipt);
    }

    [Fact]
    public void The_markup_applies_to_the_whole_decorated_drink()
    {
        var receipt = Till(new AirportBranch()).Process("latte+oat+large", "regular", null); // 4.75 * 1.15
        Assert.Contains("1 x Latte, oat milk, large        5.46", receipt);
    }

    [Fact]
    public void The_airport_has_no_happy_hour()
    {
        var receipt = Till(new AirportBranch(), 15, 30).Process("latte", "regular", null);
        Assert.DoesNotContain("Happy hour", receipt);
    }

    [Fact]
    public void Students_still_get_their_discount_at_the_airport()
    {
        var receipt = Till(new AirportBranch()).Process("bagel", "student", null);
        Assert.Contains("1 x Bagel                         3.22", receipt);
        Assert.Contains("Student discount                 -0.32", receipt);
    }

    [Fact]
    public void Each_branch_has_its_own_menu()
    {
        var ex = Assert.Throws<ArgumentException>(() => Till(new AirportBranch()).Process("tea", "regular", null));
        Assert.Equal("Unknown item: tea", ex.Message);
        Assert.Throws<ArgumentException>(() => Till(new TownBranch()).Process("bagel", "regular", null));
    }

    [Fact]
    public void Receipts_name_the_branch_except_the_original_shop()
    {
        Assert.StartsWith("Brew & Byte - Airport" + Environment.NewLine, Till(new AirportBranch()).Process("latte", "regular", null));
        Assert.StartsWith("Brew & Byte" + Environment.NewLine + "---", Till(new TownBranch()).Process("latte", "regular", null));
    }

    [Fact]
    public void The_town_branch_behaves_exactly_like_the_old_till()
    {
        var oldTill = new OrderProcessor(FakeClock.At(15, 30), new InMemoryOrderLog());
        var town = Till(new TownBranch(), 15, 30);
        const string order = "latte+oat:2;muffin;cappuccino+large";

        Assert.Equal(oldTill.Process(order, "student", null), town.Process(order, "student", null));
    }

    [Fact]
    public void Listeners_work_the_same_in_every_branch()
    {
        var kitchen = new KitchenScreen();
        var till = new AirportBranch().CreateProcessor(FakeClock.At(6), new InMemoryOrderLog(), new[] { kitchen });

        till.Process("bagel:2", "regular", null);

        Assert.Equal("#1: 2 x Bagel", Assert.Single(kitchen.Tickets));
    }

    // The campus kiosk: written by the "next developer". Nothing in Cafe had to change.
    private sealed class CampusKiosk : Branch
    {
        public override string Name => "Campus";
        protected override Menu CreateMenu() => new(new Dictionary<string, Func<IProduct>>
        {
            ["espresso"] = Menu.StandardItems["espresso"],
            ["muffin"] = Menu.StandardItems["muffin"],
        });
        protected override IEnumerable<IDiscountRule> CreateDiscountRules() => new IDiscountRule[] { new StudentRule(), new HappyHourRule() };
    }

    [Fact]
    public void A_new_branch_is_one_new_subclass()
    {
        var receipt = Till(new CampusKiosk()).Process("espresso+shot;muffin", "student", null);

        Assert.StartsWith("Brew & Byte - Campus", receipt);
        Assert.Contains("Total                             4.77", receipt); // 5.30 - 10%
    }
}
