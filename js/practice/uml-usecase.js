/* Practice steps: Use Case Diagram. The format is described in js/practice.js. */
DPS.practice['uml-usecase'] = [
  {
    kind: 'draw', title: 'Connect the actors',
    task: 'In a library, a <b>Member</b> can search for a book and borrow a book. A <b>Librarian</b> can add a book. Connect each actor with their goals.',
    palette: [['line', 'takes part in', 'line']],
    uml: { width: 640, height: 280, frames: [{ x: 190, y: 5, w: 260, h: 268, label: 'Library' }],
      nodes: [{ id: 'member', x: 30, y: 70, w: 90, h: 82, shape: 'actor', title: 'Member' }, { id: 'lib', x: 520, y: 170, w: 90, h: 82, shape: 'actor', title: 'Librarian' },
        { id: 'search', x: 225, y: 35, w: 190, h: 54, shape: 'oval', title: 'Search for a book' }, { id: 'borrow', x: 225, y: 115, w: 190, h: 54, shape: 'oval', title: 'Borrow a book' }, { id: 'add', x: 225, y: 200, w: 190, h: 54, shape: 'oval', title: 'Add a book' }],
      edges: [{ id: 'a', from: 'member', to: 'search', type: 'line', pick: 'line', both: true }, { id: 'b', from: 'member', to: 'borrow', type: 'line', pick: 'line', both: true }, { id: 'c', from: 'lib', to: 'add', type: 'line', pick: 'line', both: true }] },
    missing: ['a', 'b', 'c'],
    why: { a: 'An actor and a goal are connected with a plain line.' }
  },
  {
    kind: 'draw', title: 'Include and extend',
    task: 'Borrowing a book <b>always</b> includes checking the member card. <b>Sometimes</b>, when the member is late, paying a fine is added to it. Draw the two dashed arrows. Watch their direction: it is the tricky part of this diagram.',
    palette: [['inc', '\u00ABinclude\u00BB', 'dep'], ['ext', '\u00ABextend\u00BB', 'dep']],
    uml: { width: 680, height: 220,
      nodes: [{ id: 'member', x: 10, y: 65, w: 90, h: 82, shape: 'actor', title: 'Member' }, { id: 'borrow', x: 160, y: 80, w: 180, h: 54, shape: 'oval', title: 'Borrow a book' }, { id: 'card', x: 470, y: 15, w: 190, h: 54, shape: 'oval', title: 'Check the card' }, { id: 'fine', x: 470, y: 150, w: 190, h: 54, shape: 'oval', title: 'Pay a fine' }],
      edges: [{ id: 'm', from: 'member', to: 'borrow', type: 'line' },
        { id: 'i', from: 'borrow', to: 'card', type: 'dep', pick: 'inc', label: '\u00ABinclude\u00BB', hint: 'Does it happen always, or only sometimes?' }, { id: 'e', from: 'fine', to: 'borrow', type: 'dep', pick: 'ext', label: '\u00ABextend\u00BB', hint: 'Does it happen always, or only sometimes?' }] },
    missing: ['i', 'e'],
    why: { i: '\u00ABinclude\u00BB points at the step that is always needed.', e: '\u00ABextend\u00BB starts at the extra and points at the use case it is added to.' }
  }
];
