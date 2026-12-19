(function () {
  const h = DPS.h;
  const RATE = 200; // page requests per second
  const LAT = {
    fast: { label: 'Fast (100 ms)', ms: 100 },
    slow: { label: 'Slow (3 s)', ms: 3000 },
    hang: { label: 'Hangs', ms: Infinity }
  };
  const STRAT = {
    none: { label: 'No timeout' },
    timeout: { label: 'Timeout 500 ms' },
    fallback: { label: 'Timeout + fallback' }
  };
  const fmt = ms => ms >= 1000 ? `${(ms / 1000).toFixed(ms % 1000 ? 1 : 0)} s` : `${ms} ms`;
  // outcome of one page view
  const outcome = st => {
    const l = LAT[st.lat].ms;
    if (l <= 500 || st.strat === 'none') {
      const wait = Math.min(l, 100000);
      return { wait, page: wait + 50, recs: l === Infinity ? 'error' : 'live', timedOut: false, inflight: Math.round(RATE * wait / 1000) };
    }
    return { wait: 500, page: 550, recs: st.strat === 'fallback' ? 'fallback' : 'error', timedOut: true, inflight: RATE * 500 / 1000 };
  };

  DPS.registerPattern({
    id: 'timeout',
    name: 'Timeout & Fallback',
    section: 'microservices',
    category: 'Resilience',
    tagline: 'Never wait forever: bound every remote call in time and have a plan B when the time runs out.',
    learn: {
      intro: {
        text: `<p>A failing dependency is bad, but a <strong>slow</strong> dependency is often worse. A service that answers <code>503</code> instantly costs you nothing; a service that hangs for 30 seconds holds a request, a connection, memory and often a thread for 30 seconds. Under load those waiting requests pile up (Little\u2019s law: <em>in-flight = arrival rate \u00D7 latency</em>), and soon the caller itself runs out of resources and becomes slow for everyone. That is how one sluggish service drags down a whole system.</p><p>The <strong>Timeout</strong> pattern puts an upper bound on how long a caller will wait. When the time is up, the call is <em>cancelled</em> (the <code>CancellationToken</code> fires, so the HTTP request and the downstream work are abandoned) and the caller gets a fast, well-defined failure instead of an indefinite wait.</p><p>A timeout alone converts \u201Cslow\u201D into \u201Cerror\u201D. The <strong>Fallback</strong> pattern decides what to do with that error: return cached data, a default value, a reduced feature, or a friendly message. Good fallbacks come from the business: a product page without personalized recommendations can show bestsellers; a checkout without a live shipping quote can use a flat rate; a payment, however, has no honest fallback and must fail clearly.</p><p>Timeouts must be chosen deliberately: shorter than the caller\u2019s own deadline, long enough for the normal p99 latency, and consistent across layers (an outer timeout of 2 s around inner retries of 5 s each makes no sense). Note that <code>HttpClient</code>\u2019s default timeout is <strong>100 seconds</strong>, far longer than any user will wait.</p>`,
        idea: 'Bound the time spent waiting on any remote call, cancel the work when the bound is reached, and replace the missing result with a planned degraded answer.',
        how: ['Measure the dependency\u2019s normal latency (p99) and the caller\u2019s own deadline.', 'Set a timeout per call (and per attempt when retrying) that fits between the two.', 'Propagate the CancellationToken so the timed-out work really stops.', 'Wrap the call in a fallback that returns a degraded but useful result, where one exists.'],
        principles: ['Fail fast', 'Graceful degradation', 'Bounded resources']
      },
      exampleTitle: 'Recommendations on a product page',
      problem: `<p>The product page calls the Recommendations service to show \u201CCustomers also bought\u201D. Recommendations runs a heavy ML model and, during peaks, sometimes takes several seconds or hangs. The page waits for it before rendering, so the whole page is slow; with ${RATE} page views per second, hundreds of requests are stuck waiting at the same time and the web servers start to struggle.</p>`,
      solution: `<p>The <code>RecsClient</code> executes its call through a resilience pipeline: an inner <strong>timeout of 500 ms</strong> that cancels the HTTP request, and an outer <strong>fallback</strong> that, on timeout or error, returns the cached list of bestsellers. The page always renders in about half a second, with live or fallback recommendations.</p>`,
      analogy: 'Waiting for a friend at a caf\u00E9. You decide in advance to wait 15 minutes; if they don\u2019t show, you order lunch alone (fallback) instead of sitting there all afternoon.',
      participants: [
        ['Caller (ProductPage)', 'Needs the result to finish its own work within a deadline.'],
        ['Timeout strategy', 'Starts a timer, cancels the call when it expires and throws TimeoutRejectedException.'],
        ['Fallback strategy', 'Catches the failure and produces an alternative result.'],
        ['Alternative source (BestsellerCache)', 'Provides the degraded result: cache, default or reduced feature.'],
        ['Dependency (Recommendations API)', 'The slow or unreliable remote service.']
      ],
      whenUse: [
        'Every network call, always: there is no case for waiting forever.',
        'The caller has a user-facing deadline (page render, API SLA).',
        'A degraded answer is better than no answer (recommendations, prices from cache, defaults).'
      ],
      whenNot: [
        'Fallback for operations with no honest alternative (payments, writes): fail clearly instead of pretending.',
        'Very short timeouts below normal latency: they turn a healthy service into constant errors.',
        'A fallback that calls another slow dependency: it needs its own timeout too.'
      ],
      dotnet: [
        'Polly v8: <code>AddTimeout(TimeSpan)</code> and <code>AddFallback(new FallbackStrategyOptions&lt;T&gt; { FallbackAction = ... })</code>; order matters (fallback outside, timeout inside).',
        '<code>AddStandardResilienceHandler()</code> adds a total request timeout and a per-attempt timeout to HttpClient.',
        '<code>HttpClient.Timeout</code> defaults to 100 s; set it or rely on the resilience handler.',
        '<code>CancellationTokenSource.CancelAfter</code> and <code>Task.WaitAsync(timeout, ct)</code> for non-HTTP work.'
      ],
      pros: ['Bounded latency for users and bounded resource use for servers.', 'Stops slowness from spreading.', 'Fallbacks keep features partly working.'],
      cons: ['Choosing timeout values needs data.', 'Cancelled work may already have had side effects downstream.', 'Fallback data can be stale; users must not be misled.'],
      related: ['retry', 'circuit-breaker', 'bulkhead', 'api-gateway']
    },
    principle: {
      uml: {
        width: 760, height: 300,
        nodes: [
          { id: 'caller', x: 20, y: 40, w: 150, title: 'Caller' },
          { id: 'fb', x: 230, y: 20, w: 250, title: 'Fallback', methods: ['+ Execute(op): T', '- OnFailure(): T'] },
          { id: 'to', x: 230, y: 150, w: 250, title: 'Timeout', fields: ['- limit: TimeSpan'], methods: ['+ Execute(op, ct)'] },
          { id: 'dep', x: 570, y: 160, w: 170, title: 'Dependency' },
          { id: 'alt', x: 570, y: 30, w: 170, title: 'Alternative', fields: ['cache / default'] }
        ],
        edges: [
          { id: 'c', from: 'caller', to: 'fb', type: 'dep' },
          { id: 'i', from: 'fb', to: 'to', type: 'dep', label: 'wraps' },
          { id: 'd', from: 'to', to: 'dep', type: 'dep', label: 'cancel after limit' },
          { id: 'a', from: 'fb', to: 'alt', type: 'dep', label: 'on failure' }
        ],
        notes: [{ x: 20, y: 250, w: 600, text: 'outer Fallback catches TimeoutRejectedException from the inner Timeout' }]
      },
      map: [['caller', 'Caller', 'ProductPage'], ['fb', 'Fallback strategy', 'FallbackStrategyOptions: bestsellers'], ['to', 'Timeout strategy', 'AddTimeout(500 ms)'], ['dep', 'Dependency', 'Recommendations API'], ['alt', 'Alternative source', 'BestsellerCache']]
    },
    labIntro: 'Choose how the Recommendations service behaves and how the client protects itself, then load the product page. Watch how long the user waits and how many requests pile up at ' + RATE + ' page views per second. Try <b>Hangs</b> with <b>No timeout</b>.',
    uml: {
      width: 900, height: 290,
      nodes: [
        { id: 'page', x: 20, y: 30, w: 200, title: 'ProductPage', methods: ['+ OnGetAsync(id, ct)'] },
        { id: 'client', x: 280, y: 30, w: 240, title: 'RecsClient', methods: ['+ For(productId, ct)'] },
        { id: 'pipe', x: 280, y: 170, w: 240, stereo: 'Polly pipeline', title: 'ResiliencePipeline<T>', fields: ['fallback \u2192 bestsellers', 'timeout 500 ms'] },
        { id: 'api', x: 610, y: 30, w: 270, title: 'Recommendations API', methods: ['+ GET /recs/{productId}'] },
        { id: 'cache', x: 610, y: 180, w: 270, title: 'BestsellerCache', methods: ['+ Top(n)'] }
      ],
      edges: [
        { id: 'e-page', from: 'page', to: 'client', type: 'dep' },
        { id: 'e-pipe', from: 'client', to: 'pipe', type: 'assoc', label: 'executes via' },
        { id: 'e-api', from: 'client', to: 'api', type: 'dep', label: 'HTTP' },
        { id: 'e-cache', from: 'pipe', to: 'cache', type: 'dep', label: 'fallback' }
      ]
    },
    umlHighlight: () => ({ dim: [] }),
    initState: () => ({ lat: 'slow', strat: 'fallback', res: null }),
    layoutStates: [{ lat: 'hang', strat: 'none', res: outcome({ lat: 'hang', strat: 'none' }) }, { lat: 'slow', strat: 'fallback', res: outcome({ lat: 'slow', strat: 'fallback' }) }],
    code: st => st.strat === 'none' ? `
// Program.cs // @di
builder.Services.AddHttpClient<RecsClient>(c => c.BaseAddress = new("https://recs.internal")); // @di
// no resilience: HttpClient.Timeout defaults to 100 seconds // @none

public sealed class RecsClient(HttpClient http) // @client
{
    public async Task<IReadOnlyList<ProductDto>> For(int productId, CancellationToken ct) => // @client
        await http.GetFromJsonAsync<IReadOnlyList<ProductDto>>($"/recs/{productId}", ct) ?? []; // waits as long as it takes // @call
}

// ProductPage.cshtml.cs
public async Task OnGetAsync(int id, CancellationToken ct) // @page
{
    Product = await catalog.Get(id, ct); // @page
    Recommendations = await recs.For(id, ct); // the whole page waits for this // @await
}` : `
// Program.cs: a typed pipeline for "recommendations" // @di
builder.Services.AddResiliencePipeline<string, IReadOnlyList<ProductDto>>("recs", (b, ctx) => // @di
{
${st.strat === 'fallback' ? `    b.AddFallback(new FallbackStrategyOptions<IReadOnlyList<ProductDto>> // outer // @fallback
    {
        ShouldHandle = new PredicateBuilder<IReadOnlyList<ProductDto>>() // @fallback
            .Handle<TimeoutRejectedException>().Handle<HttpRequestException>(), // @fallback
        FallbackAction = _ => Outcome.FromResultAsValueTask( // @alt
            ctx.ServiceProvider.GetRequiredService<BestsellerCache>().Top(4)) // @alt
    });
` : `    // no fallback: a timeout surfaces as TimeoutRejectedException // @nofb
`}    b.AddTimeout(TimeSpan.FromMilliseconds(500)); // inner: cancels the token // @timeout
});

public sealed class RecsClient(HttpClient http, ResiliencePipelineProvider<string> pipelines) // @client
{
    public ValueTask<IReadOnlyList<ProductDto>> For(int productId, CancellationToken ct) => // @client
        pipelines.GetPipeline<IReadOnlyList<ProductDto>>("recs").ExecuteAsync(async token => // @exec
            await http.GetFromJsonAsync<IReadOnlyList<ProductDto>>($"/recs/{productId}", token) ?? [], ct); // token fires at 500 ms // @call
}

// ProductPage.cshtml.cs
public async Task OnGetAsync(int id, CancellationToken ct) // @page
{
    Product = await catalog.Get(id, ct); // @page
    Recommendations = await recs.For(id, ct); // @await
}`,
    runtime: st => {
      const r = st.res;
      const recsTxt = !r ? '\u2014' : r.recs === 'live' ? 'live recommendations' : r.recs === 'fallback' ? 'bestsellers (fallback)' : 'error / section broken';
      const pageTxt = !r ? '\u2014' : r.page >= 100000 ? '100 s (HttpClient default)' : fmt(r.page);
      return {
        width: 790, height: 300,
        objects: [
          { id: 'page', x: 10, y: 30, w: 180, label: ': ProductPage', sub: r ? (r.recs === 'error' ? 'rendered with error' : 'rendered') : 'GET /products/42', cls: r ? (r.recs === 'error' || r.page > 2000 ? 'err' : 'active') : '' },
          { id: 'pipe', x: 240, y: 30, w: 220, label: ': RecsClient', sub: STRAT[st.strat].label, cls: st.strat === 'none' ? '' : 'core' },
          { id: 'api', x: 520, y: 30, w: 260, label: ': Recommendations API', sub: LAT[st.lat].label, cls: st.lat === 'fast' ? 'active' : 'err' },
          { id: 'cache', x: 520, y: 120, w: 260, label: ': BestsellerCache', sub: 'in memory, refreshed hourly', cls: st.strat === 'fallback' ? '' : 'ghost' },
          { id: 'mWait', x: 20, y: 225, w: 230, label: 'User waits', sub: pageTxt, cls: r ? (r.page > 2000 ? 'err' : 'active') : 'ghost' },
          { id: 'mFlight', x: 280, y: 225, w: 230, label: 'Requests in flight', sub: r ? `${r.inflight.toLocaleString('en')} at ${RATE}/s` : '\u2014', cls: r ? (r.inflight > 200 ? 'err' : 'active') : 'ghost' },
          { id: 'mRecs', x: 540, y: 225, w: 230, label: 'Recommendations', sub: recsTxt, cls: r ? (r.recs === 'error' ? 'err' : 'active') : 'ghost' }
        ],
        links: [
          { id: 'l-page', from: 'page', to: 'pipe', type: 'dep' },
          { id: 'l-api', from: 'pipe', to: 'api', type: 'dep', label: st.strat === 'none' ? '' : '\u2264 500 ms' },
          { id: 'l-cache', from: 'pipe', to: 'cache', type: 'dep', dashed: true, via: [[350, 146]] }
        ],
        frames: [{ x: 10, y: 195, w: 770, h: 95, label: 'impact' }]
      };
    },
    controls: api => {
      const seg = (g, opts, label) => h('div', { class: 'seg', role: 'radiogroup', 'aria-label': label },
        ...Object.entries(opts).map(([k, v]) => h('button', { class: 'seg-btn', 'data-g': g, 'data-k': k, role: 'radio', onclick: () => api.run(s => { s[g] = k; s.res = null; }) }, v.label)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Recommendations'), seg('lat', LAT, 'Latency')),
        h('div', { class: 'ctl' }, h('span', null, 'Client protection'), seg('strat', STRAT, 'Protection')),
        h('div', { class: 'ctl ctl-actions' }, h('button', { class: 'btn btn-primary', onclick: () => api.run('load') }, 'Load product page')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st[b.dataset.g]; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      load: st => {
        const r = outcome(st), l = LAT[st.lat].ms;
        const steps = [{ text: 'A customer opens a product page. After loading the product, the page asks <code>RecsClient</code> for recommendations.', lines: ['page', 'await'],
          uml: { nodes: ['page', 'client'], edges: ['e-page'] }, rt: { objects: ['page', 'pipe'], links: ['l-page'] }, msg: { from: 'page', to: 'pipe', label: 'For(42)' }, after: x => { x.res = null; } }];
        if (st.strat !== 'none') steps.push({ text: `The pipeline runs ${st.strat === 'fallback' ? 'the fallback (outer), which runs ' : ''}the timeout strategy (inner). It starts a 500 ms timer linked to the <code>CancellationToken</code> and sends the HTTP request.`, lines: st.strat === 'fallback' ? ['exec', 'fallback', 'timeout'] : ['exec', 'timeout'],
          uml: { nodes: ['client', 'pipe', 'api'], edges: ['e-pipe', 'e-api'] }, rt: { objects: ['pipe', 'api'], links: ['l-api'] }, msg: { from: 'pipe', to: 'api', label: 'GET /recs/42' } });
        else steps.push({ text: 'With no timeout configured, the request goes out with only <code>HttpClient</code>\u2019s default timeout of <b>100 seconds</b>.', lines: ['call', 'none'],
          uml: { nodes: ['client', 'api'], edges: ['e-api'] }, rt: { objects: ['pipe', 'api'], links: ['l-api'] }, msg: { from: 'pipe', to: 'api', label: 'GET /recs/42' } });
        if (!r.timedOut && l !== Infinity) {
          steps.push({ text: `The service answers after ${fmt(l)}. ${l > 500 ? `The page was blocked the whole time. At ${RATE} views/s that means about <b>${r.inflight}</b> requests waiting at once on each instance, each holding memory and a connection.` : 'Well inside the limit, so the protection is invisible.'}`, lines: ['call'],
            uml: { nodes: ['api', 'client'] }, rt: { objects: ['api', 'pipe'] }, msg: { kind: 'return', from: 'api', to: 'pipe', label: `200 (${fmt(l)})` } });
          steps.push({ text: `The page renders after <b>${fmt(r.page)}</b> with live recommendations.${l > 500 ? ' Correct, but far too slow: many users leave a page that takes 3 s.' : ''}`, lines: ['await'], uml: { nodes: ['page'] }, rt: { objects: ['pipe', 'page', 'mWait', 'mFlight', 'mRecs'], links: ['l-page'] },
            msg: { kind: 'return', from: 'pipe', to: 'page', label: '4 products' }, after: x => { x.res = r; }, log: { text: `Page in ${fmt(r.page)}, ${r.inflight} in flight, live recs`, kind: l > 500 ? 'warn' : 'ok' } });
          return steps;
        }
        if (!r.timedOut) {
          steps.push({ text: 'The service never answers. The page waits ... and waits. After <b>100 seconds</b> HttpClient finally gives up. The user left long ago, but the server kept the request alive the whole time.', lines: ['call', 'await'],
            uml: { nodes: ['api', 'client'] }, rt: { objects: ['api', 'pipe'] }, msg: { kind: 'err', from: 'api', to: 'pipe', label: 'timeout (100 s)' } });
          steps.push({ text: `Little\u2019s law: ${RATE} requests/s \u00D7 100 s = <b>${r.inflight.toLocaleString('en')}</b> requests in flight. The web server runs out of connections and memory, and pages that don\u2019t even show recommendations become slow too. A slow dependency became an outage.`, lines: ['await'], uml: { nodes: ['page'] }, rt: { objects: ['page', 'mWait', 'mFlight', 'mRecs'] },
            msg: { kind: 'err', from: 'pipe', to: 'page', label: 'TaskCanceled' }, after: x => { x.res = r; }, log: { text: `Page after 100 s, ${r.inflight.toLocaleString('en')} in flight \u2192 cascading failure`, kind: 'err' } });
          return steps;
        }
        steps.push({ text: `500 ms pass with no answer. The timeout strategy <b>cancels the token</b>: the HTTP request is aborted and the connection is released. It throws <code>TimeoutRejectedException</code>.`, lines: ['timeout', 'call'],
          uml: { nodes: ['pipe', 'api'], edges: ['e-api'] }, rt: { objects: ['pipe', 'api'], links: ['l-api'] }, msg: { kind: 'err', from: 'pipe', to: 'api', label: 'cancel @ 500 ms' } });
        if (st.strat === 'fallback') {
          steps.push({ text: 'The outer fallback strategy handles <code>TimeoutRejectedException</code> and runs its <code>FallbackAction</code>: the top 4 bestsellers from an in-memory cache, in under a millisecond.', lines: ['fallback', 'alt'],
            uml: { nodes: ['pipe', 'cache'], edges: ['e-cache'] }, rt: { objects: ['pipe', 'cache'], links: ['l-cache'] }, msg: [{ from: 'pipe', to: 'cache', label: 'Top(4)' }, { kind: 'return', from: 'cache', to: 'pipe', label: 'bestsellers' }] });
          steps.push({ text: `The page renders after <b>${fmt(r.page)}</b> with bestsellers in the \u201CCustomers also bought\u201D box. Users barely notice. Only ${r.inflight} requests are ever in flight, so the web servers stay healthy.`, lines: ['await'], uml: { nodes: ['page'] }, rt: { objects: ['pipe', 'page', 'mWait', 'mFlight', 'mRecs'], links: ['l-page'] },
            msg: { kind: 'return', from: 'pipe', to: 'page', label: 'bestsellers' }, after: x => { x.res = r; }, log: { text: `Page in ${fmt(r.page)} with fallback bestsellers`, kind: 'ok' } });
        } else {
          steps.push({ text: `With no fallback, the exception reaches the page. The server is protected (only ${r.inflight} in flight, released after 500 ms), but the page now shows an error where recommendations should be, or fails entirely if nobody catches the exception. A timeout needs a plan for what happens next.`, lines: ['nofb', 'await'],
            uml: { nodes: ['page', 'pipe'] }, rt: { objects: ['pipe', 'page', 'mWait', 'mFlight', 'mRecs'], links: ['l-page'] }, msg: { kind: 'err', from: 'pipe', to: 'page', label: 'TimeoutRejected' }, after: x => { x.res = r; },
            log: { text: `Fast failure at ${fmt(r.page)}, but no recommendations`, kind: 'warn' } });
        }
        return steps;
      }
    },
    quiz: [
      { q: 'What is HttpClient\u2019s default timeout?', options: ['5 s', '30 s', '100 s', 'Infinite'], answer: 2, explain: 'Far longer than any user will wait; always set your own.' },
      { q: 'Why is a slow dependency often worse than a failing one?', options: ['It uses more CPU on the dependency\'s side', 'Waiting requests pile up and exhaust resources', 'It returns wrong data', 'It cannot be retried'], answer: 1, explain: 'In-flight = rate \u00D7 latency (Little\u2019s law).' },
      { q: 'In a Polly pipeline with Fallback and Timeout, which goes outside?', options: ['Timeout', 'Fallback', 'Either', 'They cannot be combined'], answer: 1, explain: 'The outer fallback catches the TimeoutRejectedException thrown by the inner timeout.' },
      { q: 'Which operation should NOT get a silent fallback?', options: ['Recommendations', 'Shipping estimate', 'Charging a card', 'Weather widget'], answer: 2, explain: 'Pretending a payment succeeded is worse than failing clearly.' },
      { q: 'What must the called code do for a timeout to actually stop the work?', options: ['Nothing: the timeout aborts the thread', 'Observe the CancellationToken it was given', 'Catch TimeoutException', 'Run on a separate thread'], answer: 1, explain: 'Polly\u2019s timeout is cooperative: it cancels the token, and the HTTP call honors it.' }
    ]
  });
})();
