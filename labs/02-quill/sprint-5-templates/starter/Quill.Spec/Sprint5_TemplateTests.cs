using Quill;
using Xunit;

namespace Quill.Tests;

// Sprint 5: templates and "duplicate section".
public class Sprint5_TemplateTests
{
    private static Section Meeting() => (Section)DocumentParser.Parse("# Meeting with {{customer}}\n## Agenda\nWelcome {{customer}}.\n![logo](logo.png)").Children[0];

    [Fact]
    public void A_clone_is_deep_no_node_is_shared()
    {
        var original = Meeting();
        var copy = original.DeepClone();

        var a = original.DepthFirst().ToList();
        var b = copy.DepthFirst().ToList();

        Assert.Equal(a.Count, b.Count);
        Assert.All(a.Zip(b), pair => Assert.NotSame(pair.First, pair.Second));
        Assert.Equal(MarkdownExporter.Export(original), MarkdownExporter.Export(copy));
    }

    [Fact]
    public void Changing_the_clone_does_not_change_the_original()
    {
        var original = Meeting();
        var copy = original.DeepClone();

        ((Section)copy.Children[0]).Add(new Paragraph("only in the copy"));
        copy.Title = "Changed";

        Assert.Equal("Meeting with {{customer}}", original.Title);
        Assert.DoesNotContain(original.DepthFirst(), n => n is Paragraph { Text: "only in the copy" });
    }

    [Fact]
    public void Clones_get_new_ids_and_no_parent()
    {
        var doc = DocumentParser.Parse("# S\ntext");
        var s = (Section)doc.Children[0];

        var copy = s.DeepClone();

        Assert.Null(copy.Parent);
        Assert.NotEqual(s.Id, copy.Id);
        Assert.Empty(s.DepthFirst().Select(n => n.Id).Intersect(copy.DepthFirst().Select(n => n.Id)));
    }

    [Fact]
    public void A_clone_can_be_added_next_to_its_original()
    {
        var doc = DocumentParser.Parse("# S\ntext");
        var s = (Section)doc.Children[0];

        doc.Add(s.DeepClone()); // would throw "already belongs to a section" if the parent were copied

        Assert.Equal("# S\ntext\n# S\ntext", MarkdownExporter.Export(doc));
    }

    [Fact]
    public void Clone_keeps_the_static_type()
    {
        Document doc = DocumentParser.Parse("x").DeepClone();
        Paragraph p = new Paragraph("y").DeepClone();
        Assert.Equal("x", ((Paragraph)doc.Children[0]).Text);
        Assert.Equal("y", p.Text);
    }

    [Fact]
    public void Templates_fill_placeholders_in_the_copy_only()
    {
        var library = new TemplateLibrary();
        library.Register("meeting", Meeting());

        var forAcme = library.Create("Meeting", new Dictionary<string, string> { ["customer"] = "ACME" });
        var plain = library.Create("meeting");

        Assert.Equal("# Meeting with ACME\n## Agenda\nWelcome ACME.\n![logo](logo.png)", MarkdownExporter.Export(forAcme));
        Assert.Equal("Meeting with {{customer}}", plain.Title);
    }

    [Fact]
    public void The_library_keeps_its_own_copy_of_the_prototype()
    {
        var library = new TemplateLibrary();
        var source = Meeting();
        library.Register("meeting", source);

        source.Title = "Edited after registering";

        Assert.Equal("Meeting with {{customer}}", library.Create("meeting").Title);
    }

    [Fact]
    public void Each_created_section_is_independent()
    {
        var library = new TemplateLibrary();
        library.Register("meeting", Meeting());

        var first = library.Create("meeting");
        var second = library.Create("meeting");
        first.Title = "first";

        Assert.Equal("Meeting with {{customer}}", second.Title);
    }

    [Fact]
    public void Unknown_templates_are_reported_by_name()
    {
        var ex = Assert.Throws<KeyNotFoundException>(() => new TemplateLibrary().Create("invoice"));
        Assert.Contains("invoice", ex.Message);
    }

    [Fact]
    public void Inserting_a_template_is_an_undoable_command()
    {
        var library = new TemplateLibrary();
        library.Register("meeting", Meeting());
        var doc = DocumentParser.Parse("# Notes");
        var editor = new Editor(doc);

        editor.Execute(new InsertNode(doc, 1, library.Create("meeting", new Dictionary<string, string> { ["customer"] = "Zeta" })));
        Assert.Equal(2, doc.Children.Count);

        editor.Undo();
        Assert.Equal("# Notes", MarkdownExporter.Export(doc));
    }

    [Fact]
    public void Duplicating_a_whole_document_copies_everything()
    {
        var doc = DocumentParser.Parse("intro\n# A\n## B\n![i](u)");
        var copy = doc.DeepClone();
        Assert.Equal(MarkdownExporter.Export(doc), MarkdownExporter.Export(copy));
        Assert.Equal(StatsVisitor.Of(doc), StatsVisitor.Of(copy));
    }
}
