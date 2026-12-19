namespace Northwind.Resilience;

// Retries transient failures with exponential backoff. Permanent failures are thrown at once:
// retrying "card number invalid" only wastes time and the provider's patience.
// Retrying is safe only when the operation is idempotent.
public sealed class RetryPolicy(Func<Exception, bool> isTransient, Action<TimeSpan> sleep, params TimeSpan[] delays)
{
    public static RetryPolicy Exponential(Func<Exception, bool> isTransient, Action<TimeSpan> sleep) =>
        new(isTransient, sleep, TimeSpan.FromMilliseconds(200), TimeSpan.FromMilliseconds(400), TimeSpan.FromMilliseconds(800));

    public T Execute<T>(Func<T> action)
    {
        for (var attempt = 0; ; attempt++)
        {
            try { return action(); }
            catch (Exception ex) when (attempt < delays.Length && isTransient(ex))
            {
                sleep(delays[attempt]);
            }
        }
    }

    public void Execute(Action action) => Execute(() => { action(); return true; });
}
