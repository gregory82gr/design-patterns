/* Practice steps: Decorator. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['decorator'] = [
    {
      kind: 'draw',
      task: 'The concrete component <b>implements</b> the interface Component. The decorator does <b>two</b> things: it <b>implements</b> Component, and it also <b>keeps</b> a Component inside.',
      missing: ['e1', 'e2', 'e3'],
      why: { e2: 'From outside, the wrapper looks like the thing it wraps.', e3: 'Inside it holds another component, maybe another wrapper.' }
    },
    {
      kind: 'gaps',
      task: 'Coffee, and milk as a wrapper around it. The wrapper asks the drink inside for its price and adds its own part. Complete it.',
      code: `
public interface IDrink { decimal Price(); }

public class Coffee : IDrink { public decimal Price() => 2.00m; }

public class WithMilk([[IDrink]] inner) : [[IDrink]]
{
    public decimal Price() => [[inner]].Price() + 0.50m;
}`,
      hints: ['it can wrap any drink, also one that is already wrapped.', 'with milk, it is still a drink.', 'ask the drink inside first.'],
      after: '<code>new WithMilk(new WithMilk(new Coffee()))</code> costs 3.00: double milk, with no new class.'
    },
    {
      kind: 'write',
      task: 'Write <code>LoudGreeter</code>. It wraps any <code>IGreeter</code> and returns the same greeting in capital letters.',
      given: `
public interface IGreeter { string Greet(string name); }

public class PoliteGreeter : IGreeter
{
    public string Greet(string name) => $"Hello, {name}";
}`,
      start: `public class LoudGreeter
{

}
`,
      checks: [
        ['<code>LoudGreeter</code> is an <code>IGreeter</code>', is('LoudGreeter', 'IGreeter'), 'it must look like a greeter from outside: end the first line with <code>: IGreeter</code>.'],
        ['it receives another <code>IGreeter</code>', /\bLoudGreeter\(IGreeter \w+\)/, 'put it in the constructor: <code>LoudGreeter(IGreeter inner)</code>. Ask for the interface, so that it can wrap any greeter.'],
        ['it asks the inner one first', /\w+\.Greet\(\w+\)/, 'call <code>inner.Greet(name)</code>.'],
        ['it adds its own part: capital letters', /\.ToUpper(Invariant)?\(\)/, 'add <code>.ToUpper()</code> to the text you got.']],
      solution: `
public class LoudGreeter(IGreeter inner) : IGreeter
{
    public string Greet(string name) => inner.Greet(name).ToUpper();
}`
    }
  ];
})();
