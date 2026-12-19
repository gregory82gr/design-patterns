using System.Globalization;

namespace Cafe;

// After sprint 1 the processor only coordinates: parse, price, calculate, format, record.
// Each step lives in a class with one reason to change.
public class OrderProcessor
{
    // Still here: kitchen tickets and emails are sprint 4's problem.
    public static List<string> Log = new();

    private readonly IClock _clock;
    private readonly IOrderLog _orderLog;
    private readonly Menu _menu = new();
    private readonly PriceCalculator _calculator = new();

    // Production keeps working exactly as before...
    public OrderProcessor() : this(new SystemClock(), new FileOrderLog()) { }

    // ...and tests can pass their own clock and log.
    public OrderProcessor(IClock clock, IOrderLog orderLog)
    {
        _clock = clock;
        _orderLog = orderLog;
    }

    public string Process(string orderText, string customerType, string? email)
    {
        var now = _clock.Now; // read the clock once, so every step sees the same time
        var lines = OrderParser.Parse(orderText).Select(_menu.Price).ToList();
        var bill = _calculator.Calculate(lines, customerType, now);

        _orderLog.Write(now.ToString("O") + " " + orderText + " " + bill.Total.ToString(CultureInfo.InvariantCulture));

        foreach (var food in lines.Where(l => !l.IsDrink))
            Log.Add($"KITCHEN: {food.Quantity} x {food.Description}");
        if (email != null)
            Log.Add($"EMAIL {email}: total {Money.Format(bill.Total)}");

        return ReceiptFormatter.Format(bill);
    }
}
