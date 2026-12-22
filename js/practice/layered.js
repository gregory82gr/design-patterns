/* Practice steps: Layered architecture. The format is described in js/practice.js. */
DPS.practice['layered'] = [
  {
    kind: 'draw',
    task: 'Every layer depends only on the one below it. Start at the top and draw the three arrows down to the database.',
    palette: [['dep', 'depends on', 'dep']],
    missing: ['d1', 'd2', 'd3'],
    picks: { d1: ['dep'], d2: ['dep'], d3: ['dep'] },
    why: { d1: 'The screens know the business logic. The business logic doesn\u2019t know the screens.' }
  },
  {
    kind: 'gaps',
    task: 'One small class for each layer. Each of them asks the layer below. Complete it.',
    code: `
// data access
public interface IProductData { decimal Price(string product); }

// business logic
public class PriceService([[IProductData]] data)
{
    public decimal WithTax(string product) => [[data]].Price(product) * 1.24m;
}

// presentation
public class PricePage([[PriceService]] prices)
{
    public string Show(string product) => $"{product}: {prices.[[WithTax]](product)} euro";
}`,
    hints: ['what does the middle layer need from below?', 'who knows the price?', 'the page asks the middle layer, not the data.', 'the customer wants the price with tax.'],
    after: 'The page doesn\u2019t know about the tax rate, and the data class doesn\u2019t know there is a page.'
  },
  {
    kind: 'write',
    task: 'Write a class for the <b>middle</b> layer. <code>StockService</code> receives an <code>IStockData</code>, and its method <code>IsLow</code> says <code>true</code> when fewer than 5 pieces are left.',
    given: `
public interface IStockData { int Count(string product); }     // the layer below`,
    start: `public class StockService
{

}
`,
    checks: [
      ['it receives the layer below', /\bStockService\(IStockData \w+\)/, 'put it in the constructor: <code>StockService(IStockData data)</code>.'],
      ['it has the method <code>IsLow</code>', /bool IsLow\(string \w+\)/, 'write <code>public bool IsLow(string product)</code>.'],
      ['it asks how many are left', /\w+\.Count\(\w+\)/, 'call <code>data.Count(product)</code>.'],
      ['it compares the number with 5', /<5|<=4|5>/, 'the rule is <code>&lt; 5</code>.'],
      ['it doesn\u2019t write on the screen', /^(?![\s\S]*Console\.)/, 'leave the screen to the layer above. This layer only gives the answer.']],
    solution: `
public class StockService(IStockData data)
{
    public bool IsLow(string product) => data.Count(product) < 5;
}`
  }
];
