namespace QubitLab;

/// <summary>Where measurements get their randomness. Tests pass a fixed or seeded source.</summary>
public interface IRandomSource
{
    /// <summary>A number in [0, 1).</summary>
    double NextDouble();
}

/// <summary>Repeatable randomness: the same seed gives the same measurements.</summary>
public sealed class SeededRandom(int seed) : IRandomSource
{
    private readonly Random _random = new(seed);
    public double NextDouble() => _random.NextDouble();
}

/// <summary>Different results every run, for real use.</summary>
public sealed class SystemRandom : IRandomSource
{
    public double NextDouble() => Random.Shared.NextDouble();
}
