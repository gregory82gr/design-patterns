DPS.patterns.composite.without = {
  title: 'Without the pattern',
  intro: `<p>Without Composite, products and bundles are unrelated types. Every feature that walks an order must check which type it is holding and recurse by hand. The tree structure is real, but the code doesn\u2019t admit it, so each feature rediscovers it.</p>`,
  naive: {
    label: 'Type checks and manual recursion',
    code: `
public sealed class Product { public decimal UnitPrice; public decimal WeightKg; } // @product
public sealed class Bundle { public List<object> Items = []; public decimal Discount; } // @bundle

public static class OrderMath // @class
{
    public static decimal Price(object item) => item switch // @price
    {
        Product p => p.UnitPrice, // @price
        Bundle b => b.Items.Sum(Price) * (1 - b.Discount), // @price
        _ => throw new NotSupportedException() // @price-default
    };

    public static decimal Weight(object item) => item switch // @weight
    {
        Product p => p.WeightKg, // @weight
        Bundle b => b.Items.Sum(Weight), // @weight
        _ => throw new NotSupportedException() // @weight-default
    };
}

// InvoiceRenderer, StockChecker, ShippingCalculator: the same switch again // @others`,
    uml: { width: 600, height: 230, nodes: [
      { id: 'math', x: 20, y: 20, w: 220, stereo: 'static', title: 'OrderMath', methods: ['+ Price(object)', '+ Weight(object)'] },
      { id: 'invoice', x: 20, y: 150, w: 220, title: 'InvoiceRenderer' },
      { id: 'product', x: 360, y: 20, w: 200, title: 'Product' },
      { id: 'bundle', x: 360, y: 90, w: 200, title: 'Bundle', fields: ['Items: List<object>'] },
      { id: 'gift', x: 360, y: 170, w: 200, opt: true, title: 'GiftCard' }
    ], edges: [
      { id: 'e1', from: 'math', to: 'product', type: 'dep', label: 'is Product?' },
      { id: 'e2', from: 'math', to: 'bundle', type: 'dep', label: 'is Bundle?' },
      { id: 'e3', from: 'invoice', to: 'bundle', type: 'dep' },
      { id: 'e4', from: 'invoice', to: 'gift', type: 'dep' }
    ] }
  },
  pattern: {
    label: 'With Composite',
    code: `
public interface IOrderItem { decimal Price(); decimal Weight(); } // @iface

public sealed class Product(decimal price, decimal kg) : IOrderItem // @product
{
    public decimal Price() => price; // @product
    public decimal Weight() => kg; // @product
}

public sealed class Bundle(decimal discount = 0) : IOrderItem // @bundle
{
    private readonly List<IOrderItem> _items = []; // @bundle
    public decimal Price() => _items.Sum(i => i.Price()) * (1 - discount); // @b-price
    public decimal Weight() => _items.Sum(i => i.Weight()); // @b-weight
}

// Clients: order.Price(), order.Weight() // @client`,
    uml: { width: 600, height: 250, nodes: [
      { id: 'client', x: 20, y: 20, w: 150, title: 'Client' },
      { id: 'iface', x: 230, y: 20, w: 200, kind: 'interface', stereo: 'interface', title: 'IOrderItem', methods: ['+ Price()', '+ Weight()'] },
      { id: 'product', x: 120, y: 180, w: 140, title: 'Product' },
      { id: 'bundle', x: 280, y: 180, w: 140, title: 'Bundle' },
      { id: 'gift', x: 440, y: 180, w: 140, opt: true, title: 'GiftCard' }
    ], edges: [
      { id: 'e1', from: 'client', to: 'iface', type: 'assoc' },
      { id: 'r1', from: 'product', to: 'iface', type: 'realize', via: [[190, 145], [330, 145]] },
      { id: 'r2', from: 'bundle', to: 'iface', type: 'realize', via: [[350, 145], [330, 145]] },
      { id: 'r3', from: 'gift', to: 'iface', type: 'realize', via: [[510, 145], [330, 145]] },
      { id: 'k', from: 'bundle', to: 'iface', type: 'aggregate', label: 'children', via: [[440, 160], [470, 160], [470, 60]] }
    ] }
  },
  scenarios: [
    {
      label: 'Add a new item type (gift card)',
      text: 'Gift cards can be put in an order or inside a bundle. They have a price but weigh nothing.',
      naive: { lines: ['price-default', 'weight-default', 'others'], nodes: ['math', 'invoice'], show: ['gift'], verdict: 'err', result: 'Every switch in every feature needs a new arm. Each one you miss throws <code>NotSupportedException</code> only when a customer orders a bundle with a gift card.', metrics: { 'switches edited': '5+', 'compile-time safety': 'none' } },
      pattern: { lines: [], nodes: ['gift'], show: ['gift'], verdict: 'ok', result: 'One new class implementing <code>IOrderItem</code>. The compiler requires both members, and bundles accept it automatically.', added: `public sealed class GiftCard(decimal value) : IOrderItem
{
    public decimal Price() => value;
    public decimal Weight() => 0m;
}`, metrics: { 'switches edited': 0, 'compile-time safety': 'yes' } }
    },
    {
      label: 'Add a new operation (shipping weight)',
      text: 'Shipping now needs the total weight of an order.',
      naive: { lines: ['weight'], nodes: ['math'], verdict: 'warn', result: 'Another hand-written recursive switch, which must mirror the structure of <code>Price</code> exactly.', metrics: { 'traversals written': 2 } },
      pattern: { lines: ['iface', 'product', 'b-weight'], nodes: ['iface', 'product', 'bundle'], verdict: 'warn', result: 'Add <code>Weight()</code> to the interface and to each class. The traversal is a one-liner in <code>Bundle</code>. (If operations are added often, combine Composite with Visitor.)', metrics: { 'traversals written': '1 line' } }
    },
    {
      label: 'Nested bundle discounts',
      text: 'A 10% discount applies to the Office kit, which contains a Cable pack bundle.',
      naive: { lines: ['price'], nodes: ['math', 'bundle'], verdict: 'warn', result: 'Works in <code>Price</code>, but <code>InvoiceRenderer</code> has its own traversal and forgot the discount, so the invoice total differs from the charged total.', metrics: { 'places that know discounts': 2 } },
      pattern: { lines: ['b-price'], nodes: ['bundle'], verdict: 'ok', result: 'The discount is applied in exactly one place, <code>Bundle.Price()</code>, at every level of nesting.', metrics: { 'places that know discounts': 1 } }
    }
  ],
  smells: [
    ['Type checks (is / switch on type)', 'Behavior is selected by inspecting the runtime type instead of by polymorphism.'],
    ['Duplicated traversal', 'Every feature re-implements the same recursive walk.'],
    ['List<object>', 'The container has no type that expresses what it may contain.']
  ],
  solid: [
    ['ocp', 'restored', 'New node types are new classes; existing features keep working.'],
    ['lsp', 'restored', 'Leaves and composites are substitutable through <code>IOrderItem</code>: clients never ask which one they hold.'],
    ['srp', 'supports', 'Each class knows how to compute its own values; traversal logic lives in the composite.'],
    ['isp', 'tension', 'If leaves are forced to implement child-management methods (<code>Add</code>, <code>Remove</code>) that make no sense for them, the interface is too wide. Keep those on the composite.']
  ],
  takeaway: '<p>If your code keeps asking "is this a single thing or a group?", the structure is a tree and Composite lets the tree answer that question itself.</p>'
};
