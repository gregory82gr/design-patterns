using System.Numerics;
using QubitLab;
using Xunit;

namespace QubitLab.Tests;

// QLAB-101: complex amplitudes, every standard gate, and measurements you can repeat.
public class Sprint1_ComplexAmplitudesTests
{
    private static readonly double R = 1 / Math.Sqrt(2);

    private static OneQubit After(params Gate[] gates)
    {
        var q = new OneQubit();
        foreach (var g in gates) q.Apply(g);
        return q;
    }

    [Fact]
    public void A_new_qubit_has_amplitude_one_for_zero()
    {
        var q = new OneQubit();
        Assert.Equal(Complex.One, q.Zero);
        Assert.Equal(Complex.Zero, q.One);
    }

    [Fact]
    public void S_adds_a_phase_of_i()
    {
        var q = After(Gates.H, Gates.S);
        Assert.Equal(R, q.Zero.Real, 9);
        Assert.Equal(0, q.One.Real, 9);
        Assert.Equal(R, q.One.Imaginary, 9);
    }

    [Fact]
    public void The_phase_is_invisible_until_interference()
    {
        var withPhase = After(Gates.H, Gates.S);
        Assert.Equal(0.5, withPhase.Probability(1), 9);   // same odds as without S
        withPhase.Apply(Gates.H);
        Assert.Equal(0.5, withPhase.Probability(1), 9);   // H S H: 50/50
        Assert.Equal(0.0, After(Gates.H, Gates.H).Probability(1), 9);   // H H: back to 0
    }

    [Fact]
    public void T_twice_is_S()
    {
        var a = After(Gates.H, Gates.T, Gates.T);
        var b = After(Gates.H, Gates.S);
        Assert.Equal(b.One.Real, a.One.Real, 9);
        Assert.Equal(b.One.Imaginary, a.One.Imaginary, 9);
    }

    [Fact]
    public void Y_flips_with_a_phase()
    {
        var q = After(Gates.Y);
        Assert.Equal(0, q.One.Real, 9);
        Assert.Equal(1, q.One.Imaginary, 9);
    }

    [Theory]
    [InlineData("I")]
    [InlineData("X")]
    [InlineData("Y")]
    [InlineData("Z")]
    [InlineData("H")]
    [InlineData("S")]
    [InlineData("T")]
    public void Every_standard_gate_is_unitary(string name)
    {
        Assert.True(Gates.ByName(name).IsUnitary());
    }

    [Fact]
    public void Rotations_are_unitary_and_Ry_of_pi_flips()
    {
        Assert.True(Gates.Rx(0.3).IsUnitary());
        Assert.True(Gates.Rz(1.7).IsUnitary());
        Assert.Equal(1.0, After(Gates.Ry(Math.PI)).Probability(1), 9);
    }

    [Fact]
    public void The_adjoint_undoes_a_gate()
    {
        var q = After(Gates.H, Gates.T, Gates.T.Adjoint(), Gates.H);
        Assert.Equal(1.0, q.Probability(0), 9);
        Assert.Equal("T†", Gates.T.Adjoint().Name);
        Assert.Same(Gates.H, Gates.H.Adjoint());   // H undoes itself
    }

    [Fact]
    public void An_unknown_gate_name_throws_instead_of_printing()
    {
        Assert.Throws<ArgumentException>(() => Gates.ByName("Q"));
    }

    [Fact]
    public void Measurement_follows_the_random_source()
    {
        Assert.Equal(0, After(Gates.H).Measure(new FixedRandom(0.3)));
        Assert.Equal(1, After(Gates.H).Measure(new FixedRandom(0.7)));
    }

    [Fact]
    public void Measurement_collapses_the_qubit()
    {
        var q = After(Gates.H);
        q.Measure(new FixedRandom(0.9));
        Assert.Equal(1.0, q.Probability(1), 9);
        Assert.Equal(1, q.Measure(new FixedRandom(0.0)));   // measuring again gives the same result
    }

    [Fact]
    public void A_seed_makes_a_thousand_measurements_repeatable()
    {
        static string Run(int seed)
        {
            var random = new SeededRandom(seed);
            return string.Concat(Enumerable.Range(0, 1000).Select(_ => After(Gates.H).Measure(random)));
        }
        Assert.Equal(Run(42), Run(42));
        Assert.NotEqual(Run(42), Run(43));
    }

    [Fact]
    public void The_notebook_api_uses_the_injected_random_source()
    {
        var random = new FixedRandom(0.2);
        var sim = new QuantumSim(random);
        sim.Apply("H");
        Assert.Equal(0, sim.Measure());
        Assert.Equal(1, random.Calls);
    }
}
