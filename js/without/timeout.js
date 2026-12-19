DPS.patterns.timeout.without = {
  title: 'Without the pattern',
  intro: `<p>The \u201Cwithout\u201D version is the default: <code>await http.GetAsync(...)</code> with nothing around it. It works perfectly in development, where every service answers in milliseconds. In production the first slow dependency shows that the code has silently agreed to wait up to 100 seconds, and that nobody decided what the page should show if the answer never comes.</p>`,
  naive: {
    label: 'Await the dependency, however long it takes',
    code: `
public async Task OnGetAsync(int id) // @page
{
    Product = await catalog.Get(id); // @page
    try // @try
    {
        Recommendations = await http.GetFromJsonAsync<List<ProductDto>>($"/recs/{id}"); // no timeout, no token // @call
    }
    catch (Exception) // @catch
    {
        Recommendations = []; // empty box; nobody is told // @catch
    }
}`,
    uml: { width: 560, height: 170, nodes: [
      { id: 'page', x: 20, y: 30, w: 200, title: 'ProductPage', fields: ['await, no limit'] },
      { id: 'api', x: 330, y: 30, w: 210, title: 'Recommendations API' },
      { id: 'pool', x: 20, y: 110, w: 200, opt: true, title: 'Connection pool' }
    ], edges: [
      { id: 'a', from: 'page', to: 'api', type: 'dep', label: 'up to 100 s' },
      { id: 'b', from: 'page', to: 'pool', type: 'assoc', label: 'holds' }
    ] }
  },
  pattern: {
    label: 'Timeout inside, fallback outside',
    code: `
b.AddFallback(new FallbackStrategyOptions<IReadOnlyList<ProductDto>> // @fallback
{
    ShouldHandle = new PredicateBuilder<IReadOnlyList<ProductDto>>().Handle<TimeoutRejectedException>(), // @fallback
    FallbackAction = _ => Outcome.FromResultAsValueTask(bestsellers.Top(4)) // @alt
});
b.AddTimeout(TimeSpan.FromMilliseconds(500)); // @timeout`,
    uml: { width: 560, height: 180, nodes: [
      { id: 'page', x: 20, y: 20, w: 190, title: 'ProductPage' },
      { id: 'pipe', x: 20, y: 105, w: 190, title: 'Fallback(Timeout)' },
      { id: 'api', x: 320, y: 20, w: 210, title: 'Recommendations API' },
      { id: 'cache', x: 320, y: 105, w: 210, title: 'BestsellerCache' }
    ], edges: [
      { id: 'p1', from: 'page', to: 'pipe', type: 'assoc' },
      { id: 'p2', from: 'pipe', to: 'api', type: 'dep', label: '\u2264 500 ms' },
      { id: 'p3', from: 'pipe', to: 'cache', type: 'dep' }
    ] }
  },
  scenarios: [
    {
      label: 'Recommendations hangs at peak time',
      text: 'The ML model deadlocks on Black Friday at 200 page views per second.',
      naive: { lines: ['call'], nodes: ['page', 'api', 'pool'], show: ['pool'], verdict: 'err', result: 'Every page waits 100 s. 20,000 requests pile up, the connection pool is exhausted, and product pages fail even for customers who never scroll to recommendations.', metrics: { 'page time': '100 s', 'in flight': 20000 } },
      pattern: { lines: ['timeout', 'alt'], nodes: ['pipe', 'cache'], verdict: 'ok', result: 'Each call is cancelled at 500 ms and replaced by bestsellers. Pages render in ~0.55 s and servers stay healthy.', metrics: { 'page time': '0.55 s', 'in flight': 100 } }
    },
    {
      label: 'Ops asks: how often are we degraded?',
      text: 'The product owner wants to know how often customers see bestsellers instead of personal recommendations.',
      naive: { lines: ['catch'], nodes: ['page'], verdict: 'err', result: '<code>catch (Exception)</code> swallows everything into an empty list. Timeouts, bugs and deserialisation errors look the same and nothing is measured.', metrics: { 'visibility': 'none' } },
      pattern: { lines: ['fallback'], nodes: ['pipe'], verdict: 'ok', result: 'Polly emits telemetry for every timeout and fallback (OnFallback, metrics via OpenTelemetry). Degradation is visible on a dashboard.', metrics: { 'visibility': 'metrics per event' } }
    },
    {
      label: 'When simple is fine',
      text: 'An internal admin tool calls a local service on the same machine, used by three people.',
      naive: { lines: ['call'], nodes: ['page', 'api'], verdict: 'ok', result: 'A plain call with a sensible <code>HttpClient.Timeout</code> (say 10 s) is enough. Nobody needs a fallback for an admin screen.', metrics: { 'extra code': 0 } },
      pattern: { lines: ['fallback', 'timeout'], nodes: ['pipe'], verdict: 'warn', result: 'A pipeline with fallback is more machinery than this case needs. Keep the timeout, skip the fallback.', metrics: { 'extra code': '~10 lines' } }
    }
  ],
  smells: [
    ['await without a CancellationToken', 'The call can\u2019t be stopped, even when the user has gone.'],
    ['Relying on HttpClient\u2019s 100 s default', 'Nobody actually chose how long to wait.'],
    ['catch (Exception) { return empty; }', 'A hidden fallback with no telemetry and no distinction between errors.'],
    ['Page waits for optional content', 'An optional widget controls the latency of the whole page.']
  ],
  solid: [
    ['srp', 'restored', 'The page renders; the pipeline decides how long to wait and what to show instead.'],
    ['ocp', 'supports', 'Timeout values and fallbacks are changed in configuration without touching the page.']
  ],
  takeaway: '<p>Every remote call needs a deliberate time limit and a cancellation token. Then decide, per feature, what the user sees when the limit is hit: a fallback where an honest one exists, a clear error where it does not.</p>'
};
