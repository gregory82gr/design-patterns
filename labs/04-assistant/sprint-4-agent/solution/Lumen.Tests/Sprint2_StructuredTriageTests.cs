using Lumen;
using Microsoft.Extensions.AI;
using Xunit;

namespace Lumen.Tests;

// LUM-114: the help-desk screen needs a category, a draft answer and a "needs a person" flag.
public class Sprint2_StructuredTriageTests
{
    private const string Valid = """{"category":"Returns","answer":"Lamps can be returned within 45 days.","needsHuman":false}""";

    [Fact]
    public async Task A_json_reply_becomes_a_triage()
    {
        var model = new FakeChatClient().Replies(Valid);

        var triage = await new SupportAssistant(model).TriageAsync("Can I return my lamp?");

        Assert.Equal(new Triage(Category.Returns, "Lamps can be returned within 45 days.", false), triage);
    }

    [Fact]
    public async Task The_model_is_asked_for_json_that_matches_a_schema()
    {
        var model = new FakeChatClient().Replies(Valid);

        await new SupportAssistant(model).TriageAsync("Can I return my lamp?");

        var format = Assert.IsType<ChatResponseFormatJson>(model.Calls[0].Options?.ResponseFormat);
        Assert.NotNull(format.Schema);
        Assert.Contains("needsHuman", format.Schema.ToString());
    }

    [Fact]
    public async Task Prose_gets_one_retry_with_a_correction()
    {
        var model = new FakeChatClient().Replies("Sure! It's about returns, 45 days.", Valid);

        var triage = await new SupportAssistant(model).TriageAsync("Can I return my lamp?");

        Assert.Equal(Category.Returns, triage.Category);
        Assert.Equal(2, model.Calls.Count);
        Assert.Contains("not valid JSON", model.Calls[1].User);
    }

    [Fact]
    public async Task Two_bad_replies_hand_the_question_to_a_person()
    {
        var model = new FakeChatClient().Replies("Returns!", "{\"category\":");

        var triage = await new SupportAssistant(model).TriageAsync("Can I return my lamp?");

        Assert.Equal(Triage.Escalate(), triage);
        Assert.True(triage.NeedsHuman);
        Assert.Equal(2, model.Calls.Count);
    }

    [Fact]
    public async Task An_unknown_category_counts_as_invalid()
    {
        var model = new FakeChatClient().Replies("""{"category":"Lighting","answer":"Hi","needsHuman":false}""", Valid);

        var triage = await new SupportAssistant(model).TriageAsync("Can I return my lamp?");

        Assert.Equal(Category.Returns, triage.Category);
        Assert.Equal(2, model.Calls.Count);
    }

    [Fact]
    public async Task An_empty_answer_counts_as_invalid()
    {
        var model = new FakeChatClient().Replies("""{"category":"Returns","answer":"  ","needsHuman":false}""", Valid);

        var triage = await new SupportAssistant(model).TriageAsync("Can I return my lamp?");

        Assert.Equal("Lamps can be returned within 45 days.", triage.Answer);
    }

    [Fact]
    public async Task Billing_questions_always_go_to_a_person()
    {
        var model = new FakeChatClient().Replies("""{"category":"Billing","answer":"I'll refund you now!","needsHuman":false}""");

        var triage = await new SupportAssistant(model).TriageAsync("I was charged twice.");

        Assert.Equal(Category.Billing, triage.Category);
        Assert.True(triage.NeedsHuman);
    }

    [Fact]
    public async Task The_triage_prompt_keeps_the_rules_and_the_delimiters()
    {
        var model = new FakeChatClient().Replies(Valid);

        await new SupportAssistant(model).TriageAsync("Can I return my lamp?");

        Assert.Contains("Never promise refunds or discounts.", model.Calls[0].System);
        Assert.StartsWith("<question>", model.Calls[0].User);
    }
}
