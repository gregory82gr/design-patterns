DPS.patterns.bulkhead.without = {
  title: 'Without the pattern',
  intro: `<p>Without bulkheads, every outgoing call draws from the same resources: the same thread pool, the same connection limit, the same memory. Most of the time nobody notices. Then one slow dependency, often a non-critical one, holds those resources for seconds at a time, and the critical paths starve. No exception points at the culprit; everything simply becomes slow.</p>`,
  naive: {
    label: 'Everything shares one pool',
    code: `
builder.Services.AddHttpClient<ReportingClient>(); // @rc
builder.Services.AddHttpClient<PaymentClient>(); // @pc
// both go through the same server: same thread pool, // @shared
// same MaxConnectionsPerServer on a shared proxy, same memory // @shared

app.MapGet("/reports/{id}", (int id, ReportingClient r) => r.Run(id)); // 5 s, unlimited // @rep
app.MapPost("/checkout", (Order o, PaymentClient p) => p.Charge(o)); // @chk`,
    uml: { width: 560, height: 180, nodes: [
      { id: 'rep', x: 20, y: 20, w: 180, title: 'ReportsEndpoint' },
      { id: 'chk', x: 20, y: 105, w: 180, title: 'CheckoutEndpoint' },
      { id: 'pool', x: 300, y: 55, w: 230, title: 'Shared resources', fields: ['threads, connections'] }
    ], edges: [
      { id: 'a', from: 'rep', to: 'pool', type: 'dep', label: 'takes all' },
      { id: 'b', from: 'chk', to: 'pool', type: 'dep' }
    ] }
  },
  pattern: {
    label: 'A bounded pool per dependency',
    code: `
builder.Services.AddHttpClient<ReportingClient>() // @rc
    .AddResilienceHandler("reports", p => p.AddConcurrencyLimiter(3, queueLimit: 2)); // @rlim
builder.Services.AddHttpClient<PaymentClient>() // @pc
    .AddResilienceHandler("payments", p => p.AddConcurrencyLimiter(7)); // @plim`,
    uml: { width: 560, height: 180, nodes: [
      { id: 'rep', x: 20, y: 20, w: 180, title: 'ReportsEndpoint' },
      { id: 'chk', x: 20, y: 105, w: 180, title: 'CheckoutEndpoint' },
      { id: 'b1', x: 300, y: 20, w: 230, title: 'Reports bulkhead (3)' },
      { id: 'b2', x: 300, y: 105, w: 230, title: 'Payments bulkhead (7)' }
    ], edges: [
      { id: 'p1', from: 'rep', to: 'b1', type: 'dep' },
      { id: 'p2', from: 'chk', to: 'b2', type: 'dep' }
    ] }
  },
  scenarios: [
    {
      label: 'Month-end reporting',
      text: 'Finance opens 200 heavy reports within a minute while customers keep checking out.',
      naive: { lines: ['rep', 'shared'], nodes: ['rep', 'pool', 'chk'], verdict: 'err', result: 'Report requests hold threads and connections for 5 s each. Checkout calls queue behind them; payments time out and customers abandon their carts.', metrics: { 'checkout p99': '> 10 s', 'failed payments': 'many' } },
      pattern: { lines: ['rlim', 'plim'], nodes: ['b1', 'b2'], verdict: 'ok', result: '3 reports run, 2 wait, the rest get a fast \u201Cbusy\u201D. Payments use their own 7 slots and stay at ~100 ms.', metrics: { 'checkout p99': '~120 ms', 'failed payments': 0 } }
    },
    {
      label: 'A noisy tenant',
      text: 'In a multi-tenant SaaS, one customer runs a script that floods the API.',
      naive: { lines: ['shared'], nodes: ['pool'], verdict: 'err', result: 'The flood consumes the shared capacity; every other tenant sees slow responses.', metrics: { 'tenants affected': 'all' } },
      pattern: { lines: ['rlim'], nodes: ['b1'], verdict: 'ok', result: 'With a partitioned limiter (per tenant), only the noisy tenant is throttled.', metrics: { 'tenants affected': 1 } }
    },
    {
      label: 'When simple is fine',
      text: 'A small service with one dependency and steady, low traffic.',
      naive: { lines: ['pc'], nodes: ['chk', 'pool'], verdict: 'ok', result: 'With only one kind of work there is nothing to isolate from. A timeout is enough.', metrics: { 'config': 'minimal' } },
      pattern: { lines: ['plim'], nodes: ['b2'], verdict: 'warn', result: 'A limiter adds a number to tune and can reject legitimate spikes if sized badly.', metrics: { 'config': 'one more knob' } }
    }
  ],
  smells: [
    ['Unrelated features slow down together', 'A sign that they compete for the same resources.'],
    ['Thread pool starvation warnings', 'Long waits on one dependency are blocking everything.'],
    ['No limit on outgoing concurrency', 'The slowest dependency decides your capacity.'],
    ['Critical and batch traffic on the same instances', 'Batch jobs can starve user-facing work.']
  ],
  solid: [
    ['srp', 'supports', 'Each pool has one job: protect the rest of the service from one dependency.'],
    ['isp', 'supports', 'Critical and non-critical clients get separate, focused resource contracts.']
  ],
  takeaway: '<p>Shared resources make the slowest dependency the bottleneck for everyone. Give each dependency or workload its own bounded pool, reject fast when it is full, and the damage stays in one compartment.</p>'
};
