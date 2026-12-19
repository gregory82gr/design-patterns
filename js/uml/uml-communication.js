(function () {
  const { S, G, obj, actor, line, note, T } = DPS.uk;
  const ob = (k, x, y, w, name, c) => `<g data-k="${k}"><rect class="fs ${c || 'c-blue'}" x="${x}" y="${y}" width="${w}" height="34" rx="3"/>` +
    `<text x="${x + w / 2}" y="${y + 22}" class="ft fbold" text-anchor="middle" text-decoration="underline">${DPS.esc(name)}</text></g>`;
  /* A message label with a short arrow beside a link. dir: unit vector of the arrow; (x, y) is where the arrow starts. */
  const m = (k, x, y, dx, dy, label, o = {}) => `<g${k ? ` data-k="${k}"` : ''}><line class="fu" x1="${x}" y1="${y}" x2="${x + dx * 30}" y2="${y + dy * 30}" marker-end="url(#@${o.async ? 'open' : 'fill'})"/>` +
    T(o.lx != null ? o.lx : x + dx * 15, o.ly != null ? o.ly : y + dy * 15 - 8, label, { cls: 'fsm', a: o.a }) + '</g>';

  const anatomy =
    ob('object', 30, 140, 120, ':Client', 'c-violet') + ob(null, 290, 140, 150, ':OrderService') + ob(null, 590, 40, 140, ':Inventory', 'c-green') + ob(null, 590, 250, 140, ':Payments', 'c-green') +
    G('link', line(150, 157, 290, 157, { end: 'none' })) + line(440, 148, 590, 64, { end: 'none' }) + line(440, 166, 590, 266, { end: 'none' }) +
    m('seq', 190, 140, 1, 0, '1: PlaceOrder(cart)', { lx: 220, ly: 130 }) +
    m('nested', 470, 116, 0.87, -0.49, '1.1*: [for each item] Reserve(item)', { lx: 470, ly: 146, a: 'start' }) +
    m('guard', 490, 190, 0.83, 0.55, '1.2: [total > 0] Charge(total)', { lx: 545, ly: 196, a: 'start' }) +
    G('self', `<path class="fu" d="M330,140 C330,90 400,90 400,140" fill="none"/>`) + m(null, 350, 92, 1, 0, '1.3: Save()', { lx: 365, ly: 80 }) +
    m('reply', 260, 176, -1, 0, '1.4: id', { lx: 245, ly: 194, async: true });

  const ex = [
    S(0, actor('customer', 60, 20, 'Customer') + ob('api', 20, 170, 120, ':CheckoutApi', 'c-violet') + G('l0', line(60, 98, 60, 170, { end: 'none' })) + m('m1', 74, 116, 0, 1, '1: POST /checkout', { lx: 82, ly: 136, a: 'start' })),
    S(1, ob('svc', 330, 170, 150, ':OrderService') + G('l1', line(140, 187, 330, 187, { end: 'none' })) + m('m11', 220, 172, 1, 0, '1.1: PlaceOrderAsync(cart)', { lx: 235, ly: 162 })),
    S(2, ob('order', 330, 30, 150, ':Order', 'c-green') + G('l2', line(405, 64, 405, 170, { end: 'none' })) + m('m111', 394, 118, 0, -1, '1.1.1: \u00ABcreate\u00BB', { lx: 386, ly: 104, a: 'end' })),
    S(3, ob('inv', 630, 170, 140, ':Inventory', 'c-green') + G('l3', line(480, 187, 630, 187, { end: 'none' })) + m('m112', 540, 172, 1, 0, '1.1.2*: [each item] ReserveAsync', { lx: 555, ly: 162 })),
    S(4, ob('pay', 630, 300, 140, ':Payments', 'c-green') + G('l4', line(480, 204, 630, 316, { end: 'none' })) + m('m113', 548, 226, 0.8, 0.6, '1.1.3: ChargeAsync(total)', { lx: 640, ly: 266 })),
    S(5, m('m114', 394, 160, 0, -1, '1.1.4: [paid] MarkPaid()', { lx: 386, ly: 150, a: 'end' }) + m('m115', 570, 200, 1, 0, '1.1.5: [else] ReleaseAll', { lx: 612, ly: 214 })),
    S(6, ob('bus', 330, 330, 150, ':EventBus', 'c-amber') + G('l6', line(405, 204, 405, 330, { end: 'none' })) + m('m116', 394, 250, 0, 1, '1.1.6: Publish(OrderPlaced)', { lx: 386, ly: 270, a: 'end', async: true })),
    S(7, note('read', 20, 300, 250, 'Read the numbers in order:\n1, 1.1, 1.1.1 \u2026 1.1.6.\nThe dots show nesting: 1.1.x are\ncalls made while 1.1 runs.'))
  ].join('');
  const code = `
app.MapPost("/checkout", async (Cart cart, OrderService orders) => // @m1,api
    Results.Created("/orders", await orders.PlaceOrderAsync(cart))); // @m11,l1

public async Task<Guid> PlaceOrderAsync(Cart cart) // @svc,m11
{
    var order = new Order(cart); // @m111,order
    foreach (var item in cart.Items) // @m112
        await inventory.ReserveAsync(item); // @m112,inv
    var paid = await payments.ChargeAsync(order.Total); // @m113,pay
    if (paid) order.MarkPaid(); // @m114
    else await inventory.ReleaseAllAsync(cart.Items); // @m115
    await bus.Publish(new OrderPlaced(order.Id)); // @m116,bus
    return order.Id;
}`;

  DPS.figures['uml-communication'] = [
    { title: 'Objects, links and numbered messages', w: 780, h: 300, svg: anatomy,
      caption: 'The same information as a sequence diagram, arranged by structure instead of time. The numbers carry the order.',
      parts: {
        object: ['Object', 'Participants are drawn as object boxes, placed freely: usually close to the objects they talk to.'],
        link: ['Link', 'A line means the two objects can send each other messages (a reference, a parameter, a global).'],
        seq: ['Sequence number', 'Each message has a number. Top-level messages are 1, 2, 3\u2026'],
        nested: ['Nested number and iteration', '<code>1.1</code> is sent while handling message 1. A <code>*</code> means iteration, with the condition in brackets.'],
        guard: ['Guard', 'A condition in square brackets: the message is sent only if it holds.'],
        self: ['Self-link', 'A link from an object to itself, for calls to its own methods.'],
        reply: ['Return', 'Returns can be written as messages too, with an open arrowhead (or as <code>id := 1: PlaceOrder(cart)</code>).']
      } }
  ];
  DPS.figures['uml-communication:example'] = [
    { title: 'Checkout as a communication diagram', w: 780, h: 400, svg: ex.replace(/data-s="\d+"/g, ''),
      caption: 'Compare with the sequence diagram of the same scenario: here you see at once that OrderService talks to everyone.',
      parts: {
        customer: 'The customer.', api: 'The endpoint.', l0: ['Link', 'Customer \u2014 endpoint.'], m1: ['1', 'The request.'],
        svc: 'The application service.', l1: ['Link', 'Endpoint \u2014 service.'], m11: ['1.1', 'Sent while handling 1.'],
        order: 'The created order.', l2: ['Link', 'Service \u2014 order.'], m111: ['1.1.1', 'The create message.'],
        inv: 'Inventory.', l3: ['Link', 'Service \u2014 inventory.'], m112: ['1.1.2*', 'Repeated for each item.'],
        pay: 'Payments.', l4: ['Link', 'Service \u2014 payments.'], m113: ['1.1.3', 'Charge the total.'],
        m114: ['1.1.4 [paid]', 'Guarded message.'], m115: ['1.1.5 [else]', 'The alternative.'],
        bus: 'Event bus.', l6: ['Link', 'Service \u2014 bus.'], m116: ['1.1.6', 'Asynchronous publish (open arrowhead).'],
        read: ['Note', 'Decimal numbering replaces the vertical time axis.']
      } }
  ];

  DPS.registerPattern({
    id: 'uml-communication', kind: 'diagram', name: 'Communication Diagram', section: 'uml', category: 'Interaction',
    tagline: 'The messages of a scenario drawn on the links between objects.',
    learn: {
      intro: {
        text: `<p>A <strong>communication diagram</strong> (called a <em>collaboration diagram</em> in UML 1) shows the same thing as a sequence diagram: objects exchanging messages in one scenario. The difference is the layout. Objects are placed freely and connected by <strong>links</strong>; messages are short arrows along the links, ordered by <strong>sequence numbers</strong> such as 1, 1.1, 1.2.</p>
<p>It trades the easy reading of time for a clear view of <em>structure</em>: who talks to whom, and how many partners each object has. An object at the center of many links is a hub (or a God class). It is also quicker to sketch on a whiteboard because you never run out of horizontal space.</p>`,
        idea: 'Draw the objects and their links first, then write the numbered messages along the links. The numbers replace the time axis.',
        how: ['Find the <b>objects</b> and the <b>links</b> between them.', 'Read the messages in <b>number order</b>: 1, 1.1, 1.1.1, 1.2\u2026 A dot means "sent while handling" the parent message.', 'Read <b>guards</b> <code>[condition]</code> and <b>iteration</b> <code>*</code> before the message name.', 'Look at the <b>shape</b>: which object has the most links?'],
        principles: ['Who talks to whom', 'Coupling', 'Whiteboard sketches', 'Explaining collaborations']
      },
      notation: [
        ['Object', 'box with underlined <code>name : Type</code>', 'a participant'],
        ['Link', 'line between objects', 'they can communicate'],
        ['Message', '<code>1.2: Charge(total)</code> with a small arrow', 'a call, in order'],
        ['Nested number', '<code>1.2.1</code>', 'sent during the handling of 1.2'],
        ['Iteration', '<code>1.1*: [for each item] Reserve(item)</code>', 'repeated'],
        ['Guard', '<code>[paid]</code>', 'conditional'],
        ['Concurrent threads', '<code>A1</code>, <code>B1</code>', 'messages in parallel threads']
      ],
      exampleTitle: 'Checkout as a communication diagram',
      mapping: [
        ['<code>1.1: PlaceOrderAsync(cart)</code>', 'await orders.PlaceOrderAsync(cart);'],
        ['<code>1.1.2*: [each item] ReserveAsync</code>', 'foreach (var item in cart.Items) await inventory.ReserveAsync(item);'],
        ['<code>1.1.4: [paid] MarkPaid()</code>', 'if (paid) order.MarkPaid();'],
        ['Link service \u2014 inventory', 'public sealed class OrderService(IInventory inventory, ...)']
      ],
      mistakes: ['<b>Numbering 1, 2, 3 for nested calls.</b> Use the decimal scheme so the reader sees which call caused which.', '<b>Messages without links.</b> If two objects exchange a message, draw the link.', '<b>Long scenarios.</b> Past 10\u201315 messages the numbers become hard to follow; switch to a sequence diagram.'],
      whenUse: ['You want to show the collaboration structure of a scenario.', 'You sketch quickly and space is short.', 'You want to spot hubs and coupling.'],
      whenNot: ['Timing and order matter most: the sequence diagram is easier to read.', 'There are many alternatives and loops: sequence fragments express them better.'],
      dotnet: ['Most tools (PlantUML, Enterprise Architect) can convert between sequence and communication views of the same interaction.', 'Dependency graphs from tools like NDepend show the links; the numbered messages add the scenario.'],
      seenIn: [['mediator', 'All messages go through the mediator: one hub with many links.'], ['facade', 'The client has one link, to the facade.'], ['observer', 'The subject has a link to every observer.']],
      related: ['uml-sequence', 'uml-object', 'uml-interaction-overview']
    },
    build: {
      intro: '<p>Redraw the checkout scenario as a communication diagram: objects and links first, then the numbered messages.</p>',
      w: 780, h: 400, svg: ex, code,
      steps: [
        { t: '<p><b>The trigger.</b> Message <code>1</code> from the customer to the endpoint.</p>', tags: ['m1'] },
        { t: '<p><b>A nested message.</b> While handling 1, the endpoint sends <code>1.1</code> to the service.</p>', tags: ['m11'] },
        { t: '<p><b>Deeper nesting.</b> While handling 1.1, the service creates an order: <code>1.1.1</code>.</p>', tags: ['m111'] },
        { t: '<p><b>Iteration.</b> <code>1.1.2*</code> with a condition: once per item.</p>', tags: ['m112'] },
        { t: '<p><b>The next call</b> on another link: <code>1.1.3</code>.</p>', tags: ['m113'] },
        { t: '<p><b>Guards</b> replace the alt fragment: <code>[paid]</code> and <code>[else]</code>.</p>', tags: ['m114', 'm115'] },
        { t: '<p><b>An asynchronous message</b> to the bus (open arrowhead).</p>', tags: ['m116'] },
        { t: '<p><b>Read it back</b> by number. Notice the shape: the service is the hub.</p>', tags: [] }
      ]
    },
    quiz: [
      { q: 'What replaces the time axis in a communication diagram?', options: ['The vertical position of the links', 'Sequence numbers on the messages', 'Activation bars on each object', 'Arrows that get longer over time'], answer: 1, explain: 'Numbers like 1, 1.1, 1.2 give the order.' },
      { q: 'What does 1.2.1 mean?', options: ['The 121st message of the interaction', 'A message sent while handling message 1.2', 'Message 1, then 2, then 1 again', 'The second reply to message 1'], answer: 1, explain: 'Each dot adds a nesting level.' },
      { q: 'What does the * in "1.1*: Reserve(item)" mean?', options: ['Optional', 'Iteration', 'Asynchronous', 'Private'], answer: 1, explain: 'An asterisk marks repetition.' },
      { q: 'What is the communication diagram better at than the sequence diagram?', options: ['Showing exact timing', 'Showing who is linked to whom', 'Showing loops and alternatives', 'Showing deployment'], answer: 1, explain: 'Its layout follows the structure.' }
    ]
  });
})();
