(function () {
  const h = DPS.h;
  const eur = n => '\u20AC' + n.toFixed(2);
  const E = [
    { id: 'laptop', cls: 'PhysicalProduct', name: 'Laptop', price: 899, kg: 2.1, x: 15 },
    { id: 'ebook', cls: 'DigitalProduct', name: 'C# e-book', price: 29, kg: 0, x: 200 },
    { id: 'gift', cls: 'GiftCard', name: 'Gift card', price: 50, kg: 0, x: 385 },
    { id: 'mouse', cls: 'PhysicalProduct', name: 'Mouse', price: 19.9, kg: 0.12, x: 570 }
  ];
  const V = {
    vat: { cls: 'VatVisitor', label: 'VAT', unit: eur,
      calc: e => e.cls === 'GiftCard' ? 0 : +(e.price * (e.cls === 'DigitalProduct' ? 0.13 : 0.24)).toFixed(2),
      why: e => e.cls === 'GiftCard' ? 'gift cards are not taxed when sold' : e.cls === 'DigitalProduct' ? '13% reduced rate for e-books' : '24% standard rate' },
    weight: { cls: 'ShippingWeightVisitor', label: 'Shipping weight', unit: n => n.toFixed(2) + ' kg',
      calc: e => e.kg, why: e => e.kg ? `${e.kg} kg physical item` : 'nothing to ship' },
    xml: { cls: 'XmlExportVisitor', label: 'XML export', unit: n => `${n} element${n === 1 ? '' : 's'}`,
      calc: () => 1, why: e => `<${e.cls[0].toLowerCase() + e.cls.slice(1)} name="${e.name}" price="${e.price}"/>` }
  };
  const VM = { PhysicalProduct: 'physical', DigitalProduct: 'digital', GiftCard: 'giftcard' };

  DPS.registerPattern({
    id: 'visitor',
    name: 'Visitor',
    section: 'gof',
    category: 'Behavioral',
    tagline: 'Add new operations to a class hierarchy without changing its classes.',
    learn: {
      intro: {
        text: `<p>Visitor is a behavioral pattern for a specific situation: you have a <strong>stable set of element classes</strong> (the kinds of items in a cart, the node types of a syntax tree, the shapes of a drawing) and a <strong>growing set of operations</strong> over them (tax, shipping, export, validation, pretty printing). Adding each operation as a method on every element class spreads unrelated concerns across the hierarchy and forces you to edit all of it every time.</p><p>The pattern moves each operation into its own class, a <strong>visitor</strong>, with one <code>Visit</code> method per element type. Each element has a single <code>Accept(visitor)</code> method that calls back <code>visitor.Visit(this)</code>. That callback is the key trick, called <strong>double dispatch</strong>: the right code is chosen by <em>two</em> runtime types, the element\u2019s (through the virtual <code>Accept</code>) and the visitor\u2019s (through the virtual <code>Visit</code>).</p><p>Visitor flips the usual trade-off of object-oriented design. New <em>operations</em> become easy (a new visitor class), new <em>element types</em> become hard (every visitor needs a new method). It is the right choice when the element hierarchy rarely changes. Modern C# offers an alternative for many cases: a <code>switch</code> expression with type patterns over a <em>closed</em> hierarchy (sealed records), which the compiler can check for exhaustiveness in some designs.</p>`,
        idea: 'Put each operation over an object structure in its own visitor class, and let elements route calls to the right Visit method through Accept (double dispatch).',
        how: ['Define a visitor interface with one Visit method per concrete element type.', 'Give each element an Accept(visitor) method that calls visitor.Visit(this).', 'Implement each operation as a concrete visitor.', 'Run an operation by passing the visitor to every element (often over a Composite structure).'],
        principles: ['Double dispatch', 'Separation of concerns', 'Open/Closed for operations']
      },
      exampleTitle: 'Calculations over shopping-cart items',
      problem: `<p>A cart contains physical products, digital products and gift cards. Finance needs VAT (different rates per item type), logistics needs the shipping weight, the ERP needs an XML export, and marketing wants loyalty points. Adding <code>CalculateVat()</code>, <code>ShippingWeight()</code>, <code>ToXml()</code> and <code>LoyaltyPoints()</code> to every item class turns simple domain classes into a mix of tax law, logistics and serialization.</p>`,
      solution: `<p>Item classes get one method, <code>Accept(ICartVisitor v)</code>. Each concern becomes a visitor: <code>VatVisitor</code>, <code>ShippingWeightVisitor</code>, <code>XmlExportVisitor</code>, each with <code>Visit(PhysicalProduct)</code>, <code>Visit(DigitalProduct)</code> and <code>Visit(GiftCard)</code>. The cart passes a visitor to every item. Loyalty points are a new visitor; no item class changes.</p>`,
      analogy: 'A tax inspector visiting different businesses. A restaurant, a shop and a factory each let the inspector in (accept); the inspector applies the right rules for each type. Next month a fire inspector visits the same businesses with different rules, and the businesses didn\u2019t change.',
      participants: [
        ['Visitor (ICartVisitor)', 'Declares a Visit method for each concrete element type.'],
        ['ConcreteVisitor (VatVisitor, ShippingWeightVisitor, XmlExportVisitor)', 'Implements one operation for all element types; may accumulate a result.'],
        ['Element (ICartItem)', 'Declares Accept(visitor).'],
        ['ConcreteElement (PhysicalProduct, DigitalProduct, GiftCard)', 'Implements Accept by calling visitor.Visit(this).'],
        ['ObjectStructure (Cart)', 'Enumerates its elements and lets the visitor visit each.']
      ],
      whenUse: [
        'The element hierarchy is stable but new operations are added often.',
        'Operations need type-specific behavior and you want to keep them out of the elements.',
        'You walk a complex structure (Composite, syntax tree) with many unrelated operations.'
      ],
      whenNot: [
        'New element types are added often: each one requires changing every visitor.',
        'The hierarchy is closed and small: a switch expression with type patterns is simpler.',
        'Visitors need access to private state of elements (it pushes you to expose internals).'
      ],
      dotnet: [
        '<code>System.Linq.Expressions.ExpressionVisitor</code> walks and rewrites expression trees (used by EF Core and LINQ providers).',
        'Roslyn: <code>CSharpSyntaxVisitor</code> / <code>CSharpSyntaxWalker</code> visit syntax trees for analyzers and source generators.',
        'Modern alternative: <code>item switch { PhysicalProduct p =&gt; ..., DigitalProduct d =&gt; ..., GiftCard g =&gt; ... }</code> over sealed types.',
        '<code>dynamic</code> can achieve double dispatch, but loses compile-time checking and is slower.'
      ],
      pros: ['New operations without changing element classes (OCP for operations).', 'Each operation\u2019s code is in one place (SRP).', 'Visitors can accumulate state while traversing.'],
      cons: ['Adding an element type means editing every visitor.', 'Elements often have to expose data that visitors need.', 'Double dispatch is unfamiliar and makes the flow harder to follow.'],
      related: ['composite', 'iterator', 'interpreter', 'strategy']
    },
    principle: {
      uml: {
        width: 760, height: 320,
        nodes: [
          { id: 'visitor', x: 20, y: 20, w: 280, kind: 'interface', stereo: 'interface', title: 'Visitor', methods: ['+ VisitElementA(e: ElementA)', '+ VisitElementB(e: ElementB)'] },
          { id: 'cv', x: 20, y: 200, w: 280, title: 'ConcreteVisitor', methods: ['+ VisitElementA(e)', '+ VisitElementB(e)'] },
          { id: 'element', x: 460, y: 20, w: 250, kind: 'interface', stereo: 'interface', title: 'Element', methods: ['+ Accept(v: Visitor)'] },
          { id: 'ea', x: 380, y: 200, w: 170, title: 'ElementA', methods: ['+ Accept(v)'] },
          { id: 'eb', x: 570, y: 200, w: 170, title: 'ElementB', methods: ['+ Accept(v)'] }
        ],
        edges: [
          { id: 'r1', from: 'cv', to: 'visitor', type: 'realize' },
          { id: 'r2', from: 'ea', to: 'element', type: 'realize', via: [[465, 150], [585, 150]] },
          { id: 'r3', from: 'eb', to: 'element', type: 'realize', via: [[655, 150], [585, 150]] },
          { id: 'd', from: 'element', to: 'visitor', type: 'dep', label: 'accepts' }
        ],
        notes: [{ x: 420, y: 275, w: 320, text: 'ElementA.Accept(v):  v.VisitElementA(this)' }]
      },
      map: [['visitor', 'Visitor', 'ICartVisitor'], ['cv', 'ConcreteVisitor', 'VatVisitor, ShippingWeightVisitor, XmlExportVisitor'], ['element', 'Element', 'ICartItem'], ['ea', 'ConcreteElement', 'PhysicalProduct, DigitalProduct, GiftCard']]
    },
    labIntro: 'Pick a visitor and press <b>Visit the cart</b>. For each item, watch the two hops of double dispatch: <code>item.Accept(visitor)</code>, then <code>visitor.Visit(this)</code> picks the method for that item\u2019s exact type.',
    uml: {
      width: 920, height: 310,
      nodes: [
        { id: 'cart', x: 15, y: 30, w: 185, title: 'Cart', methods: ['+ Apply(v: ICartVisitor)'] },
        { id: 'item', x: 260, y: 20, w: 230, kind: 'interface', stereo: 'interface', title: 'ICartItem', methods: ['+ Accept(v: ICartVisitor)'] },
        { id: 'physical', x: 20, y: 250, w: 160, title: 'PhysicalProduct', fields: ['Price, WeightKg'] },
        { id: 'digital', x: 190, y: 250, w: 150, title: 'DigitalProduct', fields: ['Price'] },
        { id: 'giftcard', x: 350, y: 250, w: 130, title: 'GiftCard', fields: ['Value'] },
        { id: 'iv', x: 560, y: 20, w: 330, kind: 'interface', stereo: 'interface', title: 'ICartVisitor', methods: ['+ Visit(p: PhysicalProduct)', '+ Visit(d: DigitalProduct)', '+ Visit(g: GiftCard)'] },
        { id: 'vat', x: 520, y: 250, w: 120, title: 'VatVisitor' },
        { id: 'weight', x: 650, y: 250, w: 120, title: 'WeightVisitor' },
        { id: 'xml', x: 780, y: 250, w: 120, title: 'XmlVisitor' }
      ],
      edges: [
        { id: 'e-cart', from: 'cart', to: 'item', type: 'aggregate', label: 'items' },
        { id: 'e-acc', from: 'item', to: 'iv', type: 'dep', label: 'Accept(v)' },
        ...['physical', 'digital', 'giftcard'].map((k, i) => ({ id: 'r-' + k, from: k, to: 'item', type: 'realize', via: [[[100, 265, 415][i], 200], [375, 200]] })),
        ...['vat', 'weight', 'xml'].map((k, i) => ({ id: 'r-' + k, from: k, to: 'iv', type: 'realize', via: [[[580, 710, 840][i], 200], [725, 200]] }))
      ]
    },
    umlHighlight: st => ({ dim: Object.keys(V).filter(k => k !== st.v) }),
    initState: () => ({ v: 'vat', visited: [], total: 0 }),
    layoutStates: [{ visited: ['laptop', 'ebook', 'gift', 'mouse'], total: 230.1 }],
    code: st => `
public interface ICartVisitor // @iv
{
    void Visit(PhysicalProduct p); // @iv
    void Visit(DigitalProduct d); // @iv
    void Visit(GiftCard g); // @iv
}

public interface ICartItem { void Accept(ICartVisitor v); } // @item

// Elements: one tiny method each, and they never change for new operations
public sealed record PhysicalProduct(string Name, decimal Price, decimal WeightKg) : ICartItem // @physical
{ public void Accept(ICartVisitor v) => v.Visit(this); }  // "this" is PhysicalProduct // @physical-accept
public sealed record DigitalProduct(string Name, decimal Price) : ICartItem // @digital
{ public void Accept(ICartVisitor v) => v.Visit(this); }  // "this" is DigitalProduct // @digital-accept
public sealed record GiftCard(string Name, decimal Value) : ICartItem // @giftcard
{ public void Accept(ICartVisitor v) => v.Visit(this); }  // "this" is GiftCard // @giftcard-accept

// Operations: one class each
public sealed class VatVisitor : ICartVisitor // @vat
{
    public decimal Total { get; private set; } // @vat
    public void Visit(PhysicalProduct p) => Total += p.Price * 0.24m; // @vat-physical
    public void Visit(DigitalProduct d) => Total += d.Price * 0.13m; // reduced rate // @vat-digital
    public void Visit(GiftCard g) { }                                // not taxed at sale // @vat-giftcard
}

public sealed class ShippingWeightVisitor : ICartVisitor // @weight
{
    public decimal Kg { get; private set; } // @weight
    public void Visit(PhysicalProduct p) => Kg += p.WeightKg; // @weight-physical
    public void Visit(DigitalProduct d) { } // @weight-digital
    public void Visit(GiftCard g) { } // @weight-giftcard
}

public sealed class XmlExportVisitor(XmlWriter w) : ICartVisitor { /* one element per item */ } // @xml

// Object structure + client
public sealed class Cart(List<ICartItem> items) // @cart
{
    public void Apply(ICartVisitor v) { foreach (var i in items) i.Accept(v); } // @apply
}

var visitor = new ${V[st.v].cls}(${st.v === 'xml' ? 'writer' : ''}); // @client
cart.Apply(visitor); // @client-apply`,
    runtime: st => {
      const objs = [
        { id: 'cart', x: 270, y: 20, w: 150, label: ': Cart', sub: '4 items' },
        { id: 'visitor', x: 505, y: 20, w: 240, label: `: ${V[st.v].cls}`, sub: st.visited.length ? `result = ${V[st.v].unit(st.total)}` : 'result = 0', cls: 'core' }
      ];
      E.forEach(e => objs.push({ id: e.id, x: e.x, y: 140, w: 170, label: `${e.name}`, sub: `: ${e.cls}`, cls: st.visited.includes(e.id) ? 'active' : '' }));
      const links = [{ id: 'l-cart', from: 'cart', to: 'visitor', type: 'dep', label: 'Apply(v)' }];
      E.forEach(e => links.push({ id: 'l-' + e.id, from: 'cart', to: e.id, type: 'aggregate', dashed: false }));
      return { width: 755, height: 210, objects: objs, links };
    },
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Visitor' },
        ...Object.keys(V).map(k => h('button', { class: 'seg-btn', 'data-k': k, role: 'radio', onclick: () => api.run(s => { s.v = k; s.visited = []; s.total = 0; }) }, V[k].cls)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Operation (visitor)'), seg),
        h('div', { class: 'ctl ctl-actions' }, h('button', { class: 'btn btn-primary', onclick: () => api.run('visit') }, 'Visit the cart')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      visit: st => {
        const v = V[st.v];
        const steps = [{
          text: `The client creates a <code>${v.cls}</code> and calls <code>cart.Apply(visitor)</code>. The cart loops over its items without knowing what the operation is.`,
          lines: ['client', 'client-apply', 'apply'], uml: { nodes: ['cart', st.v], edges: ['e-cart'] }, rt: { objects: ['cart', 'visitor'], links: ['l-cart'] },
          msg: { from: 'cart', to: 'visitor', label: 'Apply(v)' }, after: x => { x.visited = []; x.total = 0; }
        }];
        let total = 0;
        E.forEach(e => {
          const t = VM[e.cls];
          const val = v.calc(e);
          total = +(total + val).toFixed(2);
          const tt = total;
          steps.push(
            { text: `Dispatch #1: the cart calls <code>${e.name}.Accept(visitor)</code>. <code>Accept</code> is virtual, so the runtime picks <code>${e.cls}.Accept</code>.`,
              lines: ['apply', t + '-accept'], uml: { nodes: ['item', t], edges: ['e-cart', 'r-' + t] }, rt: { objects: ['cart', e.id], links: ['l-' + e.id] },
              msg: { from: 'cart', to: e.id, label: 'Accept(v)' } },
            { text: `Dispatch #2: inside, <code>v.Visit(this)</code> is called with <code>this</code> typed as <code>${e.cls}</code>, so <code>${v.cls}.Visit(${e.cls})</code> runs: ${v.why(e)}.`,
              lines: st.v === 'xml' ? ['xml', t + '-accept'] : [`${st.v}-${t}`, t + '-accept'], uml: { nodes: [st.v, 'iv', t], edges: ['e-acc', 'r-' + st.v] }, rt: { objects: [e.id, 'visitor'] },
              msg: [{ from: e.id, to: 'visitor', label: `Visit(${e.cls})` }, { on: 'uml', from: 'item', to: 'iv', label: 'Visit(this)' }],
              after: x => { x.visited.push(e.id); x.total = tt; },
              log: st.v === 'xml' ? v.why(e) : `${e.name}: ${v.unit(val)}  (${v.why(e)})` }
          );
        });
        steps.push({ text: `Done. The visitor accumulated the result: <b>${v.unit(total)}</b>. To add loyalty points tomorrow, write a <code>LoyaltyVisitor</code>; none of the item classes change.`,
          lines: [st.v], uml: { nodes: [st.v] }, rt: { objects: ['visitor'] }, log: { text: `${v.label}: ${v.unit(total)}`, kind: 'ok' } });
        return steps;
      }
    },
    quiz: [
      { q: 'What is double dispatch?', options: ['Calling the same method twice per element', 'Choosing code by two runtime types: element and visitor', 'Choosing code by the static types at compile time', 'Visiting each element on two threads'], answer: 1, explain: 'Accept dispatches on the element type; the callback Visit(this) dispatches on the visitor type.' },
      { q: 'What becomes easy with Visitor?', options: ['Adding new element types', 'Adding new operations over existing element types', 'Changing the element interfaces without breaking callers', 'Hiding the elements\' data'], answer: 1, explain: 'A new operation is a new visitor class.' },
      { q: 'What becomes hard with Visitor?', options: ['Adding a new operation: elements must change', 'Adding a new element type: every visitor needs a method', 'Adding a new operation, since every element must change', 'Traversing elements in a list'], answer: 1, explain: 'That is the classic trade-off (the "expression problem").' },
      { q: 'Which .NET class implements Visitor?', options: ['ExpressionVisitor', 'SyntaxFactory', 'StringBuilder', 'XmlSerializer'], answer: 0, explain: 'ExpressionVisitor walks and rewrites LINQ expression trees.' },
      { q: 'A modern C# alternative for a small, closed hierarchy is\u2026', options: ['A switch expression with type patterns', 'Overloads chosen by the static type', 'Reflection over the type\'s methods', 'A static dictionary of type names'], answer: 0, explain: 'item switch { PhysicalProduct p => ..., ... } keeps operations outside the types without double dispatch.' }
    ]
  });
})();
