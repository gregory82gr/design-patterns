/* Practice steps: Open/Closed. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['ocp'] = [
    {
      kind: 'gaps',
      task: 'The till must accept new discounts without being edited. It only knows the interface <code>IDiscount</code>. Complete the code.',
      code: `
public interface IDiscount
{
    decimal Apply(decimal price);
}

public class StudentDiscount : [[IDiscount]]
{
    public decimal Apply(decimal price) => price * 0.9m;
}

public class Till(List<[[IDiscount]]> discounts)
{
    public decimal Total(decimal price)
    {
        foreach (var d in discounts) price = d.[[Apply]](price);
        return price;
    }
}`,
      hints: ['which interface does a discount implement?', 'the till must not know the name of any particular discount.', 'which method does every discount have?'],
      after: 'Nothing in <code>Till</code> names a particular discount, so a new one doesn\u2019t touch it.'
    },
    {
      kind: 'write',
      task: 'Now extend it. Write a <code>VoucherDiscount</code> that takes 5 euro off. The class <code>Till</code> stays exactly as it is: that is the point.',
      given: `
public interface IDiscount
{
    decimal Apply(decimal price);
}`,
      start: `public class VoucherDiscount
{

}
`,
      checks: [
        ['<code>VoucherDiscount</code> implements <code>IDiscount</code>', is('VoucherDiscount', 'IDiscount'), 'put <code>: IDiscount</code> after the name of the class.'],
        ['it has the method <code>Apply</code>', /decimal Apply\(decimal \w+\)/, 'copy the first line of the method from the interface and put <code>public</code> in front.'],
        ['it takes 5 off the price', /-=?\s*5/, 'the new price is the old price minus <code>5</code>.']],
      solution: `
public class VoucherDiscount : IDiscount
{
    public decimal Apply(decimal price) => price - 5m;
}`
    }
  ];
})();
