/* Practice steps: Dependency injection and lifetimes. The format is described in js/practice.js. */
DPS.practice['dependency-injection'] = [
  {
    kind: 'gaps',
    task: 'The list of a small web shop. Each line tells the container what to create and how long it lives. The <b>cart</b> belongs to one request, the <b>clock</b> is the same for everybody, and a new <b>mail</b> object is created every time.',
    code: `
public static class Setup
{
    public static void AddShop(IServiceCollection services)
    {
        services.Add[[Scoped]]<ICart, Cart>();
        services.Add[[Singleton]]<IClock, SystemClock>();
        services.Add[[Transient]]<IMail, SmtpMail>();
    }
}

public interface ICart { }
public class Cart : ICart { }
public interface IClock { }
public class SystemClock : IClock { }
public interface IMail { }
public class SmtpMail : IMail { }`,
    hints: ['which lifetime means \u201Cone per request\u201D?', 'which lifetime means \u201Cone for the whole application\u201D?', 'which lifetime means \u201Ca new one every time\u201D?'],
    after: 'From short to long: transient, scoped, singleton.'
  },
  {
    kind: 'write',
    task: 'The shop greets its visitors by the time of day. Write a class <code>Greeter</code> that receives an <code>IClock</code> in its constructor and has a method <code>Greet</code>: before 12 it returns <code>"Good morning"</code>, later <code>"Hello"</code>.',
    given: `
public interface IClock { int Hour { get; } }`,
    start: `public class Greeter
{

}
`,
    checks: [
      ['the constructor receives an <code>IClock</code>', /\bGreeter\(IClock \w+\)/, 'the short way is <code>public class Greeter(IClock clock)</code>.'],
      ['a method <code>Greet</code> that returns a <code>string</code>', /string Greet\(\)/, 'write <code>public string Greet()</code>.'],
      ['it asks the clock for the hour', /\w+\.Hour\b/, 'use <code>clock.Hour</code>.'],
      ['it does not read the time of the computer', /^(?![\s\S]*DateTime)/, 'don\u2019t use <code>DateTime</code>. With the clock you received, a test can choose the hour.'],
      ['both greetings', /(?=[\s\S]*"Good morning")(?=[\s\S]*"Hello")/, 'return <code>"Good morning"</code> or <code>"Hello"</code>, depending on the hour.']],
    solution: `
public class Greeter(IClock clock)
{
    public string Greet() => clock.Hour < 12 ? "Good morning" : "Hello";
}`
  }
];
