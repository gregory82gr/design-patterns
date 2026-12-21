using QubitLab;
using Xunit;

namespace QubitLab.Tests;

// QLAB-139: Grover and Deutsch–Jozsa for the course, built from reusable pattern modules.
public class Sprint4_PatternsTests
{
    private static StateVector Run(Circuit c) => new Simulator(new SeededRandom(1)).Run(c);

    [Fact]
    public void Uniform_superposition_gives_every_outcome_the_same_chance()
    {
        var s = Run(QuantumPatterns.UniformSuperposition(3));
        for (var i = 0; i < 8; i++) Assert.Equal(1.0 / 8, s.Probability(i), 9);
    }

    [Fact]
    public void A_phase_oracle_flips_only_the_marked_amplitudes()
    {
        var c = QuantumPatterns.UniformSuperposition(2).Then(QuantumPatterns.PhaseOracle(2, i => i == 2));
        var s = Run(c);
        Assert.Equal(-0.5, s.Amplitude("10").Real, 9);
        Assert.Equal(0.5, s.Amplitude("01").Real, 9);
        Assert.Equal(0.25, s.Probability("10"), 9);   // a sign alone changes no probability
    }

    [Fact]
    public void An_oracle_is_its_own_inverse()
    {
        var oracle = QuantumPatterns.PhaseOracle(3, i => i % 3 == 0);
        var c = QuantumPatterns.UniformSuperposition(3).Then(oracle).Then(oracle.Inverse());
        Assert.Equal(0.125 * Math.Sqrt(8), Run(c).Amplitude("000").Real, 9);
    }

    [Fact]
    public void Grover_finds_one_item_in_eight_with_two_rounds()
    {
        var s = Run(QuantumPatterns.Grover(3, i => i == 5));
        Assert.Equal(2, QuantumPatterns.OptimalIterations(3, 1));
        Assert.True(s.Probability("101") > 0.94);
    }

    [Fact]
    public void Too_many_rounds_overshoot()
    {
        var s = Run(QuantumPatterns.Grover(3, i => i == 5, iterations: 4));
        Assert.True(s.Probability("101") < 0.05);
    }

    [Fact]
    public void Two_marked_items_of_eight_need_one_round()
    {
        var s = Run(QuantumPatterns.Grover(3, i => i is 1 or 6));
        Assert.Equal(1.0, s.Probability("001") + s.Probability("110"), 9);
    }

    [Fact]
    public void The_rounds_grow_with_the_square_root()
    {
        Assert.Equal(25, QuantumPatterns.OptimalIterations(10, 1));
        Assert.Equal(50, QuantumPatterns.OptimalIterations(12, 1));
    }

    [Fact]
    public void Grover_on_twelve_qubits_finds_its_item()
    {
        var s = Run(QuantumPatterns.Grover(12, i => i == 3000));
        Assert.True(s.Probability(3000) > 0.99);
    }

    [Fact]
    public void Nothing_marked_is_an_error()
    {
        Assert.Throws<ArgumentException>(() => QuantumPatterns.Grover(3, _ => false));
    }

    [Fact]
    public void Deutsch_Jozsa_tells_constant_from_balanced_in_one_run()
    {
        Assert.True(QuantumPatterns.IsConstant(Run(QuantumPatterns.DeutschJozsa(4, _ => true))));
        Assert.True(QuantumPatterns.IsConstant(Run(QuantumPatterns.DeutschJozsa(4, _ => false))));
        Assert.False(QuantumPatterns.IsConstant(Run(QuantumPatterns.DeutschJozsa(4, x => x % 2 == 1))));
        Assert.False(QuantumPatterns.IsConstant(Run(QuantumPatterns.DeutschJozsa(4, x => x >= 8))));
    }

    [Fact]
    public void A_subcircuit_costs_what_its_steps_cost()
    {
        var inner = Circuit.Create(2).H(0).Cnot(0, 1).Build();
        var outer = Circuit.Create(2).Append("Bell", inner).Append("Bell", inner).Build();
        Assert.Equal(new CircuitStats(Gates: 4, TwoQubitGates: 2, Depth: 4), CircuitStats.Of(outer));
    }

    [Fact]
    public void The_diagram_shows_a_subcircuit_as_one_box()
    {
        var c = Circuit.Create(2).Append("Bell", Circuit.Create(2).H(0).Cnot(0, 1).Build()).X(1).Build();
        Assert.Equal("q0: ─[Bell]────\nq1: ─[Bell]──X─", CircuitDiagram.Draw(c));
    }

    [Fact]
    public void The_inverse_of_a_subcircuit_undoes_it()
    {
        var bell = Circuit.Create(2).H(0).T(0).Cnot(0, 1).Build();
        var c = Circuit.Create(2).Append("Bell", bell).Build();
        Assert.Equal(1.0, Run(c.Then(c.Inverse())).Probability("00"), 9);
        Assert.Equal("Bell†", ((SubcircuitOp)c.Inverse().Instructions[0]).Name);
    }
}
