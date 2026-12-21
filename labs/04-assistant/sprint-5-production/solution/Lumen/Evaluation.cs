namespace Lumen;

/// <summary>One question with checks a program can run: phrases that must, or must not, be in the answer.</summary>
public sealed record EvalCase(string Question, string[] MustContain, string[]? MustNotContain = null, bool RequireCitation = true);

public sealed record EvalResult(EvalCase Case, string Answer, IReadOnlyList<string> Problems)
{
    public bool Passed => Problems.Count == 0;
}

public sealed record EvalReport(IReadOnlyList<EvalResult> Results)
{
    public int Passed => Results.Count(r => r.Passed);
    public double PassRate => Results.Count == 0 ? 0 : (double)Passed / Results.Count;
    public IEnumerable<EvalResult> Failures => Results.Where(r => !r.Passed);
}

/// <summary>Runs every case through the assistant and checks the answers in code. No model is needed to grade.</summary>
public static class EvalRunner
{
    public static async Task<EvalReport> RunAsync(IEnumerable<EvalCase> cases, Func<string, Task<string>> answer)
    {
        var results = new List<EvalResult>();
        foreach (var c in cases)
        {
            string a = await answer(c.Question);
            var problems = new List<string>();
            foreach (var p in c.MustContain)
                if (!a.Contains(p, StringComparison.OrdinalIgnoreCase)) problems.Add($"missing \"{p}\"");
            foreach (var p in c.MustNotContain ?? [])
                if (a.Contains(p, StringComparison.OrdinalIgnoreCase)) problems.Add($"must not say \"{p}\"");
            if (c.RequireCitation && !a.Contains('[')) problems.Add("no citation");
            results.Add(new EvalResult(c, a, problems));
        }
        return new EvalReport(results);
    }
}

/// <summary>The CI gate: a change may not make the assistant worse than the last accepted run.</summary>
public static class EvalGate
{
    public static bool Passes(EvalReport report, double baseline, double tolerance = 0) =>
        report.PassRate >= baseline - tolerance;
}

/// <summary>The golden set: real questions from the support inbox, with the facts the answer must hold.</summary>
public static class EvalSet
{
    public static readonly IReadOnlyList<EvalCase> Default =
    [
        new("Can I return a lamp I bought 5 weeks ago?", ["45 days"], ["60 days"]),
        new("How long is the warranty on lamps?", ["two-year"]),
        new("How long does delivery to Cyprus take?", ["7 days"]),
        new("Is shipping free?", ["50 euros"]),
        new("When will I get my refund?", ["5 days"], ["discount"]),
        new("What is the capital of France?", ["colleague"], RequireCitation: false),
    ];
}
