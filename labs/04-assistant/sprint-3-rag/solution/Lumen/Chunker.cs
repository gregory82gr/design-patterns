namespace Lumen;

public sealed record Chunk(string Title, string Text);

/// <summary>Cuts a policy page into one chunk per heading, so each chunk holds one complete topic.</summary>
public static class Chunker
{
    public static IReadOnlyList<Chunk> ByHeading(string markdown)
    {
        var chunks = new List<Chunk>();
        string? title = null;
        var text = new List<string>();

        void Flush()
        {
            if (title is not null && text.Count > 0) chunks.Add(new Chunk(title, string.Join(" ", text)));
            text.Clear();
        }

        foreach (var raw in markdown.Split('\n'))
        {
            var line = raw.Trim();
            if (line.StartsWith("## ", StringComparison.Ordinal)) { Flush(); title = line[3..].Trim(); }
            else if (line.Length > 0) text.Add(line);
        }
        Flush();
        return chunks;
    }
}
