namespace QubitLab;

/// <summary>Runs circuits on a state vector, and samples measurement results from them.</summary>
public sealed class Simulator(IRandomSource random)
{
    public StateVector Run(Circuit circuit)
    {
        var state = StateVector.Zero(circuit.Qubits);
        foreach (var step in circuit.Instructions) step.ApplyTo(state);
        return state;
    }

    /// <summary>
    /// Runs the circuit once and draws every shot from the final probabilities: the same counts
    /// as measuring all qubits after each of many runs, at the cost of one run.
    /// </summary>
    public IReadOnlyDictionary<string, int> Sample(Circuit circuit, int shots)
    {
        if (shots < 1) throw new ArgumentOutOfRangeException(nameof(shots), "At least one shot.");
        var state = Run(circuit);
        var cumulative = new double[state.Dimension];
        double total = 0;
        for (var i = 0; i < cumulative.Length; i++) cumulative[i] = total += state.Probability(i);

        var counts = new SortedDictionary<string, int>(StringComparer.Ordinal);
        for (var s = 0; s < shots; s++)
        {
            var label = state.Label(FirstAbove(cumulative, random.NextDouble() * total));
            counts[label] = counts.GetValueOrDefault(label) + 1;
        }
        return counts;
    }

    // The first index whose running total is above r: outcomes with probability 0 are never picked.
    private static int FirstAbove(double[] cumulative, double r)
    {
        int lo = 0, hi = cumulative.Length - 1;
        while (lo < hi)
        {
            var mid = (lo + hi) / 2;
            if (cumulative[mid] > r) hi = mid; else lo = mid + 1;
        }
        return lo;
    }
}
