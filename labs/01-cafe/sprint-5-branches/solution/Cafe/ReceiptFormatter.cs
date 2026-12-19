using System.Text;

namespace Cafe;

// Responsibility: how a bill looks on paper.
public static class ReceiptFormatter
{
    public static string Format(Bill bill, string header = "Brew & Byte")
    {
        var sb = new StringBuilder();
        sb.AppendLine(header);
        sb.AppendLine("-----------");
        foreach (var line in bill.Lines)
            sb.AppendLine(Row($"{line.Quantity} x {line.Description}", Money.Format(line.LineTotal)));
        sb.AppendLine("-----------");
        sb.AppendLine(Row("Subtotal", Money.Format(bill.Subtotal)));
        foreach (var d in bill.Discounts)
            sb.AppendLine(Row(d.Name, "-" + Money.Format(d.Amount)));
        sb.AppendLine(Row("Total", Money.Format(bill.Total)));
        return sb.ToString();
    }

    private static string Row(string label, string amount) => label.PadRight(30) + amount.PadLeft(8);
}
