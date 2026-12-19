(function () {
  const { S, G, cls, clsH, line, poly, small, note, T } = DPS.uk;

  /* ---------- figure 1: anatomy of a class ---------- */
  const anatomy = (() => {
    const x = 210, y = 30, w = 320;
    const attrs = ['- id : Guid', '+ Status : OrderStatus', '# createdAt : DateTime', '_+ MaxLines : int = 100 {readOnly}'];
    const ops = ['+ AddLine(p : Product, qty : int) : void', '+ Total() : decimal', '- Recalculate() : void'];
    const hh = clsH(attrs, ops);
    const yA = y + 28, yO = y + 28 + attrs.length * 16 + 8;
    let s = cls(null, x, y, w, 'Order', attrs, ops, { c: 'c-blue' });
    s += `<rect data-k="name" class="fhit" x="${x}" y="${y}" width="${w}" height="28"/>`;
    s += `<rect data-k="attrs" class="fhit" x="${x}" y="${yA}" width="${w}" height="${yO - yA}"/>`;
    s += `<rect data-k="ops" class="fhit" x="${x}" y="${yO}" width="${w}" height="${y + hh - yO}"/>`;
    const call = (k, tx, ty, ax, ay, t1, t2, right) => G(k, line(right ? tx - 6 : tx + 6, ty - 4, ax, ay, { end: 'none', cls: 'fcall' }) +
      T(tx, ty, t1, { cls: 'fbold fsm', a: right ? 'start' : 'end' }) + (t2 ? T(tx, ty + 15, t2, { cls: 'fsm fmuted', a: right ? 'start' : 'end' }) : ''));
    s += call('name', 180, 40, x, y + 14, 'Name compartment', 'the type\u2019s name');
    s += call('vis', 180, 100, x, yA + 12, 'Visibility', '+ - # ~');
    s += call('type', 180, 150, x, yA + 28, 'Name : Type', 'like C#, but reversed');
    s += call('static', 180, 200, x, yA + 60, 'Underlined = static', 'belongs to the class');
    s += call('default', 560, 110, x + w, yA + 60, '= default value', 'initial value', true);
    s += call('sig', 560, 190, x + w, yO + 12, 'Operation signature', 'name(param : Type) : Return', true);
    s += call('attrs', 560, 60, x + w, yA + 30, 'Attributes', 'fields and properties', true);
    s += call('ops', 560, 250, x + w, yO + 40, 'Operations', 'methods', true);
    // three special kinds of type
    const by = 270;
    s += cls('abstract', 20, by, 220, 'Shape', null, ['~+ Area() : double'], { c: 'c-violet', abstract: true });
    s += cls('iface', 280, by, 220, 'IShape', null, ['+ Area() : double'], { stereo: 'interface', c: 'c-rose' });
    s += cls('enum', 540, by, 220, 'OrderStatus', ['Draft', 'Paid'], null, { stereo: 'enumeration', c: 'c-amber' });
    return s;
  })();

  /* ---------- figure 2: relationships ---------- */
  const rels = (() => {
    const rows = [
      ['dep', 'OrderService', 'IClock', { dash: true, end: 'open' }, 'Dependency', 'uses it briefly: parameter, local, static call', 'void Close(IClock clock)'],
      ['assoc', 'Customer', 'Address', { end: 'open' }, 'Association', 'keeps a reference to it (a field)', 'Address Billing { get; }', ['1', '0..1']],
      ['agg', 'Team', 'Player', { start: 'dia', end: 'none' }, 'Aggregation', 'whole and parts; parts live on their own', 'List<Player> Players', ['', '0..*']],
      ['comp', 'Order', 'OrderLine', { start: 'fdia', end: 'none' }, 'Composition', 'parts are created and die with the whole', 'private List<OrderLine> _lines', ['', '1..*']],
      ['gen', 'Manager', 'Employee', { end: 'tri' }, 'Generalization', 'inherits from (is a)', 'class Manager : Employee'],
      ['real', 'SqlRepository', 'IRepository', { dash: true, end: 'tri' }, 'Realization', 'implements the interface', 'class SqlRepository : IRepository']
    ];
    let s = T(80, 18, 'weakest', { cls: 'fsm fmuted' }) + `<line class="fa" x1="80" y1="26" x2="80" y2="${26 + rows.length * 62 - 30}" marker-end="url(#@ah)"/>` + T(80, 26 + rows.length * 62 - 12, 'strongest', { cls: 'fsm fmuted' });
    rows.forEach(([k, a, b, o, name, desc, code, mult], i) => {
      const y = 30 + i * 62;
      let r = cls(null, 120, y, 130, a, null, null, { c: 'c-neutral' }) + cls(null, 340, y, 130, b, null, null, { c: 'c-neutral' });
      r += line(250, y + 14, 340, y + 14, o);
      if (mult) { if (mult[0]) r += small(258, y + 30, mult[0], 'start'); r += small(334, y + 30, mult[1], 'end'); }
      r += `<rect class="fhit" x="110" y="${y - 6}" width="660" height="46"/>`;
      r += T(495, y + 10, name, { cls: 'fbold', a: 'start' }) + T(495, y + 26, desc, { cls: 'fsm', a: 'start' }) + T(495, y + 41, code, { cls: 'fm fmuted', a: 'start' });
      s += G(k, r);
    });
    return s;
  })();

  /* ---------- example / build: an online shop ---------- */
  const custA = ['+ Name : string', '+ Email : string'];
  const orderA = ['+ Id : Guid', '+ Status : OrderStatus'];
  const orderO = ['+ AddLine(p : Product, qty : int)', '+ Total() : decimal', '+ Pay(m : IPaymentMethod) : bool'];
  const lineA = ['+ Quantity : int'], lineO = ['+ Subtotal() : decimal'];
  const prodA = ['+ Name : string', '+ Price : decimal'];
  const oh = clsH(orderA, orderO);
  const shop = [
    S(0, cls('customer', 20, 40, 180, 'Customer', custA, null, { c: 'c-green' })),
    S(1, cls('order', 270, 40, 260, 'Order', orderA, orderO, { c: 'c-blue' })),
    S(2, G('c-o', line(200, 74, 270, 74, { end: 'open' }) + small(206, 66, '1', 'start') + small(264, 66, '0..*', 'end') + small(235, 90, 'orders'))),
    S(3, cls('line', 270, 250, 260, 'OrderLine', lineA, lineO, { c: 'c-blue' }) +
      G('comp', line(400, 40 + oh, 400, 250, { start: 'fdia', end: 'none' }) + small(408, 242, '1..*', 'start') + small(408, 62 + oh, 'lines', 'start'))),
    S(4, cls('product', 270, 380, 260, 'Product', prodA, null, { c: 'c-green' }) +
      G('assoc', line(400, 326, 400, 380, { end: 'open' }) + small(408, 372, '1', 'start') + small(408, 350, 'product', 'start'))),
    S(5, cls('enum', 20, 190, 180, 'OrderStatus', ['Draft', 'Paid', 'Shipped'], null, { stereo: 'enumeration', c: 'c-amber' }) +
      G('enum-use', line(270, 116, 200, 200, { dash: true, end: 'open', label: 'type of Status', lx: 214, ly: 152, la: 'end' }))),
    S(6, cls('iface', 590, 40, 250, 'IPaymentMethod', null, ['+ Charge(amount : decimal) : bool'], { stereo: 'interface', c: 'c-rose' }) +
      G('dep', line(530, 150, 590, 90, { dash: true, end: 'open', label: '\u00ABuse\u00BB', lx: 578, ly: 140 }))),
    S(7, cls('card', 600, 200, 115, 'CardPayment', null, null, { c: 'c-violet' }) + cls('paypal', 730, 200, 110, 'PayPal', null, null, { c: 'c-violet' }) +
      G('real', poly([[657, 200], [657, 160], [715, 160], [715, 104]], { dash: true, end: 'tri' }) + poly([[785, 200], [785, 160], [715, 160]], { dash: true, end: 'none' }))),
    S(8, note('read', 580, 280, 260, 'Read it aloud:\nA customer places 0..* orders.\nAn order owns 1..* lines (composition).\nEach line refers to exactly 1 product.\nPaying uses any IPaymentMethod.'))
  ].join('');

  const shopParts = {
    customer: 'Customer: a class with two public properties. It has no operations compartment here because none matter for this diagram.',
    order: 'Order: the center of the model. Attributes in the middle compartment, operations at the bottom, with parameter and return types.',
    'c-o': ['Customer \u2014 Order', 'Association with multiplicities: one Customer is linked to zero or more Orders. The role name <i>orders</i> is the property name on Customer.'],
    line: 'OrderLine: one line of an order (product + quantity).',
    comp: ['Composition', 'Composition (filled diamond at the whole): an Order owns its lines. Lines are created by the Order and are deleted with it. 1..* means at least one line.'],
    product: 'Product: exists independently of any order. Many lines can point to the same product.',
    assoc: ['OrderLine \u2192 Product', 'Directed association: an OrderLine knows its Product (open arrow = navigable in that direction), the Product does not know its lines.'],
    enum: 'An «enumeration»: the literals are listed in the attribute compartment.',
    'enum-use': ['Uses the enum', 'The enum is the type of Order.Status. Showing the type in the attribute is usually enough; the dashed line just makes the usage visible.'],
    iface: 'An «interface» with one operation. Any payment provider can implement it.',
    dep: ['Dependency «use»', 'Dependency: Order only uses IPaymentMethod as a parameter of Pay(). It does not keep a reference, so it is weaker than an association.'],
    card: 'A concrete payment class.', paypal: 'Another concrete payment class.',
    real: ['Realization', 'Realization (dashed line, hollow triangle): both classes implement IPaymentMethod. Several arrows share one triangle to keep the diagram tidy.'],
    read: ['Note', 'A good class diagram can be read aloud as sentences. If you cannot, it is either too detailed or missing multiplicities.']
  };

  const code = `
public enum OrderStatus { Draft, Paid, Shipped } // @enum

public sealed class Customer // @customer
{
    public string Name { get; init; } = ""; // @customer
    public string Email { get; init; } = ""; // @customer
    public List<Order> Orders { get; } = []; // @c-o
}

public sealed class Order // @order
{
    private readonly List<OrderLine> _lines = []; // @comp
    public Guid Id { get; } = Guid.NewGuid(); // @order
    public OrderStatus Status { get; private set; } // @order,enum-use

    public void AddLine(Product p, int qty) // @order,comp
        => _lines.Add(new OrderLine(p, qty)); // @comp
    public decimal Total() => _lines.Sum(l => l.Subtotal()); // @order

    public bool Pay(IPaymentMethod method) // @order,dep
    {
        if (!method.Charge(Total())) return false; // @dep
        Status = OrderStatus.Paid; // @enum-use
        return true;
    }
}

public sealed class OrderLine(Product product, int quantity) // @line
{
    public Product Product { get; } = product; // @assoc
    public int Quantity { get; } = quantity; // @line
    public decimal Subtotal() => Product.Price * Quantity; // @line
}

public sealed class Product // @product
{
    public string Name { get; init; } = ""; // @product
    public decimal Price { get; init; } // @product
}

public interface IPaymentMethod // @iface
{
    bool Charge(decimal amount); // @iface
}
public sealed class CardPayment : IPaymentMethod // @card,real
{
    public bool Charge(decimal amount) => true; // @card
}
public sealed class PayPal : IPaymentMethod // @paypal,real
{
    public bool Charge(decimal amount) => true; // @paypal
}`;

  DPS.figures['uml-class'] = [
    { title: 'Anatomy of a class', w: 780, h: 380, svg: anatomy,
      caption: 'A class box has up to three compartments. Only the name is required; show the other compartments when they help the reader.',
      parts: {
        name: ['Name', 'The name compartment. A stereotype such as «interface» goes above the name; an <i>italic</i> name means abstract.'],
        attrs: ['Attributes', 'Attributes: fields and properties, written <code>visibility name : Type [multiplicity] = default</code>.'],
        ops: ['Operations', 'Operations: methods, written <code>visibility name(param : Type) : ReturnType</code>.'],
        vis: ['Visibility', '<b>+</b> public, <b>-</b> private, <b>#</b> protected, <b>~</b> package (closest C# match: <code>internal</code>).'],
        type: ['Name : Type', 'UML writes the name first and the type after a colon, the reverse of C#: <code>Guid id</code> becomes <code>id : Guid</code>.'],
        static: ['Static', 'An <u>underlined</u> member is static: it belongs to the class, not to each object (<code>public static readonly int MaxLines = 100;</code>).'],
        default: ['Default value', 'An initial value after <code>=</code>, like a field initializer in C#.'],
        sig: ['Signature', 'Parameters as <code>name : Type</code>, then the return type after the closing parenthesis. <code>void</code> is often left out.'],
        abstract: ['Abstract class', 'An <i>italic</i> name (or the {abstract} property) marks an abstract class; italic operations are abstract methods.'],
        iface: ['Interface', 'The «interface» stereotype. Some tools draw a small circle (lollipop) instead. Operations are implicitly public and abstract.'],
        enum: ['Enumeration', 'The «enumeration» stereotype lists its literals in the attribute compartment.']
      } },
    { title: 'The six relationships, from weakest to strongest', w: 780, h: 400, svg: rels,
      caption: 'Line style (solid or dashed) and arrowhead (open, hollow triangle, diamond) together say how two types are coupled.',
      parts: {
        dep: ['Dependency', 'Dashed line with an open arrow: A uses B for a short time, as a parameter, a local variable or a static call. Changing B may affect A.'],
        assoc: ['Association', 'Solid line: A keeps a reference to B, typically a field or property. Numbers at the ends are multiplicities: each Customer has 0..1 billing Address. An open arrow shows navigability.'],
        agg: ['Aggregation', 'Hollow diamond at the whole: a "has a" relationship where the parts can exist without the whole (a Player can change team). UML treats it as a hint; many teams just use association.'],
        comp: ['Composition', 'Filled diamond at the whole: the whole owns the parts and controls their lifetime. A part belongs to at most one whole at a time.'],
        gen: ['Generalization', 'Solid line with a hollow triangle pointing at the base class: inheritance, "is a".'],
        real: ['Realization', 'Dashed line with a hollow triangle pointing at the interface: the class implements it.']
      } }
  ];
  DPS.figures['uml-class:example'] = [
    { title: 'An online shop', w: 850, h: 460, svg: shop.replace(/data-s="\d+"/g, ''), caption: 'Five classes, one interface and one enum: enough to discuss the core of an ordering system on a whiteboard.', parts: shopParts }
  ];

  DPS.registerPattern({
    id: 'uml-class',
    kind: 'diagram',
    name: 'Class Diagram',
    section: 'uml',
    category: 'Structural',
    tagline: 'The types in a system, their members and how they are related.',
    learn: {
      intro: {
        text: `<p>The <strong>class diagram</strong> is the most used UML diagram, and the one you see on every pattern page of this school. It shows the <em>static structure</em> of a system: the classes, interfaces and enums, what they contain, and the relationships between them. It says nothing about the order in which things happen; that is the job of the interaction diagrams.</p>
<p>Martin Fowler (<em>UML Distilled</em>) points out that you can draw a class diagram from three <strong>perspectives</strong>: <em>conceptual</em> (ideas in the business domain, no code implied), <em>specification</em> (the interfaces of software types) and <em>implementation</em> (the real classes, fields and methods). The notation is the same; the level of detail is not. Decide which one you are drawing before you start.</p>`,
        idea: 'Boxes are types; lines are relationships. The style of the line and its arrowhead say how strongly two types are coupled.',
        how: ['Read the <b>name</b>: italic means abstract, a «stereotype» such as «interface» says what kind of type it is.',
          'Read the <b>attributes</b> (<code>name : Type</code>) and <b>operations</b> (<code>name(params) : Return</code>); the sign in front is the visibility.',
          'Read each <b>line</b>: dashed means weaker (uses, implements), solid means structural (has, is).',
          'Look at the <b>arrowhead</b>: a hollow triangle is inheritance or implementation, a diamond marks the whole in a whole/part relationship.',
          'Read the <b>multiplicities</b> at the ends of associations as sentences: "one customer has zero or more orders".'],
        principles: ['Designing types', 'Documenting patterns', 'Domain modeling', 'Code reviews']
      },
      notation: [
        ['Visibility', '<code>+ - # ~</code>', 'public, private, protected, package (≈ <code>internal</code>)'],
        ['Attribute', '<code>- total : decimal = 0</code>', 'visibility, name, type, default value'],
        ['Operation', '<code>+ Pay(m : IPaymentMethod) : bool</code>', 'visibility, name, parameters, return type'],
        ['Static member', '<u>underlined</u>', '<code>static</code> in C#'],
        ['Abstract', '<i>italic</i> name, or <code>{abstract}</code>', 'abstract class or method'],
        ['Multiplicity', '<code>1</code>, <code>0..1</code>, <code>*</code> or <code>0..*</code>, <code>1..*</code>, <code>2..5</code>', 'how many objects take part at that end'],
        ['Role name', 'text at a line end', 'the name of the property that holds the link'],
        ['Navigability', 'open arrow at one end; an <b>×</b> means not navigable', 'which side can reach the other'],
        ['Constraint', '<code>{ordered}</code>, <code>{readOnly}</code>, <code>{unique}</code>', 'an extra rule written in braces'],
        ['Generic type', 'small dashed box on the corner with <code>T</code>', 'a generic class such as <code>Repository&lt;T&gt;</code>']
      ],
      exampleTitle: 'Modeling an online shop',
      mappingIntro: 'The rule of thumb: <b>fields</b> become attributes or associations, <b>base types</b> become generalization or realization, and <b>parameters and locals</b> become dependencies.',
      mapping: [
        ['Attribute <code>+ Name : string</code>', 'public string Name { get; init; }'],
        ['Association <code>Customer 1 → 0..* Order</code>', 'public List<Order> Orders { get; } = [];'],
        ['Composition <code>Order ◆→ 1..* OrderLine</code>', 'private readonly List<OrderLine> _lines = [];\npublic void AddLine(Product p, int q) => _lines.Add(new OrderLine(p, q));'],
        ['Aggregation <code>Team ◇→ 0..* Player</code>', 'public List<Player> Players { get; } = []; // players come from outside'],
        ['Dependency <code>Order ⇢ IPaymentMethod</code>', 'public bool Pay(IPaymentMethod method) { ... }'],
        ['Generalization <code>Manager ▷ Employee</code>', 'public class Manager : Employee { }'],
        ['Realization <code>CardPayment ⇢▷ IPaymentMethod</code>', 'public sealed class CardPayment : IPaymentMethod { }'],
        ['Static, underlined', 'public static readonly int MaxLines = 100;']
      ],
      mistakes: [
        '<b>Drawing every field and method.</b> A diagram is a message, not a printout of the code. Show only what supports the point you are making.',
        '<b>Diamond at the wrong end.</b> The diamond sits at the <em>whole</em> (Order), not at the part (OrderLine).',
        '<b>Showing a property twice:</b> as an attribute <em>and</em> as an association line. Use the line for important classes and the attribute for simple types.',
        '<b>Triangle pointing the wrong way.</b> The hollow triangle always points at the base class or interface, the more general type.',
        '<b>Forgetting multiplicities.</b> Without them, "a customer has orders" could mean one or a million. They are often the most useful part of the diagram.',
        '<b>Using aggregation for everything.</b> If you cannot explain what the hollow diamond adds over a plain association, leave it out.'
      ],
      whenUse: ['You design or review the types of a feature before coding.', 'You explain a design pattern: the roles and how they relate.', 'You model a business domain with experts (conceptual perspective).', 'You document the public API of a library.'],
      whenNot: ['The question is <em>when</em> or <em>in what order</em> things happen: use a sequence or activity diagram.', 'The code is small and clear: the code is the best diagram.', 'You would have to keep a detailed diagram in sync with fast-changing code by hand.'],
      dotnet: [
        '<b>Visual Studio</b> Enterprise has a Class Designer (<code>.cd</code> files) that draws class diagrams from C# and edits code from the diagram.',
        '<b>Mermaid</b> (<code>classDiagram</code>) renders diagrams from text in GitHub, GitLab and Azure DevOps markdown, so they live next to the code.',
        '<b>PlantUML</b> is the most complete text-based tool and has generators that create diagrams from C# source.',
        'JetBrains <b>Rider</b> can show type dependency diagrams for a project.',
        'In C#, records, <code>init</code> properties and primary constructors keep the mapping simple: one property per attribute or association end.'
      ],
      history: '<p>Class diagrams combine the object models of the three "amigos": Grady Booch\u2019s cloud-shaped classes, James Rumbaugh\u2019s OMT boxes (which won) and Ivar Jacobson\u2019s Objectory. The rectangle with three compartments comes from OMT (1991).</p>',
      seenIn: [
        ['strategy', 'Realization (strategies implement one interface) and association (the context holds a strategy).'],
        ['decorator', 'Realization plus aggregation: a decorator <em>is</em> a component and <em>has</em> a component.'],
        ['composite', 'Aggregation with multiplicity 0..* back to the component interface.'],
        ['factory-method', 'Dependency «create» from the creator to the product.'],
        ['srp', 'Before/after class diagrams show one class split into several.']
      ],
      related: ['uml-object', 'uml-sequence', 'uml-package', 'uml-composite']
    },
    build: {
      intro: '<p>Build the online shop diagram one element at a time. Each step adds one class or one relationship and highlights the C# that it describes. Use <kbd>\u2190</kbd> and <kbd>\u2192</kbd> or the buttons.</p>',
      w: 850, h: 460, svg: shop, code,
      steps: [
        { t: '<p><b>Start with one class.</b> <code>Customer</code> has two public properties. In UML they become attributes written <code>+ Name : string</code>: visibility, name, then type.</p>', tags: ['customer'] },
        { t: '<p><b>Add the central class.</b> <code>Order</code> gets attributes in the middle compartment and operations at the bottom. <code>+ Total() : decimal</code> is a public method returning <code>decimal</code>.</p>', tags: ['order'] },
        { t: '<p><b>Connect them with an association.</b> <code>Customer.Orders</code> is a collection of orders, so instead of an attribute we draw a line. The multiplicities read: one customer, zero or more orders. The role name <i>orders</i> is the property name.</p>', tags: ['c-o'] },
        { t: '<p><b>Composition.</b> The order creates its lines inside <code>AddLine</code> and keeps them in a private list; nobody else holds them. That ownership is a <b>filled diamond</b> on the Order side. <code>1..*</code>: at least one line.</p>', tags: ['comp'] },
        { t: '<p><b>Directed association.</b> Each line points to one <code>Product</code>, but a product does not know its lines. The open arrowhead shows the direction you can navigate.</p>', tags: ['assoc', 'product'] },
        { t: '<p><b>An enumeration.</b> <code>OrderStatus</code> is drawn with the «enumeration» stereotype and its literals. It is already the type of <code>Status</code>; the dashed arrow just makes the dependency visible.</p>', tags: ['enum', 'enum-use'] },
        { t: '<p><b>A dependency.</b> <code>Pay</code> takes an <code>IPaymentMethod</code> as a parameter but does not store it. That is a dependency: a dashed line with an open arrow, often labeled «use».</p>', tags: ['dep', 'iface'] },
        { t: '<p><b>Realization.</b> Two classes implement the interface: dashed lines with a hollow triangle pointing at <code>IPaymentMethod</code>. Merging the lines into one triangle keeps the diagram calm.</p>', tags: ['real', 'card', 'paypal'] },
        { t: '<p><b>Read it back.</b> If the diagram is right, you can say it as sentences. A note (folded corner) can carry text that no notation expresses.</p>', tags: [] }
      ]
    },
    quiz: [
      { q: 'How is a private field total of type decimal written in a class diagram?', options: ['+ decimal total', '- total : decimal', '# total : decimal', 'private total'], answer: 1, explain: 'Visibility first (- is private), then name, colon, type.' },
      { q: 'A filled diamond on the Order end of a line to OrderLine means\u2026', options: ['Order inherits from OrderLine and may override its members', 'Order owns its lines; they live and die with it', 'OrderLine holds a temporary reference to Order during a call', 'Order and OrderLine are shared and either can outlive the other'], answer: 1, explain: 'Composition: the whole (with the diamond) controls the lifetime of the parts.' },
      { q: 'Which line shows that CardPayment implements IPaymentMethod?', options: ['Solid line, hollow triangle', 'Dashed line, hollow triangle', 'Solid line, filled diamond', 'Dashed line, open arrow'], answer: 1, explain: 'Realization is dashed with a hollow triangle at the interface. Solid + triangle is inheritance.' },
      { q: 'A method takes ILogger as a parameter but does not store it. Which relationship is that?', options: ['Association', 'Composition', 'Dependency', 'Generalization'], answer: 2, explain: 'Short-lived use (parameter, local, static call) is a dependency: dashed line with an open arrow.' },
      { q: 'What does the multiplicity 0..* at the Order end of Customer \u2014 Order mean?', options: ['An order has zero or more customers', 'A customer has zero or more orders', 'There are at most 0 orders', 'Orders are optional fields'], answer: 1, explain: 'Read from the other end: one Customer is linked to 0..* Orders.' },
      { q: 'An underlined attribute is\u2026', options: ['Required', 'Static', 'Abstract', 'Private'], answer: 1, explain: 'Underline marks a class-level (static) member. Italic marks abstract.' },
      { q: 'Which perspective draws business concepts with no code implied?', options: ['Implementation', 'Specification', 'Conceptual', 'Deployment'], answer: 2, explain: 'Fowler\u2019s conceptual perspective models the domain; specification and implementation get closer to code.' },
      { q: 'Where does the hollow triangle of a generalization point?', options: ['At the subclass', 'At the base class', 'At the interface only', 'Either end'], answer: 1, explain: 'It always points at the more general type.' }
    ]
  });
})();
