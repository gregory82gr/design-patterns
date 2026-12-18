DPS.patterns.iterator.without = {
  title: 'Without the pattern',
  intro: `<p>Without iterators, every feature that needs to visit the organization writes its own loop over the tree\u2019s internals: recursion over <code>Children</code>, an explicit stack, or an index into a list. The structure of the collection leaks into every client, and each traversal is reinvented.</p>`,
  naive: {
    label: 'Each client walks the tree',
    code: `
public sealed class Employee { public string Name = ""; public List<Employee> Children = []; } // @node

public sealed class ApprovalWorkflow // @approval
{
    void Visit(Employee e) { Notify(e); foreach (var c in e.Children) Visit(c); } // recursion // @approval-walk
}

public sealed class NewsletterJob // @newsletter
{
    void Send(Employee root) // @newsletter
    {
        var q = new Queue<Employee>(); q.Enqueue(root); // @newsletter-walk
        while (q.Count > 0) { var e = q.Dequeue(); Mail(e); foreach (var c in e.Children) q.Enqueue(c); } // @newsletter-walk
    }
}

public sealed class HeadcountReport // @report
{
    int Count(Employee e) => 1 + e.Children.Sum(Count); // a third walk // @report-walk
}`,
    uml: { width: 600, height: 220, nodes: [
      { id: 'approval', x: 20, y: 20, w: 180, title: 'ApprovalWorkflow', methods: ['recursion'] },
      { id: 'newsletter', x: 20, y: 90, w: 180, title: 'NewsletterJob', methods: ['queue loop'] },
      { id: 'report', x: 20, y: 160, w: 180, title: 'HeadcountReport', methods: ['recursion'] },
      { id: 'node', x: 360, y: 80, w: 200, title: 'Employee', fields: ['Children: List<Employee>'] }
    ], edges: [
      { id: 'e1', from: 'approval', to: 'node', type: 'dep', label: 'Children' },
      { id: 'e2', from: 'newsletter', to: 'node', type: 'dep' },
      { id: 'e3', from: 'report', to: 'node', type: 'dep' }
    ] }
  },
  pattern: {
    label: 'With Iterator',
    code: `
public sealed class OrgChart(IOrgStore store) // @chart
{
    public IEnumerable<Employee> DepthFirst() { /* stack + yield return */ } // @dfs
    public IEnumerable<Employee> BreadthFirst() { /* queue + yield return */ } // @bfs
}

// clients: // @clients
foreach (var e in chart.DepthFirst()) Notify(e); // @clients
foreach (var e in chart.BreadthFirst()) Mail(e); // @clients
int headcount = chart.DepthFirst().Count(); // @clients
var firstTen = chart.BreadthFirst().Take(10); // stops after 10: lazy // @lazy`,
    uml: { width: 600, height: 230, nodes: [
      { id: 'approval', x: 20, y: 20, w: 170, title: 'ApprovalWorkflow' },
      { id: 'newsletter', x: 20, y: 85, w: 170, title: 'NewsletterJob' },
      { id: 'report', x: 20, y: 150, w: 170, title: 'HeadcountReport' },
      { id: 'iface', x: 245, y: 80, w: 205, kind: 'interface', stereo: 'interface', title: 'IEnumerable<Employee>' },
      { id: 'chart', x: 460, y: 80, w: 120, title: 'OrgChart' }
    ], edges: [
      { id: 'e1', from: 'approval', to: 'iface', type: 'dep' },
      { id: 'e2', from: 'newsletter', to: 'iface', type: 'dep' },
      { id: 'e3', from: 'report', to: 'iface', type: 'dep' },
      { id: 'e4', from: 'chart', to: 'iface', type: 'dep', label: 'returns' }
    ] }
  },
  scenarios: [
    {
      label: 'Load the tree lazily from the database',
      text: 'The organization has 40,000 employees. Children must be loaded on demand instead of all at once.',
      naive: { lines: ['node', 'approval-walk', 'newsletter-walk', 'report-walk'], nodes: ['approval', 'newsletter', 'report', 'node'], verdict: 'err', result: 'Every client touches <code>Children</code> directly, so every client must change (and each will load children differently).', metrics: { 'classes edited': 4 } },
      pattern: { lines: ['dfs', 'bfs', 'chart'], nodes: ['chart'], verdict: 'ok', result: 'Only the two iterator methods change to fetch children from the store. Clients still just <code>foreach</code>.', metrics: { 'classes edited': 1 } }
    },
    {
      label: 'Only the first 10 people',
      text: 'A dashboard shows the first ten people in the hierarchy.',
      naive: { lines: ['newsletter-walk'], nodes: ['newsletter'], verdict: 'warn', result: 'Copy a traversal again, with a counter and an early exit.', metrics: { 'new traversal code': 'yes' } },
      pattern: { lines: ['lazy'], nodes: ['iface'], verdict: 'ok', result: '<code>BreadthFirst().Take(10)</code>. Because iterators are lazy, the traversal stops after ten elements.', metrics: { 'new traversal code': 'no' } }
    },
    {
      label: 'A third traversal order',
      text: 'Payroll wants employees ordered bottom-up (reports before managers).',
      naive: { lines: ['approval-walk'], nodes: ['approval'], verdict: 'warn', result: 'Yet another hand-written walk in yet another client.', metrics: { 'traversal implementations': 4 } },
      pattern: { lines: ['chart'], nodes: ['chart'], verdict: 'ok', result: 'Add <code>PostOrder()</code> to <code>OrgChart</code>. All clients can use it, with LINQ.', metrics: { 'traversal implementations': 3 } }
    }
  ],
  smells: [
    ['Exposed internals', 'Clients navigate the collection\u2019s internal links (<code>Children</code>, indexes, page tokens).'],
    ['Duplicated traversal', 'The same walk is reimplemented in several features.'],
    ['Eager loops', 'Hand-written loops can\u2019t be composed or stopped early as easily as lazy sequences.']
  ],
  solid: [
    ['srp', 'restored', 'Traversal is the iterator\u2019s job; clients only process elements.'],
    ['ocp', 'restored', 'New traversals are added to the aggregate; clients don\u2019t change.'],
    ['dip', 'restored', 'Clients depend on <code>IEnumerable&lt;T&gt;</code>, not on the tree\u2019s node type.'],
    ['isp', 'supports', '<code>IEnumerable&lt;T&gt;</code> is the smallest possible read interface for "give me the elements".']
  ],
  takeaway: '<p>In C# you rarely write an iterator class by hand: <code>yield return</code> does it for you. The design lesson remains: return <code>IEnumerable&lt;T&gt;</code> from your structures and keep the walking inside them.</p>'
};
