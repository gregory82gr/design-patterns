using Quill;
using Xunit;

namespace Quill.Tests;

// Sprint 2: new export formats every month, and the nodes must not change each time.
public class Sprint2_VisitorTests
{
    private const string Text = "Intro line.\n# Title\nFirst.\n![a](b.png)\n## Sub\nSecond para here.\n# Next";

    [Fact]
    public void Html_export_is_a_visitor()
    {
        var doc = DocumentParser.Parse("# T\nx");
        Assert.Equal("<h1>T</h1>\n<p>x</p>\n", doc.Accept(new HtmlExporter()));
    }

    [Fact]
    public void Html_export_escapes_special_characters()
    {
        var doc = DocumentParser.Parse("# Fish & Chips\nUse <b> & \"quotes\".\n![a \"b\"](x.png?a=1&b=2)");

        Assert.Equal(
            "<h1>Fish &amp; Chips</h1>\n" +
            "<p>Use &lt;b&gt; &amp; &quot;quotes&quot;.</p>\n" +
            "<img alt=\"a &quot;b&quot;\" src=\"x.png?a=1&amp;b=2\">\n", HtmlExporter.Export(doc));
    }

    [Fact]
    public void Markdown_export_round_trips()
    {
        var doc = DocumentParser.Parse(Text);
        Assert.Equal(Text, MarkdownExporter.Export(doc));
    }

    [Fact]
    public void Markdown_export_of_a_built_tree_parses_back_to_the_same_shape()
    {
        var doc = new Document();
        var s = new Section("Built", 1);
        s.Add(new Paragraph("by hand"));
        doc.Add(s);

        var again = DocumentParser.Parse(MarkdownExporter.Export(doc));

        Assert.Equal(HtmlExporter.Export(doc), HtmlExporter.Export(again));
    }

    [Fact]
    public void Stats_are_combined_from_the_children()
    {
        var stats = StatsVisitor.Of(DocumentParser.Parse(Text));
        Assert.Equal(new DocumentStats(Words: 9, Paragraphs: 3, Images: 1, Sections: 3, Depth: 2), stats);
    }

    [Fact]
    public void Stats_work_on_a_single_node()
    {
        Assert.Equal(new DocumentStats(2, 1, 0, 0, 0), StatsVisitor.Of(new Paragraph("two words")));
    }

    // A visitor the nodes have never heard of.
    private sealed class ImageUrls : INodeVisitor<IEnumerable<string>>
    {
        public IEnumerable<string> VisitDocument(Document d) => VisitSection(d);
        public IEnumerable<string> VisitSection(Section s) => s.Children.SelectMany(c => c.Accept(this));
        public IEnumerable<string> VisitParagraph(Paragraph p) => Array.Empty<string>();
        public IEnumerable<string> VisitImage(Image i) => new[] { i.Url };
    }

    [Fact]
    public void A_new_operation_needs_no_change_to_the_nodes()
    {
        var doc = DocumentParser.Parse("![a](1.png)\n# S\n![b](2.png)\n## T\n![c](3.png)");
        Assert.Equal(new[] { "1.png", "2.png", "3.png" }, doc.Accept(new ImageUrls()));
    }

    private sealed class WhoAmI : INodeVisitor<string>
    {
        public string VisitDocument(Document d) => "document";
        public string VisitSection(Section s) => "section";
        public string VisitParagraph(Paragraph p) => "paragraph";
        public string VisitImage(Image i) => "image";
    }

    [Fact]
    public void Double_dispatch_picks_the_method_for_the_runtime_type()
    {
        Node n1 = new Document(), n2 = new Section("s", 1), n3 = new Paragraph("p"), n4 = new Image("a", "u");
        var who = new WhoAmI();
        Assert.Equal(new[] { "document", "section", "paragraph", "image" }, new[] { n1, n2, n3, n4 }.Select(n => n.Accept(who)));
    }

    [Fact]
    public void The_old_outline_now_comes_from_a_visitor()
    {
        Assert.Equal(new[] { "Title", "  Sub", "Next" }, DocumentParser.Parse(Text).Accept(new OutlineVisitor()));
    }
}
