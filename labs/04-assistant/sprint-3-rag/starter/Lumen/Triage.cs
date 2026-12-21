namespace Lumen;

public enum Category { Order, Returns, Warranty, Billing, Other }

/// <summary>What the help-desk screen needs: a category, a draft answer, and whether a person must reply.</summary>
public sealed record Triage(Category Category, string Answer, bool NeedsHuman)
{
    public const string HandOver = "Thanks for your message. A colleague will reply within one working day.";

    /// <summary>The safe fallback when the model's output can't be used.</summary>
    public static Triage Escalate() => new(Category.Other, HandOver, NeedsHuman: true);
}
