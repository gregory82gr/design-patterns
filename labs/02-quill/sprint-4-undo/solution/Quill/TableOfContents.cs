namespace Quill;

public sealed record TocEntry(string Number, string Title, Section Section);

// Numbers come from the nesting of sections, not from the "#" count:
// "# A" then "### deep" gives 1 and 1.1.
public static class TableOfContents
{
    public static IReadOnlyList<TocEntry> For(Section root)
    {
        var result = new List<TocEntry>();
        var pending = new Stack<(Section Section, string Number)>();
        PushChildren(root, "");
        while (pending.Count > 0)
        {
            var (section, number) = pending.Pop();
            result.Add(new TocEntry(number, section.Title, section));
            PushChildren(section, number + ".");
        }
        return result;

        void PushChildren(Section parent, string prefix)
        {
            var subsections = parent.Children.OfType<Section>().ToList();
            for (var i = subsections.Count - 1; i >= 0; i--)
                pending.Push((subsections[i], prefix + (i + 1)));
        }
    }
}
