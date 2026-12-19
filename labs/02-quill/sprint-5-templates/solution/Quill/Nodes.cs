namespace Quill;

// Sprint 1: the document is a tree. Composite: a Section is a Node that contains Nodes,
// so "word count" (and every later operation) works the same on one paragraph or a whole book.
public abstract class Node
{
    // Sprint 5: every node has an identity. A clone is a new node, so it gets a new one.
    public Guid Id { get; } = Guid.NewGuid();

    public Section? Parent { get; internal set; }

    // Prototype: a detached deep copy (no parent, new ids, no shared children).
    public abstract Node DeepClone();

    public abstract int WordCount();

    // Sprint 2: double dispatch. The node knows its own type and calls the matching Visit method.
    public abstract T Accept<T>(INodeVisitor<T> visitor);

    // Sprint 3: iterators. Lazy (yield), and with an explicit stack instead of recursion,
    // so a 100,000-level document cannot overflow the call stack.
    public IEnumerable<Node> DepthFirst()
    {
        var pending = new Stack<Node>();
        pending.Push(this);
        while (pending.Count > 0)
        {
            var node = pending.Pop();
            yield return node;
            if (node is Section section)
                for (var i = section.Children.Count - 1; i >= 0; i--) // reversed, so the first child comes out first
                    pending.Push(section.Children[i]);
        }
    }

    public IEnumerable<Node> BreadthFirst()
    {
        var pending = new Queue<Node>();
        pending.Enqueue(this);
        while (pending.Count > 0)
        {
            var node = pending.Dequeue();
            yield return node;
            if (node is Section section)
                foreach (var child in section.Children) pending.Enqueue(child);
        }
    }

    // Nearest first: parent, grandparent, ... up to the document.
    public IEnumerable<Section> Ancestors()
    {
        for (var p = Parent; p is not null; p = p.Parent)
            yield return p;
    }
}

public sealed class Paragraph(string text) : Node
{
    public string Text { get; set; } = text;

    public override int WordCount() => Words.Count(Text);
    public override T Accept<T>(INodeVisitor<T> visitor) => visitor.VisitParagraph(this);
    public override Paragraph DeepClone() => new(Text); // covariant return: no cast for callers
}

public sealed class Image(string alt, string url) : Node
{
    public string Alt { get; set; } = alt;
    public string Url { get; set; } = url;

    public override int WordCount() => 0;
    public override T Accept<T>(INodeVisitor<T> visitor) => visitor.VisitImage(this);
    public override Image DeepClone() => new(Alt, Url);
}

public class Section : Node
{
    private readonly List<Node> _children = new();

    public Section(string title, int level)
    {
        if (level < 0) throw new ArgumentOutOfRangeException(nameof(level));
        Title = title;
        Level = level;
    }

    public string Title { get; set; }
    public int Level { get; }
    public IReadOnlyList<Node> Children => _children;

    public void Add(Node child) => Insert(_children.Count, child);

    // The tree protects its own shape: a node has at most one parent, and no cycles.
    public void Insert(int index, Node child)
    {
        if (child.Parent is not null)
            throw new InvalidOperationException("The node already belongs to a section. Remove it first.");
        if (child is Section section && IsInside(section))
            throw new InvalidOperationException("A section cannot contain itself.");

        _children.Insert(index, child);
        child.Parent = this;
    }

    public bool Remove(Node child)
    {
        if (!_children.Remove(child)) return false;
        child.Parent = null;
        return true;
    }

    public int IndexOf(Node child) => _children.IndexOf(child);

    public override int WordCount() => Words.Count(Title) + _children.Sum(c => c.WordCount());
    public override T Accept<T>(INodeVisitor<T> visitor) => visitor.VisitSection(this);

    public override Section DeepClone() => CopyChildrenInto(new Section(Title, Level));

    // Each child clones itself: the copy is as deep as the tree, whatever node types it holds.
    protected TSection CopyChildrenInto<TSection>(TSection copy) where TSection : Section
    {
        foreach (var child in _children) copy.Add(child.DeepClone());
        return copy;
    }

    private bool IsInside(Section candidate)
    {
        for (Section? s = this; s is not null; s = s.Parent)
            if (ReferenceEquals(s, candidate)) return true;
        return false;
    }
}

// The root: a section without a title, at level 0.
public sealed class Document() : Section("", 0)
{
    public override T Accept<T>(INodeVisitor<T> visitor) => visitor.VisitDocument(this);
    public override Document DeepClone() => CopyChildrenInto(new Document());
}

internal static class Words
{
    public static int Count(string text) => text.Split(' ', StringSplitOptions.RemoveEmptyEntries).Length;
}
