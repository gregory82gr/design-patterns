using Cafe;
using Xunit;

namespace Cafe.Tests;

// Characterization tests ("golden master"): they record what the till does TODAY,
// right or wrong, so that you notice if a refactoring changes behavior.
// They must stay green in every sprint.
public class CharacterizationTests
{
    private static string Receipt(params string[] lines) => string.Join(Environment.NewLine, lines) + Environment.NewLine;

    [Fact]
    public void Food_order_for_a_student_prints_the_expected_receipt()
    {
        var receipt = new OrderProcessor().Process("muffin;croissant:2", "student", null);

        Assert.Equal(Receipt(
            "Brew & Byte",
            "-----------",
            "1 x Muffin                        2.50",
            "2 x Croissant                     4.20",
            "-----------",
            "Subtotal                          6.70",
            "Student discount                 -0.67",
            "Total                             6.03"), receipt);
    }

    [Fact]
    public void Regular_customer_pays_the_subtotal_for_food()
    {
        var receipt = new OrderProcessor().Process("croissant:3", "regular", null);
        Assert.EndsWith("Total                             6.30" + Environment.NewLine, receipt);
    }

    [Theory]
    [InlineData("pizza", "Unknown item: pizza")]
    [InlineData("muffin+oat", "Extras are only allowed on drinks")]
    // Sprint 3 made "cream" a real extra, so this case changed on purpose. Updating a
    // golden master is allowed, but only as a deliberate, reviewed decision.
    [InlineData("latte+sprinkles", "Unknown extra: sprinkles")]
    [InlineData("tea+shot", "No shots in tea")]
    [InlineData("latte:0", "Quantity must be positive")]
    [InlineData("  ", "Empty order")]
    public void Invalid_orders_are_rejected(string order, string message)
    {
        var ex = Assert.Throws<ArgumentException>(() => new OrderProcessor().Process(order, "regular", null));
        Assert.Equal(message, ex.Message);
    }

    [Fact]
    public void Item_names_are_case_insensitive()
    {
        var receipt = new OrderProcessor().Process("MUFFIN", "regular", null);
        Assert.Contains("1 x Muffin", receipt);
    }

    // Happy hour used to be untestable here: the till read DateTime.Now directly.
    // Since sprint 1 it is covered through IClock by Sprint1_TestabilityTests,
    // so the skipped placeholder that stood here is gone.
}
