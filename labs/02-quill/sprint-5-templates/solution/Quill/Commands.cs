namespace Quill;

// Sprint 4: every change to the document is a Command that knows how to undo itself.
public interface ICommand
{
    string Name { get; }
    void Execute();
    void Undo();

    // Consecutive keystrokes in one paragraph become one undo step.
    bool TryMergeWith(ICommand next) => false;
}

public sealed class InsertNode(Section parent, int index, Node node) : ICommand
{
    public string Name => "Insert " + node.GetType().Name.ToLowerInvariant();
    public void Execute() => parent.Insert(index, node);
    public void Undo() => parent.Remove(node);
}

public sealed class RemoveNode(Node node) : ICommand
{
    private Section? _parent;
    private int _index;

    public string Name => "Delete " + node.GetType().Name.ToLowerInvariant();

    public void Execute()
    {
        _parent = node.Parent ?? throw new InvalidOperationException("The node is not in the document.");
        _index = _parent.IndexOf(node); // remembered so Undo puts it back exactly where it was
        _parent.Remove(node);
    }

    public void Undo() => _parent!.Insert(_index, node);
}

public sealed class EditText(Paragraph paragraph, string newText) : ICommand
{
    private string _oldText = "";
    private string _newText = newText;

    public string Name => "Typing";

    public void Execute()
    {
        _oldText = paragraph.Text;
        paragraph.Text = _newText;
    }

    public void Undo() => paragraph.Text = _oldText;

    public bool TryMergeWith(ICommand next)
    {
        if (next is not EditText other || !ReferenceEquals(other.Paragraph, paragraph)) return false;
        _newText = other._newText; // keep our old text, take their new text
        return true;
    }

    private Paragraph Paragraph => paragraph;
}

// No cheap inverse for "replace everywhere", so take a Memento first and restore it to undo.
public sealed class ReplaceAllText(Section root, string find, string replacement) : ICommand
{
    private TextSnapshot? _before;

    public string Name => $"Replace \u201C{find}\u201D";

    public void Execute()
    {
        _before = root.SaveTexts();
        foreach (var node in root.DepthFirst())
        {
            if (node is Paragraph p) p.Text = p.Text.Replace(find, replacement);
            else if (node is Section s) s.Title = s.Title.Replace(find, replacement);
        }
    }

    public void Undo() => root.RestoreTexts(_before!);
}

// A Composite of commands: one undo step. All or nothing: if a step fails, the steps
// already done are undone and the error is rethrown.
public sealed class MacroCommand(string name, params ICommand[] steps) : ICommand
{
    public string Name => name;

    public void Execute()
    {
        var done = new Stack<ICommand>();
        try
        {
            foreach (var step in steps)
            {
                step.Execute();
                done.Push(step);
            }
        }
        catch
        {
            while (done.Count > 0) done.Pop().Undo();
            throw;
        }
    }

    public void Undo()
    {
        for (var i = steps.Length - 1; i >= 0; i--) steps[i].Undo();
    }
}

// The invoker: two stacks.
public sealed class Editor(Document document)
{
    private readonly Stack<ICommand> _undo = new();
    private readonly Stack<ICommand> _redo = new();

    public Document Document { get; } = document;
    public bool CanUndo => _undo.Count > 0;
    public bool CanRedo => _redo.Count > 0;
    public string? UndoLabel => CanUndo ? "Undo " + _undo.Peek().Name : null;

    public void Execute(ICommand command)
    {
        command.Execute(); // if this throws, the history does not change
        _redo.Clear();
        if (_undo.Count > 0 && _undo.Peek().TryMergeWith(command)) return;
        _undo.Push(command);
    }

    public bool Undo()
    {
        if (!CanUndo) return false;
        var command = _undo.Pop();
        command.Undo();
        _redo.Push(command);
        return true;
    }

    public bool Redo()
    {
        if (!CanRedo) return false;
        var command = _redo.Pop();
        command.Execute();
        _undo.Push(command);
        return true;
    }
}
