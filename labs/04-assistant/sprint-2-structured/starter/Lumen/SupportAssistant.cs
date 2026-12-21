using Microsoft.Extensions.AI;

namespace Lumen;

/// <summary>Answers customer questions. Knows prompts, not HTTP: any IChatClient will do.</summary>
public sealed class SupportAssistant(IChatClient chat)
{
    public async Task<string> AnswerAsync(string question, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(question))
            throw new ArgumentException("The question is empty.", nameof(question));

        List<ChatMessage> messages =
        [
            new(ChatRole.System, Prompts.System),
            new(ChatRole.User, Prompts.Question(question))
        ];
        ChatResponse response = await chat.GetResponseAsync(messages, Options(), cancellationToken);
        return response.Text.Trim();
    }

    /// <summary>Support answers should be predictable and short.</summary>
    internal static ChatOptions Options() => new() { Temperature = 0, MaxOutputTokens = 300 };
}
