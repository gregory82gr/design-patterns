using Quill;
using Xunit;

namespace Quill.Tests;

// Sprint 1: the document becomes a tree of nodes.
public class Sprint1_TreeTests
{
    [Fact]
    public void Headings_open_sections_and_content_goes_into_the_open_section()
    {
        var doc = DocumentParser.Parse("# Intro\nHello there.\n![logo](logo.png)");

        var intro = Assert.IsType<Section>(Assert.Single(doc.Children));
        Assert.Equal("Intro", intro.Title);
        Assert.Equal(1, intro.Level);
        Assert.Equal("Hello there.", Assert.IsType<Paragraph>(intro.Children[0]).Text);
        var image = Assert.IsType<Image>(intro.Children[1]);
        Assert.Equal(("logo", "logo.png"), (image.Alt, image.Url));
    }

    [Fact]
    public void Deeper_headings_nest_and_same_level_headings_are_siblings()
    {
        var doc = DocumentParser.Parse("# A\n## A1\n## A2\n### A2x\n# B");

        Assert.Equal(new[] { "A", "B" }, doc.Children.OfType<Section>().Select(s => s.Title));
        var a = (Section)doc.Children[0];
        Assert.Equal(new[] { "A1", "A2" }, a.Children.OfType<Section>().Select(s => s.Title));
        var a2 = (Section)a.Children[1];
        Assert.Equal("A2x", ((Section)a2.Children.Single()).Title);
    }

    [Fact]
    public void A_heading_can_skip_levels()
    {
        var doc = DocumentParser.Parse("# A\n### deep\ntext\n## B");
        var a = (Section)doc.Children.Single();
        Assert.Equal(new[] { "deep", "B" }, a.Children.OfType<Section>().Select(s => s.Title));
    }

    [Fact]
    public void Content_before_the_first_heading_belongs_to_the_document()
    {
        var doc = DocumentParser.Parse("Preface.\n# One");
        Assert.IsType<Paragraph>(doc.Children[0]);
        Assert.Equal(0, doc.Level);
        Assert.Equal("", doc.Title);
    }

    [Fact]
    public void Word_count_works_on_any_node()
    {
        var doc = DocumentParser.Parse("# Big title here\nOne two.\n## Sub\nThree four five.\n![x](y)");
        var top = (Section)doc.Children[0];
        var sub = (Section)top.Children[1];

        Assert.Equal(2, top.Children[0].WordCount());
        Assert.Equal(4, sub.WordCount());
        Assert.Equal(9, top.WordCount());
        Assert.Equal(9, doc.WordCount());
    }

    [Fact]
    public void Adding_a_node_sets_its_parent_and_removing_clears_it()
    {
        var section = new Section("S", 1);
        var p = new Paragraph("text");

        section.Add(p);
        Assert.Same(section, p.Parent);

        Assert.True(section.Remove(p));
        Assert.Null(p.Parent);
        Assert.False(section.Remove(p));
    }

    [Fact]
    public void Insert_puts_the_node_at_the_given_position()
    {
        var s = new Section("S", 1);
        s.Add(new Paragraph("a"));
        s.Add(new Paragraph("c"));
        s.Insert(1, new Paragraph("b"));
        Assert.Equal("a b c", string.Join(' ', s.Children.Cast<Paragraph>().Select(p => p.Text)));
        Assert.Equal(1, s.IndexOf(s.Children[1]));
    }

    [Fact]
    public void A_node_cannot_have_two_parents()
    {
        var a = new Section("A", 1);
        var b = new Section("B", 1);
        var p = new Paragraph("shared?");
        a.Add(p);

        Assert.Throws<InvalidOperationException>(() => b.Add(p));
        Assert.Empty(b.Children);
    }

    [Fact]
    public void A_section_cannot_contain_itself_directly_or_indirectly()
    {
        var outer = new Section("outer", 1);
        var inner = new Section("inner", 2);
        outer.Add(inner);

        Assert.Throws<InvalidOperationException>(() => outer.Add(outer));
        Assert.Throws<InvalidOperationException>(() => inner.Add(outer)); // outer is above inner
        Assert.Single(outer.Children);
    }

    [Fact]
    public void The_old_tool_runs_on_the_tree()
    {
        var tool = new DocumentTool("# T\nx y");
        Assert.Equal(3, tool.Document.WordCount());
    }
}
