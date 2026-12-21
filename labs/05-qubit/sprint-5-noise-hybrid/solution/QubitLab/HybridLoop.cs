namespace QubitLab;

/// <summary>Turns counts into the numbers an optimizer needs.</summary>
public static class Expectation
{
    /// <summary>⟨Z⟩ of one qubit: P(0) − P(1).</summary>
    public static double Z(IReadOnlyDictionary<string, double> probabilities, int qubit) =>
        probabilities.Sum(kv => kv.Key[qubit] == '0' ? kv.Value : -kv.Value);

    public static IReadOnlyDictionary<string, double> Probabilities(IReadOnlyDictionary<string, int> counts)
    {
        double total = counts.Values.Sum();
        return counts.ToDictionary(kv => kv.Key, kv => kv.Value / total);
    }
}

/// <summary>
/// A variational loop (hybrid module): a classical optimizer tunes one angle of a circuit,
/// using only results from the backend, with the parameter-shift rule for the slope.
/// </summary>
public sealed class VariationalLoop(IQuantumBackend backend, int shots, Func<IReadOnlyDictionary<string, int>, IReadOnlyDictionary<string, double>>? postProcess = null)
{
    private readonly Func<IReadOnlyDictionary<string, int>, IReadOnlyDictionary<string, double>> _post = postProcess ?? Expectation.Probabilities;

    public int CircuitRuns { get; private set; }

    public double Cost(Func<double, Circuit> ansatz, Func<IReadOnlyDictionary<string, double>, double> cost, double theta)
    {
        CircuitRuns++;
        return cost(_post(backend.Run(ansatz(theta), shots)));
    }

    public (double Theta, double Cost) Minimize(Func<double, Circuit> ansatz, Func<IReadOnlyDictionary<string, double>, double> cost,
        double start, int steps = 40, double learningRate = 0.4)
    {
        if (shots < 1) throw new ArgumentOutOfRangeException(nameof(shots), "At least one shot.");
        var theta = start;
        for (var k = 0; k < steps; k++)
        {
            var slope = (Cost(ansatz, cost, theta + Math.PI / 2) - Cost(ansatz, cost, theta - Math.PI / 2)) / 2;
            theta -= learningRate * slope;
        }
        return (theta, Cost(ansatz, cost, theta));
    }
}
