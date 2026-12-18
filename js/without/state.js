DPS.patterns.state.without = {
  title: 'Without the pattern',
  intro: `<p>The usual first implementation keeps the state in an enum and checks it at the start of every method. Each method holds one column of the state table; the rules of a single state are scattered across all methods. It works until the state machine grows.</p>`,
  naive: {
    label: 'enum + switch in every method',
    code: `
public enum OrderStatus { New, Paid, Shipped, Delivered, Cancelled } // @enum

public sealed class Order // @order
{
    public OrderStatus Status { get; private set; } = OrderStatus.New; // @order

    public void Pay() // @pay
    {
        if (Status != OrderStatus.New) throw new InvalidOperationException(); // @pay
        Charge(); Status = OrderStatus.Paid; // @pay
    }

    public void Ship() // @ship
    {
        if (Status != OrderStatus.Paid) throw new InvalidOperationException(); // @ship
        BookCourier(); Status = OrderStatus.Shipped; // @ship
    }

    public void Cancel() // @cancel
    {
        switch (Status) // @cancel
        {
            case OrderStatus.New: Status = OrderStatus.Cancelled; break; // @cancel
            case OrderStatus.Paid: Refund(); Status = OrderStatus.Cancelled; break; // @cancel
            default: Status = OrderStatus.Cancelled; break; // BUG: shipped orders too // @cancel-bug
        }
    }
    // Deliver(), Return(), ... each with its own checks // @others
}`,
    uml: { width: 600, height: 230, nodes: [
      { id: 'order', x: 20, y: 20, w: 260, title: 'Order', fields: ['Status: OrderStatus'], methods: ['+ Pay()   switch', '+ Ship()  switch', '+ Cancel() switch', '+ Deliver() switch'] },
      { id: 'enum', x: 360, y: 20, w: 200, kind: 'interface', stereo: 'enum', title: 'OrderStatus', fields: ['New, Paid, Shipped', 'Delivered, Cancelled'] },
      { id: 'returned', x: 360, y: 150, w: 200, opt: true, stereo: 'enum value', title: 'Returned' }
    ], edges: [{ id: 'e1', from: 'order', to: 'enum', type: 'dep' }] }
  },
  pattern: {
    label: 'With State',
    code: `
public sealed class Order // @order
{
    private IOrderState _state = new NewState(); // @order
    public void Pay() => _state.Pay(this); // @order
    public void Ship() => _state.Ship(this); // @order
    public void Cancel() => _state.Cancel(this); // @order
    internal void TransitionTo(IOrderState s) => _state = s; // @order
}

public sealed class NewState : OrderState { /* Pay, Cancel */ } // @new
public sealed class PaidState : OrderState { /* Ship, Cancel with refund */ } // @paid
public sealed class ShippedState : OrderState { /* Deliver only */ } // @shipped
public sealed class DeliveredState : OrderState { /* Return (new) */ } // @delivered
public sealed class CancelledState : OrderState { } // @cancelled`,
    uml: { width: 640, height: 250, nodes: [
      { id: 'order', x: 20, y: 20, w: 170, title: 'Order', fields: ['- _state'] },
      { id: 'iface', x: 260, y: 20, w: 180, kind: 'interface', stereo: 'interface', title: 'IOrderState' },
      { id: 'new', x: 20, y: 170, w: 110, title: 'New' },
      { id: 'paid', x: 140, y: 170, w: 110, title: 'Paid' },
      { id: 'shipped', x: 260, y: 170, w: 110, title: 'Shipped' },
      { id: 'delivered', x: 380, y: 170, w: 110, title: 'Delivered' },
      { id: 'returned', x: 500, y: 170, w: 120, opt: true, title: 'Returned' }
    ], edges: [
      { id: 'e1', from: 'order', to: 'iface', type: 'aggregate', label: '_state' },
      { id: 'r1', from: 'new', to: 'iface', type: 'realize', via: [[75, 130], [350, 130]] },
      { id: 'r2', from: 'paid', to: 'iface', type: 'realize', via: [[195, 130], [350, 130]] },
      { id: 'r3', from: 'shipped', to: 'iface', type: 'realize', via: [[315, 130], [350, 130]] },
      { id: 'r4', from: 'delivered', to: 'iface', type: 'realize', via: [[435, 130], [350, 130]] },
      { id: 'r5', from: 'returned', to: 'iface', type: 'realize', via: [[560, 130], [350, 130]] }
    ] }
  },
  scenarios: [
    {
      label: 'Add a "Returned" state',
      text: 'Delivered orders can be returned within 14 days; returned orders are refunded and can\u2019t be shipped again.',
      naive: { lines: ['enum', 'pay', 'ship', 'cancel', 'others'], nodes: ['order', 'enum'], show: ['returned'], verdict: 'err', result: 'A new enum value, then a review of <em>every</em> method to decide what it means in the new state. The <code>default</code> branch of <code>Cancel</code> will silently accept it.', metrics: { 'methods to review': 5 } },
      pattern: { lines: ['delivered'], nodes: ['returned', 'delivered'], show: ['returned'], verdict: 'ok', result: 'A new <code>ReturnedState</code> (which rejects everything by default) and one override in <code>DeliveredState</code>.', added: `public sealed class ReturnedState : OrderState { public override string Name => "Returned"; }

// in DeliveredState:
public override void Return(Order o) { o.Refund(); o.TransitionTo(new ReturnedState()); }`, metrics: { 'methods to review': 1 } }
    },
    {
      label: 'Bug: shipped orders get cancelled',
      text: 'Support reports parcels that were shipped and then cancelled, so customers got the goods and a refund.',
      naive: { lines: ['cancel-bug'], nodes: ['order'], verdict: 'err', result: 'A permissive <code>default</code> in one switch. Nothing forces every state to be considered.', metrics: { 'default branches': 'per method' } },
      pattern: { lines: ['shipped'], nodes: ['shipped'], verdict: 'ok', result: 'The base class rejects every event unless a state explicitly allows it. <code>ShippedState</code> never overrides <code>Cancel</code>, so the bug cannot happen by omission.', metrics: { 'default': 'reject' } }
    },
    {
      label: 'Explain the rules of "Paid"',
      text: 'A new developer asks: "What can happen to a paid order?"',
      naive: { lines: ['pay', 'ship', 'cancel'], nodes: ['order'], verdict: 'warn', result: 'Read every method and collect the lines that mention <code>Paid</code>.', metrics: { 'places to read': 'all methods' } },
      pattern: { lines: ['paid'], nodes: ['paid'], verdict: 'ok', result: 'Open <code>PaidState</code>: it lists exactly the allowed events and their transitions.', metrics: { 'places to read': 1 } }
    }
  ],
  smells: [
    ['Switch on type code', 'Every method branches on the same status field.'],
    ['Scattered state rules', 'The behavior of one state is spread over many methods.'],
    ['Permissive defaults', '<code>default:</code> branches accept states nobody thought about.']
  ],
  solid: [
    ['srp', 'restored', 'Each state class is responsible for the behavior of one state.'],
    ['ocp', 'restored', 'New states are new classes; existing ones change only where a new transition starts.'],
    ['lsp', 'supports', 'All states share one contract; "reject by default" in the base class makes that contract explicit.'],
    ['dip', 'supports', 'The order depends on <code>IOrderState</code>, not on a growing enum.']
  ],
  takeaway: '<p>When methods keep asking "what state am I in?", turn the question around: let the state answer. Use a library like Stateless when the machine is mostly data, and the State pattern when each state carries real behavior.</p>'
};
