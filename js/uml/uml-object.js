(function () {
  const { S, G, cls, obj, line, small, note, T } = DPS.uk;

  const anatomy =
    G('classes', T(140, 22, 'Class diagram (the rules)', { cls: 'fbold fsm' }) +
      cls(null, 40, 36, 200, 'Customer', ['+ Name : string'], null, { c: 'c-neutral' }) +
      cls(null, 40, 170, 200, 'Order', ['+ Id : int', '+ Total : decimal'], null, { c: 'c-neutral' }) +
      line(140, 88, 140, 170, { end: 'open' }) + small(148, 104, '1', 'start') + small(148, 162, '0..*', 'start')) +
    `<line class="fbound" x1="290" y1="14" x2="290" y2="300"/>` +
    T(540, 22, 'Object diagram (one moment)', { cls: 'fbold fsm' }) +
    obj('named', 330, 36, 190, 'ana : Customer', ['Name = "Ana"']) +
    obj('o1', 330, 180, 190, 'o1 : Order', ['Id = 1', 'Total = 42.50']) +
    obj('anon', 560, 180, 190, ': Order', ['Id = 2', 'Total = 9.90']) +
    G('link', line(425, 88, 425, 180, { end: 'none' }) + line(470, 88, 640, 180, { end: 'none' })) +
    `<rect data-k="slot" class="fhit" x="333" y="212" width="184" height="36"/>` +
    T(540, 290, 'Links have no multiplicities: each line is one real reference.', { cls: 'fsm fmuted' });

  const tree = [
    S(0, obj('root', 330, 20, 200, 'root : Folder', ['Name = "root"'])),
    S(1, obj('docs', 120, 150, 200, 'docs : Folder', ['Name = "docs"']) + G('l1', line(400, 72, 240, 150, { end: 'none' }))),
    S(2, obj('readme', 560, 150, 220, 'readme : File', ['Name = "readme.md"', 'SizeKb = 2']) + G('l2', line(470, 72, 640, 150, { end: 'none' }))),
    S(3, obj('cv', 20, 300, 200, 'cv : File', ['Name = "cv.pdf"', 'SizeKb = 120']) + G('l3', line(190, 202, 130, 300, { end: 'none' }))),
    S(4, obj('photo', 250, 300, 220, 'photo : File', ['Name = "photo.jpg"', 'SizeKb = 2048']) + G('l4', line(250, 202, 340, 300, { end: 'none' }))),
    S(5, note('size', 540, 300, 250, 'root.SizeKb() walks the links:\n2 + 120 + 2048 = 2170 KB\nThe class diagram only says\n"a folder has 0..* items".'))
  ].join('');
  const code = `
var root = new Folder("root"); // @root
var docs = new Folder("docs"); // @docs
root.Add(docs); // @l1
root.Add(new File("readme.md", sizeKb: 2)); // @readme,l2
docs.Add(new File("cv.pdf", sizeKb: 120)); // @cv,l3
docs.Add(new File("photo.jpg", sizeKb: 2048)); // @photo,l4

Console.WriteLine(root.SizeKb()); // 2170 // @size`;

  DPS.figures['uml-object'] = [
    { title: 'Classes describe, objects exist', w: 780, h: 305, svg: anatomy,
      caption: 'On the left, the rule: a customer has any number of orders. On the right, one moment in a running program that obeys the rule.',
      parts: {
        classes: ['Class diagram', 'The class diagram describes every possible state: types and multiplicities.'],
        named: ['Named object', 'An object box: <code>name : Type</code>, underlined. The underline is what tells you it is an instance, not a class.'],
        o1: ['o1 : Order', 'Another named instance of Order.'],
        anon: ['Anonymous object', 'An anonymous object: <code>: Order</code>. Use it when the variable name doesn\u2019t matter.'],
        slot: ['Slots', 'Slots show the <em>values</em> of attributes at this moment: <code>Total = 42.50</code>. No types, no visibility.'],
        link: ['Link', 'A link is one instance of an association: a real reference between two real objects. Ana has two orders right now.']
      } }
  ];
  DPS.figures['uml-object:example'] = [
    { title: 'A folder tree in memory', w: 800, h: 400, svg: tree.replace(/data-s="\d+"/g, ''),
      caption: 'A Composite pattern at runtime. The class diagram has just Folder, File and an abstract item; the object diagram shows the tree you actually built.',
      parts: {
        root: 'The root folder object.', docs: 'A nested folder: the same class as root, a different object.', readme: 'A file object directly in root.',
        cv: 'A file inside docs.', photo: 'Another file inside docs.',
        l1: ['root \u2192 docs', 'A link: root\u2019s children list contains docs.'], l2: ['root \u2192 readme', 'A link to a file.'],
        l3: ['docs \u2192 cv', 'A link created by docs.Add(...).'], l4: ['docs \u2192 photo', 'Another link.'],
        size: ['Note', 'Object diagrams are great for checking that a calculation over a structure gives the right result.']
      } }
  ];

  DPS.registerPattern({
    id: 'uml-object', kind: 'diagram', name: 'Object Diagram', section: 'uml', category: 'Structural',
    tagline: 'A snapshot of real objects and their links at one moment.',
    learn: {
      intro: {
        text: `<p>An <strong>object diagram</strong> is a class diagram\u2019s concrete twin. Instead of types it shows <em>instances</em>; instead of associations with multiplicities it shows <em>links</em> between particular objects; instead of attribute types it shows the <em>values</em> those objects hold right now.</p>
<p>It answers the question "what does memory look like at this point?". That makes it a good teaching tool for recursive structures (trees, graphs, the Composite and Decorator patterns), for checking that a class diagram allows the cases you need, and for explaining a bug that depends on how objects are wired. The <em>runtime view</em> in this school\u2019s interactive labs is an object diagram that changes step by step.</p>`,
        idea: 'Underline means "this is an instance". Each box is one object, each line one real reference.',
        how: ['Read the <b>underlined</b> heading: <code>name : Type</code>, or <code>: Type</code> for an anonymous object.', 'Read the <b>slots</b>: attribute values at this moment.', 'Follow the <b>links</b>: they show which object refers to which one. There are no multiplicities: you can count.', 'Compare with the <b>class diagram</b>: every link must be an instance of an association there.'],
        principles: ['Explaining runtime structure', 'Testing a class model', 'Debugging object graphs', 'Teaching patterns']
      },
      notation: [
        ['Object', '<u>name : Type</u>', 'one instance'],
        ['Anonymous object', '<u>: Type</u>', 'an instance whose name doesn\u2019t matter'],
        ['Slot', '<code>Total = 42.50</code>', 'the current value of an attribute'],
        ['Link', 'plain line between objects', 'one instance of an association'],
        ['Link end name', 'text at the end of a link', 'the role, as in the class diagram']
      ],
      exampleTitle: 'A Composite tree in memory',
      mapping: [
        ['Object <u>root : Folder</u>', 'var root = new Folder("root");'],
        ['Slot <code>Name = "root"</code>', '// the value stored in root.Name'],
        ['Link root \u2014 docs', 'root.Add(docs); // docs is now in root\u2019s list'],
        ['Anonymous object <u>: File</u>', 'root.Add(new File("readme.md", 2)); // no variable']
      ],
      mistakes: ['<b>Forgetting the underline.</b> Without it, a box with a name looks like a class.', '<b>Adding multiplicities to links.</b> A link connects exactly two objects; multiplicities belong to the class diagram.', '<b>Drawing too many objects.</b> Choose the smallest snapshot that shows the interesting case (an empty folder, a nested one, a file).', '<b>Showing types in slots.</b> Slots carry values; types are already in the class.'],
      whenUse: ['A class diagram with recursion or many multiplicities is hard to grasp.', 'You need to show a concrete test case or a bug scenario.', 'You teach a structural pattern (Composite, Decorator chain, Chain of Responsibility).'],
      whenNot: ['You want the general rules: that is the class diagram.', 'The values change many times: a sequence or timing diagram shows change over time better.'],
      dotnet: ['The Visual Studio debugger\u2019s <b>Locals</b> and <b>Watch</b> windows are textual object diagrams; the <b>DebuggerDisplay</b> attribute controls what each "object box" shows.', 'Memory profilers (dotMemory, Visual Studio Diagnostic Tools) draw object graphs to find what keeps objects alive.', 'In PlantUML use <code>object</code> and <code>map</code>; Mermaid has no object diagram, so people use class diagrams with values.'],
      seenIn: [['composite', 'The lab\u2019s runtime view draws the tree of folders and files.'], ['decorator', 'The runtime view shows the chain of wrappers around one object.'], ['chain-of-responsibility', 'The chain of handler objects linked by their successor.']],
      related: ['uml-class', 'uml-composite', 'uml-sequence']
    },
    build: {
      intro: '<p>Build the folder tree object by object, as the code runs. Each <code>new</code> adds an object; each <code>Add</code> adds a link.</p>',
      w: 800, h: 400, svg: tree, code,
      steps: [
        { t: '<p><b>One object.</b> <code>new Folder("root")</code> creates an instance. Its heading is underlined, and its slot shows the value of <code>Name</code>.</p>', tags: ['root'] },
        { t: '<p><b>A second object and a link.</b> <code>root.Add(docs)</code> stores a reference to docs in root\u2019s list. In the object diagram that is one plain line.</p>', tags: ['docs', 'l1'] },
        { t: '<p><b>An object without a variable.</b> The file is created inline, but it still exists, so it gets a box. We give it a name for readability; <code>: File</code> would also be correct.</p>', tags: ['readme'] },
        { t: '<p><b>The tree grows.</b> Files added to docs are linked to docs, not to root.</p>', tags: ['cv'] },
        { t: '<p><b>A complete snapshot.</b> Five objects, four links: one concrete case of the rule "a folder contains 0..* items".</p>', tags: ['photo'] },
        { t: '<p><b>Use it to check behavior.</b> Walking the links gives the total size. A snapshot makes the recursion easy to follow.</p>', tags: ['size'] }
      ]
    },
    quiz: [
      { q: 'What marks a box as an object rather than a class?', options: ['The name is written in italics', 'Underlined name : Type', 'The box has the «instance» stereotype', 'The box has no operations compartment'], answer: 1, explain: 'Objects are written underlined, as name : Type or : Type.' },
      { q: 'What do the slots of an object show?', options: ['The types of the attributes', 'The default values from the class', 'Current attribute values', 'The visibility of each attribute'], answer: 2, explain: 'Slots show values at this moment.' },
      { q: 'A link in an object diagram is\u2026', options: ['An instance of an association', 'An instance of a generalization', 'A dependency between two classes', 'A message sent between objects'], answer: 0, explain: 'Links are to associations what objects are to classes.' },
      { q: 'Why don\u2019t links carry multiplicities?', options: ['Multiplicities are implied by the class diagram', 'Each link joins two concrete objects; just count them', 'Links are always one-to-one by definition in UML 2.5', 'UML puts them on the object boxes instead'], answer: 1, explain: 'Multiplicities describe possibilities; links are facts.' },
      { q: 'When is an object diagram most helpful?', options: ['To show which machines the objects run on', 'To explain a recursive or tricky runtime structure', 'To describe every possible state a class can be in', 'To specify the order of method calls'], answer: 1, explain: 'Snapshots make trees and chains concrete.' }
    ]
  });
})();
