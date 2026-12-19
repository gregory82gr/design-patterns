DPS.patterns.singleton.without = {
  title: 'Without the pattern',
  intro: `<p>Without any control over instantiation, every service simply writes <code>new AppConfig()</code>. Nothing stops it, and on day one it even works. Singleton is unusual among the GoF patterns: the classic form fixes the duplication but creates new problems of its own. So this tab compares <strong>three</strong> designs in the change requests: the naive one, the classic Singleton, and the modern answer (a DI singleton lifetime), which keeps the good half of the pattern.</p>`,
  naive: {
    label: 'new AppConfig() everywhere',
    code: `
public sealed class AppConfig // @class
{
    private readonly Dictionary<string, string> _settings; // @settings
    public AppConfig() => _settings = LoadFromFile("appsettings.json"); // @ctor
    public string Get(string key) => _settings[key]; // @get
    public void Reload() { /* re-read the file into _settings */ } // @reload
}

public sealed class OrderService // @orders
{
    private readonly AppConfig _config = new(); // parses the file // @orders-new
    public void PlaceOrder() => Use(_config.Get("Db")); // @orders
}

public sealed class EmailService // @email
{
    private readonly AppConfig _config = new(); // parses it again // @email-new
    public void Send() => Use(_config.Get("Smtp")); // @email
}

public sealed class ReportJob // @reports
{
    public void Run() => Use(new AppConfig().Get("ReportPath")); // every run! // @reports-new
}`,
    uml: { width: 640, height: 250, nodes: [
      { id: 'orders', x: 20, y: 20, w: 170, title: 'OrderService' },
      { id: 'email', x: 20, y: 100, w: 170, title: 'EmailService' },
      { id: 'reports', x: 20, y: 180, w: 170, title: 'ReportJob' },
      { id: 'c1', x: 330, y: 20, w: 140, title: ': AppConfig' },
      { id: 'c2', x: 330, y: 100, w: 140, title: ': AppConfig' },
      { id: 'c3', x: 330, y: 180, w: 140, title: ': AppConfig' },
      { id: 'file', x: 520, y: 100, w: 110, kind: 'actor', stereo: 'file', title: 'json' }
    ], edges: [
      { id: 'e1', from: 'orders', to: 'c1', type: 'dep', label: 'new' },
      { id: 'e2', from: 'email', to: 'c2', type: 'dep', label: 'new' },
      { id: 'e3', from: 'reports', to: 'c3', type: 'dep', label: 'new' },
      { id: 'f1', from: 'c1', to: 'file', type: 'dep' },
      { id: 'f2', from: 'c2', to: 'file', type: 'dep' },
      { id: 'f3', from: 'c3', to: 'file', type: 'dep' }
    ] }
  },
  pattern: {
    label: 'Singleton, then DI singleton',
    code: `
// Classic Singleton: one instance, global access
public sealed class AppConfig : IAppConfig // @class
{
    private static readonly Lazy<AppConfig> _lazy = new(() => new AppConfig()); // @lazy
    public static AppConfig Instance => _lazy.Value; // @instance
    private AppConfig() => _settings = LoadFromFile("appsettings.json"); // @ctor
    public string Get(string key) => _settings[key]; // @get
    public void Reload() { /* re-read once, everyone sees it */ } // @reload
}

public sealed class ReportJob // @static-use
{
    public void Run() => Use(AppConfig.Instance.Get("ReportPath")); // hidden dependency // @static-use
}

// Modern .NET: keep "one instance", drop the global access
builder.Services.AddSingleton<IAppConfig, AppConfig>(); // @di

public sealed class OrderService(IAppConfig config) // visible dependency // @inject
{
    public void PlaceOrder() => Use(config.Get("Db")); // @inject
}`,
    uml: { width: 640, height: 260, nodes: [
      { id: 'orders', x: 20, y: 20, w: 170, title: 'OrderService' },
      { id: 'email', x: 20, y: 100, w: 170, title: 'EmailService' },
      { id: 'reports', x: 20, y: 180, w: 170, title: 'ReportJob' },
      { id: 'iface', x: 280, y: 20, w: 150, kind: 'interface', stereo: 'interface', title: 'IAppConfig' },
      { id: 'config', x: 280, y: 150, w: 150, stereo: 'singleton', title: 'AppConfig' },
      { id: 'fake', x: 480, y: 20, w: 140, opt: true, title: 'FakeConfig' },
      { id: 'file', x: 500, y: 158, w: 110, kind: 'actor', stereo: 'file', title: 'json' }
    ], edges: [
      { id: 'e1', from: 'orders', to: 'iface', type: 'dep', label: 'injected' },
      { id: 'e2', from: 'email', to: 'iface', type: 'dep' },
      { id: 'e3', from: 'reports', to: 'config', type: 'dep', label: 'Instance' },
      { id: 'r1', from: 'config', to: 'iface', type: 'realize' },
      { id: 'r2', from: 'fake', to: 'iface', type: 'realize' },
      { id: 'f1', from: 'config', to: 'file', type: 'dep', label: 'once' }
    ] }
  },
  scenarios: [
    {
      label: 'Load the configuration only once',
      text: 'Parsing appsettings.json and decrypting secrets takes 40 ms. Operations notices it happens hundreds of times per minute.',
      naive: { lines: ['ctor', 'orders-new', 'email-new', 'reports-new'], nodes: ['c1', 'c2', 'c3', 'file'], verdict: 'err', result: 'Every <code>new</code> parses the file again. <code>ReportJob</code> does it on every run. Nothing in the type system says "there should be one".', metrics: { 'file loads per minute': '300+', 'instances': 'unbounded' } },
      pattern: { lines: ['lazy', 'instance', 'ctor', 'di'], nodes: ['config', 'file'], verdict: 'ok', result: 'The private constructor plus <code>Lazy&lt;T&gt;</code> (or <code>AddSingleton</code>) guarantee exactly one load per process.', metrics: { 'file loads per minute': 0, 'instances': 1 } }
    },
    {
      label: 'Reload a feature flag at runtime',
      text: 'The "FreeShipping" flag is switched on without a restart. All services must agree immediately.',
      naive: { lines: ['reload', 'orders-new', 'email-new'], nodes: ['c1', 'c2', 'c3'], verdict: 'err', result: 'Calling <code>Reload()</code> on one copy updates only that copy. <code>OrderService</code> gives free shipping while <code>EmailService</code> still prints the old price in the confirmation.', metrics: { 'copies of the truth': 3 } },
      pattern: { lines: ['reload'], nodes: ['config'], verdict: 'ok', result: 'There is one object, so one reload is seen by everyone. (Shared mutable state now needs thread-safe updates, for example swapping an immutable dictionary.)', metrics: { 'copies of the truth': 1 } }
    },
    {
      label: 'Unit-test OrderService with fake settings',
      text: 'A test needs OrderService to see Db = "test-db" without touching any file.',
      naive: { lines: ['orders-new', 'ctor'], nodes: ['orders', 'c1', 'file'], verdict: 'err', result: '<code>OrderService</code> creates its own <code>AppConfig</code>, which reads the real file. There is no seam for a fake.', metrics: { 'test seam': 'none' } },
      pattern: { lines: ['static-use', 'inject', 'di'], nodes: ['reports', 'orders', 'iface'], show: ['fake'], verdict: 'warn', result: 'The <b>classic</b> form is just as bad: <code>AppConfig.Instance</code> inside <code>ReportJob</code> is a hidden, global dependency. The <b>DI form</b> solves it: <code>new OrderService(new FakeConfig())</code>.', metrics: { 'test seam (classic)': 'none', 'test seam (DI)': 'constructor' } }
    }
  ],
  smells: [
    ['Duplicated expensive construction', 'The same costly object is built again and again because nothing owns its lifetime.'],
    ['Divergent copies of shared state', 'Several instances of something that should be unique drift apart.'],
    ['Hidden global dependency (in the classic fix)', '<code>AppConfig.Instance</code> does not appear in any constructor, so readers and tests cannot see it.'],
    ['Lifetime mixed with behavior', 'The class both does its job and manages how many of it exist.']
  ],
  solid: [
    ['srp', 'tension', 'The classic Singleton adds a second responsibility (managing its own lifetime). A DI container takes that job away again.'],
    ['dip', 'tension', 'Callers of <code>Instance</code> depend on a concrete class. With <code>AddSingleton&lt;IAppConfig, AppConfig&gt;</code> they depend on an abstraction.'],
    ['ocp', 'tension', 'You cannot substitute a different configuration source without editing every <code>Instance</code> call.'],
    ['isp', 'supports', 'Exposing a small <code>IAppConfig</code> (or <code>IOptions&lt;T&gt;</code> per section) keeps clients from depending on every setting.']
  ],
  takeaway: '<p>The <strong>problem</strong> Singleton solves (exactly one instance, created lazily and safely) is real. The <strong>mechanism</strong> (a static global) is what causes trouble. In .NET, keep the guarantee and let the container own the lifetime: <code>AddSingleton</code> plus constructor injection.</p>'
};
