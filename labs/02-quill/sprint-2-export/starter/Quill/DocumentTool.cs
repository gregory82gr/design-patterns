using System.Text;

namespace Quill;

// The old public API, now a facade over the tree. Each method still walks the tree
// in its own way, with its own type checks: sprint 2 fixes that.
public class DocumentTool
{
    private readonly Document _document;

    public DocumentTool(string text) => _document = DocumentParser.Parse(text);

    public Document Document => _document;

    public string ToHtml()
    {
        var sb = new StringBuilder();
        Html(_document, sb);
        return sb.ToString();
    }

    private static void Html(Node node, StringBuilder sb)
    {
        switch (node)
        {
            case Paragraph p: sb.Append($"<p>{p.Text}</p>\n"); break;
            case Image i: sb.Append($"<img alt=\"{i.Alt}\" src=\"{i.Url}\">\n"); break;
            case Section s:
                if (s is not Quill.Document) sb.Append($"<h{s.Level}>{s.Title}</h{s.Level}>\n");
                foreach (var child in s.Children) Html(child, sb);
                break;
        }
    }

    public int WordCount() => _document.WordCount();

    public List<string> Outline()
    {
        var result = new List<string>();
        Outline(_document, result);
        return result;
    }

    private static void Outline(Section section, List<string> result)
    {
        foreach (var child in section.Children.OfType<Section>())
        {
            result.Add(new string(' ', (child.Level - 1) * 2) + child.Title);
            Outline(child, result);
        }
    }

    public void ReplaceAll(string find, string replacement) => Replace(_document, find, replacement);

    private static void Replace(Node node, string find, string replacement)
    {
        if (node is Paragraph p) p.Text = p.Text.Replace(find, replacement);
        if (node is Section s)
        {
            s.Title = s.Title.Replace(find, replacement);
            foreach (var child in s.Children) Replace(child, find, replacement);
        }
    }
}
