/* "The big picture" figures for architectural patterns: hand-drawn SVG overviews
   (concentric circles, hexagons, layer stacks ...). Elements with a key are clickable
   and show an explanation below the figure. */
window.DPS = window.DPS || {};
(function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" class="ft${o.cls ? ' ' + o.cls : ''}" text-anchor="${o.a || 'middle'}">${esc(t)}</text>`;
  const ring = (k, cx, cy, r, c) => `<circle data-k="${k}" class="fs ${c}" cx="${cx}" cy="${cy}" r="${r}"/>`;
  function box(k, x, y, w, h, c, title, sub, o = {}) {
    const ty = sub ? y + h / 2 - 3 : y + h / 2 + 5;
    return `<g${k ? ` data-k="${k}"` : ''}><rect class="fs ${c}${o.dash ? ' fdash' : ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx == null ? 10 : o.rx}"/>` +
      (o.stereo ? T(x + w / 2, y + 15, o.stereo, { cls: 'fsm' }) : '') +
      T(x + w / 2, o.stereo ? ty + 6 : ty, title, { cls: 'fbold' }) + (sub ? T(x + w / 2, (o.stereo ? ty + 6 : ty) + 17, sub, { cls: 'fsm' }) : '') + '</g>';
  }
  function arrow(x1, y1, x2, y2, o = {}) {
    let s = `<line class="fa${o.dash ? ' fdash' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#@ah)"${o.both ? ' marker-start="url(#@ahs)"' : ''}/>`;
    if (o.label) s += T(o.lx != null ? o.lx : (x1 + x2) / 2, o.ly != null ? o.ly : (y1 + y2) / 2 - 6, o.label, { cls: 'fsm flab', a: o.la });
    return s;
  }
  const path = (d, o = {}) => `<path class="fa${o.dash ? ' fdash' : ''}" d="${d}" fill="none" marker-end="url(#@ah)"/>` + (o.label ? T(o.lx, o.ly, o.label, { cls: 'fsm flab', a: o.la }) : '');
  function hexPts(cx, cy, r) {
    return [0, 60, 120, 180, 240, 300].map(a => { const t = a * Math.PI / 180; return `${(cx + r * Math.cos(t)).toFixed(1)},${(cy + r * Math.sin(t)).toFixed(1)}`; }).join(' ');
  }
  const hex = (k, cx, cy, r, c) => `<polygon data-k="${k}" class="fs ${c}" points="${hexPts(cx, cy, r)}"/>`;

  /* ---------- Clean / Onion ---------- */
  const cleanRings = (() => {
    const cx = 240, cy = 242;
    return ring('fw', cx, cy, 225, 'c-blue') + ring('ad', cx, cy, 170, 'c-green') + ring('uc', cx, cy, 115, 'c-rose') + ring('en', cx, cy, 60, 'c-amber') +
      T(cx, cy - 201, 'Frameworks & Drivers', { cls: 'fbold' }) + T(cx, cy - 146, 'Interface Adapters', { cls: 'fbold' }) +
      T(cx, cy - 93, 'Use Cases', { cls: 'fbold' }) + T(cx, cy + 5, 'Entities', { cls: 'fbold' }) +
      T(cx - 197, cy + 4, 'Web', { cls: 'fsm' }) + T(cx + 197, cy + 4, 'DB', { cls: 'fsm' }) + T(cx, cy + 205, 'UI', { cls: 'fsm' }) +
      T(cx - 144, cy - 135, 'Devices', { cls: 'fsm' }) + T(cx + 144, cy - 135, 'External', { cls: 'fsm' }) +
      T(cx - 97, cy - 96, 'Controllers', { cls: 'fsm' }) + T(cx + 97, cy - 96, 'Presenters', { cls: 'fsm' }) + T(cx, cy + 148, 'Gateways', { cls: 'fsm' }) +
      T(cx, cy + 24, 'business rules', { cls: 'fsm' }) +
      arrow(cx + 158, cy + 158, cx + 46, cy + 46, { label: '' }) + T(478, 478, 'dependencies point inward only', { cls: 'fsm flab', a: 'end' });
  })();
  const cleanCross = (() => {
    return '<g transform="translate(-530,0)">' +
      `<g data-k="cross">` + T(655, 28, 'Crossing a boundary', { cls: 'fbold' }) + '</g>' +
      box('ctrl', 555, 42, 200, 44, 'c-green', 'Controller') +
      arrow(655, 86, 655, 110, { label: 'calls', lx: 663, ly: 102, la: 'start' }) +
      box('inport', 555, 110, 200, 50, 'c-rose', 'IPlaceOrder', null, { stereo: '\u00ABinput port\u00BB' }) +
      arrow(655, 184, 655, 162, { dash: true, label: 'implements', lx: 663, ly: 177, la: 'start' }) +
      box('interactor', 555, 184, 200, 44, 'c-rose', 'PlaceOrderInteractor') +
      arrow(655, 228, 655, 252, { label: 'calls', lx: 663, ly: 244, la: 'start' }) +
      box('outport', 555, 252, 200, 50, 'c-rose', 'IOrderPresenter', null, { stereo: '\u00ABoutput port\u00BB' }) +
      arrow(655, 326, 655, 304, { dash: true, label: 'implements', lx: 663, ly: 319, la: 'start' }) +
      box('pres', 555, 326, 200, 44, 'c-green', 'Presenter') +
      T(655, 398, 'flow of control crosses the boundary;', { cls: 'fsm' }) + T(655, 414, 'source dependencies still point inward', { cls: 'fsm' }) + '</g>';
  })();
  const onion = (() => {
    const cx = 220, cy = 222;
    return ring('infra', cx, cy, 205, 'c-blue') + ring('app', cx, cy, 150, 'c-green') + ring('dsvc', cx, cy, 98, 'c-rose') + ring('dm', cx, cy, 48, 'c-amber') +
      T(cx, cy - 181, 'Infrastructure \u00B7 UI \u00B7 Tests', { cls: 'fbold' }) + T(cx, cy - 128, 'Application Services', { cls: 'fbold' }) +
      T(cx, cy - 78, 'Domain Services', { cls: 'fbold' }) + T(cx, cy - 2, 'Domain', { cls: 'fbold' }) + T(cx, cy + 15, 'Model', { cls: 'fbold' }) +
      T(cx - 178, cy + 4, 'EF Core', { cls: 'fsm' }) + T(cx + 178, cy + 4, 'Web API', { cls: 'fsm' }) + T(cx, cy + 184, 'xUnit tests', { cls: 'fsm' }) +
      `<g data-k="map">` + T(470, 50, 'Same idea, different names', { cls: 'fbold', a: 'start' }) +
      T(470, 84, 'Onion (Palermo, 2008)', { cls: 'fsm fmuted', a: 'start' }) + T(640, 84, 'Clean (Martin, 2012)', { cls: 'fsm fmuted', a: 'start' }) +
      T(470, 112, 'Domain Model', { a: 'start' }) + T(640, 112, 'Entities', { a: 'start' }) +
      T(470, 140, 'Domain Services', { a: 'start' }) + T(640, 140, 'Entities / Use Cases', { a: 'start' }) +
      T(470, 168, 'Application Services', { a: 'start' }) + T(640, 168, 'Use Cases', { a: 'start' }) +
      T(470, 196, 'Infrastructure, UI, Tests', { a: 'start' }) + T(640, 196, 'Adapters + Drivers', { a: 'start' }) + '</g>' +
      T(470, 250, 'Hexagonal (Cockburn, 2005) draws the', { cls: 'fsm', a: 'start' }) + T(470, 268, 'same rule as a hexagon with ports.', { cls: 'fsm', a: 'start' }) +
      T(470, 300, 'All three: the domain is in the center', { cls: 'fsm', a: 'start' }) + T(470, 318, 'and knows nothing about the outside.', { cls: 'fsm', a: 'start' });
  })();
  const solution =
    box('web', 40, 36, 210, 58, 'c-blue', 'Shop.Web', 'endpoints, Program.cs') +
    box('infra', 40, 196, 210, 58, 'c-blue', 'Shop.Infrastructure', 'EF Core, email, files') +
    box('app', 320, 116, 200, 58, 'c-rose', 'Shop.Application', 'use cases, interfaces') +
    box('dom', 590, 116, 170, 58, 'c-amber', 'Shop.Domain', 'entities, rules') +
    arrow(250, 74, 320, 132, { label: 'references', lx: 300, ly: 92 }) +
    arrow(145, 94, 145, 196, { label: 'composition root', lx: 155, ly: 150, la: 'start' }) +
    arrow(250, 220, 320, 160, { label: 'implements', lx: 300, ly: 214 }) +
    arrow(520, 145, 590, 145, { label: 'references' }) +
    T(400, 290, 'Arrows are project references. Shop.Domain references nothing; Infrastructure implements the', { cls: 'fsm fmuted' }) +
    T(400, 306, 'interfaces declared in Application, and only the Web project (the composition root) sees both.', { cls: 'fsm fmuted' });

  /* ---------- Hexagonal ---------- */
  const hexa = (() => {
    const cx = 400, cy = 236;
    const port = (k, x, y, t) => box(k, x - 64, y - 17, 128, 34, 'c-rose', t, null, { rx: 6 });
    return hex('app', cx, cy, 170, 'c-green') + hex('dom', cx, cy, 70, 'c-amber') +
      T(cx, cy - 112, 'Application core', { cls: 'fbold' }) + T(cx, cy - 94, 'use cases', { cls: 'fsm' }) +
      T(cx, cy - 2, 'Domain', { cls: 'fbold' }) + T(cx, cy + 15, 'model', { cls: 'fbold' }) +
      port('pin', cx - 127, cy - 74, 'IPlaceOrder') + port('pin2', cx - 127, cy + 74, 'IGetOrders') +
      port('pout', cx + 127, cy - 74, 'IOrderRepository') + port('pout2', cx + 127, cy + 74, 'IPaymentGateway') +
      `<g data-k="driving">` + T(95, 70, 'Driving side', { cls: 'fbold' }) + T(95, 87, '(primary adapters)', { cls: 'fsm' }) + '</g>' +
      `<g data-k="driven">` + T(700, 70, 'Driven side', { cls: 'fbold' }) + T(700, 87, '(secondary adapters)', { cls: 'fsm' }) + '</g>' +
      box('rest', 20, cy - 102, 150, 56, 'c-blue', 'REST controller', 'driving adapter') +
      box('tests', 20, cy + 46, 150, 56, 'c-blue', 'xUnit tests / CLI', 'driving adapter') +
      box('ef', 630, cy - 102, 150, 56, 'c-blue', 'EF Core repository', 'driven adapter') +
      box('stripe', 630, cy + 46, 150, 56, 'c-blue', 'Stripe adapter', 'driven adapter') +
      arrow(170, cy - 74, cx - 191, cy - 74, { label: 'calls' }) + arrow(170, cy + 74, cx - 191, cy + 74, { label: 'calls' }) +
      arrow(630, cy - 74, cx + 191, cy - 74, { dash: true, label: 'implements', lx: 705, ly: cy - 112 }) + arrow(630, cy + 74, cx + 191, cy + 74, { dash: true, label: 'implements', lx: 705, ly: cy + 118 }) +
      T(cx, 440, 'Every arrow points into the hexagon: the core defines the ports, the outside adapts to them.', { cls: 'fsm fmuted' });
  })();

  /* ---------- Layered ---------- */
  const layered =
    box('pres', 40, 26, 420, 58, 'c-blue', 'Presentation', 'Razor pages, controllers, view models') +
    box('appl', 40, 110, 420, 58, 'c-green', 'Application', 'use cases, transactions, DTOs') +
    box('dom', 40, 194, 420, 58, 'c-rose', 'Domain (business logic)', 'entities, business rules') +
    box('data', 40, 278, 420, 58, 'c-amber', 'Data access / Infrastructure', 'EF Core, files, external APIs') +
    box('db', 190, 362, 120, 44, 'c-neutral', 'Database', null, { rx: 22 }) +
    arrow(250, 84, 250, 110) + arrow(250, 168, 250, 194) + arrow(250, 252, 250, 278) + arrow(250, 336, 250, 362) +
    `<g data-k="relaxed">` + path('M460,55 C540,55 540,307 460,307', { dash: true }) + T(526, 190, 'relaxed:', { cls: 'fsm flab', a: 'start' }) + T(526, 206, 'may skip', { cls: 'fsm flab', a: 'start' }) + '</g>' +
    `<g data-k="trad">` + T(660, 30, 'Traditional', { cls: 'fbold' }) + '</g>' +
    box('t-dom', 570, 42, 180, 40, 'c-rose', 'Domain') + arrow(660, 82, 660, 112) + box('t-dal', 570, 112, 180, 40, 'c-amber', 'Data access') +
    T(660, 172, 'the domain depends on SQL details', { cls: 'fsm fmuted' }) +
    `<g data-k="inv">` + T(660, 218, 'Inverted (DIP)', { cls: 'fbold' }) + '</g>' +
    box('i-dom', 570, 230, 180, 62, 'c-rose', 'Domain', 'owns IOrderRepository') + arrow(660, 342, 660, 294, { dash: true, label: 'implements', lx: 668, ly: 324, la: 'start' }) + box('i-dal', 570, 342, 180, 40, 'c-amber', 'Data access') +
    T(660, 402, 'the step towards Clean / Hexagonal', { cls: 'fsm fmuted' });

  /* ---------- Vertical slice ---------- */
  const vslice = (() => {
    const rows = [['Endpoint / UI', 'ui'], ['Handler / logic', 'logic'], ['Data access', 'data']];
    const cols = [['Place order', ['POST /orders', 'PlaceOrderHandler', 'EF Core insert']], ['Cancel order', ['POST \u2026/cancel', 'CancelOrderHandler', 'EF Core update']], ['Get order', ['GET /orders/{id}', 'GetOrderQuery', 'Dapper SQL view']], ['Ship order', ['POST \u2026/ship', 'ShipOrderHandler', 'EF Core + outbox']]];
    let s = '';
    rows.forEach(([r], i) => { s += T(150, 92 + i * 80, r, { cls: 'fbold', a: 'end' }); });
    cols.forEach(([c, cells], j) => {
      const x = 170 + j * 150;
      s += T(x + 70, 44, c, { cls: 'fbold' });
      cells.forEach((t, i) => { s += box(null, x, 64 + i * 80, 140, 52, 'c-neutral', t); });
    });
    s += `<rect data-k="layer" class="fsel layer" x="162" y="138" width="600" height="68" rx="12"/>`;
    s += `<rect data-k="slice" class="fsel slice" x="164" y="26" width="152" height="268" rx="14"/>`;
    s += `<g data-k="layer">` + box(null, 170, 320, 270, 36, 'c-blue', 'A layer: one concern, all features', null, { dash: true }) + '</g>';
    s += `<g data-k="slice">` + box(null, 470, 320, 290, 36, 'c-rose', 'A slice: one feature, top to bottom') + '</g>';
    return s;
  })();

  /* ---------- MVC / MVP / MVVM ---------- */
  const presCompare = (() => {
    const col = (k, x, title) => `<rect data-k="${k}" class="fsel col" x="${x}" y="8" width="244" height="330" rx="14"/>` + T(x + 122, 34, title, { cls: 'fbold' });
    let s = col('mvc', 6, 'MVC') + col('mvp', 268, 'MVP') + col('mvvm', 530, 'MVVM');
    // MVC triangle
    s += box('m-model', 78, 52, 100, 40, 'c-amber', 'Model') + box('m-view', 18, 190, 100, 40, 'c-blue', 'View') + box('m-ctrl', 138, 190, 100, 40, 'c-green', 'Controller');
    s += arrow(118, 214, 138, 214) + T(128, 250, 'input', { cls: 'fsm flab' });
    s += arrow(188, 190, 158, 92, { label: 'updates', lx: 202, ly: 140, la: 'start' }) + arrow(98, 92, 68, 190, { dash: true, label: 'notifies', lx: 70, ly: 140, la: 'end' });
    s += T(128, 290, 'Controller handles input', { cls: 'fsm' }) + T(128, 306, 'and picks the view.', { cls: 'fsm' });
    // MVP vertical
    s += box('p-view', 330, 52, 120, 40, 'c-blue', 'View', null) + box('p-pres', 330, 132, 120, 40, 'c-green', 'Presenter') + box('p-model', 330, 212, 120, 40, 'c-amber', 'Model');
    s += arrow(370, 92, 370, 132, { label: 'events', lx: 362, ly: 116, la: 'end' }) + arrow(410, 132, 410, 92, { label: 'IView', lx: 418, ly: 116, la: 'start' }) + arrow(390, 172, 390, 212);
    s += T(390, 290, 'Passive view: the presenter', { cls: 'fsm' }) + T(390, 306, 'updates it through IView.', { cls: 'fsm' });
    // MVVM vertical
    s += box('v-view', 592, 52, 120, 40, 'c-blue', 'View') + box('v-vm', 592, 132, 120, 40, 'c-green', 'ViewModel') + box('v-model', 592, 212, 120, 40, 'c-amber', 'Model');
    s += arrow(652, 94, 652, 130, { both: true, label: 'binding', lx: 660, ly: 116, la: 'start' }) + arrow(652, 172, 652, 212);
    s += T(652, 290, 'View binds to properties', { cls: 'fsm' }) + T(652, 306, 'and commands; no code-behind.', { cls: 'fsm' });
    return s;
  })();
  const webMvc =
    box('browser', 10, 60, 105, 44, 'c-neutral', 'Browser') + box('routing', 140, 60, 105, 44, 'c-neutral', 'Routing') +
    box('ctrl', 270, 60, 115, 44, 'c-green', 'Controller') + box('model', 410, 60, 105, 44, 'c-amber', 'Model') +
    box('view', 540, 60, 105, 44, 'c-blue', 'Razor view') + box('html', 670, 60, 100, 44, 'c-neutral', 'HTML') +
    arrow(115, 82, 140, 82) + arrow(245, 82, 270, 82) + arrow(385, 76, 410, 76) + arrow(410, 90, 385, 90, { dash: true }) +
    path('M327,104 C327,150 592,150 592,104', { label: 'View(model)', lx: 460, ly: 156 }) + arrow(645, 82, 670, 82) +
    path('M720,104 C720,230 62,230 62,104', { label: 'HTML response', lx: 390, ly: 222 }) +
    T(390, 30, 'One request in ASP.NET Core MVC', { cls: 'fbold' });

  /* ---------- CQRS ---------- */
  const cqrs =
    box('ui', 16, 150, 120, 64, 'c-neutral', 'UI / client') +
    `<g data-k="write">` + T(200, 30, 'Write side', { cls: 'fbold', a: 'start' }) + '</g>' +
    `<g data-k="read">` + T(200, 252, 'Read side', { cls: 'fbold', a: 'start' }) + '</g>' +
    box('cmdh', 190, 42, 170, 56, 'c-green', 'Command handler', 'PlaceOrderHandler') +
    box('wm', 390, 42, 170, 56, 'c-rose', 'Write model', 'domain + rules') +
    box('wdb', 590, 42, 170, 56, 'c-amber', 'Write store', 'normalized') +
    box('qh', 190, 266, 170, 56, 'c-green', 'Query handler', 'GetOrdersQuery') +
    box('rm', 390, 266, 170, 56, 'c-blue', 'Read model', 'DTOs, no rules') +
    box('rdb', 590, 266, 170, 56, 'c-amber', 'Read store', 'denormalized view') +
    path('M76,150 C76,70 120,70 190,70', { label: 'command', lx: 112, ly: 66 }) + arrow(360, 70, 390, 70) + arrow(560, 70, 590, 70) +
    path('M190,294 C110,294 76,270 76,216', { label: 'query \u2192 DTOs', lx: 120, ly: 316 }) + arrow(390, 294, 360, 294) + arrow(590, 294, 560, 294) +
    `<g data-k="sync">` + arrow(675, 98, 675, 266, { dash: true }) + T(685, 172, 'events /', { cls: 'fsm flab', a: 'start' }) + T(685, 188, 'projection', { cls: 'fsm flab', a: 'start' }) + T(685, 204, '(eventual)', { cls: 'fsm flab', a: 'start' }) + '</g>' +
    T(390, 360, 'Commands change state and return little; queries return data and change nothing.', { cls: 'fsm fmuted' });

  /* ---------- Event sourcing ---------- */
  const es = (() => {
    const ev = [['1', 'OrderPlaced'], ['2', 'ItemAdded'], ['3', 'ItemAdded'], ['4', 'OrderPaid'], ['5', 'OrderShipped']];
    let s = `<g data-k="stream">` + T(20, 30, 'Stream order-42 (append only)', { cls: 'fbold', a: 'start' }) + '</g>';
    ev.forEach(([n, t], i) => { s += box('ev', 20 + i * 150, 44, 140, 50, i === 4 ? 'c-rose' : 'c-amber', t, `#${n}`); });
    s += arrow(20, 112, 770, 112, { label: 'time \u2192 new events are appended, never changed', lx: 395, ly: 130 });
    s += `<g data-k="snap"><line class="fa fdash" x1="465" y1="38" x2="465" y2="102"/>` + T(465, 152, 'snapshot (optional)', { cls: 'fsm flab' }) + '</g>';
    s += path('M120,140 C120,190 160,200 160,220', { label: 'replay: Apply(e) for each', lx: 168, ly: 196, la: 'start' });
    s += box('state', 40, 222, 240, 64, 'c-rose', 'Current state (aggregate)', 'Order 42: Shipped, 2 items');
    s += path('M560,140 C560,190 520,200 520,222', { label: 'projections', lx: 570, ly: 196, la: 'start' });
    s += box('proj', 430, 222, 180, 56, 'c-green', 'Projector', 'handles each event');
    s += box('rm1', 640, 200, 130, 44, 'c-blue', 'Order list') + box('rm1', 640, 262, 130, 44, 'c-blue', 'Sales report');
    s += arrow(610, 240, 640, 222) + arrow(610, 260, 640, 284);
    s += T(395, 336, 'The events are the source of truth; state and read models are derived and can be rebuilt.', { cls: 'fsm fmuted' });
    return s;
  })();

  /* ---------- Repository ---------- */
  const repo =
    `<line class="fbound" x1="395" y1="14" x2="395" y2="240"/>` +
    `<g data-k="inner">` + T(200, 30, 'Domain / Application', { cls: 'fbold' }) + '</g>' + `<g data-k="outer">` + T(590, 30, 'Infrastructure', { cls: 'fbold' }) + '</g>' +
    box('svc', 20, 60, 160, 56, 'c-green', 'OrderService', 'use case') +
    box('iface', 210, 54, 170, 68, 'c-rose', 'IOrderRepository', 'Add, GetById, \u2026', { stereo: '\u00ABinterface\u00BB' }) +
    box('ef', 420, 54, 200, 56, 'c-amber', 'EfOrderRepository', 'production') +
    box('mem', 420, 160, 200, 56, 'c-neutral', 'InMemoryOrderRepository', 'unit tests') +
    box('ctx', 645, 54, 125, 56, 'c-blue', 'DbContext', 'EF Core') +
    box('sql', 645, 160, 125, 56, 'c-blue', 'SQL Server', null, { rx: 22 }) +
    arrow(180, 88, 210, 88) + arrow(420, 82, 380, 82, { dash: true, label: 'implements', lx: 400, ly: 140 }) +
    path('M420,188 C395,188 360,160 330,122', { dash: true }) + arrow(620, 82, 645, 82) + arrow(707, 110, 707, 160) +
    T(395, 270, 'The interface lives with the domain; implementations live outside and can be swapped.', { cls: 'fsm fmuted' });

  const presParts = {
    mvc: ['MVC', 'MVC (Trygve Reenskaug, Smalltalk-79): the controller receives input, updates the model and chooses what to show. On the web, each request goes to a controller action.'],
    mvp: ['MVP', 'MVP: the view is passive and only raises events. The presenter reacts, talks to the model and updates the view through an IView interface, which makes it testable without UI.'],
    mvvm: ['MVVM', 'MVVM (John Gossman, WPF 2005): the view binds declaratively to ViewModel properties and commands. Change notifications (INotifyPropertyChanged) keep them in sync.'],
    'm-model': 'Model: data and business rules, independent of the UI.', 'm-view': 'View: renders the model.', 'm-ctrl': 'Controller: handles input, updates the model, selects the view.',
    'p-view': 'View: implements IView, forwards user events, contains no logic.', 'p-pres': 'Presenter: all presentation logic; calls IView to update the screen.', 'p-model': 'Model: data and business rules.',
    'v-view': 'View: XAML with bindings; little or no code-behind.', 'v-vm': 'ViewModel: state and commands for the view; raises PropertyChanged; unit-testable.', 'v-model': 'Model: data and business rules.'
  };
  const presFigure = cur => ({ title: 'MVC, MVP and MVVM side by side', w: 780, h: 346, svg: presCompare, sel: cur, chips: ['mvc', 'mvp', 'mvvm'],
    caption: 'All three separate the UI from the model. They differ in who handles input and how the screen is updated.', parts: presParts });

  DPS.figures = {
    clean: [
      { title: 'The Clean Architecture circles', w: 480, h: 484, svg: cleanRings,
        caption: 'Robert C. Martin\u2019s diagram (2012). Each circle may depend only on circles inside it. The further in, the more stable and business-specific the code.',
        parts: {
          fw: ['Frameworks & Drivers', 'Frameworks & Drivers: ASP.NET Core, EF Core, the database, the UI framework, external services. Details that change often; kept at the edge.'],
          ad: ['Interface Adapters', 'Interface Adapters: controllers, presenters, gateways and repository implementations. They convert between the use cases\u2019 format and the outside world\u2019s.'],
          uc: ['Use Cases', 'Use Cases: application-specific business rules. Each use case orchestrates entities for one user goal (PlaceOrder) and declares the ports it needs.'],
          en: ['Entities', 'Entities: enterprise-wide business rules and data (Order, Money). The most stable code, with no dependencies on anything outside.'],
        } },
      { title: 'Crossing a boundary', w: 250, h: 424, svg: cleanCross, small: true,
        caption: 'How a request passes from an outer circle to an inner one and back, without breaking the dependency rule.',
        parts: {
          cross: 'Crossing a boundary: control flows outwards (use case \u2192 presenter), but source dependencies still point inwards, because the use case only knows the output port interface.',
          ctrl: 'Controller (adapter): turns an HTTP request into a call on the input port.', inport: 'Input port: the interface of the use case, owned by the Use Cases circle.',
          interactor: 'Interactor: the use case implementation.', outport: 'Output port: declared by the use case so it can return results without knowing the UI.',
          pres: 'Presenter (adapter): implements the output port and formats data for the view.'
        } },
      { title: 'The same idea as an onion', w: 780, h: 440, svg: onion,
        caption: 'Jeffrey Palermo\u2019s Onion Architecture predates the Clean circles and uses the same rule: dependencies point to the center.',
        parts: {
          infra: ['Infrastructure \u00B7 UI \u00B7 Tests', 'Outer ring: infrastructure (EF Core, file system, messaging), the UI (Web API) and tests. All replaceable.'],
          app: ['Application Services', 'Application Services: use cases that coordinate the domain and define interfaces for infrastructure.'],
          dsvc: ['Domain Services', 'Domain Services: business logic that doesn\u2019t belong to a single entity (pricing across products).'],
          dm: ['Domain Model', 'Domain Model: entities and value objects at the core.'],
          map: 'The names differ, the rule is the same: the center is pure business logic and the outside depends on it, never the reverse.'
        } },
      { title: 'How it maps to a .NET solution', w: 780, h: 320, svg: solution,
        caption: 'A common four-project layout. The compiler enforces the dependency rule: Domain can\u2019t reference EF Core because the project reference doesn\u2019t exist.',
        parts: {
          web: 'Shop.Web: endpoints and Program.cs. As the composition root it references Infrastructure only to register implementations in DI.',
          infra: 'Shop.Infrastructure: EF Core DbContext, repository implementations, email and file adapters.',
          app: 'Shop.Application: use cases and the interfaces (ports) they need, such as IOrderRepository.',
          dom: 'Shop.Domain: entities and business rules, with no project or package references to infrastructure.'
        } }
    ],
    hexagonal: [
      { title: 'Ports and adapters', w: 780, h: 460, svg: hexa,
        caption: 'Alistair Cockburn (2005). The hexagon has no special meaning beyond \u201Cmany sides, many ports\u201D. Left: who drives the application; right: what the application drives.',
        parts: {
          app: ['Application core', 'Application core: use cases. It defines ports (interfaces) for everything it needs or offers.'], dom: ['Domain model', 'Domain model: entities and rules inside the core.'],
          pin: 'Driving port: how the outside asks the application to do something (IPlaceOrder).', pin2: 'Driving port for queries (IGetOrders).',
          pout: 'Driven port: what the application needs from the outside (IOrderRepository).', pout2: 'Driven port for payments (IPaymentGateway).',
          rest: 'Driving adapter: an HTTP controller that calls the driving port.', tests: 'Tests and a CLI are just other driving adapters; the core can be tested without HTTP.',
          ef: 'Driven adapter: implements IOrderRepository with EF Core.', stripe: 'Driven adapter: implements IPaymentGateway by calling Stripe.',
          driving: 'Driving (primary) side: actors that start interactions.', driven: 'Driven (secondary) side: technology the application uses.'
        } }
    ],
    layered: [
      { title: 'The layer stack', w: 780, h: 420, svg: layered,
        caption: 'Each layer uses only the layer below it. On the right, the classic weakness and its fix: inverting the dependency between the domain and data access.',
        parts: {
          pres: 'Presentation: UI and API endpoints. Talks to the application layer only.', appl: 'Application: use cases and transactions; coordinates the domain.',
          dom: 'Domain: business rules. In a traditional stack it still depends on data access below it.', data: 'Data access: EF Core, SQL, files and external APIs.',
          db: 'The database.', relaxed: ['Relaxed layering', 'Relaxed layering lets a layer skip the one below (e.g. presentation reading data directly). Faster to write, but the layers blur.'],
          trad: 'Traditional: the domain calls data access directly, so business rules depend on SQL details.', inv: 'Inverted: the domain owns the interface and data access implements it (DIP). This is the step from Layered to Clean or Hexagonal.'
        } }
    ],
    'vertical-slice': [
      { title: 'Layers vs. slices', w: 780, h: 370, svg: vslice,
        caption: 'Jimmy Bogard\u2019s Vertical Slice Architecture organizes code by feature (the columns) instead of by technical layer (the rows).',
        parts: {
          layer: ['A layer', 'A layer groups one technical concern across all features. Adding a feature touches every layer folder.'],
          slice: ['A slice', 'A slice holds everything one feature needs, from endpoint to data access. Each slice can use the approach that suits it (EF Core here, Dapper there).']
        } }
    ],
    mvc: [presFigure('mvc'),
      { title: 'One web request in ASP.NET Core MVC', w: 780, h: 236, svg: webMvc, caption: 'On the web, the controller is the entry point for each request.',
        parts: { browser: 'The browser sends a request.', routing: 'Routing maps the URL to a controller action.', ctrl: 'The controller action handles input and calls the model.', model: 'The model (domain or services) does the work and returns data.', view: 'The Razor view renders the model.', html: 'HTML goes back to the browser.' } }],
    mvp: [presFigure('mvp')],
    mvvm: [presFigure('mvvm')],
    cqrs: [
      { title: 'Two paths through the system', w: 780, h: 370, svg: cqrs,
        caption: 'Greg Young\u2019s CQRS (2010) splits the model that changes state from the model that answers questions. The stores can be the same database or different ones.',
        parts: {
          ui: 'The client sends commands and queries separately.', write: 'Write side: validates and applies changes with the full domain model.', read: 'Read side: returns ready-made DTOs fast, with no business rules.',
          cmdh: 'Command handler: loads the aggregate, calls the domain, saves.', wm: 'Write model: the domain with its invariants.', wdb: 'Write store: normalized for consistency.',
          qh: 'Query handler: reads directly, often with Dapper or a projection.', rm: 'Read model: shaped for one screen.', rdb: 'Read store: denormalized for fast reads.',
          sync: ['Synchronization', 'The read side is updated from the write side, often through events, so it can lag slightly behind (eventual consistency).']
        } }
    ],
    'event-sourcing': [
      { title: 'Events as the source of truth', w: 780, h: 350, svg: es,
        caption: 'Instead of storing the current row, store every change as an event. State is computed by replaying them.',
        parts: {
          stream: 'One stream per aggregate (order-42). Events are only ever appended.', ev: ['An event', 'An event: an immutable fact in the past tense, with its data.'],
          snap: 'A snapshot stores the state at some version so replay can start there instead of from event 1.',
          state: 'Current state: built by applying each event in order (Apply(OrderPlaced), Apply(ItemAdded) ...).',
          proj: 'A projector listens to events and updates read models.', rm1: ['Read models', 'Read models: tables shaped for queries, rebuilt from events whenever needed.']
        } }
    ],
    repository: [
      { title: 'Where the repository sits', w: 780, h: 290, svg: repo,
        caption: 'Martin Fowler (PoEAA, 2002): a repository acts like an in-memory collection of domain objects and hides how they are stored.',
        parts: {
          inner: 'Domain and application code: knows only the interface.', outer: 'Infrastructure: database technology and its details.',
          svc: 'OrderService: works with orders through IOrderRepository.', iface: 'IOrderRepository: collection-like interface declared next to the domain.',
          ef: 'EfOrderRepository: the production implementation with EF Core.', mem: 'InMemoryOrderRepository: a fake for fast unit tests.',
          ctx: 'DbContext: EF Core\u2019s unit of work.', sql: 'The database.'
        } }
    ]
  };

  /* Shared SVG markers: #@ah (small filled arrow), #@ahs (reverse), #@tri (hollow triangle: generalization),
     #@open (open arrowhead), #@fill (filled arrowhead: synchronous message), #@dia / #@fdia (hollow / filled diamond). */
  let figN = 0;
  function figSvg(f, extra) {
    const n = ++figN;
    const mk = (id, d, refX, w, hgt, cls) => `<marker id="f${n}${id}" viewBox="0 0 ${w} ${hgt}" refX="${refX}" refY="${hgt / 2}" markerWidth="${w}" markerHeight="${hgt}" markerUnits="userSpaceOnUse" orient="auto"><path d="${d}" class="${cls}"/></marker>`;
    const defs = `<defs>` +
      `<marker id="f${n}ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fa-head"/></marker>` +
      `<marker id="f${n}ahs" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M10,0 L0,5 L10,10 z" class="fa-head"/></marker>` +
      mk('tri', 'M1,1 L15,8 L1,15 z', 15, 16, 16, 'fm-hollow') + mk('ftri', 'M1,1 L15,8 L1,15 z', 15, 16, 16, 'fm-fill') + mk('open', 'M1,1 L12,6 L1,11', 12, 13, 12, 'fm-open') +
      mk('fill', 'M1,1 L12,6 L1,11 z', 12, 13, 12, 'fm-fill') + mk('dia', 'M1,6 L9,1 L17,6 L9,11 z', 1, 18, 12, 'fm-hollow') +
      mk('fdia', 'M1,6 L9,1 L17,6 L9,11 z', 1, 18, 12, 'fm-fill') + `</defs>`;
    return `<svg class="fig-svg${f.small ? ' fig-small' : ''}${f.w <= 500 ? ' fig-narrow' : ''}${extra ? ' ' + extra : ''}" viewBox="0 0 ${f.w} ${f.h}" role="img" aria-label="${esc(f.title || '')}">${defs}${f.svg.replace(/#@(\w+)/g, `#f${n}$1`)}</svg>`;
  }
  DPS.figSvg = figSvg;

  function figureEl(f) {
    const h = DPS.h;
    const info = h('div', { class: 'fig-info', 'aria-live': 'polite' }, h('span', { class: 'muted' }, 'Select a part of the figure.'));
    const wrap = h('div', { class: 'fig-wrap', html: figSvg(f) });
    const parts = f.parts || {};
    const keys = Object.keys(parts);
    const textOf = k => (Array.isArray(parts[k]) ? parts[k][1] : parts[k]);
    const labelOf = k => { if (Array.isArray(parts[k])) return parts[k][0]; const g = wrap.querySelector(`[data-k="${k}"] .fbold`) || wrap.querySelector(`g[data-k="${k}"] text`); return g ? g.textContent : k; };
    let btns = [];
    const select = k => {
      wrap.querySelectorAll('[data-k]').forEach(e => e.classList.toggle('on', e.getAttribute('data-k') === k));
      info.innerHTML = '';
      if (k && parts[k]) info.append(h('span', { html: textOf(k) }));
      btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    };
    wrap.querySelectorAll('[data-k]').forEach(e => { if (parts[e.getAttribute('data-k')]) e.classList.add('fk'); });
    wrap.addEventListener('click', e => { const t = e.target.closest('[data-k]'); if (t && parts[t.getAttribute('data-k')]) select(t.getAttribute('data-k')); });
    btns = (f.chips || keys).filter(k => wrap.querySelector(`[data-k="${k}"]`)).map(k => h('button', { class: 'chip fig-chip', 'data-k': k, 'aria-pressed': 'false', onclick: () => select(k) }, labelOf(k)));
    const fig = h('figure', { class: 'fig' }, f.title ? h('h3', null, f.title) : null, wrap, keys.length ? info : null,
      btns.length ? h('div', { class: 'chips fig-chips', role: 'group', 'aria-label': 'Parts of the figure' }, ...btns) : null,
      f.caption ? h('figcaption', { class: 'muted small', html: f.caption }) : null);
    if (f.sel) select(f.sel);
    return fig;
  }
  DPS.figureEl = figureEl;

  DPS.renderFigures = function (id, opts) {
    opts = opts || {};
    const list = opts.list || DPS.figures[id];
    if (!list || !list.length) return null;
    const h = DPS.h;
    const sec = h('section', { class: 'panel fig-panel' }, opts.title === false ? null : h('h2', null, opts.title || 'The big picture'),
      h('p', { class: 'muted small' }, opts.sub || 'Click or tap any part of a figure to read what it is.'));
    list.forEach(f => sec.append(figureEl(f)));
    return sec;
  };

  DPS.fig = { T, box, arrow, path, ring, hex, esc };
})();
