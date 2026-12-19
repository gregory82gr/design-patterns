namespace Quill;

// The old public API, now a thin facade: each operation is a visitor.
public class DocumentTool
{
    private readonly Document _document;

    public DocumentTool(string text) => _document = DocumentParser.Parse(text);

    public Document Document => _document;

    public string ToHtml() => HtmlExporter.Export(_document);

    public int WordCount() => _document.WordCount();

    public List<string> Outline() => _document.Accept(new OutlineVisitor()).ToList();

    public void ReplaceAll(string find, string replacement) => _document.Accept(new ReplaceTextVisitor(find, replacement));
}

// A visitor used for its side effect. It returns a dummy value because the interface is generic.
internal sealed class ReplaceTextVisitor(string find, string replacement) : INodeVisitor<bool>
{
    public bool VisitDocument(Document document) => VisitSection(document);
    public bool VisitSection(Section section)
    {
        section.Title = section.Title.Replace(find, replacement);
        foreach (var child in section.Children) child.Accept(this);
        return true;
    }
    public bool VisitParagraph(Paragraph paragraph) { paragraph.Text = paragraph.Text.Replace(find, replacement); return true; }
    public bool VisitImage(Image image) => true;
}
