namespace Quill;

// Sprint 5: a registry of prototypes. Create() never hands out the prototype itself.
public sealed class TemplateLibrary
{
    private readonly Dictionary<string, Section> _prototypes = new(StringComparer.OrdinalIgnoreCase);

    public IEnumerable<string> Names => _prototypes.Keys.Order();

    // Keep our own copy: the caller may go on editing the section it registered.
    public void Register(string name, Section prototype) => _prototypes[name] = prototype.DeepClone();

    public Section Create(string name, IReadOnlyDictionary<string, string>? values = null)
    {
        if (!_prototypes.TryGetValue(name, out var prototype))
            throw new KeyNotFoundException($"No template named '{name}'.");

        var copy = prototype.DeepClone();
        if (values is not null)
            foreach (var node in copy.DepthFirst())
            {
                if (node is Paragraph p) p.Text = Fill(p.Text, values);
                else if (node is Section s) s.Title = Fill(s.Title, values);
            }
        return copy;
    }

    private static string Fill(string text, IReadOnlyDictionary<string, string> values) =>
        values.Aggregate(text, (t, kv) => t.Replace("{{" + kv.Key + "}}", kv.Value));
}
