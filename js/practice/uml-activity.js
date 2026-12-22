/* Practice steps: Activity Diagram. The format is described in js/practice.js. */
DPS.practice['uml-activity'] = [
  {
    kind: 'draw', title: 'Draw a simple flow',
    task: 'Making tea: <b>boil the water</b>, then <b>pour it</b>, then you are done. Connect the steps from the start to the end.',
    palette: [['flow', 'then', 'assoc']],
    uml: { width: 660, height: 90,
      nodes: [{ id: 's', x: 20, y: 34, w: 22, h: 22, shape: 'start', title: '', say: 'Start' }, { id: 'boil', x: 110, y: 20, w: 170, h: 50, shape: 'round', title: 'Boil the water' }, { id: 'pour', x: 350, y: 20, w: 170, h: 50, shape: 'round', title: 'Pour it' }, { id: 'e', x: 600, y: 32, w: 26, h: 26, shape: 'end', title: '', say: 'End' }],
      edges: [{ id: 'a', from: 's', to: 'boil', type: 'assoc', pick: 'flow' }, { id: 'b', from: 'boil', to: 'pour', type: 'assoc', pick: 'flow' }, { id: 'c', from: 'pour', to: 'e', type: 'assoc', pick: 'flow' }] },
    missing: ['a', 'b', 'c']
  },
  {
    kind: 'draw', title: 'Add a decision',
    task: 'An online shop checks the stock. If the product is <b>in stock</b>, it is packed. If it is <b>sold out</b>, the customer is told. The diamond is the decision: one arrow goes in, and two arrows with a condition come out.',
    palette: [['flow', 'then', 'assoc'], ['yes', '[in stock]', 'assoc'], ['no', '[sold out]', 'assoc']],
    uml: { width: 700, height: 230,
      nodes: [{ id: 's', x: 15, y: 54, w: 22, h: 22, shape: 'start', title: '', say: 'Start' }, { id: 'check', x: 80, y: 40, w: 160, h: 50, shape: 'round', title: 'Check the stock' }, { id: 'd', x: 300, y: 40, w: 50, h: 50, shape: 'diamond', title: '', say: 'Decision' },
        { id: 'pack', x: 455, y: 40, w: 160, h: 50, shape: 'round', title: 'Pack the product' }, { id: 'tell', x: 245, y: 160, w: 160, h: 50, shape: 'round', title: 'Tell the customer' }, { id: 'e', x: 660, y: 172, w: 26, h: 26, shape: 'end', title: '', say: 'End' }],
      edges: [{ id: 'a', from: 's', to: 'check', type: 'assoc', pick: 'flow' },
        { id: 'b', from: 'check', to: 'd', type: 'assoc', pick: 'flow', hint: 'This arrow goes into the decision, so it has no condition yet.' }, { id: 'c', from: 'd', to: 'pack', type: 'assoc', pick: 'yes', label: '[in stock]', hint: 'It comes out of the decision, so it needs a condition.' }, { id: 'n', from: 'd', to: 'tell', type: 'assoc', pick: 'no', label: '[sold out]', labelDx: 40, hint: 'It comes out of the decision, so it needs a condition.' },
        { id: 'x', from: 'pack', to: 'e', type: 'assoc', pick: 'flow', via: [[673, 65]], hint: 'After this step the work is over.' }, { id: 'y', from: 'tell', to: 'e', type: 'assoc', pick: 'flow', hint: 'After this step the work is over.' }] },
    missing: ['b', 'c', 'n', 'x', 'y'],
    why: { c: 'The condition in brackets is called a guard.', n: 'Together the two guards cover every case.' }
  }
];
