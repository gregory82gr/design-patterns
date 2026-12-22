/* Practice steps: Factory Method. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['factory-method'] = [
    {
      kind: 'draw',
      task: 'The concrete product <b>implements</b> the interface Product. The concrete creator <b>inherits from</b> Creator, and it <b>creates</b> the concrete product.',
      missing: ['e2', 'e3', 'e4'],
      why: { e4: 'This is the heart of the pattern: only the subclass knows which class it creates.' }
    },
    {
      kind: 'gaps',
      task: 'A bakery has the same steps for every order, but each shop bakes something different. The base class leaves one step open. Complete it.',
      code: `
public interface ICake { string Name { get; } }
public class AppleCake : ICake { public string Name => "Apple cake"; }

public abstract class Bakery
{
    protected [[abstract]] ICake Bake();      // each bakery decides

    public string Order()
    {
        ICake cake = [[Bake]]();
        return $"{cake.Name}, in a box";
    }
}

public class AppleBakery : Bakery
{
    protected [[override]] ICake Bake() => new [[AppleCake]]();
}`,
      hints: ['the base class has no body for this method: which keyword says so?', 'the base class calls its own factory method.', 'which keyword gives a body to an abstract method?', 'which cake does this bakery make?'],
      after: '<code>Order</code> never says <code>new</code>, so it works for cakes that don\u2019t exist yet.'
    },
    {
      kind: 'write',
      task: 'Open a second bakery. Write <code>CheeseBakery</code>, which bakes a <code>CheeseCake</code>. You only need the one step that is different.',
      given: `
public interface ICake { string Name { get; } }
public class CheeseCake : ICake { public string Name => "Cheesecake"; }

public abstract class Bakery
{
    protected abstract ICake Bake();
    public string Order() => $"{Bake().Name}, in a box";
}`,
      start: `public class CheeseBakery
{

}
`,
      checks: [
        ['<code>CheeseBakery</code> is a <code>Bakery</code>', is('CheeseBakery', 'Bakery'), 'put <code>: Bakery</code> after the name of the class.'],
        ['it overrides <code>Bake</code>', /protected override (ICake|CheeseCake) Bake\(\)/, 'write <code>protected override ICake Bake()</code>.'],
        ['it creates a <code>CheeseCake</code>', /new CheeseCake\(/, 'return <code>new CheeseCake()</code>.']],
      solution: `
public class CheeseBakery : Bakery
{
    protected override ICake Bake() => new CheeseCake();
}`
    }
  ];
})();
