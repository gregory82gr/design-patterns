(function () {
  const h = DPS.h;
  const N = {
    ceo: { name: 'Eleni', role: 'CEO', x: 290, y: 10, kids: ['cto', 'cfo'] },
    cto: { name: 'Nikos', role: 'CTO', x: 130, y: 95, kids: ['dev', 'ops'] },
    cfo: { name: 'Anna', role: 'CFO', x: 450, y: 95, kids: ['acc'] },
    dev: { name: 'Maria', role: 'Dev lead', x: 20, y: 180, kids: ['jr'] },
    ops: { name: 'Kostas', role: 'Ops lead', x: 200, y: 180, kids: [] },
    acc: { name: 'Petros', role: 'Accountant', x: 450, y: 180, kids: [] },
    jr: { name: 'Sofia', role: 'Developer', x: 20, y: 265, kids: [] }
  };
  // Simulate the iterators and record the internal container after each MoveNext
  function run(order) {
    const seq = [];
    const box = ['ceo'];
    while (box.length) {
      const id = order === 'dfs' ? box.pop() : box.shift();
      const kids = N[id].kids.slice();
      if (order === 'dfs') box.push(...kids.reverse()); else box.push(...kids);
      seq.push({ id, box: box.slice() });
    }
    return seq;
  }

  DPS.registerPattern({
    id: 'iterator',
    name: 'Iterator',
    section: 'gof',
    category: 'Behavioral',
    tagline: 'Traverse a collection without exposing how it is stored.',
    learn: {
      intro: {
        text: `<p>Iterator is a behavioral pattern that separates <em>walking through</em> a collection from the collection itself. A collection may be an array, a linked list, a tree, a paged web API or a database cursor. Clients usually only want "the next element, until there are no more". The iterator object provides exactly that, and keeps the traversal state (current position, what remains) outside the collection.</p><p>Two benefits follow. First, the collection\u2019s internal structure stays hidden: the client never touches nodes, indexes or page tokens. Second, the same collection can offer <strong>several traversals</strong> (depth-first and breadth-first for a tree; forward and reverse for a list), and several iterations can run at the same time, each with its own iterator.</p><p>Iterator is so fundamental that C# builds it into the language: <code>IEnumerable&lt;T&gt;</code> / <code>IEnumerator&lt;T&gt;</code> are the pattern\u2019s interfaces, <code>foreach</code> is the client loop, and <code>yield return</code> lets the compiler generate the iterator class (a state machine) for you. LINQ is a library of operators built on top of iterators, and <code>IAsyncEnumerable&lt;T&gt;</code> with <code>await foreach</code> extends the idea to asynchronous streams.</p>`,
        idea: 'Give clients a uniform way to get elements one by one, and keep the traversal logic and state in a separate iterator object.',
        how: ['Define (or reuse) an iterator interface: MoveNext(), Current.', 'Make the collection create iterators (GetEnumerator) without exposing its internals.', 'Put the traversal state (index, stack, queue, page token) inside the iterator.', 'In C#, write the traversal as a method with yield return and let the compiler build the iterator.'],
        principles: ['Encapsulation', 'Single Responsibility', 'Uniform access']
      },
      exampleTitle: 'Walking an organization chart',
      problem: `<p>An HR app stores the organization as a tree of <code>Employee</code> nodes. The approval workflow needs to visit managers before their reports (depth-first); the newsletter needs everyone level by level (breadth-first). Each feature wrote its own recursive loop over <code>Children</code>, coupling it to the tree\u2019s structure. When the tree became lazily loaded from a database, every loop broke.</p>`,
      solution: `<p><code>OrgChart</code> exposes <code>DepthFirst()</code> and <code>BreadthFirst()</code>, each returning <code>IEnumerable&lt;Employee&gt;</code> written with <code>yield return</code>. Internally one uses a stack, the other a queue. Clients write <code>foreach (var e in chart.BreadthFirst())</code> and can apply LINQ; they never see nodes or containers. Changing the storage changes only the two iterator methods.</p>`,
      analogy: 'A museum audio guide. You press "next" and hear about the next exhibit. You don\u2019t need the floor plan, and two visitors can follow different tours through the same museum at the same time.',
      participants: [
        ['Iterator (IEnumerator<T>)', 'Declares MoveNext() and Current.'],
        ['ConcreteIterator (compiler-generated from yield)', 'Keeps the traversal state (stack or queue).'],
        ['Aggregate (IEnumerable<T>)', 'Declares GetEnumerator() to create an iterator.'],
        ['ConcreteAggregate (OrgChart)', 'Returns iterators for its own structure.'],
        ['Client', 'Uses foreach / LINQ; never touches the structure.']
      ],
      whenUse: [
        'You want to access a collection\u2019s elements without exposing its representation.',
        'A collection needs several ways of traversal.',
        'Elements are produced lazily or on demand (streams, pages, generated sequences).'
      ],
      whenNot: [
        'You need random access by index: expose IReadOnlyList<T> instead.',
        'A simple List<T> already provides what you need.',
        'The data is consumed once and must not be re-enumerated (be careful with lazy IEnumerable from databases).'
      ],
      dotnet: [
        '<code>IEnumerable&lt;T&gt;</code> / <code>IEnumerator&lt;T&gt;</code> and <code>foreach</code> are the pattern, built into C#.',
        '<code>yield return</code> makes the compiler generate an iterator class with a state machine.',
        '<code>IAsyncEnumerable&lt;T&gt;</code> and <code>await foreach</code> iterate asynchronous streams (EF Core <code>AsAsyncEnumerable</code>, paged APIs).',
        'LINQ operators (<code>Where</code>, <code>Select</code>, <code>Take</code>) are iterators that wrap other iterators lazily.'
      ],
      pros: ['Hides the collection\u2019s structure.', 'Several traversals of the same collection, even at once.', 'Lazy evaluation: elements are produced only when needed.'],
      cons: ['Lazy sequences can be enumerated more than once by accident (multiple DB queries).', 'Modifying a collection while iterating usually throws.'],
      related: ['composite', 'visitor', 'memento', 'factory-method']
    },
    principle: {
      uml: {
        width: 700, height: 290,
        nodes: [
          { id: 'agg', x: 20, y: 20, w: 230, kind: 'interface', stereo: 'interface', title: 'Aggregate', methods: ['+ CreateIterator(): Iterator'] },
          { id: 'it', x: 420, y: 20, w: 220, kind: 'interface', stereo: 'interface', title: 'Iterator', methods: ['+ MoveNext(): bool', '+ Current: T'] },
          { id: 'cagg', x: 20, y: 200, w: 230, title: 'ConcreteAggregate', methods: ['+ CreateIterator()'] },
          { id: 'cit', x: 420, y: 190, w: 220, title: 'ConcreteIterator', fields: ['- position / stack / queue'], methods: ['+ MoveNext()', '+ Current'] }
        ],
        edges: [
          { id: 'r1', from: 'cagg', to: 'agg', type: 'realize' },
          { id: 'r2', from: 'cit', to: 'it', type: 'realize' },
          { id: 'c', from: 'cagg', to: 'cit', type: 'dep', label: '\u00ABcreates\u00BB' },
          { id: 'b', from: 'cit', to: 'cagg', type: 'assoc', label: 'aggregate', labelDy: 30, via: [[530, 285], [135, 285]] }
        ]
      },
      map: [['agg', 'Aggregate', 'IEnumerable<Employee>'], ['it', 'Iterator', 'IEnumerator<Employee>'], ['cagg', 'ConcreteAggregate', 'OrgChart'], ['cit', 'ConcreteIterator', 'compiler-generated class for DepthFirst() / BreadthFirst()']]
    },
    labIntro: 'Choose a traversal and press <b>MoveNext()</b> repeatedly, or <b>foreach (all)</b>. The iterator object shows its private stack or queue. The client never sees the tree, only one <code>Current</code> employee at a time.',
    uml: {
      width: 900, height: 340,
      nodes: [
        { id: 'client', x: 20, y: 30, w: 170, title: 'NewsletterJob', methods: ['foreach (var e in ...)'] },
        { id: 'enumerable', x: 260, y: 20, w: 270, kind: 'interface', stereo: 'interface', title: 'IEnumerable<Employee>', methods: ['+ GetEnumerator()'] },
        { id: 'enumerator', x: 600, y: 20, w: 280, kind: 'interface', stereo: 'interface', title: 'IEnumerator<Employee>', methods: ['+ MoveNext(): bool', '+ Current: Employee'] },
        { id: 'chart', x: 20, y: 200, w: 305, title: 'OrgChart', fields: ['- _root: Employee'], methods: ['+ DepthFirst(): IEnumerable<Employee>', '+ BreadthFirst(): IEnumerable<Employee>'] },
        { id: 'dfs', x: 385, y: 210, w: 230, stereo: 'compiler-generated', title: '<DepthFirst>d__1', fields: ['- _stack: Stack<Employee>'] },
        { id: 'bfs', x: 640, y: 210, w: 240, stereo: 'compiler-generated', title: '<BreadthFirst>d__2', fields: ['- _queue: Queue<Employee>'] }
      ],
      edges: [
        { id: 'e-client', from: 'client', to: 'enumerable', type: 'dep', label: 'foreach' },
        { id: 'e-get', from: 'enumerable', to: 'enumerator', type: 'dep', label: 'creates' },
        { id: 'e-chart', from: 'chart', to: 'enumerable', type: 'dep', label: 'returns', via: [[160, 150], [395, 150]] },
        { id: 'r-dfs', from: 'dfs', to: 'enumerator', type: 'realize', via: [[495, 170], [740, 170]] },
        { id: 'r-bfs', from: 'bfs', to: 'enumerator', type: 'realize', via: [[760, 170], [740, 170]] }
      ]
    },
    umlHighlight: st => ({ dim: [st.order === 'dfs' ? 'bfs' : 'dfs'] }),
    initState: () => ({ order: 'bfs', pos: -1 }),
    layoutStates: [{ pos: 3 }, { order: 'dfs', pos: 6 }],
    code: st => `
public sealed record Employee(string Name, string Role, List<Employee> Reports); // @employee

public sealed class OrgChart(Employee root) // @chart
{
    // Depth-first: managers before their reports, one branch at a time
    public IEnumerable<Employee> DepthFirst() // @dfs
    {
        var stack = new Stack<Employee>([root]); // @dfs-init
        while (stack.TryPop(out var e)) // @dfs-loop
        {
            yield return e;                       // pause here, hand e to the caller // @dfs-yield
            for (int i = e.Reports.Count - 1; i >= 0; i--) stack.Push(e.Reports[i]); // @dfs-push
        }
    }

    // Breadth-first: level by level
    public IEnumerable<Employee> BreadthFirst() // @bfs
    {
        var queue = new Queue<Employee>([root]); // @bfs-init
        while (queue.TryDequeue(out var e)) // @bfs-loop
        {
            yield return e;                       // pause here, hand e to the caller // @bfs-yield
            foreach (var r in e.Reports) queue.Enqueue(r); // @bfs-push
        }
    }
}

// Client: no nodes, no stack, no queue in sight
foreach (Employee e in chart.${st.order === 'dfs' ? 'DepthFirst' : 'BreadthFirst'}()) // @client
    Console.WriteLine($"{e.Name} ({e.Role})"); // @client-print

// LINQ works on top of any iterator, lazily:
var leads = chart.BreadthFirst().Where(e => e.Role.EndsWith("lead")).Take(2); // @linq`,
    runtime: st => {
      const seq = run(st.order);
      const visited = new Set(seq.slice(0, st.pos + 1).map(s => s.id));
      const cur = st.pos >= 0 ? seq[st.pos].id : null;
      const box = st.pos >= 0 ? seq[st.pos].box : ['ceo'];
      const objs = Object.keys(N).map(k => ({ id: k, x: N[k].x, y: N[k].y, w: 150, label: N[k].name, sub: N[k].role, round: true, cls: k === cur ? 'active' : (visited.has(k) ? 'core' : ''), badge: visited.has(k) ? String(seq.findIndex(s => s.id === k) + 1) : null }));
      objs.push({ id: 'iter', x: 610, y: 150, w: 210, label: `: <${st.order === 'dfs' ? 'DepthFirst' : 'BreadthFirst'}>d`, sub: `${st.order === 'dfs' ? 'stack' : 'queue'}: [${box.map(b => N[b].name).join(', ')}]`, cls: 'core' });
      objs.push({ id: 'client', x: 610, y: 260, w: 210, label: ': NewsletterJob', sub: cur ? `Current = ${N[cur].name}` : (st.pos >= seq.length ? 'done' : 'before first MoveNext') });
      const links = [];
      Object.keys(N).forEach(k => N[k].kids.forEach(c => links.push({ id: `t-${k}-${c}`, from: k, to: c, type: 'aggregate' })));
      links.push({ id: 'l-client', from: 'client', to: 'iter', label: 'MoveNext()' });
      if (cur) links.push({ id: 'l-cur', from: 'iter', to: cur, type: 'dep', dashed: true });
      return { width: 840, height: 325, objects: objs, links };
    },
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Traversal' },
        h('button', { class: 'seg-btn', 'data-k': 'bfs', role: 'radio', onclick: () => api.run(s => { s.order = 'bfs'; s.pos = -1; }) }, 'BreadthFirst() (queue)'),
        h('button', { class: 'seg-btn', 'data-k': 'dfs', role: 'radio', onclick: () => api.run(s => { s.order = 'dfs'; s.pos = -1; }) }, 'DepthFirst() (stack)'));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Iterator'), seg),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('next') }, 'MoveNext()'),
          h('button', { class: 'btn', onclick: () => api.run('all') }, 'foreach (all)'),
          h('button', { class: 'btn btn-ghost', onclick: () => api.run(s => { s.pos = -1; }) }, 'Reset')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.order; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      next: st => stepFor(st, st.pos + 1, true),
      all: st => {
        const seq = run(st.order);
        const out = [{ text: '<code>foreach</code> calls <code>GetEnumerator()</code> once, then <code>MoveNext()</code> until it returns <code>false</code>.', lines: ['client'], uml: { nodes: ['client', 'enumerable'], edges: ['e-client', 'e-get'] }, rt: { objects: ['client', 'iter'] }, after: x => { x.pos = -1; } }];
        for (let i = 0; i < seq.length; i++) out.push(...stepFor(Object.assign({}, st, { pos: i - 1 }), i, false));
        out.push({ text: '<code>MoveNext()</code> returns <code>false</code>: the container is empty, so the loop ends. The client printed every employee without knowing it was a tree.', lines: [st.order + '-loop', 'client'], uml: { nodes: ['enumerator'] }, rt: { objects: ['iter', 'client'] }, log: { text: 'MoveNext() \u2192 false', kind: 'info' } });
        return out;
      }
    },
    quiz: [
      { q: 'Where is the traversal state (stack/queue) kept?', options: ['In the collection, in a current-index field', 'In the iterator object', 'In the client', 'In a static field'], answer: 1, explain: 'That is why several iterations can run at the same time over the same collection.' },
      { q: 'What does yield return do?', options: ['Ends the method and returns that single item', 'Returns one item and pauses until the next MoveNext()', 'Builds the full list first, then returns it', 'Runs the loop body on another thread'], answer: 1, explain: 'The compiler turns the method into a state machine that resumes after each yield.' },
      { q: 'Breadth-first traversal uses\u2026', options: ['A stack', 'A queue', 'Recursion only', 'A hash set'], answer: 1, explain: 'FIFO order visits the tree level by level; a stack (LIFO) goes deep first.' },
      { q: 'A risk of lazy IEnumerable<T> from a database?', options: ['It loads all rows into memory first', 'Enumerating it twice can run the query twice', 'It cannot be used with foreach', 'It closes the connection after one item'], answer: 1, explain: 'Materialize with ToList() when you need to iterate more than once.' },
      { q: 'Which pair of .NET interfaces is the Iterator pattern?', options: ['IDisposable / IAsyncDisposable', 'IEnumerable<T> / IEnumerator<T>', 'IComparable / IComparer', 'IObservable / IObserver'], answer: 1, explain: 'GetEnumerator creates the iterator; MoveNext/Current traverse.' }
    ]
  });

  function stepFor(st, i, single) {
    const seq = run(st.order);
    const k = st.order;
    if (i >= seq.length) return [{ text: '<code>MoveNext()</code> returns <code>false</code>: nothing left. Press Reset or switch traversal.', lines: [k + '-loop'], uml: { nodes: ['enumerator'] }, rt: { objects: ['iter'] }, log: { text: 'MoveNext() \u2192 false', kind: 'info' } }];
    const s = seq[i];
    const prev = i > 0 ? seq[i - 1] : null;
    const steps = [];
    if (single || i === 0) steps.push({ text: i === 0 ? `First <code>MoveNext()</code>: the method body starts running and creates its ${k === 'dfs' ? 'stack' : 'queue'} with the root.` : `<code>MoveNext()</code> resumes the method right after the last <code>yield return</code>: it ${k === 'dfs' ? 'pushes' : 'enqueues'} ${prev && N[prev.id].kids.length ? N[prev.id].kids.map(c => N[c].name).join(' and ') : 'nothing (no reports)'}.`,
      lines: i === 0 ? [k + '-init'] : [k + '-push'], uml: { nodes: [k, 'enumerator'], edges: ['r-' + k] }, rt: { objects: ['client', 'iter'], links: ['l-client'] }, msg: { from: 'client', to: 'iter', label: 'MoveNext()' } });
    steps.push({ text: `It ${k === 'dfs' ? 'pops' : 'dequeues'} <b>${N[s.id].name}</b> and reaches <code>yield return</code>: execution pauses, <code>Current</code> = ${N[s.id].name}, and <code>MoveNext()</code> returns <code>true</code>.`,
      lines: [k + '-loop', k + '-yield', 'client-print'], uml: { nodes: [k] }, rt: { objects: ['iter', s.id], links: ['l-cur'] },
      msg: { from: 'iter', to: s.id, label: 'Current' }, after: x => { x.pos = i; }, log: `${N[s.id].name} (${N[s.id].role})` });
    return steps;
  }
})();
