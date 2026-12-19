using System.Net;
using System.Text;

namespace Quill;

// One method per node type. A new operation is a new visitor; the nodes never change.
public interface INodeVisitor<out T>
{
    T VisitDocument(Document document);
    T VisitSection(Section section);
    T VisitParagraph(Paragraph paragraph);
    T VisitImage(Image image);
}

// Flat HTML, one element per line, with proper escaping.
public sealed class HtmlExporter : INodeVisitor<string>
{
    public static string Export(Node node) => node.Accept(new HtmlExporter());

    public string VisitDocument(Document document) => Children(document);
    public string VisitSection(Section section) =>
        $"<h{section.Level}>{WebUtility.HtmlEncode(section.Title)}</h{section.Level}>\n" + Children(section);
    public string VisitParagraph(Paragraph paragraph) => $"<p>{WebUtility.HtmlEncode(paragraph.Text)}</p>\n";
    public string VisitImage(Image image) =>
        $"<img alt=\"{WebUtility.HtmlEncode(image.Alt)}\" src=\"{WebUtility.HtmlEncode(image.Url)}\">\n";

    private string Children(Section section) => string.Concat(section.Children.Select(c => c.Accept(this)));
}

// Back to Quill markup: Parse(Export(doc)) gives the same tree.
public sealed class MarkdownExporter : INodeVisitor<string>
{
    public static string Export(Node node) => node.Accept(new MarkdownExporter()).TrimEnd('\n');

    public string VisitDocument(Document document) => Children(document);
    public string VisitSection(Section section) => new string('#', section.Level) + " " + section.Title + "\n" + Children(section);
    public string VisitParagraph(Paragraph paragraph) => paragraph.Text + "\n";
    public string VisitImage(Image image) => $"![{image.Alt}]({image.Url})\n";

    private string Children(Section section) => string.Concat(section.Children.Select(c => c.Accept(this)));
}

public sealed record DocumentStats(int Words, int Paragraphs, int Images, int Sections, int Depth)
{
    public static readonly DocumentStats Empty = new(0, 0, 0, 0, 0);

    public DocumentStats Plus(DocumentStats other) => new(
        Words + other.Words, Paragraphs + other.Paragraphs, Images + other.Images,
        Sections + other.Sections, Math.Max(Depth, other.Depth));
}

// A visitor that returns a value combined from the children's values.
public sealed class StatsVisitor : INodeVisitor<DocumentStats>
{
    public static DocumentStats Of(Node node) => node.Accept(new StatsVisitor());

    public DocumentStats VisitDocument(Document document) => Children(document);

    public DocumentStats VisitSection(Section section)
    {
        var inside = Children(section);
        return inside with
        {
            Words = inside.Words + Words.Count(section.Title),
            Sections = inside.Sections + 1,
            Depth = inside.Depth + 1
        };
    }

    public DocumentStats VisitParagraph(Paragraph paragraph) => DocumentStats.Empty with { Words = Words.Count(paragraph.Text), Paragraphs = 1 };
    public DocumentStats VisitImage(Image image) => DocumentStats.Empty with { Images = 1 };

    private DocumentStats Children(Section section) =>
        section.Children.Select(c => c.Accept(this)).Aggregate(DocumentStats.Empty, (a, b) => a.Plus(b));
}

// The outline as a visitor: sections produce lines, everything else produces nothing.
public sealed class OutlineVisitor : INodeVisitor<IEnumerable<string>>
{
    public IEnumerable<string> VisitDocument(Document document) => document.Children.SelectMany(c => c.Accept(this));
    public IEnumerable<string> VisitSection(Section section) =>
        section.Children.SelectMany(c => c.Accept(this)).Prepend(new string(' ', (section.Level - 1) * 2) + section.Title);
    public IEnumerable<string> VisitParagraph(Paragraph paragraph) => Enumerable.Empty<string>();
    public IEnumerable<string> VisitImage(Image image) => Enumerable.Empty<string>();
}
