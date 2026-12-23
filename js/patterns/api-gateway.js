(function () {
  const h = DPS.h;
  const MODE = {
    direct: { label: 'Client calls services' },
    gateway: { label: 'Gateway (routing)' },
    bff: { label: 'BFF (aggregation)' }
  };
  const RTT = 150, SVC = 30, LAN = 5;
  const SVCS = [['catalog', 'Catalog', 'GET /products/42', '24 KB'], ['pricing', 'Pricing', 'GET /prices/{sku}', '9 KB'], ['stock', 'Inventory', 'GET /stock/{sku}', '6 KB'], ['reviews', 'Reviews', 'GET /reviews/42', '13 KB']];
  const metrics = mode => mode === 'bff'
    ? { trips: 1, ms: RTT + 2 * (SVC + LAN), kb: 3, pub: 1, auth: 'once, at the edge' }
    : { trips: 4, ms: 2 * (RTT + SVC) + (mode === 'gateway' ? 2 * LAN : 0), kb: 52, pub: mode === 'gateway' ? 1 : 4, auth: mode === 'gateway' ? 'once, at the edge' : 'in every service' };

  DPS.registerPattern({
    id: 'api-gateway',
    name: 'API Gateway / BFF',
    section: 'microservices',
    category: 'Entry point',
    tagline: 'One entry point in front of many services: route, secure and shape the API for each kind of client.',
    learn: {
      intro: {
        text: `<p class="muted small">Why split a system at all? Read <a href="#/microservices/monolith-to-services">From monolith to services</a> first.</p><p>Splitting a system into microservices is good for the teams that build it, but awkward for the clients that use it. A product screen in a mobile app might need data from Catalog, Pricing, Inventory and Reviews. If the app calls each service directly, it makes many round trips over a slow mobile network, every service must be exposed to the internet with its own authentication, CORS and rate limiting, and the clients are coupled to the internal service boundaries: split a service, and every app release must change.</p><p>An <strong>API Gateway</strong> is a single entry point that sits between clients and services. At minimum it is a <strong>reverse proxy</strong> that routes <code>/catalog/*</code> to Catalog and <code>/orders/*</code> to Orders. Because every request passes through it, it is also the natural place for <strong>cross-cutting concerns</strong>: TLS termination, authentication, rate limiting, caching, request logging, and versioning. Services behind it stay internal.</p><p>A gateway can also <strong>aggregate</strong>: one client request fans out to several services in parallel inside the data center, and the gateway composes a single response shaped for the screen. Different clients need different shapes (a mobile screen wants a small payload, a web page wants more, a partner API wants stability), so Sam Newman and the team at SoundCloud popularized the <strong>Backend for Frontend (BFF)</strong>: one small gateway per client type, owned by the team that builds that client.</p><p>The risks are the usual ones for a central component: it can become a bottleneck or a single point of failure (run several instances), and it can turn into a \u201Csmart\u201D monolith if business logic creeps in. Keep it to routing, security and composition.</p>`,
        idea: 'Put a single entry point in front of the services that routes requests, applies cross-cutting policies once, and composes responses tailored to each client type.',
        how: ['Expose one public host; keep services internal.', 'Route by path or host to the owning service (reverse proxy).', 'Apply authentication, rate limiting, TLS, logging and caching at the gateway.', 'Add aggregation endpoints (per client in a BFF) that call services in parallel and return a screen-shaped response.'],
        principles: ['Single entry point', 'Separation of cross-cutting concerns', 'Client-specific APIs']
      },
      exampleTitle: 'A mobile product page',
      problem: `<p>The mobile app\u2019s product screen calls Catalog first (to get the SKU), then Pricing, Inventory and Reviews. That is two waves of requests over a ${RTT} ms mobile round trip, about 52 KB of JSON of which the screen uses a small fraction, and four public endpoints that each validate JWTs and configure CORS their own way.</p>`,
      solution: `<p>A YARP-based gateway exposes one host, validates the JWT once and forwards to internal services. A mobile BFF endpoint <code>GET /mobile/products/42</code> calls Catalog, then Pricing, Inventory and Reviews in parallel over the fast internal network, and returns a 3 KB view model with exactly the fields the screen shows.</p>`,
      analogy: 'A hotel concierge. Guests don\u2019t walk into the kitchen, the laundry and the garage; they ask the concierge, who knows which department to call and brings back one answer.',
      participants: [
        ['Clients (mobile, web, partners)', 'Talk only to the gateway.'],
        ['API Gateway', 'Single entry point: routing, auth, rate limiting, TLS, logging.'],
        ['BFF / aggregation endpoint', 'Client-specific composition of several services into one response.'],
        ['Internal services', 'Own their data and APIs; not exposed publicly.']
      ],
      whenUse: [
        'Several services are used by external clients.',
        'Clients on slow networks need fewer, smaller responses.',
        'Cross-cutting concerns should be enforced consistently in one place.'
      ],
      whenNot: [
        'A single backend service: a gateway adds a hop for nothing.',
        'Service-to-service calls inside the cluster (use direct calls or a service mesh).',
        'As a place for business logic: that belongs in services.'
      ],
      dotnet: [
        'YARP (<code>Yarp.ReverseProxy</code>): <code>AddReverseProxy().LoadFromConfig(...)</code>, <code>MapReverseProxy()</code>.',
        'ASP.NET Core minimal APIs for BFF aggregation, with typed <code>HttpClient</code>s and the resilience handler.',
        'Built-in <code>AddRateLimiter</code>, <code>AddAuthentication().AddJwtBearer()</code>, output caching.',
        'Managed options: Azure API Management, AWS API Gateway; Ocelot as an older .NET library.'
      ],
      pros: ['Fewer round trips and smaller payloads for clients.', 'Cross-cutting concerns in one place.', 'Internal service changes hidden from clients.'],
      cons: ['Another component to run, scale and secure.', 'Can become a bottleneck or a single point of failure.', 'Risk of business logic creeping in; BFFs multiply code.'],
      related: ['facade', 'proxy', 'timeout', 'circuit-breaker', 'bulkhead', 'sidecar', 'strangler-fig']
    },
    principle: {
      uml: {
        width: 760, height: 300,
        nodes: [
          { id: 'web', x: 20, y: 30, w: 150, kind: 'actor', title: 'Web client' },
          { id: 'mob', x: 20, y: 170, w: 150, kind: 'actor', title: 'Mobile client' },
          { id: 'gw', x: 260, y: 70, w: 230, title: 'API Gateway', methods: ['+ Route(request)', '+ Authenticate()', '+ Aggregate()'] },
          { id: 's1', x: 580, y: 20, w: 160, title: 'Service A' },
          { id: 's2', x: 580, y: 110, w: 160, title: 'Service B' },
          { id: 's3', x: 580, y: 200, w: 160, title: 'Service C' }
        ],
        edges: [
          { id: 'a', from: 'web', to: 'gw', type: 'dep' },
          { id: 'b', from: 'mob', to: 'gw', type: 'dep' },
          { id: 'c', from: 'gw', to: 's1', type: 'dep' },
          { id: 'd', from: 'gw', to: 's2', type: 'dep' },
          { id: 'e', from: 'gw', to: 's3', type: 'dep' }
        ],
        frames: [{ x: 565, y: 5, w: 190, h: 245, label: 'internal network' }]
      },
      map: [['gw', 'Gateway / BFF', 'YARP + /mobile/products/{id}'], ['mob', 'Client', 'Mobile app'], ['s1', 'Service', 'Catalog'], ['s2', 'Service', 'Pricing'], ['s3', 'Service', 'Inventory, Reviews']]
    },
    labIntro: 'Open the product page on a mobile network (' + RTT + ' ms round trip) and compare three setups: the app calling every service itself, a routing gateway, and a <b>BFF</b> that aggregates. Watch round trips, latency, payload and how many endpoints are public.',
    uml: {
      width: 900, height: 320,
      nodes: [
        { id: 'app', x: 20, y: 120, w: 170, kind: 'actor', title: 'Mobile app' },
        { id: 'gw', x: 270, y: 30, w: 290, stereo: 'YARP', title: 'Gateway', fields: ['routes /catalog, /pricing ...', 'JWT auth, rate limiting'] },
        { id: 'bff', x: 270, y: 190, w: 290, title: 'MobileProductEndpoint', methods: ['+ GET /mobile/products/{id}'] },
        { id: 'catalog', x: 660, y: 10, w: 220, title: 'Catalog' },
        { id: 'pricing', x: 660, y: 85, w: 220, title: 'Pricing' },
        { id: 'stock', x: 660, y: 160, w: 220, title: 'Inventory' },
        { id: 'reviews', x: 660, y: 235, w: 220, title: 'Reviews' }
      ],
      edges: [
        { id: 'e-app', from: 'app', to: 'gw', type: 'dep' },
        { id: 'e-bff', from: 'gw', to: 'bff', type: 'compose', label: 'hosts' },
        { id: 'e-c', from: 'bff', to: 'catalog', type: 'dep' },
        { id: 'e-p', from: 'bff', to: 'pricing', type: 'dep' },
        { id: 'e-s', from: 'bff', to: 'stock', type: 'dep' },
        { id: 'e-r', from: 'bff', to: 'reviews', type: 'dep' }
      ]
    },
    umlHighlight: st => ({ dim: st.mode === 'direct' ? ['gw', 'bff', 'e-bff', 'e-app', 'e-c', 'e-p', 'e-s', 'e-r'] : st.mode === 'gateway' ? ['bff', 'e-bff'] : [] }),
    initState: () => ({ mode: 'direct', res: null }),
    layoutStates: [{ mode: 'direct', res: metrics('direct') }, { mode: 'bff', res: metrics('bff') }],
    code: st => st.mode === 'direct' ? `
// Mobile app (C# MAUI client): calls every service itself // @client
var product = await http.GetFromJsonAsync<ProductDto>("https://catalog.shop.com/products/42"); // wave 1 // @wave1
var priceT = http.GetFromJsonAsync<PriceDto>($"https://pricing.shop.com/prices/{product!.Sku}"); // @wave2
var stockT = http.GetFromJsonAsync<StockDto>($"https://inventory.shop.com/stock/{product.Sku}"); // @wave2
var reviewsT = http.GetFromJsonAsync<ReviewsDto>("https://reviews.shop.com/reviews/42"); // @wave2
await Task.WhenAll(priceT, stockT, reviewsT); // wave 2: 3 more trips over the mobile network // @wave2

// ...and in EACH of the four services: // @each
builder.Services.AddAuthentication().AddJwtBearer(); // @each
builder.Services.AddCors(); builder.Services.AddRateLimiter(/* ... */); // @each` : `
// Gateway: Program.cs // @gw
builder.Services.AddReverseProxy().LoadFromConfig(builder.Configuration.GetSection("ReverseProxy")); // @route
builder.Services.AddAuthentication().AddJwtBearer(); // validated once, here // @auth
builder.Services.AddRateLimiter(o => o.AddTokenBucketLimiter("per-user", /* ... */ _ => { })); // @auth
builder.Services.AddHttpClient<CatalogClient>().AddStandardResilienceHandler(); // @clients
// ... PricingClient, StockClient, ReviewsClient // @clients

var app = builder.Build();
app.UseAuthentication(); app.UseAuthorization(); app.UseRateLimiter(); // @auth
app.MapReverseProxy().RequireAuthorization(); // /catalog/{**}, /pricing/{**} ... -> internal services // @route
${st.mode === 'bff' ? `
// BFF: one call per screen, composed inside the data center // @bff
app.MapGet("/mobile/products/{id:int}", async (int id, CatalogClient catalog, PricingClient pricing, // @bff
    StockClient stock, ReviewsClient reviews, CancellationToken ct) => // @bff
{
    var p = await catalog.Get(id, ct); // @fan1
    var price = pricing.For(p.Sku, ct); var inStock = stock.For(p.Sku, ct); var rating = reviews.Summary(id, ct); // @fan2
    await Task.WhenAll(price, inStock, rating); // parallel, ~5 ms network each // @fan2
    return new MobileProductView(p.Name, p.ThumbUrl, price.Result.Amount, inStock.Result.Available, rating.Result.Average); // ~3 KB // @shape
}).RequireAuthorization(); // @bff` : `
// The app still makes 4 calls, but all to https://api.shop.com // @still`}`,
    runtime: st => {
      const m = st.res, gw = st.mode !== 'direct';
      const objs = [
        { id: 'app', x: 10, y: 120, w: 170, label: ': Mobile app', sub: m ? `page in ${m.ms} ms` : 'product screen', cls: m ? (m.ms > 300 ? 'err' : 'active') : '' },
        { id: 'gw', x: 255, y: 120, w: 200, label: st.mode === 'bff' ? ': Gateway + BFF' : ': Gateway', sub: st.mode === 'bff' ? 'aggregates' : 'routes, auth', cls: gw ? 'core' : 'ghost' }
      ];
      SVCS.forEach(([id, name, path, kb], i) => objs.push({ id, x: 530, y: 28 + i * 70, w: 250, label: `: ${name}`, sub: st.mode === 'direct' ? 'public, own auth' : path }));
      if (m) [['mTrips', 'Mobile round trips', String(m.trips)], ['mKb', 'Payload to phone', `${m.kb} KB`], ['mPub', 'Public endpoints', String(m.pub)]].forEach(([id, l, s], i) =>
        objs.push({ id, x: 10 + i * 262, y: 325, w: 250, label: l, sub: s, cls: (id === 'mTrips' && m.trips > 1) || (id === 'mKb' && m.kb > 10) || (id === 'mPub' && m.pub > 1) ? 'err' : 'active' }));
      const links = [{ id: 'l-app', from: 'app', to: 'gw', type: 'dep', dashed: !gw }];
      SVCS.forEach(([id]) => links.push({ id: 'l-' + id, from: gw ? 'gw' : 'app', to: id, type: 'dep', via: gw ? null : [[220, 54 + SVCS.findIndex(s => s[0] === id) * 70]] }));
      return {
        width: 790, height: m ? 390 : 300, objects: objs, links,
        frames: [{ x: 515, y: 3, w: 270, h: 290, label: 'internal network (5 ms)' }].concat(m ? [{ x: 3, y: 303, w: 782, h: 82, label: 'what the phone experiences' }] : [])
      };
    },
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Setup' },
        ...Object.entries(MODE).map(([k, v]) => h('button', { class: 'seg-btn', 'data-k': k, role: 'radio', onclick: () => api.run(s => { s.mode = k; s.res = null; }) }, v.label)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Setup'), seg),
        h('div', { class: 'ctl ctl-actions' }, h('button', { class: 'btn btn-primary', onclick: () => api.run('open') }, 'Open product page')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.mode; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      open: st => {
        const m = metrics(st.mode), mode = st.mode;
        const tail = ['pricing', 'stock', 'reviews'];
        if (mode === 'bff') return [
          { text: `The app makes <b>one</b> request: <code>GET /mobile/products/42</code> to the gateway. One mobile round trip (${RTT} ms).`, lines: ['bff'], uml: { nodes: ['app', 'gw', 'bff'], edges: ['e-app', 'e-bff'] }, rt: { objects: ['app', 'gw'], links: ['l-app'] }, msg: { from: 'app', to: 'gw', label: 'GET /mobile/products/42' }, after: s => { s.res = null; } },
          { text: 'The gateway validates the JWT once. The BFF endpoint calls Catalog over the internal network (~5 ms + 30 ms) to get the SKU.', lines: ['auth', 'fan1'], uml: { nodes: ['bff', 'catalog'], edges: ['e-c'] }, rt: { objects: ['gw', 'catalog'], links: ['l-catalog'] }, msg: [{ from: 'gw', to: 'catalog', label: 'Get(42)' }, { kind: 'return', from: 'catalog', to: 'gw', label: 'sku' }] },
          { text: 'Then Pricing, Inventory and Reviews <b>in parallel</b>, again inside the data center. The waterfall still exists, but each wave costs milliseconds, not a mobile round trip.', lines: ['fan2'], uml: { nodes: ['bff', 'pricing', 'stock', 'reviews'], edges: ['e-p', 'e-s', 'e-r'] }, rt: { objects: ['gw', ...tail], links: tail.map(t => 'l-' + t) }, msg: tail.map(t => ({ from: 'gw', to: t, label: 'GET' })) },
          { text: `The BFF builds a <code>MobileProductView</code> with only the fields the screen shows: ~${m.kb} KB instead of 52 KB. The page is ready in about <b>${m.ms} ms</b> with one round trip and one public endpoint.`, lines: ['shape'], uml: { nodes: ['bff', 'app'] }, rt: { objects: ['gw', 'app', 'mTrips', 'mKb', 'mPub'], links: ['l-app'] }, msg: { kind: 'return', from: 'gw', to: 'app', label: `view (${m.kb} KB)` }, after: s => { s.res = m; }, log: { text: `BFF: 1 trip, ${m.ms} ms, ${m.kb} KB, 1 public endpoint`, kind: 'ok' } }
        ];
        const via = mode === 'gateway' ? 'gw' : null;
        const hop = (t, label) => via ? [{ from: 'app', to: 'gw', label }, { from: 'gw', to: t, label: 'forward' }] : [{ from: 'app', to: t, label }];
        return [
          { text: mode === 'gateway' ? `Wave 1: the app asks the gateway for the product. The gateway checks the JWT and rate limit and forwards to Catalog. One mobile round trip.` : `Wave 1: the app calls Catalog directly at <code>catalog.shop.com</code> to get the product and its SKU. One mobile round trip (${RTT} ms).`,
            lines: mode === 'gateway' ? ['route', 'auth', 'still'] : ['wave1'], uml: { nodes: via ? ['app', 'gw', 'catalog'] : ['app', 'catalog'], edges: via ? ['e-app'] : [] },
            rt: { objects: via ? ['app', 'gw', 'catalog'] : ['app', 'catalog'], links: via ? ['l-app', 'l-catalog'] : ['l-catalog'] }, msg: hop('catalog', 'GET product'), after: s => { s.res = null; } },
          { text: `Wave 2: with the SKU it fires three more requests ${via ? 'through the gateway' : 'to three more hosts'}, in parallel: another mobile round trip, each one carrying a full JSON document the screen mostly ignores.${via ? '' : ' Each of those services validates the token and configures CORS on its own.'}`,
            lines: mode === 'gateway' ? ['route', 'still'] : ['wave2', 'each'], uml: { nodes: (via ? ['gw'] : ['app']).concat(tail) }, rt: { objects: ['app'].concat(via ? ['gw'] : [], tail), links: (via ? ['l-app'] : []).concat(tail.map(t => 'l-' + t)) },
            msg: via ? [{ from: 'app', to: 'gw', label: '3 \u00D7 GET' }].concat(tail.map(t => ({ from: 'gw', to: t, label: 'forward' }))) : tail.map(t => ({ from: 'app', to: t, label: 'GET' })) },
          { text: mode === 'gateway' ? `Done in about <b>${m.ms} ms</b>, ${m.kb} KB. The gateway gave one public host and one place for auth and rate limits, but the app still pays two mobile round trips and downloads everything. That is what a <b>BFF</b> fixes.` : `Done in about <b>${m.ms} ms</b> with ${m.trips} requests and ${m.kb} KB over the mobile network, and ${m.pub} public endpoints to secure. Split the Pricing service tomorrow, and every app version must change.`,
            lines: mode === 'gateway' ? ['still'] : ['each'], rt: { objects: ['app', 'mTrips', 'mKb', 'mPub'] }, after: s => { s.res = m; }, log: { text: `${MODE[mode].label}: ${m.trips} trips, ${m.ms} ms, ${m.kb} KB, ${m.pub} public endpoint(s)`, kind: 'warn' } }
        ];
      }
    },
    quiz: [
      { q: 'What is the core job of an API gateway?', options: ['A shared database for all services', 'A single entry point that routes and applies policy', 'A service that runs the sagas between services', 'A replacement for the backend services'], answer: 1, explain: 'Routing, auth, rate limiting, TLS, logging.' },
      { q: 'What does a BFF add on top of routing?', options: ['A shared database for the client screens', 'Client-specific aggregation and response shaping', 'End-to-end encryption between services', 'A message queue for the client requests'], answer: 1, explain: 'One endpoint per screen, tailored to one client type.' },
      { q: 'Why does aggregation help mobile clients so much?', options: ['Phones cannot parse large JSON documents quickly', 'Fan-out runs on the fast internal network', 'It removes the need for TLS', 'It caches every response'], answer: 1, explain: 'Fewer, smaller responses over the expensive link.' },
      { q: 'What should NOT go into the gateway?', options: ['Authentication of the caller', 'Rate limiting', 'Business rules such as discounts', 'Routing'], answer: 2, explain: 'Business logic belongs in services; a smart gateway becomes a new monolith.' },
      { q: 'Which .NET library is Microsoft\u2019s reverse proxy toolkit?', options: ['Polly', 'YARP', 'MediatR', 'Dapper'], answer: 1, explain: 'Yet Another Reverse Proxy, built on ASP.NET Core.' }
    ]
  });
})();
