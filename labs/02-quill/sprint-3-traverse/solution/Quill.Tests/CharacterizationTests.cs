using Quill;
using Xunit;

namespace Quill.Tests;

// Characterization tests: what DocumentTool does today. They must stay green in every sprint.
public class CharacterizationTests
{
    internal const string Sample = """
        Draft, do not share.
        # Introduction
        Patterns are a vocabulary.
        ## Why now
        Because the code grew.
        ![diagram](img/overview.png)
        # Design
        Small objects, clear roles.
        ### Detail
        A deep heading.
        """;

    [Fact]
    public void Html_export_is_flat_one_element_per_line()
    {
        var html = new DocumentTool(Sample).ToHtml();

        Assert.Equal(
            "<p>Draft, do not share.</p>\n" +
            "<h1>Introduction</h1>\n" +
            "<p>Patterns are a vocabulary.</p>\n" +
            "<h2>Why now</h2>\n" +
            "<p>Because the code grew.</p>\n" +
            "<img alt=\"diagram\" src=\"img/overview.png\">\n" +
            "<h1>Design</h1>\n" +
            "<p>Small objects, clear roles.</p>\n" +
            "<h3>Detail</h3>\n" +
            "<p>A deep heading.</p>\n", html);
    }

    [Fact]
    public void Word_count_includes_headings_but_not_images()
    {
        Assert.Equal(24, new DocumentTool(Sample).WordCount());
    }

    [Fact]
    public void Outline_indents_two_spaces_per_level()
    {
        Assert.Equal(new[] { "Introduction", "  Why now", "Design", "    Detail" }, new DocumentTool(Sample).Outline());
    }

    [Fact]
    public void Replace_all_changes_headings_and_paragraphs_but_not_images()
    {
        var tool = new DocumentTool("# Cats\nI like cats.\n![cats](cats.png)");

        tool.ReplaceAll("cats", "dogs");

        Assert.Equal("<h1>Cats</h1>\n<p>I like dogs.</p>\n<img alt=\"cats\" src=\"cats.png\">\n", tool.ToHtml());
    }

    [Fact]
    public void Blank_lines_and_windows_line_endings_are_ignored()
    {
        Assert.Equal("<h1>A</h1>\n<p>b</p>\n", new DocumentTool("# A\r\n\r\n   \r\nb").ToHtml());
    }
}
