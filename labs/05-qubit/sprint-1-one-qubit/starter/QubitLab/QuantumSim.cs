namespace QubitLab;

// One qubit, simulated. Ported to C# from an intern's Python notebook.
// "Complex numbers? We never needed them so far."
public class QuantumSim
{
    public double A = 1;   // amplitude of |0⟩
    public double B = 0;   // amplitude of |1⟩

    public void Apply(string gate)
    {
        double a = A, b = B;
        switch (gate)
        {
            case "X": A = b; B = a; break;
            case "Z": B = -b; break;
            case "H": A = (a + b) / Math.Sqrt(2); B = (a - b) / Math.Sqrt(2); break;
            case "S": break;   // TODO: S needs an i somewhere. Skipped for now.
            default: Console.WriteLine("Unknown gate " + gate); break;
        }
    }

    public double ProbabilityOfZero() => A * A;

    public int Measure()
    {
        var r = new Random().NextDouble();
        var result = r < ProbabilityOfZero() ? 0 : 1;
        Console.WriteLine($"Measured {result}");
        return result;
    }
}
