using System.Net.Http.Json;
using System.Runtime.CompilerServices;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.Extensions.AI;

namespace Lumen;

/// <summary>
/// The old HTTP code, moved behind IChatClient. In a real app you would use the
/// Microsoft.Extensions.AI.OpenAI package instead; writing one by hand shows there is no magic.
/// </summary>
public sealed class OpenAiHttpChatClient(HttpClient http, string apiKey, string model = "gpt-4o-mini") : IChatClient
{
    public static readonly Uri Endpoint = new("https://api.openai.com/v1/chat/completions");

    public async Task<ChatResponse> GetResponseAsync(
        IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, Endpoint)
        {
            Content = JsonContent.Create(BuildBody(messages, options, model))
        };
        request.Headers.Authorization = new("Bearer", apiKey);

        using HttpResponseMessage response = await http.SendAsync(request, cancellationToken);
        string json = await response.Content.ReadAsStringAsync(cancellationToken);
        return new ChatResponse(new ChatMessage(ChatRole.Assistant, ParseReply(json))) { Usage = ParseUsage(json) };
    }

    public static JsonObject BuildBody(IEnumerable<ChatMessage> messages, ChatOptions? options, string model)
    {
        var body = new JsonObject
        {
            ["model"] = options?.ModelId ?? model,
            ["messages"] = new JsonArray(messages
                .Select(m => (JsonNode)new JsonObject { ["role"] = m.Role.Value, ["content"] = m.Text })
                .ToArray())
        };
        if (options?.Temperature is float t) body["temperature"] = t;
        if (options?.MaxOutputTokens is int max) body["max_tokens"] = max;
        return body;
    }

    /// <summary>Reads choices[0].message.content. Real JSON parsing: quotes and newlines just work.</summary>
    public static string ParseReply(string json)
    {
        try
        {
            using var doc = JsonDocument.Parse(json);
            if (doc.RootElement.TryGetProperty("choices", out var choices) && choices.GetArrayLength() > 0 &&
                choices[0].GetProperty("message").TryGetProperty("content", out var content) &&
                content.ValueKind == JsonValueKind.String)
                return content.GetString()!.Trim();
        }
        catch (JsonException) { }
        return "Sorry, something went wrong.";
    }

    private static UsageDetails? ParseUsage(string json)
    {
        try
        {
            using var doc = JsonDocument.Parse(json);
            if (!doc.RootElement.TryGetProperty("usage", out var u)) return null;
            return new UsageDetails
            {
                InputTokenCount = u.GetProperty("prompt_tokens").GetInt64(),
                OutputTokenCount = u.GetProperty("completion_tokens").GetInt64(),
                TotalTokenCount = u.GetProperty("total_tokens").GetInt64()
            };
        }
        catch (Exception e) when (e is JsonException or KeyNotFoundException) { return null; }
    }

    public async IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(
        IEnumerable<ChatMessage> messages, ChatOptions? options = null, [EnumeratorCancellation] CancellationToken cancellationToken = default)
    {
        // Not needed yet: return the whole answer as one update.
        ChatResponse response = await GetResponseAsync(messages, options, cancellationToken);
        foreach (var update in response.ToChatResponseUpdates()) yield return update;
    }

    public object? GetService(Type serviceType, object? serviceKey = null) =>
        serviceKey is null && serviceType.IsInstanceOfType(this) ? this : null;

    public void Dispose() { }
}
