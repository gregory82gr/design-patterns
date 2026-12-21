namespace QubitLab;

// The notebook API, kept so the old course examples still run.
// It now delegates to OneQubit, which has complex amplitudes and a random source you can replace.
public class QuantumSim(IRandomSource? random = null)
{
    private readonly OneQubit _qubit = new();
    private readonly IRandomSource _random = random ?? new SystemRandom();

    public void Apply(string gate) => _qubit.Apply(Gates.ByName(gate));

    public double ProbabilityOfZero() => _qubit.Probability(0);

    public int Measure() => _qubit.Measure(_random);
}
