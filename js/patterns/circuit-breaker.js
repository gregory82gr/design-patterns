(function () {
  const h = DPS.h;
  const BREAK = 30, THRESH = 3;
  const SUB = { closed: 'Closed: calls pass', open: 'Open: fail fast', half: 'Half-open: 1 probe' };

  // Simulate one call; returns { steps, next state mutator }
  function one(x0, i) {
    const x = JSON.parse(JSON.stringify(x0));
    const steps = [];
    const id = `#${x.total + 1}`;
    if (x.cb === 'open' && x.now - x.openedAt < BREAK) {
      steps.push({ text: `Call ${id}: the breaker is <b>open</b> (opened at t=${x.openedAt}s, now t=${x.now}s). It rejects the call instantly with <code>BrokenCircuitException</code>, without touching the shipping service. Checkout uses the fallback flat rate of \u20AC5 and the customer doesn\u2019t wait.`,
        lines: ['open', 'fallback'], uml: { nodes: ['breaker', 'svc'] }, rt: { objects: ['svc', 'breaker', 'sOpen'], links: ['l-svc'] },
        msg: [{ from: 'svc', to: 'breaker', label: `GetRate ${id}` }, { kind: 'err', from: 'breaker', to: 'svc', label: 'BrokenCircuit (0 ms)' }],
        after: s => { s.total++; s.rejected++; }, log: { text: `${id} rejected fast by open breaker \u2192 fallback \u20AC5`, kind: 'warn' } });
      x.total++; x.rejected++;
      return { steps, x };
    }
    let probe = false;
    if (x.cb === 'open') {
      probe = true;
      steps.push({ text: `The break duration (${BREAK} s) has passed. The breaker moves to <b>half-open</b> and lets this one call through as a <em>probe</em>.`, lines: ['half'], uml: { nodes: ['breaker'] },
        rt: { objects: ['breaker', 'sOpen', 'sHalf'], links: ['l-oh'] }, after: s => { s.cb = 'half'; } });
      x.cb = 'half';
    }
    const ok = x.health === 'ok';
    steps.push({ text: `Call ${id} passes through the ${x.cb === 'half' ? 'half-open' : 'closed'} breaker to the shipping service, which ${ok ? 'answers quickly' : 'fails (<code>503</code> after a 2 s timeout)'}.`,
      lines: ['call'], uml: { nodes: ['breaker', 'api'], edges: ['e-api'] }, rt: { objects: ['breaker', 'api'], links: ['l-api'] },
      msg: [{ from: 'breaker', to: 'api', label: `GetRate ${id}` }, { kind: ok ? 'return' : 'err', from: 'api', to: 'breaker', label: ok ? '200 \u20AC4.20' : '503 (2 s)' }],
      after: s => { s.total++; } });
    x.total++;
    if (ok) {
      if (x.cb === 'half') {
        steps.push({ text: 'The probe succeeded: the dependency has recovered. The breaker <b>closes</b> and normal traffic resumes.', lines: ['closed'], uml: { nodes: ['breaker'] },
          rt: { objects: ['breaker', 'sHalf', 'sClosed'], links: ['l-hc'] }, after: s => { s.cb = 'closed'; s.fails = 0; }, log: { text: `${id} probe OK \u2192 breaker CLOSED`, kind: 'ok' } });
        x.cb = 'closed'; x.fails = 0;
      } else {
        steps[steps.length - 1].after = s => { s.total++; s.fails = 0; };
        steps[steps.length - 1].log = { text: `${id} OK (real rate \u20AC4.20)`, kind: 'ok' };
        x.fails = 0;
      }
      return { steps, x };
    }
    if (x.cb === 'half') {
      steps.push({ text: 'The probe failed: still broken. The breaker goes straight back to <b>open</b> for another break period.', lines: ['open'], uml: { nodes: ['breaker'] },
        rt: { objects: ['breaker', 'sHalf', 'sOpen'], links: ['l-ho'] }, after: s => { s.cb = 'open'; s.openedAt = s.now; }, log: { text: `${id} probe failed \u2192 breaker OPEN again`, kind: 'err' } });
      x.cb = 'open'; x.openedAt = x.now;
      return { steps, x };
    }
    x.fails++;
    const f = x.fails;
    if (f >= THRESH) {
      steps.push({ text: `That is failure ${f} of ${THRESH} in the sampling window. The breaker <b>opens</b>: for the next ${BREAK} s every call fails fast instead of waiting 2 s for a service that is down.`, lines: ['opts', 'opened'], uml: { nodes: ['breaker'] },
        rt: { objects: ['breaker', 'sClosed', 'sOpen'], links: ['l-co'] }, after: s => { s.fails = f; s.cb = 'open'; s.openedAt = s.now; }, log: { text: `${id} failed (${f}/${THRESH}) \u2192 breaker OPEN`, kind: 'err' } });
      x.cb = 'open'; x.openedAt = x.now;
    } else {
      steps.push({ text: `Failure ${f} of ${THRESH}. The breaker stays closed and counts. The caller waited 2 s and uses the fallback rate.`, lines: ['fallback'], uml: { nodes: ['breaker', 'svc'] },
        rt: { objects: ['breaker', 'svc'], links: ['l-svc'] }, msg: { kind: 'err', from: 'breaker', to: 'svc', label: '503' }, after: s => { s.fails = f; }, log: { text: `${id} failed after 2 s (${f}/${THRESH}) \u2192 fallback \u20AC5`, kind: 'warn' } });
    }
    return { steps, x };
  }

  DPS.registerPattern({
    id: 'circuit-breaker',
    name: 'Circuit Breaker',
    section: 'microservices',
    category: 'Resilience',
    tagline: 'Stop calling a failing dependency for a while, fail fast, and test carefully when it may have recovered.',
    learn: {
      intro: {
        text: `<p>When a dependency is really down, retrying makes things worse. Every caller waits for timeouts, holds threads and connections, and adds load to a service that is trying to recover. A slow failure in one service can spread through the whole system: a <strong>cascading failure</strong>. Michael Nygard named the cure in <em>Release It!</em> (2007), borrowing from electrical engineering: a <strong>circuit breaker</strong> that trips when something is wrong, so the rest of the house keeps working.</p><p>The breaker wraps calls to a dependency and is a small <strong>state machine</strong>:</p><ul><li><strong>Closed</strong>: calls pass through. The breaker counts failures in a sliding window.</li><li><strong>Open</strong>: once failures cross a threshold, the breaker trips. For a <em>break duration</em> every call fails immediately with an exception, without contacting the dependency. Callers use a fallback or show a degraded result.</li><li><strong>Half-open</strong>: after the break duration, the next call is let through as a <em>probe</em>. If it succeeds, the breaker closes; if it fails, it opens again.</li></ul><p>Failing fast protects both sides. The caller frees its resources at once instead of waiting on timeouts, and the dependency gets breathing room to recover. Breakers are usually combined with retries (retries inside, breaker outside, so retries stop when the circuit is open), timeouts and fallbacks, and their state changes are important signals for monitoring.</p>`,
        idea: 'Track failures of a dependency; after too many, stop calling it for a while and fail fast, then probe to see if it recovered.',
        how: ['Wrap calls to each dependency in its own breaker.', 'Configure the threshold (failure ratio or count, minimum throughput, sampling window) and the break duration.', 'Handle the \u201Ccircuit open\u201D exception with a fallback or a clear degraded response.', 'Log and monitor state transitions; tune thresholds from real data.'],
        principles: ['Fail fast', 'Isolation of failures', 'State machine']
      },
      exampleTitle: 'Checkout calling a shipping-rates service',
      problem: `<p>Checkout asks a shipping-rates service for the price of delivery. When that service went down last Black Friday, each checkout waited for a 2-second timeout (plus retries), web server threads piled up, and soon checkout itself stopped responding, although payments and orders were fine. One failing service took down the most important page.</p>`,
      solution: `<p>The shipping client has a circuit breaker. After 3 failures in 30 seconds it opens; for the next 30 seconds <code>GetRate</code> throws <code>BrokenCircuitException</code> immediately and checkout uses a flat \u20AC5 rate. Then a single probe checks whether the service is back. Checkout stays fast and available while shipping recovers.</p>`,
      analogy: 'The fuse box at home. When the kettle shorts, the fuse trips and that circuit goes dark, instead of the wiring catching fire. After fixing the fault you flip it back on, and if it trips again you know it isn\u2019t fixed.',
      participants: [
        ['Caller (CheckoutService)', 'Calls through the breaker and handles the open-circuit case with a fallback.'],
        ['Circuit breaker', 'State machine (Closed, Open, Half-open) with failure counting and a break timer.'],
        ['Dependency (ShippingRates API)', 'The protected remote service.'],
        ['Fallback', 'A degraded but useful answer (cached value, default, message).'],
        ['Monitoring', 'Receives state-change events (OnOpened, OnClosed, OnHalfOpened).']
      ],
      whenUse: [
        'Calls to remote dependencies that can be down or very slow.',
        'A failing dependency would otherwise exhaust your threads, connections or time budget.',
        'You have a sensible fallback or can show a degraded result.'
      ],
      whenNot: [
        'In-process calls or local resources (a breaker adds nothing).',
        'As a replacement for fixing a dependency that is always unreliable.',
        'With one shared breaker for unrelated endpoints: one bad endpoint would block the good ones.'
      ],
      dotnet: [
        'Polly v8: <code>AddCircuitBreaker(new CircuitBreakerStrategyOptions { FailureRatio = 0.5, MinimumThroughput = 10, BreakDuration = TimeSpan.FromSeconds(30) })</code>.',
        '<code>Microsoft.Extensions.Http.Resilience</code>: <code>AddStandardResilienceHandler()</code> includes a breaker per HttpClient.',
        'Catch <code>BrokenCircuitException</code> (and <code>IsolatedCircuitException</code>) for fallbacks, or use Polly\u2019s <code>AddFallback</code>.',
        'Expose breaker state via <code>OnOpened</code>/<code>OnClosed</code> callbacks to logs, metrics (OpenTelemetry) and health checks.'
      ],
      pros: ['Stops cascading failures.', 'Fast responses (with fallbacks) while a dependency is down.', 'Gives the dependency time to recover; clear operational signal.'],
      cons: ['Thresholds need tuning; wrong values trip too early or too late.', 'Fallbacks must be designed per use case.', 'More states to reason about and test.'],
      related: ['retry', 'timeout', 'bulkhead', 'proxy', 'state']
    },
    principle: {
      uml: {
        width: 760, height: 330,
        nodes: [
          { id: 'caller', x: 20, y: 30, w: 150, title: 'Caller' },
          { id: 'cb', x: 240, y: 20, w: 260, title: 'CircuitBreaker', fields: ['- state, failures', '- openedAt, breakDuration'], methods: ['+ Execute(call)'] },
          { id: 'dep', x: 580, y: 30, w: 160, title: 'Dependency' },
          { id: 'closed', x: 40, y: 220, w: 170, kind: 'actor', title: 'Closed' },
          { id: 'open', x: 300, y: 220, w: 170, kind: 'actor', title: 'Open' },
          { id: 'half', x: 560, y: 220, w: 170, kind: 'actor', title: 'Half-open' }
        ],
        edges: [
          { id: 'c', from: 'caller', to: 'cb', type: 'dep' },
          { id: 'd', from: 'cb', to: 'dep', type: 'dep', label: 'when allowed' },
          { id: 't1', from: 'closed', to: 'open', type: 'dep', label: 'N failures' },
          { id: 't2', from: 'open', to: 'half', type: 'dep', label: 'break elapsed' },
          { id: 't3', from: 'half', to: 'closed', type: 'dep', label: 'probe OK', via: [[645, 300], [125, 300]] },
          { id: 't4', from: 'half', to: 'open', type: 'dep', label: 'probe fails', via: [[645, 190], [385, 190]] }
        ]
      },
      map: [['cb', 'Circuit breaker', 'Polly CircuitBreakerStrategy on the shipping HttpClient'], ['caller', 'Caller', 'CheckoutService (fallback: flat \u20AC5)'], ['dep', 'Dependency', 'ShippingRates API'], ['open', 'Open state', 'BrokenCircuitException, no call made']]
    },
    labIntro: 'Make the shipping service fail, then send calls. Watch the breaker count failures, <b>open</b>, and reject calls instantly. Fix the service, let <b>30 s</b> pass, and the next call becomes a <b>half-open probe</b> that closes the circuit again.',
    uml: {
      width: 900, height: 270,
      nodes: [
        { id: 'svc', x: 20, y: 30, w: 220, title: 'CheckoutService', methods: ['+ Quote(cart)'] },
        { id: 'client', x: 300, y: 30, w: 230, title: 'ShippingClient', methods: ['+ GetRate(cart)'] },
        { id: 'breaker', x: 300, y: 160, w: 260, stereo: 'Polly', title: 'CircuitBreakerStrategy', fields: ['ratio 0.5, min 3, window 30 s', 'break 30 s'] },
        { id: 'api', x: 640, y: 30, w: 240, title: 'ShippingRates API' },
        { id: 'fallback', x: 20, y: 160, w: 220, title: 'Fallback', fields: ['flat rate \u20AC5'] }
      ],
      edges: [
        { id: 'e-svc', from: 'svc', to: 'client', type: 'dep' },
        { id: 'e-breaker', from: 'client', to: 'breaker', type: 'assoc', label: 'pipeline' },
        { id: 'e-api', from: 'breaker', to: 'api', type: 'dep', via: [[760, 190]] },
        { id: 'e-fb', from: 'svc', to: 'fallback', type: 'dep', label: 'on BrokenCircuit' }
      ]
    },
    umlHighlight: () => ({ dim: [] }),
    initState: () => ({ health: 'bad', cb: 'closed', fails: 0, total: 0, rejected: 0, now: 0, openedAt: 0 }),
    layoutStates: [{ cb: 'open', fails: 3, total: 9, rejected: 6, now: 30, openedAt: 0 }, { cb: 'half' }],
    code: st => `
builder.Services.AddHttpClient<ShippingClient>(c => c.BaseAddress = new("https://shipping.internal")) // @di
    .AddResilienceHandler("shipping", p => p // @di
        .AddCircuitBreaker(new HttpCircuitBreakerStrategyOptions // @opts
        {
            FailureRatio = 0.5, // open when \u2265 50% of calls fail ... // @opts
            MinimumThroughput = ${THRESH}, // ... and at least ${THRESH} calls were made ... // @opts
            SamplingDuration = TimeSpan.FromSeconds(30), // ... in the last 30 s // @opts
            BreakDuration = TimeSpan.FromSeconds(${BREAK}), // stay open this long, then half-open // @half
            OnOpened = a => { log.LogWarning("Shipping circuit OPEN for {D}", a.BreakDuration); return default; }, // @opened
            OnClosed = _ => { log.LogInformation("Shipping circuit closed"); return default; } // @closed
        }) // @opts
        .AddTimeout(TimeSpan.FromSeconds(2))); // each call waits at most 2 s // @call

public sealed class CheckoutService(ShippingClient shipping) // @svc
{
    public async Task<Quote> Quote(Cart cart, CancellationToken ct) // @svc
    {
        ShippingRate rate; // @svc
        try { rate = await shipping.GetRate(cart, ct); } // closed / half-open: real call // @call
        catch (BrokenCircuitException) { rate = ShippingRate.Flat(5m); } // open: no call, no wait // @open
        catch (HttpRequestException) { rate = ShippingRate.Flat(5m); } // a failure while closed // @fallback
        return new Quote(cart.Total, rate); // @svc
    }
}`,
    runtime: st => ({
      width: 790, height: 290,
      objects: [
        { id: 'svc', x: 10, y: 30, w: 170, label: ': CheckoutService', sub: `t = ${st.now} s` },
        { id: 'breaker', x: 230, y: 30, w: 230, label: ': Circuit breaker', sub: `${SUB[st.cb]} \u00B7 fails ${st.fails}/${THRESH}`, cls: st.cb === 'open' ? 'err' : st.cb === 'half' ? '' : 'core' },
        { id: 'api', x: 520, y: 30, w: 260, label: ': ShippingRates API', sub: st.health === 'ok' ? 'healthy' : 'down (503 after 2 s)', cls: st.health === 'ok' ? 'active' : 'err' },
        { id: 'sClosed', x: 40, y: 170, w: 180, label: 'Closed', sub: 'calls pass, count failures', round: true, cls: st.cb === 'closed' ? 'active' : 'ghost' },
        { id: 'sOpen', x: 305, y: 170, w: 180, label: 'Open', sub: 'fail fast for 30 s', round: true, cls: st.cb === 'open' ? 'err' : 'ghost' },
        { id: 'sHalf', x: 570, y: 170, w: 180, label: 'Half-open', sub: 'one probe call', round: true, cls: st.cb === 'half' ? 'active' : 'ghost' }
      ],
      links: [
        { id: 'l-svc', from: 'svc', to: 'breaker', type: 'dep' },
        { id: 'l-api', from: 'breaker', to: 'api', type: 'dep', dashed: st.cb === 'open' },
        { id: 'l-co', from: 'sClosed', to: 'sOpen', type: 'dep', label: `${THRESH} fails` },
        { id: 'l-oh', from: 'sOpen', to: 'sHalf', type: 'dep', label: `${BREAK} s` },
        { id: 'l-hc', from: 'sHalf', to: 'sClosed', type: 'dep', label: 'probe OK', via: [[660, 270], [130, 270]] },
        { id: 'l-ho', from: 'sHalf', to: 'sOpen', type: 'dep', label: 'probe fails', via: [[660, 140], [395, 140]] }
      ],
      frames: [{ x: 15, y: 120, w: 760, h: 165, label: 'breaker state machine' }]
    }),
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Shipping service' },
        ...[['bad', 'Down'], ['ok', 'Healthy']].map(([k, l]) => h('button', { class: 'seg-btn', 'data-k': k, role: 'radio', onclick: () => api.run(s => { s.health = k; }) }, l)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Shipping service'), seg),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('send', 1) }, 'Send 1 call'),
          h('button', { class: 'btn', onclick: () => api.run('send', 3) }, 'Send 3 calls'),
          h('button', { class: 'btn', onclick: () => api.run('wait') }, `Wait ${BREAK} s`)));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.health; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      send: (st, n) => {
        let x = st, steps = [];
        for (let i = 0; i < n; i++) { const r = one(x, i); steps = steps.concat(r.steps); x = r.x; }
        return steps;
      },
      wait: st => [{ text: st.cb === 'open' ? `${BREAK} seconds pass with the circuit open. The shipping service had time to recover without our traffic. The breaker will let the <em>next</em> call through as a probe.` : `${BREAK} seconds pass. The breaker is ${st.cb}, so nothing changes.`,
        lines: ['half'], uml: { nodes: ['breaker'] }, rt: { objects: ['breaker', 'sOpen'] }, after: x => { x.now += BREAK; }, log: { text: `t = ${st.now + BREAK} s`, kind: 'info' } }]
    },
    quiz: [
      { q: 'What happens to calls while the breaker is open?', options: ['They are queued until the breaker closes again', 'They fail at once without calling the dependency', 'They are retried three times', 'They are sent again with a longer timeout'], answer: 1, explain: 'Failing fast frees the caller and protects the dependency.' },
      { q: 'What is the half-open state for?', options: ['Sending half of the traffic to the dependency', 'Letting a trial call test whether it has recovered', 'Allowing calls with a shorter timeout', 'Recording failures without blocking'], answer: 1, explain: 'A successful probe closes the circuit; a failed one opens it again.' },
      { q: 'Which problem does a circuit breaker mainly prevent?', options: ['Duplicate messages caused by retries', 'Cascading failures from waiting on a dead service', 'Slow database queries', 'Memory leaks caused by undisposed HttpClient instances'], answer: 1, explain: 'Without it, timeouts and retries pile up across the system.' },
      { q: 'How should Retry and Circuit Breaker be combined?', options: ['Breaker inside the retry, around each attempt only', 'Retry inside the breaker, so an open one stops retries', 'Never together: they conflict', 'Two breakers, one per retry'], answer: 1, explain: 'When the circuit is open, retries end immediately.' },
      { q: 'Which GoF pattern is the breaker\u2019s internal behavior an example of?', options: ['State', 'Builder', 'Visitor', 'Flyweight'], answer: 0, explain: 'Closed, Open and Half-open change how Execute behaves.' }
    ]
  });
})();
