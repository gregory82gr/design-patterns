/* Practice steps: Interpreter. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['interpreter'] = [
    {
      kind: 'draw',
      task: 'You have drawn this shape before, in Composite. The terminal and the nonterminal expression both <b>implement</b> the interface, and the nonterminal one <b>keeps</b> other expressions as its children.',
      missing: ['r1', 'r2', 'agg'],
      why: { agg: 'That is how a small language builds big sentences from small ones.' }
    },
    {
      kind: 'gaps',
      task: 'A tiny language for sums. <code>1 + 2</code> becomes a tree: a plus with two numbers under it. Every part can calculate its own value. Complete it.',
      code: `
public interface IExpression { int Value(); }

public class Number(int n) : [[IExpression]]
{
    public int Value() => [[n]];
}

public class Plus([[IExpression]] left, IExpression right) : IExpression
{
    public int Value() => left.[[Value]]() + right.Value();
}`,
      hints: ['a number is the smallest expression.', 'what is the value of a number?', 'left of the plus can be a number, or another sum.', 'ask the left side first.'],
      after: '<code>new Plus(new Number(1), new Plus(new Number(2), new Number(3)))</code> gives 6.'
    },
    {
      kind: 'write',
      task: 'Teach the language to multiply: write the class <code>Times</code>.',
      given: `
public interface IExpression { int Value(); }

public class Number(int n) : IExpression { public int Value() => n; }`,
      start: `// the class Times

`,
      checks: [
        ['<code>Times</code> is an <code>IExpression</code>', is('Times', 'IExpression'), 'the first line ends with <code>: IExpression</code>.'],
        ['it receives two expressions', /\bTimes\(IExpression \w+,IExpression \w+\)/, 'write <code>public class Times(IExpression left, IExpression right) : IExpression</code>.'],
        ['it has the method <code>Value</code>', /int Value\(\)/, 'write <code>public int Value()</code>.'],
        ['it multiplies the values of both sides', /\w+\.Value\(\)\*\w+\.Value\(\)/, 'ask both sides: <code>left.Value() * right.Value()</code>.']],
      solution: `
public class Times(IExpression left, IExpression right) : IExpression
{
    public int Value() => left.Value() * right.Value();
}`
    }
  ];
})();
