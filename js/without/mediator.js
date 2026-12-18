DPS.patterns.mediator.without = {
  title: 'Without the pattern',
  intro: `<p>Without a mediator, each widget reacts to changes by calling the widgets it affects. Each call is reasonable on its own; together they form a web of references in which the rules of the form are hidden in event handlers of six different classes.</p>`,
  naive: {
    label: 'Widgets call each other',
    code: `
public sealed class CountrySelect(ShippingList shipping, TotalLabel total, PayButton pay) // @country
{
    public void Select(string c) { Value = c; shipping.SetOptions(Rates.For(c)); total.Recalculate(); pay.Refresh(); } // @country
}

public sealed class ShippingList(TotalLabel total, PayButton pay) { /* total.Recalculate(); pay.Refresh(); */ } // @shipping
public sealed class CouponBox(TotalLabel total, ShippingList shipping) { /* needs shipping price */ } // @coupon
public sealed class TermsCheckbox(PayButton pay) { /* pay.Refresh(); */ } // @terms

public sealed class TotalLabel(ShippingList shipping, CouponBox coupon) // @total
{
    public void Recalculate() => Text = $"{Cart.Subtotal + shipping.Price - coupon.Discount:C}"; // @total
}

public sealed class PayButton(TermsCheckbox terms, ShippingList shipping) { /* Refresh() */ } // @pay`,
    uml: { width: 640, height: 260, nodes: [
      { id: 'country', x: 20, y: 20, w: 150, title: 'CountrySelect' },
      { id: 'shipping', x: 245, y: 20, w: 150, title: 'ShippingList' },
      { id: 'coupon', x: 470, y: 20, w: 150, title: 'CouponBox' },
      { id: 'terms', x: 20, y: 200, w: 150, title: 'TermsCheckbox' },
      { id: 'total', x: 245, y: 200, w: 150, title: 'TotalLabel' },
      { id: 'pay', x: 470, y: 200, w: 150, title: 'PayButton' },
      { id: 'gift', x: 20, y: 110, w: 150, opt: true, title: 'GiftWrapOption' }
    ], edges: [
      { id: 'a', from: 'country', to: 'shipping', type: 'assoc' }, { id: 'b', from: 'country', to: 'total', type: 'assoc' }, { id: 'c', from: 'country', to: 'pay', type: 'assoc' },
      { id: 'd', from: 'shipping', to: 'total', type: 'assoc' }, { id: 'e', from: 'shipping', to: 'pay', type: 'assoc' },
      { id: 'f', from: 'coupon', to: 'total', type: 'assoc' }, { id: 'g', from: 'coupon', to: 'shipping', type: 'assoc' },
      { id: 'i', from: 'terms', to: 'pay', type: 'assoc', via: [[95, 250], [545, 250]] },
      { id: 'j', from: 'total', to: 'coupon', type: 'assoc' },
      { id: 'k', from: 'gift', to: 'total', type: 'assoc' }
    ] }
  },
  pattern: {
    label: 'With Mediator',
    code: `
public sealed class CountrySelect(ICheckoutMediator m) : Widget(m) { /* Changed() */ } // @widgets
public sealed class ShippingList(ICheckoutMediator m) : Widget(m) { /* Changed() */ } // @widgets
public sealed class CouponBox(ICheckoutMediator m) : Widget(m) { /* Changed() */ } // @widgets
// ... TermsCheckbox, TotalLabel, PayButton // @widgets

public sealed class CheckoutMediator : ICheckoutMediator // @mediator
{
    public void Notify(Widget sender, string ev) // @rules
    {
        // ALL interaction rules of the checkout page, in one place // @rules
    }
}`,
    uml: { width: 640, height: 260, nodes: [
      { id: 'country', x: 20, y: 20, w: 150, title: 'CountrySelect' },
      { id: 'shipping', x: 245, y: 20, w: 150, title: 'ShippingList' },
      { id: 'coupon', x: 470, y: 20, w: 150, title: 'CouponBox' },
      { id: 'mediator', x: 230, y: 115, w: 180, title: 'CheckoutMediator' },
      { id: 'terms', x: 20, y: 200, w: 150, title: 'TermsCheckbox' },
      { id: 'total', x: 245, y: 200, w: 150, title: 'TotalLabel' },
      { id: 'pay', x: 470, y: 200, w: 150, title: 'PayButton' },
      { id: 'gift', x: 20, y: 115, w: 150, opt: true, title: 'GiftWrapOption' }
    ], edges: ['country', 'shipping', 'coupon', 'terms', 'total', 'pay', 'gift'].map(k => ({ id: 'm-' + k, from: k, to: 'mediator', type: 'assoc' })) }
  },
  scenarios: [
    {
      label: 'Add a gift-wrap option (+\u20AC2)',
      text: 'A new checkbox adds gift wrapping, which changes the total.',
      naive: { lines: ['total', 'country'], nodes: ['total'], show: ['gift'], verdict: 'err', result: 'The new widget needs a reference to <code>TotalLabel</code>, and <code>TotalLabel</code> needs a reference back to read the price. Another edge in the mesh.', metrics: { 'classes edited': 2, 'references in the mesh': 11 } },
      pattern: { lines: ['rules'], nodes: ['mediator'], show: ['gift'], verdict: 'ok', result: 'The widget notifies the mediator; the mediator adds its price in <code>Recalculate()</code>.', metrics: { 'classes edited': 1, 'references': '1 per widget' } }
    },
    {
      label: 'Reuse CouponBox on the cart page',
      text: 'The cart page should show the same coupon box, but it has no shipping list.',
      naive: { lines: ['coupon'], nodes: ['coupon', 'total', 'shipping'], verdict: 'err', result: '<code>CouponBox</code> requires <code>TotalLabel</code> and <code>ShippingList</code> in its constructor. It cannot be used without them.', metrics: { 'reusable': 'no' } },
      pattern: { lines: ['widgets'], nodes: ['coupon'], verdict: 'ok', result: '<code>CouponBox</code> needs only an <code>ICheckoutMediator</code>-like interface. The cart page supplies its own mediator.', metrics: { 'reusable': 'yes' } }
    },
    {
      label: 'Change a rule: Pay needs a valid phone',
      text: 'Pay must stay disabled until a phone number is entered.',
      naive: { lines: ['pay', 'terms', 'shipping'], nodes: ['pay', 'terms', 'shipping'], verdict: 'warn', result: 'The rule for enabling Pay is spread across whoever calls <code>pay.Refresh()</code>. Find them all first.', metrics: { 'places with Pay logic': 3 } },
      pattern: { lines: ['rules'], nodes: ['mediator'], verdict: 'ok', result: 'Change <code>UpdatePayButton()</code> in the mediator.', metrics: { 'places with Pay logic': 1 } }
    }
  ],
  smells: [
    ['Many-to-many coupling', 'Each class holds references to several peers; changing one ripples through all.'],
    ['Scattered interaction rules', 'The logic of the form is split among the event handlers of its parts.'],
    ['Non-reusable components', 'A component can\u2019t be used without the specific peers it calls.']
  ],
  solid: [
    ['srp', 'restored', 'Widgets handle their own input and display; the mediator handles coordination.'],
    ['ocp', 'supports', 'New widgets plug into the mediator without changing other widgets.'],
    ['dip', 'restored', 'Widgets depend on the mediator abstraction, not on concrete peers.'],
    ['srp', 'tension', 'A single mediator for a large screen can accumulate unrelated rules. Split it.']
  ],
  takeaway: '<p>Mediator trades a web of small couplings for one place that knows the rules. It shines when the <em>interactions</em> change more often than the components themselves.</p>'
};
