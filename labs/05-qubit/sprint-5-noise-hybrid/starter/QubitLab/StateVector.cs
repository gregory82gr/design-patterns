using System.Numerics;

namespace QubitLab;

/// <summary>
/// The state of n qubits: 2ⁿ complex amplitudes. Qubit 0 is the leftmost bit of a label,
/// so in |10⟩ qubit 0 is 1 and qubit 1 is 0 (the same order as Q#'s DumpMachine).
/// Gates are applied to pairs of amplitudes in place; no 2ⁿ × 2ⁿ matrix is ever built.
/// </summary>
public sealed class StateVector
{
    private readonly Complex[] _amplitudes;

    private StateVector(int qubits)
    {
        if (qubits is < 1 or > 26) throw new ArgumentOutOfRangeException(nameof(qubits), "Between 1 and 26 qubits.");
        Qubits = qubits;
        _amplitudes = new Complex[1 << qubits];
        _amplitudes[0] = 1;
    }

    /// <summary>n qubits, all |0⟩.</summary>
    public static StateVector Zero(int qubits) => new(qubits);

    public int Qubits { get; }
    public int Dimension => _amplitudes.Length;

    public Complex Amplitude(string label) => _amplitudes[Index(label)];
    public double Probability(string label) => Prob(_amplitudes[Index(label)]);
    public double Probability(int index) => Prob(_amplitudes[index]);

    /// <summary>The label of a basis state, qubit 0 first: index 2 of 3 qubits is "010".</summary>
    public string Label(int index) => Convert.ToString(index, 2).PadLeft(Qubits, '0');

    /// <summary>Applies a one-qubit gate to the target qubit.</summary>
    public void Apply(Gate gate, int target)
    {
        CheckQubit(target);
        ApplyPairs(gate, Mask(target), _ => true);
    }

    /// <summary>Applies the gate to the target only where the control qubit is 1.</summary>
    public void ApplyControlled(Gate gate, int control, int target)
    {
        CheckQubit(control);
        CheckQubit(target);
        if (control == target) throw new ArgumentException("Control and target must be different qubits.");
        var c = Mask(control);
        ApplyPairs(gate, Mask(target), i => (i & c) != 0);
    }

    public void Cnot(int control, int target) => ApplyControlled(Gates.X, control, target);

    /// <summary>Multiplies one amplitude by −1. Used by phase oracles.</summary>
    public void FlipPhase(int index) => _amplitudes[index] = -_amplitudes[index];

    /// <summary>The chance that measuring this qubit gives 1.</summary>
    public double ProbabilityOfOne(int qubit)
    {
        CheckQubit(qubit);
        var m = Mask(qubit);
        double p = 0;
        for (var i = 0; i < _amplitudes.Length; i++) if ((i & m) != 0) p += Prob(_amplitudes[i]);
        return p;
    }

    /// <summary>Measures one qubit: keeps the amplitudes that agree with the result and renormalizes them.</summary>
    public int Measure(int qubit, IRandomSource random)
    {
        var p1 = ProbabilityOfOne(qubit);
        var result = random.NextDouble() < p1 ? 1 : 0;
        var m = Mask(qubit);
        var norm = Math.Sqrt(result == 1 ? p1 : 1 - p1);
        for (var i = 0; i < _amplitudes.Length; i++)
            _amplitudes[i] = ((i & m) != 0) == (result == 1) ? _amplitudes[i] / norm : Complex.Zero;
        return result;
    }

    /// <summary>Measures every qubit, qubit 0 first, and returns the label.</summary>
    public string MeasureAll(IRandomSource random) =>
        string.Concat(Enumerable.Range(0, Qubits).Select(q => Measure(q, random)));

    private void ApplyPairs(Gate g, int t, Func<int, bool> where)
    {
        for (var i = 0; i < _amplitudes.Length; i++)
        {
            if ((i & t) != 0 || !where(i)) continue;   // visit each pair once, from its 0 side
            var j = i | t;
            var (a, b) = (_amplitudes[i], _amplitudes[j]);
            _amplitudes[i] = g.M00 * a + g.M01 * b;
            _amplitudes[j] = g.M10 * a + g.M11 * b;
        }
    }

    private int Mask(int qubit) => 1 << (Qubits - 1 - qubit);

    private void CheckQubit(int qubit)
    {
        if (qubit < 0 || qubit >= Qubits) throw new ArgumentOutOfRangeException(nameof(qubit), $"Qubit {qubit} is not in a register of {Qubits}.");
    }

    private int Index(string label)
    {
        if (label.Length != Qubits || label.Any(ch => ch is not ('0' or '1'))) throw new ArgumentException($"'{label}' is not a label of {Qubits} qubits.");
        return Convert.ToInt32(label, 2);
    }

    private static double Prob(Complex a) => a.Real * a.Real + a.Imaginary * a.Imaginary;
}
