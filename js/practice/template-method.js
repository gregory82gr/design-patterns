/* Practice steps: Template Method. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['template-method'] = [
    {
      kind: 'draw',
      task: 'Only one arrow today: the concrete class <b>inherits from</b> the abstract class.',
      missing: ['i'],
      why: { i: 'The pattern lives inside the base class. Inheritance is all the structure it needs.' }
    },
    {
      kind: 'gaps',
      task: 'Tea and coffee are made with the same three steps. Only the middle one is different. Complete the recipe.',
      code: `
public abstract class HotDrink
{
    public string Make()                          // the order never changes
        => $"boil water, {[[Brew]]()}, pour into a cup";

    protected [[abstract]] string Brew();         // each drink fills this in
}

public class Tea : [[HotDrink]]
{
    protected [[override]] string Brew() => "add the tea bag";
}`,
      hints: ['the recipe calls the step that the subclasses fill in.', 'there is no body here: which keyword?', 'tea is one of the hot drinks.', 'which keyword fills in an abstract step?'],
      after: 'The base class decides the order, the subclass decides one step.'
    },
    {
      kind: 'write',
      task: 'Write a class <code>Letter</code> that fills in the two open steps of this document: the greeting is <code>"Dear Ann,"</code> and the body is any text you like.',
      given: `
public abstract class Document
{
    public string Write() => $"{Greeting()} {Body()} Best regards";

    protected abstract string Greeting();
    protected abstract string Body();
}`,
      start: `public class Letter
{

}
`,
      checks: [
        ['<code>Letter</code> is a <code>Document</code>', is('Letter', 'Document'), 'put <code>: Document</code> after the name.'],
        ['it fills in <code>Greeting</code>', /protected override string Greeting\(\)/, 'write <code>protected override string Greeting() =&gt; "Dear Ann,";</code>.'],
        ['it fills in <code>Body</code>', /protected override string Body\(\)/, 'write the second step in the same way.'],
        ['it leaves <code>Write</code> alone', /^(?![\s\S]*string Write\()/, 'remove <code>Write</code>. The order of the steps belongs to the base class.']],
      solution: `
public class Letter : Document
{
    protected override string Greeting() => "Dear Ann,";
    protected override string Body() => "thank you for the flowers.";
}`
    }
  ];
})();
