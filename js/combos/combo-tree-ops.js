(function () {
  const { S, G, rcls, legend, line, poly, note, small } = DPS.uk;

  const svg =
    legend(20, 24, [['green', 'Composite'], ['amber', 'Iterator'], ['rose', 'Visitor']]) +
    S(0, rcls('node', 300, 45, 270, 'Node', [['green', 'Composite: Component'], ['rose', 'Visitor: Element']], ['+ Name : string'], ['~+ Accept(INodeVisitor)', '+ Children : IEnumerable<Node>'], { abstract: true })) +
    S(1, rcls('file', 50, 230, 230, 'FileNode', [['green', 'Composite: Leaf'], ['rose', 'Visitor: Concrete element']], ['+ SizeKb : long'], ['+ Accept(v)']) +
      rcls('folder', 400, 230, 300, 'FolderNode', [['green', 'Composite: Composite'], ['rose', 'Visitor: Concrete element'], ['amber', 'Iterator: Aggregate']], ['- children : List<Node>'], ['+ Add(Node) : FolderNode', '+ Accept(v)', '+ DepthFirst() : IEnumerable<Node>', '+ BreadthFirst() : IEnumerable<Node>']) +
      G('gen', poly([[165, 230], [165, 200], [550, 200]], { end: 'none' }) + poly([[550, 230], [550, 200]], { end: 'none' }) + poly([[435, 200], [435, 169]], { end: 'tri' })) +
      G('agg', poly([[700, 300], [770, 300], [770, 100], [570, 100]], { end: 'open', start: 'dia' }) + small(690, 92, 'children 0..*'))) +
    S(2, rcls('iter', 590, 460, 270, 'IEnumerable<Node>', [['amber', 'Iterator: Iterator']], null, ['+ GetEnumerator() : IEnumerator<Node>']) +
      G('yield', line(650, 400, 650, 460, { end: 'open', dash: true }) + small(658, 436, '\u00ABcreates\u00BB (yield return)', 'start'))) +
    S(3, rcls('visitor', 50, 440, 260, 'INodeVisitor', [['rose', 'Visitor: Visitor']], null, ['+ VisitFile(FileNode)', '+ VisitFolder(FolderNode)']) +
      G('accept', line(165, 338, 165, 440, { end: 'open', dash: true }) + small(173, 396, '\u00ABaccepts\u00BB', 'start'))) +
    S(4, rcls('size', 20, 590, 200, 'SizeVisitor', [['rose', 'Visitor: Concrete visitor']], ['+ TotalKb : long'], ['+ VisitFile(f)', '+ VisitFolder(f)']) +
      rcls('large', 240, 590, 220, 'LargeFilesVisitor', [['rose', 'Visitor: Concrete visitor']], ['+ Found : List<FileNode>'], ['+ VisitFile(f)', '+ VisitFolder(f)']) +
      G('real', poly([[120, 590], [120, 565], [350, 565], [350, 590]], { end: 'none', dash: true }) + poly([[180, 565], [180, 526]], { end: 'tri', dash: true }))) +
    S(5, note('client', 500, 580, 360, 'The client glues them:\nforeach (var n in root.DepthFirst())\n    n.Accept(size);\nComposite holds the shape, Iterator walks it,\nVisitor does the work.'));

  const code = `// Program.cs
var root = new FolderNode("root") // @tree
    .Add(new FileNode("readme.md", 2)) // @tree
    .Add(new FolderNode("photos") // @tree
        .Add(new FileNode("beach.jpg", 2_048)) // @tree
        .Add(new FileNode("cat.png", 900))); // @tree

var size = new SizeVisitor(); // @size
foreach (var node in root.DepthFirst()) node.Accept(size); // the iterator drives the visitor // @drive
Console.WriteLine($"Total: {size.TotalKb} KB"); // 2950 KB // @size

var large = new LargeFilesVisitor(minKb: 1_000); // @large
foreach (var node in root.BreadthFirst()) node.Accept(large); // other walk, other operation // @drive
Console.WriteLine(string.Join(", ", large.Found.Select(f => f.Name))); // beach.jpg // @large

// ---- Composite, and the Visitor's elements ----
public abstract class Node(string name) // @node
{
    public string Name { get; } = name; // @node
    public virtual IEnumerable<Node> Children => []; // @node
    public abstract void Accept(INodeVisitor visitor); // double dispatch, step 1 // @node,accept
}

public sealed class FileNode(string name, long sizeKb) : Node(name) // @file
{
    public long SizeKb { get; } = sizeKb; // @file
    public override void Accept(INodeVisitor visitor) => visitor.VisitFile(this); // step 2 // @file,accept
}

public sealed class FolderNode(string name) : Node(name) // @folder
{
    private readonly List<Node> _children = []; // @folder,agg
    public override IEnumerable<Node> Children => _children; // @folder,agg
    public FolderNode Add(Node child) { _children.Add(child); return this; } // @folder,agg
    public override void Accept(INodeVisitor visitor) => visitor.VisitFolder(this); // @folder,accept

    // ---- Iterator: two traversals over one structure ----
    public IEnumerable<Node> DepthFirst() // @iter
    {
        yield return this; // @iter
        foreach (var child in _children) // @iter
        {
            if (child is FolderNode folder) // @iter
                foreach (var n in folder.DepthFirst()) yield return n; // @iter
            else yield return child; // @iter
        }
    }

    public IEnumerable<Node> BreadthFirst() // @bfs
    {
        var queue = new Queue<Node>([this]); // @bfs
        while (queue.Count > 0) // @bfs
        {
            var node = queue.Dequeue(); // @bfs
            yield return node; // @bfs
            foreach (var child in node.Children) queue.Enqueue(child); // @bfs
        }
    }
}

// ---- Visitor ----
public interface INodeVisitor // @visitor
{
    void VisitFile(FileNode file); // @visitor
    void VisitFolder(FolderNode folder); // @visitor
}

public sealed class SizeVisitor : INodeVisitor // @size
{
    public long TotalKb { get; private set; } // @size
    public void VisitFile(FileNode file) => TotalKb += file.SizeKb; // @size
    public void VisitFolder(FolderNode folder) { } // a folder has no size of its own // @size
}

public sealed class LargeFilesVisitor(long minKb) : INodeVisitor // @large
{
    public List<FileNode> Found { get; } = []; // @large
    public void VisitFile(FileNode file) { if (file.SizeKb >= minKb) Found.Add(file); } // @large
    public void VisitFolder(FolderNode folder) { } // @large
}`;

  const parts = {
    node: ['Node', 'The shared base type. For <b>Composite</b> it is the Component (files and folders are both nodes). For <b>Visitor</b> it is the Element: it promises an <code>Accept</code> method.'],
    file: ['FileNode', 'A <b>leaf</b> of the tree and a <b>concrete element</b> of the visitor. Its <code>Accept</code> calls <code>visitor.VisitFile(this)</code>: the second half of double dispatch.'],
    folder: ['FolderNode', 'Three roles. <b>Composite</b>: it holds child nodes. <b>Visitor element</b>: it accepts visitors. <b>Iterator aggregate</b>: it can hand out traversals (<code>DepthFirst</code>, <code>BreadthFirst</code>) without exposing its list.'],
    gen: ['Inheritance', 'Both FileNode and FolderNode are Nodes, so the client, the iterator and the visitor can treat them uniformly.'],
    agg: ['children', 'The recursive link: a folder holds nodes, and a node can be another folder.'],
    iter: ['IEnumerable<Node>', 'The <b>Iterator</b>. In C#, <code>yield return</code> makes the compiler generate the iterator class for you. Each traversal is a separate iterator, so two loops can walk the same tree at once.'],
    yield: ['creates', 'FolderNode creates the iterators. The traversal order (depth-first, breadth-first) lives here, not in the client and not in the visitor.'],
    visitor: ['INodeVisitor', 'The <b>Visitor</b>: one method per element type. Adding a new operation means adding a new visitor class; Node, FileNode and FolderNode don\u2019t change.'],
    accept: ['accepts', 'Every element accepts a visitor and calls back the method for its own type. That is how the right <code>Visit</code> overload is chosen without <code>if (node is FileNode)</code>.'],
    size: ['SizeVisitor', 'A concrete visitor that adds up file sizes.'],
    large: ['LargeFilesVisitor', 'Another operation on the same tree: collect files above a size. No change to the node classes.'],
    real: ['Realization', 'Both visitors implement INodeVisitor.'],
    client: ['Who does what', 'The key design decision of this compound: the <em>visitor does not recurse</em>. Traversal belongs to the iterator, so any traversal can be combined with any operation.']
  };

  DPS.figures['combo-tree-ops'] = [{ title: 'A file tree: structure, traversal and operations', w: 880, h: 710, svg: svg.replace(/data-s="\d+"/g, ''), parts,
    caption: 'Three patterns, three independent axes of change: the shape of the tree (Composite), the order of the walk (Iterator) and the work done at each node (Visitor).' }];

  DPS.registerPattern({
    id: 'combo-tree-ops', kind: 'combo', name: 'Composite + Iterator + Visitor', section: 'gof', category: 'Combination',
    tagline: 'Trees, ways to walk them, and things to do with them.',
    combo: [
      { id: 'composite', c: 'green', job: 'Gives the data a recursive tree shape that clients treat uniformly.' },
      { id: 'iterator', c: 'amber', job: 'Walks the tree in a chosen order without exposing how children are stored.' },
      { id: 'visitor', c: 'rose', job: 'Adds operations over the node types without editing the node classes.' }
    ],
    learn: {
      intro: {
        text: `<p>Whenever data is a <strong>tree</strong> (folders, UI controls, an organization chart, a syntax tree, a product bundle) three questions come up. What is the <em>shape</em>? In what <em>order</em> do I walk it? What do I <em>do</em> at each node? Each question has its own pattern: <strong>Composite</strong> for the shape, <strong>Iterator</strong> for the order, <strong>Visitor</strong> for the work.</p>
<p>The GoF book already points at this trio. Its Visitor chapter asks "who is responsible for traversing the object structure?" and gives three answers: the structure itself, the visitor, or a separate iterator. The third answer is the cleanest, and it is the one this page builds.</p>`,
        idea: 'Separate shape, traversal and operation. Then any traversal can be combined with any operation, and each can change without the others.',
        why: [
          '<b>Composite alone</b>: each new operation (size, search, export) becomes another abstract method on Node, so every node class grows with every feature.',
          '<b>Visitor alone</b>: each visitor must also walk the tree, so the recursion is copied into every visitor, and changing the order means editing all of them.',
          '<b>Iterator alone</b>: you can walk anything, but the loop body is full of <code>if (node is FileNode) ... else if (node is FolderNode) ...</code>.',
          'Combined, a new operation is one new visitor, a new order is one new iterator, and the node classes stay untouched.'
        ]
      },
      roles: [
        ['Node', [['composite', 'Component'], ['visitor', 'Element']], 'Base of every node: a name, children, and <code>Accept</code>.'],
        ['FileNode', [['composite', 'Leaf'], ['visitor', 'Concrete element']], 'A file with a size.'],
        ['FolderNode', [['composite', 'Composite'], ['visitor', 'Concrete element'], ['iterator', 'Aggregate']], 'Holds nodes and creates traversals over them.'],
        ['IEnumerable<Node>', [['iterator', 'Iterator']], 'A traversal, produced by <code>yield return</code>.'],
        ['INodeVisitor', [['visitor', 'Visitor']], 'One <code>Visit</code> method per node type.'],
        ['SizeVisitor, LargeFilesVisitor', [['visitor', 'Concrete visitor']], 'Two operations over the same tree.']
      ],
      interplay: `<p>Read the client loop: <code>foreach (var node in root.DepthFirst()) node.Accept(size);</code>. The <em>Iterator</em> hands out nodes one at a time; each node, as a <em>Visitor element</em>, calls back the right method on the visitor; the visitor accumulates its result. None of the three knows how the others work.</p>
<p>The price of this freedom is <strong>double dispatch</strong>. C# picks a virtual method by the type of one object (the receiver). Visitor needs to pick by two: the node type and the operation. <code>node.Accept(v)</code> dispatches on the node; inside, <code>v.VisitFile(this)</code> dispatches on the visitor. Two virtual calls, one correct method.</p>
<p>Visitor has a known trade-off, and this combination makes it visible: adding an <em>operation</em> is cheap (one class), but adding a <em>node type</em> (say, <code>SymlinkNode</code>) is expensive, because every visitor needs a new method. Choose this compound when the node types are stable and the operations keep growing.</p>`,
      flowTitle: 'Computing the total size',
      flow: [
        '<code>root.DepthFirst()</code> returns an iterator. Nothing runs yet: iterators in C# are lazy.',
        '<code>foreach</code> asks for the first node: the root folder. <code>root.Accept(size)</code> calls <code>size.VisitFolder(root)</code>, which does nothing.',
        'The iterator continues into the children: readme.md. <code>Accept</code> calls <code>VisitFile</code>, which adds 2 KB.',
        'It enters the photos folder, then beach.jpg (2048) and cat.png (900). Total: 2950 KB.',
        'Swap <code>DepthFirst</code> for <code>BreadthFirst</code> and the same visitor gets the same nodes in a different order, with no change to its code.'
      ],
      whenUse: [
        'You have a tree whose node types rarely change, and the list of operations keeps growing (reports, exports, validations).',
        'Different features need different traversal orders, or need to stop early.',
        'You want operations to be testable on their own, with a hand-built tree.'
      ],
      whenNot: [
        'New node types arrive often: every visitor would need changing. Use a virtual method per operation, or C# pattern matching with <code>switch</code> expressions.',
        'There is one operation: a recursive method on the Composite is clearer.',
        'The tree is tiny and fixed: LINQ over a flat list may be all you need.'
      ],
      mistakes: [
        '<b>Recursing inside the visitor and iterating outside.</b> Each node is then visited twice. Decide who owns traversal, and only let that one walk.',
        '<b>Exposing the children list.</b> Returning <code>List&lt;Node&gt;</code> lets clients modify the tree; return <code>IEnumerable&lt;Node&gt;</code> or a read-only view.',
        '<b>Modifying the tree while iterating.</b> Adding a child during a <code>foreach</code> throws <code>InvalidOperationException</code>. Collect changes, then apply them.',
        '<b>Type checks in the client.</b> If you see <code>if (node is FileNode f)</code> next to a visitor, the visitor is missing a method.'
      ],
      dotnet: [
        '<b>Roslyn</b> (the C# compiler): syntax nodes form a Composite, <code>DescendantNodes()</code> is the Iterator, and <code>CSharpSyntaxWalker</code> / <code>CSharpSyntaxRewriter</code> are Visitors. Analyzers you install from NuGet are written this way.',
        '<b>System.Linq.Expressions</b>: <code>Expression</code> trees are Composites and <code>ExpressionVisitor</code> is the Visitor (see the expression-trees combination).',
        '<b>System.Text.Json</b>: <code>JsonNode</code>, <code>JsonObject</code> and <code>JsonArray</code> form a Composite you can enumerate.',
        '<code>yield return</code> is the language\u2019s built-in Iterator pattern: the compiler writes the iterator class.'
      ],
      senior: `<p>Before reaching for Visitor, a senior developer checks which side of the "expression problem" the code is on: will we add more <em>types</em> or more <em>operations</em>? Visitor makes operations cheap and types expensive; virtual methods do the opposite; C# <code>switch</code> pattern matching sits in between. They also keep traversal out of the visitor whenever possible, because "how to walk" changes for performance reasons (lazy, parallel, early exit) far more often than "what to do".</p>`,
      related: ['composite', 'iterator', 'visitor', 'combo-expressions', 'uml-object']
    },
    build: {
      intro: '<p>Grow the design one pattern at a time. Watch FolderNode collect three roles.</p>',
      w: 880, h: 710, svg, code,
      steps: [
        { t: '<p><b>The common type.</b> <code>Node</code> has a name, children (none by default) and an abstract <code>Accept</code>. It already wears two hats: Composite component and Visitor element.</p>', tags: ['node'], k: ['node'] },
        { t: '<p><b>Composite.</b> <code>FileNode</code> is a leaf; <code>FolderNode</code> holds a list of nodes. <code>new FolderNode("root").Add(...)</code> builds the tree.</p>', tags: ['file', 'folder', 'agg', 'tree'], k: ['file', 'folder', 'agg', 'gen'] },
        { t: '<p><b>Iterator.</b> FolderNode creates traversals with <code>yield return</code>: depth-first recursion, and breadth-first with a queue. The compiler writes the iterator classes; the client just uses <code>foreach</code>.</p>', tags: ['iter', 'bfs'], k: ['iter', 'yield'] },
        { t: '<p><b>Visitor.</b> <code>INodeVisitor</code> has one method per node type. Each node\u2019s <code>Accept</code> calls the right one: double dispatch.</p>', tags: ['visitor', 'accept'], k: ['visitor', 'accept'] },
        { t: '<p><b>Operations as classes.</b> SizeVisitor adds sizes; LargeFilesVisitor collects big files. Neither walks the tree.</p>', tags: ['size', 'large'], k: ['size', 'large', 'real'] },
        { t: '<p><b>Glue.</b> The client loop combines a traversal with an operation. Depth-first + size, breadth-first + large files: any pair works.</p>', tags: ['drive'], k: ['client'] }
      ]
    },
    quiz: [
      { q: 'In this compound, who is responsible for the traversal order?', options: ['The visitor, in each Visit method', 'The iterator created by the folder', 'Each leaf, by calling its siblings', 'The client, by recursion'], answer: 1, explain: 'DepthFirst/BreadthFirst iterators own the order; visitors only handle one node at a time.' },
      { q: 'You must add a SymlinkNode type. What is the cost?', options: ['Only a new class; existing visitors pick it up as is', 'A new iterator and nothing else', 'A new class plus a Visit method on every visitor', 'A new visitor for the new type only'], answer: 2, explain: 'Visitor makes new element types expensive: every visitor needs VisitSymlink.' },
      { q: 'What does double dispatch achieve here?', options: ['Each node is visited once by each of two visitors', 'Visit is chosen by node type and visitor type', 'The iterator and the visitor run on two threads', 'The visitor checks each node type with a switch expression'], answer: 1, explain: 'Accept dispatches on the node, Visit on the visitor.' },
      { q: 'Which patterns are in this code?', code: 'foreach (var e in order.Lines.Where(l => l.Qty > 0))\n    e.Accept(new TaxVisitor(rate));', options: ['Iterator and Visitor', 'Composite and Decorator', 'Observer and Visitor', 'Strategy only'], answer: 0, explain: 'The LINQ query is an iterator; Accept with a TaxVisitor is Visitor.' },
      { q: 'A visitor recurses into folder children, and the client also loops with DepthFirst(). What happens?', options: ['Nothing unusual', 'Nodes are visited more than once', 'It throws immediately', 'The iterator becomes breadth-first'], answer: 1, explain: 'Two parties traverse. Pick one owner of traversal.' },
      { q: 'Which .NET API is a Composite + Iterator + Visitor compound?', options: ['System.IO.Directory with EnumerateFiles', 'Roslyn syntax trees with CSharpSyntaxWalker', 'XmlReader reading forward only', 'LINQ to Objects with SelectMany'], answer: 1, explain: 'Syntax nodes are a Composite, DescendantNodes iterates, CSharpSyntaxWalker visits.' }
    ]
  });
})();
