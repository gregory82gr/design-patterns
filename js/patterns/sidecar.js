(function () {
  const h = DPS.h;
  const MODE = { lib: { label: 'A library in each service' }, side: { label: 'A sidecar next to each service' } };
  const SVCS = [['orders', 'Orders', '.NET'], ['pricing', 'Pricing', 'Python'], ['tax', 'Tax', 'Java']];
  const fresh = mode => ({ mode, net: 'ok', policy: 3, ver: { orders: 3, pricing: 3, tax: 3 }, deploys: 0, res: '', down: false });

  DPS.registerPattern({
    id: 'sidecar',
    name: 'Sidecar',
    section: 'microservices',
    category: 'Deployment',
    tagline: 'Put supporting features in a helper process that runs right next to the service.',
    learn: {
      intro: {
        text: `<p>Every service needs more than its business code: encrypted connections, retries, metrics, log shipping, access to secrets. The usual answer is a shared library. That works well while all services use the same language and are released together. With several languages you need the same library several times, and every security fix means rebuilding and redeploying every service.</p><p>A <strong>sidecar</strong> moves this work into a <strong>separate process</strong> that is deployed together with the service, like the sidecar attached to a motorcycle. Each instance of the service gets its own sidecar. They start together, run on the same machine, scale together and stop together. The service talks to it over <code>localhost</code> or through shared files, so it does not matter which language either of them is written in.</p><p>The best-known example is the <strong>network proxy</strong>: the service makes a plain call to <code>localhost</code>, and the sidecar adds encryption, retries and metrics before the call leaves the machine. When every service has such a proxy and one control plane configures them all, the result is called a <strong>service mesh</strong> (Istio, Linkerd). Other sidecars ship logs, refresh certificates or fetch configuration.</p><p>In Kubernetes, a sidecar is a second container in the same <strong>pod</strong>: the containers share the network, and can share files. Since version 1.33 sidecar containers are a stable feature of Kubernetes: they start before the main container and stop after it.</p><p>It is not free. Every instance now runs two processes, every call takes two extra local steps, and there is one more thing that can fail. For a few services in one language, a library is often the better choice.</p>`,
        idea: 'Run supporting features in their own process beside each instance of the service, sharing its machine and its lifecycle, but not its code.',
        how: ['Find a supporting feature that many services need and that contains no business rules.', 'Put it in its own small process or container.', 'Deploy one copy next to every instance of the service (in Kubernetes: the same pod).', 'Let the service reach it over localhost or a shared folder.', 'Update and configure the sidecar separately from the service.'],
        principles: ['Separation of concerns', 'Shared lifecycle', 'Language independence']
      },
      exampleTitle: 'One network policy for three languages',
      problem: `<p>A shop has Orders in .NET, Pricing in Python and Tax in Java. The security team requires encrypted calls between services (mTLS), and operations wants the same retries and metrics everywhere. Three teams write the same features three times, slightly differently. Changing the number of retries takes three pull requests, three builds and three deployments.</p>`,
      solution: `<p>Each service gets a <strong>Dapr</strong> sidecar. Orders calls <code>http://localhost:3500/...</code> with a plain <code>HttpClient</code>. Its sidecar finds Pricing, encrypts the call, retries when the connection fails and records metrics. The retry policy is a file that belongs to the platform team, and changing it does not touch any service.</p>`,
      analogy: 'A motorcycle with a sidecar. The driver drives, and the passenger reads the map and handles the radio. The sidecar goes wherever the motorcycle goes, and you can attach the same one to a different motorcycle.',
      participants: [
        ['Service (Orders)', 'Contains the business code only. Makes plain calls to localhost.'],
        ['Sidecar (Dapr)', 'Adds the supporting features: finding services, encryption, retries, metrics.'],
        ['Pod or host', 'The shared home: same network, same start and stop, same number of copies.'],
        ['Control plane / configuration', 'Gives all sidecars their policies and certificates.']
      ],
      whenUse: [
        'Services in different languages need the same supporting features.',
        'The feature should be updated or owned separately from the service.',
        'You can\u2019t change the application, for example a purchased or legacy one.'
      ],
      whenNot: [
        'A few services in the same language: a library or a NuGet package is simpler and faster.',
        'Every millisecond counts, or the service is so small that the sidecar costs more memory than the service.',
        'The helper must scale by itself. Then it is a separate service.'
      ],
      dotnet: [
        'Dapr: the app calls its sidecar over HTTP or gRPC (HTTP port 3500 by default), or through the <code>Dapr.Client</code> package.',
        'Service meshes such as Istio and Linkerd inject a proxy sidecar, and the C# code does not change at all. Istio also has a mode without sidecars (ambient).',
        'Kubernetes: list the container under <code>initContainers</code> with <code>restartPolicy: Always</code>.',
        'The library alternative: <code>AddStandardResilienceHandler()</code> and OpenTelemetry in a shared package.'
      ],
      pros: ['One implementation for every language.', 'Updated and configured without rebuilding the services.', 'The service code stays small and focused on the business.'],
      cons: ['More memory and CPU: one extra process per instance.', 'Extra local steps on every call, and harder debugging.', 'If the sidecar is down, the service may be cut off.'],
      related: ['api-gateway', 'proxy', 'decorator', 'retry', 'strangler-fig']
    },
    principle: {
      uml: {
        width: 760, height: 290,
        nodes: [
          { id: 'svc', x: 40, y: 60, w: 200, title: 'Service', fields: ['business code only'] },
          { id: 'side', x: 40, y: 170, w: 200, title: 'Sidecar', methods: ['+ Send(request)', '+ Receive(request)'] },
          { id: 'cfg', x: 330, y: 40, w: 180, title: 'Control plane', fields: ['policies, certificates'] },
          { id: 'other', x: 560, y: 175, w: 180, title: 'Other services', fields: ['each with a sidecar'] }
        ],
        edges: [
          { id: 'a', from: 'svc', to: 'side', type: 'assoc', label: 'localhost', labelDx: 38, labelDy: 10 },
          { id: 'b', from: 'side', to: 'other', type: 'dep', label: 'network' },
          { id: 'c', from: 'side', to: 'cfg', type: 'dep' }
        ],
        frames: [{ x: 15, y: 15, w: 250, h: 260, label: 'one pod or host' }]
      },
      map: [['svc', 'Service', 'Orders (.NET)'], ['side', 'Sidecar', 'Dapr container in the same pod'], ['cfg', 'Control plane', 'Dapr control plane and the resiliency file'], ['other', 'Other services', 'Pricing (Python), Tax (Java)']]
    },
    labIntro: 'Compare a <b>library in each service</b> with a <b>sidecar</b>. Make a call on a good and on an unreliable network, then <b>change the retry policy</b> and count the deployments. In sidecar mode, also see what happens when the sidecar stops.',
    uml: {
      width: 900, height: 300,
      nodes: [
        { id: 'orders', x: 35, y: 40, w: 230, title: 'OrdersService', methods: ['+ Total(sku, quantity)'] },
        { id: 'client', x: 35, y: 185, w: 230, title: 'PricingClient', fields: ['- http: HttpClient'] },
        { id: 'side1', x: 330, y: 180, w: 190, stereo: 'Dapr', title: 'Orders sidecar', fields: ['mTLS, retries, metrics'] },
        { id: 'side2', x: 660, y: 180, w: 200, stereo: 'Dapr', title: 'Pricing sidecar', fields: ['mTLS, metrics'] },
        { id: 'pricing', x: 660, y: 50, w: 200, title: 'Pricing (Python)' },
        { id: 'policy', x: 330, y: 50, w: 190, title: 'Resiliency file', fields: ['maxRetries'] }
      ],
      edges: [
        { id: 'e-client', from: 'orders', to: 'client', type: 'assoc' },
        { id: 'e-local', from: 'client', to: 'side1', type: 'dep' },
        { id: 'e-net', from: 'side1', to: 'side2', type: 'dep', label: 'encrypted' },
        { id: 'e-in', from: 'side2', to: 'pricing', type: 'dep' },
        { id: 'e-policy', from: 'side1', to: 'policy', type: 'dep' }
      ],
      frames: [{ x: 15, y: 10, w: 525, h: 275, label: 'Orders pod' }, { x: 640, y: 10, w: 240, h: 275, label: 'Pricing pod' }]
    },
    umlHighlight: st => ({ dim: st.mode === 'lib' ? ['side1', 'side2', 'policy'] : [] }),
    initState: () => fresh('lib'),
    layoutStates: [
      Object.assign(fresh('lib'), { policy: 5, ver: { orders: 5, pricing: 5, tax: 5 }, deploys: 3, res: 'ok' }),
      Object.assign(fresh('side'), { down: true, res: 'err' })
    ],
    code: st => st.mode === 'lib' ? `
// Orders (.NET). Pricing and Tax need the same code again, in Python and Java.
builder.Services.AddHttpClient<PricingClient>(c => c.BaseAddress = new("https://pricing.internal")) // @client
    .ConfigurePrimaryHttpMessageHandler(() => new SocketsHttpHandler // @mtls
    {
        SslOptions = { ClientCertificates = [LoadServiceCertificate()] } // renew it in time! // @mtls
    }) // @mtls
    .AddResilienceHandler("pricing", p => p // @policy
        .AddRetry(new HttpRetryStrategyOptions { MaxRetryAttempts = ${st.ver.orders} }) // compiled into the service // @policy
        .AddTimeout(TimeSpan.FromSeconds(2))); // @policy
builder.Services.AddOpenTelemetry().WithMetrics(m => m.AddHttpClientInstrumentation()); // @metrics

public sealed class PricingClient(HttpClient http) // @call
{
    public Task<decimal> PriceOf(string sku, CancellationToken ct) => // @call
        http.GetFromJsonAsync<decimal>($"prices/{sku}", ct); // @call
}

public sealed class OrdersService(PricingClient pricing) // @orders
{
    public async Task<decimal> Total(string sku, int quantity, CancellationToken ct) => // @orders
        quantity * await pricing.PriceOf(sku, ct); // @orders
}` : `
// Orders (.NET). No certificates, retries or metrics here.
builder.Services.AddHttpClient<PricingClient>(c => // @client
    c.BaseAddress = new("http://localhost:3500/v1.0/invoke/pricing/method/")); // my own sidecar // @client

public sealed class PricingClient(HttpClient http) // @call
{
    public Task<decimal> PriceOf(string sku, CancellationToken ct) => // @call
        http.GetFromJsonAsync<decimal>($"prices/{sku}", ct); // @call
}

public sealed class OrdersService(PricingClient pricing) // @orders
{
    public async Task<decimal> Total(string sku, int quantity, CancellationToken ct) => // @orders
        quantity * await pricing.PriceOf(sku, ct); // @orders
}

// ---- Not in the service: the sidecar\u2019s resiliency file (YAML) ----
// spec:
//   policies:
//     retries:
//       onNetworkError: { policy: exponential, maxRetries: ${st.policy} } // @policy
//   targets:
//     apps:
//       pricing: { retry: onNetworkError } // @policy
// Encryption between sidecars (mTLS) is on by default. // @mtls`,
    runtime: st => {
      const side = st.mode === 'side';
      const objs = SVCS.map(([id, name, lang], i) => ({
        id, x: [15, 295, 575][i], y: 40, w: 200, label: `: ${name} (${lang})`,
        sub: side ? 'business code only' : `+ own library, ${st.ver[id]} retries`,
        cls: id === 'orders' && st.res ? (st.res === 'ok' ? 'active' : 'err') : ''
      }));
      if (side) SVCS.forEach(([id], i) => objs.push({ id: 's-' + id, x: [35, 315, 595][i], y: 140, w: 160, label: ': Sidecar', sub: id === 'orders' && st.down ? 'stopped' : `${st.policy} retries, mTLS`, cls: id === 'orders' && st.down ? 'err' : 'core' }));
      objs.push({ id: 'dep', x: 15, y: 235, w: 240, label: 'Service deployments', sub: `${st.deploys} so far`, cls: st.deploys ? 'err' : 'ghost' });
      objs.push({ id: 'cfg', x: 535, y: 235, w: 240, label: 'Retry policy', sub: side ? `one file: ${st.policy} retries` : `three copies: wanted ${st.policy}`, cls: side ? 'core' : '' });
      const links = side
        ? [{ id: 'l-o', from: 'orders', to: 's-orders', type: 'dep' }, { id: 'l-net', from: 's-orders', to: 's-pricing', type: 'dep' }, { id: 'l-p', from: 's-pricing', to: 'pricing', type: 'dep' }]
        : [{ id: 'l-net', from: 'orders', to: 'pricing', type: 'dep' }];
      return { width: 790, height: 300, objects: objs, links,
        frames: SVCS.map(([, name], i) => ({ x: [5, 285, 565][i], y: 10, w: 220, h: side ? 192 : 92, label: `${name} pod` })) };
    },
    controls: api => {
      const seg = (attr, label, opts, fn) => h('div', { class: 'ctl' }, h('span', null, label),
        h('div', { class: 'seg', role: 'radiogroup', 'aria-label': label }, ...opts.map(([k, l]) => h('button', { class: 'seg-btn', [attr]: k, role: 'radio', onclick: () => api.run(s => fn(s, k)) }, l))));
      return h('div', { class: 'ctl-row' },
        seg('data-m', 'Supporting features', Object.entries(MODE).map(([k, v]) => [k, v.label]), (s, k) => Object.assign(s, fresh(k), { net: s.net })),
        seg('data-n', 'Network', [['ok', 'Good'], ['bad', 'Drops a connection']], (s, k) => { s.net = k; s.res = ''; }),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('call') }, 'Orders calls Pricing'),
          h('button', { class: 'btn', onclick: () => api.run('policy') }, 'Change the retry policy'),
          h('button', { class: 'btn', 'data-stop': '', onclick: () => api.run('stop') }, 'Stop the sidecar')));
    },
    updateControls: (root, st) => {
      const mark = (sel, val) => root.querySelectorAll(`[${sel}]`).forEach(b => { const on = b.getAttribute(sel) === val; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      mark('data-m', st.mode); mark('data-n', st.net);
      const stop = root.querySelector('[data-stop]');
      stop.disabled = st.mode === 'lib';
      stop.textContent = st.down ? 'Restart the sidecar' : 'Stop the sidecar';
    },
    actions: {
      call: st => {
        const side = st.mode === 'side', steps = [];
        const from = side ? 's-orders' : 'orders', to = side ? 's-pricing' : 'pricing';
        const netUml = side ? { nodes: ['side1', 'side2'], edges: ['e-net'] } : { nodes: ['client', 'pricing'] };
        steps.push({ text: 'Orders needs the price of a keyboard. The business code asks <code>PricingClient</code>, and it is the same in both setups.', lines: ['orders', 'call'], uml: { nodes: ['orders', 'client'], edges: ['e-client'] }, rt: { objects: ['orders'] }, after: x => { x.res = ''; } });
        if (side && st.down) {
          steps.push({ text: 'Nothing listens on <code>localhost:3500</code>. Orders is healthy and so is Pricing, but <b>this instance is cut off</b>. Include the sidecar in the health check of the pod, so that traffic goes to other instances meanwhile.', lines: ['client'], uml: { nodes: ['client', 'side1'], edges: ['e-local'] }, rt: { objects: ['s-orders'], links: ['l-o'] }, msg: { kind: 'err', from: 'orders', to: 's-orders', label: 'refused' }, after: x => { x.res = 'err'; }, log: { text: 'Orders: connection refused (localhost:3500)', kind: 'err' } });
          return steps;
        }
        steps.push(side
          ? { text: 'The call goes to <code>localhost</code>, to the sidecar of this instance. It never leaves the machine, so plain HTTP is fine here.', lines: ['client'], uml: { nodes: ['client', 'side1'], edges: ['e-local'] }, rt: { objects: ['s-orders'], links: ['l-o'] }, msg: { from: 'orders', to: 's-orders', label: 'plain HTTP' } }
          : { text: 'The library inside Orders adds the client certificate and starts a metric. Pricing and Tax carry their own version of this code.', lines: ['client', 'mtls', 'metrics'], uml: { nodes: ['client'] }, rt: { objects: ['orders'] } });
        if (st.net === 'bad') steps.push({ text: `The connection drops. The ${side ? 'sidecar' : 'library'} waits a moment and tries again (at most ${side ? st.policy : st.ver.orders} times). ${side ? 'Orders does not even know that it happened.' : 'The retry works well here, but only for services that have this library.'}`, lines: ['policy'], uml: side ? { nodes: ['side1', 'policy'], edges: ['e-policy'] } : { nodes: ['client'] }, rt: { objects: [from], links: ['l-net'] }, msg: { kind: 'err', from, to, label: 'dropped' }, log: { text: 'Connection dropped, retry 1', kind: 'warn' } });
        steps.push({ text: side ? 'The two sidecars talk to each other over an <b>encrypted</b> connection. The second one hands the request to Pricing, again over localhost.' : 'The encrypted request reaches Pricing, whose Python code checks the certificate with its own library.', lines: ['mtls'], uml: netUml, rt: { objects: [to, 'pricing'], links: side ? ['l-net', 'l-p'] : ['l-net'] }, msg: { from, to, label: 'mTLS' } });
        steps.push({ text: 'Pricing answers \u20AC49, and Orders calculates the total.', lines: ['orders'], uml: { nodes: ['orders', 'pricing'] }, rt: { objects: ['orders', 'pricing'] }, msg: { kind: 'return', from: 'pricing', to: 'orders', label: '\u20AC49' }, after: x => { x.res = 'ok'; }, log: { text: 'Orders: price is 49.00', kind: 'ok' } });
        return steps;
      },
      policy: st => {
        const n = st.policy === 3 ? 5 : 3;
        if (st.mode === 'side') return [
          { text: `Operations wants ${n} retries instead of ${st.policy}. The number lives in one file that belongs to the platform team.`, lines: ['policy'], uml: { nodes: ['policy'] }, rt: { objects: ['cfg'] }, after: x => { x.policy = n; } },
          { text: 'The sidecars take the new policy. <b>No service is rebuilt</b>, whatever language it is written in. At most the pods restart, with the same versions inside.', lines: ['policy'], uml: { nodes: ['side1', 'policy'], edges: ['e-policy'] }, rt: { objects: SVCS.map(s => 's-' + s[0]) }, log: { text: `Policy changed to ${n} retries, 0 service deployments`, kind: 'ok' } }
        ];
        return [{ text: `Operations wants ${n} retries instead of ${st.policy}. The number is compiled into three services.`, lines: ['policy'], uml: { nodes: ['client'] }, rt: { objects: ['cfg'] }, after: x => { x.policy = n; } },
          ...SVCS.map(([id, name, lang], i) => ({ text: `${name} (${lang}): change the code, review, build, test, deploy.${i < 2 ? ' Until all three are done, the services behave differently.' : ' Now all three agree again.'}`, lines: ['policy'], uml: { nodes: [id === 'orders' ? 'client' : 'pricing'] }, rt: { objects: [id, 'dep'] }, after: x => { x.ver[id] = n; x.deploys++; }, log: { text: `${name} deployed with ${n} retries`, kind: 'warn' } }))];
      },
      stop: st => st.mode === 'lib' ? [] : [{ text: st.down ? 'The sidecar is running again, and calls can leave the pod.' : 'The Orders sidecar crashes. The Orders process itself is still running. Now make a call.', lines: ['client'], uml: { nodes: ['side1'] }, rt: { objects: ['s-orders'] }, after: x => { x.down = !st.down; x.res = ''; }, log: { text: st.down ? 'Sidecar restarted' : 'Sidecar stopped', kind: st.down ? 'ok' : 'err' } }]
    },
    quiz: [
      { q: 'What does a sidecar share with its service?', options: ['The source code and the release', 'The same process and memory', 'The machine and the lifecycle', 'The database and its tables'], answer: 2, explain: 'It is a separate process, but it starts, scales and stops together with its service.' },
      { q: 'Orders runs with 10 instances. How many Orders sidecars are there?', options: ['10', '1', '2, for safety', 'One per calling service'], answer: 0, explain: 'Every instance has its own. That is what makes localhost work, and also what it costs.' },
      { q: 'When is a sidecar clearly better than a shared library?', options: ['When every microsecond counts', 'When services use several languages', 'When there is only one service', 'When the feature contains business rules'], answer: 1, explain: 'One process serves them all, instead of the same library written once per language.' },
      { q: 'How does the service usually talk to its sidecar?', options: ['Through a message broker', 'Through the API gateway', 'Through a shared database table', 'Over localhost or shared files'], answer: 3, explain: 'They share a machine (or pod), so the call never leaves it.' },
      { q: 'What is a service mesh?', options: ['Services that share one database', 'Many proxies under one control plane', 'A gateway for mobile clients', 'A queue between all of the services'], answer: 1, explain: 'In the classic form each proxy is a sidecar, and the control plane gives them policies and certificates.' },
      { q: 'How does a sidecar differ from an API gateway?', options: ['A sidecar serves one instance, a gateway the whole system', 'A sidecar is written in C#, a gateway is not', 'A sidecar holds business logic, a gateway holds data', 'There is no difference'], answer: 0, explain: 'The gateway stands at the front door. A sidecar stands beside every single instance, often for calls between services.' }
    ]
  });
})();
