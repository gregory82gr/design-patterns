using Lumen;
using Xunit;

namespace Lumen.Tests;

// What the support bot does today, recorded before anything is changed.
// Answer() itself needs a real API key and the internet, so it cannot be tested at all.
public class CharacterizationTests
{
    private const string Reply = """
        {"id":"chatcmpl-1","object":"chat.completion","choices":[{"index":0,"message":{"role":"assistant","content":"Lamps can be returned within 45 days."},"finish_reason":"stop"}]}
        """;

    [Fact]
    public void The_prompt_contains_the_rules_and_the_question()
    {
        var prompt = SupportBot.BuildPrompt("Where is my lamp?");

        Assert.Contains("Never promise refunds or discounts.", prompt);
        Assert.EndsWith("Customer question: Where is my lamp?", prompt);
    }

    [Fact]
    public void The_reply_text_is_read_from_the_json()
    {
        Assert.Equal("Lamps can be returned within 45 days.", SupportBot.ParseReply(Reply));
    }

    [Fact]
    public void A_reply_without_content_becomes_an_apology()
    {
        Assert.Equal("Sorry, something went wrong.", SupportBot.ParseReply("""{"error":{"message":"Rate limit"}}"""));
    }

    [Fact]
    public void Known_bug_a_reply_with_quotes_is_cut_short()
    {
        const string json = """{"choices":[{"message":{"role":"assistant","content":"Choose \"Return an item\" on the order page."}}]}""";

        // Today the bot shows customers: Choose \
        Assert.Equal("Choose \\", SupportBot.ParseReply(json));
    }
}
