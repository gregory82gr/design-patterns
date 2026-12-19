(function () {
  const h = DPS.h;
  const MODE = {
    shared: { label: 'One shared pool (10)' },
    split: { label: 'Bulkheads: reports 3, payments 7' }
  };
  const BURST = 20;
  const fresh = mode => ({ mode, rs: [], ps: [], rq: 0, rej: 0, pay: '' });
  // slot geometry
  const SX = 215, SW = 32, GAP = 4;

  DPS.registerPattern({
    id: 'bulkhead',
    name: 'Bulkhead',
    section: 'microservices',
    category: 'Resilience',
    tagline: 'Partition resources per dependency so one slow part can\u2019t sink the whole service.',
    learn: {
      intro: {
        text: `<p>A ship\u2019s hull is divided into watertight compartments called <strong>bulkheads</strong>. If one compartment floods, the others stay dry and the ship floats. Michael Nygard applied the idea to software in <em>Release It!</em>: divide a service\u2019s limited resources into isolated pools, so a problem in one part can only exhaust its own pool.</p><p>Every service has finite resources for outgoing work: threads, connections, sockets, memory. If all calls share them, the <em>slowest</em> dependency decides how many are free. A slow reporting database can hold every connection for seconds at a time, and then calls to a perfectly healthy payment service have nothing left to run on. The failure spreads not through errors but through <strong>resource starvation</strong>.</p><p>A bulkhead gives each dependency (or each class of work) its own <strong>concurrency limit</strong>, and optionally a small queue. When a pool is full, new work for <em>that</em> dependency is rejected immediately, while other pools keep serving. Bulkheads come at many levels: per-dependency concurrency limiters in code, separate connection pools, separate thread pools, separate instances or even separate clusters for critical and non-critical traffic.</p><p>Bulkheads pair naturally with timeouts (so slots are released) and circuit breakers (so a dead dependency is not even tried). Sizing them is a capacity decision: give critical paths enough slots, and cap the rest.</p>`,
        idea: 'Isolate resources into separate, bounded pools per dependency or workload, so exhaustion in one pool cannot starve the others.',
        how: ['Identify the dependencies and workloads that share resources.', 'Give each its own concurrency limit (and small queue) sized from its latency and traffic.', 'Reject work fast when its pool is full, with a clear error or fallback.', 'Monitor pool usage and rejections; combine with timeouts so slots are freed.'],
        principles: ['Fault isolation', 'Bounded resources', 'Load shedding']
      },
      exampleTitle: 'Reports and payments in the same API',
      problem: `<p>The Orders API serves both the back-office <em>reports</em> page (which queries a slow reporting database, about 5 s per query) and the customer <em>checkout</em> (which calls the Payment API, about 100 ms). Outgoing calls share one limit of 10 concurrent requests. At month end the finance team opens ${BURST} reports at once: all 10 slots fill with 5-second queries, and customers can\u2019t pay.</p>`,
      solution: `<p>Each typed <code>HttpClient</code> gets its own concurrency limiter: reports get 3 slots and a queue of 2; payments get 7 slots. During the report burst the extra report requests are rejected fast with \u201Creports busy, try again\u201D, while checkouts continue to use their own slots and complete in 100 ms.</p>`,
      analogy: 'A supermarket with an express lane. However long the queues at the big checkouts get, someone with two items still gets through quickly, because the express lane is reserved for them.',
      participants: [
        ['Workloads (Reports, Checkout)', 'Different kinds of work with different latency and importance.'],
        ['Bulkhead / concurrency limiter', 'A bounded pool of permits (slots) plus an optional queue.'],
        ['Rejection policy', 'What happens when the pool is full: fast 503, fallback or queue.'],
        ['Dependencies (Reporting DB, Payment API)', 'The resources each pool protects the rest from.']
      ],
      whenUse: [
        'One service calls several dependencies with very different latency or criticality.',
        'A slow, non-critical feature shares resources with a critical one.',
        'Multi-tenant systems where one noisy tenant must not starve the others.'
      ],
      whenNot: [
        'A service with a single dependency: one limit is enough.',
        'Pools so small that normal traffic is rejected; size from real data.',
        'Instead of fixing a dependency that is always slow.'
      ],
      dotnet: [
        'Polly v8: <code>AddConcurrencyLimiter(permitLimit, queueLimit)</code> per pipeline; rejections throw <code>RateLimiterRejectedException</code>.',
        '<code>System.Threading.RateLimiting.ConcurrencyLimiter</code> for any async work; share or partition instances deliberately.',
        'ASP.NET Core rate limiting middleware (<code>AddRateLimiter</code>, <code>PartitionedRateLimiter</code>) for inbound partitions per endpoint or tenant.',
        'Separate <code>HttpClient</code> handlers/connection pools per dependency via <code>IHttpClientFactory</code>.'
      ],
      pros: ['Contains failures to one area.', 'Protects critical paths from non-critical load.', 'Makes capacity explicit and observable.'],
      cons: ['Unused slots in one pool can\u2019t help another (less efficient).', 'Pool sizes need tuning and revisiting.', 'More configuration to manage.'],
      related: ['timeout', 'circuit-breaker', 'retry', 'api-gateway']
    },
    principle: {
      uml: {
        width: 760, height: 320,
        nodes: [
          { id: 'caller', x: 20, y: 110, w: 150, title: 'Service' },
          { id: 'b1', x: 250, y: 30, w: 240, title: 'Bulkhead A', fields: ['- permits: 3', '- queue: 2'], methods: ['+ Execute(op)'] },
          { id: 'b2', x: 250, y: 170, w: 240, title: 'Bulkhead B', fields: ['- permits: 7', '- queue: 0'], methods: ['+ Execute(op)'] },
          { id: 'd1', x: 570, y: 50, w: 170, title: 'Dependency A' },
          { id: 'd2', x: 570, y: 190, w: 170, title: 'Dependency B' }
        ],
        edges: [
          { id: 'c1', from: 'caller', to: 'b1', type: 'dep' },
          { id: 'c2', from: 'caller', to: 'b2', type: 'dep' },
          { id: 'e1', from: 'b1', to: 'd1', type: 'dep' },
          { id: 'e2', from: 'b2', to: 'd2', type: 'dep' }
        ],
        notes: [{ x: 20, y: 280, w: 520, text: 'full pool \u2192 reject fast; other pools are unaffected' }]
      },
      map: [['caller', 'Service', 'Orders API'], ['b1', 'Bulkhead for A', 'reports limiter: 3 + queue 2'], ['b2', 'Bulkhead for B', 'payments limiter: 7'], ['d1', 'Dependency A', 'Reporting DB (slow)'], ['d2', 'Dependency B', 'Payment API (fast, critical)']]
    },
    labIntro: 'Choose how the Orders API limits its outgoing calls. Then let the finance team open <b>' + BURST + ' reports</b> at once, and try to pay while they run. Each square is a slot: <b>R</b> is a slow report query, <b>P</b> a payment.',
    uml: {
      width: 900, height: 300,
      nodes: [
        { id: 'reports', x: 20, y: 30, w: 200, title: 'ReportsEndpoint' },
        { id: 'checkout', x: 20, y: 180, w: 200, title: 'CheckoutEndpoint' },
        { id: 'rc', x: 290, y: 20, w: 260, title: 'ReportingClient', fields: ['- limiter (pool + queue)'] },
        { id: 'pc', x: 290, y: 170, w: 260, title: 'PaymentClient', fields: ['- limiter (pool)'] },
        { id: 'db', x: 630, y: 30, w: 250, title: 'Reporting DB', fields: ['~5 s per query'] },
        { id: 'pay', x: 630, y: 180, w: 250, title: 'Payment API', fields: ['~100 ms'] }
      ],
      edges: [
        { id: 'e-r', from: 'reports', to: 'rc', type: 'dep' },
        { id: 'e-c', from: 'checkout', to: 'pc', type: 'dep' },
        { id: 'e-db', from: 'rc', to: 'db', type: 'dep' },
        { id: 'e-pay', from: 'pc', to: 'pay', type: 'dep' }
      ]
    },
    umlHighlight: st => ({ dim: [] }),
    initState: () => fresh('shared'),
    layoutStates: [
      Object.assign(fresh('shared'), { rs: Array(10).fill('R'), rej: 10, pay: 'fail' }),
      Object.assign(fresh('split'), { rs: Array(3).fill('R'), ps: ['P'], rq: 2, rej: 15, pay: 'ok' })
    ],
    code: st => st.mode === 'shared' ? `
// Program.cs: ONE limiter shared by every outgoing call // @shared
var outbound = new ConcurrencyLimiter(new() { PermitLimit = 10, QueueLimit = 0 }); // @shared

builder.Services.AddHttpClient<ReportingClient>(c => c.BaseAddress = new("https://reporting.internal")) // @rc
    .AddResilienceHandler("reports", p => p.AddRateLimiter(outbound)); // same pool // @rlim
builder.Services.AddHttpClient<PaymentClient>(c => c.BaseAddress = new("https://payments.internal")) // @pc
    .AddResilienceHandler("payments", p => p.AddRateLimiter(outbound)); // same pool // @plim

// Endpoints
app.MapGet("/reports/{id}", (int id, ReportingClient r, CancellationToken ct) => r.Run(id, ct)); // @rep
app.MapPost("/checkout", async (Order o, PaymentClient p, CancellationToken ct) => // @chk
{
    try { await p.Charge(o, ct); return Results.Ok(); } // @charge
    catch (RateLimiterRejectedException) { return Results.StatusCode(503); } // no free slot // @reject
});` : `
// Program.cs: one bulkhead per dependency // @split
builder.Services.AddHttpClient<ReportingClient>(c => c.BaseAddress = new("https://reporting.internal")) // @rc
    .AddResilienceHandler("reports", p => p // @rc
        .AddConcurrencyLimiter(permitLimit: 3, queueLimit: 2) // slow, non-critical // @rlim
        .AddTimeout(TimeSpan.FromSeconds(10))); // @rlim
builder.Services.AddHttpClient<PaymentClient>(c => c.BaseAddress = new("https://payments.internal")) // @pc
    .AddResilienceHandler("payments", p => p // @pc
        .AddConcurrencyLimiter(permitLimit: 7, queueLimit: 0) // fast, critical // @plim
        .AddTimeout(TimeSpan.FromSeconds(2))); // @plim

// Endpoints
app.MapGet("/reports/{id}", async (int id, ReportingClient r, CancellationToken ct) => // @rep
{
    try { return Results.Ok(await r.Run(id, ct)); } // @rep
    catch (RateLimiterRejectedException) { return Results.Problem("Reports are busy, try again shortly", statusCode: 503); } // @reject
});
app.MapPost("/checkout", async (Order o, PaymentClient p, CancellationToken ct) => // @chk
{
    await p.Charge(o, ct); return Results.Ok(); // own slots, unaffected by reports // @charge
});`,
    runtime: st => {
      const shared = st.mode === 'shared';
      const objs = [
        { id: 'repU', x: 10, y: 30, w: 170, label: ': Finance team', sub: st.rs.length ? `${BURST} reports` : 'opens reports' },
        { id: 'chkU', x: 10, y: 140, w: 170, label: ': Customer', sub: st.pay === 'ok' ? 'paid in 100 ms' : st.pay === 'fail' ? '503, can\u2019t pay' : 'checkout', cls: st.pay === 'ok' ? 'active' : st.pay === 'fail' ? 'err' : '' },
        { id: 'db', x: 610, y: 30, w: 170, label: ': Reporting DB', sub: 'slow: ~5 s' },
        { id: 'pay', x: 610, y: 140, w: 170, label: ': Payment API', sub: 'fast: ~100 ms', cls: 'active' }
      ];
      const slot = (id, x, y, v) => objs.push({ id, x, y, w: SW, label: v || '\u00B7', cls: v === 'R' ? 'err' : v === 'P' ? 'active' : 'ghost' });
      let rFirst, pSlot;
      if (shared) {
        const all = st.rs.concat(st.ps);
        for (let i = 0; i < 10; i++) slot('s' + i, SX + i * (SW + GAP), 92, all[i]);
        rFirst = 's0'; pSlot = st.ps.length ? 's' + st.rs.length : null;
      } else {
        for (let i = 0; i < 3; i++) slot('r' + i, SX + i * (SW + GAP), 40, st.rs[i]);
        for (let i = 0; i < 2; i++) slot('q' + i, SX + 130 + i * (SW + GAP), 40, i < st.rq ? 'R' : '');
        for (let i = 0; i < 7; i++) slot('p' + i, SX + i * (SW + GAP), 150, st.ps[i]);
        rFirst = 'r0'; pSlot = st.ps.length ? 'p0' : null;
      }
      objs.push({ id: 'rej', x: 110, y: 235, w: 260, label: 'Rejected fast', sub: `${st.rej} report request${st.rej === 1 ? '' : 's'} (503)`, cls: st.rej ? 'err' : 'ghost' });
      objs.push({ id: 'qd', x: 420, y: 235, w: 260, label: 'Queued', sub: `${st.rq} waiting for a slot`, cls: st.rq ? '' : 'ghost' });
      const links = [{ id: 'l-r', from: 'repU', to: rFirst, type: 'dep' }];
      if (pSlot) links.push({ id: 'l-p', from: 'chkU', to: pSlot, type: 'dep' }, { id: 'l-pay', from: pSlot, to: 'pay', type: 'dep', via: [[595, shared ? 166 : 166]] });
      if (st.rs.length) links.push({ id: 'l-db', from: shared ? 's' + (st.rs.length - 1) : 'r2', to: 'db', type: 'dep', via: shared ? [[595, 56]] : null });
      const frames = shared
        ? [{ x: SX - 10, y: 62, w: 10 * (SW + GAP) + 16, h: 78, label: 'shared limiter: 10 slots' }]
        : [{ x: SX - 10, y: 12, w: 3 * (SW + GAP) + 14, h: 76, label: 'reports: 3' }, { x: SX + 120, y: 12, w: 2 * (SW + GAP) + 16, h: 76, label: 'queue: 2' }, { x: SX - 10, y: 122, w: 7 * (SW + GAP) + 16, h: 76, label: 'payments: 7' }];
      return { width: 790, height: 300, objects: objs, links: links.filter(l => l.to && l.from), frames };
    },
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Limits' },
        ...Object.entries(MODE).map(([k, v]) => h('button', { class: 'seg-btn', 'data-k': k, role: 'radio', onclick: () => api.run(s => Object.assign(s, fresh(k))) }, v.label)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Outgoing calls'), seg),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('burst') }, `${BURST} reports at once`),
          h('button', { class: 'btn', onclick: () => api.run('pay') }, 'Customer pays'),
          h('button', { class: 'btn', onclick: () => api.run('drain') }, 'Wait 5 s')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.mode; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      burst: st => {
        const shared = st.mode === 'shared';
        const free = shared ? 10 - st.rs.length - st.ps.length : 3 - st.rs.length;
        const take = Math.max(0, Math.min(free, BURST));
        const q = shared ? 0 : Math.min(2 - st.rq, BURST - take);
        const rej = BURST - take - q;
        const steps = [{ text: `Month end: the finance team opens ${BURST} reports at once. Each one needs a slot for a ~5 s query to the reporting database.`, lines: ['rep'],
          uml: { nodes: ['reports', 'rc'], edges: ['e-r'] }, rt: { objects: ['repU'] }, msg: { from: 'repU', to: shared ? 's0' : 'r0', label: `${BURST} \u00D7 GET /reports` } }];
        steps.push({ text: shared ? `There is only one pool. ${take} report${take === 1 ? '' : 's'} take${take === 1 ? 's' : ''} ${take === 10 ? '<b>all 10 slots</b>' : `${take} slot${take === 1 ? '' : 's'}`}, each for about 5 seconds.` : `The reports bulkhead has 3 slots. ${take} report${take === 1 ? '' : 's'} start${take === 1 ? 's' : ''}, ${q} wait${q === 1 ? 's' : ''} in the small queue. The payments slots are not touched.`,
          lines: shared ? ['shared', 'rlim'] : ['rlim'], uml: { nodes: ['rc', 'db'], edges: ['e-db'] }, rt: { objects: ['db'], links: ['l-db'] },
          after: x => { for (let i = 0; i < take; i++) x.rs.push('R'); x.rq += q; } });
        steps.push({ text: `The other ${rej} report requests are <b>rejected immediately</b> (<code>RateLimiterRejectedException</code> \u2192 503). Nothing waits, nothing piles up.${shared ? ' That protects the reporting database, but look at what is left for everyone else.' : ' The UI can say \u201Creports are busy, try again in a moment\u201D.'}`, lines: ['reject'],
          uml: { nodes: ['reports'] }, rt: { objects: ['rej'] }, after: x => { x.rej += rej; }, log: { text: `${take} running, ${q} queued, ${rej} rejected`, kind: 'warn' } });
        return steps;
      },
      pay: st => {
        const shared = st.mode === 'shared';
        const free = shared ? 10 - st.rs.length - st.ps.length : 7 - st.ps.length;
        const steps = [{ text: 'A customer clicks \u201CPay\u201D. The checkout endpoint calls the Payment API through <code>PaymentClient</code>.', lines: ['chk', 'charge'],
          uml: { nodes: ['checkout', 'pc'], edges: ['e-c'] }, rt: { objects: ['chkU'] } }];
        if (free <= 0) {
          steps.push({ text: `The payment needs a slot, but ${shared ? 'all 10 shared slots are held by slow report queries' : 'all payment slots are busy'}. The limiter rejects it: the customer gets <b>503</b> and cannot pay. The Payment API is perfectly healthy; a back-office report has taken the checkout down.`,
            lines: ['reject', 'plim'], uml: { nodes: ['pc'] }, rt: { objects: ['chkU', 'rej'] }, msg: { kind: 'err', from: 'chkU', to: 'rej', label: 'no slot \u2192 503' }, after: x => { x.pay = 'fail'; },
            log: { text: 'Payment rejected: no free slot (starved by reports)', kind: 'err' } });
          return steps;
        }
        const id = shared ? 's' + (st.rs.length + st.ps.length) : 'p' + st.ps.length;
        steps.push({ text: shared ? `There ${free === 1 ? 'is' : 'are'} still ${free} free slot${free === 1 ? '' : 's'} in the shared pool, so the payment gets one.` : `The payments bulkhead has its own 7 slots; ${free} ${free === 1 ? 'is' : 'are'} free whatever the reports are doing. The payment takes one.`,
          lines: ['plim'], uml: { nodes: ['pc', 'pay'], edges: ['e-pay'] }, rt: { objects: ['chkU'] }, msg: { from: 'chkU', to: id, label: 'acquire slot' }, after: x => { x.ps.push('P'); } });
        steps.push({ text: `The Payment API answers in about 100 ms. The customer has paid${st.rs.length ? `, while ${st.rs.length} report${st.rs.length === 1 ? '' : 's'} ${st.rs.length === 1 ? 'is' : 'are'} still running` : ''}.`, lines: ['charge'],
          uml: { nodes: ['pay', 'checkout'] }, rt: { objects: ['pay', 'chkU'], links: ['l-pay', 'l-p'] }, msg: { kind: 'return', from: 'pay', to: 'chkU', label: '200 paid' }, after: x => { x.pay = 'ok'; },
          log: { text: 'Payment OK in 100 ms', kind: 'ok' } });
        return steps;
      },
      drain: st => [{ text: st.rs.length ? `Five seconds pass. The report queries finish and release their slots${st.rq ? `; the ${st.rq} queued report${st.rq === 1 ? '' : 's'} start${st.rq === 1 ? 's' : ''} next` : ''}. Payment slots were released long ago.` : 'Five seconds pass. Nothing is running.',
        lines: ['rlim'], rt: { objects: ['db'] }, after: x => { const q = x.rq; x.rs = Array(q).fill('R'); x.rq = 0; x.ps = []; x.pay = ''; }, log: { text: 'Slots released after 5 s', kind: 'info' } }]
    },
    quiz: [
      { q: 'What does a bulkhead isolate?', options: ['Code modules per feature', 'Resources (slots, connections) per dependency', 'Code modules per feature, in separate projects', 'Exceptions per call'], answer: 1, explain: 'One pool can be exhausted without starving the others.' },
      { q: 'How can a slow but healthy dependency take down unrelated features?', options: ['By throwing exceptions to all of its callers', 'By holding shared resources until none are left', 'By returning corrupted data', 'By opening the circuit breaker'], answer: 1, explain: 'Resource starvation spreads failures without any errors.' },
      { q: 'What should happen when a bulkhead\u2019s pool and queue are full?', options: ['Wait forever', 'Reject the new work fast', 'Borrow slots from another pool', 'Restart the service'], answer: 1, explain: 'Fast rejection (load shedding) keeps latency bounded.' },
      { q: 'Which Polly v8 strategy implements a bulkhead?', options: ['AddRetry', 'AddConcurrencyLimiter', 'AddHedging with a delay', 'AddRateLimiter with a window'], answer: 1, explain: 'It limits concurrent executions with an optional queue.' },
      { q: 'What is the main cost of bulkheads?', options: ['Every call becomes slower', 'Idle slots in one pool can\'t serve another', 'It needs a database for the counters', 'It disables retries'], answer: 1, explain: 'Isolation trades some efficiency for safety.' }
    ]
  });
})();
