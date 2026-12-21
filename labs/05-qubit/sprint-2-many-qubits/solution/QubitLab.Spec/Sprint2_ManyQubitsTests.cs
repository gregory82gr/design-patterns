using System.Diagnostics;
using QubitLab;
using Xunit;

namespace QubitLab.Tests;

// QLAB-114: registers of many qubits, controlled gates and entanglement.
public class Sprint2_ManyQubitsTests
{
    private static StateVector Bell()
    {
        var s = StateVector.Zero(2);
        s.Apply(Gates.H, 0);
        s.Cnot(0, 1);
        return s;
    }

    [Fact]
    public void A_new_register_is_all_zeros()
    {
        var s = StateVector.Zero(3);
        Assert.Equal(8, s.Dimension);
        Assert.Equal(1.0, s.Probability("000"), 9);
    }

    [Fact]
    public void Qubit_zero_is_the_leftmost_bit_of_a_label()
    {
        var s = StateVector.Zero(2);
        s.Apply(Gates.X, 0);
        Assert.Equal(1.0, s.Probability("10"), 9);
        Assert.Equal("010", StateVector.Zero(3).Label(2));
    }

    [Fact]
    public void H_and_CNOT_make_a_Bell_state()
    {
        var s = Bell();
        Assert.Equal(0.5, s.Probability("00"), 9);
        Assert.Equal(0.5, s.Probability("11"), 9);
        Assert.Equal(0.0, s.Probability("01"), 9);
    }

    [Fact]
    public void The_two_halves_of_a_Bell_pair_always_agree()
    {
        var random = new SeededRandom(7);
        var results = Enumerable.Range(0, 200).Select(_ => Bell().MeasureAll(random)).ToList();
        Assert.All(results, r => Assert.True(r is "00" or "11"));
        Assert.Contains("00", results);
        Assert.Contains("11", results);
    }

    [Fact]
    public void Measuring_one_qubit_collapses_its_partner()
    {
        var s = Bell();
        Assert.Equal(1, s.Measure(0, new FixedRandom(0.1)));   // 0.1 < P(1) = 0.5
        Assert.Equal(1.0, s.ProbabilityOfOne(1), 9);
        Assert.Equal(1.0, s.Probability("11"), 9);
    }

    [Fact]
    public void CNOT_with_control_zero_does_nothing()
    {
        var s = StateVector.Zero(2);
        s.Cnot(0, 1);
        Assert.Equal(1.0, s.Probability("00"), 9);
    }

    [Fact]
    public void CNOT_can_point_upward()
    {
        var s = StateVector.Zero(2);
        s.Apply(Gates.X, 1);
        s.Cnot(1, 0);
        Assert.Equal(1.0, s.Probability("11"), 9);
    }

    [Fact]
    public void Controlled_Z_is_symmetric()
    {
        StateVector Run(int c, int t)
        {
            var s = StateVector.Zero(2);
            s.Apply(Gates.H, 0);
            s.Apply(Gates.H, 1);
            s.ApplyControlled(Gates.Z, c, t);
            return s;
        }
        var (a, b) = (Run(0, 1), Run(1, 0));
        foreach (var label in new[] { "00", "01", "10", "11" })
            Assert.Equal(a.Amplitude(label).Real, b.Amplitude(label).Real, 9);
        Assert.Equal(-0.5, a.Amplitude("11").Real, 9);
    }

    [Fact]
    public void Gates_on_different_qubits_commute()
    {
        var a = StateVector.Zero(2); a.Apply(Gates.X, 0); a.Apply(Gates.H, 1);
        var b = StateVector.Zero(2); b.Apply(Gates.H, 1); b.Apply(Gates.X, 0);
        Assert.Equal(a.Amplitude("11").Real, b.Amplitude("11").Real, 9);
        Assert.Equal(a.Amplitude("10").Real, b.Amplitude("10").Real, 9);
    }

    [Fact]
    public void A_GHZ_state_of_five_qubits_has_two_outcomes()
    {
        var s = StateVector.Zero(5);
        s.Apply(Gates.H, 0);
        for (var q = 1; q < 5; q++) s.Cnot(0, q);
        Assert.Equal(0.5, s.Probability("00000"), 9);
        Assert.Equal(0.5, s.Probability("11111"), 9);
    }

    [Fact]
    public void Twenty_qubits_fit_in_memory_and_time()
    {
        var watch = Stopwatch.StartNew();
        var s = StateVector.Zero(20);
        for (var q = 0; q < 20; q++) s.Apply(Gates.H, q);
        Assert.Equal(1 << 20, s.Dimension);
        Assert.Equal(1.0 / (1 << 20), s.Probability(123_456), 12);
        Assert.True(watch.Elapsed < TimeSpan.FromSeconds(5), "A 2ⁿ × 2ⁿ matrix per gate would never finish.");
    }

    [Fact]
    public void Wrong_qubits_are_rejected()
    {
        var s = StateVector.Zero(2);
        Assert.Throws<ArgumentOutOfRangeException>(() => s.Apply(Gates.X, 2));
        Assert.Throws<ArgumentException>(() => s.Cnot(1, 1));
        Assert.Throws<ArgumentException>(() => s.Probability("1"));
    }
}
