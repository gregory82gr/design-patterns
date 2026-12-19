DPS.patterns['circuit-breaker'].without = {
  title: 'Without the pattern',
  intro: `<p>Without a circuit breaker, every caller keeps trying a dependency that is down. Each call waits for its full timeout, often multiplied by retries. Threads, sockets and request time pile up in the <em>caller</em>, until the caller itself stops responding. The failure has cascaded.</p>`,
  naive: {
    label: 'Timeout and retries, but no breaker',
    code: `
public async Task<Quote> Quote(Cart cart, CancellationToken ct) // @quote
{
    ShippingRate rate; // @quote
    try { rate = await _shipping.GetRate(cart, ct); } // 2 s timeout \u00D7 (1 + 3 retries) when down // @call
    catch (HttpRequestException) { rate = ShippingRate.Flat(5m); } // fallback only AFTER ~8 s // @fallback
    return new Quote(cart.Total, rate); // @quote
}`,
    uml: { width: 560, height: 170, nodes: [
      { id: 'checkout', x: 20, y: 20, w: 200, title: 'CheckoutService', fields: ['waits ~8 s per call'] },
      { id: 'shipping', x: 330, y: 20, w: 200, title: 'ShippingRates API', fields: ['down'] },
      { id: 'threads', x: 20, y: 110, w: 200, title: 'Web server threads', fields: ['exhausted'] }
    ], edges: [
      { id: 'a', from: 'checkout', to: 'shipping', type: 'dep', label: 'every call' },
      { id: 'b', from: 'checkout', to: 'threads', type: 'dep' }
    ] }
  },
  pattern: {
    label: 'With a circuit breaker',
    code: `
.AddCircuitBreaker(new HttpCircuitBreakerStrategyOptions { FailureRatio = 0.5, MinimumThroughput = 3, BreakDuration = TimeSpan.FromSeconds(30), OnOpened = Alert }) // @breaker
catch (BrokenCircuitException) { rate = ShippingRate.Flat(5m); } // instant fallback // @fallback`,
    uml: { width: 560, height: 170, nodes: [
      { id: 'checkout', x: 20, y: 20, w: 190, title: 'CheckoutService' },
      { id: 'breaker', x: 20, y: 110, w: 190, title: 'Circuit breaker', fields: ['Open: fail fast'] },
      { id: 'shipping', x: 330, y: 20, w: 200, title: 'ShippingRates API' },
      { id: 'alert', x: 330, y: 110, w: 200, opt: true, title: 'Alert: circuit open' }
    ], edges: [
      { id: 'p1', from: 'checkout', to: 'breaker', type: 'dep' },
      { id: 'p2', from: 'breaker', to: 'shipping', type: 'dep', dashed: true, via: [[430, 136]] }
    ] }
  },
  scenarios: [
    {
      label: 'Shipping is down at peak time',
      text: '500 checkouts per minute while the shipping service is down for 10 minutes.',
      naive: { lines: ['call', 'fallback'], nodes: ['checkout', 'threads', 'shipping'], verdict: 'err', result: 'Every checkout waits about 8 s before the fallback. Requests pile up, threads run out, and checkout itself times out for everyone, even though only shipping is broken.', metrics: { 'wait per checkout': '~8 s', 'calls to the dead service': '20,000' } },
      pattern: { lines: ['breaker', 'fallback'], nodes: ['breaker', 'checkout'], verdict: 'ok', result: 'After 3 failures the breaker opens. All other checkouts get the \u20AC5 fallback in microseconds. One probe every 30 s checks the service.', metrics: { 'wait per checkout': '~0 s', 'calls to the dead service': '~23' } }
    },
    {
      label: 'Shipping starts to recover',
      text: 'The shipping team restarts their service.',
      naive: { lines: ['call'], nodes: ['shipping'], verdict: 'err', result: 'It comes up into a flood of queued calls and retries from every checkout instance and falls over again.', metrics: { 'load on restart': 'full + retries' } },
      pattern: { lines: ['breaker'], nodes: ['breaker', 'shipping'], verdict: 'ok', result: 'It comes up in silence. A single half-open probe succeeds and the breaker closes; traffic returns normally.', metrics: { 'load on restart': '1 probe' } }
    },
    {
      label: 'Who notices?',
      text: 'Operations needs to know a dependency is failing.',
      naive: { lines: ['fallback'], nodes: ['checkout'], verdict: 'warn', result: 'Thousands of timeout log lines, mixed with everything else.', metrics: { 'clear signal': 'no' } },
      pattern: { lines: ['breaker'], nodes: ['alert'], show: ['alert'], verdict: 'ok', result: '<code>OnOpened</code> fires once per trip: one clear event for alerts and dashboards.', metrics: { 'clear signal': 'yes' } }
    }
  ],
  smells: [
    ['Waiting on a known-dead dependency', 'Each request pays the full timeout and retries.'],
    ['Cascading failure', 'A failing downstream service makes the upstream one fail too.'],
    ['Retry storms during recovery', 'Recovering services are flooded by clients.']
  ],
  solid: [
    ['srp', 'restored', 'Failure detection and isolation live in the breaker, not in business code.'],
    ['ocp', 'supports', 'Breakers are configured per client in the pipeline; callers only add a fallback.']
  ],
  takeaway: '<p>A circuit breaker turns \u201Cslow and failing\u201D into \u201Cfast and degraded\u201D. Combine it with timeouts, retries and a fallback, and watch its state changes.</p>'
};
