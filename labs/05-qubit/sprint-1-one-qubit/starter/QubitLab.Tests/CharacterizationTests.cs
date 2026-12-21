using QubitLab;
using Xunit;

namespace QubitLab.Tests;

// What the notebook simulator does today, recorded before anything is changed.
// Measure() uses a new Random every time, so only certain outcomes can be tested.
public class CharacterizationTests
{
    [Fact]
    public void A_new_qubit_is_zero()
    {
        Assert.Equal(1.0, new QuantumSim().ProbabilityOfZero(), 9);
    }

    [Fact]
    public void X_flips_the_qubit()
    {
        var sim = new QuantumSim();
        sim.Apply("X");
        Assert.Equal(0.0, sim.ProbabilityOfZero(), 9);
    }

    [Fact]
    public void H_gives_a_fair_coin()
    {
        var sim = new QuantumSim();
        sim.Apply("H");
        Assert.Equal(0.5, sim.ProbabilityOfZero(), 9);
    }

    [Fact]
    public void H_twice_returns_to_zero()
    {
        var sim = new QuantumSim();
        sim.Apply("H");
        sim.Apply("H");
        Assert.Equal(1.0, sim.ProbabilityOfZero(), 9);
    }

    [Fact]
    public void Z_between_two_H_flips_the_qubit()
    {
        var sim = new QuantumSim();
        sim.Apply("H");
        sim.Apply("Z");
        sim.Apply("H");
        Assert.Equal(0.0, sim.ProbabilityOfZero(), 9);
    }

    [Fact]
    public void Measuring_a_one_always_gives_one()
    {
        var sim = new QuantumSim();
        sim.Apply("X");
        Assert.Equal(1, sim.Measure());
    }

    // Known bug: S does nothing. S·S should be Z, so H S S H should flip the qubit like H Z H.
    [Fact]
    public void Known_bug_S_gate_does_nothing()
    {
        var sim = new QuantumSim();
        foreach (var g in new[] { "H", "S", "S", "H" }) sim.Apply(g);
        Assert.Equal(1.0, sim.ProbabilityOfZero(), 9);
    }
}
