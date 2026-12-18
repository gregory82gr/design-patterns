DPS.patterns.decorator.without = {
  title: 'Without the pattern',
  intro: `<p>There are two classic ways to add logging, caching and retries without Decorator. The first, shown here, puts everything in the client class. The second uses inheritance (<code>CachedWeatherClient</code>, <code>LoggedCachedWeatherClient</code>, \u2026), which explodes: with <em>n</em> optional features you need up to 2<sup>n</sup> subclasses, and you can\u2019t change the order.</p>`,
  naive: {
    label: 'Everything in one class',
    code: `
public sealed class WeatherApiClient( // @class
    HttpClient http, IMemoryCache cache, ILogger<WeatherApiClient> logger) : IWeatherService // @class
{
    public async Task<Forecast> GetForecastAsync(string city) // @method
    {
        logger.LogInformation("Getting forecast for {City}", city); // @log
        if (cache.TryGetValue(city, out Forecast? cached)) return cached!; // @cache
        for (var attempt = 1; ; attempt++) // @retry
        {
            try // @retry
            {
                var f = await http.GetFromJsonAsync<Forecast>($"forecast/{city}") // @http
                        ?? throw new InvalidOperationException(); // @http
                cache.Set(city, f, TimeSpan.FromMinutes(5)); // @cache
                logger.LogInformation("Got {City}", city); // @log
                return f;
            }
            catch (HttpRequestException) when (attempt < 3) // @retry
            {
                await Task.Delay(200 * attempt); // @retry
            }
        }
    }
}`
  },
  pattern: {
    label: 'With Decorator',
    code: `
public sealed class WeatherApiClient(HttpClient http) : IWeatherService // @api
{
    public async Task<Forecast> GetForecastAsync(string city) => // @api
        await http.GetFromJsonAsync<Forecast>($"forecast/{city}") // @api
            ?? throw new InvalidOperationException(); // @api
}

public sealed class LoggingDecorator(IWeatherService inner, ILogger logger) : WeatherDecorator(inner) { /* ... */ } // @log
public sealed class CachingDecorator(IWeatherService inner, IMemoryCache cache) : WeatherDecorator(inner) { /* ... */ } // @cache
public sealed class RetryDecorator(IWeatherService inner) : WeatherDecorator(inner) { /* ... */ } // @retry

// Composition root: features and their order are configuration
IWeatherService weather = new WeatherApiClient(http); // @compose
weather = new RetryDecorator(weather); // @compose,c-retry
if (!env.IsDevelopment()) weather = new CachingDecorator(weather, cache); // @compose,c-cache
weather = new LoggingDecorator(weather, logger); // @compose,c-log`
  },
  scenarios: [
    {
      label: 'Disable caching in development',
      text: 'Developers want fresh data locally; production keeps the cache.',
      naive: { lines: ['class', 'cache'], verdict: 'warn', result: 'A <code>bool useCache</code> flag or an environment check goes into the HTTP client, next to two <code>cache</code> calls that must both respect it.', metrics: { 'places edited': 3, 'new flags': 1 } },
      pattern: { lines: ['c-cache'], verdict: 'ok', result: 'Don\u2019t add the <code>CachingDecorator</code> in development. One line of configuration; no class changes.', metrics: { 'places edited': 1, 'new flags': 0 } }
    },
    {
      label: 'Add metrics (request duration)',
      text: 'Operations wants a histogram of call durations in OpenTelemetry.',
      naive: { lines: ['method', 'log', 'cache', 'retry', 'http'], verdict: 'err', result: 'A fifth concern woven into a method that already mixes four. Where does the stopwatch go: around the cache? the retries? Every answer means editing tangled code.', metrics: { 'concerns in one method': 5 } },
      pattern: { lines: ['compose'], verdict: 'ok', result: 'One new decorator and one composition line. Its position in the chain answers "what do we measure?" explicitly.', added: `public sealed class MetricsDecorator(IWeatherService inner, Histogram<double> duration) : WeatherDecorator(inner)
{
    public override async Task<Forecast> GetForecastAsync(string city)
    {
        var start = Stopwatch.GetTimestamp();
        try { return await Inner.GetForecastAsync(city); }
        finally { duration.Record(Stopwatch.GetElapsedTime(start).TotalMilliseconds); }
    }
}`, metrics: { 'concerns per class': 1 } }
    },
    {
      label: 'Log only real HTTP calls, not cache hits',
      text: 'The logs are noisy. Support wants an entry only when the slow API is actually called.',
      naive: { lines: ['log', 'cache'], verdict: 'warn', result: 'Move the first log statement below the cache check, then re-check every early <code>return</code> and the retry loop to make sure nothing else changed. Behavior order is buried in one method.', metrics: { 'lines to move': 'several', 'risk': 'medium' } },
      pattern: { lines: ['c-log', 'c-cache'], verdict: 'ok', result: 'Swap two lines so that <code>LoggingDecorator</code> wraps the API <em>inside</em> the cache. A cache hit now returns before the logger runs. Try it in the Interactive lab.', metrics: { 'lines to move': 1, 'risk': 'low' } }
    },
    {
      label: 'Reuse caching for IExchangeRateService',
      text: 'Another service needs exactly the same caching. Be honest: does Decorator help?',
      naive: { lines: ['cache'], verdict: 'err', result: 'Copy-paste the caching code into another class.', metrics: { 'duplication': 'yes' } },
      pattern: { lines: ['cache'], verdict: 'warn', result: '<b>Partly.</b> A decorator is tied to one interface, so you write a <code>CachingExchangeRateDecorator</code>. For truly generic cross-cutting concerns, .NET offers <code>DelegatingHandler</code> (HTTP level), MediatR pipeline behaviors, or generic decorators with Scrutor.', metrics: { 'duplication': 'small' } }
    }
  ],
  smells: [
    ['Long method / large class', 'One method mixes logging, caching, retries and HTTP: four reasons to change.'],
    ['Boolean flags', 'Features are switched on and off with flags inside the class instead of by composition.'],
    ['Subclass explosion (the inheritance alternative)', '2<sup>n</sup> subclasses for n optional features, each fixing one order of behaviors at compile time.']
  ],
  solid: [
    ['srp', 'restored', 'Without it, one class has four responsibilities. With it, each decorator has exactly one.'],
    ['ocp', 'restored', 'New behaviors are new wrappers; existing classes stay closed.'],
    ['lsp', 'supports', 'Essential to the pattern: a decorator must be substitutable for the component. A caching decorator that returns stale data where callers expect fresh data breaks that promise, so make freshness part of the contract.'],
    ['dip', 'supports', 'Clients depend on <code>IWeatherService</code>, so they never know how many layers sit behind it.'],
    ['isp', 'tension', 'Decorators are painful for large interfaces: every member must be forwarded. Small interfaces make Decorator cheap.']
  ],
  takeaway: '<p>Decorator turns "features of a class" into "objects you compose". The price is more small classes and a composition root you must read to understand the behavior.</p>'
};
