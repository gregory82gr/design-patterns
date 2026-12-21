namespace QubitLab;

/// <summary>A quantum circuit as data: a register size and a list of instructions. Immutable.</summary>
public sealed class Circuit
{
    internal Circuit(int qubits, IInstruction[] instructions)
    {
        Qubits = qubits;
        Instructions = instructions;
    }

    public int Qubits { get; }
    public IReadOnlyList<IInstruction> Instructions { get; }

    public static CircuitBuilder Create(int qubits) => new(qubits);

    /// <summary>The circuit that undoes this one: the inverse of every step, in reverse order.</summary>
    public Circuit Inverse() => new(Qubits, Instructions.Reverse().Select(i => i.Inverse()).ToArray());

    /// <summary>This circuit followed by another one on the same register.</summary>
    public Circuit Then(Circuit next)
    {
        if (next.Qubits != Qubits) throw new ArgumentException("Both circuits need the same number of qubits.");
        return new(Qubits, [.. Instructions, .. next.Instructions]);
    }

    public override string ToString() => CircuitDiagram.Draw(this);
}

/// <summary>Builds a circuit step by step (Builder). Each qubit index is checked when it is added.</summary>
public sealed class CircuitBuilder
{
    private readonly List<IInstruction> _steps = [];

    public CircuitBuilder(int qubits)
    {
        if (qubits is < 1 or > 26) throw new ArgumentOutOfRangeException(nameof(qubits), "Between 1 and 26 qubits.");
        Qubits = qubits;
    }

    public int Qubits { get; }

    public CircuitBuilder Add(IInstruction step)
    {
        foreach (var q in step.Qubits)
            if (q < 0 || q >= Qubits) throw new ArgumentOutOfRangeException(nameof(step), $"Qubit {q} is not in a register of {Qubits}.");
        if (step.Qubits.Distinct().Count() != step.Qubits.Count) throw new ArgumentException("A step can't use the same qubit twice.");
        _steps.Add(step);
        return this;
    }

    public CircuitBuilder Gate(Gate gate, int target) => Add(new GateOp(gate, target));
    public CircuitBuilder H(int q) => Gate(Gates.H, q);
    public CircuitBuilder X(int q) => Gate(Gates.X, q);
    public CircuitBuilder Y(int q) => Gate(Gates.Y, q);
    public CircuitBuilder Z(int q) => Gate(Gates.Z, q);
    public CircuitBuilder S(int q) => Gate(Gates.S, q);
    public CircuitBuilder T(int q) => Gate(Gates.T, q);
    public CircuitBuilder Rx(int q, double theta) => Gate(Gates.Rx(theta), q);
    public CircuitBuilder Ry(int q, double theta) => Gate(Gates.Ry(theta), q);
    public CircuitBuilder Rz(int q, double theta) => Gate(Gates.Rz(theta), q);
    public CircuitBuilder Controlled(Gate gate, int control, int target) => Add(new ControlledOp(gate, control, target));
    public CircuitBuilder Cnot(int control, int target) => Controlled(Gates.X, control, target);
    public CircuitBuilder Cz(int control, int target) => Controlled(Gates.Z, control, target);

    /// <summary>A phase oracle that marks the basis states for which the predicate is true.</summary>
    public CircuitBuilder Oracle(string name, Func<int, bool> marked) =>
        Add(new PhaseOracleOp(name, Qubits, Enumerable.Range(0, 1 << Qubits).Where(marked).ToHashSet()));

    /// <summary>Adds a whole circuit as one named step.</summary>
    public CircuitBuilder Append(string name, Circuit body)
    {
        if (body.Qubits != Qubits) throw new ArgumentException("The subcircuit needs the same number of qubits.");
        return Add(new SubcircuitOp(name, body));
    }

    /// <summary>A snapshot: later calls on the builder don't change circuits already built.</summary>
    public Circuit Build() => new(Qubits, _steps.ToArray());
}
