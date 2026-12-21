using QubitLab;
using Xunit;

namespace QubitLab.Tests;

// QLAB-127: circuits as data, so the course can draw them, count them and run them many times.
public class Sprint3_CircuitsTests
{
    private static Circuit Bell() => Circuit.Create(2).H(0).Cnot(0, 1).Build();

    [Fact]
    public void The_builder_records_steps_in_order()
    {
        var c = Bell();
        Assert.Equal(2, c.Qubits);
        Assert.Equal(new GateOp(Gates.H, 0), c.Instructions[0]);
        Assert.Equal(new ControlledOp(Gates.X, 0, 1), c.Instructions[1]);
    }

    [Fact]
    public void A_built_circuit_does_not_change_when_the_builder_goes_on()
    {
        var builder = Circuit.Create(1).H(0);
        var first = builder.Build();
        builder.X(0);
        Assert.Single(first.Instructions);
        Assert.Equal(2, builder.Build().Instructions.Count);
    }

    [Fact]
    public void The_builder_rejects_qubits_outside_the_register()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => Circuit.Create(2).H(2));
        Assert.Throws<ArgumentException>(() => Circuit.Create(2).Cnot(1, 1));
    }

    [Fact]
    public void Running_a_Bell_circuit_gives_a_Bell_state()
    {
        var state = new Simulator(new SeededRandom(1)).Run(Bell());
        Assert.Equal(0.5, state.Probability("00"), 9);
        Assert.Equal(0.5, state.Probability("11"), 9);
    }

    [Fact]
    public void Sampling_gives_counts_that_add_up_to_the_shots()
    {
        var counts = new Simulator(new SeededRandom(1)).Sample(Bell(), 1000);
        Assert.Equal(1000, counts.Values.Sum());
        Assert.Equal(["00", "11"], counts.Keys);
        Assert.InRange(counts["00"], 430, 570);
    }

    [Fact]
    public void Sampling_with_the_same_seed_is_repeatable()
    {
        var a = new Simulator(new SeededRandom(5)).Sample(Bell(), 500);
        var b = new Simulator(new SeededRandom(5)).Sample(Bell(), 500);
        Assert.Equal(a, b);
    }

    [Fact]
    public void Sampling_draws_one_random_number_per_shot()
    {
        var random = new FixedRandom(0.25, 0.75);
        var counts = new Simulator(random).Sample(Bell(), 2);
        Assert.Equal(2, random.Calls);
        Assert.Equal(1, counts["00"]);
        Assert.Equal(1, counts["11"]);
    }

    [Fact]
    public void Zero_shots_are_rejected()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => new Simulator(new SeededRandom(1)).Sample(Bell(), 0));
    }

    [Fact]
    public void A_circuit_followed_by_its_inverse_does_nothing()
    {
        var c = Circuit.Create(3).H(0).T(0).Cnot(0, 1).S(1).Ry(2, 0.4).Cz(1, 2).Build();
        var state = new Simulator(new SeededRandom(1)).Run(c.Then(c.Inverse()));
        Assert.Equal(1.0, state.Probability("000"), 9);
    }

    [Fact]
    public void Gates_on_different_qubits_share_a_layer()
    {
        var c = Circuit.Create(3).H(0).H(1).Cnot(0, 1).X(2).Build();
        Assert.Equal(new CircuitStats(Gates: 4, TwoQubitGates: 1, Depth: 2), CircuitStats.Of(c));
    }

    [Fact]
    public void A_GHZ_chain_is_as_deep_as_it_is_long()
    {
        var b = Circuit.Create(5).H(0);
        for (var q = 0; q < 4; q++) b.Cnot(q, q + 1);
        Assert.Equal(5, CircuitStats.Of(b.Build()).Depth);
    }

    [Fact]
    public void The_diagram_has_one_line_per_qubit()
    {
        var c = Circuit.Create(3).H(0).Cnot(0, 2).Build();
        Assert.Equal("q0: ─H──●─\nq1: ────│─\nq2: ────X─", CircuitDiagram.Draw(c));
    }
}
