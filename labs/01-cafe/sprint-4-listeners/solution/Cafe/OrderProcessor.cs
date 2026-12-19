using System.Globalization;

namespace Cafe;

// After sprint 4 the till announces OrderPlaced and does not care who listens.
// The static Log list is gone: hidden global state that every test shared.
public class OrderProcessor
{
    private readonly IClock _clock;
    private readonly IOrderLog _orderLog;
    private readonly IReadOnlyList<IOrderListener> _listeners;
    private readonly Menu _menu = new();
    private readonly PriceCalculator _calculator = new();
    private int _lastNumber;

    public OrderProcessor() : this(new SystemClock(), new FileOrderLog()) { }

    public OrderProcessor(IClock clock, IOrderLog orderLog, IEnumerable<IOrderListener>? listeners = null)
    {
        _clock = clock;
        _orderLog = orderLog;
        _listeners = (listeners ?? Array.Empty<IOrderListener>()).ToList();
    }

    public string Process(string orderText, string customerType, string? email)
    {
        var now = _clock.Now;
        var lines = OrderParser.Parse(orderText).Select(_menu.Price).ToList();
        var bill = _calculator.Calculate(lines, customerType, now);

        // The order is a fact once it is recorded. Only then do we tell anyone.
        _orderLog.Write(now.ToString("O") + " " + orderText + " " + bill.Total.ToString(CultureInfo.InvariantCulture));
        Publish(new OrderPlaced(++_lastNumber, lines, bill.Total, email, now));

        return ReceiptFormatter.Format(bill);
    }

    private void Publish(OrderPlaced order)
    {
        foreach (var listener in _listeners)
        {
            try
            {
                listener.OnOrderPlaced(order);
            }
            catch (Exception ex)
            {
                // One broken listener must not lose the sale or starve the others.
                _orderLog.Write($"WARN: {listener.GetType().Name} failed for order #{order.Number}: {ex.Message}");
            }
        }
    }
}
