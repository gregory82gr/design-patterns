namespace Quill;

// Sprint 4: the Memento. Opaque to everyone except the Document that made it:
// no public members, and the captured texts are copied, so later edits cannot change it.
public sealed class TextSnapshot
{
    internal TextSnapshot(IReadOnlyList<(Node Node, string Text)> texts) => Texts = texts;
    internal IReadOnlyList<(Node Node, string Text)> Texts { get; }
}

public static class DocumentSnapshots
{
    // Originator: capture every paragraph text and section title under a node.
    public static TextSnapshot SaveTexts(this Section root) =>
        new(root.DepthFirst()
            .Select(n => n switch
            {
                Paragraph p => (Node: (Node)p, Text: p.Text),
                Section s => (Node: s, Text: s.Title),
                _ => (Node: n, Text: (string?)null)
            })
            .Where(x => x.Text is not null)
            .Select(x => (x.Node, x.Text!))
            .ToList());

    public static void RestoreTexts(this Section root, TextSnapshot snapshot)
    {
        foreach (var (node, text) in snapshot.Texts)
        {
            if (node is Paragraph p) p.Text = text;
            else if (node is Section s) s.Title = text;
        }
    }
}
