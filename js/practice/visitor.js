/* Practice steps: Visitor. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['visitor'] = [
    {
      kind: 'draw',
      task: 'ConcreteVisitor <b>implements</b> Visitor. The two concrete elements <b>implement</b> Element. Three arrows of one kind.',
      missing: ['r1', 'r2', 'r3']
    },
    {
      kind: 'gaps',
      task: 'A zoo has lions and monkeys. A visitor is one job that must be done for each kind of animal. The animal only says: \u201CI am a lion, do your lion part.\u201D Complete it.',
      code: `
public interface IVisitor
{
    string Visit(Lion lion);
    string Visit(Monkey monkey);
}

public interface IAnimal { string Accept([[IVisitor]] visitor); }

public class Lion : IAnimal
{
    public string Accept(IVisitor visitor) => visitor.[[Visit]](this);
}

public class Monkey : IAnimal
{
    public string Accept(IVisitor visitor) => [[visitor]].Visit([[this]]);
}`,
      hints: ['who comes to the animal?', 'the animal calls back.', 'whom does the animal call?', 'the animal gives itself.'],
      after: 'Because of <code>this</code>, C# picks the right <code>Visit</code> for each animal.'
    },
    {
      kind: 'write',
      task: 'This is the last pattern of the group, and you have written all its pieces before. Write a visitor <code>Feeder</code>: the lion gets <code>"meat"</code> and the monkey gets <code>"bananas"</code>. The animals don\u2019t change.',
      given: `
public interface IVisitor
{
    string Visit(Lion lion);
    string Visit(Monkey monkey);
}

public class Lion { public string Accept(IVisitor v) => v.Visit(this); }
public class Monkey { public string Accept(IVisitor v) => v.Visit(this); }`,
      start: `// the class Feeder

`,
      checks: [
        ['<code>Feeder</code> is an <code>IVisitor</code>', is('Feeder', 'IVisitor'), 'write <code>public class Feeder : IVisitor</code>.'],
        ['one method for the lion', /string Visit\(Lion \w+\)/, 'write <code>public string Visit(Lion lion) =&gt; "meat";</code>.'],
        ['one method for the monkey', /string Visit\(Monkey \w+\)/, 'write the second one with <code>Monkey</code>. Both methods have the same name.'],
        ['the right food for each', /Visit\(Lion \w+\)[^}]*?"meat"[\s\S]*"bananas"|Visit\(Monkey \w+\)[^}]*?"bananas"[\s\S]*"meat"/, 'the lion gets <code>"meat"</code>, the monkey <code>"bananas"</code>.']],
      solution: `
public class Feeder : IVisitor
{
    public string Visit(Lion lion) => "meat";
    public string Visit(Monkey monkey) => "bananas";
}`,
      after: 'A new job, such as a vet, is one more class like this one.'
    }
  ];
})();
