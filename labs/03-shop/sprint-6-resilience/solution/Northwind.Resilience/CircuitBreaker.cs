namespace Northwind.Resilience;

public enum CircuitState { Closed, Open, HalfOpen }

public sealed class BrokenCircuitException(DateTime retryAt) : Exception($"Circuit open until {retryAt:HH:mm:ss}")
{
    public DateTime RetryAt { get; } = retryAt;
}

// Stops calling a dependency that keeps failing, so that we fail fast instead of piling up
// slow, doomed calls. After a pause it lets one trial call through (half-open):
// success closes the circuit, failure opens it again.
public sealed class CircuitBreaker(Func<DateTime> now, int failureThreshold = 3, TimeSpan? openFor = null)
{
    private readonly object _gate = new();
    private readonly TimeSpan _openFor = openFor ?? TimeSpan.FromSeconds(30);
    private int _failures;
    private DateTime? _openedAt;
    private bool _trialRunning;

    public CircuitState State
    {
        get
        {
            lock (_gate)
            {
                if (_openedAt is null) return CircuitState.Closed;
                return now() >= _openedAt + _openFor ? CircuitState.HalfOpen : CircuitState.Open;
            }
        }
    }

    public T Execute<T>(Func<T> action)
    {
        bool trial;
        lock (_gate)
        {
            var state = State;
            if (state == CircuitState.Open || (state == CircuitState.HalfOpen && _trialRunning))
                throw new BrokenCircuitException((_openedAt ?? now()) + _openFor);
            trial = state == CircuitState.HalfOpen;
            if (trial) _trialRunning = true;
        }

        try
        {
            var result = action();
            lock (_gate) { _failures = 0; _openedAt = null; _trialRunning = false; }
            return result;
        }
        catch
        {
            lock (_gate)
            {
                _failures++;
                if (trial || _failures >= failureThreshold) { _openedAt = now(); _failures = 0; }
                _trialRunning = false;
            }
            throw;
        }
    }

    public void Execute(Action action) => Execute(() => { action(); return true; });
}
