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
