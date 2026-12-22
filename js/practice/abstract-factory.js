/* Practice steps: Abstract Factory. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['abstract-factory'] = [
    {
      kind: 'draw',
      task: 'This diagram looks big, but it is the same small shape again and again. Three arrows of the first family are missing. ConcreteFactory1 <b>implements</b> AbstractFactory. ProductA1 <b>implements</b> AbstractProductA. And ConcreteFactory1 <b>creates</b> ProductA1.',
      missing: ['r1', 'ra1', 'n1'],
      why: { n1: 'A factory creates only products of its own family.' }
    },
    {
      kind: 'gaps',
      task: 'A furniture shop sells chairs and tables that match. One factory makes only modern pieces. Complete it.',
      code: `
public interface IChair { string Describe(); }
public interface ITable { string Describe(); }

public interface IFurnitureFactory
{
    [[IChair]] CreateChair();
    ITable CreateTable();
}

public class ModernChair : IChair { public string Describe() => "modern chair"; }
public class ModernTable : ITable { public string Describe() => "modern table"; }

public class ModernFactory : [[IFurnitureFactory]]
{
    public IChair CreateChair() => new [[ModernChair]]();
    public ITable CreateTable() => new [[ModernTable]]();
}`,
      hints: ['the factory promises an interface, not a particular chair.', 'what does a concrete factory implement?', 'which chair fits a modern room?', 'the table must match the chair.'],
      after: 'A customer with a <code>ModernFactory</code> can\u2019t end up with an old table by mistake.'
    },
    {
      kind: 'write',
      task: 'Add the classic family: write <code>ClassicFactory</code>. The products are ready.',
      given: `
public interface IChair { string Describe(); }
public interface ITable { string Describe(); }

public interface IFurnitureFactory
{
    IChair CreateChair();
    ITable CreateTable();
}

public class ClassicChair : IChair { public string Describe() => "classic chair"; }
public class ClassicTable : ITable { public string Describe() => "classic table"; }`,
      start: `// the class ClassicFactory

`,
      checks: [
        ['<code>ClassicFactory</code> implements <code>IFurnitureFactory</code>', is('ClassicFactory', 'IFurnitureFactory'), 'write <code>public class ClassicFactory : IFurnitureFactory</code>.'],
        ['it creates the chair', /IChair CreateChair\(\)[\s\S]*new ClassicChair\(/, 'write <code>public IChair CreateChair() =&gt; new ClassicChair();</code>.'],
        ['it creates the matching table', /ITable CreateTable\(\)[\s\S]*new ClassicTable\(/, 'write the second method in the same way.']],
      solution: `
public class ClassicFactory : IFurnitureFactory
{
    public IChair CreateChair() => new ClassicChair();
    public ITable CreateTable() => new ClassicTable();
}`
    }
  ];
})();
