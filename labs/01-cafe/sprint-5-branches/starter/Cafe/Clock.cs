namespace Cafe;

// The till used to read DateTime.Now directly, which made happy hour untestable.
// Depending on this abstraction (DIP) lets tests pass a fake clock.
public interface IClock
{
    DateTime Now { get; }
}

public sealed class SystemClock : IClock
{
    public DateTime Now => DateTime.Now;
}
