(function () {
  const { S, G, rcls, legend, line, poly, note, small, obj, T } = DPS.uk;

  const svg =
    legend(20, 24, [['blue', 'Proxy'], ['violet', 'Decorator']]) +
    S(0, rcls('subject', 330, 45, 260, 'ICatalog', [['blue', 'Proxy: Subject'], ['violet', 'Decorator: Component']], null, ['+ Price(sku) : decimal']) +
      rcls('real', 10, 230, 200, 'SqlCatalog', [['blue', 'Real subject'], ['violet', 'Concrete component']], null, ['+ Price(sku)']) +
      G('real-impl', poly([[110, 230], [110, 190], [460, 190]], { end: 'none', dash: true }) + line(460, 190, 460, 129, { end: 'tri', dash: true }))) +
    S(1, rcls('lazy', 225, 230, 220, 'LazyCatalogProxy', [['blue', 'Virtual proxy']], ['- factory : Func<ICatalog>', '- real : ICatalog?'], ['+ Price(sku)']) +
      G('real-impl', line(335, 230, 335, 190, { end: 'none', dash: true })) +
      G('creates', poly([[300, 340], [300, 372], [110, 372], [110, 314]], { end: 'open', dash: true }) + small(205, 388, '\u00ABcreates on first use\u00BB'))) +
    S(2, rcls('access', 460, 230, 210, 'AccessProxy', [['blue', 'Protection proxy']], ['- inner : ICatalog', '- role : string'], ['+ Price(sku)']) +
      G('real-impl', poly([[565, 230], [565, 190], [460, 190]], { end: 'none', dash: true }))) +
    S(3, rcls('log', 685, 230, 215, 'LoggingDecorator', [['violet', 'Concrete decorator']], ['- inner : ICatalog'], ['+ Price(sku)']) +
      G('real-impl', poly([[790, 230], [790, 190], [565, 190]], { end: 'none', dash: true })) +
      G('inner', poly([[900, 270], [912, 270], [912, 87], [590, 87]], { end: 'open', start: 'dia' }) + small(620, 80, 'inner (given by the caller)', 'start'))) +
    S(4, G('chain', T(10, 432, 'The object chain built in Program.cs', { cls: 'fbold fsm', a: 'start' }) +
      obj(null, 10, 445, 190, ': LoggingDecorator', [], { c: 'c-violet' }) + obj(null, 240, 445, 170, ': AccessProxy', [], { c: 'c-blue' }) +
      obj(null, 450, 445, 200, ': LazyCatalogProxy', [], { c: 'c-blue' }) + obj(null, 690, 445, 170, ': SqlCatalog', []) +
      line(200, 459, 240, 459, { end: 'open' }) + line(410, 459, 450, 459, { end: 'open' }) + line(650, 459, 690, 459, { end: 'open', dash: true }) + small(670, 495, 'only after the first call'))) +
    S(5, note('proxyNote', 10, 520, 440, 'Proxy controls ACCESS to one subject:\n\u2022 often creates or locates the subject itself (lazy, remote)\n\u2022 the client should not notice it is there\n\u2022 answers "may you, and when?"') +
      note('decoNote', 470, 520, 440, 'Decorator adds BEHAVIOR to any component:\n\u2022 always receives the wrapped object from outside\n\u2022 designed to be stacked, in an order the caller picks\n\u2022 answers "what else should happen?"'));

  const code = `// Program.cs: three wrappers around one interface
ICatalog catalog = // @chain
    new LoggingDecorator( // adds behavior, composed by the caller // @log,chain
        new AccessProxy( // may refuse // @access,chain
            new LazyCatalogProxy(() => new SqlCatalog()), // creates the real one on first use // @lazy,chain
            role: "staff")); // @chain

Console.WriteLine("Catalog ready (no database connection yet)"); // @run
Console.WriteLine(catalog.Price("mug")); // opens the connection now // @run
Console.WriteLine(catalog.Price("mug")); // reuses it // @run

ICatalog guestView = new AccessProxy(new LazyCatalogProxy(() => new SqlCatalog()), role: "guest"); // @access
try { guestView.Price("mug"); } // @access
catch (UnauthorizedAccessException ex) { Console.WriteLine(ex.Message); } // no connection was ever opened // @access

// ---- One interface for all ----
public interface ICatalog { decimal Price(string sku); } // @subject

public sealed class SqlCatalog : ICatalog // the real subject: expensive to create // @real
{
    public SqlCatalog() => Console.WriteLine("  (opening database connection...)"); // @real
    public decimal Price(string sku) => sku == "mug" ? 9.90m : 0m; // @real
}

// ---- Virtual proxy: controls WHEN the real object exists ----
public sealed class LazyCatalogProxy(Func<ICatalog> factory) : ICatalog // @lazy
{
    private ICatalog? _real; // @lazy
    public decimal Price(string sku) => (_real ??= factory()).Price(sku); // create on first use // @lazy,creates
}

// ---- Protection proxy: controls WHO may call ----
public sealed class AccessProxy(ICatalog inner, string role) : ICatalog // @access
{
    public decimal Price(string sku) => role is "staff" or "admin" // @access
        ? inner.Price(sku) // @access
        : throw new UnauthorizedAccessException($"Role '{role}' may not read prices"); // @access
}

// ---- Decorator: adds WHAT ELSE happens ----
public sealed class LoggingDecorator(ICatalog inner) : ICatalog // @log
{
    public decimal Price(string sku) // @log
    {
        var watch = System.Diagnostics.Stopwatch.StartNew(); // @log
        var price = inner.Price(sku); // always delegates // @log,inner
        Console.WriteLine($"  Price({sku}) = {price} in {watch.ElapsedMilliseconds} ms"); // @log
        return price; // @log
    }
}`;

  const parts = {
    subject: ['ICatalog', 'One interface, two names. Proxy calls it the <b>Subject</b>, Decorator calls it the <b>Component</b>. In a UML class diagram the two patterns are drawn the same way, which is why they are confused.'],
    real: ['SqlCatalog', 'The real object: the <b>real subject</b> of the proxies and the <b>concrete component</b> of the decorator. Creating it opens a database connection.'],
    'real-impl': ['Same interface', 'Every wrapper implements ICatalog, so clients cannot tell a wrapper from the real thing: the property both patterns rely on.'],
    lazy: ['LazyCatalogProxy', 'A <b>virtual proxy</b>: it creates the real object only when it is first needed. Note that it receives a <em>factory</em>, not an object: the proxy manages the subject\u2019s lifecycle.'],
    creates: ['creates on first use', '<code>_real ??= factory()</code>: the expensive constructor runs on the first call, and never if nobody calls.'],
    access: ['AccessProxy', 'A <b>protection proxy</b>: it either forwards the call or refuses it. It adds no behavior to a successful call; it decides whether the call may happen.'],
    log: ['LoggingDecorator', 'A <b>decorator</b>: it always forwards, and adds something around the call (timing and logging). It could wrap any ICatalog, proxy or real.'],
    inner: ['inner', 'The decorator gets its wrapped object from the caller. That is what makes decorators stackable in any order.'],
    chain: ['The chain at runtime', 'Logging \u2192 Access \u2192 Lazy \u2192 Sql. The SqlCatalog object appears only after the first allowed call.'],
    proxyNote: ['Proxy', 'Intent: control access. Typical kinds: virtual (lazy), protection (permissions), remote (gRPC/HTTP client), smart reference (reference counting).'],
    decoNote: ['Decorator', 'Intent: add responsibilities. Typical uses: logging, caching, retries, compression, validation.']
  };

  DPS.figures['combo-proxy-decorator'] = [{ title: 'Two wrappers with one shape', w: 920, h: 620, svg: svg.replace(/data-s="\d+"/g, ''), parts,
    caption: 'Proxy and Decorator have the same structure: a class that implements an interface and holds another implementation of it. They differ in intent, in who creates the wrapped object, and in how they are meant to be combined.' }];

  DPS.registerPattern({
    id: 'combo-proxy-decorator', kind: 'combo', name: 'Proxy + Decorator: same shape, different intent', section: 'gof', category: 'Combination',
    tagline: 'How to tell two identical-looking wrappers apart, and stack them.',
    combo: [
      { id: 'proxy', c: 'blue', job: 'Controls access to the real object: when it is created, and who may use it.' },
      { id: 'decorator', c: 'violet', job: 'Adds behavior around every call, stackable in any order.' }
    ],
    learn: {
      intro: {
        text: `<p>Draw a Proxy and a Decorator as UML class diagrams and you get the same picture: a class that implements an interface and holds another object of that interface. The GoF book admits it: <em>"Although decorators can have similar implementations as proxies, decorators have a different purpose."</em> This page is about that difference, because it decides how you name classes, who creates them and how they combine.</p>
<p>The scenario: a product catalog backed by a database. We want the database connection opened only when needed (a virtual proxy), prices hidden from guests (a protection proxy), and every lookup timed and logged (a decorator). All three wrap the same <code>ICatalog</code> and stack in one chain.</p>`,
        idea: 'Same structure, different question: a Proxy asks "may this call happen, and when?"; a Decorator asks "what else should happen around it?".',
        why: [
          '<b>Proxy alone</b> can make access lazy and safe, but it shouldn\u2019t accumulate logging, caching and metrics: that turns it into a god wrapper.',
          '<b>Decorator alone</b> adds behavior, but a decorator receives an already-created object, so it cannot delay creating it.',
          'Stacked, each wrapper has one reason to exist, and the order is explicit in one place.'
        ]
      },
      roles: [
        ['ICatalog', [['proxy', 'Subject'], ['decorator', 'Component']], 'The interface every wrapper implements.'],
        ['SqlCatalog', [['proxy', 'Real subject'], ['decorator', 'Concrete component']], 'The expensive real object.'],
        ['LazyCatalogProxy', [['proxy', 'Virtual proxy']], 'Creates the real object on first use.'],
        ['AccessProxy', [['proxy', 'Protection proxy']], 'Forwards or refuses.'],
        ['LoggingDecorator', [['decorator', 'Concrete decorator']], 'Always forwards; times and logs.']
      ],
      interplay: `<p>Three differences matter in practice:</p>
<ol><li><b>Who creates the wrapped object.</b> A proxy often creates or locates its subject itself (here: from a factory, on first use; a remote proxy opens a connection). A decorator is always <em>given</em> its component. If a wrapper takes a <code>Func&lt;T&gt;</code> or a connection string, it is probably a proxy.</li>
<li><b>Whether the call always goes through.</b> A decorator always delegates (that is its contract: "everything the component did, plus more"). A proxy may refuse, delay or redirect.</li>
<li><b>Who composes them.</b> Decorators are meant to be stacked by the caller in any order. A proxy usually stands alone in front of its subject, often invisible to the client (generated by a framework).</li></ol>
<p>Order still matters when you mix them. Put LoggingDecorator <em>inside</em> AccessProxy and refused calls are never logged; put it outside (as here) and you log every attempt, including refusals... except that an exception skips the log line. Decide deliberately.</p>`,
      flowTitle: 'The first allowed call',
      flow: [
        'The chain is built, but no SqlCatalog exists yet: "Catalog ready" prints before any connection opens.',
        '<code>catalog.Price("mug")</code> enters LoggingDecorator, which starts a stopwatch and delegates.',
        'AccessProxy checks the role ("staff") and delegates.',
        'LazyCatalogProxy sees <code>_real</code> is null, calls the factory (the connection opens now), and forwards.',
        'The price travels back; the decorator logs the duration. The second call skips the factory: the real object already exists.',
        'For the guest, AccessProxy throws before the lazy proxy is touched, so no connection is ever opened.'
      ],
      whenUse: [
        'An object is expensive to create, remote, or sensitive, <em>and</em> you also need cross-cutting behavior around its calls.',
        'You want each wrapper to have one job and to be testable alone.',
        'You need to explain a design to a team: naming wrappers by intent (<code>...Proxy</code> vs <code>...Decorator</code>) documents it.'
      ],
      whenNot: [
        'One wrapper with one job: just write it; don\u2019t argue about the name.',
        'The framework already gives you the proxy (EF Core lazy-loading proxies, gRPC clients, <code>Lazy&lt;T&gt;</code>): use it.',
        'Many decorators on many interfaces: consider a generic mechanism (DI decoration with Scrutor, <code>DispatchProxy</code>, interceptors).'
      ],
      mistakes: [
        '<b>A "decorator" that sometimes doesn\u2019t call through.</b> If it can refuse, it is a proxy or a chain handler; name it so, because callers will assume it always delegates.',
        '<b>A proxy that the client must build.</b> If every caller has to remember to wrap the real object, the protection is optional. Register the proxy in DI so the real class is never handed out.',
        '<b>Caching: proxy or decorator?</b> Both names are used. GoF lists caching under Proxy; most .NET code calls it a decorator. Pick one convention for the codebase and explain it.',
        '<b>Leaking the real object.</b> A lazy proxy that exposes <code>Real</code> lets callers bypass it.'
      ],
      dotnet: [
        '<b>Lazy&lt;T&gt;</b> is a ready-made virtual proxy (with thread-safe creation).',
        '<b>EF Core lazy-loading proxies</b> and <b>Castle DynamicProxy</b> generate proxy classes at runtime; <code>System.Reflection.DispatchProxy</code> lets you write your own.',
        '<b>gRPC and typed HttpClients</b> are remote proxies: they look like local interfaces but send calls over the network.',
        '<b>Stream</b> wrappers (<code>GZipStream</code>, <code>BufferedStream</code>, <code>CryptoStream</code>) are the classic .NET decorators.'
      ],
      senior: `<p>A senior developer cares less about the label than about the contract it promises. "Decorator" promises: the call always reaches the inner object, plus something extra. "Proxy" promises: the inner object is protected, deferred or remote, and you may not reach it. When a reviewer sees a class called <code>CachingDecorator</code> that sometimes skips the inner call, they don\u2019t say "wrong pattern"; they ask "what will the next developer assume?", and rename or document accordingly.</p>`,
      related: ['proxy', 'decorator', 'combo-pipeline']
    },
    build: {
      intro: '<p>Wrap one interface three times and watch where each wrapper differs.</p>',
      w: 920, h: 620, svg, code,
      steps: [
        { t: '<p><b>The interface and the real object.</b> SqlCatalog opens a connection in its constructor: expensive.</p>', tags: ['subject', 'real'], k: ['subject', 'real'] },
        { t: '<p><b>Virtual proxy.</b> It receives a <em>factory</em>, not an object, and creates the real catalog on the first call.</p>', tags: ['lazy', 'creates'], k: ['lazy', 'creates'] },
        { t: '<p><b>Protection proxy.</b> It forwards for staff and refuses for everyone else. It adds nothing to an allowed call.</p>', tags: ['access'], k: ['access'] },
        { t: '<p><b>Decorator.</b> It is given its inner object, always forwards, and adds timing and logging around the call.</p>', tags: ['log', 'inner'], k: ['log', 'inner'] },
        { t: '<p><b>Stack them.</b> Logging \u2192 Access \u2192 Lazy \u2192 Sql. Run it: the connection opens on the first allowed call, and never for the guest.</p>', tags: ['chain', 'run'], k: ['chain'] },
        { t: '<p><b>The difference, in two sentences.</b> Proxy: may you, and when? Decorator: what else?</p>', tags: [], k: ['proxyNote', 'decoNote'] }
      ]
    },
    quiz: [
      { q: 'A wrapper receives a Func<ICatalog> and calls it on first use. What is it most likely?', options: ['A decorator', 'A virtual proxy', 'A protection proxy', 'A builder'], answer: 1, explain: 'It manages when the real subject is created: a virtual proxy.' },
      { q: 'Which statement is a Decorator\u2019s contract?', options: ['It may refuse the call when the caller lacks rights', 'It always delegates and adds behavior around the call', 'It creates the subject on first use', 'It must always be the outermost wrapper'], answer: 1, explain: 'A decorator does everything the component does, plus more.' },
      { q: 'Why is AccessProxy registered in DI rather than built by each caller?', options: ['So the proxy object is created only once per application', 'So no caller can get the unprotected real object', 'So the real object is created lazily', 'So the proxy can log every call'], answer: 1, explain: 'Protection that callers must remember to apply is optional protection.' },
      { q: 'Which of these .NET types is a virtual proxy?', options: ['GZipStream', 'Lazy<T>', 'StringBuilder', 'List<T>'], answer: 1, explain: 'Lazy<T> delays creating the value until it is first needed.' },
      { q: 'Classify this wrapper.', code: 'public sealed class RetryingCatalog(ICatalog inner) : ICatalog\n{\n    public decimal Price(string sku)\n    {\n        for (var i = 0; ; i++)\n            try { return inner.Price(sku); }\n            catch (TimeoutException) when (i < 2) { }\n    }\n}', options: ['Decorator: it always delegates, adding retries', 'Protection proxy: it guards access', 'Virtual proxy: it creates the subject lazily', 'Remote proxy: it hides a network call'], answer: 0, explain: 'Retry adds behavior around calls that always reach the inner object.' },
      { q: 'LoggingDecorator sits outside AccessProxy. A guest calls Price. What is logged?', options: ['The price, before the check', 'Nothing: the exception skips the log line', 'The access denied message, logged by the decorator', 'Two lines: call and result'], answer: 1, explain: 'The exception propagates through the decorator before it logs. Order and error handling must be designed.' }
    ]
  });
})();
