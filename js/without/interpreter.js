DPS.patterns.interpreter.without = {
  title: 'Without the pattern',
  intro: `<p>Without Interpreter, business rules live in hard-coded <code>if</code> statements. Every rule change from marketing is a code change, a build and a deployment. The rules can\u2019t be listed, stored, previewed or tested without running the whole service.</p>`,
  naive: {
    label: 'Rules hard-coded in a service',
    code: `
public sealed class DiscountService // @svc
{
    public bool Qualifies(Order o) // @svc
    {
        if (o.Total > 100 && o.Country == "GR") return true; // @rule1
        if (o.Customer.IsVip) return true; // @rule2
        if (o.Items.Count >= 5 && DateTime.Today.DayOfWeek == DayOfWeek.Friday) return true; // new // @rule3
        return false; // @svc
    }
}`,
    uml: { width: 520, height: 180, nodes: [
      { id: 'svc', x: 20, y: 20, w: 250, title: 'DiscountService', methods: ['+ Qualifies(o): bool', '// if ... if ... if ...'] },
      { id: 'mkt', x: 340, y: 20, w: 150, kind: 'actor', title: 'Marketing' },
      { id: 'deploy', x: 340, y: 110, w: 150, title: 'Build + deploy' }
    ], edges: [
      { id: 'e1', from: 'mkt', to: 'svc', type: 'dep', label: 'asks dev' },
      { id: 'e2', from: 'svc', to: 'deploy', type: 'dep', via: [[145, 130]] }
    ] }
  },
  pattern: {
    label: 'With Interpreter',
    code: `
public interface IRule { object Interpret(RuleContext ctx); } // @rule
public sealed record Var(string Name) : IRule { /* ... */ } // @terms
public sealed record Const(object Value) : IRule { /* ... */ } // @terms
public sealed record And(IRule L, IRule R) : IRule { /* ... */ } // @nonterms
public sealed record Or(IRule L, IRule R) : IRule { /* ... */ } // @nonterms
public sealed record GreaterThan(IRule L, IRule R) : IRule { /* ... */ } // @nonterms

// Rules are data, parsed from text stored in the database
IRule rule = RuleParser.Parse(db.ActiveDiscountRule); // @parse
bool ok = (bool)rule.Interpret(RuleContext.From(order)); // @parse`,
    uml: { width: 620, height: 230, nodes: [
      { id: 'rule', x: 220, y: 20, w: 200, kind: 'interface', stereo: 'interface', title: 'IRule', methods: ['+ Interpret(ctx)'] },
      { id: 'parser', x: 20, y: 30, w: 140, title: 'RuleParser' },
      { id: 'terms', x: 120, y: 160, w: 150, title: 'Var, Const' },
      { id: 'nonterms', x: 300, y: 160, w: 170, title: 'And, Or, Gt' },
      { id: 'dow', x: 490, y: 160, w: 120, opt: true, title: 'DayOfWeek' }
    ], edges: [
      { id: 'p', from: 'parser', to: 'rule', type: 'dep', label: 'builds' },
      { id: 'r1', from: 'terms', to: 'rule', type: 'realize', via: [[195, 130], [320, 130]] },
      { id: 'r2', from: 'nonterms', to: 'rule', type: 'realize', via: [[385, 130], [320, 130]] }
    ] }
  },
  scenarios: [
    {
      label: 'Marketing adds a new rule',
      text: 'Marketing wants: \u201Corders with 5 or more items on Friday\u201D qualify too.',
      naive: { lines: ['rule3'], nodes: ['svc', 'deploy'], verdict: 'err', result: 'A developer edits <code>DiscountService</code>, then build, review and deploy. A one-line business change waits for a release.', metrics: { 'code changes': 1, deployments: 1 } },
      pattern: { lines: ['parse'], nodes: ['rule'], verdict: 'ok', result: 'An admin stores <code>(total &gt; 100 AND country = \'GR\') OR isVip OR (items &gt;= 5 AND dayOfWeek = \'Fri\')</code>. The existing classes interpret it; no deployment.', metrics: { 'code changes': 0, deployments: 0 } }
    },
    {
      label: 'A new kind of condition',
      text: 'Rules now need a new operator: \u201Cday of week is\u201D.',
      naive: { lines: ['rule3'], nodes: ['svc'], verdict: 'warn', result: 'Another <code>if</code> with <code>DateTime</code> logic inside the service.', metrics: { 'classes edited': 1 } },
      pattern: { lines: ['nonterms'], nodes: ['dow'], show: ['dow'], verdict: 'ok', result: 'Add one class, <code>DayOfWeekIs : IRule</code> (and teach the parser the keyword). Existing rule classes don\u2019t change.', added: `public sealed record DayOfWeekIs(DayOfWeek Day) : IRule
{
    public object Interpret(RuleContext c) => c.Today.DayOfWeek == Day;
}`, metrics: { 'classes edited': 0, 'new classes': 1 } }
    },
    {
      label: 'Test a rule in isolation',
      text: 'QA wants to test the Greek-orders rule alone.',
      naive: { lines: ['rule1', 'rule2'], nodes: ['svc'], verdict: 'warn', result: 'Rules are tangled in one method; to test one you must craft orders that skip the others.', metrics: { 'testable units': 1 } },
      pattern: { lines: ['nonterms'], nodes: ['nonterms'], verdict: 'ok', result: 'Build <code>new And(new GreaterThan(...), new Equals(...))</code> and call <code>Interpret</code> with a test context. Each node is unit-testable.', metrics: { 'testable units': 6 } }
    }
  ],
  smells: [
    ['Hard-coded business rules', 'Rules that change weekly are compiled into the binary.'],
    ['Long conditional', 'One method grows with every rule, mixing unrelated conditions.'],
    ['Release coupling', 'A business change needs a developer and a deployment.']
  ],
  solid: [
    ['ocp', 'restored', 'New rules are new data; new operators are new classes. Existing classes stay closed.'],
    ['srp', 'restored', 'Each expression class has one job: interpret one grammar rule.'],
    ['dip', 'supports', 'The service depends on <code>IRule</code>, not on concrete conditions.']
  ],
  takeaway: '<p>Interpreter turns rules that change often into data. Keep the grammar small; for large languages use a real parser, and compile the tree (like <code>Expression.Compile()</code>) when speed matters.</p>'
};
