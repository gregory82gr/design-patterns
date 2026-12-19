using Northwind.Application;

namespace Northwind.Tests;

public sealed class FakeClock(DateTime now) : IClock
{
    public DateTime Now { get; set; } = now;
    public void Advance(TimeSpan by) => Now += by;
}

public sealed class RecordingNotifier : INotifier
{
    public List<(string To, string Message)> Sent { get; } = new();
    public void Send(string to, string message) => Sent.Add((to, message));
}
