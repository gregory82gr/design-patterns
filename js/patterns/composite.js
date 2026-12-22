(function () {
  const h = DPS.h;
  const eur = n => '\u20AC' + n.toFixed(2);
  const NODES = {
    order: { name: 'Order #1041', kind: 'bundle', x: 290, y: 10, w: 190, children: ['laptop', 'office'] },
    laptop: { name: 'Laptop', kind: 'product', price: 899, x: 15, y: 105, w: 150 },
    monitor: { name: 'Monitor', kind: 'product', price: 189, x: 180, y: 105, w: 150 },
    office: { name: 'Office kit', kind: 'bundle', discount: 0.1, x: 370, y: 105, w: 200, children: ['keyboard', 'mouse', 'cables'] },
    keyboard: { name: 'Keyboard', kind: 'product', price: 49, x: 215, y: 200, w: 140 },
    mouse: { name: 'Mouse', kind: 'product', price: 19.9, x: 365, y: 200, w: 130 },
    cables: { name: 'Cable pack', kind: 'bundle', x: 505, y: 200, w: 160, children: ['usbc', 'hdmi'] },
    usbc: { name: 'USB-C cable', kind: 'product', price: 12, x: 440, y: 295, w: 140 },
    hdmi: { name: 'HDMI cable', kind: 'product', price: 8, x: 590, y: 295, w: 130 }
  };
  const kids = (id, st) => (id === 'order' && st.monitor ? ['laptop', 'monitor', 'office'] : NODES[id].children || []);
  function price(id, st) {
    const n = NODES[id];
    if (n.kind === 'product') return n.price;
    const sum = kids(id, st).reduce((a, c) => a + price(c, st), 0);
    return +(sum * (1 - (n.discount || 0))).toFixed(2);
  }

  DPS.registerPattern({
    id: 'composite',
    name: 'Composite',
    section: 'gof',
    category: 'Structural',
    tagline: 'Treat a single object and a whole tree of objects through the same interface.',
    learn: {
      intro: {
        text: `<p>Composite is a structural pattern for <strong>part\u2013whole hierarchies</strong>: trees. File systems (files inside folders inside folders), UI layouts (controls inside panels), organization charts, bills of materials, expression trees. In all of them a container can contain both simple elements and other containers, to any depth.</p><p>Without the pattern, client code must constantly ask "is this a leaf or a container?" and write recursive loops itself. Composite removes that question. Leaves (<em>Product</em>) and containers (<em>Bundle</em>) implement the <strong>same interface</strong> (<code>IOrderItem</code>). A container implements each operation by delegating to its children and combining the results. Clients call <code>item.Price()</code> on anything, a single mouse or an entire order, and the recursion happens inside the structure.</p><p>The GoF book discusses a trade-off: put child-management methods (<code>Add</code>, <code>Remove</code>) in the common interface for <em>transparency</em> (clients never need to know the type) or only in the container for <em>safety</em> (you can\u2019t call <code>Add</code> on a leaf). Modern C# usually chooses safety.</p>`,
        idea: 'Give leaves and containers one common interface, and let containers implement it by recursively delegating to their children.',
        how: ['Define a component interface with the operations clients need (Price, Count, Render).', 'Implement it in leaf classes directly.', 'Implement it in a composite class that holds a list of components and aggregates their results.', 'Build trees of any depth; clients call the operation on the root.'],
        principles: ['Recursive composition', 'Uniform treatment', 'Open/Closed Principle']
      },
      exampleTitle: 'Product bundles in an order',
      problem: `<p>An order contains products, but also <em>bundles</em>: an "Office kit" (keyboard, mouse and a cable pack, with a 10% bundle discount) where the cable pack is itself a bundle. Pricing, shipping weight, stock checks and invoice lines all need to walk this tree. Writing <code>if (item is Bundle b) foreach (...)</code> in every one of those features repeats the traversal and gets the discounts wrong in at least one place.</p>`,
      solution: `<p>Introduce <code>IOrderItem</code> with <code>Price()</code> and <code>Count()</code>. <code>Product</code> returns its own values. <code>Bundle</code> keeps a list of <code>IOrderItem</code> children and returns the sum of their prices minus its discount. An order is just the root bundle. Any feature calls one method on the root; adding a new kind of node (a gift card, a subscription) is adding a class.</p>`,
      analogy: 'An army: an order given to a division is passed to its brigades, then to battalions, then to individual soldiers. The general doesn\u2019t care how deep the hierarchy is.',
      participants: [
        ['Component (IOrderItem)', 'The common interface for leaves and composites.'],
        ['Leaf (Product)', 'An element with no children; does the real work.'],
        ['Composite (Bundle)', 'Stores child components and implements operations by delegating to them.'],
        ['Client', 'Manipulates any element of the tree through the component interface.']
      ],
      whenUse: [
        'You need to represent part\u2013whole hierarchies of objects.',
        'Clients should treat single objects and groups uniformly.',
        'Operations naturally aggregate over children (sum, count, render, validate).'
      ],
      whenNot: [
        'The structure is flat: a list is enough.',
        'Leaves and containers have very different operations; forcing one interface produces meaningless methods.',
        'You need strict constraints on what may contain what (the pattern makes such rules harder to enforce by type).'
      ],
      dotnet: [
        'WPF/WinUI/MAUI visual trees: a <code>Panel</code> contains <code>UIElement</code>s, including other panels.',
        '<code>System.Linq.Expressions</code>: a <code>BinaryExpression</code> contains other <code>Expression</code>s.',
        '<code>IConfiguration</code> sections contain sections; <code>IFileProvider</code> directories contain files and directories.',
        'ASP.NET Core <code>CompositeFileProvider</code> and <code>CompositeChangeToken</code> are composites in the literal sense.'
      ],
      pros: ['Clients are simple: no type checks, no manual recursion.', 'New component types fit in without changing clients (OCP).', 'Arbitrarily deep structures with uniform code.'],
      cons: ['The common interface can become too general.', 'Hard to restrict which components may contain which.'],
      related: ['decorator', 'iterator', 'visitor', 'chain-of-responsibility', 'flyweight']
    },
    principle: {
      uml: {
        width: 700, height: 300,
        nodes: [
          { id: 'client', x: 20, y: 20, w: 120, title: 'Client' },
          { id: 'comp', x: 240, y: 20, w: 200, kind: 'interface', stereo: 'interface', title: 'Component', methods: ['+ Operation()'] },
          { id: 'leaf', x: 140, y: 190, w: 160, title: 'Leaf', methods: ['+ Operation()'] },
          { id: 'composite', x: 380, y: 170, w: 240, title: 'Composite', fields: ['- children: List<Component>'], methods: ['+ Operation()', '+ Add(c: Component)', '+ Remove(c: Component)'] }
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'comp', type: 'assoc' },
          { id: 'r1', from: 'leaf', to: 'comp', type: 'realize', via: [[220, 140], [340, 140]] },
          { id: 'r2', from: 'composite', to: 'comp', type: 'realize', via: [[440, 140], [340, 140]] },
          { id: 'kids', from: 'composite', to: 'comp', type: 'aggregate', label: 'children 0..*', via: [[660, 230], [660, 50]], labelDx: 20 }
        ],
        notes: [{ x: 20, y: 120, w: 110, text: 'for each c in\n children:\n  c.Operation()' }]
      },
      map: [['comp', 'Component', 'IOrderItem'], ['leaf', 'Leaf', 'Product'], ['composite', 'Composite', 'Bundle'], ['client', 'Client', 'CheckoutService']]
    },
    labIntro: 'Press <b>Calculate total</b> and watch <code>Price()</code> travel down the tree and the results come back up. The client called one method, on the root. Then <b>Add a monitor</b> and calculate again.',
    uml: {
      width: 860, height: 330,
      nodes: [
        { id: 'client', x: 20, y: 20, w: 170, title: 'CheckoutService', methods: ['+ Total(order)'] },
        { id: 'iface', x: 290, y: 20, w: 240, kind: 'interface', stereo: 'interface', title: 'IOrderItem', methods: ['+ Name: string', '+ Price(): decimal', '+ Count(): int'] },
        { id: 'product', x: 150, y: 210, w: 230, title: 'Product', fields: ['+ UnitPrice: decimal'], methods: ['+ Price() => UnitPrice', '+ Count() => 1'] },
        { id: 'bundle', x: 450, y: 190, w: 300, title: 'Bundle', fields: ['- _children: List<IOrderItem>', '+ Discount: decimal'], methods: ['+ Add(item: IOrderItem)', '+ Price() => \u03A3 children \u00D7 (1 - discount)', '+ Count() => \u03A3 children'] }
      ],
      edges: [
        { id: 'e-client', from: 'client', to: 'iface', type: 'assoc', label: 'root' },
        { id: 'r-product', from: 'product', to: 'iface', type: 'realize', via: [[265, 160], [410, 160]] },
        { id: 'r-bundle', from: 'bundle', to: 'iface', type: 'realize', via: [[600, 160], [410, 160]] },
        { id: 'e-kids', from: 'bundle', to: 'iface', type: 'aggregate', label: 'children', via: [[800, 250], [800, 60]] }
      ]
    },
    initState: () => ({ monitor: false, values: {}, active: null }),
    layoutStates: [{ monitor: true }],
    code: st => `
public interface IOrderItem // @iface
{
    string Name { get; } // @iface
    decimal Price(); // @iface
    int Count(); // @iface
}

// Leaf
public sealed class Product(string name, decimal unitPrice) : IOrderItem // @product
{
    public string Name => name; // @product
    public decimal Price() => unitPrice; // @leaf-price
    public int Count() => 1; // @leaf-count
}

// Composite
public sealed class Bundle(string name, decimal discount = 0m) : IOrderItem // @bundle
{
    private readonly List<IOrderItem> _children = []; // @children
    public string Name => name; // @bundle
    public Bundle Add(IOrderItem item) { _children.Add(item); return this; } // @add

    public decimal Price() => // @b-price
        Math.Round(_children.Sum(c => c.Price()) * (1 - discount), 2); // recursion happens here // @b-sum

    public int Count() => _children.Sum(c => c.Count()); // @b-count
}

// Building the tree
var cables = new Bundle("Cable pack").Add(new Product("USB-C cable", 12m)).Add(new Product("HDMI cable", 8m)); // @build
var office = new Bundle("Office kit", discount: 0.10m) // @build
    .Add(new Product("Keyboard", 49m)).Add(new Product("Mouse", 19.90m)).Add(cables); // @build
var order = new Bundle("Order #1041").Add(new Product("Laptop", 899m))${st.monitor ? '.Add(new Product("Monitor", 189m))' : ''}.Add(office); // @build-root

// Client: one call on the root, whatever the depth
Console.WriteLine($"{order.Count()} items, total {order.Price():C}"); // @client`,
    runtime: st => {
      const ids = ['order', 'laptop', 'office', 'keyboard', 'mouse', 'cables', 'usbc', 'hdmi'].concat(st.monitor ? ['monitor'] : []);
      const objects = ids.map(id => {
        const n = NODES[id];
        const v = st.values[id];
        const sub = n.kind === 'product' ? (v != null ? `\u2192 ${eur(v)}` : eur(n.price)) : (v != null ? `\u2192 ${eur(v)}` : (n.discount ? `bundle \u00B7 -${n.discount * 100}%` : 'bundle'));
        return { id, x: n.x, y: n.y, w: n.w, label: `: ${n.kind === 'product' ? 'Product' : 'Bundle'}`, sub: `${n.name} ${sub}`, cls: (st.active === id ? 'active ' : '') + (n.kind === 'bundle' ? 'core' : '') + (id === 'monitor' ? ' active' : '') };
      });
      objects.forEach(o => { const n = NODES[o.id]; o.label = n.name; o.sub = n.kind === 'product' ? (st.values[o.id] != null ? `Product \u00B7 ${eur(n.price)} \u2713` : `Product \u00B7 ${eur(n.price)}`) : (st.values[o.id] != null ? `Bundle \u00B7 total ${eur(st.values[o.id])}` : `Bundle${n.discount ? ` \u00B7 -${n.discount * 100}%` : ''}`); });
      const links = [];
      ids.forEach(id => kids(id, st).forEach(c => links.push({ id: `l-${id}-${c}`, from: id, to: c, type: 'aggregate' })));
      return { width: 735, height: 355, objects, links };
    },
    controls: api => h('div', { class: 'ctl-row' },
      h('div', { class: 'ctl ctl-actions' },
        h('button', { class: 'btn btn-primary', onclick: () => api.run('total') }, 'Calculate total'),
        h('button', { class: 'btn', onclick: () => api.run('count') }, 'Count items'),
        h('button', { class: 'btn', onclick: () => api.run('monitor') }, 'Add / remove a monitor'))),
    actions: {
      monitor: st => [{
        text: st.monitor ? 'The monitor is removed from the root bundle.' : 'A <code>Product("Monitor", 189m)</code> is added to the root bundle with <code>order.Add(...)</code>. No pricing code changes.',
        lines: ['build-root', 'add'], uml: { nodes: ['bundle', 'product'] }, rt: { objects: ['order'] },
        after: x => { x.monitor = !st.monitor; x.values = {}; }, log: { text: st.monitor ? '// monitor removed' : '// monitor added to order', kind: 'info' }
      }],
      total: st => {
        const steps = [{
          text: 'The client calls <code>order.Price()</code> on the root. It doesn\u2019t know (or care) that the order is a tree three levels deep.',
          lines: ['client', 'b-price'], uml: { nodes: ['client', 'iface'], edges: ['e-client'] }, rt: { objects: ['order'] },
          after: x => { x.values = {}; x.active = 'order'; }
        }];
        const visit = (id, parent, depth) => {
          const n = NODES[id];
          const ind = '  '.repeat(depth);
          if (parent) steps.push({
            text: `<code>${NODES[parent].name}</code> asks its child <code>${n.name}</code>: <code>Price()</code>.`,
            lines: n.kind === 'bundle' ? ['b-sum', 'b-price'] : ['b-sum'], uml: { nodes: ['bundle'], edges: ['e-kids'] }, rt: { objects: [parent, id], links: [`l-${parent}-${id}`] },
            msg: { from: parent, to: id, label: 'Price()' }, after: x => { x.active = id; }
          });
          if (n.kind === 'product') {
            steps.push({ text: `<code>${n.name}</code> is a leaf: it simply returns ${eur(n.price)}.`, lines: ['leaf-price'], uml: { nodes: ['product'], edges: ['r-product'] }, rt: { objects: [id] },
              msg: parent ? { from: id, to: parent, label: eur(n.price), kind: 'return' } : null, after: x => { x.values[id] = n.price; }, log: `${ind}${n.name}: ${eur(n.price)}` });
          } else {
            kids(id, st).forEach(c => visit(c, id, depth + 1));
            const v = price(id, st);
            const sum = kids(id, st).reduce((a, c) => a + price(c, st), 0);
            steps.push({
              text: `<code>${n.name}</code> has all its children\u2019s prices: ${eur(sum)}${n.discount ? ` minus ${n.discount * 100}% bundle discount` : ''} = <b>${eur(v)}</b>.${parent ? ' It returns that to its parent.' : ''}`,
              lines: ['b-sum'], uml: { nodes: ['bundle'] }, rt: { objects: [id] },
              msg: parent ? { from: id, to: parent, label: eur(v), kind: 'return' } : null,
              after: x => { x.values[id] = v; x.active = parent || id; }, log: { text: `${ind}${n.name}: ${eur(v)}${n.discount ? ` (after -${n.discount * 100}%)` : ''}`, kind: parent ? 'info' : 'ok' }
            });
          }
        };
        visit('order', null, 0);
        steps[steps.length - 1].text += ' The client got the total from a single call.';
        return steps.map(s => (s.msg === null ? (delete s.msg, s) : s));
      },
      count: st => {
        let c = 0;
        const walk = id => { if (NODES[id].kind === 'product') c++; else kids(id, st).forEach(walk); };
        walk('order');
        return [
          { text: '<code>order.Count()</code> uses the same recursive structure for a different operation: each leaf says 1, each bundle sums its children.', lines: ['client', 'b-count', 'leaf-count'], uml: { nodes: ['client', 'bundle', 'product'] }, rt: { objects: ['order', 'office', 'cables'] }, after: x => { x.active = null; } },
          { text: `Result: <b>${c}</b> physical items, even though the order has only ${kids('order', st).length} direct children.`, lines: ['client'], uml: { nodes: ['iface'] }, rt: { objects: ['order'] }, log: { text: `${c} items`, kind: 'ok' } }
        ];
      }
    },
    quiz: [
      { q: 'What do leaves and composites have in common in this pattern?', options: ['They inherit from List<T> of components', 'They implement the same component interface', 'They are both immutable', 'They both hold a list of child nodes'], answer: 1, explain: 'The shared interface is what lets clients treat them uniformly.' },
      { q: 'Where does the recursion happen?', options: ['In the client, which walks the tree', 'In the composite, which calls it on its children', 'In a static helper that visits nodes', 'In each leaf, which calls its parent and siblings'], answer: 1, explain: 'Bundle.Price() calls Price() on each child; children may be bundles too.' },
      { q: 'Transparency vs safety: putting Add() only on Bundle means\u2026', options: ['Clients can call Add on any node, including leaves', 'Leaves can\'t get children, but adding needs a Bundle', 'The tree can no longer be traversed recursively by clients', 'Leaves and bundles no longer share an interface'], answer: 1, explain: 'That is the safety option; it trades some uniformity for type safety.' },
      { q: 'Which .NET structure is a composite?', options: ['A WPF/MAUI visual tree of controls', 'A Dictionary<string, string> of settings', 'A StringBuilder', 'A Queue<T> of jobs'], answer: 0, explain: 'Panels contain UI elements, including other panels, and layout/render recurse through them.' },
      { q: 'A bundle holds a 10 euro book and a smaller bundle worth 15 euros. What does Price() on the outer bundle do?', options: ['Adds the prices its two children return', 'Returns only the price of the book', 'Asks the client to add up the parts', 'Fails, because bundles cannot be nested'], answer: 0, explain: 'It asks each child for its price: 10 + 15 = 25. It does not need to know that one child is itself a bundle. A discount on the outer bundle would come off afterwards.' }
    ]
  });
})();
