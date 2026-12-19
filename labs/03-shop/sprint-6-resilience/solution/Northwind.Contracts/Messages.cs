namespace Northwind.Contracts;

// Integration messages between services. Public, versioned contracts:
// unlike domain events, they must not change shape casually.
// Sprint 5: Ordering's checkout saga sends commands and listens for replies.
public sealed record StockLine(string Sku, int Quantity);

// Inventory
public sealed record ReserveStock(int OrderId, IReadOnlyList<StockLine> Lines);
public sealed record ReleaseStock(int OrderId);
public sealed record StockReserved(int OrderId);
public sealed record StockRejected(int OrderId, string Reason);

// Payments
public sealed record ChargePayment(int OrderId, decimal Amount);
public sealed record RefundPayment(int OrderId, decimal Amount);
public sealed record PaymentSucceeded(int OrderId, string TransactionId);
public sealed record PaymentFailed(int OrderId, string Reason);
public sealed record PaymentUnavailable(int OrderId); // sprint 6: the provider could not be reached
public sealed record PaymentRefunded(int OrderId);
