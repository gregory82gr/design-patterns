(function () {
  const h = DPS.h;
  const JIT = [0.83, 1.17, 0.94];
  const SC = {
    transient: { label: 'Blip: fails twice, then OK', fails: 2, code: '503' },
    down: { label: 'Down for a while', fails: 99, code: '503' },
    bad: { label: '400 Bad Request', fails: 99, code: '400' }
  };
  const ST = {
    none: { label: 'No retry', max: 0, delay: () => 0 },
    fixed: { label: 'Immediate \u00D73, retry all', max: 3, delay: () => 0 },
    backoff: { label: 'Backoff + jitter', max: 3, delay: n => Math.round(200 * 2 ** (n - 1) * JIT[n - 1]) }
  };
  const plan = st => {
    const s = SC[st.sc], p = ST[st.strat];
    const out = []; let t = 0;
    for (let n = 0; n <= p.max; n++) {
      if (n > 0) t += p.delay(n) + 30;
      const ok = n >= s.fails;
      out.push({ n, t, ok, code: ok ? '200' : s.code });
      if (ok) break;
      if (s.code === '400' && st.strat === 'backoff') break; // non-transient: not handled
    }
    return out;
  };

  DPS.registerPattern({
    id: 'retry',
    name: 'Retry with Backoff',
    section: 'microservices',
    category: 'Resilience',
    tagline: 'Retry transient failures automatically, waiting longer each time and adding jitter.',
    learn: {
      intro: {
        text: `<p>In a distributed system many failures are <strong>transient</strong>: a dropped connection, a service that is restarting, a load balancer moving traffic, a database failover, a <code>429 Too Many Requests</code>. Trying again a moment later often just works. The <strong>Retry</strong> pattern makes that automatic, so a blip of a few hundred milliseconds doesn\u2019t become an error for the user.</p><p>Retrying well is harder than it looks. Three rules matter:</p><ul><li><strong>Retry only what can succeed later.</strong> 5xx responses, timeouts and <code>429</code> are transient; a <code>400 Bad Request</code> or <code>404</code> will fail the same way forever.</li><li><strong>Back off.</strong> Wait longer after each failure, typically doubling (exponential backoff: 200 ms, 400 ms, 800 ms). Immediate retries hammer a service that is already struggling.</li><li><strong>Add jitter.</strong> If a thousand clients fail at the same moment and all wait exactly 200 ms, they all come back at the same moment: a <em>retry storm</em> (thundering herd). Randomizing each delay spreads them out. AWS\u2019s architecture team showed in 2015 that jitter dramatically reduces total work and completion time.</li></ul><p>Finally, retries repeat side effects. Retrying <code>POST /payments</code> after a timeout may charge the customer twice if the first attempt actually succeeded. Operations that are retried must be <strong>idempotent</strong>, usually by sending an <em>idempotency key</em> the server uses to detect duplicates. Retry is almost always combined with a timeout per attempt and a circuit breaker, so retries stop when a dependency is truly down.</p>`,
        idea: 'Automatically repeat an operation that failed for a transient reason, with increasing randomized delays, a limit on attempts, and only when repeating is safe.',
        how: ['Classify failures: retry transient ones (5xx, 408, 429, network errors), never permanent ones (400, 401, 404).', 'Limit the number of attempts and the total time.', 'Use exponential backoff with jitter between attempts; honor Retry-After headers.', 'Make retried operations idempotent (idempotency keys) and combine with timeouts and a circuit breaker.'],
        principles: ['Fault tolerance', 'Idempotency', 'Backpressure']
      },
      exampleTitle: 'Calling a payment API from the order service',
      problem: `<p>The order service calls the payment service over HTTP. A few times an hour the payment service is redeployed or a pod is rescheduled, and for half a second requests fail with <code>503</code>. Each of those becomes \u201CPayment failed, please try again\u201D for a customer. A developer added a <code>for</code> loop that retries three times immediately, and during the next real outage the payment service received four times its normal traffic.</p>`,
      solution: `<p>The typed <code>PaymentClient</code> uses <code>Microsoft.Extensions.Http.Resilience</code> with a retry strategy: up to 3 retries, exponential backoff from 200 ms, jitter, and only for transient outcomes. Each payment request carries an <code>Idempotency-Key</code> equal to the order id, so a retried charge is recognized and not repeated.</p>`,
      analogy: 'Calling a busy phone line. You don\u2019t hang up and redial instantly a hundred times; you wait a bit, then a bit longer. And if the operator says \u201Cthis number does not exist\u201D, redialling won\u2019t help.',
      participants: [
        ['Caller (OrderService)', 'Performs the operation through the resilience pipeline.'],
        ['Retry strategy', 'Decides whether to retry, how many times and how long to wait.'],
        ['Failure classifier (ShouldHandle)', 'Distinguishes transient from permanent failures.'],
        ['Backoff + jitter', 'Computes the delay before the next attempt.'],
        ['Idempotent operation (Payment API + Idempotency-Key)', 'Can be safely repeated.']
      ],
      whenUse: [
        'Calls over a network to services, databases, queues and cloud APIs.',
        'Failures are expected to be short (restarts, failovers, throttling).',
        'The operation is idempotent or can be made so.'
      ],
      whenNot: [
        'Permanent errors (validation, auth, not found): fail fast instead.',
        'The dependency is clearly down: use a circuit breaker to stop retrying.',
        'Non-idempotent operations without an idempotency mechanism.',
        'Nested retries at many layers (client, gateway, service): attempts multiply.'
      ],
      dotnet: [
        '<code>Microsoft.Extensions.Http.Resilience</code>: <code>AddStandardResilienceHandler()</code> adds retry, circuit breaker and timeouts with sensible defaults.',
        'Polly v8: <code>new ResiliencePipelineBuilder().AddRetry(new RetryStrategyOptions { BackoffType = DelayBackoffType.Exponential, UseJitter = true })</code>.',
        'EF Core: <code>options.EnableRetryOnFailure()</code> for transient SQL errors.',
        'Azure SDK clients have built-in retry options (<code>RetryOptions</code>).'
      ],
      pros: ['Hides short failures from users.', 'Simple to add with libraries.', 'Backoff and jitter protect the recovering service.'],
      cons: ['Adds latency to failing calls.', 'Can multiply load if misconfigured (retry storms).', 'Requires idempotent operations.'],
      related: ['circuit-breaker', 'timeout', 'inbox', 'dead-letter', 'bulkhead']
    },
    principle: {
      uml: {
        width: 760, height: 300,
        nodes: [
          { id: 'caller', x: 20, y: 40, w: 160, title: 'Caller' },
          { id: 'policy', x: 250, y: 20, w: 260, title: 'RetryPolicy', fields: ['- maxAttempts', '- baseDelay, jitter'], methods: ['+ Execute(operation)', '- ShouldRetry(outcome): bool', '- NextDelay(attempt)'] },
          { id: 'op', x: 580, y: 40, w: 160, kind: 'interface', stereo: 'idempotent', title: 'Operation' },
          { id: 'dep', x: 580, y: 160, w: 160, title: 'Remote service' }
        ],
        edges: [
          { id: 'c', from: 'caller', to: 'policy', type: 'dep', label: 'Execute' },
          { id: 'p', from: 'policy', to: 'op', type: 'dep', label: 'attempt 1..n' },
          { id: 'd', from: 'op', to: 'dep', type: 'dep' }
        ],
        notes: [{ x: 20, y: 205, w: 520, text: 'delay(n) = base \u00D7 2^(n\u22121) \u00D7 random(0.5\u20131.5)   e.g. 200, 400, 800 ms' }]
      },
      map: [['caller', 'Caller', 'OrderService \u2192 PaymentClient'], ['policy', 'Retry policy', 'HttpRetryStrategyOptions (Polly v8)'], ['op', 'Idempotent operation', 'POST /payments with Idempotency-Key'], ['dep', 'Remote service', 'Payment API']]
    },
    labIntro: 'Pick how the payment API misbehaves and which retry strategy the client uses, then call it. Watch the attempts on the timeline. Compare <b>immediate retries</b> with <b>backoff + jitter</b>, and see which strategy wastes attempts on a <code>400</code> that can never succeed.',
    uml: {
      width: 900, height: 300,
      nodes: [
        { id: 'svc', x: 20, y: 30, w: 200, title: 'OrderService', methods: ['+ Checkout(order)'] },
        { id: 'client', x: 280, y: 30, w: 240, title: 'PaymentClient', fields: ['HttpClient (typed)'], methods: ['+ Charge(orderId, amount)'] },
        { id: 'handler', x: 280, y: 180, w: 240, stereo: 'DelegatingHandler', title: 'ResilienceHandler', fields: ['retry: 3, exp, jitter', 'ShouldHandle: transient'] },
        { id: 'api', x: 600, y: 30, w: 280, title: 'Payment API', methods: ['+ POST /payments', '  Idempotency-Key: {orderId}'] }
      ],
      edges: [
        { id: 'e-svc', from: 'svc', to: 'client', type: 'dep' },
        { id: 'e-handler', from: 'client', to: 'handler', type: 'assoc', label: 'pipeline' },
        { id: 'e-api', from: 'handler', to: 'api', type: 'dep', label: 'HTTP attempts', via: [[740, 214]] }
      ]
    },
    umlHighlight: () => ({ dim: [] }),
    initState: () => ({ sc: 'transient', strat: 'backoff', attempts: [], result: '' }),
    layoutStates: [{ strat: 'fixed', sc: 'down', attempts: [{ n: 0, t: 0, code: '503' }, { n: 1, t: 30, code: '503' }, { n: 2, t: 60, code: '503' }, { n: 3, t: 90, code: '503' }], result: 'failed' }],
    code: st => `
// Program.cs: a typed HttpClient with a resilience pipeline // @di
builder.Services.AddHttpClient<PaymentClient>(c => c.BaseAddress = new("https://payments.internal")) // @di
    .AddResilienceHandler("payments", pipeline => // @handler
    {
${st.strat === 'none' ? `        // no retry: the first failure goes straight to the caller // @none` : st.strat === 'fixed' ? `        pipeline.AddRetry(new HttpRetryStrategyOptions // @retry
        {
            MaxRetryAttempts = 3, // @retry
            Delay = TimeSpan.Zero, // immediate: hammers a struggling service // @delay
            ShouldHandle = _ => ValueTask.FromResult(true) // retries EVERYTHING, even 400 // @should
        });` : `        pipeline.AddRetry(new HttpRetryStrategyOptions // @retry
        {
            MaxRetryAttempts = 3, // @retry
            BackoffType = DelayBackoffType.Exponential, // 200, 400, 800 ms ... // @delay
            Delay = TimeSpan.FromMilliseconds(200), // @delay
            UseJitter = true, // spread clients out: no retry storms // @delay
            ShouldHandle = args => ValueTask.FromResult( // @should
                HttpClientResiliencePredicates.IsTransient(args.Outcome)) // 5xx, 408, 429, network // @should
        });`}
        pipeline.AddTimeout(TimeSpan.FromSeconds(2)); // per attempt // @timeout
    });

public sealed class PaymentClient(HttpClient http) // @client
{
    public async Task Charge(Guid orderId, decimal amount, CancellationToken ct) // @client
    {
        using var req = new HttpRequestMessage(HttpMethod.Post, "/payments") { Content = JsonContent.Create(new { orderId, amount }) }; // @client
        req.Headers.Add("Idempotency-Key", orderId.ToString()); // retries can't double-charge // @idem
        (await http.SendAsync(req, ct)).EnsureSuccessStatusCode(); // @send
    }
}`,
    runtime: st => {
      const objs = [
        { id: 'svc', x: 10, y: 30, w: 170, label: ': OrderService', sub: st.result || 'checkout', cls: st.result === 'failed' ? 'err' : st.result === 'paid' ? 'active' : '' },
        { id: 'pipe', x: 230, y: 30, w: 210, label: ': Retry strategy', sub: ST[st.strat].label, cls: 'core' },
        { id: 'api', x: 500, y: 30, w: 280, label: ': Payment API', sub: SC[st.sc].label }
      ];
      st.attempts.slice(0, 4).forEach((a, i) => objs.push({ id: 'a' + i, x: 15 + i * 192, y: 150, w: 180, label: a.n ? `retry ${a.n}` : 'attempt 1', sub: `t = ${a.t} ms \u2192 ${a.code}`, cls: a.code === '200' ? 'active' : 'err' }));
      return {
        width: 790, height: 215, objects: objs,
        links: [{ id: 'l-svc', from: 'svc', to: 'pipe', type: 'dep' }, { id: 'l-api', from: 'pipe', to: 'api', type: 'dep' }],
        frames: [{ x: 5, y: 125, w: 780, h: 82, label: 'timeline' }]
      };
    },
    controls: api => {
      const seg = (g, opts, label) => h('div', { class: 'seg', role: 'radiogroup', 'aria-label': label },
        ...Object.entries(opts).map(([k, v]) => h('button', { class: 'seg-btn', 'data-g': g, 'data-k': k, role: 'radio', onclick: () => api.run(s => { s[g] = k; s.attempts = []; s.result = ''; }) }, v.label)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Payment API'), seg('sc', SC, 'Failure')),
        h('div', { class: 'ctl' }, h('span', null, 'Retry strategy'), seg('strat', ST, 'Strategy')),
        h('div', { class: 'ctl ctl-actions' }, h('button', { class: 'btn btn-primary', onclick: () => api.run('call') }, 'Charge \u20AC49.90')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st[b.dataset.g]; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      call: st => {
        const P = plan(st), s = SC[st.sc];
        const steps = [{ text: 'The order service charges the customer through <code>PaymentClient</code>. The request carries an <code>Idempotency-Key</code>, so repeating it can never charge twice.', lines: ['client', 'idem'],
          uml: { nodes: ['svc', 'client'], edges: ['e-svc'] }, rt: { objects: ['svc', 'pipe'], links: ['l-svc'] }, msg: { from: 'svc', to: 'pipe', label: 'Charge(order-17)' }, after: x => { x.attempts = []; x.result = ''; } }];
        P.forEach((a, i) => {
          const last = i === P.length - 1;
          steps.push({ text: a.n === 0 ? `Attempt 1 at t = 0 ms. The API answers <b>${a.code}</b>.` : `${st.strat === 'backoff' ? `Backoff: wait ${ST.backoff.delay(a.n)} ms (${200 * 2 ** (a.n - 1)} ms \u00D7 jitter)` : 'No delay'}, then retry ${a.n} at t = ${a.t} ms: <b>${a.code}</b>.`,
            lines: a.n === 0 ? ['send'] : ['retry', 'delay'], uml: { nodes: ['handler', 'api'], edges: ['e-handler', 'e-api'] }, rt: { objects: ['pipe', 'api', 'a' + i], links: ['l-api'] },
            msg: [{ from: 'pipe', to: 'api', label: a.n ? `retry ${a.n}` : 'POST /payments' }, { kind: a.ok ? 'return' : 'err', from: 'api', to: 'pipe', label: a.code }], after: x => { x.attempts.push(a); } });
          if (!a.ok && !last) steps[steps.length - 1].text += ` <code>ShouldHandle</code> says ${s.code === '400' ? 'retry anyway (this config retries everything)' : 'this is transient, so retry'}.`;
        });
        const fin = P[P.length - 1];
        if (fin.ok) steps.push({ text: `Success after ${P.length} attempt${P.length > 1 ? 's' : ''} and ${fin.t} ms. The customer never saw the ${s.code}s.${st.strat === 'fixed' ? ' It worked, but in a real outage these instant retries multiply the load on the failing service.' : ''}`, lines: ['send'], rt: { objects: ['pipe', 'svc'], links: ['l-svc'] },
          msg: { kind: 'return', from: 'pipe', to: 'svc', label: '200 OK' }, after: x => { x.result = 'paid'; }, log: { text: `Paid after ${P.length} attempt(s), ${fin.t} ms`, kind: 'ok' } });
        else {
          let why;
          if (st.strat === 'none') why = s.code === '400' ? 'No retry configured, and a 400 shouldn\u2019t be retried anyway: correct, fail fast.' : 'No retry: a failure that might have been a short blip reaches the customer immediately.';
          else if (s.code === '400' && st.strat === 'backoff') why = '<code>400</code> is not transient, so <code>ShouldHandle</code> returns false and the client fails fast. Retrying would only send the same bad request again.';
          else if (s.code === '400') why = 'This configuration retried a <code>400</code> three times. The request was invalid every time: wasted calls and wasted time.';
          else why = `All ${P.length} attempts failed over ${fin.t} ms. The service is really down; retrying more would only add load. This is where a circuit breaker should take over.`;
          steps.push({ text: why, lines: s.code === '400' ? ['should'] : ['retry'], rt: { objects: ['pipe', 'svc'], links: ['l-svc'] }, msg: { kind: 'err', from: 'pipe', to: 'svc', label: `${s.code} after ${P.length}` }, after: x => { x.result = 'failed'; },
            log: { text: `Failed after ${P.length} attempt(s), ${fin.t} ms (${s.code})`, kind: s.code === '400' && P.length === 1 ? 'warn' : 'err' } });
        }
        return steps;
      }
    },
    quiz: [
      { q: 'Which response should a retry policy retry?', options: ['400 Bad Request (validation)', '401 Unauthorized', '503 Service Unavailable', '404 Not Found'], answer: 2, explain: '5xx, 408, 429 and network errors are transient; 4xx client errors are permanent.' },
      { q: 'Why add jitter to backoff delays?', options: ['To make each retry happen sooner', 'To spread out clients that failed together', 'Because HTTP requires a random delay between calls', 'To make logs easier to read'], answer: 1, explain: 'Without jitter, synchronized clients hit the recovering service together.' },
      { q: 'What makes retrying POST /payments safe?', options: ['A longer timeout on the request, so it succeeds', 'An idempotency key so the server spots duplicates', 'Retrying only once', 'Using HTTPS'], answer: 1, explain: 'If the first attempt actually succeeded, the server returns the same result instead of charging again.' },
      { q: 'With exponential backoff from 200 ms, roughly how long is the 3rd delay?', options: ['200 ms', '600 ms', '800 ms', '3 s'], answer: 2, explain: '200, 400, 800 ms (before jitter).' },
      { q: 'What should stop retries when a dependency is clearly down?', options: ['More retries', 'A circuit breaker', 'A bigger thread pool', 'Logging'], answer: 1, explain: 'The breaker fails fast while the dependency recovers.' }
    ]
  });
})();
