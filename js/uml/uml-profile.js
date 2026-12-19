(function () {
  const { S, G, cls, pkg, line, note, T } = DPS.uk;

  const anatomy =
    pkg('profile', 20, 20, 400, 250, '\u00ABprofile\u00BB EFCore', { nameInTab: true, tw: 150 }) +
    cls('metaclass', 250, 60, 150, 'Class', null, null, { stereo: 'metaclass', c: 'c-neutral' }) +
    cls('stereo', 40, 60, 160, 'Entity', ['tableName : String'], null, { stereo: 'stereotype', c: 'c-rose' }) +
    G('ext', line(200, 82, 250, 82, { end: 'ftri' })) +
    `<rect data-k="tagdef" class="fhit" x="40" y="100" width="160" height="26"/>` +
    cls('stereo2', 40, 170, 160, 'ValueObject', null, null, { stereo: 'stereotype', c: 'c-rose' }) +
    G('ext2', line(200, 190, 325, 190, { end: 'none' }) + line(325, 190, 325, 102, { end: 'ftri' })) +
    cls('applied', 520, 40, 240, 'Order', ['+ Id : Guid', '+ Total : Money'], null, { stereo: 'Entity', c: 'c-blue' }) +
    G('tagged', note(null, 540, 150, 200, '{tableName = "orders"}', { from: [640, 150], to: [640, 120] })) +
    pkg('model', 500, 200, 280, 80, 'Shop.Domain model', { ny: 50 }) +
    G('apply', line(500, 240, 422, 240, { dash: true, end: 'open', label: '\u00ABapply\u00BB', lx: 460, ly: 234 }));

  const ddd = [
    S(0, pkg('prof', 20, 20, 300, 330, '\u00ABprofile\u00BB DDD', { nameInTab: true, tw: 120 }) + cls('meta', 200, 50, 100, 'Class', null, null, { stereo: 'metaclass', c: 'c-neutral' })),
    S(1, cls('s-agg', 40, 50, 130, 'AggregateRoot', null, null, { stereo: 'stereotype', c: 'c-rose' }) + G('e1', line(170, 72, 200, 72, { end: 'ftri' }))),
    S(2, cls('s-ent', 40, 120, 130, 'Entity', null, null, { stereo: 'stereotype', c: 'c-rose' }) + cls('s-vo', 40, 190, 130, 'ValueObject', null, null, { stereo: 'stereotype', c: 'c-rose' }) +
      cls('s-ev', 40, 260, 130, 'DomainEvent', null, null, { stereo: 'stereotype', c: 'c-rose' }) +
      G('e2', line(170, 142, 250, 142, { end: 'none' }) + line(170, 212, 250, 212, { end: 'none' }) + line(170, 282, 250, 282, { end: 'none' }) + line(250, 282, 250, 94, { end: 'ftri' }))),
    S(3, cls('order', 400, 30, 180, 'Order', ['+ Id : Guid'], null, { stereo: 'AggregateRoot', c: 'c-blue' }) + G('tbl', T(590, 58, '{table = "orders"}', { cls: 'fsm fguard', a: 'start' }))),
    S(4, cls('line', 450, 150, 150, 'OrderLine', null, null, { stereo: 'Entity', c: 'c-blue' }) + line(525, 102, 525, 150, { start: 'fdia', end: 'none' }) +
      cls('money', 640, 150, 140, 'Money', null, null, { stereo: 'ValueObject', c: 'c-green' }) + line(580, 80, 710, 150, { end: 'open' })),
    S(5, cls('placed', 400, 270, 180, 'OrderPlaced', null, null, { stereo: 'DomainEvent', c: 'c-amber' }) + line(420, 102, 440, 270, { dash: true, end: 'open', label: '\u00ABraises\u00BB', lx: 424, ly: 200, la: 'end' })),
    S(6, G('applyx', line(398, 330, 322, 330, { dash: true, end: 'open', label: '\u00ABapply\u00BB', lx: 360, ly: 324 })))
  ].join('');
  const code = `
// The stereotypes become marker interfaces (or attributes) // @prof,meta
public interface IAggregateRoot { } // @s-agg,e1
public interface IEntity { } // @s-ent,e2
public interface IDomainEvent { } // @s-ev,e2

[Table("orders")] // @tbl
public sealed class Order : IAggregateRoot // @order
{
    public Guid Id { get; } = Guid.NewGuid(); // @order
    private readonly List<OrderLine> _lines = []; // @line
    public Money Total { get; private set; } = Money.Zero; // @money
    public void Place() => Raise(new OrderPlaced(Id)); // @placed
}

public sealed class OrderLine : IEntity { /* ... */ } // @line
public sealed record Money(decimal Amount, string Currency) // @s-vo,money
{ public static readonly Money Zero = new(0, "EUR"); }
public sealed record OrderPlaced(Guid OrderId) : IDomainEvent; // @placed

// EF Core uses the stereotypes: value objects are owned types // @applyx
modelBuilder.Entity<Order>().OwnsOne(o => o.Total); // @applyx,money`;

  DPS.figures['uml-profile'] = [
    { title: 'Extending UML with stereotypes', w: 790, h: 290, svg: anatomy,
      caption: 'A profile adds your own vocabulary to UML: new stereotypes for existing kinds of elements, with extra properties called tagged values.',
      parts: {
        profile: ['Profile', 'A package with the \u00ABprofile\u00BB keyword. It holds stereotypes for one platform or domain (EF Core, DDD, Java EE, SysML).'],
        metaclass: ['Metaclass', 'The UML element being extended, here <code>Class</code>. Metaclasses come from UML itself; you don\u2019t define them.'],
        stereo: ['Stereotype', 'A stereotype defines a new kind of Class: an \u00ABEntity\u00BB.'],
        tagdef: ['Tag definition', 'Attributes of a stereotype are tag definitions: each Entity can say which table it is stored in.'],
        ext: ['Extension', 'The extension arrow: a solid line with a <em>filled</em> triangle, from the stereotype to the metaclass it extends. (Generalization uses a hollow triangle.)'],
        stereo2: ['Another stereotype', 'A profile usually contains several stereotypes.'], ext2: ['Extension', 'ValueObject also extends Class.'],
        applied: ['Applied stereotype', 'Using the stereotype on a model element: \u00ABEntity\u00BB above the class name.'],
        tagged: ['Tagged value', 'The value of the tag for this element, in braces: <code>{tableName = "orders"}</code>.'],
        model: ['Model', 'A model that uses the profile.'],
        apply: ['\u00ABapply\u00BB', 'Profile application: this model uses the stereotypes of that profile.']
      } }
  ];
  DPS.figures['uml-profile:example'] = [
    { title: 'A Domain-Driven Design profile', w: 790, h: 360, svg: ddd.replace(/data-s="\d+"/g, ''),
      caption: 'Four stereotypes from DDD applied to an ordering model. A reader sees at once which classes are aggregates, entities, value objects and events.',
      parts: {
        prof: ['DDD profile', 'The profile package.'], meta: ['Class', 'The metaclass all four stereotypes extend.'],
        's-agg': 'Aggregate root: the entry point of a cluster of objects that changes together.', e1: ['Extension', 'AggregateRoot extends Class.'],
        's-ent': 'Entity: an object with an identity.', 's-vo': 'Value object: defined only by its values, immutable.', 's-ev': 'Domain event: something that happened in the domain.',
        e2: ['Extensions', 'The other stereotypes extend Class too; the lines merge into one triangle.'],
        order: 'Order is an \u00ABAggregateRoot\u00BB.', tbl: ['Tagged value', 'A tagged value: the table name.'], line: 'OrderLine is an \u00ABEntity\u00BB inside the aggregate.',
        money: 'Money is a \u00ABValueObject\u00BB: a record in C#, an owned type in EF Core.', placed: 'OrderPlaced is a \u00ABDomainEvent\u00BB.',
        applyx: ['\u00ABapply\u00BB', 'The model applies the DDD profile.']
      } }
  ];

  DPS.registerPattern({
    id: 'uml-profile', kind: 'diagram', name: 'Profile Diagram', section: 'uml', category: 'Structural',
    tagline: 'Your own stereotypes and tagged values, to adapt UML to a platform or domain.',
    learn: {
      intro: {
        text: `<p>UML is general on purpose. A <strong>profile</strong> is the official way to make it speak your language: you define <strong>stereotypes</strong> (new kinds of existing elements, such as an \u00ABAggregateRoot\u00BB class or a \u00ABcontroller\u00BB component), give them <strong>tagged values</strong> (extra properties), and apply the profile to a model.</p>
<p>A <strong>profile diagram</strong> shows those definitions. You rarely draw one from scratch, but you read profiles every day: \u00ABinterface\u00BB and \u00ABenumeration\u00BB are standard stereotypes, and industry languages such as SysML (systems engineering) and many architecture tools are UML profiles. Knowing how they work explains every pair of guillemets \u00AB \u00BB you see in this school.</p>`,
        idea: 'A stereotype is a label with rules. The profile diagram defines the labels; class and component diagrams use them.',
        how: ['Find the <b>profile</b> package.', 'Read each <b>stereotype</b> and the <b>metaclass</b> it extends (filled triangle).', 'Read the stereotype\u2019s attributes: they are the <b>tagged values</b> each use can set.', 'See where the profile is <b>applied</b> and how the stereotypes appear in the model.'],
        principles: ['Domain vocabulary', 'Platform modeling', 'Code generation', 'Consistent diagrams']
      },
      notation: [
        ['Profile', 'package with \u00ABprofile\u00BB', 'a set of extensions'],
        ['Stereotype', 'class with \u00ABstereotype\u00BB', 'a new kind of an existing element'],
        ['Metaclass', 'class with \u00ABmetaclass\u00BB', 'the UML element being extended'],
        ['Extension', 'solid line, <b>filled</b> triangle', 'the stereotype extends the metaclass'],
        ['Applied stereotype', '\u00ABName\u00BB above an element\u2019s name, or an icon', 'this element is of that kind'],
        ['Tagged value', '<code>{name = value}</code>', 'a property defined by the stereotype'],
        ['Profile application', 'dashed arrow with \u00ABapply\u00BB', 'the model uses the profile']
      ],
      exampleTitle: 'A Domain-Driven Design profile',
      mappingTitle: 'Stereotypes in C#',
      mapping: [
        ['\u00ABAggregateRoot\u00BB on Order', 'public sealed class Order : IAggregateRoot { }'],
        ['Tagged value <code>{table = "orders"}</code>', '[Table("orders")]'],
        ['\u00ABValueObject\u00BB Money', 'public sealed record Money(decimal Amount, string Currency);'],
        ['Stereotype used by a tool', 'modelBuilder.Entity<Order>().OwnsOne(o => o.Total);']
      ],
      mistakes: ['<b>Inventing stereotypes nobody defines.</b> If a team uses \u00ABservice\u00BB, write down what it means; that is what a profile is for.', '<b>Hollow instead of filled triangle.</b> Extension is not generalization.', '<b>Stereotypes for everything.</b> A diagram where every box has a label is as noisy as one with no labels.'],
      whenUse: ['A team or tool needs a shared vocabulary on diagrams (DDD, Clean Architecture roles).', 'Diagrams feed a code generator or a checker.', 'You adopt a UML-based standard such as SysML.'],
      whenNot: ['A short legend on the diagram is enough.', 'You only need the standard stereotypes (\u00ABinterface\u00BB, \u00ABenumeration\u00BB).'],
      dotnet: ['C# attributes (<code>[Table]</code>, <code>[ApiController]</code>, <code>[Owned]</code>) and marker interfaces play the role of stereotypes and tagged values.', 'Roslyn analyzers and architecture tests can check stereotype rules, such as "only aggregate roots get a repository".', 'Enterprise Architect, MagicDraw/Cameo and Papyrus support custom profiles; text tools use skinparams or tags.'],
      seenIn: [['repository', '\u00ABinterface\u00BB is a standard stereotype.'], ['clean', 'Roles like input port and output port are stereotypes.'], ['event-sourcing', 'Events could carry a \u00ABDomainEvent\u00BB stereotype.']],
      related: ['uml-class', 'uml-component', 'uml-package']
    },
    build: {
      intro: '<p>Define a small DDD profile, apply it to a model, and see the C# that the stereotypes stand for.</p>',
      w: 790, h: 360, svg: ddd, code,
      steps: [
        { t: '<p><b>A profile and a metaclass.</b> We extend UML\u2019s <code>Class</code>.</p>', tags: ['prof'] },
        { t: '<p><b>The first stereotype.</b> \u00ABAggregateRoot\u00BB extends Class: solid line with a filled triangle.</p>', tags: ['s-agg'] },
        { t: '<p><b>More stereotypes</b> for the other DDD building blocks.</p>', tags: ['s-ent', 's-vo', 's-ev'] },
        { t: '<p><b>Apply one.</b> Order is marked \u00ABAggregateRoot\u00BB, with a tagged value for its table.</p>', tags: ['order', 'tbl'] },
        { t: '<p><b>The aggregate\u2019s inside.</b> An entity owned by the root and a value object it uses.</p>', tags: ['line', 'money'] },
        { t: '<p><b>A domain event</b> raised by the aggregate.</p>', tags: ['placed'] },
        { t: '<p><b>Profile application.</b> The model declares that it uses the DDD profile, and tools like EF Core act on the same information in code.</p>', tags: ['applyx'] }
      ]
    },
    quiz: [
      { q: 'What does a stereotype do?', options: ['Defines a new kind of an existing UML element', 'Adds a new attribute to one class in the model', 'Groups elements into a namespace', 'Marks an element as abstract'], answer: 0, explain: 'Stereotypes specialize metaclasses such as Class or Component.' },
      { q: 'Which arrow connects a stereotype to the metaclass it extends?', options: ['Hollow triangle, solid line', 'Filled triangle, solid line', 'Dashed open arrow', 'Diamond'], answer: 1, explain: 'Extension uses a filled triangle.' },
      { q: 'How is a tagged value written on an element?', options: ['«name = value»', '{name = value}', '[name: value]', 'name := value'], answer: 1, explain: 'Tagged values go in braces.' },
      { q: 'Which is a standard UML stereotype you see everywhere?', options: ['\u00ABinterface\u00BB', '\u00ABcontroller\u00BB', '\u00ABAggregateRoot\u00BB', '\u00ABmicroservice\u00BB'], answer: 0, explain: '\u00ABinterface\u00BB and \u00ABenumeration\u00BB are standard keywords.' }
    ]
  });
})();
