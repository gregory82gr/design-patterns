/* Practice steps: Builder. The format is described in js/practice.js. */
DPS.practice['builder'] = [
  {
    kind: 'draw',
    task: 'The director <b>keeps</b> a builder and knows it only through the interface. The concrete builder <b>implements</b> that interface, and it <b>creates</b> the product.',
    missing: ['e1', 'e2', 'e3']
  },
  {
    kind: 'gaps',
    task: 'A pizza has many optional parts. The builder collects them one by one and delivers the pizza at the end. Complete it.',
    code: `
public record Pizza(string Size, List<string> Toppings);

public class PizzaBuilder
{
    private string _size = "medium";
    private readonly List<string> _toppings = [];

    public PizzaBuilder Size(string size)
    {
        _size = size;
        return [[this]];                 // so that calls can be chained
    }

    public [[PizzaBuilder]] With(string topping)
    {
        _toppings.Add(topping);
        return this;
    }

    public Pizza Build() => new [[Pizza]](_size, _toppings);
}`,
    hints: ['give back the same builder.', 'what does the method return, if the next call continues on it?', 'the last step creates the product.'],
    after: 'Now you can write <code>new PizzaBuilder().Size("large").With("olives").Build()</code> and read it like a sentence.'
  },
  {
    kind: 'write',
    task: 'Write an <code>EmailBuilder</code> with the methods <code>To</code>, <code>Subject</code> and <code>Build</code>. The first two return the builder, so that they can be chained.',
    given: `
public record Email(string To, string Subject);`,
    start: `public class EmailBuilder
{
    private string _to = "";
    private string _subject = "";

}
`,
    checks: [
      ['<code>To</code> returns the builder', /EmailBuilder To\(string \w+\)/, 'write <code>public EmailBuilder To(string to)</code>.'],
      ['<code>Subject</code> returns the builder', /EmailBuilder Subject\(string \w+\)/, 'write it in the same way as <code>To</code>.'],
      ['both give back <code>this</code>', /return this;[\s\S]*return this;/, 'end each of the two methods with <code>return this;</code>.'],
      ['<code>Build</code> creates the <code>Email</code>', /Email Build\(\)[\s\S]*new( Email)?\(/, 'write <code>public Email Build() =&gt; new Email(_to, _subject);</code>.']],
    solution: `
public class EmailBuilder
{
    private string _to = "";
    private string _subject = "";

    public EmailBuilder To(string to)
    {
        _to = to;
        return this;
    }

    public EmailBuilder Subject(string subject)
    {
        _subject = subject;
        return this;
    }

    public Email Build() => new Email(_to, _subject);
}`
  }
];
