(function () {
  const h = DPS.h;
  const SHIP = { GR: ['Courier \u20AC3', 'Pickup \u20AC0'], CY: ['Air mail \u20AC9'] };

  DPS.registerPattern({
    id: 'mediator',
    name: 'Mediator',
    section: 'gof',
    category: 'Behavioral',
    tagline: 'Let objects talk through one coordinator instead of to each other.',
    learn: {
      intro: {
        text: `<p>Mediator is a behavioral pattern about <em>many-to-many communication</em>. When several objects must react to each other, the simplest code lets each one hold references to the others and call them directly. With <em>n</em> objects that can become up to <em>n(n\u22121)</em> connections: a mesh in which nobody can change one object without understanding all the others.</p><p>A <strong>mediator</strong> replaces the mesh with a <strong>star</strong>. The objects (called <em>colleagues</em>) only know the mediator. When something happens, a colleague notifies the mediator ("the country changed"), and the mediator decides who else must react and how. The interaction logic, which used to be smeared across all colleagues, now lives in one place, and the colleagues become simple and reusable.</p><p>The trade-off is honest: the mediator itself can grow into a complex "god object". It is worth it when the <em>rules of interaction</em> are the part that changes most. Typical examples are UI forms and dialogs (the GoF example), air-traffic control, chat rooms, and in-process message dispatch (MediatR) in .NET applications.</p>`,
        idea: 'Encapsulate how a set of objects interact in a separate object, so the objects refer only to the mediator and not to each other.',
        how: ['Identify a group of objects with tangled mutual calls (colleagues).', 'Define a mediator interface with a Notify(sender, event) method.', 'Give each colleague a reference to the mediator; replace direct calls with notifications.', 'Implement the interaction rules in the concrete mediator.'],
        principles: ['Loose coupling', 'Single Responsibility', 'Law of Demeter']
      },
      exampleTitle: 'A checkout form whose fields depend on each other',
      problem: `<p>On the checkout page, choosing a <em>country</em> changes the available <em>shipping options</em>; the shipping option and a <em>coupon</em> change the <em>total</em>; the <em>Pay</em> button is enabled only when terms are accepted and a shipping option is valid. Every widget class calls the others directly: <code>CountrySelect</code> knows <code>ShippingList</code>, which knows <code>TotalLabel</code>, which knows <code>PayButton</code>\u2026 Reusing <code>CouponBox</code> on another page drags all of them along.</p>`,
      solution: `<p>Introduce <code>CheckoutMediator</code>. Each widget raises events to it (<code>Notify(this, "changed")</code>) and offers simple methods (<code>SetOptions</code>, <code>SetTotal</code>, <code>Enable</code>). The mediator contains all the rules: "when the country changes, reload shipping options, then recalculate the total, then re-check the Pay button". Widgets no longer know each other.</p>`,
      analogy: 'An airport control tower. Pilots don\u2019t negotiate landing order with every other plane; they talk to the tower, which coordinates everyone.',
      participants: [
        ['Mediator (ICheckoutMediator)', 'Declares the notification method colleagues call.'],
        ['ConcreteMediator (CheckoutMediator)', 'Knows all colleagues and implements the interaction rules.'],
        ['Colleagues (CountrySelect, ShippingList, CouponBox, TermsCheckbox, TotalLabel, PayButton)', 'Each knows only the mediator; notifies it about changes.']
      ],
      whenUse: [
        'A set of objects communicate in complex, well-defined but tangled ways.',
        'You want to reuse an object that currently refers to many others.',
        'Interaction rules change often and should live in one place.'
      ],
      whenNot: [
        'Two objects talk to each other: a direct call or an event is simpler.',
        'The mediator would become a god object with unrelated rules; split per screen or per use case.',
        'Communication is one-to-many broadcast with no coordination logic: that is Observer.'
      ],
      dotnet: [
        'MediatR: <code>IMediator.Send(command)</code> dispatches requests to handlers so controllers don\u2019t reference services directly.',
        'MVVM messengers (<code>WeakReferenceMessenger</code> in CommunityToolkit.Mvvm) let view models communicate without references.',
        'A Blazor or WinForms parent component that coordinates child components is a mediator.',
        'Note: MediatR is better described as an in-process message bus; the GoF Mediator also <em>coordinates</em> the colleagues.'
      ],
      pros: ['Colleagues are decoupled and reusable.', 'Interaction rules are centralized and easy to change.', 'Many-to-many becomes one-to-many.'],
      cons: ['The mediator can grow into a god object.', 'Indirection: following the flow requires reading the mediator.'],
      related: ['observer', 'facade', 'command', 'chain-of-responsibility']
    },
    principle: {
      uml: {
        width: 700, height: 290,
        nodes: [
          { id: 'mediator', x: 20, y: 20, w: 220, kind: 'interface', stereo: 'interface', title: 'Mediator', methods: ['+ Notify(sender, event)'] },
          { id: 'cm', x: 20, y: 190, w: 220, title: 'ConcreteMediator', fields: ['- colleague1', '- colleague2'] },
          { id: 'colleague', x: 400, y: 20, w: 220, stereo: 'abstract', title: 'Colleague', fields: ['# mediator: Mediator'] },
          { id: 'c1', x: 330, y: 200, w: 160, title: 'ConcreteColleague1' },
          { id: 'c2', x: 510, y: 200, w: 160, title: 'ConcreteColleague2' }
        ],
        edges: [
          { id: 'r1', from: 'cm', to: 'mediator', type: 'realize' },
          { id: 'e1', from: 'colleague', to: 'mediator', type: 'assoc', label: 'mediator' },
          { id: 'i1', from: 'c1', to: 'colleague', type: 'inherit', via: [[410, 150], [510, 150]] },
          { id: 'i2', from: 'c2', to: 'colleague', type: 'inherit', via: [[590, 150], [510, 150]] },
          { id: 'e2', from: 'cm', to: 'c1', type: 'assoc' },
          { id: 'e3', from: 'cm', to: 'c2', type: 'assoc', via: [[130, 280], [590, 280]] }
        ]
      },
      map: [['mediator', 'Mediator', 'ICheckoutMediator'], ['cm', 'ConcreteMediator', 'CheckoutMediator'], ['colleague', 'Colleague', 'Widget (base class)'], ['c1', 'ConcreteColleague', 'CountrySelect, ShippingList, CouponBox, TermsCheckbox, TotalLabel, PayButton']]
    },
    labIntro: 'Interact with the form. Every widget only tells the <b>mediator</b> that something changed; the mediator decides which other widgets to update. In the runtime diagram, all arrows go through the center.',
    uml: {
      width: 900, height: 345,
      nodes: [
        { id: 'iface', x: 20, y: 20, w: 275, kind: 'interface', stereo: 'interface', title: 'ICheckoutMediator', methods: ['+ Notify(sender: Widget, ev: string)'] },
        { id: 'cm', x: 20, y: 170, w: 300, title: 'CheckoutMediator', fields: ['- country, shipping, coupon', '- terms, total, pay'], methods: ['+ Notify(sender, ev)', '- Recalculate()', '- UpdatePayButton()'] },
        { id: 'widget', x: 420, y: 20, w: 240, stereo: 'abstract', title: 'Widget', fields: ['# Mediator: ICheckoutMediator'], methods: ['# Changed() => Notify(this, ev)'] },
        { id: 'country', x: 380, y: 200, w: 150, title: 'CountrySelect' },
        { id: 'shipping', x: 540, y: 200, w: 150, title: 'ShippingList' },
        { id: 'coupon', x: 700, y: 200, w: 150, title: 'CouponBox' },
        { id: 'terms', x: 380, y: 300, w: 150, title: 'TermsCheckbox' },
        { id: 'total', x: 540, y: 300, w: 150, title: 'TotalLabel' },
        { id: 'pay', x: 700, y: 300, w: 150, title: 'PayButton' }
      ],
      edges: [
        { id: 'r-cm', from: 'cm', to: 'iface', type: 'realize' },
        { id: 'e-w', from: 'widget', to: 'iface', type: 'assoc', label: 'Mediator' },
        { id: 'i-w', from: 'shipping', to: 'widget', type: 'inherit', via: [[615, 160], [540, 160]] },
        { id: 'e-knows', from: 'cm', to: 'country', type: 'assoc', label: 'knows all' }
      ],
      notes: [{ x: 700, y: 30, w: 180, text: 'All six widgets\ninherit Widget;\nnone knows another.' }]
    },
    initState: () => ({ country: 'GR', ship: 0, coupon: false, terms: false, last: null }),
    code: () => `
public interface ICheckoutMediator { void Notify(Widget sender, string ev); } // @iface

public abstract class Widget(ICheckoutMediator m) // @widget
{
    protected ICheckoutMediator Mediator { get; } = m; // @widget
    protected void Changed(string ev = "changed") => Mediator.Notify(this, ev); // @changed
}

public sealed class CountrySelect(ICheckoutMediator m) : Widget(m) // @country
{
    public string Value { get; private set; } = "GR"; // @country
    public void Select(string c) { Value = c; Changed(); } // knows nobody but the mediator // @country-select
}
// ShippingList, CouponBox, TermsCheckbox, TotalLabel, PayButton: same idea // @others

public sealed class CheckoutMediator : ICheckoutMediator // @cm
{
    public required CountrySelect Country { get; init; } // @cm
    public required ShippingList Shipping { get; init; } // @cm
    public required CouponBox Coupon { get; init; } // @cm
    public required TermsCheckbox Terms { get; init; } // @cm
    public required TotalLabel Total { get; init; } // @cm
    public required PayButton Pay { get; init; } // @cm

    public void Notify(Widget sender, string ev) // @notify
    {
        switch (sender) // @notify
        {
            case CountrySelect: // @r-country
                Shipping.SetOptions(Rates.For(Country.Value)); // @r-country
                Recalculate(); break; // @r-country
            case ShippingList or CouponBox: // @r-recalc
                Recalculate(); break; // @r-recalc
            case TermsCheckbox: // @r-terms
                UpdatePayButton(); break; // @r-terms
        }
    }

    private void Recalculate() // @recalc
    {
        decimal t = Cart.Subtotal + Shipping.SelectedPrice - (Coupon.IsValid ? 10m : 0m); // @recalc
        Total.SetTotal(t); // @recalc
        UpdatePayButton(); // @recalc
    }

    private void UpdatePayButton() => Pay.Enable(Terms.IsChecked && Shipping.HasSelection); // @pay
}`,
    runtime: st => {
      const opts = SHIP[st.country];
      const price = st.country === 'CY' ? 9 : (st.ship === 0 ? 3 : 0);
      const total = 120 + price - (st.coupon ? 10 : 0);
      const pos = { country: [15, 20], shipping: [290, 10], coupon: [560, 20], terms: [15, 200], total: [290, 214], pay: [560, 200] };
      const sub = { country: `Country = ${st.country === 'GR' ? 'Greece' : 'Cyprus'}`, shipping: opts[Math.min(st.ship, opts.length - 1)], coupon: st.coupon ? 'SAVE10 \u2713' : 'no coupon', terms: st.terms ? 'accepted \u2611' : 'not accepted \u2610', total: `Total \u20AC${total.toFixed(2)}`, pay: st.terms ? 'enabled' : 'disabled' };
      const labels = { country: 'CountrySelect', shipping: 'ShippingList', coupon: 'CouponBox', terms: 'TermsCheckbox', total: 'TotalLabel', pay: 'PayButton' };
      const objs = Object.keys(pos).map(k => ({ id: k, x: pos[k][0], y: pos[k][1], w: 170, label: `: ${labels[k]}`, sub: sub[k], cls: k === 'pay' ? (st.terms ? 'active' : 'ghost') : '' }));
      objs.push({ id: 'mediator', x: 275, y: 112, w: 200, label: ': CheckoutMediator', sub: 'interaction rules', cls: 'core' });
      return { width: 745, height: 270, objects: objs, links: Object.keys(pos).map(k => ({ id: 'l-' + k, from: k, to: 'mediator', type: 'assoc' })) };
    },
    controls: api => h('div', { class: 'ctl-row' },
      h('div', { class: 'ctl ctl-actions' },
        h('button', { class: 'btn btn-primary', onclick: () => api.run('country') }, 'Switch country (GR / CY)'),
        h('button', { class: 'btn', onclick: () => api.run('ship') }, 'Change shipping option'),
        h('button', { class: 'btn', onclick: () => api.run('coupon') }, 'Apply / remove coupon'),
        h('button', { class: 'btn', onclick: () => api.run('terms') }, 'Tick / untick terms'))),
    actions: {
      country: st => {
        const next = st.country === 'GR' ? 'CY' : 'GR';
        const price = next === 'CY' ? 9 : 3;
        const total = 120 + price - (st.coupon ? 10 : 0);
        return [
          { text: `The user selects ${next === 'CY' ? 'Cyprus' : 'Greece'}. <code>CountrySelect</code> stores the value and calls <code>Changed()</code>: it notifies the mediator and knows nothing else.`, lines: ['country-select', 'changed'], uml: { nodes: ['country', 'widget', 'iface'], edges: ['e-w'] }, rt: { objects: ['country', 'mediator'], links: ['l-country'] },
            msg: { from: 'country', to: 'mediator', label: 'Notify(this)' }, after: x => { x.country = next; x.ship = 0; } },
          { text: 'The mediator applies its rule for country changes: first reload the shipping options for that country\u2026', lines: ['notify', 'r-country'], uml: { nodes: ['cm', 'shipping'], edges: ['e-knows'] }, rt: { objects: ['mediator', 'shipping'], links: ['l-shipping'] },
            msg: { from: 'mediator', to: 'shipping', label: 'SetOptions(...)' }, log: `shipping options: ${SHIP[next].join(', ')}` },
          { text: '\u2026then recalculate the total (subtotal \u20AC120 + shipping \u2212 coupon)\u2026', lines: ['recalc'], uml: { nodes: ['cm', 'total'] }, rt: { objects: ['mediator', 'total'], links: ['l-total'] },
            msg: { from: 'mediator', to: 'total', label: `SetTotal(${total})` }, log: `total: \u20AC${total.toFixed(2)}` },
          { text: '\u2026and finally re-check whether Pay may be enabled. One user action, three coordinated reactions, and no widget knows another.', lines: ['pay'], uml: { nodes: ['cm', 'pay'] }, rt: { objects: ['mediator', 'pay'], links: ['l-pay'] },
            msg: { from: 'mediator', to: 'pay', label: `Enable(${st.terms})` }, log: { text: `pay button: ${st.terms ? 'enabled' : 'disabled (terms not accepted)'}`, kind: st.terms ? 'ok' : 'warn' } }
        ];
      },
      ship: st => {
        const n = SHIP[st.country].length;
        if (n < 2) return [{ text: 'Cyprus has only one shipping option. Switch to Greece first.', lines: ['others'], uml: { nodes: ['shipping'] }, rt: { objects: ['shipping'] } }];
        const ns = (st.ship + 1) % n;
        const total = 120 + (ns === 0 ? 3 : 0) - (st.coupon ? 10 : 0);
        return [
          { text: '<code>ShippingList</code> notifies the mediator that the selection changed.', lines: ['changed', 'others'], uml: { nodes: ['shipping', 'iface'] }, rt: { objects: ['shipping', 'mediator'], links: ['l-shipping'] },
            msg: { from: 'shipping', to: 'mediator', label: 'Notify(this)' }, after: x => { x.ship = ns; } },
          { text: 'Rule: shipping changes only affect the total (and, through it, the Pay button).', lines: ['r-recalc', 'recalc'], uml: { nodes: ['cm', 'total'] }, rt: { objects: ['mediator', 'total'], links: ['l-total'] },
            msg: { from: 'mediator', to: 'total', label: `SetTotal(${total})` }, log: `total: \u20AC${total.toFixed(2)}` }
        ];
      },
      coupon: st => {
        const total = 120 + (st.country === 'CY' ? 9 : (st.ship === 0 ? 3 : 0)) - (st.coupon ? 0 : 10);
        return [
          { text: `<code>CouponBox</code> ${st.coupon ? 'clears' : 'validates'} the code SAVE10 and notifies the mediator.`, lines: ['changed', 'others'], uml: { nodes: ['coupon', 'iface'] }, rt: { objects: ['coupon', 'mediator'], links: ['l-coupon'] },
            msg: { from: 'coupon', to: 'mediator', label: 'Notify(this)' }, after: x => { x.coupon = !st.coupon; } },
          { text: 'The mediator recalculates the total. <code>CouponBox</code> can now be reused on any page with a different mediator.', lines: ['r-recalc', 'recalc'], uml: { nodes: ['cm', 'total'] }, rt: { objects: ['mediator', 'total'], links: ['l-total'] },
            msg: { from: 'mediator', to: 'total', label: `SetTotal(${total})` }, log: `total: \u20AC${total.toFixed(2)}` }
        ];
      },
      terms: st => [
        { text: `<code>TermsCheckbox</code> is ${st.terms ? 'unticked' : 'ticked'} and notifies the mediator.`, lines: ['changed', 'others'], uml: { nodes: ['terms', 'iface'] }, rt: { objects: ['terms', 'mediator'], links: ['l-terms'] },
          msg: { from: 'terms', to: 'mediator', label: 'Notify(this)' }, after: x => { x.terms = !st.terms; } },
        { text: `Rule: terms only affect the Pay button. The mediator ${st.terms ? 'disables' : 'enables'} it.`, lines: ['r-terms', 'pay'], uml: { nodes: ['cm', 'pay'] }, rt: { objects: ['mediator', 'pay'], links: ['l-pay'] },
          msg: { from: 'mediator', to: 'pay', label: `Enable(${!st.terms})` }, log: { text: `pay button: ${st.terms ? 'disabled' : 'enabled'}`, kind: st.terms ? 'warn' : 'ok' } }
      ]
    },
    quiz: [
      { q: 'What do colleagues know in the Mediator pattern?', options: ['All other colleagues', 'Only the mediator', 'Nothing at all', 'Only their direct neighbors'], answer: 1, explain: 'That is what turns a mesh into a star.' },
      { q: 'Where do the interaction rules live?', options: ['Spread across colleagues', 'In the concrete mediator', 'In the client', 'In a database'], answer: 1, explain: 'Centralizing them makes them easy to find and change.' },
      { q: 'Main risk of the pattern?', options: ['Too many interfaces', 'The mediator becomes a god object', 'Colleagues become tightly coupled', 'It cannot be tested'], answer: 1, explain: 'Keep one mediator per screen or use case.' },
      { q: 'Mediator vs Observer?', options: ['Observer broadcasts to subscribers; a mediator applies coordination rules', 'A mediator broadcasts to subscribers; Observer applies coordination rules', 'Observer needs a central object; Mediator does not', 'They are two names for the same pattern'], answer: 0, explain: 'They are often combined: colleagues can notify the mediator via events.' },
      { q: 'Which .NET library is commonly (if loosely) called a mediator?', options: ['MediatR', 'Serilog', 'xUnit', 'AutoMapper'], answer: 0, explain: 'It dispatches requests to handlers so senders don\u2019t reference them directly.' }
    ]
  });
})();
