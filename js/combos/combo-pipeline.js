(function () {
  const { S, G, rcls, legend, line, poly, note, small } = DPS.uk;

  const svg =
    legend(20, 24, [['violet', 'Decorator'], ['blue', 'Chain of Responsibility'], ['amber', 'Builder']]) +
    S(0, rcls('rd', 330, 45, 260, 'RequestDelegate', [['violet', 'Decorator: Component'], ['blue', 'Chain: Handler']], null, ['+ Invoke(Context) : Task']) +
      rcls('ctx', 470, 560, 190, 'Context', [], ['+ Request', '+ Status : int', '+ Body : string'], null, { c: 'c-neutral' })) +
    S(1, rcls('endpoint', 640, 190, 230, 'Endpoint', [['violet', 'Decorator: Concrete component'], ['blue', 'Chain: Last handler']], null, ['+ Invoke(ctx)'])) +
    S(2, rcls('mw', 200, 190, 330, 'Middleware', [['violet', 'Decorator: Decorator'], ['blue', 'Chain: Handler with successor']], ['- next : RequestDelegate'], ['+ Invoke(ctx)   // before, next, after']) +
      G('real', poly([[365, 190], [365, 160], [755, 160], [755, 190]], { end: 'none', dash: true }) + line(460, 160, 460, 129, { end: 'tri', dash: true })) +
      G('next', poly([[200, 240], [170, 240], [170, 90], [330, 90]], { end: 'open', start: 'dia' }) + small(250, 82, 'next (1)'))) +
    S(3, rcls('log', 20, 380, 250, 'Logging', [['violet', 'Concrete decorator'], ['blue', 'Always passes on']], null, ['+ Invoke: log, next, log']) +
      rcls('auth', 300, 380, 250, 'Auth', [['blue', 'Concrete handler: may stop'], ['violet', 'Concrete decorator']], null, ['+ Invoke: 401, or next']) +
      G('gen', poly([[145, 380], [145, 350], [425, 350]], { end: 'none' }) + line(425, 380, 425, 350, { end: 'none' }) + line(365, 350, 365, 298, { end: 'tri' }))) +
    S(4, rcls('cache', 580, 380, 290, 'CacheMiddleware', [['blue', 'Concrete handler: stops on a hit'], ['violet', 'Concrete decorator: stores']], ['- cache : Dictionary'], ['+ Invoke: hit, or next + store']) +
      G('gen', poly([[725, 380], [725, 350], [425, 350]], { end: 'none' }))) +
    S(5, rcls('builder', 20, 560, 420, 'PipelineBuilder', [['amber', 'Builder: Builder']], ['- components : List<Func<RequestDelegate, RequestDelegate>>'], ['+ Use(middleware) : PipelineBuilder', '+ Run(endpoint) : RequestDelegate']) +
      G('assembles', line(330, 560, 330, 464, { end: 'open', dash: true }) + small(338, 530, '\u00ABassembles\u00BB', 'start'))) +
    S(6, note('note', 680, 560, 218, 'Outer wraps inner:\nLogging(Auth(Cache(Endpoint)))\nReturn without calling next\nand the chain stops there.'));

  const code = `// Program.cs
var app = new PipelineBuilder() // @builder
    .Use(Logging) // @builder,log
    .Use(Auth) // @builder,auth
    .Use(next => new CacheMiddleware(next).Invoke) // @builder,cache
    .Run(Endpoint); // @builder,endpoint

await app(new Context(new Request("/orders", User: "alice"))); // full path // @run
await app(new Context(new Request("/orders", User: null)));    // stopped by Auth // @run,auth
await app(new Context(new Request("/orders", User: "bob")));   // stopped by the cache // @run,cache

// ---- Middleware as functions: each one wraps the next (Decorator) ----
static RequestDelegate Logging(RequestDelegate next) => async ctx => // @log
{
    Console.WriteLine($"-> {ctx.Request.Path} ({ctx.Request.User ?? "anonymous"})"); // before // @log
    await next(ctx); // @log,next
    Console.WriteLine($"<- {ctx.Status} {ctx.Body}"); // after // @log
};

// ...and may decide not to call it (Chain of Responsibility)
static RequestDelegate Auth(RequestDelegate next) => async ctx => // @auth
{
    if (ctx.Request.User is null) { ctx.Status = 401; return; } // the chain stops here // @auth
    await next(ctx); // @auth,next
};

static Task Endpoint(Context ctx) // @endpoint
{
    ctx.Body = "3 orders"; // the real work, at the end of the chain // @endpoint
    return Task.CompletedTask; // @endpoint
}

// ---- Types ----
public delegate Task RequestDelegate(Context context); // @rd
public sealed record Request(string Path, string? User); // @ctx
public sealed class Context(Request request) // @ctx
{
    public Request Request { get; } = request; // @ctx
    public int Status { get; set; } = 200; // @ctx
    public string Body { get; set; } = ""; // @ctx
}

// A middleware written as a class, ASP.NET Core style: both patterns at once.
public sealed class CacheMiddleware(RequestDelegate next) // @cache
{
    private static readonly Dictionary<string, string> Cache = new(); // @cache
    public async Task Invoke(Context ctx) // @cache
    {
        if (Cache.TryGetValue(ctx.Request.Path, out var hit)) { ctx.Body = hit + " (cached)"; return; } // stop // @cache
        await next(ctx); // pass on // @cache,next
        Cache[ctx.Request.Path] = ctx.Body; // decorate the response on the way back // @cache
    }
}

// ---- Builder: collects components, then folds them into one delegate ----
public sealed class PipelineBuilder // @builder
{
    private readonly List<Func<RequestDelegate, RequestDelegate>> _components = []; // @builder
    public PipelineBuilder Use(Func<RequestDelegate, RequestDelegate> middleware) // @builder
    {
        _components.Add(middleware); // @builder
        return this; // @builder
    }
    public RequestDelegate Run(RequestDelegate endpoint) // @fold
    {
        var app = endpoint; // @fold
        for (var i = _components.Count - 1; i >= 0; i--) app = _components[i](app); // wrap from the inside out // @fold
        return app; // @fold
    }
}`;

  const parts = {
    rd: ['RequestDelegate', 'The single shape everything shares: "something that handles a Context". For <b>Decorator</b> it is the Component; for <b>Chain of Responsibility</b> it is the Handler. In ASP.NET Core it has exactly this name.'],
    ctx: ['Context', 'The request and the response travel together through the whole pipeline (HttpContext in ASP.NET Core).'],
    endpoint: ['Endpoint', 'The innermost component: the real work. As the last link of the chain it always handles the request.'],
    mw: ['Middleware', 'A conceptual base: anything that receives <code>next</code> and returns a new RequestDelegate. It <em>decorates</em> next (code before and after) and is a <em>chain handler</em> (it may not call next at all).'],
    real: ['Same shape', 'Middleware and endpoint are both RequestDelegates, which is why they can be nested to any depth.'],
    next: ['next', 'The link shared by both patterns: the decorator\u2019s wrapped component is the chain\u2019s successor.'],
    log: ['Logging', 'A pure decorator: it always calls next, and adds behavior before and after.'],
    auth: ['Auth', 'A pure chain handler: it either stops the request (401) or passes it on unchanged.'],
    gen: ['Kinds of middleware', 'All middleware follow the same contract, whatever role they emphasize.'],
    cache: ['CacheMiddleware', 'Both at once: on a hit it stops the chain; on a miss it passes on and then decorates the result by storing it.'],
    builder: ['PipelineBuilder', 'The <b>Builder</b>. <code>Use</code> collects middleware in order; <code>Run</code> folds them from the inside out into one delegate. In ASP.NET Core this is <code>IApplicationBuilder</code>.'],
    assembles: ['assembles', 'The builder is what makes order explicit and readable: the order of Use calls is the order requests travel.'],
    note: ['Nesting', 'The final delegate is Logging(Auth(Cache(Endpoint))). Requests go in through the outer layers and responses come back out through them.']
  };

  DPS.figures['combo-pipeline'] = [{ title: 'A middleware pipeline: wrappers that can say no', w: 900, h: 700, svg: svg.replace(/data-s="\d+"/g, ''), parts,
    caption: 'The ASP.NET Core request pipeline in miniature. Each middleware decorates the next one, any of them can end the chain, and a builder assembles them in order.' }];

  DPS.registerPattern({
    id: 'combo-pipeline', kind: 'combo', name: 'Decorator + Chain of Responsibility: middleware', section: 'gof', category: 'Combination',
    tagline: 'The pattern compound behind every ASP.NET Core request.',
    combo: [
      { id: 'decorator', c: 'violet', job: 'Each middleware wraps the next and adds behavior before and after it.' },
      { id: 'chain-of-responsibility', c: 'blue', job: 'Any middleware can handle the request itself and stop it from going further.' },
      { id: 'builder', c: 'amber', job: 'Collects the middleware in order and assembles the nested delegate.' }
    ],
    learn: {
      intro: {
        text: `<p>Every HTTP request to an ASP.NET Core app goes through a <strong>pipeline</strong>: exception handling, HTTPS redirection, static files, routing, authentication, authorization, CORS, your endpoint. This pipeline is two GoF patterns fused into one shape, assembled by a third.</p>
<p>Structurally it is a <strong>Decorator</strong>: each component has the same type as the thing it wraps, so they nest, and each adds behavior before and after the inner one. Behaviorally it is a <strong>Chain of Responsibility</strong>: each component can decide that the request is handled (a 401, a cached response, a static file) and not pass it on. In a classic decorator every wrapper always delegates; in a classic chain the handler either handles or passes. Middleware can do both, on the same request.</p>`,
        idea: 'One link called next. If you call it and add work around the call, you are a decorator; if you might not call it, you are a chain handler. Middleware is both.',
        why: [
          '<b>Decorator alone</b> always reaches the core: you could not stop an unauthenticated request before it hits the database.',
          '<b>Chain alone</b> passes the request forward but has no "way back": you could not measure duration, add headers to the response, or cache the result.',
          '<b>Without a Builder</b> you would write <code>new Logging(new Auth(new Cache(endpoint)))</code> by hand: hard to read, easy to get in the wrong order.',
          'Together, cross-cutting concerns become small, independent, reorderable pieces.'
        ]
      },
      roles: [
        ['RequestDelegate', [['decorator', 'Component'], ['chain-of-responsibility', 'Handler']], 'The common shape: <code>Task (Context)</code>.'],
        ['Endpoint', [['decorator', 'Concrete component'], ['chain-of-responsibility', 'Last handler']], 'Does the real work.'],
        ['Logging', [['decorator', 'Concrete decorator']], 'Always calls next; logs before and after.'],
        ['Auth', [['chain-of-responsibility', 'Concrete handler']], 'Stops with 401 or passes on.'],
        ['CacheMiddleware', [['chain-of-responsibility', 'Concrete handler'], ['decorator', 'Concrete decorator']], 'Stops on a hit; otherwise passes on and stores the result.'],
        ['PipelineBuilder', [['builder', 'Builder']], 'Collects middleware and folds it into one delegate.']
      ],
      interplay: `<p>The two patterns share a single field: <code>next</code>. For Decorator it is "the component I wrap"; for Chain it is "my successor". Because it is the same reference, the same object can play both roles, and the C# code doesn\u2019t even need a base class: a middleware is just a <code>Func&lt;RequestDelegate, RequestDelegate&gt;</code>, a function that receives next and returns a new handler.</p>
<p>The <strong>Builder</strong> solves the ordering problem. Decorators are applied from the inside out, but people think of pipelines from the outside in. <code>Use</code> records them in reading order; <code>Run</code> loops <em>backwards</em> to wrap the endpoint first, then the cache around it, then auth, then logging. That backwards loop is exactly what <code>ApplicationBuilder.Build()</code> does in ASP.NET Core.</p>
<p>Order matters, and now you can see why: put Cache before Auth and anonymous users get cached private data.</p>`,
      flowTitle: 'Three requests through the same pipeline',
      flow: [
        '<b>alice</b>: Logging logs "\u2192", calls Auth; Auth passes; Cache misses and calls Endpoint; Endpoint writes "3 orders"; Cache stores it; Logging logs "\u2190 200".',
        '<b>anonymous</b>: Logging logs, Auth sets 401 and returns <em>without</em> calling next. Cache and Endpoint never run, but Logging still logs the 401 on the way out.',
        '<b>bob</b>: Auth passes, Cache hits and returns "3 orders (cached)". The endpoint never runs.',
        'In all three cases the outer decorator (Logging) sees the final result: that is the "way back" a plain chain doesn\u2019t have.'
      ],
      whenUse: [
        'Many cross-cutting concerns (logging, auth, caching, retries, metrics) apply to the same kind of request.',
        'Some concerns must be able to end processing early.',
        'The order of concerns should be configured in one readable place.'
      ],
      whenNot: [
        'One or two fixed concerns: call them directly.',
        'The steps don\u2019t share one input/output shape: a pipeline forces everything into one Context.',
        'You are inside ASP.NET Core already: write a middleware or an endpoint filter instead of building your own pipeline.'
      ],
      mistakes: [
        '<b>Wrong order.</b> Caching before authorization, or exception handling registered last (it can only catch exceptions from middleware inside it).',
        '<b>Writing to the response after next() when it already started.</b> In ASP.NET Core, headers can\u2019t change once the body is being sent.',
        '<b>Forgetting to await next.</b> The pipeline continues in the background and the response may complete before your code runs.',
        '<b>Per-request state in a class middleware\u2019s fields.</b> Class middleware is created once; the static dictionary here is shared on purpose, but a "current user" field would leak between requests.'
      ],
      dotnet: [
        '<b>ASP.NET Core</b>: <code>app.Use(...)</code>, <code>app.UseAuthentication()</code> and friends add middleware; <code>RequestDelegate</code>, <code>HttpContext</code> and <code>IApplicationBuilder</code> are the real names of this page\u2019s types.',
        '<b>HttpClient</b>: <code>DelegatingHandler</code> is the same compound on the client side (logging, retry, auth headers around the real send).',
        '<b>MediatR</b>: <code>IPipelineBehavior</code> wraps request handlers the same way.',
        '<b>Polly / Microsoft.Extensions.Resilience</b>: a resilience pipeline is built with a builder and nests strategies (timeout inside retry inside circuit breaker).'
      ],
      senior: `<p>A senior developer reads a <code>Program.cs</code> top to bottom as a list of nested wrappers and asks, for each line, "what must already have happened before this one runs, and what can it stop?". Most pipeline bugs are ordering bugs, so they keep the order in one place, write a test that sends an anonymous request and asserts a 401, and resist putting business logic in middleware: if it needs to know about orders, it belongs in the endpoint.</p>`,
      related: ['decorator', 'chain-of-responsibility', 'builder', 'retry', 'api-gateway']
    },
    build: {
      intro: '<p>Build a tiny ASP.NET Core: one delegate type, three middleware and a builder.</p>',
      w: 900, h: 700, svg, code,
      steps: [
        { t: '<p><b>One shape.</b> <code>RequestDelegate</code> handles a <code>Context</code>. Everything in the pipeline will have this type.</p>', tags: ['rd', 'ctx'], k: ['rd', 'ctx'] },
        { t: '<p><b>The core.</b> The endpoint does the real work. It is the component being decorated and the last handler of the chain.</p>', tags: ['endpoint'], k: ['endpoint'] },
        { t: '<p><b>The shared link.</b> A middleware receives <code>next</code> and returns a new delegate. Calling next is delegating; code around it is decorating; not calling it is ending the chain.</p>', tags: ['next'], k: ['mw', 'next', 'real'] },
        { t: '<p><b>Two pure cases.</b> Logging always calls next (Decorator). Auth may stop with 401 (Chain).</p>', tags: ['log', 'auth'], k: ['log', 'auth', 'gen'] },
        { t: '<p><b>Both at once.</b> The cache stops on a hit, and on a miss passes on and stores the response on the way back.</p>', tags: ['cache'], k: ['cache'] },
        { t: '<p><b>Builder.</b> <code>Use</code> records the order; <code>Run</code> wraps from the inside out.</p>', tags: ['builder', 'fold'], k: ['builder', 'assembles'] },
        { t: '<p><b>Run three requests.</b> Full path, stopped by Auth, stopped by the cache. Logging sees all three on the way out.</p>', tags: ['run'], k: ['note'] }
      ]
    },
    quiz: [
      { q: 'What makes a middleware a Chain of Responsibility handler rather than a pure decorator?', options: ['It wraps another handler', 'It may return without calling next', 'It implements the same delegate type', 'It is registered in the DI container'], answer: 1, explain: 'A decorator always delegates; a chain handler may handle the request itself and stop.' },
      { q: 'Why does PipelineBuilder.Run loop backwards over the components?', options: ['So the last Use runs first on each request', 'So the first Use ends up outermost', 'So the endpoint is wrapped by nothing', 'So components run in reverse order'], answer: 1, explain: 'The endpoint is wrapped first, the first-registered middleware last, so it runs first.' },
      { q: 'Cache is registered before Auth. What can go wrong?', options: ['Cached responses skip the logging', 'Anonymous users can receive cached private data', 'Auth runs twice for every request that hits the cache', 'The cache never stores a response'], answer: 1, explain: 'A cache hit stops the chain before Auth can say no.' },
      { q: 'Which patterns are in this code?', code: 'public sealed class TimingHandler : DelegatingHandler\n{\n    protected override async Task<HttpResponseMessage> SendAsync(\n        HttpRequestMessage req, CancellationToken ct)\n    {\n        var sw = Stopwatch.StartNew();\n        var res = await base.SendAsync(req, ct);\n        Console.WriteLine(sw.Elapsed);\n        return res;\n    }\n}', options: ['Decorator around the inner handler', 'Protection proxy that guards the call', 'Adapter from HttpClient to a handler', 'Composite of several handlers'], answer: 0, explain: 'base.SendAsync calls the inner handler; timing is added around it. It always passes on, so this one is a pure decorator.' },
      { q: 'What is RequestDelegate in pattern terms?', options: ['Only a Builder product made by WebApplication', 'Decorator component and Chain handler', 'Only a Strategy', 'A Command with Undo'], answer: 1, explain: 'It is the shared type both patterns rely on.' },
      { q: 'Why can Logging still log a 401 produced by Auth?', options: ['Auth calls the logger itself before returning the 401', 'Logging wraps Auth, so its code after next() still runs', 'The endpoint logs the 401 itself', 'Logging reads the status from a static field'], answer: 1, explain: 'The decorator half gives a way back out through the outer layers.' }
    ]
  });
})();
