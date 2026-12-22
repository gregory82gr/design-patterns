(function () {
  const h = DPS.h;
  const F = {
    catalog: { label: 'Catalog', path: '/catalog/42', svc: 'catalog-service' },
    orders: { label: 'Orders', path: '/orders/17', svc: 'orders-service' },
    invoices: { label: 'Invoices', path: '/invoices/9', svc: 'invoices-service' }
  };
  const KEYS = Object.keys(F);
  const fresh = () => ({ sel: 'catalog', bug: false, on: { catalog: false, orders: false, invoices: false }, retired: false, last: '' });
  const moved = st => KEYS.filter(k => st.on[k]).length;

  DPS.registerPattern({
    id: 'strangler-fig',
    name: 'Strangler Fig',
    section: 'microservices',
    category: 'Migration',
    tagline: 'Replace a legacy system piece by piece behind a fa\u00E7ade, while it keeps running.',
    learn: {
      intro: {
        text: `<p>Every successful system grows old. The code becomes hard to change, the framework is no longer supported, and sooner or later someone proposes to rewrite everything. A <strong>big-bang rewrite</strong> is a large bet: for a long time the new system delivers nothing, the old one keeps changing underneath it, and all the risk arrives on one switch-over night.</p><p>In 2001 Martin Fowler saw strangler figs in the rain forest of Queensland. The fig starts high in a host tree, sends its roots down around it and grows until it stands by itself, often after the host has died. A few years later he used it as a metaphor for a gentler way to replace software: <strong>grow the new system around the old one</strong>, and let the old one shrink until nothing is left of it.</p><p>The mechanics are simple. A <strong>fa\u00E7ade</strong>, usually a reverse proxy, is placed in front of the legacy system. At first it sends every request to the old code. Then one feature at a time is built in the new system, and the fa\u00E7ade\u2019s <strong>route</strong> for that feature is switched. Users keep the same addresses and notice nothing. If the new version misbehaves, the route is switched back.</p><p>The hard part is not the routing but the <strong>data</strong>. For a while both systems need the same customers and orders, so each piece of data needs one clear owner, and the other side gets a copy or asks for it. This in-between code is thrown away at the end. That is not waste: it is the price of being able to go slowly and to stop at any time.</p>`,
        idea: 'Put a fa\u00E7ade in front of the legacy system, move one feature at a time behind it, and switch the old system off when nothing uses it.',
        how: ['Put a fa\u00E7ade (reverse proxy) in front of the legacy system. It forwards everything, so nothing changes yet.', 'Choose a small feature with a clear boundary, and build it as a new service.', 'Give the new service its data: copy it, keep it in sync, and decide who owns it.', 'Switch the route. Watch errors and results; switch back if something is wrong.', 'Delete the old code of that feature, then repeat until the legacy system is empty.'],
        principles: ['Small, reversible steps', 'Single entry point', 'One owner per piece of data']
      },
      exampleTitle: 'Moving a web shop out of its monolith',
      problem: `<p>A shop runs on a fifteen-year-old ASP.NET monolith: catalog, orders and invoices in one project with one database. Every release needs a full test round, so there are four a year. A rewrite was tried once and stopped after eighteen months, because the shop had changed faster than the new version could follow.</p>`,
      solution: `<p>The team puts a small <strong>YARP</strong> proxy in front of the monolith. The catalog moves first: it is mostly read, so mistakes are cheap. Then orders, then invoices. Each move is one changed line in the routing table, and each can be undone in seconds. When the last route has moved, the monolith is switched off.</p>`,
      analogy: 'Renovating a hotel floor by floor. Reception stays open and simply sends guests to the rooms that are ready. Nobody has to close the hotel for two years, and if something is wrong on a new floor, its guests get a room on an old one.',
      participants: [
        ['Clients', 'Keep using the same addresses during the whole migration.'],
        ['Fa\u00E7ade (YARP proxy)', 'Decides for each request: old or new. Holds the routing table and no business logic.'],
        ['Legacy system (monolith)', 'Keeps serving everything that has not moved yet.'],
        ['New services', 'Take over one feature each, with their own data.'],
        ['Data synchronization', 'Temporary: keeps both sides supplied while they run side by side.']
      ],
      whenUse: [
        'A legacy system is too large or too important to replace in one step.',
        'The system must keep running, and keep changing, during the migration.',
        'Requests can be intercepted and split by feature, for example by URL.'
      ],
      whenNot: [
        'The system is small: replacing it in one go is simpler.',
        'Requests to the old system can\u2019t be intercepted.',
        'Nobody will finish the job. Half a migration means two systems to run forever.'
      ],
      dotnet: [
        'YARP (<code>Yarp.ReverseProxy</code>) as the fa\u00E7ade. Specific routes go to new services; a catch-all route with a high <code>Order</code> goes to the legacy app.',
        'With <code>LoadFromConfig</code>, YARP picks up changed routes from <code>appsettings.json</code> without a restart.',
        'Microsoft\u2019s guidance for moving ASP.NET Framework apps to ASP.NET Core incrementally uses this pattern, with YARP and the System.Web adapters (shared session and sign-in).',
        'An <a href="#/gof/adapter">Adapter</a> at the border translates the old model, so that it does not leak into the new code (an anti-corruption layer).'
      ],
      pros: ['Value from the first moved feature, not at the end.', 'Small steps that can be undone.', 'The migration can pause or stop at any time with a working system.'],
      cons: ['Two systems to run and understand for months or years.', 'Shared data needs temporary synchronization.', 'The fa\u00E7ade is one more hop, and must not become a single point of failure.'],
      related: ['api-gateway', 'facade', 'adapter', 'proxy', 'sidecar']
    },
    principle: {
      uml: {
        width: 760, height: 300,
        nodes: [
          { id: 'client', x: 20, y: 105, w: 140, kind: 'actor', title: 'Client' },
          { id: 'facade', x: 240, y: 80, w: 200, title: 'Fa\u00E7ade', fields: ['- routes'], methods: ['+ Forward(request)'] },
          { id: 'legacy', x: 540, y: 20, w: 200, title: 'Legacy system', fields: ['features not moved yet'] },
          { id: 'new', x: 540, y: 190, w: 200, title: 'New system', fields: ['features already moved'] }
        ],
        edges: [
          { id: 'a', from: 'client', to: 'facade', type: 'dep' },
          { id: 'b', from: 'facade', to: 'legacy', type: 'dep', label: 'the rest' },
          { id: 'c', from: 'facade', to: 'new', type: 'dep', label: 'moved' },
          { id: 'd', from: 'legacy', to: 'new', type: 'dep', label: 'sync data', labelDx: 40 }
        ],
        notes: [{ x: 20, y: 250, w: 420, text: 'over time the lower arrow grows and the upper one disappears' }]
      },
      map: [['client', 'Client', 'Browser, mobile app'], ['facade', 'Fa\u00E7ade', 'YARP proxy with a routing table'], ['legacy', 'Legacy system', 'ASP.NET monolith'], ['new', 'New system', 'catalog-, orders- and invoices-service']]
    },
    labIntro: 'Pick a feature and <b>send a request</b>: the monolith answers. Then <b>move</b> the feature and send it again. Give the new version a <b>bug</b> and see how quickly you can go back. Move all three to retire the monolith.',
    uml: {
      width: 900, height: 330,
      nodes: [
        { id: 'client', x: 20, y: 130, w: 150, kind: 'actor', title: 'Browser' },
        { id: 'proxy', x: 240, y: 95, w: 240, stereo: 'YARP', title: 'ShopProxy', fields: ['- routes: RouteConfig[]'], methods: ['+ MapReverseProxy()'] },
        { id: 'mono', x: 610, y: 10, w: 270, stereo: 'legacy', title: 'Monolith', fields: ['ShopDb (one database)'] },
        { id: 'catalog', x: 610, y: 105, w: 270, title: 'catalog-service', fields: ['CatalogDb'] },
        { id: 'orders', x: 610, y: 180, w: 270, title: 'orders-service', fields: ['OrdersDb'] },
        { id: 'invoices', x: 610, y: 255, w: 270, title: 'invoices-service', fields: ['InvoicesDb'] }
      ],
      edges: [
        { id: 'e-in', from: 'client', to: 'proxy', type: 'dep' },
        { id: 'e-mono', from: 'proxy', to: 'mono', type: 'dep' },
        { id: 'e-catalog', from: 'proxy', to: 'catalog', type: 'dep' },
        { id: 'e-orders', from: 'proxy', to: 'orders', type: 'dep' },
        { id: 'e-invoices', from: 'proxy', to: 'invoices', type: 'dep' }
      ]
    },
    umlHighlight: st => ({ dim: KEYS.filter(k => !st.on[k]).concat(st.retired ? ['mono'] : []) }),
    initState: fresh,
    layoutStates: [
      Object.assign(fresh(), { on: { catalog: true, orders: false, invoices: false }, last: 'ok' }),
      Object.assign(fresh(), { on: { catalog: true, orders: true, invoices: true }, retired: true })
    ],
    code: st => {
      const route = k => `    Route("${k}", "/${k}/{**rest}", to: ${st.on[k] ? `"${F[k].svc}"), // moved` : '"monolith"),'} // @r-${k}`;
      return `
// Program.cs of the proxy in front of the shop
RouteConfig[] routes = // @routes
[
${KEYS.map(route).join('\n')}${st.retired ? '' : `
    Route("rest", "/{**rest}", to: "monolith") with { Order = 1000 } // everything else, tried last // @rest`}
];
ClusterConfig[] clusters = // where each name lives // @clusters
[${st.retired ? '' : `
    Cluster("monolith", "https://legacy.internal"), // @mono`}
    Cluster("catalog-service", "https://catalog.internal"), // @c-catalog
    Cluster("orders-service", "https://orders.internal"), // @c-orders
    Cluster("invoices-service", "https://invoices.internal") // @c-invoices
];

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddReverseProxy().LoadFromMemory(routes, clusters); // @load
var app = builder.Build();
app.MapReverseProxy(); // match the path, forward the request // @forward
app.Run();

static RouteConfig Route(string id, string path, string to) =>
    new() { RouteId = id, ClusterId = to, Match = new RouteMatch { Path = path } };

static ClusterConfig Cluster(string id, string address) => new()
{
    ClusterId = id,
    Destinations = new Dictionary<string, DestinationConfig> { ["main"] = new() { Address = address } }
};`;
    },
    runtime: st => {
      const objs = [
        { id: 'user', x: 10, y: 120, w: 140, label: ': Browser', sub: st.last === 'ok' ? '200 OK' : st.last === 'err' ? '500 error' : 'same addresses', cls: st.last === 'ok' ? 'active' : st.last === 'err' ? 'err' : '' },
        { id: 'proxy', x: 220, y: 120, w: 170, label: ': ShopProxy', sub: `${moved(st)} of 3 moved`, cls: 'core' }
      ];
      const links = [{ id: 'l-in', from: 'user', to: 'proxy', type: 'dep' }];
      KEYS.forEach((k, i) => {
        const y = 40 + i * 82;
        objs.push({ id: 'o-' + k, x: 465, y, w: 130, label: F[k].label, sub: st.retired ? 'deleted' : st.on[k] ? 'old code, unused' : 'serving', cls: st.on[k] ? 'ghost' : '' });
        objs.push({ id: 'n-' + k, x: 640, y, w: 140, label: F[k].label, sub: st.on[k] ? (st.bug && st.sel === k ? 'serving, with a bug' : 'serving') : 'not built yet', cls: st.on[k] ? (st.bug && st.sel === k ? 'err' : 'active') : 'ghost' });
        // Moved routes pass above the old box to reach the new column.
        links.push(st.on[k]
          ? { id: 'l-' + k, from: 'proxy', to: 'n-' + k, type: 'dep', via: [[428, 146], [428, y - 7], [710, y - 7]] }
          : { id: 'l-' + k, from: 'proxy', to: 'o-' + k, type: 'dep' });
      });
      return { width: 790, height: 290, objects: objs, links,
        frames: [{ x: 445, y: 5, w: 165, h: 275, label: st.retired ? 'monolith (retired)' : 'monolith' }, { x: 625, y: 5, w: 160, h: 275, label: 'new services' }] };
    },
    controls: api => {
      const seg = (attr, label, opts, fn) => h('div', { class: 'ctl' }, h('span', null, label),
        h('div', { class: 'seg', role: 'radiogroup', 'aria-label': label }, ...opts.map(([k, l]) => h('button', { class: 'seg-btn', [attr]: k, role: 'radio', onclick: () => api.run(s => fn(s, k)) }, l))));
      return h('div', { class: 'ctl-row' },
        seg('data-f', 'Feature', KEYS.map(k => [k, F[k].label]), (s, k) => { s.sel = k; s.last = ''; }),
        seg('data-b', 'Its new version', [['ok', 'Works'], ['bug', 'Has a bug']], (s, k) => { s.bug = k === 'bug'; s.last = ''; }),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('send') }, 'Send a request'),
          h('button', { class: 'btn', onclick: () => api.run('move') }, 'Move the feature'),
          h('button', { class: 'btn', onclick: () => api.run('back') }, 'Switch back'),
          h('button', { class: 'btn', onclick: () => api.run('retire') }, 'Retire the monolith'),
          h('button', { class: 'btn', onclick: () => api.run(s => Object.assign(s, fresh())) }, 'Start over')));
    },
    updateControls: (root, st) => {
      const mark = (sel, val) => root.querySelectorAll(`[${sel}]`).forEach(b => { const on = b.getAttribute(sel) === val; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      mark('data-f', st.sel); mark('data-b', st.bug ? 'bug' : 'ok');
    },
    actions: {
      send: st => {
        const k = st.sel, f = F[k], isNew = st.on[k], bad = isNew && st.bug;
        const target = (isNew ? 'n-' : 'o-') + k, node = isNew ? k : 'mono';
        return [
          { text: `The browser asks for <code>${f.path}</code>. It knows only the proxy, and that address never changes.`, lines: ['forward'], uml: { nodes: ['client', 'proxy'], edges: ['e-in'] }, rt: { objects: ['user', 'proxy'], links: ['l-in'] }, msg: { from: 'user', to: 'proxy', label: 'GET ' + f.path }, after: x => { x.last = ''; } },
          { text: isNew ? `The route for <code>/${k}</code> points to <b>${f.svc}</b>, so the request goes to the new service.` : `The route for <code>/${k}</code> still points to the <b>monolith</b>. The old code answers, exactly as it did before the proxy existed.`, lines: ['r-' + k, isNew ? 'c-' + k : 'mono'], uml: { nodes: ['proxy', node], edges: ['e-' + node] }, rt: { objects: [target], links: ['l-' + k] }, msg: { from: 'proxy', to: target, label: 'forward' } },
          bad ? { text: `The new version has a bug and answers <b>500</b>. Only ${f.label} is affected. Press <b>Switch back</b>: the old code is still there.`, lines: ['r-' + k], uml: { nodes: [node] }, rt: { objects: [target, 'user'] }, msg: { kind: 'err', from: 'proxy', to: 'user', label: '500' }, after: x => { x.last = 'err'; }, log: { text: `GET ${f.path} \u2192 ${f.svc} \u2192 500`, kind: 'err' } }
            : { text: 'The answer travels back through the proxy. The user cannot tell which system produced it.', lines: ['forward'], uml: { nodes: ['client'] }, rt: { objects: ['user'] }, msg: { kind: 'return', from: 'proxy', to: 'user', label: '200' }, after: x => { x.last = 'ok'; }, log: { text: `GET ${f.path} \u2192 ${isNew ? f.svc : 'monolith'} \u2192 200`, kind: 'ok' } }
        ];
      },
      move: st => {
        const k = st.sel, f = F[k];
        if (st.on[k]) return [{ text: `${f.label} has already moved. Choose another feature.`, lines: ['r-' + k], rt: { objects: ['n-' + k] } }];
        return [
          { text: `Build <b>${f.svc}</b> next to the monolith. It is deployed, but no user reaches it yet, so it can be tested in production without risk.`, lines: ['c-' + k], uml: { nodes: [k] }, rt: { objects: ['n-' + k] } },
          { text: `Copy the ${f.label.toLowerCase()} data into its own database and keep it in sync, for example with change data capture. This code is temporary.`, lines: ['c-' + k], uml: { nodes: ['mono', k] }, rt: { objects: ['o-' + k, 'n-' + k] }, msg: { from: 'o-' + k, to: 'n-' + k, label: 'copy data' } },
          { text: `Switch <b>one route</b>. From now on ${f.label} is served by the new service. The old code stays where it is, in case you need it.`, lines: ['r-' + k], uml: { nodes: ['proxy', k], edges: ['e-' + k] }, rt: { objects: ['proxy', 'n-' + k], links: ['l-' + k] }, after: x => { x.on[k] = true; x.last = ''; }, log: { text: `Route /${k} \u2192 ${f.svc}`, kind: 'info' } }
        ];
      },
      back: st => {
        const k = st.sel, f = F[k];
        if (!st.on[k]) return [{ text: `${f.label} is still served by the monolith, so there is nothing to switch back.`, lines: ['r-' + k], rt: { objects: ['o-' + k] } }];
        if (st.retired) return [{ text: 'The monolith is gone, so there is no way back. That is why it is retired only when the new services have proved themselves.', lines: ['r-' + k], rt: { objects: ['n-' + k] }, log: { text: 'No legacy system to switch back to', kind: 'warn' } }];
        return [{ text: `Change the route back. ${f.label} is served by the old code again within seconds, without a deployment of either system. Orders or changes that the new service accepted in the meantime must be copied back: the data needs a way back too.`, lines: ['r-' + k], uml: { nodes: ['proxy', 'mono'], edges: ['e-mono'] }, rt: { objects: ['proxy', 'o-' + k], links: ['l-' + k] }, after: x => { x.on[k] = false; x.last = ''; }, log: { text: `Route /${k} \u2192 monolith (switched back)`, kind: 'warn' } }];
      },
      retire: st => {
        if (st.retired) return [{ text: 'The monolith is already retired. The migration is finished.', lines: ['routes'], rt: { objects: ['proxy'] } }];
        const left = KEYS.filter(k => !st.on[k]);
        if (left.length) return [{ text: `Not yet: ${left.map(k => F[k].label).join(' and ')} still ${left.length === 1 ? 'depends' : 'depend'} on the monolith. The last features are often the hardest, and a migration that stops here leaves you with two systems.`, lines: left.map(k => 'r-' + k), uml: { nodes: ['mono'] }, rt: { objects: left.map(k => 'o-' + k) }, log: { text: `${left.length} feature(s) left in the monolith`, kind: 'warn' } }];
        return [
          { text: 'No feature route points to the monolith any more. First watch the catch-all route: does anything still arrive there, such as an old report or a nightly job?', lines: ['rest', 'mono'], uml: { nodes: ['proxy', 'mono'], edges: ['e-mono'] }, rt: { objects: ['proxy'] } },
          { text: 'Nothing does. Remove the route, stop the data synchronization and switch the monolith off. The fig stands on its own. The proxy can go too, or stay as an <a href="#/microservices/api-gateway">API gateway</a>.', lines: ['routes', 'clusters'], uml: { nodes: KEYS, edges: KEYS.map(k => 'e-' + k) }, rt: { objects: KEYS.map(k => 'n-' + k) }, after: x => { x.retired = true; x.last = ''; }, log: { text: 'Monolith retired', kind: 'ok' } }
        ];
      }
    },
    quiz: [
      { q: 'What does the fa\u00E7ade do on the first day of the migration?', options: ['It forwards every request to the legacy system', 'It rejects requests for old features', 'It copies the whole database to the new system', 'It sends half of the traffic to each system'], answer: 0, explain: 'At first nothing changes for anyone. That makes installing the fa\u00E7ade a small, safe step of its own.' },
      { q: 'Why is this safer than a big-bang rewrite?', options: ['The new code needs no tests', 'Both systems share the same code', 'Each step is small and can be undone', 'The legacy system can be switched off first'], answer: 2, explain: 'A problem affects one feature, and switching its route back repairs it.' },
      { q: 'The new orders service has a serious bug an hour after the switch. What do you do first?', options: ['Fix the bug directly in production', 'Point the route back to the monolith', 'Shut down the proxy until it is fixed', 'Restore the monolith from a backup'], answer: 1, explain: 'The old code is still running. Restore the service for users first, then fix the bug in peace.' },
      { q: 'What is usually the hardest part?', options: ['Writing the routing table', 'Choosing new URLs for the clients', 'Installing the reverse proxy', 'Sharing data while both systems run'], answer: 3, explain: 'Both sides need some of the same data, so it needs one owner and temporary synchronization.' },
      { q: 'When is a Strangler Fig the wrong choice?', options: ['When the system must stay online', 'When the system is small and easy to replace', 'When features have separate URLs', 'When the business keeps asking for changes'], answer: 1, explain: 'For a small system, the fa\u00E7ade and the synchronization cost more than a direct replacement.' },
      { q: 'What is the typical way this pattern fails?', options: ['The migration stops halfway and both systems stay', 'The proxy runs out of routes', 'Clients refuse to use the new addresses', 'The new services become faster than the old ones'], answer: 0, explain: 'The easy features move and the hard ones never do. Plan and fund the last steps too.' }
    ]
  });
})();
