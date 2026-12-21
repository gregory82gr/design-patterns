using System.Net.Http;
using System.Text;

namespace Lumen;

// Lumen support bot, version 1. Written during a hackathon.
// "Works on my machine, as long as OPENAI_API_KEY is set."
public class SupportBot
{
    private static readonly HttpClient Http = new();

    public string Answer(string question)
    {
        var key = Environment.GetEnvironmentVariable("OPENAI_API_KEY")
            ?? throw new InvalidOperationException("Set OPENAI_API_KEY first.");

        var prompt = BuildPrompt(question);
        var body = "{\"model\":\"gpt-4o-mini\",\"messages\":[{\"role\":\"user\",\"content\":\""
            + prompt.Replace("\"", "\\\"").Replace("\n", "\\n") + "\"}]}";

        var request = new HttpRequestMessage(HttpMethod.Post, "https://api.openai.com/v1/chat/completions")
        {
            Content = new StringContent(body, Encoding.UTF8, "application/json")
        };
        request.Headers.Add("Authorization", "Bearer " + key);

        var response = Http.Send(request);                              // blocks the thread
        var json = response.Content.ReadAsStringAsync().Result;          // blocks again
        return ParseReply(json);
    }

    public static string BuildPrompt(string question) =>
        "You are the friendly support assistant of Lumen, an online lamp shop. " +
        "Answer the customer's question politely and briefly. " +
        "Never promise refunds or discounts.\n" +
        "Customer question: " + question;

    public static string ParseReply(string json)
    {
        // Find "content":"...", take everything up to the next quote.
        const string marker = "\"content\":\"";
        var start = json.IndexOf(marker, StringComparison.Ordinal);
        if (start < 0) return "Sorry, something went wrong.";
        start += marker.Length;
        var end = json.IndexOf('"', start);
        return json[start..end].Replace("\\n", "\n").Trim();
    }
}
