DPS.patterns.visitor.without = {
  title: 'Without the pattern',
  intro: `<p>Without Visitor, each new operation becomes another method on every item class. The domain classes grow sideways: a product knows tax law, shipping rules, XML formats and marketing points. Every operation touches every class, and unrelated concerns sit next to each other.</p>`,
  naive: {
    label: 'One method per operation in every class',
    code: `
public interface ICartItem // @iface
{
    decimal Vat(); // @iface
    decimal ShippingWeight(); // @iface
    void WriteXml(XmlWriter w); // @iface
    int LoyaltyPoints(); // added by marketing // @loyalty
}

public sealed record PhysicalProduct(string Name, decimal Price, decimal Kg) : ICartItem // @physical
{
    public decimal Vat() => Price * 0.24m; // tax law // @physical
    public decimal ShippingWeight() => Kg; // logistics // @physical
    public void WriteXml(XmlWriter w) { /* serialization */ } // @physical
    public int LoyaltyPoints() => (int)Price / 10; // marketing // @physical-loyalty
}

public sealed record DigitalProduct(/* ... */) : ICartItem { /* the same four methods */ } // @digital
public sealed record GiftCard(/* ... */) : ICartItem { /* the same four methods */ } // @giftcard`,
    uml: { width: 620, height: 230, nodes: [
      { id: 'iface', x: 200, y: 10, w: 220, kind: 'interface', stereo: 'interface', title: 'ICartItem', methods: ['+ Vat()', '+ ShippingWeight()', '+ WriteXml(w)', '+ LoyaltyPoints()'] },
      { id: 'physical', x: 20, y: 170, w: 180, title: 'PhysicalProduct', fields: ['4 concerns'] },
      { id: 'digital', x: 220, y: 170, w: 180, title: 'DigitalProduct', fields: ['4 concerns'] },
      { id: 'giftcard', x: 420, y: 170, w: 180, title: 'GiftCard', fields: ['4 concerns'] }
    ], edges: [
      { id: 'r1', from: 'physical', to: 'iface', type: 'realize', via: [[110, 150], [310, 150]] },
      { id: 'r2', from: 'digital', to: 'iface', type: 'realize', via: [[310, 150]] },
      { id: 'r3', from: 'giftcard', to: 'iface', type: 'realize', via: [[510, 150], [310, 150]] }
    ] }
  },
  pattern: {
    label: 'With Visitor',
    code: `
public interface ICartItem { void Accept(ICartVisitor v); } // @iface
public sealed record PhysicalProduct(/* ... */) : ICartItem { public void Accept(ICartVisitor v) => v.Visit(this); } // @elements
public sealed record DigitalProduct(/* ... */) : ICartItem { public void Accept(ICartVisitor v) => v.Visit(this); } // @elements
public sealed record GiftCard(/* ... */) : ICartItem { public void Accept(ICartVisitor v) => v.Visit(this); } // @elements

public sealed class VatVisitor : ICartVisitor { /* tax law only */ } // @vat
public sealed class ShippingWeightVisitor : ICartVisitor { /* logistics only */ } // @weight
public sealed class XmlExportVisitor : ICartVisitor { /* serialization only */ } // @xml`,
    uml: { width: 620, height: 260, nodes: [
      { id: 'iface', x: 20, y: 20, w: 170, kind: 'interface', stereo: 'interface', title: 'ICartItem', methods: ['+ Accept(v)'] },
      { id: 'iv', x: 330, y: 20, w: 170, kind: 'interface', stereo: 'interface', title: 'ICartVisitor' },
      { id: 'physical', x: 20, y: 130, w: 150, title: 'PhysicalProduct' },
      { id: 'digital', x: 20, y: 175, w: 150, title: 'DigitalProduct' },
      { id: 'giftcard', x: 20, y: 220, w: 150, title: 'GiftCard' },
      { id: 'vat', x: 250, y: 130, w: 160, title: 'VatVisitor' },
      { id: 'weight', x: 250, y: 175, w: 160, title: 'ShippingWeight...' },
      { id: 'xml', x: 250, y: 220, w: 160, title: 'XmlExportVisitor' },
      { id: 'loyalty', x: 440, y: 175, w: 160, opt: true, title: 'LoyaltyVisitor' },
      { id: 'voucher', x: 440, y: 220, w: 160, opt: true, title: 'Voucher (element)' }
    ], edges: [
      { id: 'd', from: 'iface', to: 'iv', type: 'dep', label: 'Accept(v)' },
      { id: 'v1', from: 'vat', to: 'iv', type: 'realize', via: [[415, 145]] }
    ] }
  },
  scenarios: [
    {
      label: 'Add loyalty points (new operation)',
      text: 'Marketing wants loyalty points: 1 per \u20AC10 on products, 0 on gift cards.',
      naive: { lines: ['loyalty', 'physical-loyalty', 'digital', 'giftcard'], nodes: ['iface', 'physical', 'digital', 'giftcard'], verdict: 'err', result: 'Change the interface and all three item classes. Domain records now contain marketing rules.', metrics: { 'classes edited': 4 } },
      pattern: { lines: [], nodes: ['loyalty'], show: ['loyalty'], verdict: 'ok', result: 'One new visitor; item classes are untouched.', added: `public sealed class LoyaltyVisitor : ICartVisitor
{
    public int Points { get; private set; }
    public void Visit(PhysicalProduct p) => Points += (int)(p.Price / 10);
    public void Visit(DigitalProduct d) => Points += (int)(d.Price / 10);
    public void Visit(GiftCard g) { }
}`, metrics: { 'classes edited': 0 } }
    },
    {
      label: 'Change the e-book VAT rate',
      text: 'The reduced VAT rate for e-books changes from 13% to 6%.',
      naive: { lines: ['digital'], nodes: ['digital'], verdict: 'warn', result: 'Edit <code>DigitalProduct</code>, a domain class that also contains shipping, XML and loyalty code.', metrics: { 'concerns in the edited class': 4 } },
      pattern: { lines: ['vat'], nodes: ['vat'], verdict: 'ok', result: 'Edit <code>VatVisitor</code>; all tax rules are together and nothing else is in that class.', metrics: { 'concerns in the edited class': 1 } }
    },
    {
      label: 'Add a new element type (voucher)',
      text: 'A new item type, a discount voucher, appears in carts.',
      naive: { lines: ['iface'], nodes: ['iface'], verdict: 'ok', result: 'One new class implementing the four methods. In this direction the naive design is easier.', metrics: { 'classes edited': 0, 'new classes': 1 } },
      pattern: { lines: ['vat', 'weight', 'xml'], nodes: ['iv', 'vat', 'weight', 'xml'], show: ['voucher'], verdict: 'warn', result: 'The honest cost of Visitor: <code>ICartVisitor</code> gets <code>Visit(Voucher)</code> and <em>every</em> visitor must implement it. Choose Visitor only when element types are stable.', metrics: { 'classes edited': 4, 'new classes': 1 } }
    }
  ],
  smells: [
    ['Divergent change', 'Item classes change for tax, logistics, export and marketing reasons.'],
    ['Shotgun surgery for operations', 'Every new operation touches every class in the hierarchy.'],
    ['Mixed concerns', 'Domain data sits next to serialization and business rules from many departments.']
  ],
  solid: [
    ['srp', 'restored', 'Each visitor holds one concern for all item types; items hold only their data.'],
    ['ocp', 'restored', 'Open for new operations without modifying elements...'],
    ['ocp', 'tension', '...but closed to new element types: every visitor must change.'],
    ['isp', 'tension', 'Visitors must implement Visit for every element type even when they do nothing for some.']
  ],
  takeaway: '<p>Visitor chooses which axis is easy to extend: operations. If your item types are stable and the operations keep coming, it is a great fit. In modern C#, also consider a <code>switch</code> over sealed record types for small closed hierarchies.</p>'
};
