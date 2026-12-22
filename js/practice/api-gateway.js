/* Practice steps: API Gateway. The format is described in js/practice.js. */
DPS.practice['api-gateway'] = [
  {
    kind: 'draw',
    task: 'Both clients call the gateway, and only the gateway. The gateway calls the services. The arrows to two of them are already there. Draw the missing three.',
    palette: [['dep', 'calls', 'dep']],
    missing: ['a', 'b', 'c'],
    picks: { a: ['dep'], b: ['dep'], c: ['dep'] },
    why: { a: 'The client needs to know one address.' }
  },
  {
    kind: 'gaps',
    task: 'The product page needs data from two services. The gateway asks both at the same time and sends one answer. Complete it.',
    code: `
public interface ICatalog { Task<string> Name(int id); }
public interface IStock { Task<int> Left(int id); }
public record ProductPage(string Name, int Left);

public class ProductGateway(ICatalog catalog, IStock stock)
{
    public async Task<ProductPage> Get(int id)
    {
        Task<string> name = [[catalog]].Name(id);     // starts, without waiting
        Task<int> left = stock.[[Left]](id);          // starts too
        return new [[ProductPage]]([[await]] name, await left);
    }
}`,
    hints: ['which service knows the name?', 'what do we ask the stock?', 'one answer that holds both results.', 'which keyword waits for a result?'],
    after: 'The phone makes one call instead of two.'
  },
  {
    kind: 'write',
    task: 'A gateway also decides where a request goes. Write a class <code>Router</code> with a method <code>ServiceFor</code>. Paths that start with <code>/orders</code> go to <code>"order-service"</code>, paths that start with <code>/products</code> go to <code>"product-service"</code>, and for anything else the answer is <code>null</code>.',
    start: `public class Router
{
    public string? ServiceFor(string path)
    {

    }
}
`,
    checks: [
      ['it looks at the beginning of the path', /\.StartsWith\("/, 'use <code>path.StartsWith("/orders")</code>.'],
      ['orders go to the order service', /"\/orders[\s\S]*?"order-service"/, 'write <code>if (path.StartsWith("/orders")) return "order-service";</code>.'],
      ['products go to the product service', /"\/products[\s\S]*?"product-service"/, 'write the same for <code>/products</code>.'],
      ['anything else gives <code>null</code>', /null/, 'end the method with <code>return null;</code>.']],
    solution: `
public class Router
{
    public string? ServiceFor(string path)
    {
        if (path.StartsWith("/orders")) return "order-service";
        if (path.StartsWith("/products")) return "product-service";
        return null;
    }
}`,
    after: 'In a real project, YARP does this from a configuration file.'
  }
];
