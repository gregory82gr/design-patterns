namespace Northwind.Contracts;

// Integration events and replies. Public, versioned contracts between services:
// unlike domain events, they must not change shape casually.
public sealed record StockLine(string Sku, int Quantity);

public sealed record OrderSubmitted(int OrderId, IReadOnlyList<StockLine> Lines);
public sealed record OrderWithdrawn(int OrderId);

public sealed record StockReserved(int OrderId);
public sealed record StockRejected(int OrderId, string Reason);
