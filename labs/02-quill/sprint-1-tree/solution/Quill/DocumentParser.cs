namespace Quill;

// The markup rules, in one place.
public static class Markup
{
    public static bool TryHeading(string line, out int level, out string title)
    {
        level = line.TakeWhile(c => c == '#').Count();
        title = level > 0 ? line[level..].Trim() : "";
        return level > 0;
    }

    public static bool TryImage(string line, out string alt, out string url)
    {
        alt = url = "";
        var middle = line.IndexOf("](", StringComparison.Ordinal);
        if (!line.StartsWith("![") || middle < 0 || !line.EndsWith(')')) return false;
        alt = line[2..middle];
        url = line[(middle + 2)..^1];
        return true;
    }
}

// Lines in, tree out. A stack holds the chain of open sections.
public static class DocumentParser
{
    public static Document Parse(string text)
    {
        var document = new Document();
        var open = new Stack<Section>();
        open.Push(document);

        foreach (var raw in text.Replace("\r\n", "\n").Split('\n'))
        {
            var line = raw.Trim();
            if (line.Length == 0) continue;

            if (Markup.TryHeading(line, out var level, out var title))
            {
                while (open.Peek().Level >= level) open.Pop(); // close sections at the same or a deeper level
                var section = new Section(title, level);
                open.Peek().Add(section);
                open.Push(section);
            }
            else if (Markup.TryImage(line, out var alt, out var url))
                open.Peek().Add(new Image(alt, url));
            else
                open.Peek().Add(new Paragraph(line));
        }
        return document;
    }
}
