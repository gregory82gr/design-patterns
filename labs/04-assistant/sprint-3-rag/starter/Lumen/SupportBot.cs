namespace Lumen;

/// <summary>
/// Kept for the website, which still calls new SupportBot().Answer(question).
/// It is now only a thin adapter over SupportAssistant.
/// </summary>
public class SupportBot
{
    private static readonly HttpClient Http = new();

    public string Answer(string question)
    {
        var key = Environment.GetEnvironmentVariable("OPENAI_API_KEY")
            ?? throw new InvalidOperationException("Set OPENAI_API_KEY first.");
        var assistant = new SupportAssistant(new OpenAiHttpChatClient(Http, key));
        return assistant.AnswerAsync(question).GetAwaiter().GetResult();
    }

    public static string ParseReply(string json) => OpenAiHttpChatClient.ParseReply(json);
}
