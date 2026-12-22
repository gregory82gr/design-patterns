DPS.patterns['cache-aside'].without = {
  title: 'Without the pattern',
  intro: `<p>Without a cache, every page view asks the database, even if the answer has not changed since last week. The first attempt to fix that is often a <code>static</code> dictionary: fast, but it never forgets, and every server has its own version of the truth.</p>`,
  naive: {
    label: 'A static dictionary',
    code: `
public sealed class ProductService(ShopDb db) // @svc
{
    static readonly ConcurrentDictionary<int, Product?> Cache = new(); // no expiry, no limit // @dict

    public async Task<Product?> Get(int id, CancellationToken ct) // @get
    {
        if (Cache.TryGetValue(id, out var p)) return p; // maybe from last month // @hit
        return Cache[id] = await db.Products.FindAsync([id], ct); // @load
    }

    public async Task ChangePrice(int id, decimal price, CancellationToken ct) // @change
    {
        await db.Products.Where(p => p.Id == id) // @change
            .ExecuteUpdateAsync(s => s.SetProperty(p => p.Price, price), ct); // @change
        Cache.TryRemove(id, out _); // on THIS server only // @remove
    }
}`,
    uml: { width: 560, height: 200, nodes: [
      { id: 's1', x: 20, y: 20, w: 220, title: 'Server 1', fields: ['own dictionary: \u20AC39'] },
      { id: 's2', x: 20, y: 120, w: 220, title: 'Server 2', fields: ['own dictionary: \u20AC49'] },
      { id: 'db', x: 360, y: 70, w: 180, title: 'Database', fields: ['\u20AC39'] }
    ], edges: [
      { id: 'a', from: 's1', to: 'db', type: 'dep' },
      { id: 'b', from: 's2', to: 'db', type: 'dep' }
    ] }
  },
  pattern: {
    label: 'Cache-Aside with a shared cache',
    code: `
public async Task<Product?> Get(int id, CancellationToken ct) => // @get
    await cache.GetOrCreateAsync($"product:{id}", // @get
        async token => await db.Products.FindAsync([id], token), // one load per key // @load
        new HybridCacheEntryOptions { Expiration = TimeSpan.FromMinutes(10), LocalCacheExpiration = TimeSpan.FromSeconds(30) }, // @ttl
        cancellationToken: ct); // @get

public async Task ChangePrice(int id, decimal price, CancellationToken ct) // @change
{
    await db.Products.Where(p => p.Id == id) // @change
        .ExecuteUpdateAsync(s => s.SetProperty(p => p.Price, price), ct); // @change
    await cache.RemoveAsync($"product:{id}", ct); // from Redis and from this server // @remove
}`,
    uml: { width: 560, height: 200, nodes: [
      { id: 's1', x: 20, y: 20, w: 170, title: 'Server 1' },
      { id: 's2', x: 20, y: 130, w: 170, title: 'Server 2' },
      { id: 'cache', x: 340, y: 15, w: 200, title: 'Redis', fields: ['product:42, 10 min'] },
      { id: 'db', x: 340, y: 125, w: 200, title: 'Database' }
    ], edges: [
      { id: 'p1', from: 's1', to: 'cache', type: 'dep' }, { id: 'p2', from: 's2', to: 'cache', type: 'dep' },
      { id: 'q1', from: 's1', to: 'db', type: 'dep' }, { id: 'q2', from: 's2', to: 'db', type: 'dep' }
    ] }
  },
  scenarios: [
    {
      label: 'An editor changes a price',
      text: 'The price of product 42 goes from \u20AC49 to \u20AC39. The shop runs on two servers.',
      naive: { lines: ['remove', 'hit'], nodes: ['s2'], verdict: 'err', result: 'Server 1 forgets the old price and server 2 does not. Customers see \u20AC39 or \u20AC49 depending on luck, until somebody restarts server 2.', metrics: { 'wrong price for': 'until the restart' } },
      pattern: { lines: ['remove', 'ttl'], nodes: ['cache', 's1'], verdict: 'ok', result: 'The key is removed from Redis. The other server may keep its copy in memory for a moment, but for 30 seconds at most.', metrics: { 'wrong price for': '\u2264 30 s' } }
    },
    {
      label: 'The catalog grows to two million products',
      text: 'Search engines visit every product page once.',
      naive: { lines: ['dict'], nodes: ['s1', 's2'], verdict: 'err', result: 'Every product that was ever opened stays in memory, on every server. In the end the process runs out of memory and restarts.', metrics: { 'entries kept': 'all, forever' } },
      pattern: { lines: ['ttl'], nodes: ['cache'], verdict: 'ok', result: 'Entries that nobody asks for expire after ten minutes. Redis can also be told to drop the least used keys when it is full.', metrics: { 'entries kept': 'last 10 min' } }
    },
    {
      label: 'When simple is fine',
      text: 'A list of 30 countries is needed on every page and changes once in years.',
      naive: { lines: ['dict'], nodes: ['s1'], verdict: 'ok', result: 'Load it once at startup and keep it in memory. A new country can wait for the next deployment.', metrics: { 'infrastructure': 'none' } },
      pattern: { lines: ['get'], nodes: ['cache'], verdict: 'warn', result: 'A network call to Redis for 30 short names that never change is slower and more complicated.', metrics: { 'infrastructure': 'Redis' } }
    }
  ],
  smells: [
    ['A static dictionary called Cache', 'No expiry, no size limit, one copy per server.'],
    ['\u201CRestart the server and it will be fine\u201D', 'The usual cure for a cache that never forgets.'],
    ['Cache code copied into every method', 'One of the copies will forget to remove the key.'],
    ['Nobody knows how old a value may be', 'The expiry time was never discussed with the business.']
  ],
  solid: [
    ['srp', 'tension', 'Written by hand, each method mixes caching with its real job. Keep it in one place, for example in a caching <a href="#/gof/decorator">Decorator</a> around the repository.'],
    ['ocp', 'supports', 'With such a decorator, caching is added without editing the class that reads the database.']
  ],
  takeaway: '<p>Check the cache, load on a miss, remove on a change, and let everything expire. Use a shared cache with a clear lifetime, not a dictionary that never forgets.</p>'
};
