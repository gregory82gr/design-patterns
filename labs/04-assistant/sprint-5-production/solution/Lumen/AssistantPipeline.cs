using Microsoft.Extensions.AI;

namespace Lumen;

/// <summary>How the real app builds its chat client: budget first, then telemetry, then the model.</summary>
public static class AssistantPipeline
{
    public const string TelemetrySource = "Lumen.Assistant";

    public static IChatClient Build(IChatClient model, ICurrentCustomer customer, TimeProvider clock, long dailyTokens = 20_000) =>
        model.AsBuilder()
            .Use(inner => new TokenBudgetChatClient(inner, customer, dailyTokens, clock))
            .UseOpenTelemetry(sourceName: TelemetrySource)   // one span per call: model, tokens, time. No prompt text by default.
            .Build();
}
