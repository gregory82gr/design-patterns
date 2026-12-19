(function () {
  const h = DPS.h;
  // Rule: (total > 100 AND country = 'GR') OR isVip
  const T = {
    or: { label: 'Or', sub: 'left || right', x: 300, y: 15, kids: ['and', 'vip'], cls: 'OrExpr' },
    and: { label: 'And', sub: 'left && right', x: 130, y: 95, kids: ['gt', 'eq'], cls: 'AndExpr' },
    vip: { label: 'Var("isVip")', sub: 'ctx lookup', x: 480, y: 95, kids: [], cls: 'VarExpr' },
    gt: { label: 'GreaterThan', sub: 'left > right', x: 30, y: 175, kids: ['vtotal', 'c100'], cls: 'GreaterThanExpr' },
    eq: { label: 'Equals', sub: 'left == right', x: 260, y: 175, kids: ['vcountry', 'cgr'], cls: 'EqualsExpr' },
    vtotal: { label: 'Var("total")', sub: 'ctx lookup', x: 5, y: 255, kids: [], cls: 'VarExpr', key: 'total' },
    c100: { label: 'Const(100)', sub: 'literal', x: 130, y: 255, kids: [], cls: 'ConstExpr', val: 100 },
    vcountry: { label: 'Var("country")', sub: 'ctx lookup', x: 255, y: 255, kids: [], cls: 'VarExpr', key: 'country' },
    cgr: { label: "Const('GR')", sub: 'literal', x: 385, y: 255, kids: [], cls: 'ConstExpr', val: 'GR' }
  };
  T.vip.key = 'isVip';
  const W = { or: 150, and: 150, vip: 140, gt: 150, eq: 150, vtotal: 120, c100: 120, vcountry: 125, cgr: 120 };
  const show = v => typeof v === 'string' ? `'${v}'` : String(v);
  const tag = { OrExpr: 'or', AndExpr: 'and', VarExpr: 'var', GreaterThanExpr: 'gt', EqualsExpr: 'eq', ConstExpr: 'const' };

  DPS.registerPattern({
    id: 'interpreter',
    name: 'Interpreter',
    section: 'gof',
    category: 'Behavioral',
    tagline: 'Represent a small language as a tree of objects that can evaluate itself.',
    learn: {
      intro: {
        text: `<p>Interpreter is a behavioral pattern for <strong>small languages</strong>: business rules, search filters, feature-flag conditions, simple formulas. Instead of hard-coding every rule in C#, you define a tiny <strong>grammar</strong> and represent each sentence of it as a <strong>tree of objects</strong>, the <em>abstract syntax tree</em> (AST).</p><p>Each grammar rule becomes a class. <strong>Terminal expressions</strong> are the leaves: a constant, or a variable looked up in a <strong>context</strong>. <strong>Nonterminal expressions</strong> combine other expressions: <code>And</code>, <code>Or</code>, <code>GreaterThan</code>. Every class has one method, <code>Interpret(context)</code>, and a nonterminal implements it by interpreting its children. Evaluation is simply a recursive walk of the tree, which makes Interpreter a close relative of <strong>Composite</strong>.</p><p>The GoF pattern does not cover <em>parsing</em> (turning text into the tree); it starts once the tree exists. It works well for simple grammars that change often. For bigger languages a parser generator or a compiler to delegates (as <code>System.Linq.Expressions</code> does with <code>Compile()</code>) scales better, because one class per rule and a recursive tree walk become slow and hard to maintain.</p>`,
        idea: 'Model each grammar rule as a class; build sentences as trees of these objects and evaluate them recursively against a context.',
        how: ['Define the grammar of the small language.', 'Create an expression interface with Interpret(context).', 'Add a terminal class per leaf (constant, variable) and a nonterminal class per composite rule (and, or, comparison).', 'Build the tree (by hand or with a parser) and call Interpret on the root.'],
        principles: ['Composite structure', 'One class per grammar rule', 'Recursion']
      },
      exampleTitle: 'Discount rules defined by the marketing team',
      problem: `<p>Marketing changes the discount rules every week: \u201Ctotal over \u20AC100 and the customer is in Greece, or the customer is VIP\u201D. Each new rule means a developer edits an <code>if</code> chain in <code>DiscountService</code>, recompiles and redeploys. The rules can\u2019t be stored, shown in an admin page or tested on their own.</p>`,
      solution: `<p>Rules become data: a tree of <code>IRule</code> objects such as <code>Or(And(GreaterThan(Var("total"), Const(100)), Equals(Var("country"), Const("GR"))), Var("isVip"))</code>. A small parser builds the tree from text stored in the database. Evaluating an order is <code>rule.Interpret(context)</code>, where the context holds the order\u2019s values.</p>`,
      analogy: 'A recipe written in a cookbook language: \u201Cbake for 20 minutes AND until golden\u201D. Each instruction is a small rule a cook knows how to carry out, and complex steps are made of simpler ones. A cook who knows the rules can follow any recipe, even ones written tomorrow.',
      participants: [
        ['AbstractExpression (IRule)', 'Declares Interpret(context).'],
        ['TerminalExpression (Const, Var)', 'A leaf of the grammar: returns a literal or looks up a value in the context.'],
        ['NonterminalExpression (And, Or, GreaterThan, Equals)', 'A composite rule: interprets its child expressions and combines the results.'],
        ['Context (RuleContext)', 'Holds global information for interpretation, such as the variables of the order.'],
        ['Client', 'Builds (or parses) the tree and calls Interpret.']
      ],
      whenUse: [
        'You have a simple language whose sentences change more often than the code (rules, filters, conditions).',
        'You want rules stored as data, displayed, validated or tested separately.',
        'The grammar is small and efficiency is not critical.'
      ],
      whenNot: [
        'The grammar is large: use a parser generator (ANTLR) or an existing language (Roslyn scripting, expression engines).',
        'Performance matters: compile the tree into a delegate instead of walking it each time.',
        'The rules never change: plain C# is clearer.'
      ],
      dotnet: [
        '<code>System.Linq.Expressions</code>: <code>BinaryExpression</code>, <code>ConstantExpression</code>, <code>ParameterExpression</code> form an AST; <code>Expression.Compile()</code> turns it into a delegate.',
        '<code>Regex</code> parses a pattern into an internal tree and interprets (or compiles) it.',
        'EF Core translates LINQ expression trees into SQL: a different interpretation of the same tree.',
        'Records and pattern matching make AST nodes and evaluators concise: <code>record And(IRule L, IRule R) : IRule</code>.'
      ],
      pros: ['Grammar rules are easy to change and extend with new classes.', 'Rules become data that can be stored, shown and tested.', 'Each rule class is small and focused.'],
      cons: ['A class per rule becomes hard to manage for large grammars.', 'Recursive tree walking is slower than compiled code.', 'Parsing still has to be solved separately.'],
      related: ['composite', 'visitor', 'iterator', 'flyweight']
    },
    principle: {
      uml: {
        width: 760, height: 320,
        nodes: [
          { id: 'client', x: 20, y: 30, w: 130, kind: 'actor', title: 'Client' },
          { id: 'context', x: 20, y: 200, w: 150, title: 'Context' },
          { id: 'abs', x: 300, y: 20, w: 260, kind: 'interface', stereo: 'interface', title: 'AbstractExpression', methods: ['+ Interpret(ctx: Context)'] },
          { id: 'term', x: 230, y: 200, w: 210, title: 'TerminalExpression', methods: ['+ Interpret(ctx)'] },
          { id: 'nonterm', x: 480, y: 200, w: 240, title: 'NonterminalExpression', fields: ['- children: AbstractExpression[]'], methods: ['+ Interpret(ctx)'] }
        ],
        edges: [
          { id: 'c1', from: 'client', to: 'abs', type: 'assoc', label: 'builds tree' },
          { id: 'c2', from: 'client', to: 'context', type: 'dep' },
          { id: 'r1', from: 'term', to: 'abs', type: 'realize', via: [[335, 150], [430, 150]] },
          { id: 'r2', from: 'nonterm', to: 'abs', type: 'realize', via: [[600, 150], [430, 150]] },
          { id: 'agg', from: 'nonterm', to: 'abs', type: 'aggregate', label: 'children', via: [[740, 230], [740, 50]] }
        ],
        notes: [{ x: 230, y: 285, w: 490, text: 'Nonterminal.Interpret(ctx) = combine(child.Interpret(ctx) for each child)' }]
      },
      map: [['abs', 'AbstractExpression', 'IRule'], ['term', 'TerminalExpression', 'Const, Var'], ['nonterm', 'NonterminalExpression', 'And, Or, GreaterThan, Equals'], ['context', 'Context', 'RuleContext (order values)']]
    },
    labIntro: 'The rule <code>(total &gt; 100 AND country = \'GR\') OR isVip</code> is a tree. Change the order values in the context, then press <b>Evaluate</b> and follow the recursion: each node asks its children first, then combines their answers. Notice the short-circuit: when <code>And</code> is already true, <code>Or</code> doesn\u2019t need its right side.',
    uml: {
      width: 900, height: 340,
      nodes: [
        { id: 'ctx', x: 20, y: 20, w: 265, title: 'RuleContext', fields: ['+ Values: Dictionary<string,object>'] },
        { id: 'rule', x: 330, y: 20, w: 260, kind: 'interface', stereo: 'interface', title: 'IRule', methods: ['+ Interpret(ctx): object'] },
        { id: 'const', x: 20, y: 230, w: 120, title: 'Const', fields: ['Value'] },
        { id: 'var', x: 150, y: 230, w: 120, title: 'Var', fields: ['Name'] },
        { id: 'gt', x: 280, y: 230, w: 140, title: 'GreaterThan', fields: ['L, R'] },
        { id: 'eq', x: 430, y: 230, w: 120, title: 'Equals', fields: ['L, R'] },
        { id: 'and', x: 560, y: 230, w: 120, title: 'And', fields: ['L, R'] },
        { id: 'or', x: 690, y: 230, w: 120, title: 'Or', fields: ['L, R'] }
      ],
      edges: [
        { id: 'e-ctx', from: 'rule', to: 'ctx', type: 'dep', label: 'reads' },
        ...['const', 'var', 'gt', 'eq', 'and', 'or'].map((k, i) => ({ id: 'r-' + k, from: k, to: 'rule', type: 'realize', via: [[[80, 210, 350, 490, 620, 750][i], 180], [460, 180]] })),
        { id: 'e-kids', from: 'or', to: 'rule', type: 'aggregate', label: 'L, R', via: [[860, 250], [860, 50]] }
      ],
      notes: [{ x: 20, y: 300, w: 470, text: 'Terminal: Const, Var.  Nonterminal: GreaterThan, Equals, And, Or.' }]
    },
    umlHighlight: () => ({ dim: [] }),
    initState: () => ({ total: 120, country: 'GR', isVip: false, vals: {}, skipped: [] }),
    layoutStates: [{ total: 80, country: 'DE', isVip: true, vals: { or: true, and: false, gt: false, eq: false, vtotal: 80, c100: 100, vcountry: 'DE', cgr: 'GR', vip: true }, skipped: [] }],
    code: st => `
public interface IRule { object Interpret(RuleContext ctx); } // @rule
public sealed record RuleContext(Dictionary<string, object> Values); // @ctx

// Terminal expressions (leaves)
public sealed record Const(object Value) : IRule { public object Interpret(RuleContext c) => Value; } // @const
public sealed record Var(string Name) : IRule { public object Interpret(RuleContext c) => c.Values[Name]; } // @var

// Nonterminal expressions (combine children)
public sealed record GreaterThan(IRule L, IRule R) : IRule // @gt
{ public object Interpret(RuleContext c) => Convert.ToDecimal(L.Interpret(c)) > Convert.ToDecimal(R.Interpret(c)); } // @gt
public sealed record Equals(IRule L, IRule R) : IRule // @eq
{ public object Interpret(RuleContext c) => Equals(L.Interpret(c), R.Interpret(c)); } // @eq
public sealed record And(IRule L, IRule R) : IRule // @and
{ public object Interpret(RuleContext c) => (bool)L.Interpret(c) && (bool)R.Interpret(c); } // @and
public sealed record Or(IRule L, IRule R) : IRule // @or
{ public object Interpret(RuleContext c) => (bool)L.Interpret(c) || (bool)R.Interpret(c); } // @or

// Client: the tree for  (total > 100 AND country = 'GR') OR isVip
IRule rule = new Or( // @tree
    new And(new GreaterThan(new Var("total"), new Const(100m)), // @tree
            new Equals(new Var("country"), new Const("GR"))), // @tree
    new Var("isVip")); // @tree

var ctx = new RuleContext(new() { ["total"] = ${st.total}m, ["country"] = "${st.country}", ["isVip"] = ${st.isVip} }); // @client
bool discount = (bool)rule.Interpret(ctx); // @client-run`,
    runtime: st => {
      const objs = Object.entries(T).map(([id, n]) => {
        const has = id in st.vals;
        const v = st.vals[id];
        return { id, x: n.x + 150, y: n.y, w: W[id], label: n.label, sub: has ? `= ${show(v)}` : st.skipped.includes(id) ? 'skipped' : n.sub,
          cls: st.skipped.includes(id) ? 'ghost' : has ? (v === false ? 'err' : 'active') : '' };
      });
      objs.push({ id: 'ctxo', x: 10, y: 15, w: 125, label: ': RuleContext', sub: `${st.total} \u00B7 ${st.country} \u00B7 vip=${st.isVip ? 'Y' : 'N'}`, cls: 'core' });
      const links = [];
      Object.entries(T).forEach(([id, n]) => n.kids.forEach((k, i) => links.push({ id: `l-${id}-${k}`, from: id, to: k, type: 'compose', label: n.kids.length > 1 ? (i ? 'R' : 'L') : '' })));
      return { width: 790, height: 315, objects: objs, links };
    },
    controls: api => {
      const num = h('input', { type: 'range', min: 0, max: 300, step: 10, 'aria-label': 'Order total', oninput: e => api.run(s => { s.total = +e.target.value; s.vals = {}; s.skipped = []; }) });
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Country' },
        ...['GR', 'DE', 'US'].map(c => h('button', { class: 'seg-btn', 'data-c': c, role: 'radio', onclick: () => api.run(s => { s.country = c; s.vals = {}; s.skipped = []; }) }, c)));
      const vip = h('input', { type: 'checkbox', 'aria-label': 'VIP customer', onchange: e => api.run(s => { s.isVip = e.target.checked; s.vals = {}; s.skipped = []; }) });
      return h('div', { class: 'ctl-row' },
        h('label', { class: 'ctl' }, h('span', { class: 'ctl-total' }, 'total'), num),
        h('div', { class: 'ctl' }, h('span', null, 'country'), seg),
        h('label', { class: 'ctl ctl-check' }, vip, h('span', null, 'isVip')),
        h('div', { class: 'ctl ctl-actions' }, h('button', { class: 'btn btn-primary', onclick: () => api.run('evaluate') }, 'Evaluate')));
    },
    updateControls: (root, st) => {
      const r = root.querySelector('input[type=range]'); if (r) r.value = st.total;
      const t = root.querySelector('.ctl-total'); if (t) t.textContent = `total = \u20AC${st.total}`;
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.c === st.country; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      const c = root.querySelector('input[type=checkbox]'); if (c) c.checked = st.isVip;
    },
    actions: {
      evaluate: st => {
        const steps = [{ text: `The client puts the order\u2019s values into a <code>RuleContext</code> and calls <code>rule.Interpret(ctx)</code> on the root. The tree was built once (or parsed from text) and can be reused for every order.`,
          lines: ['client', 'client-run', 'tree'], uml: { nodes: ['rule', 'ctx'] }, rt: { objects: ['ctxo', 'or'] }, after: x => { x.vals = {}; x.skipped = []; } }];
        const ctx = { total: st.total, country: st.country, isVip: st.isVip };
        const ev = (id, parent) => {
          const n = T[id];
          const t = tag[n.cls];
          if (!n.kids.length) {
            const v = n.key ? ctx[n.key] : n.val;
            steps.push({ text: n.key ? `<code>${n.label}</code> is a terminal: it looks up <code>${n.key}</code> in the context and returns <b>${show(v)}</b>.` : `<code>${n.label}</code> is a terminal: it returns its literal <b>${show(v)}</b>.`,
              lines: [t], uml: { nodes: [t, ...(n.key ? ['ctx'] : [])], edges: n.key ? ['e-ctx'] : [] }, rt: { objects: [id, ...(n.key ? ['ctxo'] : [])], links: parent ? [`l-${parent}-${id}`] : [] },
              msg: parent ? { kind: 'return', from: id, to: parent, label: show(v) } : null, after: x => { x.vals[id] = v; } });
            return v;
          }
          steps.push({ text: `<code>${n.cls}.Interpret</code> is a nonterminal: before it can answer it must interpret its children.`, lines: [t], uml: { nodes: [t, 'rule'], edges: ['r-' + t] },
            rt: { objects: [id], links: n.kids.map(k => `l-${id}-${k}`) }, msg: { from: id, to: n.kids[0], label: 'Interpret(ctx)' } });
          const a = ev(n.kids[0], id);
          let v;
          if ((id === 'and' && a === false) || (id === 'or' && a === true)) {
            v = a;
            const skip = [];
            const collect = k => { skip.push(k); T[k].kids.forEach(collect); };
            collect(n.kids[1]);
            steps.push({ text: `Short-circuit: the left side of <code>${n.label}</code> is already <b>${show(a)}</b>, so C#\u2019s <code>${id === 'and' ? '&&' : '||'}</code> never interprets the right side. ${n.label} returns <b>${show(v)}</b>.`,
              lines: [t], uml: { nodes: [t] }, rt: { objects: [id] }, msg: parent ? { kind: 'return', from: id, to: parent, label: show(v) } : null, after: x => { x.vals[id] = v; x.skipped.push(...skip); } });
            return v;
          }
          const b = ev(n.kids[1], id);
          v = id === 'gt' ? a > b : id === 'eq' ? a === b : id === 'and' ? a && b : a || b;
          const op = { gt: '>', eq: '==', and: '&&', or: '||' }[id];
          steps.push({ text: `Both children answered, so <code>${n.label}</code> combines them: ${show(a)} ${op} ${show(b)} \u2192 <b>${show(v)}</b>.`,
            lines: [t], uml: { nodes: [t] }, rt: { objects: [id, ...n.kids] }, msg: parent ? { kind: 'return', from: id, to: parent, label: show(v) } : null, after: x => { x.vals[id] = v; } });
          return v;
        };
        const res = ev('or', null);
        steps.push({ text: res ? 'The root returned <b>true</b>: this order gets the discount. To change the rule, build a different tree; no C# in <code>DiscountService</code> changes.' : 'The root returned <b>false</b>: no discount for this order.',
          lines: ['client-run'], uml: { nodes: ['rule'] }, rt: { objects: ['or'] }, log: { text: `total=${st.total}, country=${st.country}, isVip=${st.isVip} \u2192 discount: ${res}`, kind: res ? 'ok' : 'warn' } });
        return steps;
      }
    },
    quiz: [
      { q: 'What does the Interpreter pattern represent as objects?', options: ['The tokens produced by a lexer, as a list', 'Sentences of a small language, as a tree', 'The steps of a workflow, as a queue of commands', 'The states of a parser, as a table'], answer: 1, explain: 'Each grammar rule is a class; a sentence is a tree (AST) of instances.' },
      { q: 'What is the difference between terminal and nonterminal expressions?', options: ['Terminals are leaves; nonterminals combine children', 'Terminals end the program; nonterminals continue it', 'Nonterminals are leaves; terminals combine children', 'Only terminals can be evaluated'], answer: 0, explain: 'Var and Const are leaves; And, Or and GreaterThan have children.' },
      { q: 'Which pattern is Interpreter structurally closest to?', options: ['Singleton', 'Composite', 'Adapter', 'Builder'], answer: 1, explain: 'An AST is a composite: nonterminals contain child expressions with the same interface.' },
      { q: 'Does the GoF Interpreter pattern describe how to parse text?', options: ['Yes; parsing is its main step', 'No; it starts once the tree exists', 'Only for XML-based languages', 'Only with regular expressions'], answer: 1, explain: 'Building the tree (parsing) is outside the pattern.' },
      { q: 'How does .NET make expression trees fast?', options: ['It caches the tree as a string', 'Expression.Compile() turns the tree into a delegate', 'It interprets each node in parallel on the thread pool', 'It converts the tree to SQL and runs it'], answer: 1, explain: 'Compiling avoids walking the tree on every evaluation.' }
    ]
  });
})();
