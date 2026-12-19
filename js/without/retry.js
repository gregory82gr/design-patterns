DPS.patterns.retry.without = {
  title: 'Without the pattern',
  intro: `<p>There are two common \u201Cwithout\u201D versions. Either there is <strong>no retry</strong> at all, so every blip becomes a user-facing error, or someone writes a <strong>hand-rolled loop</strong> that retries everything, immediately or with a fixed sleep. The loop looks harmless, but it retries errors that can never succeed, blocks threads while sleeping, and during an outage turns every client into part of a retry storm.</p>`,
  naive: {
    label: 'A hand-rolled retry loop',
    code: `
public async Task Charge(Guid orderId, decimal amount) // @method
{
    for (var i = 0; i < 4; i++) // @loop
    {
        try // @loop
        {
            var res = await _http.PostAsJsonAsync("/payments", new { orderId, amount }); // no idempotency key // @post
            res.EnsureSuccessStatusCode(); // @post
            return; // @loop
        }
        catch (Exception) // catches everything, incl. 400 and bugs // @catch
        {
            Thread.Sleep(1000); // fixed delay, blocks a thread, no jitter // @sleep
        }
    }
    throw new PaymentFailedException(); // @loop
}`,
    uml: { width: 560, height: 170, nodes: [
      { id: 'client', x: 20, y: 20, w: 220, title: 'PaymentClient', fields: ['for loop + catch (Exception)', 'Thread.Sleep(1000)'] },
      { id: 'api', x: 340, y: 30, w: 190, title: 'Payment API' },
      { id: 'others', x: 340, y: 110, w: 190, opt: true, title: '999 other clients' }
    ], edges: [
      { id: 'a', from: 'client', to: 'api', type: 'dep', label: '4 attempts' },
      { id: 'b', from: 'others', to: 'api', type: 'dep' }
    ] }
  },
  pattern: {
    label: 'Policy-based retry with backoff and jitter',
    code: `
.AddResilienceHandler("payments", p => p.AddRetry(new HttpRetryStrategyOptions // @policy
{
    MaxRetryAttempts = 3, BackoffType = DelayBackoffType.Exponential, UseJitter = true, // @backoff
    ShouldHandle = args => ValueTask.FromResult(HttpClientResiliencePredicates.IsTransient(args.Outcome)) // @should
}));
req.Headers.Add("Idempotency-Key", orderId.ToString()); // @idem`,
    uml: { width: 560, height: 180, nodes: [
      { id: 'client', x: 20, y: 20, w: 200, title: 'PaymentClient' },
      { id: 'policy', x: 20, y: 110, w: 200, title: 'Retry strategy', fields: ['transient only, backoff'] },
      { id: 'api', x: 330, y: 20, w: 200, title: 'Payment API', fields: ['dedupes by key'] }
    ], edges: [
      { id: 'p1', from: 'client', to: 'policy', type: 'assoc' },
      { id: 'p2', from: 'policy', to: 'api', type: 'dep', via: [[430, 136]] }
    ] }
  },
  scenarios: [
    {
      label: 'The payment service restarts',
      text: 'The payment service is down for 2 seconds while 1,000 checkouts are in flight.',
      naive: { lines: ['loop', 'sleep'], nodes: ['client', 'api', 'others'], show: ['others'], verdict: 'err', result: 'All 1,000 clients sleep exactly 1 s and come back together, again and again: 4,000 requests in four synchronised waves, plus 1,000 blocked threads.', metrics: { 'requests in the outage': 4000, 'threads blocked': 1000 } },
      pattern: { lines: ['backoff'], nodes: ['policy', 'api'], verdict: 'ok', result: 'Delays grow (200, 400, 800 ms) and are randomised, so retries arrive spread out. Waiting is asynchronous; no thread is blocked.', metrics: { 'requests in the outage': '~2,000, spread', 'threads blocked': 0 } }
    },
    {
      label: 'A bad request',
      text: 'A bug sends a negative amount; the API answers <code>400 Bad Request</code>.',
      naive: { lines: ['catch'], nodes: ['client'], verdict: 'err', result: '<code>catch (Exception)</code> retries it 3 more times and waits 3 seconds before failing. The answer was never going to change.', metrics: { 'wasted attempts': 3 } },
      pattern: { lines: ['should'], nodes: ['policy'], verdict: 'ok', result: '<code>IsTransient</code> is false for 400, so the call fails immediately with a clear error.', metrics: { 'wasted attempts': 0 } }
    },
    {
      label: 'The first attempt timed out but succeeded',
      text: 'The API charged the card, but the response was lost in a network timeout.',
      naive: { lines: ['post'], nodes: ['client', 'api'], verdict: 'err', result: 'The loop posts again with no idempotency key: the customer is charged twice.', metrics: { 'charges': 2 } },
      pattern: { lines: ['idem'], nodes: ['api'], verdict: 'ok', result: 'The retry carries the same <code>Idempotency-Key</code>; the API returns the first result instead of charging again.', metrics: { 'charges': 1 } }
    }
  ],
  smells: [
    ['catch (Exception) around remote calls', 'Retries permanent errors and hides bugs.'],
    ['Thread.Sleep in request code', 'Blocks threads while waiting; scales badly.'],
    ['Fixed delays without jitter', 'Synchronises clients into retry storms.'],
    ['Retrying non-idempotent operations', 'Duplicates side effects.']
  ],
  solid: [
    ['srp', 'restored', 'Retry policy lives in the HTTP pipeline, not mixed into business methods.'],
    ['ocp', 'supports', 'Resilience strategies are added or tuned in configuration, without editing callers.']
  ],
  takeaway: '<p>Retry only transient failures, back off with jitter, cap the attempts, and make the operation idempotent. Then pair it with a circuit breaker so retries stop when the dependency is really down.</p>'
};
