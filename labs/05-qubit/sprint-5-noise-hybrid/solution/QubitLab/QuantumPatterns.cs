namespace QubitLab;

/// <summary>
/// The algorithm patterns of Level 1 as quantum modules: each method builds a circuit
/// from its inputs (the number of qubits, the marked items, the function), never for one fixed value.
/// </summary>
public static class QuantumPatterns
{
    /// <summary>Uniform superposition: H on every qubit.</summary>
    public static Circuit UniformSuperposition(int qubits)
    {
        var b = Circuit.Create(qubits);
        for (var q = 0; q < qubits; q++) b.H(q);
        return b.Build();
    }

    /// <summary>Oracle: a sign flip on the marked basis states.</summary>
    public static Circuit PhaseOracle(int qubits, Func<int, bool> marked) =>
        Circuit.Create(qubits).Oracle("Oracle", marked).Build();

    /// <summary>The diffusion operator of amplitude amplification: reflect about the uniform superposition.</summary>
    public static Circuit Diffusion(int qubits) =>
        Circuit.Create(qubits)
            .Append("H⊗n", UniformSuperposition(qubits))
            .Oracle("Flip 0", i => i == 0)
            .Append("H⊗n", UniformSuperposition(qubits))
            .Build();

    /// <summary>About π/4 · √(N/M) rounds: fewer leaves the answer unlikely, more overshoots it.</summary>
    public static int OptimalIterations(int qubits, int markedCount) =>
        (int)Math.Floor(Math.PI / 4 * Math.Sqrt((double)(1 << qubits) / markedCount));

    /// <summary>Grover search: uniform superposition, then rounds of oracle and diffusion.</summary>
    public static Circuit Grover(int qubits, Func<int, bool> marked, int? iterations = null)
    {
        var count = Enumerable.Range(0, 1 << qubits).Count(marked);
        if (count == 0) throw new ArgumentException("Nothing is marked.", nameof(marked));
        var oracle = PhaseOracle(qubits, marked);
        var diffusion = Diffusion(qubits);
        var b = Circuit.Create(qubits).Append("Uniform", UniformSuperposition(qubits));
        for (var k = 0; k < (iterations ?? OptimalIterations(qubits, count)); k++)
            b.Append("Oracle", oracle).Append("Diffusion", diffusion);
        return b.Build();
    }

    /// <summary>Deutsch–Jozsa with a phase oracle: |0…0⟩ at the end means f is constant.</summary>
    public static Circuit DeutschJozsa(int qubits, Func<int, bool> f) =>
        Circuit.Create(qubits)
            .Append("Uniform", UniformSuperposition(qubits))
            .Oracle("f", f)
            .Append("Uniform", UniformSuperposition(qubits))
            .Build();

    /// <summary>Reads the answer of Deutsch–Jozsa from the final state.</summary>
    public static bool IsConstant(StateVector finalState) =>
        finalState.Probability(0) > 0.5;
}
