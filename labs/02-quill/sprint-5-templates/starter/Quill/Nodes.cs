namespace Quill;

// Sprint 1: the document is a tree. Composite: a Section is a Node that contains Nodes,
// so "word count" (and every later operation) works the same on one paragraph or a whole book.
public abstract class Node
{
    public Section? Parent { get; internal set; }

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
}

public sealed class Image(string alt, string url) : Node
{
    public string Alt { get; set; } = alt;
    public string Url { get; set; } = url;

    public override int WordCount() => 0;
    public override T Accept<T>(INodeVisitor<T> visitor) => visitor.VisitImage(this);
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
}

internal static class Words
{
    public static int Count(string text) => text.Split(' ', StringSplitOptions.RemoveEmptyEntries).Length;
}
