using Cafe;

namespace Cafe.Tests;

public sealed class FakeClock(DateTime now) : IClock
{
    public DateTime Now { get; set; } = now;
    public static FakeClock At(int hour, int minute = 0) => new(new DateTime(2026, 3, 2, hour, minute, 0)); // a Monday
}

public sealed class InMemoryOrderLog : IOrderLog
{
    public List<string> Entries { get; } = new();
    public void Write(string entry) => Entries.Add(entry);
}
