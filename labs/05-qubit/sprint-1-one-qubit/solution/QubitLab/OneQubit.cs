using System.Numerics;

namespace QubitLab;

/// <summary>One qubit: two complex amplitudes, α|0⟩ + β|1⟩.</summary>
public sealed class OneQubit
{
    public Complex Zero { get; private set; } = 1;
    public Complex One { get; private set; } = 0;

    public void Apply(Gate gate)
    {
        var (a, b) = (Zero, One);
        Zero = gate.M00 * a + gate.M01 * b;
        One = gate.M10 * a + gate.M11 * b;
    }

    /// <summary>Born rule: the chance of a result is the squared size of its amplitude.</summary>
    public double Probability(int result) => result switch
    {
        0 => Zero.Magnitude * Zero.Magnitude,
        1 => One.Magnitude * One.Magnitude,
        _ => throw new ArgumentOutOfRangeException(nameof(result))
    };

    /// <summary>Measures, and collapses the qubit to the result.</summary>
    public int Measure(IRandomSource random)
    {
        var result = random.NextDouble() < Probability(0) ? 0 : 1;
        (Zero, One) = result == 0 ? (Complex.One, Complex.Zero) : (Complex.Zero, Complex.One);
        return result;
    }
}
