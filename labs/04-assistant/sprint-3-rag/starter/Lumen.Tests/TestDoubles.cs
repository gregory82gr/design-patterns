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
