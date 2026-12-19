(function () {
  const { S, G, actor, usecase, boundary, line, note, T } = DPS.uk;

  const anatomy =
    boundary('boundary', 200, 16, 390, 330, 'Online Shop') +
    actor('actor', 90, 50, 'Customer') + actor('gen-actor', 90, 230, 'Member', { c: 'c-violet' }) +
    G('gen', line(90, 230, 90, 132, { end: 'tri' })) +
    actor('secondary', 700, 150, 'Payment provider', { c: 'c-green' }) +
    usecase('usecase', 320, 75, 80, 28, 'Browse catalog') +
    usecase('base', 320, 170, 80, 28, 'Place order') +
    usecase('included', 495, 250, 78, 28, 'Pay') +
    usecase('extending', 495, 110, 78, 28, 'Apply coupon') +
    usecase(null, 320, 300, 80, 28, 'Track order') +
    G('assoc', line(118, 82, 240, 75, { end: 'none' }) + line(118, 92, 242, 165, { end: 'none' })) +
    G('assoc2', line(118, 272, 240, 298, { end: 'none' })) +
    G('include', line(380, 188, 440, 230, { dash: true, end: 'open', label: '\u00ABinclude\u00BB', lx: 418, ly: 200, la: 'start' })) +
    G('extend', line(470, 136, 380, 152, { dash: true, end: 'open', label: '\u00ABextend\u00BB', lx: 448, ly: 160, la: 'start' })) +
    G('assoc3', line(573, 245, 684, 190, { end: 'none' }));

  const food = [
    S(0, boundary('app', 190, 16, 420, 390, 'Food delivery app')),
    S(1, actor('customer', 80, 60, 'Customer') + usecase('order', 330, 90, 76, 28, 'Order food') + G('a1', line(108, 92, 254, 90, { end: 'none' }))),
    S(2, usecase('pay', 500, 300, 76, 28, 'Pay') + G('inc', line(358, 116, 452, 278, { dash: true, end: 'open', label: '\u00ABinclude\u00BB', lx: 372, ly: 160, la: 'start' })) +
      actor('psp', 720, 300, 'Payment service', { c: 'c-green' }) + G('a2', line(576, 300, 692, 330, { end: 'none' }))),
    S(3, usecase('track', 300, 230, 76, 28, 'Track delivery') + G('a3', line(108, 104, 236, 218, { end: 'none' }))),
    S(4, usecase('rate', 300, 350, 76, 28, 'Rate order') + G('ext', line(300, 322, 300, 258, { dash: true, end: 'open', label: '\u00ABextend\u00BB', lx: 308, ly: 294, la: 'start' }))),
    S(5, actor('restaurant', 720, 50, 'Restaurant', { c: 'c-violet' }) + usecase('accept', 500, 90, 76, 28, 'Accept order') + G('a4', line(576, 90, 692, 82, { end: 'none' }))),
    S(6, actor('courier', 720, 160, 'Courier', { c: 'c-violet' }) + usecase('deliver', 500, 195, 76, 28, 'Deliver order') + G('a5', line(576, 195, 692, 192, { end: 'none' }))),
    S(7, note('goal', 20, 330, 160, 'Each ellipse is a goal\nan actor reaches.\nNo order, no screens.'))
  ].join('');
  const code = `
// Each use case becomes an endpoint (or a MediatR request) // @app
var customer = app.MapGroup("/customer").RequireAuthorization("Customer"); // @customer,a1
customer.MapPost("/orders", PlaceFoodOrder.Handle); // @order
customer.MapGet("/orders/{id}/tracking", TrackDelivery.Handle); // @track,a3
customer.MapPost("/orders/{id}/rating", RateOrder.Handle); // @rate,ext

var restaurant = app.MapGroup("/restaurant").RequireAuthorization("Restaurant"); // @restaurant,a4
restaurant.MapPost("/orders/{id}/accept", AcceptOrder.Handle); // @accept

var courier = app.MapGroup("/courier").RequireAuthorization("Courier"); // @courier,a5
courier.MapPost("/deliveries/{id}/delivered", DeliverOrder.Handle); // @deliver

// PlaceFoodOrder.Handle always calls IPayments.ChargeAsync(...): «include» Pay // @pay,inc,psp,a2`;

  DPS.figures['uml-usecase'] = [
    { title: 'Actors, goals and the system boundary', w: 780, h: 360, svg: anatomy,
      caption: 'A use case diagram is a table of contents for the system\u2019s behavior: who uses it and for what.',
      parts: {
        boundary: ['System boundary', 'The rectangle is the system. Use cases inside, actors outside.'],
        actor: ['Actor', 'An actor is a role played by a person or another system that interacts with ours. "Customer", not "Maria".'],
        'gen-actor': ['Member', 'A more specific actor.'],
        gen: ['Actor generalization', 'Member inherits everything Customer can do, and can do more (Track order).'],
        secondary: ['Secondary actor', 'An external system the use case needs (here a payment provider). By convention primary actors on the left, secondary on the right.'],
        usecase: ['Use case', 'An ellipse names a goal the actor reaches with the system, as a verb phrase: "Browse catalog".'],
        base: ['Base use case', 'Place order: a base use case that includes Pay and can be extended by Apply coupon.'],
        included: ['Included use case', 'Pay: always performed as part of Place order.'],
        extending: ['Extending use case', 'Apply coupon: optional behavior that may be added to Place order.'],
        assoc: ['Association', 'A plain line: this actor takes part in that use case.'], assoc2: ['Association', 'Member takes part in Track order.'],
        include: ['\u00ABinclude\u00BB', 'Dashed arrow from the base to the included use case: the base <em>always</em> runs it (like calling a function).'],
        extend: ['\u00ABextend\u00BB', 'Dashed arrow from the extension to the base: the extension <em>sometimes</em> adds behavior at an extension point. Note the reversed direction compared with include.'],
        assoc3: ['Association', 'The payment provider takes part in Pay.']
      } }
  ];
  DPS.figures['uml-usecase:example'] = [
    { title: 'A food delivery app', w: 800, h: 420, svg: food.replace(/data-s="\d+"/g, ''),
      caption: 'Three primary actors with different goals and one external service. Each ellipse later becomes a set of endpoints, tests and screens.',
      parts: {
        app: ['System', 'The food delivery app.'], customer: 'Primary actor: orders food.', order: 'Use case: order food.', a1: ['Association', 'Customer \u2014 Order food.'],
        pay: 'Use case: pay. Always part of ordering.', inc: ['\u00ABinclude\u00BB', 'Ordering always includes paying.'], psp: 'Secondary actor: the payment service.', a2: ['Association', 'Payment service \u2014 Pay.'],
        track: 'Use case: track the delivery.', a3: ['Association', 'Customer \u2014 Track delivery.'],
        rate: 'Use case: rate the order, optionally, while or after tracking.', ext: ['\u00ABextend\u00BB', 'Rating extends tracking: it happens only sometimes.'],
        restaurant: 'Primary actor: the restaurant.', accept: 'Use case: accept an order.', a4: ['Association', 'Restaurant \u2014 Accept order.'],
        courier: 'Primary actor: the courier.', deliver: 'Use case: deliver an order.', a5: ['Association', 'Courier \u2014 Deliver order.'],
        goal: ['Note', 'Use cases say <em>what</em>, never <em>how</em>.']
      } }
  ];

  DPS.registerPattern({
    id: 'uml-usecase', kind: 'diagram', name: 'Use Case Diagram', section: 'uml', category: 'Behavioral',
    tagline: 'Who uses the system and which goals they reach with it.',
    learn: {
      intro: {
        text: `<p>A <strong>use case diagram</strong> describes a system from the outside. It names the <strong>actors</strong> (roles of people or other systems) and the <strong>use cases</strong> (goals they reach with the system), and draws the system\u2019s <strong>boundary</strong> between them.</p>
<p>It is the simplest UML diagram and the one most often shown to non-developers. Ivar Jacobson introduced use cases in 1987, and they shaped how we write requirements: each ellipse stands for a story with a main success scenario and its alternatives, usually written as text. The diagram is the map; the text (or an activity or sequence diagram) is the territory.</p>`,
        idea: 'Stick figures outside, goals inside. The diagram answers "who can do what with this system?".',
        how: ['Read the <b>boundary</b>: everything inside is what we build.', 'Read the <b>actors</b>: roles, not people. Primary actors usually on the left, supporting systems on the right.', 'Read the <b>use cases</b> as verb phrases: goals with value for the actor.', 'Follow <b>\u00ABinclude\u00BB</b> (always) and <b>\u00ABextend\u00BB</b> (sometimes) between use cases, and generalization between actors.'],
        principles: ['Requirements', 'Scope', 'Talking with stakeholders', 'Planning tests and endpoints']
      },
      notation: [
        ['Actor', 'stick figure (or a box with \u00ABactor\u00BB)', 'a role outside the system'],
        ['Use case', 'ellipse with a verb phrase', 'a goal the actor reaches'],
        ['System boundary', 'rectangle with the system\u2019s name', 'what is in scope'],
        ['Association', 'plain line actor \u2014 use case', 'the actor takes part'],
        ['\u00ABinclude\u00BB', 'dashed arrow base \u2192 included', 'always performed as part of the base'],
        ['\u00ABextend\u00BB', 'dashed arrow extension \u2192 base', 'optionally adds behavior'],
        ['Generalization', 'hollow triangle', 'a more specific actor or use case']
      ],
      exampleTitle: 'A food delivery app',
      mappingTitle: 'From use cases to code',
      mappingIntro: 'Use cases are not code, but each one usually becomes one entry point: an endpoint, a command handler, a test scenario.',
      mapping: [
        ['Use case <code>Order food</code>', 'customer.MapPost("/orders", PlaceFoodOrder.Handle);'],
        ['Actor <code>Restaurant</code>', 'app.MapGroup("/restaurant").RequireAuthorization("Restaurant");'],
        ['\u00ABinclude\u00BB Pay', '// PlaceFoodOrder.Handle always calls payments.ChargeAsync(...)'],
        ['\u00ABextend\u00BB Rate order', 'customer.MapPost("/orders/{id}/rating", RateOrder.Handle); // optional']
      ],
      mistakes: ['<b>Drawing a flowchart.</b> Use cases have no order; arrows between them are only include, extend or generalization.', '<b>Screens or functions as use cases.</b> "Click Save" or "Validate input" are steps, not goals.', '<b>Include and extend the wrong way round.</b> Include points to the included case; extend points to the base case.', '<b>Too many ellipses.</b> 5\u201320 per diagram. Group the rest into separate diagrams per actor or area.'],
      whenUse: ['You agree the scope of a system with stakeholders.', 'You plan the work: each use case is a candidate epic or set of stories.', 'You want a checklist for acceptance tests and authorization rules.'],
      whenNot: ['You need the steps of a use case: write them as text or draw an activity or sequence diagram.', 'The system has one actor and two features.'],
      dotnet: ['Use cases map naturally to Vertical Slice features or MediatR request handlers: one folder per use case.', 'Actor roles map to ASP.NET Core authorization policies.', 'Mermaid has no native use case diagram; PlantUML does (<code>actor</code>, <code>usecase</code>, <code>rectangle</code>).'],
      history: '<p>Ivar Jacobson presented use cases at OOPSLA 1987 and made them central to the Objectory method; his <em>Use-Case 2.0</em> (2011) connects them with agile user stories.</p>',
      seenIn: [['vertical-slice', 'Each slice implements one use case end to end.'], ['cqrs', 'Use cases split naturally into commands and queries.'], ['clean', 'The Use Cases circle is named after them.']],
      related: ['uml-activity', 'uml-sequence', 'uml-interaction-overview']
    },
    build: {
      intro: '<p>Draw the use cases of a food delivery app and see how each one becomes an endpoint.</p>',
      w: 800, h: 420, svg: food, code,
      steps: [
        { t: '<p><b>Draw the boundary.</b> Name the system. Everything we build goes inside.</p>', tags: ['app'] },
        { t: '<p><b>The main actor and goal.</b> A customer wants to order food. The line means "takes part in".</p>', tags: ['customer', 'order'] },
        { t: '<p><b>An included use case.</b> Ordering always involves paying, which involves an external payment service (a secondary actor on the right).</p>', tags: ['pay', 'inc', 'psp'] },
        { t: '<p><b>Another goal</b> of the same actor.</p>', tags: ['track'] },
        { t: '<p><b>An extension.</b> Rating is optional extra behavior during tracking. The arrow points to the base use case.</p>', tags: ['rate', 'ext'] },
        { t: '<p><b>A second actor</b> with different goals and different permissions.</p>', tags: ['restaurant', 'accept'] },
        { t: '<p><b>A third actor.</b></p>', tags: ['courier', 'deliver'] },
        { t: '<p><b>Check the result.</b> Every actor has at least one goal; every goal has value on its own. No steps, no screens.</p>', tags: [] }
      ]
    },
    quiz: [
      { q: 'What does an actor represent?', options: ['One specific named user of the system', 'A role played by a person or external system', 'A class in the domain model that the user edits', 'A screen of the application'], answer: 1, explain: 'Actors are roles: Customer, not Maria.' },
      { q: 'Place order always performs Pay. Which relationship?', options: ['\u00ABextend\u00BB from Pay to Place order', '\u00ABinclude\u00BB from Place order to Pay', 'Generalization', 'Association'], answer: 1, explain: 'Always = include, arrow from the base to the included case.' },
      { q: 'Apply coupon sometimes adds behavior to Place order. Which way does the \u00ABextend\u00BB arrow point?', options: ['From Place order to Apply coupon', 'From Apply coupon to Place order', 'Both ways', 'No arrow'], answer: 1, explain: 'The extension points at the base use case it extends.' },
      { q: 'Which is a good use case name?', options: ['Click the Save button', 'Validate the email field', 'Order food', 'OrderController'], answer: 2, explain: 'A use case is a goal with value for the actor.' },
      { q: 'What does the rectangle around the use cases mean?', options: ['A package of related use cases', 'The system boundary', 'The team that builds the system', 'The deployment node'], answer: 1, explain: 'It separates what we build from the actors outside.' }
    ]
  });
})();
