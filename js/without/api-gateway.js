DPS.patterns['api-gateway'].without = {
  title: 'Without the pattern',
  intro: `<p>Without a gateway, every client talks to every service it needs. It is the obvious first step after splitting a monolith: each service already has an HTTP API, so why add another hop? The costs arrive gradually: chatty clients on slow networks, the same security code in every service, and clients that break whenever the internal service boundaries move.</p>`,
  naive: {
    label: 'Clients call each service directly',
    code: `
// Mobile app // @client
var product = await http.GetFromJsonAsync<ProductDto>("https://catalog.shop.com/products/42"); // @calls
var price = await http.GetFromJsonAsync<PriceDto>($"https://pricing.shop.com/prices/{product!.Sku}"); // @calls
var stock = await http.GetFromJsonAsync<StockDto>($"https://inventory.shop.com/stock/{product.Sku}"); // @calls
var reviews = await http.GetFromJsonAsync<ReviewsDto>("https://reviews.shop.com/reviews/42"); // @calls

// In every service: JWT validation, CORS, rate limiting, TLS certificates // @each`,
    uml: { width: 560, height: 200, nodes: [
      { id: 'app', x: 20, y: 75, w: 150, kind: 'actor', title: 'Mobile app' },
      { id: 'c', x: 330, y: 5, w: 200, title: 'Catalog (public)' },
      { id: 'p', x: 330, y: 55, w: 200, title: 'Pricing (public)' },
      { id: 's', x: 330, y: 105, w: 200, title: 'Inventory (public)' },
      { id: 'r', x: 330, y: 155, w: 200, title: 'Reviews (public)' }
    ], edges: [
      { id: 'a', from: 'app', to: 'c', type: 'dep' },
      { id: 'b', from: 'app', to: 'p', type: 'dep' },
      { id: 'd', from: 'app', to: 's', type: 'dep' },
      { id: 'e', from: 'app', to: 'r', type: 'dep' }
    ] }
  },
  pattern: {
    label: 'One entry point, one call per screen',
    code: `
app.MapReverseProxy().RequireAuthorization(); // routes + auth once // @gw
app.MapGet("/mobile/products/{id:int}", async (int id, /* typed clients */ CancellationToken ct) => // @bff
{ /* catalog, then pricing + stock + reviews in parallel; return a 3 KB view */ }); // @bff`,
    uml: { width: 560, height: 200, nodes: [
      { id: 'app', x: 20, y: 75, w: 150, kind: 'actor', title: 'Mobile app' },
      { id: 'gw', x: 220, y: 75, w: 130, title: 'Gateway/BFF' },
      { id: 'c', x: 400, y: 5, w: 140, title: 'Catalog' },
      { id: 'p', x: 400, y: 55, w: 140, title: 'Pricing' },
      { id: 's', x: 400, y: 105, w: 140, title: 'Inventory' },
      { id: 'r', x: 400, y: 155, w: 140, title: 'Reviews' }
    ], edges: [
      { id: 'a', from: 'app', to: 'gw', type: 'dep' },
      { id: 'b', from: 'gw', to: 'c', type: 'dep' },
      { id: 'd', from: 'gw', to: 'p', type: 'dep' },
      { id: 'e', from: 'gw', to: 's', type: 'dep' },
      { id: 'f', from: 'gw', to: 'r', type: 'dep' }
    ] }
  },
  scenarios: [
    {
      label: 'A user on 3G opens the product page',
      text: 'Round trips cost 150 ms or more on a mobile network.',
      naive: { lines: ['calls'], nodes: ['app', 'c', 'p', 's', 'r'], verdict: 'err', result: 'Two or more waves of requests over the slow link and 52 KB of JSON, most of it unused.', metrics: { 'mobile round trips': 4, 'payload': '52 KB' } },
      pattern: { lines: ['bff'], nodes: ['app', 'gw'], verdict: 'ok', result: 'One request; the fan-out happens over the 5 ms internal network; the response has only what the screen needs.', metrics: { 'mobile round trips': 1, 'payload': '3 KB' } }
    },
    {
      label: 'Pricing is split into Pricing and Promotions',
      text: 'The pricing team splits their service; discounts now come from a new Promotions service.',
      naive: { lines: ['calls'], nodes: ['app', 'p'], verdict: 'err', result: 'Every client must call a new host. Old app versions in the stores keep calling the old API for months.', metrics: { 'clients to update': 'all app versions' } },
      pattern: { lines: ['bff'], nodes: ['gw', 'p'], verdict: 'ok', result: 'The BFF calls both internally and returns the same view model. No app release needed.', metrics: { 'clients to update': 0 } }
    },
    {
      label: 'When simple is fine',
      text: 'An internal admin UI talks to one backend service.',
      naive: { lines: ['calls'], nodes: ['app', 'c'], verdict: 'ok', result: 'One service, one client on a fast network: a direct call is simplest.', metrics: { 'hops': 1 } },
      pattern: { lines: ['gw'], nodes: ['gw'], verdict: 'warn', result: 'A gateway would add a hop, another deployment and another thing to secure, with nothing to aggregate.', metrics: { 'hops': 2 } }
    }
  ],
  smells: [
    ['Clients hard-coding many service hosts', 'Internal topology leaks to the outside.'],
    ['Copy-pasted JWT, CORS and rate-limit setup in every service', 'Cross-cutting concerns without a home.'],
    ['Mobile screens making request waterfalls', 'Latency multiplied by the slowest network.'],
    ['Over-fetching large DTOs for small screens', 'APIs shaped for services, not for clients.']
  ],
  solid: [
    ['srp', 'restored', 'Services focus on their domain; the gateway owns edge concerns; the BFF owns screen shapes.'],
    ['isp', 'restored', 'Each client gets an API tailored to what it uses, instead of every service\u2019s full surface.'],
    ['dip', 'supports', 'Clients depend on a stable gateway contract, not on internal service boundaries.']
  ],
  takeaway: '<p>Keep services internal and give clients one door. Put routing and security at the gateway, and screen-shaped composition in a BFF per client type. Keep business logic out of both.</p>'
};
