(function () {
  const { S, G, port, line, lollipop, socket, note, T } = DPS.uk;
  const part = (k, x, y, w, hh, name, o = {}) => `<g${k ? ` data-k="${k}"` : ''}><rect class="fs ${o.c || 'c-green'}${o.dash ? ' fdash' : ''}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="2"/>` +
    T(x + w / 2, y + hh / 2 + 5, name, { cls: 'fbold' }) + (o.mult ? T(x + w - 6, y + 14, o.mult, { cls: 'fsm', a: 'end' }) : '') + '</g>';
  const outer = (k, x, y, w, hh, name) => `<g data-k="${k}"><rect class="fs c-neutral" x="${x}" y="${y}" width="${w}" height="${hh}" rx="3"/>` +
    `<line class="fsep" x1="${x}" y1="${y + 30}" x2="${x + w}" y2="${y + 30}"/>` + T(x + w / 2, y + 20, name, { cls: 'fbold' }) + '</g>';

  const anatomy =
    outer('classifier', 120, 20, 540, 260, 'Car') +
    part('part', 170, 80, 170, 54, 'e : Engine') +
    part('mult', 440, 80, 170, 54, 'w : Wheel', { mult: '[4]' }) +
    G('connector', line(340, 107, 440, 107, { end: 'none' }) + T(390, 99, 'axle', { cls: 'fsm' })) +
    port('port', 120, 107) + G('port', T(112, 96, 'p : Ignition', { cls: 'fsm', a: 'end' })) +
    G('delegate', line(126, 107, 170, 107, { end: 'open' })) +
    part('ref', 170, 190, 170, 54, 'd : Driver', { dash: true, c: 'c-violet' }) +
    G('connector2', line(255, 190, 255, 134, { end: 'none' })) +
    T(390, 300, 'Parts are owned (solid); a dashed box is a reference to something owned elsewhere.', { cls: 'fsm fmuted' });

  const mod = [
    S(0, outer('module', 60, 20, 680, 330, 'CheckoutModule')),
    S(1, port('http', 60, 120) + G('http', lollipop(null, 54, 120, 'l', 'IOrders', { tx: 20, ty: 104, a: 'middle' }))),
    S(2, part('handler', 130, 95, 210, 50, 'h : PlaceOrderHandler') + G('d1', line(66, 120, 130, 120, { end: 'open' }))),
    S(3, part('validator', 130, 230, 210, 50, 'v : OrderValidator') + G('c1', line(235, 145, 235, 230, { end: 'none' }))),
    S(4, part('repo', 450, 95, 220, 50, 'r : EfOrderRepository') + G('c2', line(340, 120, 450, 120, { end: 'none' }) + T(395, 112, 'IOrderRepository', { cls: 'fsm' }))),
    S(5, part('db', 450, 230, 220, 50, 'c : ShopDbContext') + G('c3', line(560, 145, 560, 230, { end: 'none' })) +
      port('sqlport', 740, 255) + G('d2', line(670, 255, 734, 255, { end: 'open' })) + G('sqlport', socket(null, 746, 255, 'r', 'SQL', { tx: 780, ty: 236 }))),
    S(6, note('wiring', 130, 300, 420, 'Each connector is a constructor parameter; the DI container makes the links.'))
  ].join('');
  const code = `
// The module: everything one feature needs, wired by DI // @module
public static class CheckoutModule
{
    public static IServiceCollection AddCheckout(this IServiceCollection s) // @module
        => s.AddScoped<IOrders, PlaceOrderHandler>() // @http,handler,d1
            .AddScoped<IValidator<Cart>, OrderValidator>() // @validator
            .AddScoped<IOrderRepository, EfOrderRepository>() // @repo
            .AddDbContext<ShopDbContext>(o => o.UseSqlServer("...")); // @db,sqlport,d2
}

internal sealed class PlaceOrderHandler( // @handler
    IValidator<Cart> validator, // @c1
    IOrderRepository orders) : IOrders // @c2,http
{ /* ... */ }

internal sealed class EfOrderRepository(ShopDbContext db) // @repo,c3
    : IOrderRepository { /* ... */ }`;

  DPS.figures['uml-composite'] = [
    { title: 'Parts, ports and connectors', w: 780, h: 310, svg: anatomy,
      caption: 'A composite structure diagram opens one class (or component) and shows the parts it is made of and how they are wired inside.',
      parts: {
        classifier: ['Structured classifier', 'The class being opened up: here Car. Everything inside the big box belongs to one Car object.'],
        part: ['Part', 'A part is a property in a role: <code>e : Engine</code> means "the engine of this car". It is not every Engine, only this car\u2019s.'],
        mult: ['Multiplicity', 'A multiplicity on a part: a car has four wheels.'],
        connector: ['Connector', 'A connector links two parts <em>inside this context</em>: this car\u2019s engine drives this car\u2019s wheels. An association would say every engine is linked to wheels.'],
        port: ['Port', 'A port on the boundary is the only way in from outside.'],
        delegate: ['Delegation', 'A delegation connector forwards what arrives at the port to the part that handles it.'],
        ref: ['Reference (not owned)', 'A dashed box is a part that the car uses but does not own: the driver exists without the car.'],
        connector2: ['Connector', 'The driver is connected to the engine (through the pedals) in this context.']
      } }
  ];
  DPS.figures['uml-composite:example'] = [
    { title: 'Inside a checkout module', w: 800, h: 365, svg: mod.replace(/data-s="\d+"/g, ''),
      caption: 'The parts are the services registered for the module; the connectors are constructor parameters; the ports are the interfaces at its edges.',
      parts: {
        module: ['CheckoutModule', 'The structured classifier: one feature module.'], http: ['Port IOrders', 'The port through which callers reach the module.'],
        handler: 'The part that implements IOrders.', d1: ['Delegation', 'Calls on the port are delegated to the handler.'],
        validator: 'A validator part, used by the handler.', c1: ['Connector', 'The handler\u2019s constructor receives the validator.'],
        repo: 'The repository part.', c2: ['Connector', 'Connected through the IOrderRepository interface.'],
        db: 'The EF Core context part.', c3: ['Connector', 'The repository receives the DbContext.'],
        sqlport: ['Port SQL', 'Requests leave the module towards the database through this port.'], d2: ['Delegation', 'The DbContext\u2019s connection goes out through the SQL port.'],
        wiring: ['Note', 'In .NET, a composite structure diagram of a module is almost a picture of its DI registrations.']
      } }
  ];

  DPS.registerPattern({
    id: 'uml-composite', kind: 'diagram', name: 'Composite Structure Diagram', section: 'uml', category: 'Structural',
    tagline: 'The internal parts of one class or component and how they are wired together.',
    learn: {
      intro: {
        text: `<p>A <strong>composite structure diagram</strong> looks <em>inside</em> one class or component. It shows the <strong>parts</strong> it is made of, the <strong>connectors</strong> between those parts and the <strong>ports</strong> through which the outside world talks to it.</p>
<p>Its key idea is <em>context</em>. A class diagram says "an Engine can be linked to Wheels"; a composite structure says "in <em>this</em> car, <em>this</em> engine drives <em>these</em> four wheels". That makes it a good fit for modules wired by dependency injection, for embedded systems, and for showing the roles objects play inside a pattern (UML calls that a <em>collaboration</em>).</p>`,
        idea: 'Open the box: parts in roles, connected in this context, reachable only through ports.',
        how: ['Read the <b>outer box</b>: the class or component being opened.', 'Read each <b>part</b> as <code>role : Type [multiplicity]</code>. Dashed parts are references, not owned.', 'Follow the <b>connectors</b>: links that exist only inside this context.', 'Find the <b>ports</b> on the border and the delegation connectors that pass requests to the parts.'],
        principles: ['Module internals', 'DI wiring', 'Collaborations in patterns', 'Embedded systems']
      },
      notation: [
        ['Part', 'solid box <code>role : Type</code>', 'an owned property playing a role'],
        ['Reference property', 'dashed box', 'used but not owned'],
        ['Connector', 'plain line between parts', 'a link valid inside this context'],
        ['Port', 'small square on the border', 'an interaction point'],
        ['Delegation connector', 'arrow from port to part', 'forward requests'],
        ['Collaboration', 'dashed ellipse with roles', 'the roles of a pattern and how they cooperate']
      ],
      exampleTitle: 'Inside a checkout module',
      mapping: [
        ['Part <code>h : PlaceOrderHandler</code>', 's.AddScoped<IOrders, PlaceOrderHandler>();'],
        ['Connector h \u2014 r', 'internal sealed class PlaceOrderHandler(IOrderRepository orders) { }'],
        ['Port <code>IOrders</code>', 'public interface IOrders { } // the only public type'],
        ['Reference (dashed) part', '// injected singleton owned by the host, e.g. ILogger<T>']
      ],
      mistakes: ['<b>Using it as a class diagram.</b> Parts are roles in one context, not types in general.', '<b>Forgetting ports.</b> If outside callers reach parts directly, the box is not encapsulating anything.', '<b>Drawing every class of a big module.</b> Show the parts that matter for the question.'],
      whenUse: ['You explain how a module or component is wired inside.', 'The same type plays different roles in different places.', 'You document the roles of a design pattern (a UML collaboration).'],
      whenNot: ['A class diagram plus a short note says the same thing.', 'The internals are trivial (one class).'],
      dotnet: ['A module\u2019s <code>AddXxx(this IServiceCollection)</code> extension method is the textual version of this diagram.', 'Keep parts <code>internal</code> and expose ports as public interfaces to make the box real.', 'PlantUML and Enterprise Architect support composite structures; Mermaid does not.'],
      seenIn: [['facade', 'The facade is the port; the subsystem classes are the parts.'], ['mediator', 'Colleagues are parts connected only through the mediator.'], ['clean', 'Each project is a structured component with ports at its boundaries.']],
      related: ['uml-component', 'uml-class', 'uml-object']
    },
    build: {
      intro: '<p>Open a checkout module and draw what is inside, next to the DI registrations and constructors that create it.</p>',
      w: 800, h: 365, svg: mod, code,
      steps: [
        { t: '<p><b>The box to open.</b> One feature module, shown as a structured classifier.</p>', tags: ['module'] },
        { t: '<p><b>A port.</b> Callers reach the module only through <code>IOrders</code>.</p>', tags: ['http'] },
        { t: '<p><b>The first part and a delegation.</b> The handler implements the port; requests are forwarded to it.</p>', tags: ['handler', 'd1'] },
        { t: '<p><b>A connector.</b> The handler needs a validator; the constructor parameter is the connector.</p>', tags: ['validator', 'c1'] },
        { t: '<p><b>Another part and connector.</b> The handler stores orders through the repository interface.</p>', tags: ['repo', 'c2'] },
        { t: '<p><b>Leaving the module.</b> The DbContext reaches SQL Server through a port on the other side.</p>', tags: ['db', 'c3', 'sqlport', 'd2'] },
        { t: '<p><b>Compare with the code.</b> Parts = registrations, connectors = constructor parameters, ports = public interfaces.</p>', tags: [] }
      ]
    },
    quiz: [
      { q: 'What does a composite structure diagram show?', options: ['The parts, ports and connectors inside one classifier', 'The nodes and artifacts the classifier is deployed to', 'The messages between parts over time', 'The states a component moves through'], answer: 0, explain: 'It opens one structured classifier.' },
      { q: 'What is the difference between a connector and an association?', options: ['A connector is drawn dashed, an association solid', 'A connector holds only inside its enclosing classifier', 'A connector always has multiplicity 1', 'Associations exist only at runtime'], answer: 1, explain: 'Connectors link parts in this context; associations hold for all instances of the types.' },
      { q: 'A dashed part box means\u2026', options: ['It is abstract', 'It is referenced, not owned', 'It is optional (0..1)', 'It is created lazily, on first use'], answer: 1, explain: 'Dashed = reference property.' },
      { q: 'In a .NET module, what usually plays the role of the connectors?', options: ['Constructor parameters filled by DI', 'Static fields set at startup', 'Events raised between the parts', 'Base classes shared by the parts'], answer: 0, explain: 'The container connects parts through their constructors.' }
    ]
  });
})();
