using System.Net;
using Microsoft.Extensions.AI;

namespace Lumen.Tests;

/// <summary>
/// A model you script: each call takes the next step from the script.
/// It records every call, so tests can check exactly what was sent. No network, no API key.
/// </summary>
public sealed class FakeChatClient : IChatClient
{
    private readonly Queue<Func<IList<ChatMessage>, ChatResponse>> _script = new();
    private Func<IList<ChatMessage>, ChatResponse>? _otherwise;

    public List<FakeCall> Calls { get; } = [];

    public FakeChatClient Replies(params string[] texts)
    {
        foreach (var text in texts) _script.Enqueue(_ => Text(text));
        return this;
    }

    public FakeChatClient Then(Func<IList<ChatMessage>, ChatResponse> step) { _script.Enqueue(step); return this; }

    /// <summary>What to do once the script is used up.</summary>
    public FakeChatClient Otherwise(Func<IList<ChatMessage>, ChatResponse> step) { _otherwise = step; return this; }

    public static ChatResponse Text(string text) => new(new ChatMessage(ChatRole.Assistant, text));

    /// <summary>A reply that also reports how many tokens it used, like a real API.</summary>
    public static ChatResponse Text(string text, int inputTokens, int outputTokens) =>
        new(new ChatMessage(ChatRole.Assistant, text))
        {
            Usage = new UsageDetails { InputTokenCount = inputTokens, OutputTokenCount = outputTokens, TotalTokenCount = inputTokens + outputTokens },
            ModelId = "fake-model",
        };

    /// <summary>The model asks to call one or more tools, like <c>Call("GetOrder", ("orderId", 1042))</c>.</summary>
    public static ChatResponse Ask(params FunctionCallContent[] calls) =>
        new(new ChatMessage(ChatRole.Assistant, calls.Cast<AIContent>().ToList()));

    private static int _callIds;

    public static FunctionCallContent Call(string tool, params (string Name, object? Value)[] args) =>
        new($"call_{Interlocked.Increment(ref _callIds)}", tool, args.ToDictionary(a => a.Name, a => a.Value));

    /// <summary>The tool results the model received in its last request.</summary>
    public static List<string> ToolResults(IList<ChatMessage> messages) =>
        messages.SelectMany(m => m.Contents).OfType<FunctionResultContent>().Select(r => r.Result?.ToString() ?? "").ToList();

    public Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        var copy = messages.ToList();
        Calls.Add(new FakeCall(copy, options));
        var step = _script.Count > 0 ? _script.Dequeue() : _otherwise ?? throw new InvalidOperationException("The fake model has no more replies.");
        return Task.FromResult(step(copy));
    }

    public IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
        => throw new NotSupportedException();

    public object? GetService(Type serviceType, object? serviceKey = null) => null;
    public void Dispose() { }
}

public sealed record FakeCall(List<ChatMessage> Messages, ChatOptions? Options)
{
    public string System => string.Join("\n", Messages.Where(m => m.Role == ChatRole.System).Select(m => m.Text));
    public string User => Messages.Last(m => m.Role == ChatRole.User).Text;
}

/// <summary>Captures the HTTP request and answers with a fixed body.</summary>
public sealed class FakeHttpHandler(string reply) : HttpMessageHandler
{
    public HttpRequestMessage? Request { get; private set; }
    public string? Body { get; private set; }

    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        Request = request;
        Body = request.Content is null ? null : await request.Content.ReadAsStringAsync(cancellationToken);
        return new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent(reply) };
    }
}

/// <summary>
/// A tiny, deterministic stand-in for an embedding model: a bag of words.
/// Each word lands in one of 64 slots, so texts that share words point the same way.
/// Real embeddings also match meaning ("money back" ~ "refund"); this one only matches words.
/// </summary>
public sealed class FakeEmbedder : IEmbeddingGenerator<string, Embedding<float>>
{
    public const int Dimensions = 64;
    private static readonly HashSet<string> Ignore = ["the", "a", "an", "and", "or", "of", "to", "in", "on", "is", "are", "can", "i", "my", "you", "your", "it", "do", "for", "with", "how", "what", "be", "within", "any"];

    /// <summary>How many texts were embedded in total (to check that chunks are embedded once).</summary>
    public int TextsEmbedded { get; private set; }

    public Task<GeneratedEmbeddings<Embedding<float>>> GenerateAsync(IEnumerable<string> values, EmbeddingGenerationOptions? options = null, CancellationToken cancellationToken = default)
    {
        var result = new GeneratedEmbeddings<Embedding<float>>();
        foreach (var text in values) { TextsEmbedded++; result.Add(new Embedding<float>(Embed(text))); }
        return Task.FromResult(result);
    }

    public static float[] Embed(string text)
    {
        var v = new float[Dimensions];
        foreach (var word in text.ToLowerInvariant().Split(Separators, StringSplitOptions.RemoveEmptyEntries))
        {
            if (Ignore.Contains(word)) continue;
            v[Slot(Stem(word))] += 1;
        }
        return v;
    }

    private static readonly char[] Separators = [' ', '\n', '\r', '\t', '.', ',', ':', ';', '?', '!', '(', ')', '"', '\'', '[', ']'];

    private static string Stem(string w) => w.Length > 4 && w.EndsWith('s') ? w[..^1] : w;

    private static int Slot(string word)
    {
        uint hash = 2166136261;                     // FNV-1a: the same word always gives the same slot
        foreach (char c in word) { hash ^= c; hash *= 16777619; }
        return (int)(hash % Dimensions);
    }

    public object? GetService(Type serviceType, object? serviceKey = null) => null;
    public void Dispose() { }
}

/// <summary>A clock that shows whatever time the test sets.</summary>
public sealed class FixedClock(DateTimeOffset now) : TimeProvider
{
    public DateTimeOffset Now { get; set; } = now;
    public override DateTimeOffset GetUtcNow() => Now;
}

public sealed record Customer(string Id) : ICurrentCustomer;
