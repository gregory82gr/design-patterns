using QubitLab;
using Xunit;

namespace QubitLab.Tests;

// QLAB-152: a "real device" mode with readout noise, mitigation, and a hybrid loop that survives both.
public class Sprint5_NoiseAndHybridTests
{
    private static Circuit Bell() => Circuit.Create(2).H(0).Cnot(0, 1).Build();
    private static Circuit One() => Circuit.Create(1).X(0).Build();
    private static IQuantumBackend Ideal(int seed = 1) => new SimulatorBackend(new SeededRandom(seed));
    private static IQuantumBackend Noisy(int seed = 1) => new ReadoutNoise(Ideal(seed), 0.04, 0.10, new SeededRandom(seed + 100));

    [Fact]
    public void The_ideal_backend_returns_the_simulator_counts()
    {
        var counts = Ideal().Run(Bell(), 1000);
        Assert.Equal(new Simulator(new SeededRandom(1)).Sample(Bell(), 1000), counts);
        Assert.Equal("Simulator", Ideal().Name);
    }

    [Fact]
    public void Readout_noise_is_a_decorator_with_a_name_that_says_so()
    {
        Assert.Equal("Simulator + readout noise", Noisy().Name);
    }

    [Fact]
    public void Readout_noise_misreads_ones_at_the_given_rate()
    {
        var counts = Noisy().Run(One(), 10_000);
        Assert.InRange(counts.GetValueOrDefault("0"), 850, 1150);   // about 10% of 10,000
    }

    [Fact]
    public void A_noisy_Bell_state_shows_outcomes_that_cannot_happen()
    {
        var counts = Noisy().Run(Bell(), 4000);
        Assert.True(counts.GetValueOrDefault("01") + counts.GetValueOrDefault("10") > 200);
    }

    [Fact]
    public void Calibration_measures_each_qubits_flip_rates()
    {
        var mitigator = ReadoutMitigator.Calibrate(Noisy(), 2, 20_000);
        Assert.All(mitigator.Rates, r =>
        {
            Assert.InRange(r.ZeroReadAsOne, 0.03, 0.05);
            Assert.InRange(r.OneReadAsZero, 0.09, 0.11);
        });
    }

    [Fact]
    public void Mitigation_recovers_the_Bell_distribution()
    {
        var backend = Noisy();
        var mitigator = ReadoutMitigator.Calibrate(backend, 2, 20_000);
        var p = mitigator.Mitigate(backend.Run(Bell(), 20_000));
        Assert.InRange(p.GetValueOrDefault("00"), 0.47, 0.53);
        Assert.InRange(p.GetValueOrDefault("11"), 0.47, 0.53);
        Assert.True(p.GetValueOrDefault("01") + p.GetValueOrDefault("10") < 0.02);
    }

    [Fact]
    public void Mitigated_probabilities_are_never_negative_and_add_up_to_one()
    {
        var backend = Noisy(3);
        var mitigator = ReadoutMitigator.Calibrate(backend, 2, 500);
        var p = mitigator.Mitigate(backend.Run(Bell(), 300));
        Assert.All(p.Values, v => Assert.True(v >= 0));
        Assert.Equal(1.0, p.Values.Sum(), 9);
    }

    [Fact]
    public void The_expectation_of_Z_comes_from_probabilities()
    {
        var p = new Dictionary<string, double> { ["0"] = 0.75, ["1"] = 0.25 };
        Assert.Equal(0.5, Expectation.Z(p, 0), 9);
    }

    [Fact]
    public void The_hybrid_loop_finds_the_angle_that_minimizes_Z()
    {
        var loop = new VariationalLoop(Ideal(), shots: 2000);
        var (theta, cost) = loop.Minimize(t => Circuit.Create(1).Ry(0, t).Build(), p => Expectation.Z(p, 0), start: 0.4);
        Assert.InRange(theta, Math.PI - 0.15, Math.PI + 0.15);
        Assert.True(cost < -0.97);
        Assert.Equal(81, loop.CircuitRuns);   // two runs per step for 40 steps, and one at the end
    }

    [Fact]
    public void Readout_noise_raises_the_minimum_and_mitigation_brings_it_back()
    {
        Func<double, Circuit> ansatz = t => Circuit.Create(1).Ry(0, t).Build();
        Func<IReadOnlyDictionary<string, double>, double> z = p => Expectation.Z(p, 0);

        var noisy = new VariationalLoop(Noisy(), shots: 4000).Minimize(ansatz, z, start: 0.4);
        Assert.InRange(noisy.Cost, -0.85, -0.75);   // a 1 is read as 0 one time in ten

        var backend = Noisy(5);
        var mitigator = ReadoutMitigator.Calibrate(backend, 1, 20_000);
        var mitigated = new VariationalLoop(backend, shots: 4000, mitigator.Mitigate).Minimize(ansatz, z, start: 0.4);
        Assert.True(mitigated.Cost < -0.95);
    }

    [Fact]
    public void A_loop_without_shots_is_rejected()
    {
        var loop = new VariationalLoop(Ideal(), shots: 0);
        Assert.Throws<ArgumentOutOfRangeException>(() => loop.Minimize(t => Circuit.Create(1).Ry(0, t).Build(), p => Expectation.Z(p, 0), 0));
    }
}
