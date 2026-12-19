(function () {
  const { S, G, lifeline, activation, msg, fragment, frame, small, note, T } = DPS.uk;

  /* ---------- figure 1: lifelines and messages ---------- */
  const anatomy = (() => {
    const xU = 70, xC = 220, xS = 400, xK = 570, xL = 720, B = 420;
    let s = frame('frame', 10, 8, 770, 432, 'sd ShowProfile', { tw: 120 });
    s += G('time', `<line class="fa" x1="30" y1="130" x2="30" y2="400" marker-end="url(#@ah)"/>` + T(30, 120, 'time', { cls: 'fsm fmuted' }));
    s += lifeline('actor', xU, 36, B, 'User', { actor: true });
    s += lifeline('lifeline', xC, 44, B, ':Client');
    s += lifeline(null, xS, 44, B, ':UserService');
    s += lifeline(null, xL, 44, B, ':Logger');
    s += activation(null, xC, 120, 390) + activation('act', xS, 140, 345);
    s += msg('found', xU, xC - 6, 120, 'Show profile');
    s += msg('sync', xC + 6, xS - 6, 140, 'GetUser(id)');
    s += activation(null, xS, 168, 192, { dx: 6 }) + msg('self', xS + 6, xS + 6, 166, 'Validate(id)', { self: 22 });
    s += `<g data-s="c">` + msg('create', xS + 6, xK - 45, 218, '\u00ABcreate\u00BB', { kind: 'create' }) + '</g>';
    s += lifeline('created', xK, 202, 330, ':Cache', { destroy: true, w: 90, c: 'c-green' });
    s += msg('async', xS + 6, xL, 262, 'Log("loaded")', { kind: 'async' });
    s += msg('destroy', xS + 6, xK - 4, 322, '\u00ABdestroy\u00BB', { kind: 'sync' });
    s += msg('reply', xS - 6, xC + 6, 345, 'user', { kind: 'reply' });
    s += msg(null, xC - 6, xU, 390, 'profile page', { kind: 'reply' });
    return s;
  })();

  /* ---------- figure 2: combined fragments ---------- */
  const frags = (() => {
    const mini = (k, x0, y0, op, guard, operands, msgs) => {
      let s = lifeline(null, x0 + 70, y0 + 8, y0 + 175, ':Order', { w: 80 }) + lifeline(null, x0 + 300, y0 + 8, y0 + 175, ':Stock', { w: 80 });
      s += fragment(null, x0 + 20, y0 + 52, 340, 116, op, guard, { operands });
      msgs.forEach(([y, t, kind]) => { s += msg(null, kind === 'r' ? x0 + 300 : x0 + 70, kind === 'r' ? x0 + 70 : x0 + 300, y0 + y, t, { kind: kind === 'r' ? 'reply' : kind || 'sync' }); });
      return G(k, `<rect class="fhit" x="${x0 + 4}" y="${y0}" width="372" height="182"/>` + s);
    };
    return mini('alt', 10, 6, 'alt', '[inStock]', [[58, '[else]']], [[94, 'Ship()'], [152, 'Backorder()']]) +
      mini('opt', 400, 6, 'opt', '[isPremium]', [], [[104, 'AddBonusPoints()'], [134, 'ok', 'r']]) +
      mini('loop', 10, 200, 'loop', '[for each item]', [], [[104, 'Reserve(item)'], [134, 'reserved', 'r']]) +
      mini('par', 400, 200, 'par', '', [[58, '']], [[94, 'Notify()', 'async'], [152, 'Audit()', 'async']]);
  })();

  /* ---------- example / build: checkout ---------- */
  const X = { u: 50, e: 190, s: 345, o: 480, i: 610, p: 735, b: 860 }, BOT = 640;
  const ex = [
    S(0, lifeline('customer', X.u, 22, BOT, 'Customer', { actor: true }) +
      lifeline('endpoint', X.e, 40, BOT, ':CheckoutApi', { w: 112 }) +
      lifeline('service', X.s, 40, BOT, ':OrderService', { w: 118 }) +
      lifeline('inventory', X.i, 40, BOT, ':Inventory', { w: 100 }) +
      lifeline('payments', X.p, 40, BOT, ':Payments', { w: 100 }) +
      lifeline('bus', X.b, 40, BOT, ':EventBus', { w: 96, c: 'c-amber' })),
    S(1, activation(null, X.e, 120, 615) + msg('post', X.u, X.e - 6, 120, 'POST /checkout')),
    S(2, activation(null, X.s, 156, 585) + msg('place', X.e + 6, X.s - 6, 156, 'PlaceOrderAsync(cart)')),
    S(3, msg('create', X.s + 6, X.o - 42, 202, '\u00ABcreate\u00BB', { kind: 'create' }) + lifeline('order', X.o, 186, BOT, ':Order', { w: 84, c: 'c-green' })),
    S(4, fragment('loop', 300, 236, 350, 92, 'loop', '[for each item in cart]') + activation(null, X.i, 276, 306) +
      msg(null, X.s + 6, X.i - 6, 276, 'ReserveAsync(item)') + msg(null, X.i - 6, X.s + 6, 306, 'reserved', { kind: 'reply' })),
    S(5, activation(null, X.p, 358, 388) + msg('charge', X.s + 6, X.p - 6, 358, 'ChargeAsync(total)') + msg('paid', X.p - 6, X.s + 6, 388, 'paid', { kind: 'reply' })),
    S(6, fragment('alt', 300, 408, 350, 120, 'alt', '[paid]', { operands: [[60, '[else]']] }) + activation(null, X.o, 444, 464) +
      msg(null, X.s + 6, X.o - 6, 444, 'MarkPaid()') + activation(null, X.i, 500, 520) + msg(null, X.s + 6, X.i - 6, 500, 'ReleaseAllAsync(items)')),
    S(7, msg('async', X.s + 6, X.b, 552, 'Publish(OrderPlaced)', { kind: 'async', lx: 700 })),
    S(8, msg('result', X.s - 6, X.e + 6, 585, 'orderId', { kind: 'reply' }) + msg('created', X.e - 6, X.u, 615, '201 Created', { kind: 'reply' }))
  ].join('');
  const exParts = {
    customer: ['Customer', 'An actor lifeline: someone outside the system who starts the scenario.'],
    endpoint: 'The minimal API endpoint that receives the HTTP request.',
    service: 'The application service that runs the use case. Its long activation bar shows that it is busy for the whole scenario.',
    inventory: 'The inventory service, reached through an interface.', payments: 'The payment gateway, reached through an interface.',
    bus: 'The event bus (for example a message broker). Messages to it are asynchronous.',
    post: ['POST /checkout', 'A synchronous request from the customer. Its reply is the last message at the bottom.'],
    place: ['PlaceOrderAsync(cart)', 'A synchronous call (filled arrowhead): the endpoint waits for the result.'],
    create: ['\u00ABcreate\u00BB', 'A create message: <code>new Order(...)</code>. The new lifeline\u2019s head starts at the height of the message, because the object did not exist before.'],
    order: 'The Order object created during the scenario.',
    loop: ['loop', 'A loop fragment: its content repeats while the guard holds, here once per cart item (<code>foreach</code>).'],
    charge: ['ChargeAsync(total)', 'A call to the payment gateway, with its reply (dashed) carrying the result.'], paid: ['paid', 'The reply message: the return value of ChargeAsync.'],
    alt: ['alt', 'An alt fragment is an if/else: only the operand whose guard is true runs. The dashed line separates the operands.'],
    async: ['Publish(OrderPlaced)', 'An asynchronous message (open arrowhead): the service hands the event to the bus and does not wait for anybody to handle it.'],
    result: ['orderId', 'The reply to PlaceOrderAsync.'], created: ['201 Created', 'The HTTP response going back to the customer.']
  };

  const code = `
app.MapPost("/checkout", async (Cart cart, OrderService orders) => // @post,endpoint
{
    var id = await orders.PlaceOrderAsync(cart); // @place,result
    return Results.Created($"/orders/{id}", id); // @created
});

public sealed class OrderService( // @service
    IInventory inventory, IPayments payments, IEventBus bus) // @inventory,payments,bus
{
    public async Task<Guid> PlaceOrderAsync(Cart cart) // @place
    {
        var order = new Order(cart); // @create,order
        foreach (var item in cart.Items) // @loop
            await inventory.ReserveAsync(item); // @loop

        var paid = await payments.ChargeAsync(order.Total); // @charge,paid
        if (paid) // @alt
            order.MarkPaid(); // @alt
        else // @alt
            await inventory.ReleaseAllAsync(cart.Items); // @alt

        await bus.Publish(new OrderPlaced(order.Id)); // @async
        return order.Id; // @result
    }
}`;

  DPS.figures['uml-sequence'] = [
    { title: 'Lifelines and messages', w: 790, h: 448, svg: anatomy.replace(/data-s="c"/g, ''),
      caption: 'Time runs downwards. Each vertical dashed line is one participant; each horizontal arrow is one message.',
      parts: {
        frame: ['Frame', 'The <code>sd</code> frame names the interaction (sd = sequence diagram). It is optional for a single diagram but lets other diagrams <code>ref</code>erence it.'],
        time: ['Time', 'Time flows from top to bottom. Horizontal distance means nothing; vertical order means everything.'],
        actor: ['Actor', 'A lifeline for a person or external system, drawn as a stick figure.'],
        lifeline: ['Lifeline', 'A lifeline: a head box with <code>name:Type</code> (here an anonymous <code>:Client</code>) and a dashed line for its life during the scenario.'],
        act: ['Activation', 'An activation bar (execution specification): the object is running a method, or waiting for one it called.'],
        found: ['Message', 'A message: a call or a signal from one lifeline to another, labeled with the operation and its arguments.'],
        sync: ['Synchronous call', 'Solid line, filled arrowhead: a synchronous call. The caller waits until the reply comes back.'],
        self: ['Self call', 'A message to itself: a method calling another method of the same object. A small stacked activation shows the nested call.'],
        create: ['Create', 'Dashed line with an open arrow to the head of a new lifeline: the object is created at that moment.'],
        created: ['Created lifeline', 'The head of a created object is drawn at the height of its create message, not at the top.'],
        async: ['Asynchronous', 'Solid line, open arrowhead: an asynchronous message. The sender continues immediately; there is no reply.'],
        destroy: ['Destruction', 'A message that ends the object\u2019s life; the big X marks the end of the lifeline (in .NET: <code>Dispose()</code> or the end of a <code>using</code> block).'],
        reply: ['Reply', 'Dashed line, open arrowhead: the reply to a synchronous call, labeled with the returned value.']
      } },
    { title: 'Combined fragments: if, optional, loops and parallel', w: 790, h: 386, svg: frags,
      caption: 'A fragment is a box with an operator in the corner and guards in square brackets. They give sequence diagrams the control flow of code.',
      parts: {
        alt: ['alt', '<b>alt</b>: alternatives, like <code>if / else</code> or <code>switch</code>. Exactly one operand runs: the first whose guard is true; <code>[else]</code> catches the rest.'],
        opt: ['opt', '<b>opt</b>: an optional part, like an <code>if</code> without <code>else</code>.'],
        loop: ['loop', '<b>loop</b>: repeat while the guard holds. <code>loop(1, 3)</code> sets a minimum and maximum number of iterations.'],
        par: ['par', '<b>par</b>: the operands run in parallel, like <code>await Task.WhenAll(a, b)</code>. Other operators: <b>break</b>, <b>critical</b>, <b>neg</b>, <b>ref</b> (use another diagram), <b>seq</b>, <b>strict</b>.']
      } }
  ];
  DPS.figures['uml-sequence:example'] = [
    { title: 'Checking out an order', w: 920, h: 650, svg: ex.replace(/data-s="\d+"/g, ''), parts: exParts,
      caption: 'One scenario from the HTTP request to the response: calls, a created object, a loop, an alternative and an event.' }
  ];

  DPS.registerPattern({
    id: 'uml-sequence',
    kind: 'diagram',
    name: 'Sequence Diagram',
    section: 'uml',
    category: 'Interaction',
    tagline: 'The messages objects exchange over time to carry out one scenario.',
    learn: {
      intro: {
        text: `<p>A <strong>sequence diagram</strong> shows <em>one scenario</em>: which objects take part and which messages they send each other, in order. Where a class diagram tells you what <em>can</em> talk to what, a sequence diagram tells you what <em>does</em> happen when a customer clicks "Pay".</p>
<p>It is the most popular of the four <strong>interaction diagrams</strong> because it reads like a story from top to bottom, and because it maps almost line by line to code: each arrow is a method call, each dashed arrow back is a return value, each fragment is an <code>if</code> or a loop. That makes it the best tool to explain a design pattern at runtime, to design an API flow, or to debug a distributed call chain.</p>`,
        idea: 'Participants go across the top, time goes down. Read the arrows from top to bottom and you have read the scenario.',
        how: ['Read the <b>heads</b> from left to right: who takes part. Put the initiator on the left.',
          'Follow the <b>arrows</b> top to bottom. Filled arrowhead: synchronous call; open arrowhead: asynchronous message; dashed: reply or creation.',
          'Watch the <b>activation bars</b>: they show who is busy, and that a call has not returned yet.',
          'Read <b>fragments</b> like code blocks: <code>alt</code> = if/else, <code>opt</code> = if, <code>loop</code> = loop, <code>par</code> = in parallel. Guards are in square brackets.',
          'Notice what is <b>not</b> there: objects that are not on the diagram are not involved in this scenario.'],
        principles: ['Explaining a scenario', 'API and service flows', 'Debugging call chains', 'Patterns at runtime']
      },
      notation: [
        ['Lifeline', 'head box <code>name : Type</code> + dashed line', 'a participant during this scenario'],
        ['Synchronous message', 'solid line, filled arrowhead', 'a call; the caller waits'],
        ['Asynchronous message', 'solid line, open arrowhead', 'a signal or event; the caller does not wait'],
        ['Reply', 'dashed line, open arrowhead', 'return value of a synchronous call'],
        ['Create', 'dashed line to a lifeline head', '<code>new</code>'],
        ['Destroy', 'big <b>X</b> at the end of a lifeline', 'end of life, <code>Dispose()</code>'],
        ['Activation', 'thin rectangle on a lifeline', 'a method is running'],
        ['Found / lost message', 'arrow from or to a black dot', 'from an unknown sender, or never arrives'],
        ['Combined fragment', 'box with <code>alt</code>, <code>opt</code>, <code>loop</code>, <code>par</code>, <code>break</code>, <code>ref</code>\u2026', 'control flow; guards in <code>[ ]</code>'],
        ['Interaction use', '<code>ref</code> box over lifelines', '"see the other diagram"'],
        ['Duration constraint', '<code>{&lt; 2 s}</code> beside the messages', 'a timing requirement']
      ],
      exampleTitle: 'Checking out an order in ASP.NET Core',
      mappingIntro: 'Sequence diagrams translate to code almost line by line. That is why they are the best partner of the class diagram.',
      mapping: [
        ['Synchronous message <code>PlaceOrderAsync(cart)</code>', 'var id = await orders.PlaceOrderAsync(cart);'],
        ['Reply <code>orderId</code>', 'return order.Id;'],
        ['Create message', 'var order = new Order(cart);'],
        ['<code>loop [for each item]</code>', 'foreach (var item in cart.Items) { ... }'],
        ['<code>alt [paid] / [else]</code>', 'if (paid) { ... } else { ... }'],
        ['<code>opt [isPremium]</code>', 'if (customer.IsPremium) { ... }'],
        ['<code>par</code>', 'await Task.WhenAll(NotifyAsync(), AuditAsync());'],
        ['Asynchronous message', 'await bus.Publish(new OrderPlaced(order.Id)); // no reply expected'],
        ['Destruction', 'using var scope = provider.CreateScope(); // X at the end of the block']
      ],
      mistakes: [
        '<b>Confusing <code>await</code> with an asynchronous message.</b> <code>await</code> still waits for the result, so it is a <em>synchronous</em> message in UML. A UML asynchronous message is fire-and-forget: an event, a queue message, a signal.',
        '<b>Drawing every getter.</b> Show the messages that explain the scenario. Hide trivial calls or summarize them in a note.',
        '<b>One diagram for all paths.</b> Many nested alt fragments make the diagram unreadable. Draw the main success scenario, then separate diagrams (or <code>ref</code>) for the important alternatives.',
        '<b>Replies with no source.</b> A reply must go back to the lifeline that made the call, and only after the call\u2019s activation ends.',
        '<b>Classes instead of objects.</b> Lifelines are participants (instances or roles), so write <code>:OrderService</code> or <code>svc:OrderService</code>, not just a class name.'
      ],
      whenUse: ['You want to explain or design one concrete scenario.', 'A bug spans several classes or services and you need to see the order of calls.', 'You document how a pattern behaves at runtime (Observer notifications, Chain of Responsibility hand-offs).', 'You design a distributed flow: retries, timeouts, events.'],
      whenNot: ['You need the overall structure: use a class or component diagram.', 'The logic is mostly branching inside one method: an activity diagram (or the code) is clearer.', 'There are too many paths to fit on one page.'],
      dotnet: [
        '<b>Mermaid</b> <code>sequenceDiagram</code> and <b>PlantUML</b> are the usual text formats; both support <code>alt</code>, <code>loop</code>, <code>par</code> and activations.',
        'Distributed traces (OpenTelemetry in .NET, viewed in Jaeger, Zipkin, Aspire dashboard or Application Insights) are sequence diagrams drawn from real calls: each span is an activation.',
        'Visual Studio Enterprise could once generate sequence diagrams from code; today most teams draw them from text or read them from traces.'
      ],
      history: '<p>Sequence diagrams come from <em>message sequence charts</em> used in telecoms (ITU Z.120, 1992) and Ivar Jacobson\u2019s interaction diagrams in Objectory. UML 2.0 (2005) added combined fragments, which made them precise enough to describe real control flow.</p>',
      seenIn: [
        ['observer', 'The subject notifies each observer in a loop.'],
        ['chain-of-responsibility', 'A request passes from handler to handler until one handles it.'],
        ['saga-orchestration', 'The orchestrator calls each service and runs compensations in reverse.'],
        ['retry', 'A loop fragment with a guard that limits the attempts.']
      ],
      related: ['uml-communication', 'uml-interaction-overview', 'uml-timing', 'uml-class']
    },
    build: {
      intro: '<p>Draw the checkout scenario one message at a time and see the C# line it comes from. Use <kbd>\u2190</kbd> and <kbd>\u2192</kbd> or the buttons.</p>',
      w: 920, h: 650, svg: ex, code,
      steps: [
        { t: '<p><b>Line up the participants.</b> The initiator (the customer) goes on the left, then the objects in the order they are first used. Each gets a head box and a dashed lifeline.</p>', tags: ['endpoint', 'service', 'inventory', 'payments', 'bus'] },
        { t: '<p><b>The trigger.</b> The customer sends <code>POST /checkout</code>. The endpoint becomes active: the thin bar shows it is busy until it replies at the very bottom.</p>', tags: ['post'] },
        { t: '<p><b>A synchronous call.</b> The endpoint calls <code>PlaceOrderAsync(cart)</code> and waits for the result: solid line, filled arrowhead.</p>', tags: ['place'] },
        { t: '<p><b>Creating an object.</b> <code>new Order(cart)</code> is a create message: dashed, pointing at the head of a new lifeline, which starts at that height.</p>', tags: ['create'] },
        { t: '<p><b>A loop.</b> The <code>foreach</code> becomes a <code>loop</code> fragment with a guard. Inside, one call and its reply stand for every iteration.</p>', tags: ['loop'] },
        { t: '<p><b>Call and reply.</b> The service asks the payment gateway to charge the total. The dashed reply carries the result, <code>paid</code>.</p>', tags: ['charge'] },
        { t: '<p><b>An alternative.</b> The <code>if / else</code> becomes an <code>alt</code> fragment with two operands separated by a dashed line. Only one runs.</p>', tags: ['alt'] },
        { t: '<p><b>An asynchronous message.</b> The service publishes <code>OrderPlaced</code> to the bus. Open arrowhead: nobody replies, and the consumers will handle it later, on their own time.</p>', tags: ['async'] },
        { t: '<p><b>Replies unwind the stack.</b> The service returns the order id, the endpoint returns <code>201 Created</code>. The activation bars end where the replies leave.</p>', tags: ['result', 'created'] }
      ]
    },
    quiz: [
      { q: 'In a sequence diagram, what does the vertical axis represent?', options: ['How important each message is', 'Time, flowing downwards', 'The class hierarchy, base types first', 'Memory'], answer: 1, explain: 'Messages lower on the page happen later.' },
      { q: 'A solid line with a filled arrowhead is\u2026', options: ['A reply', 'An asynchronous message', 'A synchronous call', 'A create message'], answer: 2, explain: 'Filled arrowhead = synchronous: the caller waits for the reply.' },
      { q: 'How do you show an if/else in a sequence diagram?', options: ['An opt fragment with a guard for each branch', 'An alt fragment with one guarded operand per branch', 'A loop fragment whose guard picks the branch', 'A break fragment followed by the else messages'], answer: 1, explain: 'alt holds alternatives separated by dashed lines, each with a guard.' },
      { q: 'Publishing an event to a message broker without waiting for consumers is best drawn as\u2026', options: ['A synchronous message (filled arrowhead)', 'An asynchronous message (open arrowhead)', 'A dashed reply arrow back to the broker', 'A create message that starts the consumer'], answer: 1, explain: 'The sender does not wait for any reply.' },
      { q: 'Your C# code awaits a call: var x = await repo.GetAsync(id). In UML this is\u2026', options: ['Asynchronous, because await does not block a thread', 'Synchronous: the caller waits for the result', 'A message inside a par fragment', 'A found message with no known sender'], answer: 1, explain: 'await suspends the method until the result arrives, so from the scenario\u2019s point of view the call is synchronous.' },
      { q: 'What does an activation bar show?', options: ['The period in which the object exists in memory', 'The object is executing (or waiting inside) a method', 'The time the object waits in a queue', 'The object is locked by another thread'], answer: 1, explain: 'It is the execution specification of a method.' },
      { q: 'Which fragment runs two operands at the same time?', options: ['alt', 'opt', 'par', 'ref'], answer: 2, explain: 'par = parallel, like Task.WhenAll.' },
      { q: 'Where is the head of an object created during the scenario drawn?', options: ['At the top, in line with all other heads', 'At the height of its create message', 'At the bottom, after the last message', 'Next to its first outgoing message'], answer: 1, explain: 'The lifeline starts when the object is created.' }
    ]
  });
})();
