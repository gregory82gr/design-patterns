namespace Cafe;

// Where the accountant's record goes. Production writes a file; tests use memory.
public interface IOrderLog
{
    void Write(string entry);
}

public sealed class FileOrderLog(string path = "orders.log") : IOrderLog
{
    public void Write(string entry) => File.AppendAllText(path, entry + Environment.NewLine);
}
