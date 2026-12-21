using Microsoft.Extensions.AI;

namespace Lumen;

public sealed record PendingAction(string Tool, IReadOnlyDictionary<string, object?> Arguments)
{
    public override string ToString() => $"{Tool}({string.Join(", ", Arguments.Select(a => $"{a.Key}: {a.Value}"))})";
}

/// <summary>What the customer sees, plus any actions waiting for a colleague's approval.</summary>
public sealed record AgentReply(string Text, IReadOnlyList<PendingAction> Pending)
{
    public bool NeedsApproval => Pending.Count > 0;
}

/// <summary>
/// One conversation with one customer. The model decides which tools to call;
/// the loop has a step budget, and refunds wait for a person.
/// </summary>
public sealed class SupportAgent
{
    public const int MaxSteps = 6;
    private readonly IChatClient _chat;
    private readonly ChatOptions _options;
    private readonly List<ChatMessage> _history = [new(ChatRole.System, Prompts.System + "\n" + Prompts.Agent)];
    private readonly HashSet<string> _toolNames;
    private List<ToolApprovalRequestContent> _waiting = [];

    public SupportAgent(IChatClient model, SupportTools tools)
    {
        _chat = model.AsBuilder()
            .UseFunctionInvocation(configure: f =>
            {
                f.MaximumIterationsPerRequest = MaxSteps;           // a step budget: no endless loops
                f.MaximumConsecutiveErrorsPerRequest = 2;
            })
            .Build();
        _options = new ChatOptions { Temperature = 0, MaxOutputTokens = 400, Tools = tools.All() };
        _toolNames = _options.Tools.Select(t => t.Name).ToHashSet();
    }

    public IReadOnlyList<ChatMessage> History => _history;

    public Task<AgentReply> SendAsync(string message, string? attachment = null, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(message)) throw new ArgumentException("The message is empty.", nameof(message));
        if (_waiting.Count > 0) throw new InvalidOperationException("Approve or reject the pending actions first.");

        string text = Prompts.Question(message);
        if (attachment is not null) text += "\n" + Prompts.Attachment(attachment);
        _history.Add(new ChatMessage(ChatRole.User, text));
        return RunAsync(cancellationToken);
    }

    /// <summary>A colleague approves or rejects every action that is waiting.</summary>
    public Task<AgentReply> ApproveAsync(bool approved, CancellationToken cancellationToken = default)
    {
        if (_waiting.Count == 0) throw new InvalidOperationException("Nothing is waiting for approval.");
        // A call to a tool we never offered (e.g. "DeleteAccount") is always rejected, whatever the colleague clicks.
        _history.Add(new ChatMessage(ChatRole.User,
            _waiting.Select(w => (AIContent)w.CreateResponse(approved && IsKnown(w))).ToList()));
        _waiting = [];
        return RunAsync(cancellationToken);
    }

    private async Task<AgentReply> RunAsync(CancellationToken cancellationToken)
    {
        for (int round = 1; ; round++)
        {
            ChatResponse response = await _chat.GetResponseAsync(_history, _options, cancellationToken);
            _history.AddMessages(response);
            _waiting = response.Messages.SelectMany(m => m.Contents).OfType<ToolApprovalRequestContent>().ToList();

            // Only unknown tools were requested: reject them all and let the model try again, within the budget.
            if (_waiting.Count > 0 && !_waiting.Any(IsKnown) && round < MaxSteps)
            {
                _history.Add(new ChatMessage(ChatRole.User, _waiting.Select(w => (AIContent)w.CreateResponse(false)).ToList()));
                _waiting = [];
                continue;
            }

            var pending = _waiting
                .Select(w => w.ToolCall as FunctionCallContent)
                .OfType<FunctionCallContent>()
                .Where(c => _toolNames.Contains(c.Name))           // a person is only shown real actions
                .Select(c => new PendingAction(c.Name, new Dictionary<string, object?>(c.Arguments ?? new Dictionary<string, object?>())))
                .ToList();

            string text = OutputGuard.Clean(response.Text);
            if (text.Length == 0)
                text = pending.Count > 0 ? Prompts.WaitingForApproval : Prompts.DontKnow;
            return new AgentReply(text, pending);
        }
    }

    private bool IsKnown(ToolApprovalRequestContent request) =>
        request.ToolCall is FunctionCallContent call && _toolNames.Contains(call.Name);
}
