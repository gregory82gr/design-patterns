(function () {
  const h = DPS.h;
  const D = {
    log: { cls: 'LoggingDecorator', label: 'Logging', extra: ', logger' },
    cache: { cls: 'CachingDecorator', label: 'Caching', extra: ', cache' },
    retry: { cls: 'RetryDecorator', label: 'Retry', extra: '' }
  };
  const CITIES = ['Athens', 'Thessaloniki', 'London', 'Berlin'];
  const tempOf = city => { let x = 0; for (const c of city) x = (x * 31 + c.charCodeAt(0)) % 997; return 6 + (x % 25); };
  const API_MS = 800;

  DPS.registerPattern({
    id: 'decorator',
    name: 'Decorator',
    section: 'gof',
    category: 'Structural',
    tagline: 'Wrap an object to add behavior, without changing its class.',
    learn: {
      intro: {
        text: `<p>Decorator is a structural pattern for <em>adding responsibilities to an object dynamically</em>, without changing its class and without subclassing. A decorator is a wrapper: it implements the same interface as the object it wraps, so from the outside it looks identical.</p><p>When it is called, a decorator does some extra work before and/or after forwarding the call to the wrapped object. Because decorators and the real object share one interface, they can be stacked like layers, in any combination and order, and the client never notices.</p>`,
        idea: 'Wrap, don\u2019t modify: add behavior by surrounding an object with objects that look exactly like it.',
        how: ['Start from a component interface.', 'Write a decorator that implements the interface and holds a reference to another component.', 'In each method, add behavior and forward the call to the wrapped component.', 'Compose the layers at startup: new A(new B(new RealComponent())).'],
        principles: ['Single Responsibility Principle', 'Open/Closed Principle', 'Composition over inheritance']
      },
      exampleTitle: 'A weather API client',
      problem: `<p>A <code>WeatherApiClient</code> calls a slow, sometimes flaky HTTP API. You need logging, caching and retries. Putting all of it inside the client mixes four concerns in one class. Subclassing (<code>CachedLoggedRetryingWeatherClient</code>\u2026) explodes into a class for every combination, and you can\u2019t switch a feature on or off per environment.</p>`,
      solution: `<p>Create small classes that <strong>implement the same interface</strong> (<code>IWeatherService</code>) and <strong>wrap another instance</strong> of it. Each decorator does its extra work and forwards the call to the object it wraps. Because a decorator looks exactly like the real thing, you can stack them in any order: <code>Logging(Caching(Retry(Api)))</code>. The caller can\u2019t tell the difference.</p>`,
      analogy: 'Clothes: you put on a shirt, then a sweater, then a raincoat. Each layer adds a feature (warmth, waterproofing) and you\u2019re still you underneath. The order matters: the raincoat goes on the outside.',
      participants: [
        ['Component (IWeatherService)', 'The interface shared by the real object and all decorators.'],
        ['Concrete component (WeatherApiClient)', 'The object doing the real work.'],
        ['Decorator (WeatherDecorator)', 'Implements the interface and holds a reference to an inner IWeatherService.'],
        ['Concrete decorators', 'LoggingDecorator, CachingDecorator, RetryDecorator add one behavior each.']
      ],
      whenUse: [
        'You want to add cross-cutting behavior (logging, caching, retries, metrics, authorization) without editing the original class.',
        'Features must be combined freely or switched on and off by configuration.',
        'Subclassing would cause a combinatorial explosion, or the class is sealed / from a library.'
      ],
      whenNot: [
        'The interface is large. Every decorator must forward every member, which is tedious and error-prone.',
        'The behavior applies to every request in a pipeline. ASP.NET Core middleware or <code>DelegatingHandler</code> may already be the right tool.',
        'Code depends on the concrete type (e.g. casts to <code>WeatherApiClient</code>). A wrapper breaks that identity.',
        'Many layers make debugging and stack traces harder. Don\u2019t wrap "just in case".'
      ],
      dotnet: [
        '<code>Stream</code> decorators: <code>new GZipStream(new BufferedStream(fileStream), ...)</code>, <code>CryptoStream</code>.',
        '<code>DelegatingHandler</code> in <code>HttpClient</code> pipelines (Polly / <code>Microsoft.Extensions.Http.Resilience</code> add retries this way).',
        'Register decorators with DI using Scrutor: <code>services.Decorate&lt;IWeatherService, CachingDecorator&gt;();</code>',
        'MediatR pipeline behaviors are decorators around request handlers.'
      ],
      pros: ['Single Responsibility: one concern per class.', 'Combine behaviors at runtime, in any order.', 'No changes to the original class (Open/Closed).'],
      cons: ['Order of wrapping matters and is easy to get wrong.', 'Lots of small objects; harder to debug.', 'Forwarding every member of a big interface is boilerplate.'],
      related: ['proxy', 'composite', 'chain-of-responsibility', 'strategy']
    },
    principle: {
      uml: {
        width: 780, height: 420,
        nodes: [
          { id: 'component', x: 260, y: 20, w: 240, kind: 'interface', stereo: 'interface', title: 'Component', methods: ['+ Operation()'] },
          { id: 'ccomponent', x: 20, y: 190, w: 200, title: 'ConcreteComponent', methods: ['+ Operation()'] },
          { id: 'decorator', x: 420, y: 180, w: 260, title: 'Decorator', abstract: true, fields: ['- component: Component'], methods: ['+ Operation()'] },
          { id: 'da', x: 330, y: 330, w: 200, title: 'ConcreteDecoratorA', methods: ['+ Operation()', '+ AddedBehavior()'] },
          { id: 'db', x: 560, y: 330, w: 200, title: 'ConcreteDecoratorB', fields: ['- addedState'], methods: ['+ Operation()'] }
        ],
        edges: [
          { id: 'e1', from: 'ccomponent', to: 'component', type: 'realize', via: [[120, 150], [330, 150]] },
          { id: 'e2', from: 'decorator', to: 'component', type: 'realize', via: [[460, 150]] },
          { id: 'e3', from: 'decorator', to: 'component', type: 'aggregate', via: [[730, 218], [730, 52]], label: 'component', labelDx: -40 },
          { id: 'e4', from: 'da', to: 'decorator', type: 'inherit', via: [[430, 300], [550, 300]] },
          { id: 'e5', from: 'db', to: 'decorator', type: 'inherit', via: [[660, 300], [550, 300]] }
        ],
        notes: [{ x: 20, y: 300, w: 230, text: 'Decorator.Operation():\n  component.Operation()\nConcreteDecoratorA.Operation():\n  base.Operation(); AddedBehavior()' }]
      },
      map: [['component', 'Component', 'IWeatherService'], ['ccomponent', 'ConcreteComponent', 'WeatherApiClient'], ['decorator', 'Decorator', 'WeatherDecorator (Inner = component)'], ['da', 'ConcreteDecorator', 'LoggingDecorator, CachingDecorator, RetryDecorator']]
    },
    labIntro: 'Turn decorators on or off and <b>reorder</b> them, then call <code>GetForecastAsync</code>. Call twice to see the cache. Try putting <b>Logging inside Caching</b> and notice that cache hits are no longer logged.',
    uml: {
      width: 900, height: 430,
      nodes: [
        { id: 'client', x: 20, y: 30, w: 120, title: 'Client', methods: ['+ Main()'] },
        { id: 'iface', x: 300, y: 20, w: 320, kind: 'interface', stereo: 'interface', title: 'IWeatherService', methods: ['+ GetForecastAsync(city): Task<Forecast>'] },
        { id: 'api', x: 40, y: 200, w: 230, title: 'WeatherApiClient', methods: ['+ GetForecastAsync(city)'] },
        { id: 'base', x: 520, y: 190, w: 300, title: 'WeatherDecorator', abstract: true, fields: ['# Inner: IWeatherService'], methods: ['~+ GetForecastAsync(city)'] },
        { id: 'log', x: 380, y: 330, w: 160, title: 'LoggingDecorator', methods: ['+ GetForecastAsync()'] },
        { id: 'cache', x: 555, y: 330, w: 160, title: 'CachingDecorator', methods: ['+ GetForecastAsync()'] },
        { id: 'retry', x: 730, y: 330, w: 160, title: 'RetryDecorator', methods: ['+ GetForecastAsync()'] }
      ],
      edges: [
        { id: 'e-client', from: 'client', to: 'iface', type: 'assoc', label: 'uses' },
        { id: 'r-api', from: 'api', to: 'iface', type: 'realize', via: [[155, 140], [400, 140]] },
        { id: 'r-base', from: 'base', to: 'iface', type: 'realize', via: [[600, 140]] },
        { id: 'e-wraps', from: 'base', to: 'iface', type: 'aggregate', via: [[860, 228], [860, 52]], label: 'wraps (Inner)', labelDx: -48 },
        { id: 'i-log', from: 'log', to: 'base', type: 'inherit', via: [[460, 300], [670, 300]] },
        { id: 'i-cache', from: 'cache', to: 'base', type: 'inherit', via: [[635, 300], [670, 300]] },
        { id: 'i-retry', from: 'retry', to: 'base', type: 'inherit', via: [[810, 300], [670, 300]] }
      ],
      notes: [{ x: 20, y: 320, w: 300, text: 'A decorator IS-A IWeatherService\n(implements it) and HAS-A\nIWeatherService (wraps it).' }]
    },
    initState: () => ({ order: ['log', 'cache', 'retry'], on: { log: true, cache: true, retry: true }, city: 'Athens', flaky: true, cache: {}, apiCalls: 0, lastMs: null }),
    code: st => {
      const chain = st.order.filter(k => st.on[k]);
      const compose = ['IWeatherService weather = new WeatherApiClient(http); // @compose,c-api']
        .concat(chain.slice().reverse().map(k => `weather = new ${D[k].cls}(weather${D[k].extra}); // @compose,c-${k}`));
      return `
public record Forecast(string City, int TempC);

public interface IWeatherService // @iface
{
    Task<Forecast> GetForecastAsync(string city); // @iface
}

// The real component: slow and sometimes flaky
public sealed class WeatherApiClient(HttpClient http) : IWeatherService // @api
{
    public async Task<Forecast> GetForecastAsync(string city) => // @api
        await http.GetFromJsonAsync<Forecast>($"forecast/{city}") // @api
            ?? throw new InvalidOperationException("Empty response"); // @api
}

// Base decorator: IS-A and HAS-A IWeatherService
public abstract class WeatherDecorator(IWeatherService inner) : IWeatherService // @base
{
    protected IWeatherService Inner { get; } = inner; // @base
    public abstract Task<Forecast> GetForecastAsync(string city); // @base
}

public sealed class LoggingDecorator(IWeatherService inner, ILogger logger) // @log
    : WeatherDecorator(inner) // @log
{
    public override async Task<Forecast> GetForecastAsync(string city) // @log
    {
        logger.LogInformation("Getting forecast for {City}", city); // @log-before
        var sw = Stopwatch.StartNew(); // @log-before
        var forecast = await Inner.GetForecastAsync(city); // @log-call
        logger.LogInformation("{City}: {Temp}\u00B0C in {Ms} ms", city, forecast.TempC, sw.ElapsedMilliseconds); // @log-after
        return forecast; // @log-after
    }
}

public sealed class CachingDecorator(IWeatherService inner, IMemoryCache cache) // @cache
    : WeatherDecorator(inner) // @cache
{
    public override async Task<Forecast> GetForecastAsync(string city) => // @cache
        (await cache.GetOrCreateAsync(city, async entry => // @cache-check
        {
            entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5); // @cache-call
            return await Inner.GetForecastAsync(city); // @cache-call
        }))!;
}

public sealed class RetryDecorator(IWeatherService inner, int maxAttempts = 3) // @retry
    : WeatherDecorator(inner) // @retry
{
    public override async Task<Forecast> GetForecastAsync(string city) // @retry
    {
        for (var attempt = 1; ; attempt++) // @retry-loop
        {
            try { return await Inner.GetForecastAsync(city); } // @retry-call
            catch (HttpRequestException) when (attempt < maxAttempts) // @retry-catch
            {
                await Task.Delay(200 * attempt); // back off, then try again // @retry-catch
            }
        }
    }
}

// Composition root: wrap from the inside out. Order matters!
${compose.join('\n')}
var forecast = await weather.GetForecastAsync("${st.city}"); // @clientcall`;
    },
    runtime: st => {
      const chain = st.order.filter(k => st.on[k]);
      const ids = ['client'].concat(chain, ['api']);
      const W = 150, GAP = 26, X0 = 10, Y = 92;
      const objs = ids.map((id, i) => {
        const x = X0 + i * (W + GAP);
        if (id === 'client') return { id, x, y: Y, w: W - 20, label: ': Program' };
        if (id === 'api') return { id, x, y: Y, w: W, label: ': WeatherApiClient', sub: `${st.apiCalls} HTTP call${st.apiCalls === 1 ? '' : 's'}${st.flaky ? ' \u00B7 flaky' : ''}`, cls: 'core' };
        const sub = id === 'cache' ? `${Object.keys(st.cache).length} cached` : id === 'retry' ? 'max 3 attempts' : 'ILogger';
        return { id, x, y: Y, w: W, label: `: ${D[id].cls}`, sub };
      });
      const apiRight = X0 + (ids.length - 1) * (W + GAP) + W;
      const frames = chain.map((k, i) => {
        const x = X0 + (i + 1) * (W + GAP) - 9;
        const inset = i * 7;
        const right = apiRight + 9 + (chain.length - 1 - i) * 7;
        return { x, y: 40 + inset, w: right - x, h: 160 - inset * 2, label: i === 0 ? 'what the client sees as "IWeatherService"' : null };
      });
      const links = [];
      for (let i = 0; i < ids.length - 1; i++) links.push({ id: `l-${ids[i]}`, from: ids[i], to: ids[i + 1], type: i === 0 ? 'assoc' : 'aggregate' });
      return { width: Math.max(560, apiRight + 40), height: 230, objects: objs, links, frames };
    },
    umlHighlight: st => ({ dim: Object.keys(D).filter(k => !st.on[k]) }),
    controls: api => {
      const list = h('div', { class: 'stack-list', 'aria-label': 'Decorator order, outermost first' });
      const city = h('select', { class: 'input', 'aria-label': 'City', onchange: e => api.run(s => { s.city = e.target.value; }) }, ...CITIES.map(c => h('option', { value: c }, c)));
      const flaky = h('input', { type: 'checkbox', checked: api.state.flaky, onchange: e => api.run(s => { s.flaky = e.target.checked; }) });
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Decorators (outermost first)'), list),
        h('div', { class: 'ctl' }, h('span', null, 'Request'),
          h('div', { class: 'btn-row' }, city,
            h('label', { class: 'check' }, flaky, ' API fails on first try'))),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('call') }, 'GetForecastAsync'),
          h('button', { class: 'btn', onclick: () => api.run(s => { s.cache = {}; }) }, 'Clear cache')));
    },
    updateControls: (root, st) => {
      const list = root.querySelector('.stack-list');
      list.innerHTML = '';
      st.order.forEach((k, i) => {
        list.append(h('div', { class: 'stack-item' + (st.on[k] ? ' on' : '') },
          h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: st.on[k], onchange: e => root._api.run(s => { s.on[k] = e.target.checked; }) }), ' ', D[k].cls),
          h('span', { class: 'stack-btns' },
            h('button', { class: 'icon-btn sm', 'aria-label': `Move ${D[k].label} outward`, disabled: i === 0, onclick: () => root._api.run(s => { const o = s.order; [o[i - 1], o[i]] = [o[i], o[i - 1]]; }) }, '\u2191'),
            h('button', { class: 'icon-btn sm', 'aria-label': `Move ${D[k].label} inward`, disabled: i === st.order.length - 1, onclick: () => root._api.run(s => { const o = s.order; [o[i + 1], o[i]] = [o[i], o[i + 1]]; }) }, '\u2193'))));
      });
      const sel = root.querySelector('select'); if (sel) sel.value = st.city;
    },
    actions: {
      call: st => {
        const chain = st.order.filter(k => st.on[k]);
        const ids = chain.concat(['api']);
        const steps = [];
        const sim = clone(st);
        let failedOnce = false;
        let clock = 0;
        const city = st.city;
        const rtLink = (a, b) => `l-${a}`;

        function call(i, from) {
          const me = ids[i];
          steps.push({ text: i === 0 ? `The client calls <code>weather.GetForecastAsync("${city}")</code>. It only knows <code>IWeatherService</code>, so it has no idea how many wrappers there are.` : `<code>${me === 'api' ? 'WeatherApiClient' : D[me].cls}</code> receives the call from the layer outside it.`,
            lines: i === 0 ? ['clientcall'] : [me === 'api' ? 'api' : me], uml: { nodes: [me === 'api' ? 'api' : me, 'iface'], edges: i === 0 ? ['e-client'] : [me === 'api' ? 'r-api' : 'e-wraps'] },
            rt: { objects: [from, me], links: [rtLink(from, me)] }, msg: { from, to: me, label: `GetForecastAsync("${city.slice(0, 6)}")` } });
          let res;
          if (me === 'api') {
            sim.apiCalls++;
            const fail = st.flaky && !failedOnce;
            if (fail) {
              failedOnce = true; clock += 300;
              steps.push({ text: 'The HTTP API answers <b>503 Service Unavailable</b>: <code>HttpRequestException</code> is thrown.', lines: ['api'], uml: { nodes: ['api'] }, rt: { objects: ['api'] }, after: x => { x.apiCalls++; }, log: { text: 'HTTP GET forecast/' + city + ' \u2192 503', kind: 'err' } });
              res = { ok: false };
            } else {
              clock += API_MS;
              steps.push({ text: `The real API does the slow work (~${API_MS} ms) and returns <b>${tempOf(city)}\u00B0C</b>.`, lines: ['api'], uml: { nodes: ['api'] }, rt: { objects: ['api'] }, after: x => { x.apiCalls++; }, log: { text: `HTTP GET forecast/${city} \u2192 200 (${API_MS} ms)`, kind: 'info' } });
              res = { ok: true, temp: tempOf(city) };
            }
          } else if (me === 'log') {
            steps.push({ text: '<code>LoggingDecorator</code> logs <em>before</em> forwarding and starts a stopwatch.', lines: ['log-before'], uml: { nodes: ['log'], edges: ['i-log'] }, rt: { objects: ['log'] }, log: { text: `info: Getting forecast for ${city}`, kind: 'info' } });
            const t0 = clock;
            res = call(i + 1, me);
            back(i + 1, me, res);
            if (res.ok) steps.push({ text: `<code>LoggingDecorator</code> logs <em>after</em> the inner call: ${clock - t0} ms.`, lines: ['log-after'], uml: { nodes: ['log'] }, rt: { objects: ['log'] }, log: { text: `info: ${city}: ${res.temp}\u00B0C in ${clock - t0} ms`, kind: 'info' } });
            else steps.push({ text: 'The exception passes straight through <code>LoggingDecorator</code> (it doesn\u2019t catch).', lines: ['log-call'], uml: { nodes: ['log'] }, rt: { objects: ['log'] } });
          } else if (me === 'cache') {
            if (sim.cache[city] != null) {
              clock += 1;
              steps.push({ text: `<b>Cache hit!</b> <code>CachingDecorator</code> returns ${sim.cache[city]}\u00B0C immediately. Nothing inside it runs: no HTTP call, no retries${chain.indexOf('log') > chain.indexOf('cache') ? ', and the inner logger never sees this request' : ''}.`, lines: ['cache-check'], uml: { nodes: ['cache'], edges: ['i-cache'] }, rt: { objects: ['cache'] }, log: { text: `// cache hit for ${city}`, kind: 'ok' } });
              res = { ok: true, temp: sim.cache[city] };
            } else {
              steps.push({ text: `Cache miss for "${city}". <code>CachingDecorator</code> forwards to <code>Inner</code>.`, lines: ['cache-check', 'cache-call'], uml: { nodes: ['cache'], edges: ['i-cache'] }, rt: { objects: ['cache'] } });
              res = call(i + 1, me);
              back(i + 1, me, res);
              if (res.ok) { sim.cache[city] = res.temp; const t = res.temp; steps.push({ text: `The result is stored for 5 minutes. The next call for ${city} will be instant.`, lines: ['cache-call'], uml: { nodes: ['cache'] }, rt: { objects: ['cache'] }, after: x => { x.cache[city] = t; } }); }
              else steps.push({ text: 'Failures are not cached. The exception continues outward.', lines: ['cache-check'], uml: { nodes: ['cache'] }, rt: { objects: ['cache'] } });
            }
          } else if (me === 'retry') {
            for (let attempt = 1; attempt <= 3; attempt++) {
              steps.push({ text: `<code>RetryDecorator</code>: attempt ${attempt} of 3.`, lines: ['retry-loop', 'retry-call'], uml: { nodes: ['retry'], edges: ['i-retry'] }, rt: { objects: ['retry'] } });
              res = call(i + 1, me);
              back(i + 1, me, res);
              if (res.ok) break;
              if (attempt < 3) { clock += 200 * attempt; steps.push({ text: `Caught <code>HttpRequestException</code> (attempt ${attempt} &lt; 3). Wait ${200 * attempt} ms and try again. The outer layers never see this failure.`, lines: ['retry-catch'], uml: { nodes: ['retry'] }, rt: { objects: ['retry'] }, log: { text: `warn: retrying in ${200 * attempt} ms`, kind: 'warn' } }); }
            }
          }
          return res;
        }
        function back(i, to, res) {
          const fromId = ids[i];
          steps.push({ text: res.ok ? `<code>Forecast(${city}, ${res.temp}\u00B0C)</code> travels back out one layer.` : '<code>HttpRequestException</code> propagates outward.',
            lines: [], uml: { nodes: [fromId === 'api' ? 'api' : fromId] }, rt: { objects: [fromId, to], links: [`l-${to}`] },
            msg: { from: fromId, to, label: res.ok ? `${res.temp}\u00B0C` : '\u26A0 503', kind: res.ok ? 'return' : 'err' } });
        }
        const res = call(0, 'client');
        back(0, 'client', res);
        steps.push(res.ok
          ? { text: `The client gets <b>${res.temp}\u00B0C</b> in ~${clock} ms. ${chain.length ? `${chain.length} decorator${chain.length > 1 ? 's' : ''} added behavior, yet the client code is a single line.` : 'No decorators: just the bare API call.'}`, lines: ['clientcall', 'compose'], uml: { nodes: ['client', 'iface'] }, rt: { objects: ['client'] }, log: { text: `${city}: ${res.temp}\u00B0C (${clock} ms)`, kind: 'out' } }
          : { text: 'The client receives an unhandled <code>HttpRequestException</code>. Add the <b>RetryDecorator</b> (inside the cache) and try again.', lines: ['clientcall'], uml: { nodes: ['client'] }, rt: { objects: ['client'] }, log: { text: 'Unhandled exception: HttpRequestException (503)', kind: 'err' } });
        return steps;
      }
    },
    quiz: [
      { q: 'What makes a class a decorator?', options: ['It inherits from the concrete component and overrides it', 'It implements the interface and wraps an instance of it', 'It creates the component it decorates', 'It changes the interface of the component'], answer: 1, explain: 'IS-A (same interface) so it can stand in for the component, HAS-A so it can forward to it.' },
      { q: 'Logging(Caching(Api)) vs Caching(Logging(Api)): what is the difference?', options: ['In the first, nothing is ever cached', 'In the second, cache hits are not logged', 'The second does not compile', 'Both behave exactly the same at runtime'], answer: 1, explain: 'A cache hit returns before inner layers run. Order of wrapping changes behavior.' },
      { q: 'Which .NET type family is built on Decorator?', options: ['Stream (GZipStream, CryptoStream)', 'Dictionary<TKey, TValue>', 'Task and ValueTask (ContinueWith)', 'Span<T> and Memory<T>'], answer: 0, explain: 'Each stream wraps another stream and adds buffering, compression or encryption.' },
      { q: 'Adapter vs Decorator?', options: ['A decorator changes the interface; an adapter keeps it', 'An adapter changes the interface; a decorator keeps it', 'Both keep the interface and add behavior', 'Both change the interface of the wrapped object'], answer: 1, explain: 'Both wrap an object. An adapter makes it fit another interface; a decorator keeps the interface and adds behavior.' },
      { q: 'How can you register decorators with Microsoft DI?', options: ['Only by subclassing the service', 'With Scrutor: services.Decorate<IWeatherService, CachingDecorator>()', 'With [Decorator] attributes', 'With the built-in services.AddDecorator<IWeatherService>() method'], answer: 1, explain: 'Scrutor (or a manual factory lambda) wraps the registered implementation.' }
    ]
  });

  function clone(o) { return DPS.clone(o); }
})();
