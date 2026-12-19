(function () {
  const { S, G, comp, lollipop, socket, port, line, small, note, T } = DPS.uk;

  const anatomy =
    comp('comp', 280, 60, 220, 110, 'Ordering') +
    lollipop('provided', 500, 115, 'r', 'IOrders', { ty: 100 }) +
    socket('required', 390, 170, 'd', 'IStock', { tx: 410, ty: 214, a: 'start' }) +
    port('port', 390, 60) + G('port', T(402, 52, 'port :api', { cls: 'fsm', a: 'start' })) +
    comp('other', 67, 70, 150, 90, 'Payments', { c: 'c-green' }) +
    G('assembly', lollipop(null, 217, 115, 'r', '') + socket(null, 280, 115, 'l', '') + T(247, 92, 'IPayments', { cls: 'fsm' })) +
    comp('client', 600, 200, 170, 80, 'WebApp', { c: 'c-violet' }) +
    G('dep', line(660, 200, 545, 125, { dash: true, end: 'open', label: '\u00ABuse\u00BB', lx: 660, ly: 172, la: 'start' })) +
    G('realize', `<rect class="fbox fdash" x="40" y="214" width="160" height="46" rx="3"/>` + T(120, 234, 'OrderService', { cls: 'fbold fsm' }) + T(120, 250, 'realizes the component', { cls: 'fsm fmuted' }) + line(200, 226, 280, 160, { dash: true, end: 'open' }));

  const shop = [
    S(0, comp('web', 20, 160, 217, 90, 'WebShop', { c: 'c-violet' })),
    S(1, comp('ordering', 300, 120, 190, 170, 'Ordering', { ny: 70 }) + lollipop('iorders', 300, 205, 'l', 'IOrders', { tx: 270, ty: 236 })),
    S(2, G('a1', socket(null, 237, 205, 'r', ''))),
    S(3, comp('payments', 553, 110, 200, 90, 'Payments', { c: 'c-green' }) + G('a2', lollipop(null, 553, 160, 'l', '') + socket(null, 490, 160, 'r', '') + T(523, 138, 'IPayments', { cls: 'fsm' }))),
    S(4, comp('inventory', 553, 220, 200, 90, 'Inventory', { c: 'c-green' }) + G('a3', lollipop(null, 553, 250, 'l', '') + socket(null, 490, 250, 'r', '') + T(523, 228, 'IStock', { cls: 'fsm' }))),
    S(5, G('ext', `<rect class="fbox fdash" x="553" y="16" width="200" height="56" rx="3"/>` + T(653, 40, 'Stripe API', { cls: 'fbold' }) + T(653, 58, 'external system', { cls: 'fsm fmuted' })) + G('a4', line(653, 110, 653, 72, { dash: true, end: 'open' }))),
    S(6, note('swap', 20, 320, 330, 'Any component that provides IPayments\ncan replace Payments without touching\nOrdering: only the interface is shared.'))
].join('');
  const code = `
// Ordering.csproj: the component // @ordering
public interface IOrders { Task<Guid> PlaceAsync(Cart cart); } // @iorders
public interface IPayments { Task<bool> ChargeAsync(decimal amount); } // @a2
public interface IStock { Task ReserveAsync(Item item); } // @a3

internal sealed class OrderService(IPayments payments, IStock stock) : IOrders // @ordering,iorders
{ /* ... */ }

// Payments.csproj provides IPayments // @payments
internal sealed class StripePayments(HttpClient http) : IPayments { /* ... */ } // @payments,ext

// Inventory.csproj provides IStock // @inventory
internal sealed class StockService(StockDb db) : IStock { /* ... */ } // @inventory

// WebShop (Program.cs) requires IOrders and assembles everything // @web,a1
builder.Services.AddScoped<IOrders, OrderService>(); // @a1
builder.Services.AddScoped<IPayments, StripePayments>(); // @a2
builder.Services.AddScoped<IStock, StockService>(); // @a3`;

  DPS.figures['uml-component'] = [
    { title: 'Components and their interfaces', w: 780, h: 300, svg: anatomy,
      caption: 'A component is a replaceable unit that hides its inside behind provided and required interfaces.',
      parts: {
        comp: ['Component', 'A component: a box with the \u00ABcomponent\u00BB keyword or the small two-tab icon. In .NET: an assembly, a NuGet package or a service.'],
        provided: ['Provided interface', 'The "lollipop" (ball): an interface this component offers to others.'],
        required: ['Required interface', 'The "socket" (half circle): an interface this component needs from someone else.'],
        port: ['Port', 'A port: a named interaction point on the boundary that groups interfaces, like an API endpoint or a plug.'],
        assembly: ['Assembly connector', 'Ball in socket: the provided interface of one component satisfies the required interface of another. This is what dependency injection does at startup.'],
        other: ['Payments', 'A component that provides IPayments.'], client: ['WebApp', 'A component that uses Ordering.'],
        dep: ['Dependency', 'A dashed dependency is a simpler way to show that one component uses another.'],
        realize: ['Realizing classifier', 'The classes inside that implement the component. Usually hidden: that is the point of a component.']
      } }
  ];
  DPS.figures['uml-component:example'] = [
    { title: 'An online shop in components', w: 780, h: 390, svg: shop.replace(/data-s="\d+"/g, ''),
      caption: 'Each component could be a project in one solution or a separate service; the diagram is the same.',
      parts: {
        web: 'The web front end. It requires IOrders.', ordering: 'The ordering component: provides IOrders, requires IPayments and IStock.', iorders: ['IOrders', 'The interface Ordering provides.'],
        a1: ['WebShop \u2192 IOrders', 'The web shop\u2019s required interface is satisfied by Ordering\u2019s provided one.'],
        payments: 'Payments provides IPayments.', a2: ['IPayments', 'Ordering requires IPayments; Payments provides it.'],
        inventory: 'Inventory provides IStock.', a3: ['IStock', 'Ordering requires IStock; Inventory provides it.'],
        ext: ['Stripe API', 'An external system the Payments component depends on.'], a4: ['Uses Stripe', 'A plain dependency to an external system.'],
        swap: ['Note', 'Replaceability is the whole idea of components.']
      } }
  ];

  DPS.registerPattern({
    id: 'uml-component', kind: 'diagram', name: 'Component Diagram', section: 'uml', category: 'Structural',
    tagline: 'Replaceable parts of a system and the interfaces that connect them.',
    learn: {
      intro: {
        text: `<p>A <strong>component diagram</strong> shows a system as a set of <em>replaceable building blocks</em>. A component hides its classes and exposes only interfaces: the ones it <strong>provides</strong> (drawn as a ball, "lollipop") and the ones it <strong>requires</strong> (drawn as a socket). Wiring a ball into a socket is an <em>assembly</em>.</p>
<p>This is the level at which you talk about modules, NuGet packages, microservices or plug-ins. It is also the clearest picture of the Dependency Inversion Principle: a component never needs another component, only an interface that someone, somewhere, provides.</p>`,
        idea: 'Black boxes with plugs: balls are what a component offers, sockets are what it needs. Anything with the right ball can be plugged in.',
        how: ['Find the <b>components</b> (box with the component icon or keyword).', 'For each one, read the <b>balls</b> (provided) and <b>sockets</b> (required).', 'Follow the <b>assemblies</b>: which provider satisfies which need.', 'Look at <b>ports</b> on the boundary to see where the outside world connects.'],
        principles: ['Modular design', 'Service boundaries', 'Plug-in architectures', 'Dependency inversion']
      },
      notation: [
        ['Component', 'rectangle with \u00ABcomponent\u00BB or the two-tab icon', 'replaceable unit (assembly, package, service)'],
        ['Provided interface', 'ball ("lollipop")', 'what the component offers'],
        ['Required interface', 'socket (half circle)', 'what the component needs'],
        ['Assembly connector', 'ball inside a socket', 'a provider satisfies a requirement'],
        ['Port', 'small square on the border', 'a named interaction point'],
        ['Delegation connector', 'arrow from a port to an inner part', 'requests on the port are handled by that part']
      ],
      exampleTitle: 'An online shop in components',
      mapping: [
        ['Provided interface <code>IOrders</code>', 'internal sealed class OrderService : IOrders { }'],
        ['Required interface <code>IPayments</code>', 'internal sealed class OrderService(IPayments payments) : IOrders { }'],
        ['Assembly connector', 'builder.Services.AddScoped<IPayments, StripePayments>();'],
        ['Hidden realization', 'internal // only the interface is public']
      ],
      mistakes: ['<b>Drawing classes as components.</b> A component is bigger: a deployable or replaceable unit with its own interfaces.', '<b>Components that know each other directly.</b> If the arrow goes component to component, ask which interface is really needed.', '<b>Mixing ball and socket the wrong way.</b> The ball belongs to the provider, the socket to the consumer.'],
      whenUse: ['You design or document modules, packages or services and their contracts.', 'You plan to replace a part (a payment provider, a storage engine).', 'You explain a plug-in or hexagonal architecture.'],
      whenNot: ['You care about the classes inside one module: use a class diagram.', 'You care about machines and network: use a deployment diagram.'],
      dotnet: ['A component often maps to a project; making implementation classes <code>internal</code> and interfaces <code>public</code> enforces the black box.', 'Dependency injection performs the assemblies at startup (<code>AddScoped&lt;IPayments, StripePayments&gt;()</code>).', 'The C4 model\u2019s "component" level is a lighter-weight version of this diagram, often drawn with Structurizr.'],
      seenIn: [['hexagonal', 'Ports and adapters are provided and required interfaces.'], ['dip', 'Both sides depend on an interface, never on each other.'], ['api-gateway', 'The gateway is a component that provides one interface and requires many.']],
      related: ['uml-composite', 'uml-deployment', 'uml-package']
    },
    build: {
      intro: '<p>Assemble an online shop from components and see the interfaces and DI registrations behind each connector.</p>',
      w: 780, h: 390, svg: shop, code,
      steps: [
        { t: '<p><b>A component.</b> The web shop is a black box. We don\u2019t draw its classes.</p>', tags: ['web'] },
        { t: '<p><b>A provided interface.</b> Ordering offers <code>IOrders</code>: the ball on its border.</p>', tags: ['ordering', 'iorders'] },
        { t: '<p><b>A requirement satisfied.</b> The web shop needs <code>IOrders</code>; its socket wraps Ordering\u2019s ball. In code this is one DI registration.</p>', tags: ['a1'] },
        { t: '<p><b>Ordering has needs too.</b> It requires <code>IPayments</code>, provided by the Payments component.</p>', tags: ['payments', 'a2'] },
        { t: '<p><b>And stock.</b> <code>IStock</code> comes from Inventory.</p>', tags: ['inventory', 'a3'] },
        { t: '<p><b>External systems</b> are drawn as plain boxes at the edge, reached through a dependency.</p>', tags: ['ext'] },
        { t: '<p><b>Why it matters.</b> Ordering knows interfaces only. Swap Payments for another provider and nothing else changes.</p>', tags: [] }
      ]
    },
    quiz: [
      { q: 'What does the "lollipop" (ball) on a component mean?', options: ['A required interface', 'A provided interface', 'A port', 'A database'], answer: 1, explain: 'The ball is offered; the socket is needed.' },
      { q: 'An assembly connector shows\u2026', options: ['A component that inherits behavior from another', 'A provided interface plugged into a required one', 'A port that exposes an internal part', 'A deployment link between two components'], answer: 1, explain: 'Ball in socket.' },
      { q: 'In .NET, what typically performs the assembly at runtime?', options: ['The compiler, while linking assemblies', 'The dependency injection container', 'The garbage collector, on first use', 'The JIT compiler, per method'], answer: 1, explain: 'DI registrations connect interfaces to implementations.' },
      { q: 'What should a component expose?', options: ['All its classes', 'Only its interfaces', 'Its database schema', 'Nothing'], answer: 1, explain: 'A component is a black box behind its interfaces.' },
      { q: 'Which principle does the component diagram make most visible?', options: ['Dependency Inversion', 'Liskov Substitution', 'YAGNI', 'DRY'], answer: 0, explain: 'Components depend on interfaces, never directly on each other.' }
    ]
  });
})();
