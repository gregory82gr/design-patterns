/* Practice steps: Sequence Diagram. The format is described in js/practice.js. */
DPS.practice['uml-sequence'] = [
  {
    kind: 'sequence', title: 'Three messages',
    task: 'You order a coffee. The <b>customer</b> asks the <b>waiter</b>, the waiter asks the <b>kitchen</b> to make it, and the kitchen gives the coffee back to the waiter.',
    lifelines: [['c', 'Customer'], ['w', 'Waiter'], ['k', 'Kitchen']],
    messages: [['c', 'w', 'Order("latte")'], ['w', 'k', 'Make("latte")'], ['k', 'w', 'the coffee', 'reply']]
  },
  {
    kind: 'sequence', title: 'From C# to a diagram',
    task: 'Follow the code as if you were the computer: which object calls which, and what comes back? Six messages. The page starts everything by calling <code>PlaceOrder</code>.',
    code: `
public interface IStock { bool Has(string product); }
public interface IPayment { string Charge(decimal amount); }

public class OrderService(IStock stock, IPayment payment)
{
    public string PlaceOrder(string product, decimal price)
    {
        bool inStock = stock.Has(product);
        if (!inStock) return "sold out";
        string receipt = payment.Charge(price);
        return $"ordered, receipt {receipt}";
    }
}`,
    lifelines: [['p', 'Page'], ['o', 'OrderService'], ['s', 'Stock'], ['m', 'Payment']],
    messages: [['p', 'o', 'PlaceOrder(...)'], ['o', 's', 'Has(product)'], ['s', 'o', 'true', 'reply'], ['o', 'm', 'Charge(price)'], ['m', 'o', 'receipt', 'reply'], ['o', 'p', '"ordered, ..."', 'reply']]
  }
];
