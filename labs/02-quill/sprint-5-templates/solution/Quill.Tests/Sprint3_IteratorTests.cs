using Quill;
using Xunit;

namespace Quill.Tests;

// Sprint 3: search, table of contents, and the 300-page manual from the legal team.
public class Sprint3_IteratorTests
{
    private static readonly Document Doc = DocumentParser.Parse("p0\n# A\np1\n## A1\np2\n## A2\n# B\n![i](u)");

    private static string Name(Node n) => n switch
    {
        Document => "doc",
        Section s => s.Title,
        Paragraph p => p.Text,
        Image i => i.Alt,
        _ => "?"
    };

    [Fact]
    public void Depth_first_visits_a_node_before_its_children_in_order()
    {
        Assert.Equal("doc p0 A p1 A1 p2 A2 B i", string.Join(' ', Doc.DepthFirst().Select(Name)));
    }

    [Fact]
    public void Breadth_first_visits_level_by_level()
    {
        Assert.Equal("doc p0 A B p1 A1 A2 i p2", string.Join(' ', Doc.BreadthFirst().Select(Name)));
    }

    [Fact]
    public void Traversal_can_start_at_any_node()
    {
        var a = (Section)Doc.Children[1];
        Assert.Equal("A p1 A1 p2 A2", string.Join(' ', a.DepthFirst().Select(Name)));
    }

    [Fact]
    public void Traversals_are_lazy()
    {
        var doc = DocumentParser.Parse("# S");
        var all = doc.DepthFirst(); // nothing has run yet

        ((Section)doc.Children[0]).Add(new Paragraph("added later"));

        Assert.Contains(all, n => n is Paragraph { Text: "added later" });
    }

    [Fact]
    public void Linq_queries_replace_hand_written_searches()
    {
        var longParagraphs = DocumentParser.Parse("# S\nshort\nthis one is long\n## T\nalso quite long text")
            .DepthFirst().OfType<Paragraph>().Where(p => p.WordCount() > 3).Select(p => p.Text);

        Assert.Equal(new[] { "this one is long", "also quite long text" }, longParagraphs);
    }

    [Fact]
    public void Ancestors_go_from_the_parent_up_to_the_document()
    {
        var p2 = Doc.DepthFirst().OfType<Paragraph>().Single(p => p.Text == "p2");
        Assert.Equal(new[] { "A1", "A", "doc" }, p2.Ancestors().Select(Name));
    }

    [Fact]
    public void Table_of_contents_numbers_sections_by_nesting()
    {
        var doc = DocumentParser.Parse("# Intro\n## Why\n## How\n### Detail\n# Design\n### Skipped a level");

        var toc = TableOfContents.For(doc).Select(e => $"{e.Number} {e.Title}");

        Assert.Equal(new[] { "1 Intro", "1.1 Why", "1.2 How", "1.2.1 Detail", "2 Design", "2.1 Skipped a level" }, toc);
    }

    [Fact]
    public void Table_of_contents_entries_point_to_their_sections()
    {
        var entry = TableOfContents.For(Doc).Single(e => e.Number == "1.2");
        Assert.Equal("A2", entry.Section.Title);
    }

    [Fact]
    public void A_very_deep_document_does_not_overflow_the_stack()
    {
        // Built from the bottom up: each Add checks for cycles by walking up from the parent,
        // and a parent without a parent makes that check instant.
        const int depth = 100_000;
        Node current = new Paragraph("bottom");
        for (var level = depth; level >= 1; level--)
        {
            var section = new Section("s" + level, Math.Min(level, 6));
            section.Add(current);
            current = section;
        }
        var document = new Document();
        document.Add(current);

        Assert.Equal(depth + 2, document.DepthFirst().Count());
        Assert.Equal(depth + 1, document.DepthFirst().OfType<Paragraph>().Single().Ancestors().Count());
    }
}
