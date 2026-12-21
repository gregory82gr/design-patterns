using System.Numerics;

namespace QubitLab;

/// <summary>A one-qubit gate: a named 2×2 unitary matrix [[M00, M01], [M10, M11]].</summary>
public sealed record Gate(string Name, Complex M00, Complex M01, Complex M10, Complex M11)
{
    /// <summary>The conjugate transpose: the gate that undoes this one. X, Y, Z and H are their own adjoints.</summary>
    public Gate Adjoint()
    {
        var adjoint = new Gate(Name + "†",
            Complex.Conjugate(M00), Complex.Conjugate(M10),
            Complex.Conjugate(M01), Complex.Conjugate(M11));
        return SameMatrix(adjoint) ? this : adjoint;
    }

    private bool SameMatrix(Gate o) =>
        Complex.Abs(M00 - o.M00) + Complex.Abs(M01 - o.M01) + Complex.Abs(M10 - o.M10) + Complex.Abs(M11 - o.M11) < 1e-12;

    /// <summary>U†U = I, within a tolerance.</summary>
    public bool IsUnitary(double tolerance = 1e-9)
    {
        var a = Complex.Conjugate(M00) * M00 + Complex.Conjugate(M10) * M10;
        var b = Complex.Conjugate(M00) * M01 + Complex.Conjugate(M10) * M11;
        var d = Complex.Conjugate(M01) * M01 + Complex.Conjugate(M11) * M11;
        return Complex.Abs(a - 1) < tolerance && Complex.Abs(b) < tolerance && Complex.Abs(d - 1) < tolerance;
    }
}

/// <summary>The standard gates, and rotations by an angle.</summary>
public static class Gates
{
    private static readonly double R = 1 / Math.Sqrt(2);
    private static readonly Complex I = Complex.ImaginaryOne;

    public static readonly Gate Id = new("I", 1, 0, 0, 1);
    public static readonly Gate X = new("X", 0, 1, 1, 0);
    public static readonly Gate Y = new("Y", 0, -I, I, 0);
    public static readonly Gate Z = new("Z", 1, 0, 0, -1);
    public static readonly Gate H = new("H", R, R, R, -R);
    public static readonly Gate S = new("S", 1, 0, 0, I);
    public static readonly Gate T = new("T", 1, 0, 0, Complex.FromPolarCoordinates(1, Math.PI / 4));

    public static Gate Rx(double theta) => new($"Rx({theta:0.###})",
        Math.Cos(theta / 2), -I * Math.Sin(theta / 2), -I * Math.Sin(theta / 2), Math.Cos(theta / 2));

    public static Gate Ry(double theta) => new($"Ry({theta:0.###})",
        Math.Cos(theta / 2), -Math.Sin(theta / 2), Math.Sin(theta / 2), Math.Cos(theta / 2));

    public static Gate Rz(double theta) => new($"Rz({theta:0.###})",
        Complex.FromPolarCoordinates(1, -theta / 2), 0, 0, Complex.FromPolarCoordinates(1, theta / 2));

    public static Gate ByName(string name) => name switch
    {
        "I" => Id, "X" => X, "Y" => Y, "Z" => Z, "H" => H, "S" => S, "T" => T,
        _ => throw new ArgumentException($"Unknown gate '{name}'.", nameof(name))
    };
}
