using System.Collections.Concurrent;
using Microsoft.Extensions.AI;

namespace Lumen;

/// <summary>
/// A daily token budget per customer. One customer (or one bot) can't run up the bill:
/// once the budget is used, the model isn't called until the next day.
/// </summary>
public sealed class TokenBudgetChatClient(IChatClient inner, ICurrentCustomer customer, long dailyTokens, TimeProvider clock)
    : DelegatingChatClient(inner)
{
    public const string LimitReached = "You've reached today's limit for the assistant. A colleague can still help you by email.";
    private readonly ConcurrentDictionary<(string Customer, DateOnly Day), long> _used = new();

    public long UsedToday => _used.GetValueOrDefault(Key());

    public override async Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        var key = Key();
        if (_used.GetValueOrDefault(key) >= dailyTokens)
            return new ChatResponse(new ChatMessage(ChatRole.Assistant, LimitReached));

        ChatResponse response = await base.GetResponseAsync(messages, options, cancellationToken);
        long tokens = response.Usage?.TotalTokenCount
            ?? (response.Usage?.InputTokenCount ?? 0) + (response.Usage?.OutputTokenCount ?? 0);
        _used.AddOrUpdate(key, tokens, (_, used) => used + tokens);
        return response;
    }

    private (string, DateOnly) Key() => (customer.Id, DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime));
}
