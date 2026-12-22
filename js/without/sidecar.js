DPS.patterns.sidecar.without = {
  title: 'Without the pattern',
  intro: `<p>Without sidecars, each service carries its supporting features inside: certificates, retries, metrics, log shipping. In one language a shared package keeps this tidy. In several languages the same rules are written several times, and they slowly drift apart.</p>`,
  naive: {
    label: 'Every service brings its own',
    code: `
// Orders (.NET) // @net
builder.Services.AddHttpClient<PricingClient>() // @net
    .ConfigurePrimaryHttpMessageHandler(WithClientCertificate) // @net,cert
    .AddResilienceHandler("pricing", p => p.AddRetry(new HttpRetryStrategyOptions { MaxRetryAttempts = 3 })); // @net,retry

// Pricing (Python): the same again, with other libraries // @py
//   session.cert = ("tls.crt", "tls.key") // @py,cert
//   Retry(total=5)   <- somebody chose 5 // @py,retry

// Tax (Java): the same again // @java
//   sslContext(...) // @java,cert
//   retries: planned for next quarter // @java,retry`,
    uml: { width: 560, height: 200, nodes: [
      { id: 'o', x: 15, y: 40, w: 165, title: 'Orders (.NET)', fields: ['business code', 'certificates', 'retries: 3', 'metrics'] },
      { id: 'p', x: 197, y: 40, w: 165, title: 'Pricing (Python)', fields: ['business code', 'certificates', 'retries: 5', 'metrics'] },
      { id: 't', x: 380, y: 40, w: 165, title: 'Tax (Java)', fields: ['business code', 'certificates', 'retries: none', 'metrics: none'] }
    ], edges: [] }
  },
  pattern: {
    label: 'The same helper beside each one',
    code: `
// Orders (.NET): the call goes to its own sidecar // @app
builder.Services.AddHttpClient<PricingClient>(c => // @app
    c.BaseAddress = new("http://localhost:3500/v1.0/invoke/pricing/method/")); // @app

// One policy file for all sidecars (YAML) // @policy
//   retries:
//     onNetworkError: { policy: exponential, maxRetries: 3 } // @policy
// Certificates: issued and renewed by the control plane // @cert`,
    uml: { width: 560, height: 220, nodes: [
      { id: 'o', x: 15, y: 15, w: 165, title: 'Orders (.NET)' },
      { id: 'p', x: 197, y: 15, w: 165, title: 'Pricing (Python)' },
      { id: 't', x: 380, y: 15, w: 165, title: 'Tax (Java)' },
      { id: 's1', x: 15, y: 90, w: 165, title: 'Sidecar' },
      { id: 's2', x: 197, y: 90, w: 165, title: 'Sidecar' },
      { id: 's3', x: 380, y: 90, w: 165, title: 'Sidecar' },
      { id: 'c', x: 170, y: 160, w: 220, title: 'One policy', fields: ['retries, certificates'] }
    ], edges: [
      { id: 'p1', from: 'o', to: 's1', type: 'dep' }, { id: 'p2', from: 'p', to: 's2', type: 'dep' }, { id: 'p3', from: 't', to: 's3', type: 'dep' },
      { id: 'q1', from: 's1', to: 'c', type: 'dep' }, { id: 'q2', from: 's2', to: 'c', type: 'dep' }, { id: 'q3', from: 's3', to: 'c', type: 'dep' }
    ] }
  },
  scenarios: [
    {
      label: 'A security fix in the TLS code',
      text: 'A weakness is found in the code that encrypts calls between services.',
      naive: { lines: ['cert'], nodes: ['o', 'p', 't'], verdict: 'err', result: 'Three libraries have to be checked, updated, tested and deployed by three teams. You are safe when the slowest one is done.', metrics: { 'services rebuilt': 3, 'different fixes': 3 } },
      pattern: { lines: ['cert'], nodes: ['s1', 's2', 's3'], verdict: 'ok', result: 'The platform team rolls out a new version of the sidecar. The pods restart, but the service images stay the same.', metrics: { 'services rebuilt': 0, 'different fixes': 1 } }
    },
    {
      label: 'A new service in Go',
      text: 'A new team joins and writes its service in Go.',
      naive: { lines: ['net', 'py', 'java'], nodes: ['o', 'p', 't'], verdict: 'warn', result: 'Certificates, retries and metrics are written for the fourth time before the first business feature.', metrics: { 'versions of the same code': 4 } },
      pattern: { lines: ['app'], nodes: ['s1'], verdict: 'ok', result: 'The service calls localhost and gets the rest from its sidecar on the first day.', metrics: { 'versions of the same code': 1 } }
    },
    {
      label: 'When simple is fine',
      text: 'Three small services, all in .NET, built by one team.',
      naive: { lines: ['net'], nodes: ['o'], verdict: 'ok', result: 'A shared NuGet package does the same with no extra processes. Calls stay direct and easy to debug.', metrics: { 'processes per instance': 1 } },
      pattern: { lines: ['policy'], nodes: ['s1', 'c'], verdict: 'warn', result: 'Twice as many processes, and a control plane to learn and operate, for a problem you don\u2019t have.', metrics: { 'processes per instance': 2 } }
    }
  ],
  smells: [
    ['The same helper library in several languages', 'Each copy has its own bugs and its own settings.'],
    ['A library update means deploying everything', 'The supporting code is tied to the release of each service.'],
    ['\u201CWhich services have retries?\u201D', 'Nobody can answer without reading every repository.'],
    ['More infrastructure code than business code', 'A small service starts with a thousand lines of setup.']
  ],
  solid: [
    ['srp', 'supports', 'The service contains business code, and the sidecar contains the network features.'],
    ['ocp', 'supports', 'New supporting features are added beside the service, without editing it.'],
    ['dip', 'supports', 'The service depends on a simple local address, not on a particular TLS or retry library.']
  ],
  takeaway: '<p>If many services in several languages need the same supporting features, write them once and run them beside each service. If all your services share a language, start with a shared package.</p>'
};
