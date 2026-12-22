/* Practice steps: Package Diagram. The format is described in js/practice.js. */
DPS.practice['uml-package'] = [
  {
    kind: 'draw', title: 'Draw the dependencies',
    task: 'Three projects of a web shop. <b>Web</b> calls <b>Application</b>, and <b>Application</b> uses the classes of <b>Domain</b>. Draw the two arrows.',
    palette: [['dep', 'depends on', 'dep']],
    uml: { width: 660, height: 130,
      nodes: [{ id: 'web', x: 20, y: 25, w: 150, h: 80, shape: 'folder', title: 'Web' }, { id: 'app', x: 250, y: 25, w: 150, h: 80, shape: 'folder', title: 'Application' }, { id: 'dom', x: 480, y: 25, w: 150, h: 80, shape: 'folder', title: 'Domain' }],
      edges: [{ id: 'a', from: 'web', to: 'app', type: 'dep', pick: 'dep' }, { id: 'b', from: 'app', to: 'dom', type: 'dep', pick: 'dep' }] },
    missing: ['a', 'b'],
    why: { a: 'The arrow points at the package that is needed.', b: 'Domain points at nobody: it knows nothing about the others.' }
  },
  {
    kind: 'draw', title: 'Add the database project',
    task: 'A fourth project arrives. <b>Infrastructure</b> implements interfaces that live in <b>Application</b>, and it saves the classes of <b>Domain</b>. <b>Web</b> starts the program, so it also needs <b>Infrastructure</b>. Which three arrows are new?',
    palette: [['dep', 'depends on', 'dep']],
    uml: { width: 660, height: 280,
      nodes: [{ id: 'web', x: 20, y: 25, w: 150, h: 80, shape: 'folder', title: 'Web' }, { id: 'app', x: 250, y: 25, w: 150, h: 80, shape: 'folder', title: 'Application' }, { id: 'dom', x: 480, y: 25, w: 150, h: 80, shape: 'folder', title: 'Domain' }, { id: 'inf', x: 250, y: 180, w: 150, h: 80, shape: 'folder', title: 'Infrastructure' }],
      edges: [{ id: 'a', from: 'web', to: 'app', type: 'dep', pick: 'dep' }, { id: 'b', from: 'app', to: 'dom', type: 'dep', pick: 'dep' }, { id: 'c', from: 'inf', to: 'app', type: 'dep', pick: 'dep' }, { id: 'd', from: 'inf', to: 'dom', type: 'dep', pick: 'dep' }, { id: 'e', from: 'web', to: 'inf', type: 'dep', pick: 'dep' }] },
    missing: ['c', 'd', 'e'],
    why: { c: 'To implement an interface you must know it, so the arrow goes from Infrastructure to Application.', d: 'It saves the domain classes, so it depends on them.', e: 'Somebody has to put the pieces together when the program starts.' }
  }
];
