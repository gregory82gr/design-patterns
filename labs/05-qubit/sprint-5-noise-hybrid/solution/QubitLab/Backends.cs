namespace QubitLab;

/// <summary>Anything that runs a circuit and returns counts: a simulator, a noisy simulator, a cloud QPU.</summary>
public interface IQuantumBackend
{
    string Name { get; }
    IReadOnlyDictionary<string, int> Run(Circuit circuit, int shots);
}

/// <summary>The ideal simulator as a backend.</summary>
public sealed class SimulatorBackend(IRandomSource random) : IQuantumBackend
{
    private readonly Simulator _simulator = new(random);
    public string Name => "Simulator";
    public IReadOnlyDictionary<string, int> Run(Circuit circuit, int shots) => _simulator.Sample(circuit, shots);
}

/// <summary>
/// Readout noise as a Decorator around any backend: every measured bit is misread with a given chance.
/// zeroReadAsOne is P(read 1 | the qubit was 0); oneReadAsZero is P(read 0 | it was 1).
/// </summary>
public sealed class ReadoutNoise(IQuantumBackend inner, double zeroReadAsOne, double oneReadAsZero, IRandomSource random) : IQuantumBackend
{
    public string Name => inner.Name + " + readout noise";

    public IReadOnlyDictionary<string, int> Run(Circuit circuit, int shots)
    {
        var noisy = new SortedDictionary<string, int>(StringComparer.Ordinal);
        foreach (var (label, count) in inner.Run(circuit, shots))
            for (var k = 0; k < count; k++)
            {
                var read = string.Concat(label.Select(bit =>
                    bit == '0' ? (random.NextDouble() < zeroReadAsOne ? '1' : '0')
                               : (random.NextDouble() < oneReadAsZero ? '0' : '1')));
                noisy[read] = noisy.GetValueOrDefault(read) + 1;
            }
        return noisy;
    }
}
