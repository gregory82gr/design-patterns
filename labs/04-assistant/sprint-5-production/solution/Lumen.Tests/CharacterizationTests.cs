using Lumen;
using Xunit;

namespace Lumen.Tests;

// What the support bot did before sprint 1, recorded before anything was changed.
// LUM-101 changed two of these on purpose (see the comments).
public class CharacterizationTests
{
    private const string Reply = """
        {"id":"chatcmpl-1","object":"chat.completion","choices":[{"index":0,"message":{"role":"assistant","content":"Lamps can be returned within 45 days."},"finish_reason":"stop"}]}
        """;

    // LUM-101: the single prompt string became a system message plus a delimited question.
    // The rules themselves are unchanged.
    [Fact]
    public void The_prompt_contains_the_rules_and_the_question()
    {
        Assert.Contains("Never promise refunds or discounts.", Prompts.System);
        Assert.Contains("Where is my lamp?", Prompts.Question("Where is my lamp?"));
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

    // LUM-101: the known bug is fixed. Replies with quotes are now read completely.
    [Fact]
    public void A_reply_with_quotes_is_read_completely()
    {
        const string json = """{"choices":[{"message":{"role":"assistant","content":"Choose \"Return an item\" on the order page."}}]}""";

        Assert.Equal("Choose \"Return an item\" on the order page.", SupportBot.ParseReply(json));
    }
}
