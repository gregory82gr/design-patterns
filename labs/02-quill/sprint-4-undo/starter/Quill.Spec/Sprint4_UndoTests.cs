using Quill;
using Xunit;

namespace Quill.Tests;

// Sprint 4: undo and redo for every edit.
public class Sprint4_UndoTests
{
    private static (Editor Editor, Section Intro) Setup()
    {
        var doc = DocumentParser.Parse("# Intro\nfirst\nsecond\n# End");
        return (new Editor(doc), (Section)doc.Children[0]);
    }

    private static string Md(Editor e) => MarkdownExporter.Export(e.Document);

    [Fact]
    public void Insert_can_be_undone_and_redone()
    {
        var (editor, intro) = Setup();

        editor.Execute(new InsertNode(intro, 1, new Paragraph("inserted")));
        Assert.Equal("# Intro\nfirst\ninserted\nsecond\n# End", Md(editor));

        Assert.True(editor.Undo());
        Assert.Equal("# Intro\nfirst\nsecond\n# End", Md(editor));

        Assert.True(editor.Redo());
        Assert.Equal("# Intro\nfirst\ninserted\nsecond\n# End", Md(editor));
    }

    [Fact]
    public void Undoing_a_delete_puts_the_node_back_at_the_same_position()
    {
        var (editor, intro) = Setup();
        var first = intro.Children[0];

        editor.Execute(new RemoveNode(first));
        Assert.Null(first.Parent);

        editor.Undo();
        Assert.Same(first, intro.Children[0]);
        Assert.Same(intro, first.Parent);
    }

    [Fact]
    public void Deleting_a_whole_section_restores_its_whole_subtree()
    {
        var doc = DocumentParser.Parse("# A\n## A1\ntext\n# B");
        var editor = new Editor(doc);

        editor.Execute(new RemoveNode(doc.Children[0]));
        Assert.Equal("# B", Md(editor));

        editor.Undo();
        Assert.Equal("# A\n## A1\ntext\n# B", Md(editor));
    }

    [Fact]
    public void A_new_command_clears_the_redo_history()
    {
        var (editor, intro) = Setup();
        editor.Execute(new InsertNode(intro, 0, new Paragraph("x")));
        editor.Undo();
        Assert.True(editor.CanRedo);

        editor.Execute(new InsertNode(intro, 0, new Paragraph("y")));

        Assert.False(editor.CanRedo);
        Assert.False(editor.Redo());
    }

    [Fact]
    public void Undo_with_nothing_to_undo_does_nothing()
    {
        var (editor, _) = Setup();
        Assert.False(editor.CanUndo);
        Assert.False(editor.Undo());
        Assert.Null(editor.UndoLabel);
    }

    [Fact]
    public void Consecutive_typing_in_one_paragraph_is_one_undo_step()
    {
        var (editor, intro) = Setup();
        var p = (Paragraph)intro.Children[0];

        editor.Execute(new EditText(p, "f"));
        editor.Execute(new EditText(p, "fi"));
        editor.Execute(new EditText(p, "fix"));
        Assert.Equal("Undo Typing", editor.UndoLabel);

        editor.Undo();

        Assert.Equal("first", p.Text);
        Assert.False(editor.CanUndo);
    }

    [Fact]
    public void Typing_in_another_paragraph_starts_a_new_step()
    {
        var (editor, intro) = Setup();
        var p1 = (Paragraph)intro.Children[0];
        var p2 = (Paragraph)intro.Children[1];

        editor.Execute(new EditText(p1, "ONE"));
        editor.Execute(new EditText(p2, "TWO"));
        editor.Undo();

        Assert.Equal(("ONE", "second"), (p1.Text, p2.Text));
    }

    [Fact]
    public void Replace_all_is_undone_with_a_snapshot()
    {
        var doc = DocumentParser.Parse("# cat facts\na cat\n## more cat\ncat cat");
        var editor = new Editor(doc);

        editor.Execute(new ReplaceAllText(doc, "cat", "dog"));
        Assert.Equal("# dog facts\na dog\n## more dog\ndog dog", Md(editor));

        editor.Undo();
        Assert.Equal("# cat facts\na cat\n## more cat\ncat cat", Md(editor));

        editor.Redo();
        Assert.Equal("# dog facts\na dog\n## more dog\ndog dog", Md(editor));
    }

    [Fact]
    public void A_snapshot_does_not_change_when_the_document_changes()
    {
        var doc = DocumentParser.Parse("# T\nbefore");
        var snapshot = doc.SaveTexts();
        var p = doc.DepthFirst().OfType<Paragraph>().Single();

        p.Text = "after";
        doc.RestoreTexts(snapshot);

        Assert.Equal("before", p.Text);
    }

    [Fact]
    public void A_macro_is_one_step_and_undoes_in_reverse_order()
    {
        var (editor, intro) = Setup();
        var heading = new Section("New", 2);
        var body = new Paragraph("body");

        editor.Execute(new MacroCommand("Add subsection",
            new InsertNode(intro, 2, heading),
            new InsertNode(heading, 0, body)));
        Assert.Equal("# Intro\nfirst\nsecond\n## New\nbody\n# End", Md(editor));
        Assert.Equal("Undo Add subsection", editor.UndoLabel);

        editor.Undo();
        Assert.Equal("# Intro\nfirst\nsecond\n# End", Md(editor));
        Assert.Null(body.Parent);
    }

    [Fact]
    public void A_failing_macro_leaves_the_document_and_history_unchanged()
    {
        var (editor, intro) = Setup();
        var orphan = new Paragraph("not in the document");

        Assert.Throws<InvalidOperationException>(() => editor.Execute(new MacroCommand("Broken",
            new InsertNode(intro, 0, new Paragraph("step 1")),
            new RemoveNode(orphan))));

        Assert.Equal("# Intro\nfirst\nsecond\n# End", Md(editor));
        Assert.False(editor.CanUndo);
    }
}
