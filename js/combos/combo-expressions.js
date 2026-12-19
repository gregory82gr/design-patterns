(function () {
  const { S, G, rcls, legend, line, poly, note, small } = DPS.uk;

  const svg =
    legend(20, 24, [['amber', 'Interpreter'], ['green', 'Composite'], ['rose', 'Visitor']]) +
    S(0, rcls('expr', 330, 45, 260, 'Expr', [['green', 'Composite: Component'], ['rose', 'Visitor: Element']], null, ['~+ Accept<T>(IExprVisitor<T>) : T'], { abstract: true })) +
    S(1, rcls('numexpr', 120, 190, 250, 'NumExpr', [['amber', 'Interpreter: Abstract expression']], null, ['~+ Eval(ctx) : decimal'], { abstract: true }) +
      rcls('boolexpr', 560, 190, 250, 'BoolExpr', [['amber', 'Interpreter: Abstract expression']], null, ['~+ Eval(ctx) : bool'], { abstract: true }) +
      G('gen', poly([[245, 190], [245, 160], [685, 160], [685, 190]], { end: 'none' }) + line(460, 160, 460, 129, { end: 'tri' }))) +
    S(2, rcls('num', 10, 330, 130, 'Num', [['amber', 'Terminal'], ['green', 'Leaf']], ['+ Value'], null) +
      rcls('var', 150, 330, 130, 'Var', [['amber', 'Terminal'], ['green', 'Leaf']], ['+ Name'], null) +
      G('gen', poly([[75, 330], [75, 300], [245, 300]], { end: 'none' }) + line(215, 330, 215, 300, { end: 'none' }) + line(245, 300, 245, 260, { end: 'tri' }))) +
    S(3, rcls('mul', 290, 330, 180, 'Mul', [['amber', 'Nonterminal'], ['green', 'Composite']], ['+ Left, Right : NumExpr'], null) +
      G('gen', poly([[380, 330], [380, 300], [245, 300]], { end: 'none' })) +
      G('kids', poly([[470, 372], [485, 372], [485, 225], [370, 225]], { end: 'open', start: 'dia' }) + small(380, 218, '2', 'start')) +
      rcls('gt', 500, 330, 190, 'Greater', [['amber', 'Nonterminal'], ['green', 'Composite']], ['+ Left, Right : NumExpr'], null) +
      rcls('and', 700, 330, 190, 'And', [['amber', 'Nonterminal'], ['green', 'Composite']], ['+ Left, Right : BoolExpr'], null) +
      G('gen', poly([[595, 330], [595, 300], [795, 300], [795, 330]], { end: 'none' }) + line(685, 300, 685, 260, { end: 'tri' })) +
      G('kids', poly([[890, 372], [905, 372], [905, 225], [810, 225]], { end: 'open', start: 'dia' }) + small(820, 218, '2', 'start'))) +
    S(4, rcls('ctx', 500, 500, 220, 'Context', [['amber', 'Interpreter: Context']], ['variables : name \u2192 value'], null)) +
    S(5, rcls('visitor', 20, 500, 290, 'IExprVisitor<T>', [['rose', 'Visitor: Visitor']], null, ['+ VisitNum, VisitVar, VisitMul', '+ VisitGreater, VisitAnd'])) +
    S(6, rcls('print', 20, 640, 200, 'PrintVisitor', [['rose', 'Concrete visitor']], null, ['+ Visit\u2026 : string']) +
      rcls('fold', 240, 640, 230, 'ConstantFolder', [['rose', 'Concrete visitor']], null, ['+ Visit\u2026 : Expr  (new tree)']) +
      G('real', poly([[120, 640], [120, 615], [355, 615], [355, 640]], { end: 'none', dash: true }) + line(165, 615, 165, 586, { end: 'tri', dash: true }))) +
    S(7, note('note', 500, 610, 400, 'Grammar: one class per rule (Interpreter).\nTree: rules contain rules (Composite).\nMore operations: print, fold, compile (Visitor).\n.NET has it built in: Expression<T> + ExpressionVisitor.'));

  const code = `// Program.cs: the rule "total > 50 * 2 and items > 3"
BoolExpr rule = new And( // @tree
    new Greater(new Var("total"), new Mul(new Num(50), new Num(2))), // @tree
    new Greater(new Var("items"), new Num(3))); // @tree

Console.WriteLine(rule.Accept(new PrintVisitor()));  // ((total > (50 * 2)) and (items > 3)) // @print
var ctx = new Dictionary<string, decimal> { ["total"] = 120, ["items"] = 4 }; // @ctx
Console.WriteLine(rule.Eval(ctx));                    // True // @eval

var folded = (BoolExpr)rule.Accept(new ConstantFolder()); // @fold
Console.WriteLine(folded.Accept(new PrintVisitor()));  // ((total > 100) and (items > 3)) // @fold

// The same compound, built into .NET: // @net
System.Linq.Expressions.Expression<Func<decimal, bool>> e = total => total > 100; // @net
Console.WriteLine(e.Compile()(120m));                  // True // @net

// ---- Composite + Visitor element ----
public abstract record Expr // @expr
{
    public abstract T Accept<T>(IExprVisitor<T> visitor); // @expr
}

// ---- Interpreter: one class per grammar rule ----
public abstract record NumExpr : Expr { public abstract decimal Eval(IReadOnlyDictionary<string, decimal> ctx); } // @numexpr
public abstract record BoolExpr : Expr { public abstract bool Eval(IReadOnlyDictionary<string, decimal> ctx); } // @boolexpr

public sealed record Num(decimal Value) : NumExpr // terminal // @num
{
    public override decimal Eval(IReadOnlyDictionary<string, decimal> ctx) => Value; // @num,eval
    public override T Accept<T>(IExprVisitor<T> v) => v.VisitNum(this); // @num
}

public sealed record Var(string Name) : NumExpr // terminal, reads the context // @var
{
    public override decimal Eval(IReadOnlyDictionary<string, decimal> ctx) => ctx[Name]; // @var,eval,ctx
    public override T Accept<T>(IExprVisitor<T> v) => v.VisitVar(this); // @var
}

public sealed record Mul(NumExpr Left, NumExpr Right) : NumExpr // nonterminal: a composite // @mul
{
    public override decimal Eval(IReadOnlyDictionary<string, decimal> ctx) => Left.Eval(ctx) * Right.Eval(ctx); // recursion // @mul,eval
    public override T Accept<T>(IExprVisitor<T> v) => v.VisitMul(this); // @mul
}

public sealed record Greater(NumExpr Left, NumExpr Right) : BoolExpr // @gt
{
    public override bool Eval(IReadOnlyDictionary<string, decimal> ctx) => Left.Eval(ctx) > Right.Eval(ctx); // @gt,eval
    public override T Accept<T>(IExprVisitor<T> v) => v.VisitGreater(this); // @gt
}

public sealed record And(BoolExpr Left, BoolExpr Right) : BoolExpr // @and
{
    public override bool Eval(IReadOnlyDictionary<string, decimal> ctx) => Left.Eval(ctx) && Right.Eval(ctx); // @and,eval
    public override T Accept<T>(IExprVisitor<T> v) => v.VisitAnd(this); // @and
}

// ---- Visitor: operations other than evaluation ----
public interface IExprVisitor<T> // @visitor
{
    T VisitNum(Num n); T VisitVar(Var v); T VisitMul(Mul m); // @visitor
    T VisitGreater(Greater g); T VisitAnd(And a); // @visitor
}

public sealed class PrintVisitor : IExprVisitor<string> // @print
{
    public string VisitNum(Num n) => n.Value.ToString(); // @print
    public string VisitVar(Var v) => v.Name; // @print
    public string VisitMul(Mul m) => $"({m.Left.Accept(this)} * {m.Right.Accept(this)})"; // @print
    public string VisitGreater(Greater g) => $"({g.Left.Accept(this)} > {g.Right.Accept(this)})"; // @print
    public string VisitAnd(And a) => $"({a.Left.Accept(this)} and {a.Right.Accept(this)})"; // @print
}

// Rewrites the tree: Mul of two numbers becomes one number. Records are immutable: we build a new tree.
public sealed class ConstantFolder : IExprVisitor<Expr> // @fold
{
    public Expr VisitNum(Num n) => n; // @fold
    public Expr VisitVar(Var v) => v; // @fold
    public Expr VisitMul(Mul m) => // @fold
        (m.Left.Accept(this), m.Right.Accept(this)) switch // @fold
        {
            (Num a, Num b) => new Num(a.Value * b.Value), // @fold
            (NumExpr a, NumExpr b) => new Mul(a, b), // @fold
            _ => throw new InvalidOperationException() // @fold
        };
    public Expr VisitGreater(Greater g) => new Greater((NumExpr)g.Left.Accept(this), (NumExpr)g.Right.Accept(this)); // @fold
    public Expr VisitAnd(And a) => new And((BoolExpr)a.Left.Accept(this), (BoolExpr)a.Right.Accept(this)); // @fold
}`;

  const parts = {
    expr: ['Expr', 'The base of every node: <b>Composite</b> component and <b>Visitor</b> element. <code>Accept&lt;T&gt;</code> lets each visitor return its own result type: a string, a new tree, a compiled delegate.'],
    numexpr: ['NumExpr', 'An <b>Interpreter</b> abstract expression for numbers: every numeric rule can <code>Eval</code> to a decimal.'],
    boolexpr: ['BoolExpr', 'The abstract expression for conditions. Splitting numbers and booleans lets the C# compiler reject <code>And(Num, Num)</code>: the grammar is checked by the type system.'],
    gen: ['Grammar hierarchy', 'Each grammar rule is a class. That is the Interpreter pattern\u2019s core idea.'],
    num: ['Num', 'A terminal: a literal number. A leaf of the tree.'],
    var: ['Var', 'A terminal that reads a value from the context at evaluation time.'],
    mul: ['Mul', 'A nonterminal: its children are expressions. Its <code>Eval</code> evaluates them and multiplies: interpretation is recursion over the Composite.'],
    gt: ['Greater', 'A nonterminal that turns two numbers into a boolean.'],
    and: ['And', 'A nonterminal that combines two conditions.'],
    kids: ['Children', 'The Composite link: nonterminals hold expressions, which may be nonterminals again.'],
    ctx: ['Context', 'The Interpreter\u2019s context: the variable values for this evaluation. The same rule can be evaluated against many contexts.'],
    visitor: ['IExprVisitor<T>', 'The <b>Visitor</b>. Evaluation lives in the nodes (Interpreter), but printing, optimizing, translating to SQL or compiling are visitors, so the node classes don\u2019t grow with each new use.'],
    print: ['PrintVisitor', 'Turns the tree back into text.'],
    fold: ['ConstantFolder', 'A rewriting visitor: returns a new, simpler tree (50 * 2 becomes 100). Compilers do this; so does the C# compiler for constant expressions.'],
    real: ['Realization', 'Both visitors implement IExprVisitor with different result types.'],
    note: ['The compound', 'Interpreter defines meaning, Composite gives structure, Visitor adds operations. LINQ providers (Entity Framework) use this exact trio to turn C# lambdas into SQL.']
  };

  DPS.figures['combo-expressions'] = [{ title: 'A rule language: grammar, tree and operations', w: 920, h: 730, svg: svg.replace(/data-s="\d+"/g, ''), parts,
    caption: 'Every Interpreter is a Composite: grammar rules contain grammar rules. Once the tree exists, Visitors add operations beyond evaluation.' }];

  DPS.registerPattern({
    id: 'combo-expressions', kind: 'combo', name: 'Interpreter + Composite + Visitor: expression trees', section: 'gof', category: 'Combination',
    tagline: 'How a rule engine, and LINQ to SQL, are built.',
    combo: [
      { id: 'interpreter', c: 'amber', job: 'One class per grammar rule; each node evaluates itself.' },
      { id: 'composite', c: 'green', job: 'Rules contain rules: the program is a tree.' },
      { id: 'visitor', c: 'rose', job: 'Adds operations other than evaluation: print, optimize, translate.' }
    ],
    learn: {
      intro: {
        text: `<p>Marketing wants discount rules they can change without a deployment: "total &gt; 100 and items &gt; 3", "vip or total &gt; 500". You need a tiny <strong>language</strong>. The GoF <strong>Interpreter</strong> says: make one class per grammar rule and give each an <code>Eval</code> method. The book notes immediately that the result is a <strong>Composite</strong> (rules contain rules), and that once you need more than evaluation (printing, checking, optimizing) a <strong>Visitor</strong> keeps the node classes from growing forever.</p>
<p>This trio is not academic. It is how <code>System.Linq.Expressions</code> works, how Entity Framework turns <code>Where(o =&gt; o.Total &gt; 100)</code> into SQL, how Roslyn analyzers inspect your code, and how every rule engine and template language is built.</p>`,
        idea: 'A program is a tree of grammar rules. Interpreter gives it meaning, Composite gives it shape, Visitor gives it new uses.',
        why: [
          '<b>Interpreter alone</b> puts every operation in every node: Eval, then Print, then ToSql, then Optimize. Each feature edits every grammar class.',
          '<b>Composite alone</b> gives a tree with no meaning.',
          '<b>Visitor alone</b> needs a stable structure of element types to visit: the grammar provides exactly that.',
          'Together: evaluation is local and obvious, structure is uniform, and new tools over the language are new classes.'
        ]
      },
      roles: [
        ['Expr', [['composite', 'Component'], ['visitor', 'Element']], 'Base of every node; accepts visitors.'],
        ['NumExpr, BoolExpr', [['interpreter', 'Abstract expression']], 'Rules that evaluate to a number or a condition.'],
        ['Num, Var', [['interpreter', 'Terminal'], ['composite', 'Leaf']], 'Literals and variables.'],
        ['Mul, Greater, And', [['interpreter', 'Nonterminal'], ['composite', 'Composite']], 'Rules built from other rules.'],
        ['Context', [['interpreter', 'Context']], 'Variable values for one evaluation.'],
        ['PrintVisitor, ConstantFolder', [['visitor', 'Concrete visitor']], 'Text output, and tree simplification.']
      ],
      interplay: `<p><strong>Who does what.</strong> Evaluation stays inside the nodes because it <em>is</em> the meaning of each rule: <code>Mul.Eval</code> multiplies, full stop. Everything else (printing, optimizing, translating, validating) goes into visitors. That split follows the Visitor trade-off: the grammar (the node types) is stable, the list of tools keeps growing.</p>
<p><strong>Immutability helps.</strong> The nodes are C# records, so a visitor that "changes" the tree builds a new one (<code>ConstantFolder</code>). Old trees stay valid, can be cached and can be shared between threads. <code>System.Linq.Expressions</code> works the same way: <code>ExpressionVisitor.Visit</code> returns a new expression.</p>
<p><strong>Types as grammar.</strong> Splitting <code>NumExpr</code> from <code>BoolExpr</code> means <code>new And(new Num(1), new Num(2))</code> does not compile. Part of the language\u2019s rules is enforced by C#\u2019s type checker for free.</p>`,
      flowTitle: 'Evaluating the rule for an order with total 120 and 4 items',
      flow: [
        '<code>rule.Eval(ctx)</code> runs on the root, an <code>And</code>: it evaluates its left child first.',
        'Left is <code>Greater(Var total, Mul(50, 2))</code>: <code>Var</code> reads 120 from the context; <code>Mul</code> evaluates its two <code>Num</code> leaves and returns 100; 120 &gt; 100 is true.',
        'Right is <code>Greater(Var items, Num 3)</code>: 4 &gt; 3, true. <code>And</code> returns true.',
        'Separately, <code>ConstantFolder</code> walks the same tree and builds a new one where <code>Mul(50, 2)</code> became <code>Num(100)</code>; the printer shows both.'
      ],
      whenUse: [
        'Users or admins must define rules, filters, formulas or templates without new code.',
        'You need several tools over the same expressions: evaluate, display, validate, translate to SQL.',
        'You work with <code>Expression&lt;T&gt;</code> (custom LINQ providers, dynamic filters).'
      ],
      whenNot: [
        'The rules are few and fixed: plain C# methods or a <code>Func&lt;Order, bool&gt;</code> are enough.',
        'The language is large (real parsing, error recovery): use a parser generator or an existing engine (NRules, a scripting language).',
        'Performance-critical evaluation: compile the tree to a delegate instead of interpreting it every time.'
      ],
      mistakes: [
        '<b>Putting every operation in the nodes.</b> After the third method (Eval, Print, ToSql) every new feature touches every grammar class. Move non-core operations to visitors.',
        '<b>Mutable nodes.</b> A visitor that edits nodes in place breaks every other reference to the tree. Prefer records and return new trees.',
        '<b>No parser.</b> Interpreter covers evaluation, not parsing. Building trees from user text still needs a parser (or a UI that builds the tree directly).',
        '<b>Interpreting in a hot loop.</b> Thousands of evaluations per second? Compile once (<code>Expression.Compile()</code>) and call the delegate.'
      ],
      dotnet: [
        '<b>System.Linq.Expressions</b>: <code>Expression</code> subclasses are the Composite, <code>Compile()</code> plus the tree\u2019s semantics are the Interpreter, <code>ExpressionVisitor</code> is the Visitor.',
        '<b>Entity Framework Core</b> translates LINQ expression trees to SQL with a chain of expression visitors.',
        '<b>Roslyn</b>: the C# syntax tree, <code>CSharpSyntaxVisitor&lt;T&gt;</code> and <code>CSharpSyntaxRewriter</code> (a rewriting visitor like ConstantFolder).',
        'C# <b>pattern matching</b> (<code>switch</code> on record types) is a lightweight alternative to Visitor for small grammars.'
      ],
      senior: `<p>A senior developer first checks whether the language can be avoided: a configuration object or a few <code>Func</code>s cover many "rule engine" requests. When a language is truly needed, they keep it tiny, make the tree immutable, separate parsing from evaluation, and compile hot rules. And when they see LINQ to Entities refuse a method with "could not be translated", they know why: a visitor met a node it has no SQL for.</p>`,
      related: ['interpreter', 'composite', 'visitor', 'combo-tree-ops']
    },
    build: {
      intro: '<p>Design a tiny rule language: first the grammar, then the tree, then tools over it.</p>',
      w: 920, h: 730, svg, code,
      steps: [
        { t: '<p><b>The node type.</b> Every part of a rule is an <code>Expr</code> that can accept a visitor.</p>', tags: ['expr'], k: ['expr'] },
        { t: '<p><b>Two kinds of meaning.</b> Numeric expressions evaluate to decimals, conditions to booleans. These are Interpreter\u2019s abstract expressions.</p>', tags: ['numexpr', 'boolexpr'], k: ['numexpr', 'boolexpr', 'gen'] },
        { t: '<p><b>Terminals.</b> <code>Num</code> and <code>Var</code> are leaves: a literal and a variable read from the context.</p>', tags: ['num', 'var'], k: ['num', 'var'] },
        { t: '<p><b>Nonterminals.</b> <code>Mul</code>, <code>Greater</code> and <code>And</code> contain expressions. Their <code>Eval</code> evaluates the children: interpretation is recursion over a Composite.</p>', tags: ['mul', 'gt', 'and', 'tree'], k: ['mul', 'gt', 'and', 'kids'] },
        { t: '<p><b>The context.</b> Variable values come from outside, so one rule works for every order.</p>', tags: ['ctx', 'eval'], k: ['ctx'] },
        { t: '<p><b>Visitor.</b> One method per node type, with a generic result.</p>', tags: ['visitor'], k: ['visitor'] },
        { t: '<p><b>Tools.</b> A printer, and a constant folder that returns a new, simpler tree.</p>', tags: ['print', 'fold'], k: ['print', 'fold', 'real'] },
        { t: '<p><b>.NET does this for you.</b> A lambda assigned to <code>Expression&lt;Func&lt;...&gt;&gt;</code> becomes the same kind of tree, which LINQ providers visit and translate.</p>', tags: ['net'], k: ['note'] }
      ]
    },
    quiz: [
      { q: 'Why is every Interpreter also a Composite?', options: ['Both patterns rely on inheritance', 'Grammar rules contain rules, so programs are trees', 'The GoF book defines them as one pattern in two parts', 'Both use a visitor to evaluate'], answer: 1, explain: 'Nonterminal expressions hold expressions: a recursive tree.' },
      { q: 'Which operation stays in the node classes in this design?', options: ['Printing', 'Evaluation', 'SQL translation', 'Optimization'], answer: 1, explain: 'Eval is the meaning of each rule; other operations go to visitors.' },
      { q: 'What does ConstantFolder return for Mul(Num 50, Num 2)?', options: ['The same Mul', 'Num(100)', 'A string', 'null'], answer: 1, explain: 'It rewrites the subtree into one literal.' },
      { q: 'Which .NET API is this compound?', code: 'Expression<Func<Order, bool>> f = o => o.Total > 100;\nvar sql = new MySqlTranslator().Visit(f.Body);', options: ['System.Linq.Expressions with an ExpressionVisitor', 'Regex with RegexOptions.Compiled and named groups', 'Roslyn\'s CSharpScript with a SyntaxWalker', 'JsonDocument and JsonElement'], answer: 0, explain: 'An expression tree (Composite + Interpreter) translated by a visitor.' },
      { q: 'Why split NumExpr and BoolExpr?', options: ['So numbers and booleans evaluate faster', 'So the compiler rejects rules like And(Num, Num)', 'Because records cannot hold numbers and booleans together', 'So each type gets its own visitor'], answer: 1, explain: 'The type system enforces part of the grammar.' },
      { q: 'Rules are evaluated 50,000 times per second. What should you do?', options: ['Cache the result of every evaluation', 'Compile the tree once to a delegate and call that', 'Make the nodes mutable to reuse them', 'Evaluate the rules in parallel threads, one per core'], answer: 1, explain: 'Interpreting a tree each time is slow; compile it.' }
    ]
  });
})();
