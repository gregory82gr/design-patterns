using System.Text;

namespace QubitLab;

/// <summary>Draws a circuit as text, one line per qubit and one column per step.</summary>
public static class CircuitDiagram
{
    public static string Draw(Circuit circuit)
    {
        var drawer = new Drawer(circuit.Qubits);
        foreach (var step in circuit.Instructions) step.Accept(drawer);
        return drawer.ToString();
    }

    private sealed class Drawer : IInstructionVisitor
    {
        private readonly StringBuilder[] _lines;

        public Drawer(int qubits) =>
            _lines = Enumerable.Range(0, qubits).Select(q => new StringBuilder($"q{q}: ")).ToArray();

        public void Visit(GateOp op) => Column(new() { [op.Target] = op.Gate.Name });

        public void Visit(ControlledOp op)
        {
            var cells = new Dictionary<int, string> { [op.Control] = "●", [op.Target] = op.Gate.Name };
            for (var q = Math.Min(op.Control, op.Target) + 1; q < Math.Max(op.Control, op.Target); q++) cells[q] = "│";
            Column(cells);
        }

        public void Visit(PhaseOracleOp op) => Box(op.Name, op.Qubits);
        public void Visit(SubcircuitOp op) => Box(op.Name, op.Qubits);

        private void Box(string name, IReadOnlyList<int> qubits)
        {
            var cells = new Dictionary<int, string>();
            for (var q = qubits.Min(); q <= qubits.Max(); q++) cells[q] = $"[{name}]";
            Column(cells);
        }

        private void Column(Dictionary<int, string> cells)
        {
            var width = cells.Values.Max(c => c.Length);
            for (var q = 0; q < _lines.Length; q++)
                _lines[q].Append('─').Append((cells.GetValueOrDefault(q) ?? "").PadRight(width, '─')).Append('─');
        }

        public override string ToString() => string.Join("\n", _lines.Select(l => l.ToString()));
    }
}
