namespace QubitLab;

/// <summary>One step of a circuit (Command): it knows its qubits, how to run itself and how to undo itself.</summary>
public interface IInstruction
{
    IReadOnlyList<int> Qubits { get; }
    void ApplyTo(StateVector state);
    IInstruction Inverse();
    void Accept(IInstructionVisitor visitor);
}

/// <summary>Analyses of a circuit (drawing, counting) without a type switch in every one of them.</summary>
public interface IInstructionVisitor
{
    void Visit(GateOp op);
    void Visit(ControlledOp op);
    void Visit(PhaseOracleOp op);
    void Visit(SubcircuitOp op);
}

public sealed record GateOp(Gate Gate, int Target) : IInstruction
{
    public IReadOnlyList<int> Qubits => [Target];
    public void ApplyTo(StateVector state) => state.Apply(Gate, Target);
    public IInstruction Inverse() => this with { Gate = Gate.Adjoint() };
    public void Accept(IInstructionVisitor visitor) => visitor.Visit(this);
}

public sealed record ControlledOp(Gate Gate, int Control, int Target) : IInstruction
{
    public IReadOnlyList<int> Qubits => [Control, Target];
    public void ApplyTo(StateVector state) => state.ApplyControlled(Gate, Control, Target);
    public IInstruction Inverse() => this with { Gate = Gate.Adjoint() };
    public void Accept(IInstructionVisitor visitor) => visitor.Visit(this);
}

/// <summary>
/// A phase oracle on the whole register: flips the sign of every marked basis state (Oracle pattern).
/// The simulator treats it as a black box; on hardware it would be compiled to gates.
/// </summary>
public sealed record PhaseOracleOp(string Name, int Width, IReadOnlySet<int> Marked) : IInstruction
{
    public IReadOnlyList<int> Qubits => Enumerable.Range(0, Width).ToArray();
    public void ApplyTo(StateVector state)
    {
        foreach (var index in Marked) state.FlipPhase(index);
    }
    public IInstruction Inverse() => this;   // flipping a sign twice changes nothing
    public void Accept(IInstructionVisitor visitor) => visitor.Visit(this);
}

/// <summary>A named circuit used as one step of a bigger one (Composite).</summary>
public sealed record SubcircuitOp(string Name, Circuit Body) : IInstruction
{
    public IReadOnlyList<int> Qubits => Body.Instructions.SelectMany(i => i.Qubits).Distinct().Order().ToArray();
    public void ApplyTo(StateVector state)
    {
        foreach (var step in Body.Instructions) step.ApplyTo(state);
    }
    public IInstruction Inverse() => new SubcircuitOp(Name + "†", Body.Inverse());
    public void Accept(IInstructionVisitor visitor) => visitor.Visit(this);
}
