DPS.patterns['strangler-fig'].without = {
  title: 'Without the pattern',
  intro: `<p>Without a fa\u00E7ade there is only one way to replace the old system: build the whole new one, then switch everything over in one night. Until that night the new code earns nothing and nobody knows if it works with real users. After that night, going back means moving everything back.</p>`,
  naive: {
    label: 'The big-bang rewrite',
    code: `
// Before the big night: DNS points to the old shop // @dns
// shop.example.com  ->  legacy.internal // @dns

// NewShop/Program.cs: everything must be finished before anyone can use it // @new
app.MapCatalog(); // @new
app.MapOrders(); // @new
app.MapInvoices(); // @new,inv
app.MapVouchers(); // added to the old shop last month, so build it twice // @twice

// The big night // @night
// 1. stop the shop  2. convert ALL data  3. change DNS  4. hope // @night`,
    uml: { width: 560, height: 180, nodes: [
      { id: 'dns', x: 20, y: 60, w: 130, title: 'DNS', fields: ['one switch'] },
      { id: 'old', x: 300, y: 20, w: 240, title: 'Old shop', fields: ['everything'] },
      { id: 'new', x: 300, y: 110, w: 240, title: 'New shop', fields: ['everything, not used yet'] }
    ], edges: [
      { id: 'a', from: 'dns', to: 'old', type: 'dep', label: 'until the night' },
      { id: 'b', from: 'dns', to: 'new', type: 'dep', label: 'after it', labelDy: 24 }
    ] }
  },
  pattern: {
    label: 'One route at a time',
    code: `
RouteConfig[] routes = // the proxy decides per feature // @routes
[
    Route("catalog", "/catalog/{**rest}", to: "catalog-service"), // moved in March // @cat
    Route("orders", "/orders/{**rest}", to: "orders-service"), // moved in June // @ord
    Route("rest", "/{**rest}", to: "monolith") with { Order = 1000 } // not moved yet // @rest
];`,
    uml: { width: 560, height: 220, nodes: [
      { id: 'proxy', x: 20, y: 75, w: 150, title: 'Proxy', fields: ['routes'] },
      { id: 'mono', x: 320, y: 10, w: 220, title: 'Monolith', fields: ['the rest'] },
      { id: 'cat', x: 320, y: 90, w: 220, title: 'catalog-service' },
      { id: 'ord', x: 320, y: 155, w: 220, title: 'orders-service' }
    ], edges: [
      { id: 'p1', from: 'proxy', to: 'mono', type: 'dep' },
      { id: 'p2', from: 'proxy', to: 'cat', type: 'dep' },
      { id: 'p3', from: 'proxy', to: 'ord', type: 'dep' }
    ] }
  },
  scenarios: [
    {
      label: 'The business needs vouchers now',
      text: 'Halfway through the project, marketing asks for vouchers in the shop.',
      naive: { lines: ['twice'], nodes: ['old', 'new'], verdict: 'err', result: 'Vouchers are built in the old shop, because that is where the customers are, and then again in the new one. The finish line moves with every request.', metrics: { 'times built': 2, 'finish date': 'later again' } },
      pattern: { lines: ['ord'], nodes: ['ord'], verdict: 'ok', result: 'Orders have already moved, so vouchers are built once, in the new service, and reach customers the same week.', metrics: { 'times built': 1, 'finish date': 'unchanged' } }
    },
    {
      label: 'The new orders code has a bug',
      text: 'One hour after going live, some orders are saved with the wrong tax.',
      naive: { lines: ['night'], nodes: ['dns', 'new', 'old'], verdict: 'err', result: 'Everything was switched together, so everything has to go back together: DNS, and all data written since the night. Most teams stay and repair under pressure.', metrics: { 'features affected': 'all', 'way back': 'hours, risky' } },
      pattern: { lines: ['ord'], nodes: ['proxy', 'mono'], verdict: 'ok', result: 'The orders route points to the monolith again. Orders written in that hour still have to be copied back, but it is one hour of one feature.', metrics: { 'features affected': 1, 'way back': 'seconds + 1 h of data' } }
    },
    {
      label: 'When simple is fine',
      text: 'An internal tool with five screens and twenty users has to be replaced.',
      naive: { lines: ['new', 'night'], nodes: ['new', 'dns'], verdict: 'ok', result: 'Rebuild it in a few weeks and switch on a Friday afternoon. Everyone knows whom to call.', metrics: { 'systems in parallel': 'for a day' } },
      pattern: { lines: ['routes', 'rest'], nodes: ['proxy'], verdict: 'warn', result: 'A proxy, two databases and data synchronization for five screens: more work than the tool itself.', metrics: { 'systems in parallel': 'for months' } }
    }
  ],
  smells: [
    ['\u201CWe will show it when it is finished\u201D', 'Months of work without feedback from a real user.'],
    ['A feature freeze on the old system', 'The business stops so that the rewrite can catch up.'],
    ['One date on which everything changes', 'All the risk is collected in a single night.'],
    ['A migration that stopped at 80%', 'Two systems to run, and nobody plans the rest.']
  ],
  solid: [
    ['ocp', 'supports', 'A feature moves by changing one route. Clients and other features are not touched.'],
    ['srp', 'supports', 'The proxy only decides where a request goes. Old and new business logic stay on their own sides.'],
    ['dip', 'supports', 'Clients depend on stable addresses, not on the system that happens to answer.']
  ],
  takeaway: '<p>Do not replace a big system in one step. Put something in front of it that can choose, move one feature at a time, keep the way back open, and remember to finish.</p>'
};
