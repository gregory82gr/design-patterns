(function () {
  const h = DPS.h;
  const S = {
    new: { cls: 'NewState', label: 'New', x: 210, y: 20 },
    paid: { cls: 'PaidState', label: 'Paid', x: 390, y: 20 },
    shipped: { cls: 'ShippedState', label: 'Shipped', x: 570, y: 20 },
    delivered: { cls: 'DeliveredState', label: 'Delivered', x: 570, y: 150 },
    cancelled: { cls: 'CancelledState', label: 'Cancelled', x: 300, y: 150 }
  };
  const T = {
    new: { pay: 'paid', cancel: 'cancelled' },
    paid: { ship: 'shipped', cancel: 'cancelled' },
    shipped: { deliver: 'delivered' },
    delivered: {},
    cancelled: {}
  };
  const ERR = {
    'new:ship': 'Cannot ship an unpaid order.', 'new:deliver': 'Order has not been shipped.',
    'paid:pay': 'Order is already paid.', 'paid:deliver': 'Order has not been shipped.',
    'shipped:pay': 'Order is already paid.', 'shipped:ship': 'Already shipped.', 'shipped:cancel': 'Already shipped: request a return instead.',
    'delivered:*': 'Order is complete.', 'cancelled:*': 'Order is cancelled.'
  };
  const ACT = { pay: 'Pay', ship: 'Ship', deliver: 'Deliver', cancel: 'Cancel' };
  const errFor = (s, a) => ERR[`${s}:${a}`] || ERR[`${s}:*`];

  DPS.registerPattern({
    id: 'state',
    name: 'State',
    section: 'gof',
    category: 'Behavioral',
    tagline: 'Let an object change its behavior when its internal state changes.',
    learn: {
      intro: {
        text: `<p>State is a behavioral pattern for objects whose behavior depends on a <em>lifecycle</em>. An order can be paid only when it is new, shipped only when it is paid, cancelled until it ships. A document can be edited in draft, not after it is published. Such objects are <strong>finite state machines</strong>: a set of states, and transitions triggered by events.</p><p>The naive implementation stores the state in an enum and puts a <code>switch</code> in every method (<code>Pay</code>, <code>Ship</code>, <code>Cancel</code>), so the rules for one state are spread over all methods, and the rules of each method are spread over all states. The State pattern turns that table around: each state becomes a <strong>class</strong> that implements every operation for that state. The object (the <strong>context</strong>) holds a reference to its current state object and delegates to it. A transition is just replacing that reference.</p><p>From the outside, the order seems to change its class at runtime: the same call <code>order.Cancel()</code> refunds in one state and throws in another. Structurally State resembles Strategy; the difference is that states know about each other and drive the transitions themselves, while strategies are independent and chosen by the client.</p>`,
        idea: 'Represent each state as an object that implements the behavior for that state, and let the context delegate to its current state object.',
        how: ['List the states and the events (operations) of the object.', 'Define a state interface with one method per event.', 'Implement one class per state; each method performs the work and returns or sets the next state, or rejects the event.', 'The context holds the current state and forwards every event to it.'],
        principles: ['Finite state machines', 'Polymorphism instead of conditionals', 'Open/Closed Principle']
      },
      exampleTitle: 'Order lifecycle',
      problem: `<p>An order goes through New \u2192 Paid \u2192 Shipped \u2192 Delivered, and can be Cancelled before shipping (with a refund if it was paid). The <code>Order</code> class has an <code>OrderStatus</code> enum and every method starts with a <code>switch</code> on it. When the business adds a "Returned" state, every method must be revisited, and a missed case lets a shipped order be cancelled without anyone noticing.</p>`,
      solution: `<p>Create <code>IOrderState</code> with <code>Pay</code>, <code>Ship</code>, <code>Deliver</code> and <code>Cancel</code>. <code>NewState</code>, <code>PaidState</code>, <code>ShippedState</code>, <code>DeliveredState</code> and <code>CancelledState</code> each implement the rules for their state and move the order to the next state. <code>Order</code> keeps a <code>_state</code> field and forwards every call to it. All rules for "Paid" now live in <code>PaidState</code>.</p>`,
      analogy: 'A traffic light. Pressing the pedestrian button means "wait" when the light is green and "nothing" when it is already red. The same input, different behavior, decided by the current state.',
      participants: [
        ['Context (Order)', 'Holds the current state object and delegates state-specific behavior to it.'],
        ['State (IOrderState)', 'Declares the operations that depend on the state.'],
        ['ConcreteState (NewState, PaidState, ...)', 'Implements the behavior of one state and decides the transitions.']
      ],
      whenUse: [
        'An object\u2019s behavior depends on its state, and it must change behavior at runtime.',
        'Operations contain large conditionals on the same state field.',
        'The lifecycle is likely to gain new states or transitions.'
      ],
      whenNot: [
        'There are two or three states with trivial rules: an enum and a switch expression are clearer.',
        'The state machine is better expressed as data (a transition table or a workflow engine such as Stateless or Elsa).',
        'States need to be persisted and loaded: keep an enum in the database and map it to state objects.'
      ],
      dotnet: [
        'The <code>Stateless</code> library builds state machines declaratively (<code>Configure(New).Permit(Pay, Paid)</code>).',
        'The C# compiler turns <code>async</code> methods and iterators into state machines.',
        '<code>Stream</code>, <code>HttpClient</code> and <code>CancellationTokenSource</code> check internal state and throw <code>ObjectDisposedException</code> / <code>InvalidOperationException</code> after transitions.',
        'With EF Core, store the state as an enum column and create the state object on load (<code>OrderStateFactory.For(status)</code>).'
      ],
      pros: ['All rules of one state are in one class (SRP).', 'New states don\u2019t require editing existing switches (OCP).', 'Transitions are explicit.', 'Removes large conditionals.'],
      cons: ['Many small classes for simple machines.', 'The transition graph is spread over classes; a diagram (or a table-driven library) helps to see it.'],
      related: ['strategy', 'flyweight', 'singleton', 'memento']
    },
    principle: {
      uml: {
        width: 720, height: 290,
        nodes: [
          { id: 'context', x: 20, y: 20, w: 230, title: 'Context', fields: ['- state: State'], methods: ['+ Request()', '+ TransitionTo(s: State)'] },
          { id: 'state', x: 380, y: 20, w: 200, kind: 'interface', stereo: 'interface', title: 'State', methods: ['+ Handle(context)'] },
          { id: 'a', x: 300, y: 200, w: 180, title: 'ConcreteStateA', methods: ['+ Handle(context)'] },
          { id: 'b', x: 510, y: 200, w: 180, title: 'ConcreteStateB', methods: ['+ Handle(context)'] }
        ],
        edges: [
          { id: 'e1', from: 'context', to: 'state', type: 'aggregate', label: 'state' },
          { id: 'r1', from: 'a', to: 'state', type: 'realize', via: [[390, 150], [480, 150]] },
          { id: 'r2', from: 'b', to: 'state', type: 'realize', via: [[600, 150], [480, 150]] },
          { id: 't', from: 'a', to: 'b', type: 'dep', label: 'next', labelDy: -2 }
        ],
        notes: [{ x: 20, y: 150, w: 250, text: 'Request():\n  state.Handle(this)\n\nHandle(ctx): ...\n  ctx.TransitionTo(new B())' }]
      },
      map: [['context', 'Context', 'Order'], ['state', 'State', 'IOrderState'], ['a', 'ConcreteState', 'NewState, PaidState, ShippedState, DeliveredState, CancelledState']]
    },
    labIntro: 'Send events to the order with the buttons. The runtime diagram is the state machine: the <code>_state</code> arrow shows the current state object. Try invalid events too (ship before paying, cancel after shipping): the <em>state</em> rejects them, not a switch.',
    uml: {
      width: 900, height: 360,
      nodes: [
        { id: 'context', x: 20, y: 20, w: 295, title: 'Order', fields: ['- _state: IOrderState'], methods: ['+ Pay() / Ship() / Deliver() / Cancel()', '~ TransitionTo(next: IOrderState)'] },
        { id: 'iface', x: 380, y: 20, w: 260, kind: 'interface', stereo: 'interface', title: 'IOrderState', methods: ['+ Name: string', '+ Pay(order)', '+ Ship(order)', '+ Deliver(order)', '+ Cancel(order)'] },
        { id: 'new', x: 20, y: 270, w: 150, title: 'NewState' },
        { id: 'paid', x: 190, y: 270, w: 150, title: 'PaidState' },
        { id: 'shipped', x: 360, y: 270, w: 160, title: 'ShippedState' },
        { id: 'delivered', x: 540, y: 270, w: 160, title: 'DeliveredState' },
        { id: 'cancelled', x: 720, y: 270, w: 160, title: 'CancelledState' }
      ],
      edges: [
        { id: 'e-state', from: 'context', to: 'iface', type: 'aggregate', label: '_state' },
        ...['new', 'paid', 'shipped', 'delivered', 'cancelled'].map((k, i) => ({ id: 'r-' + k, from: k, to: 'iface', type: 'realize', via: [[[95, 265, 440, 620, 800][i], 230], [510, 230]] }))
      ],
      notes: [{ x: 680, y: 30, w: 200, text: 'Each class holds the\nrules of ONE state.\nTransitions = replacing\nthe _state reference.' }]
    },
    initState: () => ({ s: 'new', last: null, err: null, refunded: false }),
    layoutStates: [{ s: 'cancelled', last: 'cancel', err: 'x' }],
    code: st => `
public interface IOrderState // @iface
{
    string Name { get; } // @iface
    void Pay(Order o); void Ship(Order o); void Deliver(Order o); void Cancel(Order o); // @iface
}

// Base class: by default every event is invalid in every state
public abstract class OrderState : IOrderState // @base
{
    public abstract string Name { get; } // @base
    public virtual void Pay(Order o) => Reject("pay"); // @reject
    public virtual void Ship(Order o) => Reject("ship"); // @reject
    public virtual void Deliver(Order o) => Reject("deliver"); // @reject
    public virtual void Cancel(Order o) => Reject("cancel"); // @reject
    void Reject(string e) => throw new InvalidOperationException($"Cannot {e} an order that is {Name}."); // @reject
}

public sealed class NewState : OrderState // @new
{
    public override string Name => "New"; // @new
    public override void Pay(Order o) { o.Charge(); o.TransitionTo(new PaidState()); } // @new-pay
    public override void Cancel(Order o) => o.TransitionTo(new CancelledState()); // @new-cancel
}

public sealed class PaidState : OrderState // @paid
{
    public override string Name => "Paid"; // @paid
    public override void Ship(Order o) { o.BookCourier(); o.TransitionTo(new ShippedState()); } // @paid-ship
    public override void Cancel(Order o) { o.Refund(); o.TransitionTo(new CancelledState()); } // @paid-cancel
}

public sealed class ShippedState : OrderState // @shipped
{
    public override string Name => "Shipped"; // @shipped
    public override void Deliver(Order o) => o.TransitionTo(new DeliveredState()); // @shipped-deliver
    // Cancel is not overridden: a shipped order cannot be cancelled // @shipped-cancel
}

public sealed class DeliveredState : OrderState { public override string Name => "Delivered"; } // @delivered
public sealed class CancelledState : OrderState { public override string Name => "Cancelled"; } // @cancelled

// Context
public sealed class Order // @context
{
    private IOrderState _state = new NewState(); // @field
    public string Status => _state.Name; // @context
    public void Pay() => _state.Pay(this); // @c-pay
    public void Ship() => _state.Ship(this); // @c-ship
    public void Deliver() => _state.Deliver(this); // @c-deliver
    public void Cancel() => _state.Cancel(this); // @c-cancel
    internal void TransitionTo(IOrderState next) => _state = next; // @transition
}

// current: order.Status == "${S[st.s].label}" // @status`,
    runtime: st => {
      const objs = [{ id: 'order', x: 15, y: 80, w: 150, label: 'order : Order', sub: `Status = ${S[st.s].label}`, cls: st.err ? 'err' : 'core' }];
      Object.keys(S).forEach(k => objs.push({ id: k, x: S[k].x, y: S[k].y, w: 150, round: true, label: S[k].label, sub: st.s === k ? 'current' : (Object.keys(T[k]).length ? '' : 'final'), cls: st.s === k ? 'active' : '' }));
      const links = [
        { id: 't-pay', from: 'new', to: 'paid', label: 'Pay', type: 'dep', cls: st.last === 'pay' ? 'alt' : '' },
        { id: 't-ship', from: 'paid', to: 'shipped', label: 'Ship', type: 'dep' },
        { id: 't-deliver', from: 'shipped', to: 'delivered', label: 'Deliver', type: 'dep' },
        { id: 't-cancel1', from: 'new', to: 'cancelled', label: 'Cancel', type: 'dep' },
        { id: 't-cancel2', from: 'paid', to: 'cancelled', label: 'Cancel (refund)', type: 'dep', labelDx: 30 },
        { id: 'l-state', from: 'order', to: st.s, type: 'aggregate', label: '_state', via: st.s === 'shipped' ? [[90, 230], [732, 230], [732, 46]] : [[90, 230], [S[st.s].x + 75, 230]] }
      ];
      if (st.s === 'new') delete links[links.length - 1].via;
      return { width: 740, height: 240, objects: objs, links };
    },
    controls: api => h('div', { class: 'ctl-row' },
      h('div', { class: 'ctl ctl-actions' },
        ...Object.keys(ACT).map(a => h('button', { class: 'btn' + (a === 'pay' ? ' btn-primary' : ''), onclick: () => api.run('event', a) }, `${ACT[a]}()`)),
        h('button', { class: 'btn btn-ghost', onclick: () => api.run(s => { Object.assign(s, { s: 'new', last: null, err: null, refunded: false }); }) }, 'New order'))),
    actions: {
      event: (st, a) => {
        const cur = st.s, next = T[cur][a];
        const curCls = S[cur].cls;
        const steps = [{
          text: `The client calls <code>order.${ACT[a]}()</code>. <code>Order</code> contains no <code>if</code>: it forwards the call to its current state, a <code>${curCls}</code>.`,
          lines: ['c-' + a, 'field'], uml: { nodes: ['context', 'iface', cur], edges: ['e-state', 'r-' + cur] }, rt: { objects: ['order', cur], links: ['l-state'] },
          msg: [{ from: 'order', to: cur, label: `${ACT[a]}(this)` }, { on: 'uml', from: 'context', to: 'iface', label: ACT[a] }], after: x => { x.err = null; }
        }];
        if (!next) {
          const special = cur === 'shipped' && a === 'cancel';
          steps.push({ text: `<code>${curCls}</code> does not override <code>${ACT[a]}</code>, so the base class rejects it: <em>${errFor(cur, a)}</em> The rule lives in the state that owns it.${special ? ' Shipped orders need a return process instead.' : ''}`,
            lines: special ? ['shipped-cancel', 'reject'] : ['reject'], uml: { nodes: [cur] }, rt: { objects: [cur, 'order'], links: ['l-state'] },
            msg: { from: cur, to: 'order', label: 'InvalidOperation', kind: 'err' }, after: x => { x.err = errFor(cur, a); x.last = null; }, log: { text: `InvalidOperationException: ${errFor(cur, a)}`, kind: 'err' } });
          return steps;
        }
        const work = { 'new:pay': 'charges the card', 'paid:ship': 'books the courier', 'paid:cancel': 'refunds the payment', 'new:cancel': 'cancels (nothing to refund)', 'shipped:deliver': 'records the delivery' }[`${cur}:${a}`];
        steps.push(
          { text: `<code>${curCls}.${ACT[a]}</code> is allowed here: it ${work}\u2026`, lines: [`${cur}-${a}`], uml: { nodes: [cur] }, rt: { objects: [cur] }, log: `${S[cur].label}: ${work}` },
          { text: `\u2026and calls <code>order.TransitionTo(new ${S[next].cls}())</code>. The <code>_state</code> reference now points to a different object, so from now on the same calls behave differently.`,
            lines: [`${cur}-${a}`, 'transition'], uml: { nodes: ['context', next], edges: ['e-state', 'r-' + next] }, rt: { objects: [cur, next, 'order'], links: ['t-' + (a === 'cancel' ? (cur === 'new' ? 'cancel1' : 'cancel2') : a), 'l-state'] },
            msg: { from: cur, to: next, label: 'TransitionTo', kind: 'create' }, after: x => { x.s = next; x.last = a; if (cur === 'paid' && a === 'cancel') x.refunded = true; },
            log: { text: `Status: ${S[cur].label} \u2192 ${S[next].label}`, kind: 'ok' } }
        );
        return steps;
      }
    },
    quiz: [
      { q: 'In the State pattern, where is the rule "a shipped order cannot be cancelled"?', options: ['In Order.Cancel, with a switch on status', 'In ShippedState (by not allowing Cancel)', 'In the client, before calling Cancel', 'In the base OrderState class'], answer: 1, explain: 'Each state class owns the rules for that state.' },
      { q: 'What does a transition look like in code?', options: ['Changing an enum and re-running switches', 'Replacing the context\u2019s current state object', 'Creating a new context', 'Throwing an exception'], answer: 1, explain: 'TransitionTo(next) swaps the reference; behavior changes with it.' },
      { q: 'State vs Strategy?', options: ['Strategies are chosen by the client; states pick their successors', 'States are chosen by the client; strategies pick their successors', 'A state is always a singleton; a strategy never is', 'Strategy changes at runtime; State never does'], answer: 0, explain: 'Same structure, different intent and dynamics.' },
      { q: 'Adding a "Returned" state reachable from Delivered means\u2026', options: ['A new case in the switch of every Order method', 'A ReturnedState class and a Return override in DeliveredState', 'A new flag on the Order class', 'A new ReturnedState class and no other change anywhere'], answer: 1, explain: 'Changes stay local to the states involved.' },
      { q: 'Which library builds state machines declaratively in .NET?', options: ['Stateless', 'Newtonsoft.Json', 'Dapper', 'Polly'], answer: 0, explain: 'Stateless lets you configure states, triggers and permitted transitions as data.' }
    ]
  });
})();
