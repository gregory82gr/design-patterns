(function () {
  const h = DPS.h;
  const HASHES = ['#4F2A', '#91C3', '#0D7E', '#B85A', '#3E19'];
  const CLIENTS = {
    orders: { cls: 'OrderService', obj: 'orders', label: 'OrderService', tag: 'orders' },
    email: { cls: 'EmailService', obj: 'email', label: 'EmailService', tag: 'email' },
    reports: { cls: 'ReportJob', obj: 'reports', label: 'ReportJob', tag: 'reports' }
  };

  DPS.registerPattern({
    id: 'singleton',
    name: 'Singleton',
    section: 'gof',
    category: 'Creational',
    tagline: 'One instance per process, and one well-known way to reach it.',
    learn: {
      intro: {
        text: `<p class="muted small">New to DI containers and lifetimes? Read <a href="#/solid/dependency-injection">Dependency injection and lifetimes</a> first.</p><p>Singleton is a creational pattern about <em>how many</em> instances of a class may exist. Most classes can be instantiated freely. Some objects, however, represent something that is unique by nature: the configuration of a running process, a connection pool, a hardware device, an in-memory cache. Creating two of them wastes resources at best, and at worst produces two diverging versions of the truth.</p><p>The pattern solves two problems at once, and that is both its strength and its weakness. It <strong>guarantees a single instance</strong> (the constructor is private, so only the class itself can create it) and it <strong>provides a global access point</strong> (a static <code>Instance</code> property). The first part is valuable. The second part is a global variable with good manners, and global variables make dependencies invisible.</p><p>Modern .NET keeps the first half and drops the second: you register the class with a <em>singleton lifetime</em> in the DI container, and it is injected where it is needed. Understanding the classic form still matters, because it teaches lazy initialization, thread safety and the cost of hidden coupling.</p>`,
        idea: 'Make the class responsible for its own uniqueness: hide the constructor, create the instance once (lazily and thread-safely), and hand out the same reference every time.',
        how: ['Make the constructor private so nobody can call new.', 'Keep the single instance in a private static field.', 'Create it on first use, in a thread-safe way (Lazy<T> in C#).', 'Expose it through a static read-only property.'],
        principles: ['Controlled instantiation', 'Lazy initialization', 'Thread safety']
      },
      exampleTitle: 'Application configuration loaded once',
      problem: `<p>An application reads its settings (connection strings, feature flags, limits) from <code>appsettings.json</code>. Several services need them: orders, emails, a nightly report job. If every service does <code>new AppConfig()</code>, the file is parsed again each time, and when a feature flag is reloaded one service sees the new value while another still holds the old copy. Under load, two threads can even create two instances at the same moment.</p>`,
      solution: `<p>Give <code>AppConfig</code> a private constructor and a static <code>Instance</code> property backed by <code>Lazy&lt;AppConfig&gt;</code>. The first caller triggers the load; <code>Lazy&lt;T&gt;</code> guarantees that even if many threads arrive at once, the factory runs exactly once and everyone receives the same reference. Later, the same class can be registered with <code>AddSingleton</code> so the services receive it through their constructors instead of reaching for a global.</p>`,
      analogy: 'A country has one official clock (the national time service). Every station synchronizes with it instead of running its own clock, so everybody agrees on what time it is.',
      participants: [
        ['Singleton (AppConfig)', 'Owns its single instance in a static field, hides its constructor and exposes a static Instance property.'],
        ['Clients (OrderService, EmailService, ReportJob)', 'Obtain the instance through AppConfig.Instance (classic form) or through constructor injection (DI form).']
      ],
      whenUse: [
        'There must be exactly one instance for correctness (a shared cache, a registry, a hardware gateway).',
        'Creating the object is expensive and its state must be shared.',
        'In .NET applications: prefer registering it with a singleton lifetime in DI rather than writing the static form.'
      ],
      whenNot: [
        'You just want convenient global access. That is a global variable, and it hides dependencies.',
        'The object holds per-user or per-request data. A singleton is shared by every request in a web server.',
        'You need to replace it in tests. A static Instance is very hard to fake.'
      ],
      dotnet: [
        '<code>services.AddSingleton&lt;IAppConfig, AppConfig&gt;()</code> gives one instance per container without a static field.',
        '<code>Lazy&lt;T&gt;</code> (default mode <code>ExecutionAndPublication</code>) is the idiomatic thread-safe lazy initializer.',
        'Framework examples: <code>TimeProvider.System</code>, <code>ArrayPool&lt;T&gt;.Shared</code>, <code>Comparer&lt;T&gt;.Default</code>, <code>HttpClient</code> via <code>IHttpClientFactory</code>.',
        'A static class is not a singleton: it cannot implement an interface, be passed as an argument or be lazily constructed with dependencies.'
      ],
      pros: ['Guarantees a single instance.', 'Lazy creation: the cost is paid only if it is used.', 'One shared, consistent state.'],
      cons: ['Hidden dependencies through global access.', 'Hard to unit test and to replace.', 'Mixes lifetime management with the real responsibility (SRP).', 'Shared mutable state needs thread-safe code.'],
      related: ['factory-method', 'abstract-factory', 'facade', 'flyweight']
    },
    principle: {
      uml: {
        width: 640, height: 250,
        nodes: [
          { id: 'singleton', x: 300, y: 20, w: 310, title: 'Singleton', fields: ['- static instance: Singleton', '- singletonData'], methods: ['- Singleton()', '+ static Instance(): Singleton', '+ SingletonOperation()'] },
          { id: 'client', x: 20, y: 60, w: 160, title: 'Client' }
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'singleton', type: 'dep', label: 'Instance()' }
        ],
        notes: [{ x: 20, y: 160, w: 260, text: 'Instance():\n  if instance is null\n    instance = new Singleton()\n  return instance' }]
      },
      map: [['singleton', 'Singleton', 'AppConfig'], ['client', 'Client', 'OrderService, EmailService, ReportJob']]
    },
    labIntro: 'Ask for the configuration from different services. With <b>Lazy&lt;T&gt;</b> every caller gets the same object. Switch to the <b>naive check</b> and run <b>Two threads at once</b> to see how a race creates two instances.',
    uml: {
      width: 860, height: 380,
      nodes: [
        { id: 'orders', x: 20, y: 30, w: 180, title: 'OrderService', methods: ['+ PlaceOrder()'] },
        { id: 'email', x: 20, y: 150, w: 180, title: 'EmailService', methods: ['+ Send()'] },
        { id: 'reports', x: 20, y: 270, w: 180, title: 'ReportJob', methods: ['+ Run()'] },
        { id: 'config', x: 420, y: 60, w: 400, stereo: 'singleton', title: 'AppConfig', fields: ['- static _lazy: Lazy<AppConfig>', '- _settings: IReadOnlyDictionary<string, string>'], methods: ['- AppConfig()', '+ static Instance: AppConfig', '+ Get(key: string): string'] }
      ],
      edges: [
        { id: 'e-orders', from: 'orders', to: 'config', type: 'dep', via: [[310, 60], [310, 100]], label: 'Instance' },
        { id: 'e-email', from: 'email', to: 'config', type: 'dep', label: 'Instance' },
        { id: 'e-reports', from: 'reports', to: 'config', type: 'dep', via: [[310, 295], [310, 190]], label: 'Instance' }
      ],
      notes: [{ x: 420, y: 270, w: 400, text: 'The constructor is private: only AppConfig\ncan call new. Lazy<T> runs the factory\nexactly once, even with concurrent callers.' }]
    },
    initState: () => ({ mode: 'lazy', instances: [], refs: {}, loads: 0 }),
    layoutStates: [{ instances: ['#4F2A', '#91C3'], refs: { orders: '#4F2A', email: '#91C3', reports: '#4F2A' } }],
    code: st => st.mode === 'lazy' ? `
public sealed class AppConfig // @class
{
    // Lazy<T> is thread-safe by default (ExecutionAndPublication)
    private static readonly Lazy<AppConfig> _lazy = new(() => new AppConfig()); // @lazy

    private readonly IReadOnlyDictionary<string, string> _settings; // @settings

    private AppConfig() // @ctor
    { // @ctor
        Console.WriteLine("Loading appsettings.json..."); // @load
        _settings = LoadFromFile("appsettings.json"); // @load
    } // @ctor

    public static AppConfig Instance => _lazy.Value; // @instance

    public string Get(string key) => _settings[key]; // @get
}

public sealed class OrderService // @orders
{
    public void PlaceOrder() => Use(AppConfig.Instance.Get("Db")); // @orders
}

public sealed class EmailService // @email
{
    public void Send() => Use(AppConfig.Instance.Get("Smtp")); // @email
}

public sealed class ReportJob // @reports
{
    public void Run() => Use(AppConfig.Instance.Get("ReportPath")); // @reports
}

// var a = new AppConfig(); // CS0122: inaccessible due to its protection level // @new` : `
public sealed class AppConfig // @class
{
    private static AppConfig? _instance; // @lazy

    private readonly IReadOnlyDictionary<string, string> _settings; // @settings

    private AppConfig() // @ctor
    { // @ctor
        Console.WriteLine("Loading appsettings.json..."); // @load
        _settings = LoadFromFile("appsettings.json"); // @load
    } // @ctor

    public static AppConfig Instance // @instance
    { // @instance
        get // @instance
        { // @instance
            if (_instance is null)          // two threads can both see null here // @check
                _instance = new AppConfig(); // ...and both create an instance // @create
            return _instance; // @return
        } // @instance
    } // @instance

    public string Get(string key) => _settings[key]; // @get
}

public sealed class OrderService // @orders
{
    public void PlaceOrder() => Use(AppConfig.Instance.Get("Db")); // @orders
}

public sealed class EmailService // @email
{
    public void Send() => Use(AppConfig.Instance.Get("Smtp")); // @email
}

public sealed class ReportJob // @reports
{
    public void Run() => Use(AppConfig.Instance.Get("ReportPath")); // @reports
}`,
    runtime: st => {
      const ys = { orders: 20, email: 100, reports: 180 };
      const objs = Object.keys(CLIENTS).map(k => ({ id: k, x: 15, y: ys[k], w: 170, label: `: ${CLIENTS[k].cls}`, sub: st.refs[k] ? `holds ${st.refs[k]}` : 'no reference yet', cls: st.refs[k] ? 'active' : '' }));
      objs.push({ id: 'static', x: 500, y: 200, w: 210, label: 'AppConfig (static)', sub: st.mode === 'lazy' ? (st.instances.length ? '_lazy.IsValueCreated = true' : '_lazy.IsValueCreated = false') : (st.instances.length ? `_instance = ${st.instances[st.instances.length - 1]}` : '_instance = null'), cls: 'core' });
      const slots = [40, 120];
      if (!st.instances.length) objs.push({ id: 'inst0', x: 520, y: 90, w: 170, label: '(no instance yet)', sub: 'created on first use', cls: 'ghost' });
      st.instances.forEach((hash, i) => objs.push({ id: 'inst' + i, x: 520, y: st.instances.length === 1 ? 90 : slots[i], w: 170, label: `${hash} : AppConfig`, sub: i === 0 ? 'settings loaded' : 'DUPLICATE', cls: i === 0 ? 'active' : 'err' }));
      const links = [];
      Object.keys(CLIENTS).forEach(k => { if (st.refs[k]) links.push({ id: 'l-' + k, from: k, to: 'inst' + st.instances.indexOf(st.refs[k]), type: 'assoc', dashed: true }); });
      if (st.instances.length) links.push({ id: 'l-static', from: 'static', to: 'inst' + (st.instances.length - 1), type: 'aggregate', label: st.mode === 'lazy' ? 'Value' : '_instance' });
      return { width: 730, height: 265, objects: objs, links };
    },
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Implementation' },
        h('button', { class: 'seg-btn', 'data-k': 'lazy', role: 'radio', onclick: () => api.run('mode', 'lazy') }, 'Lazy<T> (thread-safe)'),
        h('button', { class: 'seg-btn', 'data-k': 'naive', role: 'radio', onclick: () => api.run('mode', 'naive') }, 'Naive null check'));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Implementation'), seg),
        h('div', { class: 'ctl ctl-actions' },
          ...Object.keys(CLIENTS).map(k => h('button', { class: 'btn', onclick: () => api.run('get', k) }, `${CLIENTS[k].label} asks`)),
          h('button', { class: 'btn btn-primary', onclick: () => api.run('race') }, 'Two threads at once'),
          h('button', { class: 'btn btn-ghost', onclick: () => api.run('reset') }, 'Restart process')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.mode; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      mode: (st, m) => [{
        text: m === 'lazy' ? 'Switched to <code>Lazy&lt;AppConfig&gt;</code>. The process restarts, so no instance exists yet.' : 'Switched to the classic <code>if (_instance is null)</code> check. It looks correct, but it is not thread-safe. The process restarts.',
        lines: ['lazy', 'instance'], uml: { nodes: ['config'] }, rt: { objects: ['static'] },
        after: x => { x.mode = m; x.instances = []; x.refs = {}; x.loads = 0; }, log: { text: `// process restarted (${m === 'lazy' ? 'Lazy<T>' : 'naive check'})`, kind: 'info' }
      }],
      reset: () => [{ text: 'The process restarts. Static fields start empty again.', lines: ['lazy'], uml: { nodes: ['config'] }, rt: { objects: ['static'] }, after: x => { x.instances = []; x.refs = {}; x.loads = 0; }, log: { text: '// process restarted', kind: 'info' } }],
      get: (st, k) => {
        const c = CLIENTS[k];
        const first = !st.instances.length;
        const last = Math.max(0, st.instances.length - 1);
        const hash = first ? HASHES[0] : st.instances[last];
        const inst = 'inst' + last;
        const steps = [{
          text: `<code>${c.cls}</code> reads <code>AppConfig.Instance</code>. It cannot write <code>new AppConfig()</code>: the constructor is private.`,
          lines: [c.tag, 'instance'], uml: { nodes: [k, 'config'], edges: ['e-' + k] }, rt: { objects: [k, 'static'] },
          msg: [{ from: k, to: 'static', label: 'Instance' }, { on: 'uml', from: k, to: 'config', label: 'Instance' }]
        }];
        if (first) {
          steps.push({
            text: st.mode === 'lazy' ? 'First access: <code>_lazy.Value</code> runs the factory <code>() =&gt; new AppConfig()</code>. The file is loaded now, not at start-up.' : 'First access: <code>_instance</code> is <code>null</code>, so the getter creates the object.',
            lines: st.mode === 'lazy' ? ['lazy', 'ctor', 'load'] : ['check', 'create', 'ctor', 'load'], uml: { nodes: ['config'] }, rt: { objects: ['static', inst] },
            msg: { from: 'static', to: inst, label: 'new AppConfig()', kind: 'create' },
            after: x => { x.instances = [hash]; x.loads++; }, log: 'Loading appsettings.json...'
          });
        } else {
          steps.push({
            text: st.mode === 'lazy' ? '<code>_lazy.IsValueCreated</code> is already true: the stored object is returned, nothing is loaded again.' : '<code>_instance</code> is not null, so the existing object is returned.',
            lines: st.mode === 'lazy' ? ['instance'] : ['check', 'return'], uml: { nodes: ['config'] }, rt: { objects: ['static', inst], links: ['l-static'] }
          });
        }
        steps.push({
          text: `<code>${c.cls}</code> receives <b>${hash}</b>. ${first ? 'Ask from another service next.' : 'Same hash as everybody else: one object, one truth.'}`,
          lines: [c.tag, 'get'], uml: { nodes: [k, 'config'], edges: ['e-' + k] }, rt: { objects: [k, inst], links: ['l-' + k] },
          msg: { from: inst, to: k, label: hash, kind: 'return' },
          after: x => { x.refs[k] = hash; }, log: { text: `${c.cls} got AppConfig ${hash}`, kind: 'ok' }
        });
        return steps;
      },
      race: st => {
        const fresh = x => { x.instances = []; x.refs = {}; x.loads = 0; };
        if (st.mode === 'lazy') return [
          { text: 'The process restarts. Thread 1 (<code>OrderService</code>) and thread 2 (<code>EmailService</code>) touch <code>Instance</code> at the same moment.', lines: ['orders', 'email', 'instance'], uml: { nodes: ['orders', 'email', 'config'], edges: ['e-orders', 'e-email'] }, rt: { objects: ['orders', 'email', 'static'] },
            msg: [{ from: 'orders', to: 'static', label: 'T1: Instance' }, { from: 'email', to: 'static', label: 'T2: Instance' }], after: fresh, log: { text: '// T1 and T2 start together', kind: 'info' } },
          { text: '<code>Lazy&lt;T&gt;</code> takes an internal lock. T1 wins and runs the factory; T2 <strong>waits</strong> instead of creating its own object.', lines: ['lazy', 'ctor', 'load'], uml: { nodes: ['config'] }, rt: { objects: ['static', 'inst0'] },
            msg: { from: 'static', to: 'inst0', label: 'T1: new AppConfig()', kind: 'create' }, after: x => { x.instances = [HASHES[0]]; x.loads = 1; }, log: 'Loading appsettings.json...' },
          { text: 'When the factory finishes, both threads receive the same reference.', lines: ['instance', 'orders', 'email'], uml: { nodes: ['orders', 'email', 'config'] }, rt: { objects: ['orders', 'email', 'inst0'], links: ['l-orders', 'l-email'] },
            msg: [{ from: 'inst0', to: 'orders', label: HASHES[0], kind: 'return' }, { from: 'inst0', to: 'email', label: HASHES[0], kind: 'return' }],
            after: x => { x.refs.orders = HASHES[0]; x.refs.email = HASHES[0]; }, log: [{ text: `T1 OrderService got ${HASHES[0]}`, kind: 'ok' }, { text: `T2 EmailService got ${HASHES[0]}`, kind: 'ok' }] },
          { text: 'One load, one instance. This is why <code>Lazy&lt;T&gt;</code> (or a DI singleton) is the default answer in .NET.', lines: ['lazy'], uml: { nodes: ['config'] }, rt: { objects: ['inst0'] }, log: { text: 'instances created: 1', kind: 'ok' } }
        ];
        return [
          { text: 'The process restarts. Thread 1 (<code>OrderService</code>) and thread 2 (<code>EmailService</code>) touch <code>Instance</code> at the same moment.', lines: ['orders', 'email', 'instance'], uml: { nodes: ['orders', 'email', 'config'], edges: ['e-orders', 'e-email'] }, rt: { objects: ['orders', 'email', 'static'] },
            msg: [{ from: 'orders', to: 'static', label: 'T1: Instance' }, { from: 'email', to: 'static', label: 'T2: Instance' }], after: fresh, log: { text: '// T1 and T2 start together', kind: 'info' } },
          { text: 'Both threads execute <code>if (_instance is null)</code> before either has assigned the field. <strong>Both see null.</strong>', lines: ['check'], uml: { nodes: ['config'] }, rt: { objects: ['static'] }, log: { text: 'T1: _instance is null \u2192 true\nT2: _instance is null \u2192 true', kind: 'warn' } },
          { text: 'T1 creates an object and loads the file\u2026', lines: ['create', 'ctor', 'load'], uml: { nodes: ['config'] }, rt: { objects: ['static', 'inst0'] },
            msg: { from: 'static', to: 'inst0', label: 'T1: new AppConfig()', kind: 'create' }, after: x => { x.instances = [HASHES[0]]; x.loads = 1; }, log: 'Loading appsettings.json...' },
          { text: '\u2026and T2 does the same, overwriting <code>_instance</code>. The file is loaded twice and two objects now exist.', lines: ['create', 'ctor', 'load'], uml: { nodes: ['config'] }, rt: { objects: ['static', 'inst1'] },
            msg: { from: 'static', to: 'inst1', label: 'T2: new AppConfig()', kind: 'err' }, after: x => { x.instances = [HASHES[0], HASHES[1]]; x.loads = 2; }, log: { text: 'Loading appsettings.json...  (again!)', kind: 'err' } },
          { text: 'Each thread keeps the object it created. Change a setting through one and the other never sees it. The "single" instance is not single.', lines: ['return', 'orders', 'email'], uml: { nodes: ['orders', 'email', 'config'] }, rt: { objects: ['orders', 'email', 'inst0', 'inst1'], links: ['l-orders', 'l-email'] },
            msg: [{ from: 'inst0', to: 'orders', label: HASHES[0], kind: 'return' }, { from: 'inst1', to: 'email', label: HASHES[1], kind: 'err' }],
            after: x => { x.refs.orders = HASHES[0]; x.refs.email = HASHES[1]; }, log: [{ text: `T1 OrderService got ${HASHES[0]}`, kind: 'out' }, { text: `T2 EmailService got ${HASHES[1]}  \u2190 different object`, kind: 'err' }] },
          { text: 'Fixes: <code>Lazy&lt;T&gt;</code>, a <code>static readonly</code> field initializer, or a lock with double-checked locking. Switch the implementation and run the race again.', lines: ['lazy', 'check'], uml: { nodes: ['config'] }, rt: { objects: ['inst0', 'inst1'] }, log: { text: 'instances created: 2', kind: 'err' } }
        ];
      }
    },
    quiz: [
      { q: 'Why is the Singleton\u2019s constructor private?', options: ['So the class can be inherited safely by other classes', 'So no code outside the class can create another one', 'Because static classes require it', 'So the JIT can inline the constructor'], answer: 1, explain: 'A private constructor is what makes the uniqueness guarantee enforceable by the compiler.' },
      { q: 'What does Lazy<T> add over a plain null check?', options: ['Automatic disposal of the instance at shutdown', 'Thread-safe, run-once initialization on first access', 'Faster access on every call', 'Eager creation at startup'], answer: 1, explain: 'The default LazyThreadSafetyMode.ExecutionAndPublication guarantees that the factory runs only once even under concurrency.' },
      { q: 'Which SOLID principle does a classic Singleton most often strain?', options: ['LSP: subclasses cannot replace the instance', 'ISP: its interface is too large', 'DIP: callers depend on a concrete global', 'OCP: it cannot be extended'], answer: 2, explain: 'AppConfig.Instance hard-wires the caller to the concrete class and hides the dependency from the constructor.' },
      { q: 'In an ASP.NET Core app, the recommended way to have one shared instance is\u2026', options: ['A public static readonly field', 'services.AddSingleton() plus constructor injection', 'A static class with a Lazy<T> Instance property', 'A [ThreadStatic] field'], answer: 1, explain: 'The container controls the lifetime, and the dependency stays visible and replaceable in tests.' },
      { q: 'Which data must never live in a singleton inside a web server?', options: ['Read-only configuration', 'The current user\u2019s shopping cart', 'A compiled Regex', 'A pool of reusable HttpClient handlers'], answer: 1, explain: 'A singleton is shared by all requests and users; per-user data would leak between them.' }
    ]
  });
})();
