(function () {
  const h = DPS.h;

  DPS.registerPattern({
    id: 'cqrs',
    name: 'CQRS',
    section: 'architectural',
    category: 'Application',
    tagline: 'Use one model to change data (commands) and a different, read-optimized model to query it.',
    learn: {
      intro: {
        text: `<p class="muted small">New to aggregates? Read <a href="#/architectural/aggregates">Aggregates</a> first.</p><p>Command Query Responsibility Segregation starts from an old rule. In 1988 Bertrand Meyer proposed <strong>Command-Query Separation</strong> for methods: a method should either <em>change</em> state (a command) or <em>return</em> data (a query), never both. Around 2010 Greg Young applied the same idea to whole models: use <strong>one model for writes and another for reads</strong>.</p><p>Why? Writes and reads have opposite needs. Writes must enforce business rules and consistency, so they go through a rich domain model (an aggregate such as <code>Order</code>) and a normalized schema. Reads must be fast and shaped like the screen: \u201Cmy orders with item count, total and status\u201D is one flat row, not an aggregate with lines and products joined at query time. In a single model, reads pay for the write model\u2019s structure, and writes get cluttered with properties that exist only for screens.</p><p>With CQRS, <strong>commands</strong> (<code>PlaceOrder</code>) are handled by command handlers that load aggregates, apply rules and save. <strong>Queries</strong> (<code>GetMyOrders</code>) are handled by query handlers that read a <strong>read model</strong>: a denormalized table, view or document built for that screen. A <strong>projection</strong> keeps the read model up to date from the writes, either in the same transaction (simple, consistent) or asynchronously through events (scalable, but <strong>eventually consistent</strong>: a query right after a command may not see it yet). CQRS can be as light as separate classes over the same database, or as heavy as separate stores; choose the lightest form that solves your problem.</p>`,
        idea: 'Separate the model that changes state (commands, enforcing rules) from the model that answers questions (queries, shaped for screens).',
        how: ['Split requests into commands (change state, return nothing or an id) and queries (return data, change nothing).', 'Handle commands through the domain model and the write store.', 'Handle queries with simple, direct reads of a read model shaped for each screen.', 'Keep read models up to date with a projection, synchronously or asynchronously via events.'],
        principles: ['Command-Query Separation', 'Single Responsibility', 'Optimize for the use case']
      },
      exampleTitle: 'Orders: rich rules on write, fast lists on read',
      problem: `<p>The \u201CMy orders\u201D page loads every <code>Order</code> aggregate with <code>Include(o => o.Lines).ThenInclude(l => l.Product)</code>, computes totals in memory and maps to DTOs. It is the slowest page in the shop. Meanwhile <code>Order</code> has gained properties like <code>DisplayStatus</code> and <code>ItemCountForList</code> that exist only for screens and clutter the domain.</p>`,
      solution: `<p>Commands such as <code>PlaceOrder</code> go through <code>PlaceOrderHandler</code> and the <code>Order</code> aggregate into the normalized tables. A projection maintains an <code>OrderSummaries</code> table with one flat row per order (count, total, status). <code>GetMyOrdersHandler</code> runs one indexed <code>SELECT</code> against it. The domain model loses its screen-only properties.</p>`,
      analogy: 'A library. Returning or borrowing a book (commands) goes through the librarian, who checks your card and the rules. Finding a book (queries) uses the catalog, a separate index organized for searching, updated after each change.',
      participants: [
        ['Command (PlaceOrder)', 'An intent to change state; named in the imperative.'],
        ['Command handler + aggregate (PlaceOrderHandler, Order)', 'Enforces rules and writes the change.'],
        ['Query (GetMyOrders) + query handler', 'Returns data; never changes state.'],
        ['Read model (OrderSummaries)', 'Denormalized data shaped for a screen or API.'],
        ['Projection (OrderSummaryProjector)', 'Updates the read model when the write model changes.']
      ],
      whenUse: [
        'Reads and writes have very different shapes or loads (many more reads than writes).',
        'Complex domain rules on the write side, simple fast screens on the read side.',
        'You already use events and can accept eventual consistency for reads.'
      ],
      whenNot: [
        'Simple CRUD where reads and writes have the same shape.',
        'Users must always read their own writes immediately and you can\u2019t design for it.',
        'The team is not ready for the extra moving parts (projections, rebuilds).'
      ],
      dotnet: [
        'MediatR or Wolverine: <code>IRequest</code> for commands and queries with separate handlers (in-process CQRS).',
        'Read side with Dapper or EF Core <code>AsNoTracking()</code> and projections to DTOs; write side with EF Core aggregates.',
        'Asynchronous projections with the Transactional Outbox and MassTransit, or with Marten\u2019s projections over an event store.',
        'SQL Server indexed views or materialized tables as simple read models.'
      ],
      pros: ['Each side is optimized for its job.', 'Simpler domain model (no screen-only properties).', 'Reads can scale independently.'],
      cons: ['More code: two models plus projections.', 'Asynchronous projections bring eventual consistency.', 'Read models must be rebuilt when their shape changes.'],
      related: ['event-sourcing', 'vertical-slice', 'command', 'mediator', 'repository']
    },
    principle: {
      uml: {
        width: 760, height: 320,
        frames: [{ x: 150, y: 8, w: 600, h: 120, label: 'Write side' }, { x: 150, y: 185, w: 600, h: 120, label: 'Read side' }],
        nodes: [
          { id: 'client', x: 10, y: 135, w: 120, kind: 'actor', title: 'Client' },
          { id: 'ch', x: 165, y: 45, w: 170, title: 'CommandHandler', methods: ['+ Handle(cmd)'] },
          { id: 'wm', x: 360, y: 45, w: 160, title: 'Write model', fields: ['aggregates, rules'] },
          { id: 'ws', x: 545, y: 50, w: 190, title: 'Write store' },
          { id: 'qh', x: 165, y: 220, w: 170, title: 'QueryHandler', methods: ['+ Handle(query)'] },
          { id: 'rm', x: 545, y: 225, w: 190, title: 'Read model', fields: ['flat, per screen'] },
          { id: 'proj', x: 360, y: 140, w: 160, title: 'Projection' }
        ],
        edges: [
          { id: 'c1', from: 'client', to: 'ch', type: 'dep', label: 'command', via: [[70, 71]] },
          { id: 'c2', from: 'client', to: 'qh', type: 'dep', label: 'query', via: [[70, 246]] },
          { id: 'w1', from: 'ch', to: 'wm', type: 'dep' },
          { id: 'w2', from: 'wm', to: 'ws', type: 'dep' },
          { id: 'p1', from: 'ws', to: 'proj', type: 'dep', dashed: true, label: 'changes', via: [[640, 154]] },
          { id: 'p2', from: 'proj', to: 'rm', type: 'dep', via: [[440, 251]] },
          { id: 'r1', from: 'qh', to: 'rm', type: 'dep', label: 'SELECT', via: [[440, 230]] }
        ]
      },
      map: [['ch', 'Command handler', 'PlaceOrderHandler'], ['wm', 'Write model', 'Order aggregate'], ['qh', 'Query handler', 'GetMyOrdersHandler'], ['rm', 'Read model', 'OrderSummaries table'], ['proj', 'Projection', 'OrderSummaryProjector']]
    },
    labIntro: 'Send commands and queries and watch them take different paths. In <b>same transaction</b> mode the read model is always current. Switch to <b>asynchronous</b>: place an order, query immediately, and you won\u2019t see it until the projector runs. That gap is <em>eventual consistency</em>.',
    uml: {
      width: 900, height: 340,
      frames: [{ x: 10, y: 8, w: 880, h: 135, label: 'Commands' }, { x: 10, y: 200, w: 880, h: 132, label: 'Queries' }],
      nodes: [
        { id: 'cmd', x: 25, y: 40, w: 200, title: 'PlaceOrder', fields: ['CustomerId, Lines'] },
        { id: 'ch', x: 250, y: 40, w: 220, title: 'PlaceOrderHandler', methods: ['+ Handle(cmd): OrderId'] },
        { id: 'agg', x: 495, y: 35, w: 180, title: 'Order', methods: ['+ Place(lines)', '+ Total'] },
        { id: 'wdb', x: 700, y: 40, w: 175, title: 'Orders, OrderLines' },
        { id: 'proj', x: 495, y: 152, w: 210, title: 'OrderSummaryProjector' },
        { id: 'q', x: 25, y: 235, w: 200, title: 'GetMyOrders', fields: ['CustomerId'] },
        { id: 'qh', x: 250, y: 235, w: 220, title: 'GetMyOrdersHandler', methods: ['+ Handle(q): Summary[]'] },
        { id: 'rdb', x: 700, y: 230, w: 175, title: 'OrderSummaries', fields: ['Id, Count, Total,', 'Status (flat row)'] }
      ],
      edges: [
        { id: 'e-cmd', from: 'cmd', to: 'ch', type: 'dep' },
        { id: 'e-agg', from: 'ch', to: 'agg', type: 'dep' },
        { id: 'e-wdb', from: 'agg', to: 'wdb', type: 'dep' },
        { id: 'e-proj', from: 'wdb', to: 'proj', type: 'dep', dashed: true, via: [[787, 166]] },
        { id: 'e-rdb', from: 'proj', to: 'rdb', type: 'dep', via: [[600, 250]] },
        { id: 'e-q', from: 'q', to: 'qh', type: 'dep' },
        { id: 'e-read', from: 'qh', to: 'rdb', type: 'dep', label: '1 SELECT, no joins', via: [[480, 290], [787, 290]] }
      ]
    },
    umlHighlight: () => ({ dim: [] }),
    initState: () => ({ mode: 'sync', written: 3, visible: 3, last: '' }),
    layoutStates: [{ mode: 'async', written: 5, visible: 3, last: 'stale' }],
    code: st => `
// ===== Write side: commands go through the domain ===== // @write
public sealed record PlaceOrder(Guid CustomerId, IReadOnlyList<LineDto> Lines) : IRequest<Guid>; // @cmd
public sealed class PlaceOrderHandler(ShopDbContext db${st.mode === 'async' ? ', IOutbox outbox' : ''}) : IRequestHandler<PlaceOrder, Guid> // @ch
{
    public async Task<Guid> Handle(PlaceOrder cmd, CancellationToken ct) // @ch
    {
        var order = Order.Place(cmd.CustomerId, cmd.Lines); // aggregate enforces rules // @agg
        db.Orders.Add(order); // normalized: Orders + OrderLines // @wdb
${st.mode === 'sync'
  ? `        db.OrderSummaries.Add(OrderSummary.From(order)); // projection in the SAME transaction // @sync
        await db.SaveChangesAsync(ct); // both or nothing // @sync`
  : `        outbox.Add(new OrderPlaced(order.Id, cmd.CustomerId, order.Lines.Count, order.Total)); // event, same tx // @async
        await db.SaveChangesAsync(ct); // read model NOT updated yet // @async`}
        return order.Id; // @ch
    }
}
${st.mode === 'async' ? `
// Runs in the background (e.g. a MassTransit consumer): eventually consistent // @proj
public sealed class OrderSummaryProjector(ReadDbContext read) : IConsumer<OrderPlaced> // @proj
{
    public async Task Consume(ConsumeContext<OrderPlaced> e) // @proj
    { read.OrderSummaries.Add(new(e.Message.OrderId, e.Message.CustomerId, e.Message.Lines, e.Message.Total, "Placed")); await read.SaveChangesAsync(); } // @proj
}
` : ''}
// ===== Read side: queries read a flat model, never the aggregate ===== // @read
public sealed record GetMyOrders(Guid CustomerId) : IRequest<IReadOnlyList<OrderSummary>>; // @q
public sealed class GetMyOrdersHandler(DbConnection cn) : IRequestHandler<GetMyOrders, IReadOnlyList<OrderSummary>> // @qh
{
    public async Task<IReadOnlyList<OrderSummary>> Handle(GetMyOrders q, CancellationToken ct) => // @qh
        (await cn.QueryAsync<OrderSummary>( // @qsql
            "SELECT Id, ItemCount, Total, Status FROM OrderSummaries WHERE CustomerId = @CustomerId ORDER BY PlacedAt DESC", q)).AsList(); // @qsql
}`,
    runtime: st => {
      const as = st.mode === 'async';
      return {
        width: 790, height: 320,
        objects: [
          { id: 'client', x: 10, y: 135, w: 140, label: ': Client', sub: st.last === 'stale' ? `sees ${st.visible} of ${st.written}` : 'UI', round: true, cls: st.last === 'stale' ? 'err' : '' },
          { id: 'ch', x: 185, y: 40, w: 180, label: ': PlaceOrderHandler', sub: 'command' },
          { id: 'agg', x: 390, y: 40, w: 170, label: ': Order', sub: 'aggregate + rules', cls: 'core' },
          { id: 'wdb', x: 585, y: 40, w: 190, label: ': Write DB', sub: `${st.written} orders (normalized)` },
          { id: 'proj', x: 585, y: 137, w: 190, label: as ? ': Projector (async)' : ': Projection (same tx)', sub: as ? `${st.written - st.visible} pending` : 'in SaveChanges', cls: as && st.written > st.visible ? 'err' : '' },
          { id: 'qh', x: 185, y: 230, w: 180, label: ': GetMyOrdersHandler', sub: 'query' },
          { id: 'rdb', x: 585, y: 230, w: 190, label: ': OrderSummaries', sub: `${st.visible} rows (flat)` }
        ],
        links: [
          { id: 'l-cmd', from: 'client', to: 'ch', type: 'dep', via: [[80, 63]] },
          { id: 'l-q', from: 'client', to: 'qh', type: 'dep', via: [[80, 253]] },
          { id: 'l-agg', from: 'ch', to: 'agg', type: 'dep' },
          { id: 'l-wdb', from: 'agg', to: 'wdb', type: 'dep' },
          { id: 'l-proj', from: 'wdb', to: 'proj', type: 'dep', dashed: as },
          { id: 'l-rdb', from: 'proj', to: 'rdb', type: 'dep', dashed: as },
          { id: 'l-read', from: 'qh', to: 'rdb', type: 'dep' }
        ],
        frames: [{ x: 170, y: 10, w: 615, h: 92, label: 'Write side (commands)' }, { x: 170, y: 200, w: 615, h: 92, label: 'Read side (queries)' }]
      };
    },
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Projection' },
        ...[['sync', 'Same transaction'], ['async', 'Asynchronous (events)']].map(([k, l]) => h('button', { class: 'seg-btn', 'data-k': k, role: 'radio', onclick: () => api.run(s => { s.mode = k; s.visible = s.written; s.last = ''; }) }, l)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Read model update'), seg),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('command') }, 'Command: place order'),
          h('button', { class: 'btn', onclick: () => api.run('query') }, 'Query: my orders'),
          h('button', { class: 'btn', onclick: () => api.run('project') }, 'Run projector')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.mode; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      command: st => {
        const as = st.mode === 'async';
        const steps = [
          { text: 'The client sends a <b>command</b>, <code>PlaceOrder</code>. Commands express intent and return at most an id.', lines: ['cmd', 'ch'], uml: { nodes: ['cmd', 'ch'], edges: ['e-cmd'] },
            rt: { objects: ['client', 'ch'], links: ['l-cmd'] }, msg: { from: 'client', to: 'ch', label: 'PlaceOrder' }, after: x => { x.last = ''; } },
          { text: 'The handler goes through the <b>write model</b>: <code>Order.Place</code> checks the rules (at least one line, stock limits, credit).', lines: ['agg'], uml: { nodes: ['ch', 'agg'], edges: ['e-agg'] },
            rt: { objects: ['ch', 'agg'], links: ['l-agg'] }, msg: { kind: 'create', from: 'ch', to: 'agg', label: 'Order.Place(...)' } },
          { text: 'The order is saved in normalized tables (<code>Orders</code>, <code>OrderLines</code>), designed for consistency, not for screens.', lines: ['wdb'], uml: { nodes: ['agg', 'wdb'], edges: ['e-wdb'] },
            rt: { objects: ['agg', 'wdb'], links: ['l-wdb'] }, msg: { from: 'agg', to: 'wdb', label: 'INSERT' }, after: x => { x.written++; } }
        ];
        if (!as) steps.push({ text: 'In the same <code>SaveChanges</code>, the projection writes the flat summary row. Write and read models are updated together: always consistent, but every write pays for the read model.', lines: ['sync'],
          uml: { nodes: ['proj', 'rdb'], edges: ['e-proj', 'e-rdb'] }, rt: { objects: ['wdb', 'proj', 'rdb'], links: ['l-proj', 'l-rdb'] }, msg: [{ from: 'wdb', to: 'proj', label: 'same tx' }, { from: 'proj', to: 'rdb', label: 'INSERT summary' }],
          after: x => { x.visible = x.written; }, log: { text: `Order placed; read model updated in the same transaction (${st.written + 1} visible)`, kind: 'ok' } });
        else steps.push({ text: 'Asynchronous mode: an <code>OrderPlaced</code> event is stored in the outbox in the same transaction, and the handler returns. The read model will be updated <em>later</em> by the projector.', lines: ['async'],
          uml: { nodes: ['wdb', 'proj'], edges: ['e-proj'] }, rt: { objects: ['wdb', 'proj'], links: ['l-proj'] }, msg: { from: 'wdb', to: 'proj', label: 'OrderPlaced (queued)' },
          log: { text: `Order placed; read model not yet updated (${st.written + 1 - st.visible} pending)`, kind: 'warn' } });
        steps.push({ text: 'The command returns the new id. It returned no order data: if the UI wants to show the order, it sends a query.', lines: ['ch'], uml: { nodes: ['ch'] }, rt: { objects: ['ch', 'client'], links: ['l-cmd'] }, msg: { kind: 'return', from: 'ch', to: 'client', label: 'OrderId' } });
        return steps;
      },
      query: st => {
        const stale = st.visible < st.written;
        return [
          { text: 'The client sends a <b>query</b>, <code>GetMyOrders</code>. Queries never change state.', lines: ['q', 'qh'], uml: { nodes: ['q', 'qh'], edges: ['e-q'] },
            rt: { objects: ['client', 'qh'], links: ['l-q'] }, msg: { from: 'client', to: 'qh', label: 'GetMyOrders' }, after: x => { x.last = ''; } },
          { text: 'The query handler doesn\u2019t touch the <code>Order</code> aggregate. It runs one indexed <code>SELECT</code> on the flat <code>OrderSummaries</code> table: no joins, no loading lines, no mapping.', lines: ['qsql'], uml: { nodes: ['qh', 'rdb'], edges: ['e-read'] },
            rt: { objects: ['qh', 'rdb'], links: ['l-read'] }, msg: { from: 'qh', to: 'rdb', label: 'SELECT ... WHERE CustomerId' } },
          { text: stale ? `The read model has <b>${st.visible}</b> orders but the write side has <b>${st.written}</b>. The user doesn\u2019t see the order they just placed. This is eventual consistency; UIs handle it by showing the new order optimistically, or by waiting for the projection.` : `The result has ${st.visible} rows, all current.`,
            lines: ['qh'], uml: { nodes: ['qh'] }, rt: { objects: ['rdb', 'qh', 'client'], links: ['l-read', 'l-q'] }, msg: { kind: stale ? 'err' : 'return', from: 'qh', to: 'client', label: `${st.visible} orders` },
            after: x => { x.last = stale ? 'stale' : 'ok'; }, log: { text: stale ? `Query returned ${st.visible} orders, but ${st.written} exist: read model is behind` : `Query returned ${st.visible} orders (1 SELECT, no joins)`, kind: stale ? 'warn' : 'ok' } }
        ];
      },
      project: st => {
        if (st.mode !== 'async') return [{ text: 'In same-transaction mode there is nothing to run: the projection already happened inside <code>SaveChanges</code>.', lines: ['sync'], log: { text: 'Nothing pending (synchronous projection)', kind: 'info' } }];
        const n = st.written - st.visible;
        if (!n) return [{ text: 'No pending events: the read model is up to date.', lines: ['proj'], log: { text: 'Projector idle: 0 pending', kind: 'info' } }];
        return [
          { text: `The background projector consumes ${n} <code>OrderPlaced</code> event${n > 1 ? 's' : ''} from the queue.`, lines: ['proj'], uml: { nodes: ['proj'], edges: ['e-proj'] }, rt: { objects: ['wdb', 'proj'], links: ['l-proj'] }, msg: { from: 'wdb', to: 'proj', label: `${n} event${n > 1 ? 's' : ''}` } },
          { text: 'For each event it inserts a summary row. The read side has caught up; the next query will see everything.', lines: ['proj'], uml: { nodes: ['proj', 'rdb'], edges: ['e-rdb'] }, rt: { objects: ['proj', 'rdb'], links: ['l-rdb'] },
            msg: { from: 'proj', to: 'rdb', label: 'INSERT summaries' }, after: x => { x.visible = x.written; x.last = ''; }, log: { text: `Projector caught up: ${st.written} orders visible`, kind: 'ok' } }
        ];
      }
    },
    quiz: [
      { q: 'What does CQRS separate?', options: ['The frontend code from the backend code and the API', 'The model that changes state from the model that reads it', 'The database from the cache', 'Synchronous calls from asynchronous ones'], answer: 1, explain: 'It applies Meyer\u2019s Command-Query Separation to whole models.' },
      { q: 'What should a command return?', options: ['The full updated entity, so the UI can refresh', 'Nothing, or at most an id / success result', 'The current read model', 'The list of affected rows'], answer: 1, explain: 'Commands change state; queries return data.' },
      { q: 'What is a read model?', options: ['The aggregate that enforces the rules', 'Data shaped for one screen or query', 'A copy of the write tables', 'A log of the commands received'], answer: 1, explain: 'One flat row per order, ready to display.' },
      { q: 'What is the cost of updating read models asynchronously?', options: ['Data loss whenever the read model update fails', 'Eventual consistency: a read right after may be stale', 'Commands become slower to process', 'Reads must wait for every write'], answer: 1, explain: 'UIs must be designed for the gap.' },
      { q: 'Does CQRS require separate databases or Event Sourcing?', options: ['Yes, a separate read database is required', 'No: separate models over one database is enough', 'Yes, Event Sourcing is required', 'Only when using MediatR'], answer: 1, explain: 'Choose the lightest form that solves the problem.' },
      { q: 'When is CQRS probably not worth it?', options: ['Simple CRUD with one shape for reads and writes', 'Heavy read traffic on a few screens', 'Complex business rules on the write side', 'Many different screens'], answer: 0, explain: 'Two models for one shape is overhead.' }
    ]
  });
})();
