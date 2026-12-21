namespace QubitLab;

/// <summary>
/// Readout error mitigation (tensored): calibrate each qubit's flip rates with two circuits,
/// then undo them on the measured distribution, one qubit at a time.
/// </summary>
public sealed class ReadoutMitigator
{
    private readonly (double ZeroReadAsOne, double OneReadAsZero)[] _rates;

    private ReadoutMitigator((double, double)[] rates) => _rates = rates;

    public IReadOnlyList<(double ZeroReadAsOne, double OneReadAsZero)> Rates => _rates;

    /// <summary>Prepares all zeros, then all ones, and counts how often each qubit is misread.</summary>
    public static ReadoutMitigator Calibrate(IQuantumBackend backend, int qubits, int shots)
    {
        var zeros = backend.Run(Circuit.Create(qubits).Build(), shots);
        var ones = AllOnes(qubits);
        var onesCounts = backend.Run(ones, shots);
        var rates = new (double, double)[qubits];
        for (var q = 0; q < qubits; q++)
        {
            var flip0 = zeros.Where(kv => kv.Key[q] == '1').Sum(kv => kv.Value) / (double)shots;
            var flip1 = onesCounts.Where(kv => kv.Key[q] == '0').Sum(kv => kv.Value) / (double)shots;
            rates[q] = (flip0, flip1);
        }
        return new ReadoutMitigator(rates);
    }

    /// <summary>Probabilities with the readout errors undone. Never negative, and they add up to 1.</summary>
    public IReadOnlyDictionary<string, double> Mitigate(IReadOnlyDictionary<string, int> counts)
    {
        var n = _rates.Length;
        var total = (double)counts.Values.Sum();
        var p = new double[1 << n];
        foreach (var (label, c) in counts) p[Convert.ToInt32(label, 2)] = c / total;

        for (var q = 0; q < n; q++)
        {
            var (e0, e1) = _rates[q];
            var det = 1 - e0 - e1;
            var m = 1 << (n - 1 - q);
            for (var i = 0; i < p.Length; i++)
            {
                if ((i & m) != 0) continue;
                var (read0, read1) = (p[i], p[i | m]);
                p[i] = ((1 - e1) * read0 - e1 * read1) / det;        // the inverse of [[1-e0, e1], [e0, 1-e1]]
                p[i | m] = ((1 - e0) * read1 - e0 * read0) / det;
            }
        }

        for (var i = 0; i < p.Length; i++) p[i] = Math.Max(0, p[i]);   // shot noise can push a value below 0
        var sum = p.Sum();
        var result = new SortedDictionary<string, double>(StringComparer.Ordinal);
        for (var i = 0; i < p.Length; i++)
            if (p[i] > 0) result[Convert.ToString(i, 2).PadLeft(n, '0')] = p[i] / sum;
        return result;
    }

    private static Circuit AllOnes(int qubits)
    {
        var b = Circuit.Create(qubits);
        for (var q = 0; q < qubits; q++) b.X(q);
        return b.Build();
    }
}
