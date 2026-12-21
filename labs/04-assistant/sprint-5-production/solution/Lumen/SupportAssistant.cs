using System.Text.RegularExpressions;
using Microsoft.Extensions.AI;

namespace Lumen;

/// <summary>
/// Answers customer questions. Knows prompts, not HTTP: any IChatClient will do.
/// With a policy index, answers come only from the shop's own policies (RAG).
/// </summary>
public sealed partial class SupportAssistant(IChatClient chat, PolicyIndex? policies = null)
{
    public async Task<string> AnswerAsync(string question, CancellationToken cancellationToken = default)
    {
        Validate(question);
        if (policies is not null) return await AnswerFromPoliciesAsync(question, policies, cancellationToken);

        List<ChatMessage> messages =
        [
            new(ChatRole.System, Prompts.System),
            new(ChatRole.User, Prompts.Question(question))
        ];
        ChatResponse response = await chat.GetResponseAsync(messages, Options(), cancellationToken);
        return OutputGuard.Clean(response.Text);
    }

    private async Task<string> AnswerFromPoliciesAsync(string question, PolicyIndex index, CancellationToken cancellationToken)
    {
        IReadOnlyList<Hit> hits = await index.SearchAsync(question, cancellationToken: cancellationToken);
        if (hits.Count == 0) return Prompts.DontKnow;          // nothing relevant: don't even ask the model

        List<ChatMessage> messages =
        [
            new(ChatRole.System, Prompts.System + "\n" + Prompts.Grounding),
            new(ChatRole.User, Prompts.Sources(hits) + "\n\n" + Prompts.Question(question))
        ];
        ChatResponse response = await chat.GetResponseAsync(messages, Options(), cancellationToken);
        string answer = response.Text.Trim();

        // A cheap groundedness check in code: every answer must cite, and only sources that exist.
        int[] cited = Citation().Matches(answer).Select(m => int.Parse(m.Groups[1].Value)).ToArray();
        return cited.Length > 0 && cited.All(n => n >= 1 && n <= hits.Count) ? OutputGuard.Clean(answer) : Prompts.DontKnow;
    }

    [GeneratedRegex(@"\[(\d+)\]")]
    private static partial Regex Citation();

    /// <summary>
    /// Structured output for the help-desk screen. Invalid output gets one retry with a correction;
    /// after that, a person takes over. Business rules are applied in code, not left to the model.
    /// </summary>
    public async Task<Triage> TriageAsync(string question, CancellationToken cancellationToken = default)
    {
        Validate(question);
        List<ChatMessage> messages =
        [
            new(ChatRole.System, Prompts.System + "\n" + Prompts.Triage),
            new(ChatRole.User, Prompts.Question(question))
        ];

        for (int attempt = 1; attempt <= 2; attempt++)
        {
            ChatResponse<Triage> response = await chat.GetResponseAsync<Triage>(messages, Options(), cancellationToken: cancellationToken);
            if (response.TryGetResult(out Triage? triage) && IsUsable(triage))
                return ApplyPolicy(triage);

            messages.AddMessages(response);
            messages.Add(new ChatMessage(ChatRole.User, Prompts.FixJson));
        }
        return Triage.Escalate();
    }

    private static bool IsUsable(Triage t) =>
        Enum.IsDefined(t.Category) && !string.IsNullOrWhiteSpace(t.Answer) && t.Answer.Length <= 600;

    /// <summary>Anything about money is answered by a person, whatever the model thinks.</summary>
    private static Triage ApplyPolicy(Triage t) => t.Category == Category.Billing ? t with { NeedsHuman = true } : t;

    private static void Validate(string question)
    {
        if (string.IsNullOrWhiteSpace(question))
            throw new ArgumentException("The question is empty.", nameof(question));
    }

    /// <summary>Support answers should be predictable and short.</summary>
    internal static ChatOptions Options() => new() { Temperature = 0, MaxOutputTokens = 300 };
}
