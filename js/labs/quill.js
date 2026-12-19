/* LABS, project 2: Quill document editor (intermediate). Five sprints from marked-up lines to a tree with exporters, traversals, undo and templates. */
(function () {
  const { cls, line, poly, note, small, T, G, obj } = DPS.uk;
  const base = { section: 'labs', category: 'Intermediate' };
  const S = (n, slug, extra) => Object.assign({ proj: 'quill', n, prefix: 'Quill', folder: `labs/02-quill/sprint-${n}-${slug}` }, extra);

  /* ================= Project page ================= */
  const overview =
    G('tree', cls('node', 330, 20, 240, 'Node', ['+ Id : Guid', '+ Parent : Section?'], ['~+ WordCount() : int', '~+ Accept<T>(INodeVisitor<T>) : T', '~+ DeepClone() : Node', '+ DepthFirst() : IEnumerable<Node>'], { abstract: true }) +
      cls('para', 40, 250, 170, 'Paragraph', ['+ Text : string'], null, { c: 'c-green' }) + cls('img', 230, 250, 170, 'Image', ['+ Alt, Url'], null, { c: 'c-green' }) +
      cls('sec', 430, 250, 200, 'Section', ['+ Title, Level', '- children : List<Node>'], ['+ Add / Insert / Remove'], { c: 'c-green' }) +
      cls('doc', 430, 410, 200, 'Document', null, null, { c: 'c-green' }) +
      poly([[125, 250], [125, 225], [530, 225], [530, 250]], { end: 'none' }) + line(315, 250, 315, 225, { end: 'none' }) + line(450, 225, 450, 172, { end: 'tri' }) +
      line(530, 410, 530, 352, { end: 'tri' }) + poly([[630, 290], [700, 290], [700, 100], [570, 100]], { start: 'dia', end: 'open', label: 'children', lx: 708, ly: 200, la: 'start' })) +
    G('around', note('n1', 700, 250, 200, 'Around the tree:\n\u2022 visitors (sprint 2)\n\u2022 iterators (sprint 3)\n\u2022 commands + mementos (4)\n\u2022 template library (5)'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'lab-quill', kind: 'labproject', name: 'Quill: the project',
    tagline: 'Turn a list of marked-up lines into a real document model, with exporters, search, undo and templates.',
    project: {
      story: `<p>Quill is a small writing tool for technical documentation, used by a team of twelve writers. Documents are stored as plain text with a tiny markup: <code>#</code> headings, <code>![alt](url)</code> images and paragraphs. Version 0.9 treats a document as a list of lines, and every feature (HTML export, word count, outline, replace) parses those lines again in its own way.</p>
<p>The writers want more: more export formats, search, a table of contents, <b>undo</b>, and templates for recurring sections. You are the second developer on the team. This time nobody will list the classes you need: the tickets describe behavior, and the spec tests name only the public API.</p>`,
      cast: [
        ['Eleni (lead writer)', 'Product owner. Precise about what writers need, indifferent to how.'],
        ['Petros (tech lead)', 'Reviews your design before you code it. Asks \u201Cwhat happens when\u2026\u201D a lot.'],
        ['You', 'Intermediate developer: comfortable with generics, LINQ, records and recursion. You finished the Brew & Byte lab or have similar experience.']
      ],
      start: `<p><code>DocumentTool</code> holds a <code>List&lt;string&gt;</code>. Each public method (<code>ToHtml</code>, <code>WordCount</code>, <code>Outline</code>, <code>ReplaceAll</code>) loops over the lines and re-discovers which ones are headings or images with its own string checks. There is no structure: \u201Cthe paragraphs inside the second section\u201D cannot even be expressed.</p>
<p>Five characterization tests record the current output. They stay green in every sprint, because <code>DocumentTool</code> remains as a facade for old callers while the real model grows behind it.</p>`,
      figure: { title: 'Where the project ends: a composite with four patterns around it', w: 910, h: 470, svg: overview, parts: {
        tree: ['The document tree', 'Composite: Section and Document contain Nodes; Paragraph and Image are leaves. Everything else in the project works on this tree.'],
        around: ['Around the tree', 'Visitor for operations, Iterator for traversal, Command and Memento for undo, Prototype for templates.'] } },
      howto: `<p>Same rhythm as project 1 (Brief, Diagnose, Design, Refactor, Tests, Reflect), with less support:</p>
<ul>
<li>The Brief describes behavior; the public API appears only in the spec tests. Read the tests before designing.</li>
<li>There are two hints per sprint instead of three.</li>
<li>Before coding, write your design down (a class diagram on paper is enough) and compare it with the Design tab. Disagreeing with ours is fine if you can say why.</li>
</ul>`,
      shock: `<ul>
<li><b>Sprint 1</b>: building the tree is easy; keeping it <em>valid</em> (one parent per node, no cycles) is the real work.</li>
<li><b>Sprint 2</b>: double dispatch feels backwards the first time. And Visitor has a price: adding a node type breaks every visitor.</li>
<li><b>Sprint 3</b>: the obvious recursive iterator passes every test except one, and that one <b>crashes the test runner</b> with a stack overflow.</li>
<li><b>Sprint 4</b>: undo is easy until a macro fails halfway, or a user types three letters and expects one undo.</li>
<li><b>Sprint 5</b>: <code>MemberwiseClone</code> looks like the answer and is a trap.</li>
</ul>`
    }
  }));

  /* ================= Sprint 1: Composite ================= */
  const q1 =
    G('node', cls('node', 300, 20, 240, 'Node', ['+ Parent : Section?'], ['~+ WordCount() : int'], { abstract: true })) +
    G('leaves', cls('para', 20, 200, 180, 'Paragraph', ['+ Text : string'], ['+ WordCount()'], { c: 'c-green' }) + cls('img', 220, 200, 180, 'Image', ['+ Alt : string', '+ Url : string'], ['+ WordCount() => 0'], { c: 'c-green' }) +
      poly([[110, 200], [110, 170], [310, 170], [310, 200]], { end: 'none' }) + line(420, 170, 420, 110, { end: 'tri' }) + line(310, 170, 420, 170, { end: 'none' })) +
    G('section', cls('section', 430, 200, 270, 'Section', ['+ Title : string', '+ Level : int', '- children : List<Node>'], ['+ Children : IReadOnlyList<Node>', '+ Add(node) / Insert(i, node)', '+ Remove(node) : bool', '+ WordCount() => title + \u03A3 children'], { c: 'c-green' }) +
      poly([[565, 200], [565, 170], [420, 170]], { end: 'none' }) +
      poly([[700, 250], [760, 250], [760, 50], [540, 50]], { start: 'dia', end: 'open', label: 'children 0..*', lx: 768, ly: 150, la: 'start' })) +
    G('doc', cls('doc', 470, 400, 190, 'Document', null, null, { c: 'c-green' }) + line(565, 400, 565, 356, { end: 'tri' }) + small(565, 448, 'the root: level 0, no title')) +
    G('parser', cls('parser', 20, 330, 220, 'DocumentParser', null, ['_+ Parse(text) : Document'], { stereo: 'static', c: 'c-violet' }) + note('stack', 20, 410, 330, 'A stack of open sections:\n"#" level n closes every open section with level \u2265 n,\nthen opens a new one inside the one left on top.')) +
    G('invariants', note('inv', 690, 395, 215, 'Invariants the tree enforces:\n\u2022 a node has at most one parent\n\u2022 a section never contains itself'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'quill-1', kind: 'sprint', name: 'Sprint 1: From lines to a tree',
    tagline: 'Model sections, paragraphs and images as a Composite that protects its own shape.',
    sprint: S(1, 'tree', {
      difficulty: 5, hours: '4\u20135 hours', practices: ['composite', 'srp', 'uml-object'],
      brief: {
        id: 'QL-12', from: 'Eleni, lead writer',
        subject: 'Word count per section, and "move this section"',
        body: `<p>Writers need word counts per section (editors pay per section), and next we want to move a section with everything in it. Petros says that is impossible while a document is \u201Cjust a list of lines\u201D.</p>
<p>Please introduce a real document model: headings open sections, deeper headings open subsections, and paragraphs and images belong to the section they appear in. Text before the first heading belongs to the document itself. A heading may skip levels (<code>#</code> then <code>###</code>); that is a subsection all the same.</p>
<p>Moving things around must not corrupt a document: a block cannot be in two places at once, and a section cannot end up inside itself.</p>`,
        acceptance: [
          'Parsing builds nested sections from heading levels; same-level headings are siblings.',
          'A heading that skips levels nests under the open section.',
          'Content before the first heading belongs to the document (level 0, empty title).',
          'Word count works on any node, from one paragraph to the whole document.',
          'Adding a node sets its parent; removing it clears the parent; insert respects the index.',
          'Adding a node that already has a parent fails; so does putting a section inside itself or its own descendant.',
          'The old <code>DocumentTool</code> API produces exactly the same results, now on top of the tree.'
        ],
        constraints: ['Children are exposed read-only. All changes go through <code>Add</code>, <code>Insert</code> and <code>Remove</code>, so the invariants cannot be bypassed.']
      },
      diagnose: {
        file: 'Quill/DocumentTool.cs',
        intro: '<p>Four methods, four loops, four slightly different ways of recognizing a heading. Before designing the tree, list the markup rules each method assumes and look for disagreements.</p>',
        smells: [
          { t: 'The markup is parsed four times', find: ['StartsWith("#")', 'StartsWith("![")'], html: '<p>Each method re-implements the markup. <code>WordCount</code> skips any line starting with <code>![</code>, <code>ToHtml</code> requires <code>](</code> and a closing parenthesis. A malformed image line counts as an image in one method and a paragraph in another. Parse once, into a model.</p>' },
          { t: 'No structure, only order', find: ['private readonly List<string> _lines'], html: '<p>A list of lines knows order but not containment. \u201CWords in section 2\u201D or \u201Cmove section 2\u201D needs to know where a section ends, which every caller would have to recompute.</p>' },
          { t: 'Behavior hidden in string positions', find: ['line.Substring(level)', 'IndexOf("](")'], html: '<p>Index arithmetic on strings is where off-by-one bugs live. Put it in one tested place (<code>Markup</code>) and give the rest of the code typed objects.</p>' }
        ],
        questions: [
          ['Why a Composite and not a Section class with a List<string> of paragraphs?', '<p>Because sections contain sections. The moment containment is recursive, you want one type (<code>Node</code>) that both leaves and containers share, so \u201Cword count\u201D or \u201Cexport\u201D can treat a paragraph and a whole chapter uniformly.</p>'],
          ['Where should Add/Remove live: in Node (transparent) or in Section (safe)?', '<p>GoF discusses both. Putting <code>Add</code> on <code>Node</code> lets clients ignore the difference but allows nonsense like adding a child to a paragraph. We choose the <b>safe</b> version: only <code>Section</code> has children. Clients sometimes need a type check, and the compiler prevents a class of bugs.</p>'],
          ['Why must the tree, not the caller, check for cycles?', '<p>Because every caller would forget once. Invariants belong to the object that owns the data; that is what encapsulation means beyond \u201Cprivate fields\u201D.</p>']
        ]
      },
      design: {
        intro: '<p>An abstract <code>Node</code> with two leaves and one container. <code>Document</code> is the root section. The parser uses a stack of open sections. <code>DocumentTool</code> stays as a facade over the tree.</p>',
        figures: [{ title: 'The document as a Composite', w: 910, h: 470, svg: q1, parts: {
          node: ['Node (component)', 'What every element of a document can do. Parent is set only by Section, never by callers.'],
          leaves: ['Leaves', 'Paragraph and Image have no children.'],
          section: ['Section (composite)', 'Owns its children list privately and exposes it read-only. WordCount adds its title to the sum of its children: the recursive heart of Composite.'],
          doc: ['Document', 'A section at level 0 with no title: the root.'],
          parser: ['DocumentParser', 'Lines in, tree out. The markup rules live in one Markup class.'],
          invariants: ['Invariants', 'Checked in Insert: an InvalidOperationException leaves the tree unchanged.'] } }],
        decisions: [
          ['Parent pointer: needed?', '<p>It costs one field and an invariant to maintain, and it makes \u201Cwhich section am I in\u201D, cycle checks, delete and undo (sprint 4) trivial. Keep the setter <code>internal</code> so only <code>Section</code> changes it.</p>'],
          ['Document as a subclass of Section?', '<p>The root behaves like a section in every way except level and title. A separate type still helps: visitors and exporters can treat the root differently (no heading). Alternative: a flag on Section. The subclass is clearer.</p>'],
          ['Should levels be validated (a level-2 section inside a level-1 one)?', '<p>Not in this sprint: trees built in code may not care about markup levels. The parser guarantees sensible levels for parsed text. Note the open question; the reviewer will ask.</p>']
        ],
        hints: [
          '<p>Parser loop: for a heading of level n, pop while <code>open.Peek().Level &gt;= n</code>, add a new section to <code>open.Peek()</code>, push it. The document (level 0) is never popped.</p>',
          '<p>Cycle check: walk up from <code>this</code> through <code>Parent</code>; if you meet the section being added, refuse. That covers \u201Citself\u201D and \u201Cits own ancestor\u201D.</p>'
        ]
      },
      refactor: {
        intro: '<p>Build the model next to the old code, then switch <code>DocumentTool</code> over method by method.</p>',
        steps: [
          'Write <code>Markup.TryHeading</code> and <code>Markup.TryImage</code> and unit-test them in your head against the four old loops.',
          'Add the node classes and the parser. Make the spec\u2019s tree tests pass.',
          'Make <code>DocumentTool</code> parse once in its constructor and keep a <code>Document</code>.',
          'Re-implement <code>WordCount</code> as <code>_document.WordCount()</code>. Characterization green?',
          'Re-implement <code>ToHtml</code>, <code>Outline</code> and <code>ReplaceAll</code> as recursive walks over the tree. Delete the list of lines.'
        ],
        mistakes: [
          'Exposing <code>List&lt;Node&gt; Children</code> publicly: any caller can <code>Children.Add(p)</code> and bypass the parent and cycle checks.',
          'Setting <code>Parent</code> in the parser instead of in <code>Section.Insert</code>: trees built in code end up without parents.',
          'Checking for cycles by walking <em>down</em> from the child: correct but O(size of subtree) instead of O(depth).',
          'Counting words in image alt text: the characterization test says images have no words.'
        ],
        first: ['Quill/Nodes.cs', 'Quill/DocumentParser.cs', 'Quill/DocumentTool.cs'],
        after: '<p>Look at <code>DocumentTool</code>: three private recursive methods, each with its own <code>switch</code> on node types. That repetition is sprint 2\u2019s starting point.</p>'
      },
      tests: {
        intro: '<p>The spec names the API (<code>DocumentParser.Parse</code>, <code>Section</code>, <code>Paragraph</code>, <code>Image</code>, <code>Add</code>, <code>Insert</code>, <code>Remove</code>, <code>IndexOf</code>, <code>Parent</code>, <code>WordCount</code>) and says nothing about how they relate internally. Notice how many tests are about <em>refusing</em> bad changes.</p>',
        run: '<p>Five characterization tests in <code>Quill.Tests</code> guard the old facade.</p>',
        challenge: '<p>Write <code>Removing_a_section_detaches_its_whole_subtree_but_keeps_it_intact</code>: remove a section with children, then add it to another document. What does a removed section\u2019s child report as its parent? Is that what you want?</p>'
      },
      reflect: {
        questions: [
          ['Draw the object diagram for "# A\\n## B\\ntext". How many objects, and which links?', '<p>Four objects: the document, section A, section B, the paragraph. Links: document\u2192A, A\u2192B, B\u2192paragraph, and the parent links back up. Drawing object diagrams for small inputs is the fastest way to debug a parser.</p>'],
          ['What did you gain by making invalid trees impossible to build?', '<p>Every later sprint (visitors, iterators, undo, cloning) can assume a valid tree: no node visited twice, no infinite loop. One check here removes defensive code everywhere else.</p>'],
          ['Which operations are now hard to add?', '<p>Look at <code>DocumentTool</code>: each new operation is another recursive walk with its own type switch. Adding PDF export means copying the walk again. Hold that thought.</p>']
        ],
        review: [
          { code: 'public class Section : Node\n{\n    public List<Node> Children { get; } = new();\n}', comment: '<p>The list is mutable from outside: <code>section.Children.Add(p)</code> skips your parent and cycle logic. Expose <code>IReadOnlyList&lt;Node&gt;</code> and keep the list private.</p>' },
          { code: 'public void Add(Node child)\n{\n    _children.Add(child);\n    child.Parent = this;\n    if (child is Section s && s.Contains(this)) throw new InvalidOperationException();\n}', comment: '<p>Check first, then change. This version throws after modifying the tree, leaving it half-corrupted. Invariant checks must happen before any mutation.</p>' }
        ],
        rubric: ['All tests green.', 'Children cannot be modified without going through Section.', 'I wrote the remove-subtree test.', 'I drew an object diagram for a small input before or while writing the parser.'],
        next: '<p>Sprint 2: HTML with escaping, Markdown export, statistics, and more formats coming. Time to stop writing recursive walks.</p>'
      }
    })
  }));

  /* ================= Sprint 2: Visitor ================= */
  const q2 =
    G('iv', cls('iv', 330, 20, 280, 'INodeVisitor<out T>', null, ['+ VisitDocument(Document) : T', '+ VisitSection(Section) : T', '+ VisitParagraph(Paragraph) : T', '+ VisitImage(Image) : T'], { stereo: 'interface' })) +
    G('visitors', cls('html', 60, 230, 170, 'HtmlExporter', null, ['T = string'], { c: 'c-violet' }) + cls('md', 245, 230, 170, 'MarkdownExporter', null, ['T = string'], { c: 'c-violet' }) +
      cls('stats', 430, 230, 170, 'StatsVisitor', null, ['T = DocumentStats'], { c: 'c-violet' }) + cls('outline', 615, 230, 200, 'OutlineVisitor', null, ['T = IEnumerable<string>'], { c: 'c-violet' }) +
      poly([[145, 230], [145, 200], [715, 200], [715, 230]], { end: 'none', dash: true }) + line(330, 230, 330, 200, { end: 'none', dash: true }) + line(515, 230, 515, 200, { end: 'none', dash: true }) + line(470, 200, 470, 140, { end: 'tri', dash: true })) +
    G('accept', cls('node', 20, 360, 270, 'Node', null, ['~+ Accept<T>(INodeVisitor<T> v) : T'], { abstract: true }) +
      note('impl', 310, 350, 330, 'Each node type implements Accept with one line:\nParagraph: v.VisitParagraph(this)\nSection:   v.VisitSection(this)\nDocument:  v.VisitDocument(this)   \u2190 overrides Section')) +
    G('dispatch', note('dd', 660, 350, 240, 'Double dispatch:\n1st: node.Accept picks the node\'s\n     runtime type (virtual call)\n2nd: visitor.VisitX picks the\n     visitor\'s runtime type'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'quill-2', kind: 'sprint', name: 'Sprint 2: Export everywhere',
    tagline: 'New operations every month, nodes that must not change: Visitor and double dispatch.',
    sprint: S(2, 'export', {
      difficulty: 6, hours: '4\u20135 hours', practices: ['visitor', 'ocp', 'composite'],
      brief: {
        id: 'QL-27', from: 'Eleni, lead writer',
        subject: 'Markdown export, statistics, and a broken HTML page',
        body: `<p>Three things:</p>
<ul><li>A writer typed \u201CUse &lt;b&gt; for bold\u201D and the HTML export produced bold text and broke the page. HTML export must escape <code>&amp; &lt; &gt; "</code>, in text and in attributes.</li>
<li>We need Markdown export, and exporting then importing must give the same document back.</li>
<li>Statistics per document or section: words, paragraphs, images, sections, and nesting depth.</li></ul>
<p>Petros adds: \u201CPDF and DOCX export are on the roadmap. Whatever you do, adding a format must not mean touching Paragraph, Image and Section again.\u201D</p>`,
        acceptance: [
          'HTML export escapes special characters in text and attributes.',
          'Markdown export of a parsed document reproduces the input exactly; a built tree survives export and re-import.',
          'Statistics combine children\u2019s values (sum, and max for depth) and work on any node.',
          'An operation written outside the Quill project (in the test) runs over the tree without changing node classes.',
          'Calling the operation through a variable of static type Node runs the method for the runtime type.',
          'The outline comes from an operation of the same kind; the old facade output is unchanged.'
        ]
      },
      diagnose: {
        file: 'Quill/DocumentTool.cs',
        intro: '<p>Your sprint 1 facade has three recursive methods. Put them side by side and mark what is identical in all three (the walk) and what differs (what to do per node type).</p>',
        smells: [
          { t: 'The same type switch, three times', find: ['switch (node)', 'if (node is Paragraph p)', 'if (node is Section s)'], html: '<p>Each operation repeats \u201Cif paragraph\u2026 if image\u2026 if section, recurse\u201D. Adding a node type means finding every switch; adding an operation means writing another one. Which one will happen more often here? Operations (formats).</p>' },
          { t: 'Missing cases fail silently', find: ['case Image i:'], html: '<p>Forget a case in a <code>switch</code> statement and the compiler says nothing: that node type is silently skipped. Visitor turns a forgotten case into a compile error.</p>' },
          { t: 'Escaping is nowhere', find: ['$"<p>{p.Text}</p>\\n"'], html: '<p>The text goes into HTML raw. That is the bug in the ticket, and a security bug (injection) in any app that shows user text.</p>' }
        ],
        questions: [
          ['Why not add ToHtml(), ToMarkdown(), Stats() methods to each node class?', '<p>That is the Composite way and works for one or two operations (we kept <code>WordCount</code> there). With many formats, every node class becomes a grab bag of unrelated export code, and each new format edits every node. Visitor groups an operation\u2019s code in one class.</p>'],
          ['Why can\u2019t overloading Visit(Paragraph), Visit(Image)... do this alone?', '<p>Overloads are chosen at <b>compile time</b> from the static type. In <code>foreach (Node n in children) Visit(n)</code> the static type is <code>Node</code>, so no overload matches. <code>Accept</code> adds the missing runtime dispatch: the node, whose runtime type is known inside its own class, calls the right method.</p>'],
          ['What is Visitor bad at?', '<p>Adding node types. A new <code>Table</code> node means a new <code>VisitTable</code> on the interface and a change in every visitor. It is a trade: easy new operations, hard new types. Choose it when the type hierarchy is stable.</p>']
        ]
      },
      design: {
        intro: '<p>A generic visitor interface with one method per node type, and one <code>Accept</code> per node. Each export or analysis is a visitor class; <code>DocumentTool</code> becomes a thin facade over visitors.</p>',
        figures: [{ title: 'Operations as visitors', w: 910, h: 460, svg: q2, parts: {
          iv: ['INodeVisitor<T>', 'One method per node type. Generic over the result, so exporters return strings and StatsVisitor returns a record. out T makes it covariant.'],
          visitors: ['Concrete visitors', 'Each one is a complete operation in one file.'],
          accept: ['Accept', 'The only change to the nodes, made once. Every future operation reuses it.'],
          dispatch: ['Double dispatch', 'Two virtual calls select a method by two runtime types: the node\u2019s and the visitor\u2019s.'] } }],
        decisions: [
          ['Who walks the children: the visitor or the node?', '<p>Here the <b>visitor</b> does (<code>section.Children.Select(c =&gt; c.Accept(this))</code>), so each operation controls order and can stop or combine results. The alternative (nodes call Accept on children) fixes the order for everyone.</p>'],
          ['Generic result vs void + state', '<p>A void visitor collecting into a field works, but makes visitors single-use and order-dependent. Returning values (combined by the parent) keeps visitors stateless and reusable. The replace operation, which is a side effect, still returns a dummy <code>bool</code>: an honest cost of a generic interface.</p>'],
          ['C# pattern matching as an alternative', '<p>A <code>switch</code> expression over a sealed hierarchy is a lightweight alternative many C# developers prefer today. It lacks the exhaustiveness check that Visitor gives (C# does not have closed hierarchies yet), which is exactly what protects you when a node type is added.</p>']
        ],
        hints: [
          '<p>Use <code>System.Net.WebUtility.HtmlEncode</code>. It escapes <code>"</code> as <code>&amp;quot;</code>, which the spec expects.</p>',
          '<p>For statistics, return a record per node and combine: a <code>Plus</code> method that sums counts and takes the max depth, plus <code>with</code> expressions in <code>VisitSection</code> to add the section itself.</p>'
        ]
      },
      refactor: {
        intro: '<p>Introduce the mechanism with one operation, prove it, then move the others.</p>',
        steps: [
          'Add <code>INodeVisitor&lt;T&gt;</code> and an abstract <code>Accept</code> on <code>Node</code>; implement it in each node (Document overrides Section\u2019s).',
          'Write <code>HtmlExporter</code> with escaping. Point <code>DocumentTool.ToHtml</code> to it. Characterization green (no special characters there).',
          'Move <code>Outline</code> and <code>ReplaceAll</code> to visitors. Delete the three private recursive methods.',
          'Add <code>MarkdownExporter</code> and <code>StatsVisitor</code> test-first.'
        ],
        mistakes: [
          'Forgetting to override <code>Accept</code> in <code>Document</code>: documents are then visited as plain sections and the HTML export prints an empty <code>&lt;h0&gt;</code>.',
          'Escaping at parse time: the model should hold what the writer typed; escaping is the HTML exporter\u2019s job (Markdown must not escape).',
          'A StatsVisitor with mutable counters reused across documents: the second call adds to the first.',
          'Putting the visitor interface methods as overloads named <code>Visit</code> everywhere: legal, but harder to read in stack traces and easy to call with the wrong static type.'
        ],
        first: ['Quill/Visitors.cs', 'Quill/Nodes.cs', 'Quill/DocumentTool.cs']
      },
      tests: {
        intro: '<p>Two tests are about the pattern itself: <code>A_new_operation_needs_no_change_to_the_nodes</code> (a visitor defined in the test) and <code>Double_dispatch_picks_the_method_for_the_runtime_type</code> (four nodes typed as <code>Node</code>).</p>',
        run: '<p>The regression suite now has 15 tests: 5 characterization + 10 from sprint 1.</p>',
        challenge: '<p>Write a <code>PlainTextExporter</code> test: headings in upper case, an empty line after each section, images as <code>[image: alt]</code>. Write the visitor in the test project to prove you do not need to touch Quill.</p>'
      },
      reflect: {
        questions: [
          ['Add a Table node on paper. Which files change?', '<p>The node class, the visitor interface, and <b>every</b> visitor (they no longer compile). That compile error is a feature: no visitor can forget tables. It is also the cost you accepted.</p>'],
          ['Where else does .NET use visitors?', '<p><code>System.Linq.Expressions.ExpressionVisitor</code> (LINQ providers like EF Core translate expression trees with it) and Roslyn\u2019s <code>CSharpSyntaxVisitor</code>. Both are large, stable type hierarchies with many operations: the ideal case.</p>'],
          ['WordCount stayed on the nodes. Inconsistent?', '<p>Deliberately. Word count is a core, stable property used everywhere, and Composite handles it in three one-liners. Not every operation needs to be a visitor; choose per operation.</p>']
        ],
        review: [
          { code: 'public string Visit(Node node) => node switch\n{\n    Paragraph p => ...,\n    Section s => ...,\n    _ => ""\n};', comment: '<p>Pattern matching instead of Visitor. Fine in many codebases, but the <code>_ =&gt; ""</code> default silently ignores future node types, which is exactly what the ticket\u2019s roadmap makes likely. If you choose this, remove the default and throw.</p>' },
          { code: 'public override T Accept<T>(INodeVisitor<T> v)\n{\n    foreach (var c in Children) c.Accept(v);\n    return v.VisitSection(this);\n}', comment: '<p>The node now decides traversal (post-order) and throws away the children\u2019s results. Let Accept do one thing: call the right Visit method.</p>' }
        ],
        rubric: ['All tests green.', 'No recursive type switch left in DocumentTool.', 'I wrote the plain-text exporter in the test project.', 'I can explain double dispatch with a drawing of the two calls.'],
        next: '<p>Sprint 3: search and a table of contents, and a 300-page legal manual nested deeper than anyone expected.</p>'
      }
    })
  }));

  /* ================= Sprint 3: Iterator ================= */
  const q3 =
    G('api', cls('node', 20, 20, 320, 'Node', null, ['+ DepthFirst() : IEnumerable<Node>', '+ BreadthFirst() : IEnumerable<Node>', '+ Ancestors() : IEnumerable<Section>'], { abstract: true })) +
    G('toc', cls('toc', 20, 170, 320, 'TableOfContents', null, ['_+ For(Section) : IReadOnlyList<TocEntry>'], { stereo: 'static', c: 'c-violet' }) + cls('entry', 20, 260, 320, 'TocEntry', ['+ Number : string   // "1.2.1"', '+ Title : string', '+ Section : Section'], null, { stereo: 'record', c: 'c-violet' })) +
    G('stack', T(400, 34, 'DepthFirst with an explicit stack', { cls: 'fbold fsm', a: 'start' }) +
      obj(null, 400, 50, 60, 'doc', []) + obj(null, 400, 90, 60, 'A', []) + obj(null, 470, 90, 60, 'B', []) + obj(null, 400, 130, 60, 'A1', []) +
      T(560, 70, 'pop doc \u2192 yield \u2192 push B, A (reversed)', { cls: 'fsm', a: 'start' }) +
      T(560, 92, 'pop A \u2192 yield \u2192 push A2, A1', { cls: 'fsm', a: 'start' }) +
      T(560, 114, 'pop A1 \u2192 yield ...', { cls: 'fsm', a: 'start' }) +
      T(560, 136, 'memory: one stack on the heap', { cls: 'fsm', a: 'start' })) +
    G('recursive', note('rec', 400, 190, 500, 'The recursive version  foreach (var n in child.DepthFirst()) yield return n;\nnests one iterator per level: 100,000 levels = 100,000 nested MoveNext calls\non the CALL stack \u2192 StackOverflowException, and the test host dies.')) +
    G('lazy', note('lazy', 400, 290, 500, 'yield return makes every traversal lazy: nothing runs until someone\nenumerates, and First() stops after the first match.\nLINQ (Where, OfType, Take) composes on top for free.'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'quill-3', kind: 'sprint', name: 'Sprint 3: Walk the tree',
    tagline: 'Lazy, composable traversals with yield, and why recursion is not always your friend.',
    sprint: S(3, 'traverse', {
      difficulty: 7, hours: '4 hours', practices: ['iterator', 'composite'],
      brief: {
        id: 'QL-41', from: 'Eleni, lead writer',
        subject: 'Search, table of contents, and the legal manual',
        body: `<p>Writers want to search (\u201Call paragraphs longer than 40 words\u201D, \u201Cthe first image in chapter 3\u201D) and a numbered table of contents: 1, 1.1, 1.2, 1.2.1, 2\u2026 numbered by how sections are nested, not by how many # signs someone typed.</p>
<p>Also: the legal team imported their contract archive and Quill <b>crashed</b>. One generated document nests sections 100,000 levels deep. We can\u2019t fix their generator, so Quill must cope.</p>
<p>Petros: \u201CI don\u2019t want another visitor for every search. Give me something LINQ can work with.\u201D</p>`,
        acceptance: [
          'Depth-first (pre-order) and breadth-first traversals from any node.',
          'Traversals are lazy: a traversal created before a change sees the change when enumerated.',
          'Searches are written with LINQ over traversals.',
          'Ancestors go from the parent up to the document.',
          'The table of contents numbers sections by nesting and links each entry to its section.',
          'A 100,000-level document can be traversed without crashing.'
        ]
      },
      diagnose: {
        file: 'Quill/Visitors.cs',
        intro: '<p>Visitors are good for operations that produce a result per node type. Searching is different: you want \u201Cthe nodes, in some order\u201D and then filter. Look at how many visitors would be needed for five searches.</p>',
        smells: [
          { t: 'Traversal logic copied into every visitor', find: ['SelectMany(c => c.Accept(this))', 'section.Children.Select(c => c.Accept(this))'], html: '<p>Each visitor walks children itself. A search visitor would too. The walk (order, depth) is a reusable concern of its own: Iterator.</p>' },
          { t: 'Recursion depth = document depth', find: ['c.Accept(this)'], html: '<p>Visitors recurse once per level. For normal documents that is fine; for the legal archive it is a crash. (We will not rewrite the exporters in this sprint, but note the risk.)</p>' },
          { t: 'Everything is eager', find: ['.ToList()', 'string.Concat'], html: '<p>Exporters build whole results. A search that needs only the first match should not visit the whole tree.</p>' }
        ],
        questions: [
          ['IEnumerable<Node> or a custom INodeIterator with HasNext/Next?', '<p>In C#, the Iterator pattern <em>is</em> <code>IEnumerable&lt;T&gt;</code>/<code>IEnumerator&lt;T&gt;</code>, and <code>yield return</code> writes the iterator class for you. A custom interface would lose foreach and all of LINQ.</p>'],
          ['Why does the recursive yield version overflow when a recursive visitor of the same depth also would?', '<p>Both overflow. The difference is that a traversal is the foundation others build on, so it must be robust, while an exporter can be fixed later. With an explicit stack the depth lives in heap memory, which is plentiful.</p>'],
          ['Why number the TOC by nesting rather than by heading level?', '<p>Because levels can skip (<code>#</code> then <code>###</code>). Numbering by level would produce \u201C1.0.1\u201D. The model\u2019s structure is the truth; the markup is just how it was typed.</p>']
        ]
      },
      design: {
        intro: '<p>Three iterator methods on <code>Node</code>, written with <code>yield return</code> and an explicit stack or queue. Searches become LINQ queries. The table of contents is one more iteration with a stack of (section, number) pairs.</p>',
        figures: [{ title: 'Traversals as iterators', w: 910, h: 360, svg: q3, parts: {
          api: ['Iterator methods', 'Each returns a lazy IEnumerable. Any node can be the starting point.'],
          toc: ['TableOfContents', 'Iterates sections with their computed numbers. Each entry points to its section, so the UI can jump to it.'],
          stack: ['Explicit stack', 'Push children in reverse so the first child is popped first: pre-order without recursion.'],
          recursive: ['The recursive trap', 'Elegant, and it passes every test except the deep one, which crashes the test runner.'],
          lazy: ['Laziness', 'Deferred execution: the code in the iterator runs during enumeration, not when the method is called.'] } }],
        decisions: [
          ['Methods on Node or a separate TreeWalker class?', '<p>On <code>Node</code>: traversal is a fundamental capability of a tree and discoverable with IntelliSense. If you had several tree types, a generic <code>TreeWalker&lt;T&gt;</code> with a children function would avoid duplication.</p>'],
          ['What if the tree changes during enumeration?', '<p>Our iterator reads <code>Children</code> when it reaches a section, so changes to unvisited parts are seen and changes to visited parts are not. That is a defined behavior, but surprising. The undo sprint never edits while iterating; document the rule.</p>'],
          ['Why not fix the recursive exporters now?', '<p>Scope. The ticket is about traversal and the crash on import. Note the exporters\u2019 depth limit as technical debt in the PR rather than silently growing the sprint.</p>']
        ],
        hints: [
          '<p><code>var pending = new Stack&lt;Node&gt;(); pending.Push(this); while (pending.Count &gt; 0) { var n = pending.Pop(); yield return n; /* push children reversed */ }</code></p>',
          '<p>For the deep test, build the tree from the bottom up (the test does): <code>Add</code> walks up from the parent to check for cycles, and a parent without a parent makes that instant.</p>'
        ]
      },
      refactor: {
        intro: '<p>This sprint adds capabilities; little existing code moves.</p>',
        steps: [
          'Write <code>Ancestors</code> (a simple loop over <code>Parent</code>).',
          'Write <code>DepthFirst</code> recursively first, run the spec, and watch the deep test crash the run. Read the message.',
          'Rewrite it with an explicit stack. Then <code>BreadthFirst</code> with a queue.',
          'Write <code>TableOfContents.For</code> with a stack of (section, number).'
        ],
        mistakes: [
          'Returning <code>List&lt;Node&gt;</code> built eagerly: the laziness test fails and <code>First()</code> visits everything.',
          'Pushing children in order onto the stack: you get a mirrored traversal (last child first).',
          'Numbering the TOC with a global counter per level: \u201C2.3\u201D for the third subsection anywhere, instead of restarting at 1 in each section.',
          'Building TOC numbers for the 100,000-level document: each number would be 200,000 characters. Some inputs make a feature pointless; the test does not ask for it.'
        ],
        first: ['Quill/Nodes.cs', 'Quill/TableOfContents.cs']
      },
      tests: {
        intro: '<p>Read <code>Traversals_are_lazy</code> carefully: it creates the traversal, changes the tree, then enumerates. It only passes if no work happens until enumeration.</p>',
        run: '<p>Expect the naive recursive iterator to end the run with <b>\u201CTest host process crashed: Stack overflow\u201D</b> and no results at all. That message, not a red test, is what this sprint is about. A stack overflow cannot be caught in .NET: it kills the process.</p>',
        challenge: '<p>Write <code>Post_order_visits_children_before_their_parent</code> and implement <code>PostOrder()</code> without recursion. Hint: two stacks, or one stack with a \u201Cchildren already pushed\u201D marker.</p>'
      },
      reflect: {
        questions: [
          ['Visitor and Iterator both "go over the tree". When do you choose which?', '<p>Visitor when the operation does something different per node type and combines results (export, stats). Iterator when you want the nodes as a sequence to filter, search or stop early. They combine well: <code>doc.DepthFirst().OfType&lt;Image&gt;()</code> replaces a whole visitor.</p>'],
          ['What did the deep document teach beyond "use a stack"?', '<p>That inputs from other systems are not bounded by your imagination. Every recursive algorithm has a hidden limit (stack size); know where yours are.</p>'],
          ['Is yield return free?', '<p>Almost: each iterator is a small heap object and each step a method call. For hot loops over millions of nodes, measure. For a document editor, readability wins.</p>']
        ],
        review: [
          { code: 'public IEnumerable<Node> DepthFirst()\n{\n    var result = new List<Node>();\n    Collect(this, result);\n    return result;\n}', comment: '<p>Eager and recursive: the laziness test fails and the deep test overflows inside <code>Collect</code>. Iterators should <code>yield</code>.</p>' },
          { code: 'foreach (var n in doc.DepthFirst())\n    if (n is Paragraph p && p.Text == "") n.Parent!.Remove(n);', comment: '<p>Changing the tree while iterating it. Here it happens to work for leaves, but removing a section you have not visited yet skips it silently. Collect first (<code>.ToList()</code>), then change.</p>' }
        ],
        rubric: ['All tests green, including the 100,000-level one.', 'No recursion in my traversals.', 'I saw the stack-overflow crash with the recursive version.', 'I wrote PostOrder without recursion.'],
        next: '<p>Sprint 4: undo. Every change must be reversible, including \u201Creplace all\u201D and multi-step macros.</p>'
      }
    })
  }));

  /* ================= Sprint 4: Command + Memento ================= */
  const q4 =
    G('editor', cls('editor', 20, 20, 260, 'Editor', ['- undo : Stack<ICommand>', '- redo : Stack<ICommand>'], ['+ Execute(ICommand)', '+ Undo() / Redo() : bool', '+ UndoLabel : string?'])) +
    G('icmd', cls('icmd', 380, 20, 260, 'ICommand', null, ['+ Name : string', '+ Execute()', '+ Undo()', '+ TryMergeWith(next) : bool'], { stereo: 'interface' }) + line(280, 70, 380, 70, { start: 'dia', label: '0..*', lx: 330, ly: 62 })) +
    G('cmds', cls('ins', 20, 230, 160, 'InsertNode', null, ['Undo: Remove'], { c: 'c-green' }) + cls('rem', 195, 230, 170, 'RemoveNode', ['- parent, index'], ['Undo: Insert back'], { c: 'c-green' }) +
      cls('edit', 380, 230, 170, 'EditText', ['- oldText, newText'], ['+ TryMergeWith'], { c: 'c-green' }) +
      poly([[100, 230], [100, 200], [465, 200], [465, 230]], { end: 'none', dash: true }) + line(280, 230, 280, 200, { end: 'none', dash: true }) + line(510, 200, 510, 134, { end: 'tri', dash: true })) +
    G('replace', cls('rep', 565, 230, 200, 'ReplaceAllText', ['- before : TextSnapshot?'], ['Execute: snapshot, replace', 'Undo: restore'], { c: 'c-amber' }) + poly([[665, 230], [665, 200], [510, 200]], { end: 'none', dash: true })) +
    G('macro', cls('macro', 780, 230, 130, 'MacroCommand', ['- steps'], ['all or nothing'], { c: 'c-green' }) + poly([[845, 230], [845, 200], [665, 200]], { end: 'none', dash: true }) +
      poly([[910, 260], [925, 260], [925, 50], [640, 50]], { start: 'dia', end: 'open', label: 'steps', lx: 920, ly: 160, la: 'end' })) +
    G('memento', cls('snap', 565, 390, 200, 'TextSnapshot', ['internal Texts'], null, { stereo: 'memento', c: 'c-amber' }) + line(665, 344, 665, 390, { end: 'open', label: 'before', lx: 672, ly: 372, la: 'start' }) +
      cls('orig', 260, 390, 260, 'DocumentSnapshots', null, ['_+ SaveTexts(root) : TextSnapshot', '_+ RestoreTexts(root, snapshot)'], { stereo: 'originator', c: 'c-amber' }) + line(520, 420, 565, 420, { dash: true, label: '\u00ABcreates\u00BB', lx: 542, ly: 412 })) +
    G('rule', note('rule', 20, 360, 220, 'Cheap inverse? Store the\nparameters (Insert, Remove, Edit).\nNo cheap inverse? Take a\nmemento first (Replace all).'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'quill-4', kind: 'sprint', name: 'Sprint 4: Undo everything',
    tagline: 'Every edit is a command; some undo by inverse, some by snapshot; macros are all or nothing.',
    sprint: S(4, 'undo', {
      difficulty: 8, hours: '5\u20136 hours', practices: ['command', 'memento', 'combo-undo', 'composite'],
      prereq: 'The GoF page \u201CUndo / redo (Command + Memento)\u201D under Patterns in combination is the theory for this sprint.',
      brief: {
        id: 'QL-58', from: 'Eleni, lead writer',
        subject: 'Undo. Please. Everyone is asking.',
        body: `<p>Writers lose work every day. We need undo and redo for: inserting a block, deleting a block (including a whole section with everything in it), editing a paragraph, and \u201Creplace all\u201D.</p>
<p>Some details from usability testing:</p>
<ul><li>Typing \u201Cfix\u201D letter by letter is <em>one</em> undo step, not three. Typing in a different paragraph starts a new step.</li>
<li>After undoing, doing something new throws away the redo history (like every editor).</li>
<li>The menu shows \u201CUndo Typing\u201D, \u201CUndo Add subsection\u201D, and so on.</li>
<li>Petros wants \u201Cmacros\u201D (several edits as one step). If any step of a macro fails, the document must be exactly as before, and nothing appears in the history.</li></ul>`,
        acceptance: [
          'Insert, delete (with whole subtrees) and text edits can be undone and redone; deleted nodes return to the same position.',
          'A new command clears the redo history; undo with an empty history does nothing.',
          'Consecutive edits of the same paragraph merge into one step; another paragraph starts a new step.',
          'Replace-all is undone by restoring a snapshot; a snapshot is not affected by later edits.',
          'A macro is one step, undone in reverse order, with a name shown in the undo label.',
          'A failing macro leaves the document and the history unchanged.'
        ]
      },
      diagnose: {
        file: 'Quill/Nodes.cs',
        intro: '<p>Today every change is a direct property set or method call. List every way the document can change, and for each one write down what you would need to remember to reverse it.</p>',
        smells: [
          { t: 'Changes leave no trace', find: ['public string Text { get; set; }', 'public string Title { get; set; }'], html: '<p>Setting <code>Text</code> overwrites the old value. To undo, something must capture it <em>before</em> the change: a command that records it, or a snapshot.</p>' },
          { t: 'Remove forgets where the node was', find: ['public bool Remove(Node child)'], html: '<p>After <code>Remove</code>, the node has no parent and nobody knows its index. Undo must reinsert at the same index, so the command must remember both.</p>' },
          { t: 'Replace-all touches an unknown number of nodes', find: ['public string Text { get; set; }'], html: '<p>Inverting \u201Creplace cat with dog\u201D by replacing dog with cat is wrong (the text may have contained \u201Cdog\u201D already). Some operations have no cheap inverse: snapshot before, restore after.</p>' }
        ],
        questions: [
          ['Why not snapshot the whole document before every command?', '<p>It is simple and always correct, and for small documents it is a valid design. Memory grows with document size \u00D7 history length, and every keystroke would copy the whole document. Commands with stored parameters are O(1); keep snapshots for operations without a cheap inverse.</p>'],
          ['Who should be allowed to read a snapshot\u2019s contents?', '<p>Only the originator. The memento is opaque to the caretaker (the command): it can hold and return it, not inspect or change it. In C#, <code>internal</code> members (or a private nested class) enforce that.</p>'],
          ['How can a macro be atomic without a transaction system?', '<p>Execute steps in order and remember which succeeded. On failure, undo those in reverse and rethrow. That is a tiny compensation mechanism, the same idea as a saga in microservices (project 3).</p>']
        ]
      },
      design: {
        intro: '<p>An <code>Editor</code> (invoker) with two stacks of <code>ICommand</code>. Commands with a cheap inverse store their parameters; <code>ReplaceAllText</code> takes a <code>TextSnapshot</code> memento. <code>MacroCommand</code> is a composite command with rollback. Merging is a default interface method only <code>EditText</code> overrides.</p>',
        figures: [{ title: 'Commands, a macro and a memento', w: 940, h: 470, svg: q4, parts: {
          editor: ['Editor (invoker)', 'Executes commands, keeps undo and redo stacks, merges when the top command accepts.'],
          icmd: ['ICommand', 'Execute, Undo, a Name for the menu, and TryMergeWith with a default of false (a C# 8 default interface method).'],
          cmds: ['Commands with an inverse', 'They store what they need to reverse themselves: RemoveNode stores the parent and index at execution time.'],
          replace: ['ReplaceAllText (caretaker)', 'Takes a snapshot before changing anything; Undo restores it.'],
          macro: ['MacroCommand', 'A Composite of commands: executes all or rolls back the ones done.'],
          memento: ['Memento', 'TextSnapshot has only internal members: opaque outside the Quill assembly.'],
          rule: ['The rule of thumb', 'Inverse when cheap, memento when not.'] } }],
        decisions: [
          ['Merge in the editor or in the command?', '<p>The command knows whether it can absorb the next one (same paragraph); the editor only asks. Putting the rule in the editor would mean type checks for every mergeable command.</p>'],
          ['Snapshot by node reference or by path?', '<p>By reference: simple and correct as long as commands restore nodes instead of creating new ones (they do). Paths (\u201Csection 2, paragraph 3\u201D) break as soon as the structure changes.</p>'],
          ['Should Redo call Execute again?', '<p>Yes, which means Execute must be repeatable: RemoveNode re-reads its parent and index each time. A command that captures state only in its constructor fails on redo after other edits.</p>']
        ],
        hints: [
          '<p>Editor.Execute: run <code>command.Execute()</code> first (if it throws, nothing else happens), then clear redo, then either merge into the top or push.</p>',
          '<p>EditText.TryMergeWith: if <code>next</code> is an <code>EditText</code> for the same paragraph, take its new text, keep your own old text, return true.</p>'
        ]
      },
      refactor: {
        intro: '<p>No existing behavior changes. All the work is new classes; the nodes stay as they are.</p>',
        steps: [
          '<code>ICommand</code>, <code>Editor</code> and <code>InsertNode</code>. Undo/redo of an insert works.',
          '<code>RemoveNode</code>, capturing parent and index in <code>Execute</code>.',
          '<code>EditText</code> without merging, then add <code>TryMergeWith</code> and the merge in <code>Editor.Execute</code>.',
          'The memento: <code>TextSnapshot</code> with internal members and <code>SaveTexts</code>/<code>RestoreTexts</code>; then <code>ReplaceAllText</code>.',
          '<code>MacroCommand</code> with rollback.'
        ],
        mistakes: [
          'Capturing the index in the RemoveNode constructor: after other edits, redo removes the wrong position.',
          'Pushing the command before executing it: a failing command ends up in the history.',
          'A snapshot that stores the live <code>Paragraph</code> objects\u2019 text by reference to a mutable buffer: later edits change the snapshot.',
          'Macro undo in forward order: undoing \u201Cinsert section, insert paragraph into it\u201D forwards removes the section first, then fails to remove the paragraph from a detached section (or silently leaves it).'
        ],
        first: ['Quill/Commands.cs', 'Quill/Snapshots.cs']
      },
      tests: {
        intro: '<p>The spec drives the editor only through commands and checks the document as Markdown, which makes expected states easy to read.</p>',
        run: '<p>Note <code>A_failing_macro_leaves_the_document_and_history_unchanged</code>: the second step removes a node that is not in the document, so it throws after the first step already inserted a paragraph.</p>',
        challenge: '<p>Write <code>History_is_limited_to_100_steps</code>: after 150 commands only 100 can be undone. Implement it without making undo slower than O(1) per step. (Hint: <code>Stack&lt;T&gt;</code> cannot drop from the bottom.)</p>'
      },
      reflect: {
        questions: [
          ['Compare with the café: which patterns came back?', '<p>Composite (the macro is a composite of commands, like the document is a composite of nodes) and the idea of a stable interface with many implementations (Strategy in the café, Command here). Patterns recur; recognizing the shape is the skill.</p>'],
          ['What breaks if two users edit the same document?', '<p>Everything: each editor\u2019s history assumes it is the only writer. Collaborative editors use operational transformation or CRDTs, a different family of ideas. Knowing where a design stops is part of the design.</p>'],
          ['Where is undo in real .NET apps?', '<p>WPF\u2019s <code>ICommand</code> is the invoker half (no undo). Visual Studio\u2019s and Office\u2019s undo stacks are command-based with merging, exactly like this sprint.</p>']
        ],
        review: [
          { code: 'public void Undo()\n{\n    _paragraph.Text = _paragraph.Text.Replace(_replacement, _find);\n}', comment: '<p>Inverting a replace by replacing back. If the text already contained the replacement before, undo changes text the user never touched. Snapshot instead.</p>' },
          { code: 'public sealed class TextSnapshot\n{\n    public Dictionary<Node, string> Texts { get; } = new();\n}', comment: '<p>A public, mutable dictionary: any caretaker can read and edit the memento. Make the members internal (or nest the class privately) and copy the data in.</p>' }
        ],
        rubric: ['All tests green.', 'A failing command or macro never enters the history.', 'Snapshots are opaque outside the Quill project.', 'I wrote the history-limit test and kept undo O(1).'],
        next: '<p>Sprint 5: templates. Copying a section sounds trivial until the copy and the original start changing each other.</p>'
      }
    })
  }));

  /* ================= Sprint 5: Prototype ================= */
  const q5 =
    G('proto', cls('node', 300, 20, 300, 'Node', ['+ Id : Guid  // new for every node'], ['~+ DeepClone() : Node'], { abstract: true })) +
    G('cov', cls('p', 20, 190, 220, 'Paragraph', null, ['+ DeepClone() : Paragraph'], { c: 'c-green' }) + cls('s', 260, 190, 260, 'Section', null, ['+ DeepClone() : Section', '# CopyChildrenInto(copy)'], { c: 'c-green' }) +
      cls('d', 540, 190, 230, 'Document', null, ['+ DeepClone() : Document'], { c: 'c-green' }) +
      poly([[130, 190], [130, 160], [655, 160], [655, 190]], { end: 'none' }) + line(390, 190, 390, 160, { end: 'none' }) + line(450, 160, 450, 108, { end: 'tri' }) + small(390, 300, 'each override returns its own type: covariant return types (C# 9)')) +
    G('lib', cls('lib', 20, 330, 355, 'TemplateLibrary', ['- prototypes : Dictionary<string, Section>'], ['+ Register(name, Section)  // stores a clone', '+ Create(name, values?) : Section  // clone + fill'], { c: 'c-violet' })) +
    G('shallow', note('shallow', 390, 320, 520, 'MemberwiseClone() copies fields: the copy gets the SAME _children list\nand the same Parent. Add to the copy and the original grows too;\nadd the copy to a section and "already belongs to a section" is thrown.\nDeep copy: each node copies itself and asks its children to do the same.')) +
    G('ids', note('ids', 390, 420, 520, 'A copy is a new node: new Id, no Parent. Fresh identity is what lets\nundo, references and the "two parents" check tell the copy from the original.'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'quill-5', kind: 'sprint', name: 'Sprint 5: Templates',
    tagline: 'Copy a subtree so that copy and original never affect each other, and give the copy its own identity.',
    sprint: S(5, 'templates', {
      difficulty: 7, hours: '4 hours', practices: ['prototype', 'composite', 'iterator', 'command'],
      brief: {
        id: 'QL-73', from: 'Eleni, lead writer',
        subject: 'Templates and "Duplicate section"',
        body: `<p>Half of our documents start with the same sections: \u201CMeeting with {{customer}}\u201D, \u201CRelease notes for {{version}}\u201D. We want a template library:</p>
<ul><li>Register any section as a template under a name (names are case-insensitive).</li>
<li>Create a new section from a template, optionally filling <code>{{placeholders}}</code>.</li>
<li>Inserting a template into a document is undoable like any other insert.</li></ul>
<p>Also \u201CDuplicate section\u201D and \u201CDuplicate document\u201D in the menu.</p>
<p>Bug report from the beta: \u201CI duplicated a section, edited the copy, and the original changed too.\u201D Make sure that cannot happen.</p>`,
        acceptance: [
          'A clone shares no node with its original and exports identically.',
          'Changing the clone (structure or text) never changes the original.',
          'Clones get new ids everywhere in the subtree and have no parent.',
          'A clone can be added next to its original.',
          'Cloning keeps the static type (a cloned Paragraph is a Paragraph, a cloned Document is a Document) without casts.',
          'Templates fill placeholders in the copy only; the library keeps its own copy of what was registered; each created section is independent.',
          'Unknown template names are reported by name; inserting a template is undoable.'
        ]
      },
      diagnose: {
        file: 'Quill/Nodes.cs',
        intro: '<p>Before writing <code>Clone()</code>, list every field of every node class and decide, for each one: copy the value, copy the object, or reset it?</p>',
        smells: [
          { t: 'Parent must not be copied', find: ['public Section? Parent { get; internal set; }'], html: '<p>A copy that keeps <code>Parent</code> claims to be inside a section that does not contain it. The tree\u2019s invariants break silently.</p>' },
          { t: 'The children list must not be shared', find: ['private readonly List<Node> _children'], html: '<p>A shallow copy shares this list: two sections, one list. That is the beta bug.</p>' },
          { t: 'No identity', find: ['public abstract class Node'], html: '<p>Nodes have no id, so \u201Cis this the same paragraph?\u201D can only be answered by reference. Templates make many equal-looking nodes; give each one an identity.</p>' }
        ],
        questions: [
          ['Why not ICloneable?', '<p><code>ICloneable.Clone()</code> returns <code>object</code> and does not say whether the copy is deep or shallow. Microsoft\u2019s own guidelines recommend not using it in public APIs. A typed <code>DeepClone()</code> says what it does.</p>'],
          ['Why must the library clone on Register as well as on Create?', '<p>On Create, so every user gets an independent section. On Register, because the caller still holds the section it registered and may keep editing it. Without the defensive copy, editing a document changes a template.</p>'],
          ['Why is this Prototype and not just "a copy method"?', '<p>Because the library creates objects without knowing their concrete types: it asks a prototype to copy itself. A template could contain node types the library has never heard of, and it would still work.</p>']
        ]
      },
      design: {
        intro: '<p>Each node type implements <code>DeepClone()</code> with a covariant return type. Sections copy themselves, then add a deep clone of each child through the normal <code>Add</code>, which sets parents and checks invariants. Ids are assigned in the constructor, so copies get new ones for free. The library stores and hands out clones only.</p>',
        figures: [{ title: 'Deep cloning and a prototype registry', w: 920, h: 500, svg: q5, parts: {
          proto: ['Node.DeepClone', 'The Prototype operation: copy yourself, whatever you are.'],
          cov: ['Covariant returns', 'Overrides may return a more derived type: Paragraph.DeepClone() returns Paragraph, so callers need no cast.'],
          lib: ['TemplateLibrary', 'A registry of prototypes. Register clones in, Create clones out, then fills placeholders by iterating the copy.'],
          shallow: ['The shallow trap', 'Why MemberwiseClone is wrong for a tree.'],
          ids: ['Fresh identity', 'Ids come from the constructor, so a clone is a new node by construction.'] } }],
        decisions: [
          ['Copy through constructors or through MemberwiseClone + fix-ups?', '<p>Constructors: every invariant (parent, ids, children checks) is enforced by the normal code paths. MemberwiseClone plus fix-ups is faster to write and easy to get wrong for every new field someone adds later.</p>'],
          ['Fill placeholders with a visitor or an iterator?', '<p>Iterator: \u201Cfor every paragraph and section in the copy, replace text\u201D is a filter over a traversal. A visitor would work but returns nothing useful here.</p>'],
          ['Recursive DeepClone and the 100,000-level document?', '<p>DeepClone recurses, so it has the same depth limit sprint 3 removed from traversal. Templates are small, so we accept it, and say so in the PR. Making it iterative is a good stretch goal.</p>']
        ],
        hints: [
          '<p>Put the child-copying loop in one protected generic method on Section: <code>protected TSection CopyChildrenInto&lt;TSection&gt;(TSection copy) where TSection : Section</code>. Section and Document both call it.</p>',
          '<p><code>public Guid Id { get; } = Guid.NewGuid();</code> on Node is all the identity code you need.</p>'
        ]
      },
      refactor: {
        intro: '<p>Small sprint in code, big in concepts. Write the shallow version first on purpose and watch the tests catch it.</p>',
        steps: [
          'Add <code>Id</code> to <code>Node</code>.',
          'Implement <code>DeepClone</code> with <code>MemberwiseClone()</code> just to see which spec tests fail and why. Then delete it.',
          'Implement real deep clones: leaves construct new objects; sections use <code>CopyChildrenInto</code>; use covariant return types.',
          'Write <code>TemplateLibrary</code> with clone-on-register, clone-on-create and placeholder filling.'
        ],
        mistakes: [
          'Copying <code>Parent</code> into the clone.',
          'Cloning children but adding them with <code>_children.Add</code> directly, so the clones\u2019 <code>Parent</code> still points to the original section.',
          'Registering the caller\u2019s section without copying it.',
          'Filling placeholders in the prototype instead of the copy: the second customer gets the first customer\u2019s name.'
        ],
        first: ['Quill/Nodes.cs', 'Quill/Templates.cs'],
        after: '<p>Look how much the sprint reuses: Composite (cloning recurses through children), Iterator (placeholder filling), Command (inserting a template). Five sprints of patterns working together.</p>'
      },
      tests: {
        intro: '<p>The first five tests are about cloning in general and would catch every classic shallow-copy bug. The rest are about the library and its integration with undo.</p>',
        run: '<p>When this sprint is green, project 2 has 55 tests guarding five sprints of change.</p>',
        challenge: '<p>Make DeepClone iterative and write <code>A_100_000_level_section_can_be_cloned</code>. You will need to clone nodes without their children first and connect them afterwards, using a stack of (original, copy) pairs.</p>'
      },
      reflect: {
        questions: [
          ['Which pattern of this project would you remove first if Quill stayed small?', '<p>Probably Visitor: with two exporters, two switch expressions are simpler. Composite and Command earn their place in any editor. The value of a pattern depends on the change you expect, not on the pattern.</p>'],
          ['List every pattern in the final Quill design and the ticket that justified it.', '<p>Composite (QL-12, sections), Visitor (QL-27, formats), Iterator (QL-41, search and depth), Command + Memento (QL-58, undo), Prototype (QL-73, templates). If you cannot name the ticket, the pattern is speculation.</p>'],
          ['How do records and with-expressions relate to Prototype?', '<p>A <code>with</code> expression is a built-in shallow prototype: copy, then change some properties. It is perfect for immutable data (DocumentStats) and wrong for mutable trees, for exactly the reasons in this sprint.</p>']
        ],
        review: [
          { code: 'public override Node DeepClone() => (Node)MemberwiseClone();', comment: '<p>Shallow: the copy shares the children list and keeps the parent. This is the beta bug in one line.</p>' },
          { code: 'public Section Create(string name) => _prototypes[name];', comment: '<p>Hands out the prototype itself. The first user who edits their new section edits the template for everyone.</p>' }
        ],
        rubric: ['All 55 tests green.', 'No MemberwiseClone in my solution.', 'The library never returns or stores a section someone else holds.', 'I can name the ticket behind every pattern in Quill.'],
        next: '<p>Project complete. Project 3, Northwind, leaves the single process: several projects, architecture rules as tests, messages that get lost and duplicated, and services that fail on purpose.</p>'
      }
    })
  }));
})();
