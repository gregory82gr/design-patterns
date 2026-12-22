/* Practice steps: State Machine Diagram. The format is described in js/practice.js. */
DPS.practice['uml-state'] = [
  {
    kind: 'draw', title: 'A door with two states',
    task: 'A door is <b>Closed</b> or <b>Open</b>. The event <b>open</b> opens it, and the event <b>close</b> closes it. Draw both transitions.',
    palette: [['open', 'open', 'assoc'], ['close', 'close', 'assoc']],
    uml: { width: 600, height: 150,
      nodes: [{ id: 's', x: 20, y: 54, w: 22, h: 22, shape: 'start', title: '', say: 'Start' }, { id: 'closed', x: 110, y: 40, w: 150, h: 50, shape: 'round', title: 'Closed' }, { id: 'opened', x: 420, y: 40, w: 150, h: 50, shape: 'round', title: 'Open' }],
      edges: [{ id: 'i', from: 's', to: 'closed', type: 'assoc' },
        { id: 'a', from: 'closed', to: 'opened', type: 'assoc', pick: 'open', label: 'open', hint: 'Which event leads from this state to the other?' }, { id: 'b', from: 'opened', to: 'closed', type: 'assoc', pick: 'close', label: 'close', via: [[495, 125], [185, 125]], hint: 'Which event leads from this state to the other?' }] },
    missing: ['a', 'b'],
    why: { a: 'Boxes are states, arrows are events.' }
  },
  {
    kind: 'draw', title: 'The life of an order',
    task: 'An order starts as <b>Draft</b>. When it is <b>paid</b> it becomes Paid, and when it is <b>shipped</b> it becomes Shipped. A draft can be <b>canceled</b>, and so can a paid order. A shipped one can\u2019t. Four transitions.',
    palette: [['pay', 'pay', 'assoc'], ['ship', 'ship', 'assoc'], ['cancel', 'cancel', 'assoc']],
    uml: { width: 700, height: 220,
      nodes: [{ id: 's', x: 10, y: 34, w: 22, h: 22, shape: 'start', title: '', say: 'Start' }, { id: 'draft', x: 85, y: 20, w: 130, h: 50, shape: 'round', title: 'Draft' }, { id: 'paid', x: 315, y: 20, w: 130, h: 50, shape: 'round', title: 'Paid' }, { id: 'shipped', x: 545, y: 20, w: 130, h: 50, shape: 'round', title: 'Shipped' }, { id: 'canceled', x: 200, y: 150, w: 130, h: 50, shape: 'round', title: 'Canceled' }],
      edges: [{ id: 'i', from: 's', to: 'draft', type: 'assoc' },
        { id: 'a', from: 'draft', to: 'paid', type: 'assoc', pick: 'pay', label: 'pay', hint: 'Which event makes an order paid?' }, { id: 'b', from: 'paid', to: 'shipped', type: 'assoc', pick: 'ship', label: 'ship', hint: 'Which event sends it on its way?' },
        { id: 'c', from: 'draft', to: 'canceled', type: 'assoc', pick: 'cancel', label: 'cancel', labelDx: -26, hint: 'Which event ends in Canceled?' }, { id: 'd', from: 'paid', to: 'canceled', type: 'assoc', pick: 'cancel', label: 'cancel', labelDx: 30, hint: 'Which event ends in Canceled?' }] },
    missing: ['a', 'b', 'c', 'd'],
    why: { d: 'The same event can start from two states.' }
  },
  {
    kind: 'gaps', title: 'The same diagram in C#',
    task: 'Every arrow you drew is one line here: the state it starts from, the event, and the state it leads to.',
    code: `
public enum OrderState { Draft, Paid, Shipped, Canceled }

public static class OrderLife
{
    public static OrderState Next(OrderState state, string happened) => (state, happened) switch
    {
        (OrderState.Draft, "pay") => OrderState.[[Paid]],
        (OrderState.[[Paid]], "ship") => OrderState.Shipped,
        (OrderState.Draft, "[[cancel]]") => OrderState.Canceled,
        (OrderState.Paid, "cancel") => OrderState.[[Canceled]],
        _ => throw new InvalidOperationException("Not allowed in this state")
    };
}`,
    hints: ['where does the arrow \u201Cpay\u201D lead?', 'from which state does \u201Cship\u201D start?', 'which event takes a draft to Canceled?', 'where does the arrow \u201Ccancel\u201D lead?'],
    after: 'A shipped order that is canceled ends in the last line: there is no arrow for it in the diagram either.'
  }
];
