namespace QubitLab;

/// <summary>
/// What a circuit costs: its gates, its gates on two or more qubits, and its depth
/// (the number of layers when gates on different qubits run at the same time).
/// </summary>
public sealed record CircuitStats(int Gates, int TwoQubitGates, int Depth)
{
    public static CircuitStats Of(Circuit circuit)
    {
        var counter = new Counter(circuit.Qubits);
        foreach (var step in circuit.Instructions) step.Accept(counter);
        return new(counter.Gates, counter.TwoQubitGates, counter.Layers.Max());
    }

    private sealed class Counter(int qubits) : IInstructionVisitor
    {
        public int Gates, TwoQubitGates;
        public readonly int[] Layers = new int[qubits];

        public void Visit(GateOp op) => Count(op.Qubits);
        public void Visit(ControlledOp op) => Count(op.Qubits);
        public void Visit(PhaseOracleOp op) => Count(op.Qubits);

        public void Visit(SubcircuitOp op)
        {
            foreach (var step in op.Body.Instructions) step.Accept(this);   // a subcircuit costs what its steps cost
        }

        private void Count(IReadOnlyList<int> qs)
        {
            Gates++;
            if (qs.Count > 1) TwoQubitGates++;
            var layer = qs.Max(q => Layers[q]) + 1;
            foreach (var q in qs) Layers[q] = layer;
        }
    }
}
