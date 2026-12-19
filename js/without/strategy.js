DPS.patterns.strategy.without = {
  title: 'Without the pattern',
  intro: `<p>Before Strategy, most code looks like this: an <code>enum</code> for the shipping method and a <code>switch</code> wherever the method matters. It is simple, readable and works fine on day one. The trouble starts when requirements change, and they always do. Pick a change request and compare the cost on both sides.</p>`,
  naive: {
    label: 'enum + switch',
    code: `
public enum ShippingMethod { Standard, Express, Eco } // @enum

public sealed class ShippingCalculator // @calc
{
    public decimal Quote(Order order, ShippingMethod method) // @quote
    {
        switch (method) // @switch
        {
            case ShippingMethod.Standard: // @std
                return 4.99m + order.WeightKg * 0.5m; // @std
            case ShippingMethod.Express: // @exp
                return 14.99m + order.WeightKg * 1.2m; // @exp
            case ShippingMethod.Eco: // @eco
                return 2.49m + order.WeightKg * 0.3m; // @eco
            default: // @default
                throw new ArgumentOutOfRangeException(nameof(method)); // @default
        }
    }

    public string DeliveryEstimate(ShippingMethod method) => method switch // @eta
    {
        ShippingMethod.Standard => "3-5 days", // @eta
        ShippingMethod.Express => "next day", // @eta
        _ => "5-8 days" // @eta
    };
}

public sealed class InvoiceService // @invoice
{
    public string ShippingLine(ShippingMethod method) => method switch // @invoice
    {
        ShippingMethod.Standard => "Standard shipping", // @invoice
        ShippingMethod.Express => "Express shipping", // @invoice
        ShippingMethod.Eco => "Eco shipping", // @invoice
        _ => throw new ArgumentOutOfRangeException(nameof(method)) // @invoice
    };
}`
  },
  pattern: {
    label: 'With Strategy',
    code: `
public interface IShippingStrategy // @iface
{
    string DisplayName { get; } // @iface
    string DeliveryEstimate { get; } // @iface
    decimal Calculate(Order order); // @iface
}

public sealed class StandardShipping : IShippingStrategy { /* ... */ } // @std
public sealed class ExpressShipping : IShippingStrategy // @exp
{
    public string DisplayName => "Express shipping"; // @exp
    public string DeliveryEstimate => "next day"; // @exp
    public decimal Calculate(Order order) => 14.99m + order.WeightKg * 1.2m; // @exp-calc
}
public sealed class EcoShipping : IShippingStrategy { /* ... */ } // @eco

public sealed class ShippingCalculator(IShippingStrategy strategy) // @calc
{
    public decimal Quote(Order order) => strategy.Calculate(order); // @calc
}

public sealed class InvoiceService // @invoice
{
    public string ShippingLine(IShippingStrategy s) => s.DisplayName; // @invoice
}`
  },
  scenarios: [
    {
      label: 'Add "Same-day" shipping',
      text: 'Marketing launches same-day delivery in Athens: \u20AC24.99 + \u20AC2/kg, "today", shown on invoices as "Same-day courier".',
      naive: { lines: ['enum', 'switch', 'default', 'eta', 'invoice'], verdict: 'err', result: '<b>4 edits in 3 types</b>, all of them already tested. Worse: <code>DeliveryEstimate</code> has a <code>_ =&gt;</code> fallback, so if you forget it the code compiles and silently tells customers "5-8 days" for same-day delivery.', metrics: { 'places edited': 4, 'types reopened': 3, 'new classes': 0 } },
      pattern: { lines: [], verdict: 'ok', result: '<b>One new class, zero edits.</b> The compiler forces you to implement all three members, so nothing can be forgotten.', added: `public sealed class SameDayShipping : IShippingStrategy
{
    public string DisplayName => "Same-day courier";
    public string DeliveryEstimate => "today";
    public decimal Calculate(Order order) => 24.99m + order.WeightKg * 2m;
}`, metrics: { 'places edited': 0, 'types reopened': 0, 'new classes': 1 } }
    },
    {
      label: 'Change the Express formula (fuel surcharge)',
      text: 'The carrier adds a 7% fuel surcharge to Express.',
      naive: { lines: ['exp', 'quote'], verdict: 'warn', result: 'The edit is small, but it lands in a method that contains <em>every</em> pricing rule. Reviewers and tests must consider Standard and Eco too, and two teams changing two carriers collide in the same method.', metrics: { 'rules in the edited method': 3 } },
      pattern: { lines: ['exp-calc'], verdict: 'ok', result: 'Only <code>ExpressShipping</code> changes. The blast radius of the change is exactly one rule.', metrics: { 'rules in the edited class': 1 } }
    },
    {
      label: 'Unit-test the Eco formula',
      text: 'You want a focused test for Eco pricing, and a test for the calculator that doesn\u2019t depend on any real price.',
      naive: { lines: ['calc', 'quote', 'eco'], verdict: 'warn', result: 'You can only reach Eco through the whole calculator and the enum. There is no way to test the calculator with a fake rule.', metrics: { 'isolated tests possible': 'no' } },
      pattern: { lines: ['eco', 'calc'], verdict: 'ok', result: '<code>new EcoShipping().Calculate(order)</code> tests the rule alone; <code>new ShippingCalculator(new FakeStrategy(10m))</code> tests the context alone.', metrics: { 'isolated tests possible': 'yes' } }
    },
    {
      label: 'A partner defines its own rule at runtime',
      text: 'A marketplace seller wants to plug in their own shipping price from their own assembly.',
      naive: { lines: ['enum'], verdict: 'err', result: 'Impossible: an <code>enum</code> is closed at compile time and only you can change it.', metrics: { 'extensible by others': 'no' } },
      pattern: { lines: ['iface'], verdict: 'ok', result: 'Any class implementing <code>IShippingStrategy</code> works, including one loaded from a plugin or registered in DI by key.', metrics: { 'extensible by others': 'yes' } }
    }
  ],
  smells: [
    ['Repeated switches', 'The same <code>switch</code> on <code>ShippingMethod</code> appears in several classes (Fowler, <em>Refactoring</em>, 2nd ed.). Each new case is a hunt for all of them.'],
    ['Shotgun surgery', 'One business change ("add same-day") forces small edits in many places.'],
    ['Divergent change', '<code>ShippingCalculator</code> changes whenever <em>any</em> carrier changes its price.'],
    ['Silent defaults', '<code>_ =&gt; ...</code> fallbacks hide missing cases from the compiler.']
  ],
  solid: [
    ['ocp', 'restored', 'Without it, adding a shipping option (say, a holiday rate) means editing the tested switch in OrderService. With it, you add a class and nothing else changes.'],
    ['srp', 'restored', 'Without it, one class knows every carrier\u2019s pricing. With it, each strategy is responsible to one carrier\u2019s rules.'],
    ['dip', 'restored', 'Without it, the calculator depends on concrete formulas. With it, it depends on <code>IShippingStrategy</code>, and concrete strategies are chosen in the composition root.'],
    ['lsp', 'tension', 'The pattern only works if every strategy keeps the same contract. A strategy that throws <code>NotSupportedException</code> for heavy parcels would break every context that uses it.'],
    ['isp', 'supports', 'Keep the strategy interface small and focused. If only some clients need <code>DeliveryEstimate</code>, consider a separate role interface.']
  ],
  takeaway: '<p>A <code>switch</code> is not wrong. It becomes a problem when the set of cases is <strong>open</strong> (it keeps growing) and the same switch is <strong>repeated</strong>. That is exactly when Strategy pays for itself.</p>'
};
