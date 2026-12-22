/* Practice steps: Communication Diagram. The format is described in js/practice.js. */
DPS.practice['uml-communication'] = [
  {
    kind: 'draw', title: 'Put the messages on the links',
    task: 'The same story as a sequence diagram, but now the numbers show the order. The <b>page</b> places an order at the <b>service</b> (1). The service asks the <b>stock</b> to reserve the product (2), and then the <b>payment</b> to charge the card (3).',
    palette: [['m1', '1: PlaceOrder()', 'assoc'], ['m2', '2: Reserve()', 'assoc'], ['m3', '3: Charge()', 'assoc']],
    uml: { width: 660, height: 230,
      nodes: [{ id: 'page', x: 20, y: 90, w: 130, title: ': Page' }, { id: 'svc', x: 270, y: 90, w: 150, title: ': OrderService' }, { id: 'stock', x: 520, y: 20, w: 120, title: ': Stock' }, { id: 'pay', x: 520, y: 170, w: 120, title: ': Payment' }],
      edges: [{ id: 'a', from: 'page', to: 'svc', type: 'assoc', pick: 'm1', label: '1: PlaceOrder()', hint: 'What does the page ask for?' }, { id: 'b', from: 'svc', to: 'stock', type: 'assoc', pick: 'm2', label: '2: Reserve()', labelDy: -8, hint: 'What does the service ask the stock?' }, { id: 'c', from: 'svc', to: 'pay', type: 'assoc', pick: 'm3', label: '3: Charge()', labelDy: 26, hint: 'What does the service ask the payment?' }] },
    missing: ['a', 'b', 'c'],
    why: { c: 'A sequence diagram shows the order by height; here only the numbers do.' }
  }
];
