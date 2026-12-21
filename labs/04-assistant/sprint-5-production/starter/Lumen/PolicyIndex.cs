using Microsoft.Extensions.AI;

namespace Lumen;

public sealed record Hit(Chunk Chunk, double Score);

/// <summary>An in-memory vector index: embed every chunk once, then find the closest chunks to a question.</summary>
public sealed class PolicyIndex(IEmbeddingGenerator<string, Embedding<float>> embedder)
{
    private readonly List<(Chunk Chunk, float[] Vector)> _items = [];

    public int Count => _items.Count;

    public async Task AddAsync(IEnumerable<Chunk> chunks, CancellationToken cancellationToken = default)
    {
        var list = chunks.ToList();
        if (list.Count == 0) return;
        // One call for all chunks: embedding APIs accept batches, and every call has overhead.
        GeneratedEmbeddings<Embedding<float>> vectors =
            await embedder.GenerateAsync(list.Select(c => $"{c.Title}: {c.Text}"), cancellationToken: cancellationToken);
        _items.AddRange(list.Zip(vectors, (c, v) => (c, v.Vector.ToArray())));
    }

    /// <summary>The <paramref name="top"/> closest chunks, best first, ignoring any below <paramref name="minScore"/>.</summary>
    public async Task<IReadOnlyList<Hit>> SearchAsync(string query, int top = 3, double minScore = 0.25, CancellationToken cancellationToken = default)
    {
        if (_items.Count == 0) return [];
        float[] q = (await embedder.GenerateVectorAsync(query, cancellationToken: cancellationToken)).ToArray();
        return _items
            .Select(i => new Hit(i.Chunk, Cosine(q, i.Vector)))
            .Where(h => h.Score >= minScore)
            .OrderByDescending(h => h.Score)
            .Take(top)
            .ToList();
    }

    public static double Cosine(ReadOnlySpan<float> a, ReadOnlySpan<float> b)
    {
        double dot = 0, na = 0, nb = 0;
        for (int i = 0; i < a.Length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
        return na == 0 || nb == 0 ? 0 : dot / (Math.Sqrt(na) * Math.Sqrt(nb));
    }
}
