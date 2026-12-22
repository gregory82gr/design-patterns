(function () {
  const h = DPS.h;
  const WRITE = { remove: { label: 'Remove the key' }, ttl: { label: 'Do nothing, wait for expiry' } };
  const IMPL = { hand: { label: 'By hand' }, hybrid: { label: 'HybridCache' } };
  const DB_MS = 40, CACHE_MS = 1, CROWD = 100;
  const fresh = o => Object.assign({ write: 'remove', impl: 'hand', db: 49, cached: null, shown: null, ms: null, hits: 0, misses: 0, queries: 0 }, o);

  DPS.registerPattern({
    id: 'cache-aside',
    name: 'Cache-Aside',
    section: 'microservices',
    category: 'Data',
    tagline: 'Look in the cache first; on a miss, read the database and keep a copy for the next reader.',
    learn: {
      intro: {
        text: `<p>Most systems read much more than they write, and they read the same things again and again: the popular product, the exchange rate, the settings of a customer. Asking the database every time is slow and makes the database the bottleneck. A <strong>cache</strong> keeps copies of recent answers in memory, where reading takes about a millisecond or less.</p><p>In <strong>Cache-Aside</strong> (also called <em>lazy loading</em>), the cache stands <em>beside</em> the database, and the <strong>application</strong> does the work of using both. To read, it looks in the cache. If the value is there (a <strong>hit</strong>), it is done. If not (a <strong>miss</strong>), it reads the database, puts a copy in the cache and returns it. Only data that somebody asked for is ever cached.</p><p>To write, the application updates the <strong>database first</strong> and then <strong>removes</strong> the key from the cache. The next reader misses and loads the new value. The order matters: if you remove the key first, a reader can slip in between, load the old value and put it back.</p><p>A copy can always be out of date. That is why every entry also gets an <strong>expiry time</strong> (TTL): whatever goes wrong, the old value disappears after that time. Deciding how old a value may be is a business question, not a technical one: ten minutes is fine for a product description and wrong for an account balance.</p><p>The last danger is a crowd. When a popular key expires, hundreds of requests can miss at the same moment and all run the same query. This is a <strong>cache stampede</strong>, and the cure is to let one request load the value while the others wait for it.</p>`,
        idea: 'The application checks the cache first, fills it from the database on a miss, and removes the entry when the data changes.',
        how: ['Read: look in the cache. On a hit, return the value.', 'On a miss, read the database, store a copy with an expiry time, and return it.', 'Write: update the database, then remove the key from the cache.', 'Let only one request load a missing key; the others wait for it.', 'If the cache is down, read the database, with limits so that it survives.'],
        principles: ['Load on demand', 'The database is the truth', 'Every copy expires']
      },
      exampleTitle: 'The product page of a web shop',
      problem: `<p>The product page reads each product from SQL, which takes about ${DB_MS} ms. On a normal day that is fine. During a sale, 2,000 visitors per second open the same twenty products. The database answers the same twenty questions over and over, becomes slow, and takes the checkout down with it.</p>`,
      solution: `<p>The product service keeps products in Redis for ten minutes. The first visitor pays the ${DB_MS} ms, and the next ones get the copy in about ${CACHE_MS} ms. When an editor changes a price, the service saves it to SQL and removes <code>product:42</code> from the cache, so the next visitor sees the new price.</p>`,
      analogy: 'A cook with a small shelf next to the stove. Whatever is needed is first looked for on the shelf. If it is missing, the cook walks to the storeroom and leaves the jar on the shelf for next time. Jars have a date, and when the recipe changes, the old jar is thrown away.',
      participants: [
        ['Application (ProductService)', 'Knows both the cache and the database, and decides when to use which.'],
        ['Cache (Redis)', 'Fast, limited in size and allowed to forget. Holds copies only.'],
        ['Database (SQL)', 'The source of truth. All changes go here first.'],
        ['Key and TTL', 'The name of the entry (product:42) and how long it may live.']
      ],
      whenUse: [
        'The same data is read often and changes rarely.',
        'Readers can accept a value that is slightly out of date.',
        'You can\u2019t predict which data will be needed, so loading on demand makes sense.'
      ],
      whenNot: [
        'The value must always be current, such as the balance in a payment.',
        'Most requests ask for something different: the cache would rarely have it.',
        'To hide a slow query that only needs an index. Fix the query first.'
      ],
      dotnet: [
        '<code>HybridCache</code> (package <code>Microsoft.Extensions.Caching.Hybrid</code>): memory plus Redis behind one call, <code>GetOrCreateAsync</code>. It includes stampede protection within each server and also works on .NET 8.',
        '<code>IMemoryCache</code>: inside one process. <code>IDistributedCache</code>: shared by all servers, for example with Redis.',
        'With <code>HybridCache</code>, removing a key does not clear the <em>memory</em> of the other servers. Keep <code>LocalCacheExpiration</code> short.',
        'Output caching (<code>AddOutputCache</code>) caches whole HTTP responses instead of data.'
      ],
      pros: ['Much faster reads and far less load on the database.', 'Caches only what is really used.', 'If the cache is lost, nothing is lost: it fills up again.'],
      cons: ['Readers can see old data.', 'The first reader of each key waits longer.', 'Each write path must remember to remove the right keys.'],
      related: ['proxy', 'decorator', 'repository', 'cqrs', 'timeout']
    },
    principle: {
      uml: {
        width: 760, height: 270,
        nodes: [
          { id: 'client', x: 20, y: 95, w: 130, kind: 'actor', title: 'Client' },
          { id: 'app', x: 230, y: 75, w: 210, title: 'Application', methods: ['+ Read(key)', '+ Write(key, value)'] },
          { id: 'cache', x: 540, y: 15, w: 200, title: 'Cache', methods: ['+ Get(key)', '+ Set(key, value, ttl)', '+ Remove(key)'] },
          { id: 'db', x: 540, y: 165, w: 200, title: 'Database', methods: ['+ Load(key)', '+ Save(key, value)'] }
        ],
        edges: [
          { id: 'a', from: 'client', to: 'app', type: 'dep' },
          { id: 'b', from: 'app', to: 'cache', type: 'dep', label: '1 look here', labelDx: -10, labelDy: -6 },
          { id: 'c', from: 'app', to: 'db', type: 'dep', label: '2 on a miss', labelDx: -10, labelDy: 26 }
        ],
        notes: [{ x: 20, y: 215, w: 420, text: 'cache and database do not know each other' }]
      },
      map: [['client', 'Client', 'Product page'], ['app', 'Application', 'ProductService'], ['cache', 'Cache', 'Redis, key product:42, 10 minutes'], ['db', 'Database', 'SQL, table Products']]
    },
    labIntro: 'Read the product twice and compare the times. Then <b>change the price</b> and read again, with and without removing the key. Finally let the entry expire and send <b>' + CROWD + ' readers at once</b>, by hand and with <code>HybridCache</code>.',
    uml: {
      width: 900, height: 290,
      nodes: [
        { id: 'page', x: 20, y: 110, w: 170, kind: 'actor', title: 'Product page' },
        { id: 'svc', x: 270, y: 80, w: 290, title: 'ProductService', methods: ['+ Get(id): Product', '+ ChangePrice(id, price)'] },
        { id: 'cache', x: 650, y: 20, w: 230, stereo: 'Redis', title: 'Cache', fields: ['product:{id}', 'expires after 10 min'] },
        { id: 'db', x: 650, y: 180, w: 230, stereo: 'SQL', title: 'ShopDb', fields: ['Products'] }
      ],
      edges: [
        { id: 'e-page', from: 'page', to: 'svc', type: 'dep' },
        { id: 'e-cache', from: 'svc', to: 'cache', type: 'dep' },
        { id: 'e-db', from: 'svc', to: 'db', type: 'dep' }
      ]
    },
    umlHighlight: () => ({ dim: [] }),
    initState: () => fresh(),
    layoutStates: [fresh({ db: 39, cached: 49, shown: 49, ms: CACHE_MS, hits: 12, misses: 100, queries: 100 }), fresh({ impl: 'hybrid', cached: 49, shown: 49, ms: DB_MS })],
    code: st => {
      const write = st.write === 'remove' ? `
        await cache.RemoveAsync(Key(id), ct); // then remove the old copy // @remove` : `
        // the cache keeps the old price until it expires // @remove`;
      return st.impl === 'hand' ? `
public sealed class ProductService(IDistributedCache cache, ShopDb db) // @svc
{
    static string Key(int id) => $"product:{id}"; // @key

    public async Task<Product?> Get(int id, CancellationToken ct) // @get
    {
        var json = await cache.GetStringAsync(Key(id), ct); // 1. look in the cache // @look
        if (json is not null) return JsonSerializer.Deserialize<Product>(json); // hit // @hit

        var product = await db.Products.FindAsync([id], ct); // 2. miss: read the database // @load
        if (product is not null) // @store
            await cache.SetStringAsync(Key(id), JsonSerializer.Serialize(product), // 3. keep a copy // @store
                new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10) }, ct); // @store,ttl
        return product; // @return
    }

    public async Task ChangePrice(int id, decimal price, CancellationToken ct) // @change
    {
        await db.Products.Where(p => p.Id == id) // the database first // @save
            .ExecuteUpdateAsync(s => s.SetProperty(p => p.Price, price), ct); // @save${write}
    }
}` : `
builder.Services.AddStackExchangeRedisCache(o => o.Configuration = "redis:6379"); // shared by all servers // @svc
builder.Services.AddHybridCache(); // memory + Redis // @svc

public sealed class ProductService(HybridCache cache, ShopDb db) // @svc
{
    static string Key(int id) => $"product:{id}"; // @key
    static readonly HybridCacheEntryOptions Options = new() // @ttl
    {
        Expiration = TimeSpan.FromMinutes(10), // in Redis // @ttl
        LocalCacheExpiration = TimeSpan.FromSeconds(30) // in the memory of this server // @ttl
    };

    public async Task<Product?> Get(int id, CancellationToken ct) => // @get
        await cache.GetOrCreateAsync(Key(id), // look, load and store in one call // @look,hit,store
            async token => await db.Products.FindAsync([id], token), // runs once per key at a time // @load
            Options, cancellationToken: ct); // @return

    public async Task ChangePrice(int id, decimal price, CancellationToken ct) // @change
    {
        await db.Products.Where(p => p.Id == id) // the database first // @save
            .ExecuteUpdateAsync(s => s.SetProperty(p => p.Price, price), ct); // @save${write}
    }
}`;
    },
    runtime: st => {
      const stale = st.cached != null && st.cached !== st.db;
      return {
        width: 790, height: 280,
        objects: [
          { id: 'page', x: 10, y: 90, w: 170, label: ': Product page', sub: st.shown == null ? 'nothing shown yet' : `shows \u20AC${st.shown} (${st.ms} ms)`, cls: st.shown == null ? '' : st.shown === st.db ? 'active' : 'err' },
          { id: 'svc', x: 280, y: 90, w: 190, label: ': ProductService', sub: IMPL[st.impl].label, cls: 'core' },
          { id: 'cache', x: 570, y: 30, w: 210, label: ': Cache', sub: st.cached == null ? 'product:42 is missing' : `product:42 = \u20AC${st.cached}${stale ? ' (old)' : ''}`, cls: st.cached == null ? 'ghost' : stale ? 'err' : 'active' },
          { id: 'db', x: 570, y: 150, w: 210, label: ': ShopDb', sub: `product 42 = \u20AC${st.db}` },
          { id: 'c-hit', x: 10, y: 220, w: 170, label: 'Hits', sub: `${st.hits}` },
          { id: 'c-miss', x: 280, y: 220, w: 190, label: 'Misses', sub: `${st.misses}` },
          { id: 'c-q', x: 570, y: 220, w: 210, label: 'Database reads', sub: `${st.queries}`, cls: st.queries >= CROWD ? 'err' : '' }
        ],
        links: [
          { id: 'l-page', from: 'page', to: 'svc', type: 'dep' },
          { id: 'l-cache', from: 'svc', to: 'cache', type: 'dep' },
          { id: 'l-db', from: 'svc', to: 'db', type: 'dep' }
        ]
      };
    },
    controls: api => {
      const seg = (attr, label, opts, fn) => h('div', { class: 'ctl' }, h('span', null, label),
        h('div', { class: 'seg', role: 'radiogroup', 'aria-label': label }, ...Object.entries(opts).map(([k, v]) => h('button', { class: 'seg-btn', [attr]: k, role: 'radio', onclick: () => api.run(s => fn(s, k)) }, v.label))));
      return h('div', { class: 'ctl-row' },
        seg('data-w', 'After a price change', WRITE, (s, k) => { s.write = k; }),
        seg('data-i', 'Implementation', IMPL, (s, k) => Object.assign(s, fresh({ write: s.write, impl: k }))),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('read') }, 'Read the product'),
          h('button', { class: 'btn', onclick: () => api.run('price') }, 'Change the price'),
          h('button', { class: 'btn', onclick: () => api.run('expire') }, 'Let it expire'),
          h('button', { class: 'btn', onclick: () => api.run('crowd') }, `${CROWD} readers at once`)));
    },
    updateControls: (root, st) => {
      const mark = (sel, val) => root.querySelectorAll(`[${sel}]`).forEach(b => { const on = b.getAttribute(sel) === val; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      mark('data-w', st.write); mark('data-i', st.impl);
    },
    actions: {
      read: st => {
        const steps = [{ text: 'A visitor opens product 42. The service looks in the cache first.', lines: ['get', 'look'], uml: { nodes: ['page', 'svc', 'cache'], edges: ['e-page', 'e-cache'] }, rt: { objects: ['svc', 'cache'], links: ['l-page', 'l-cache'] }, msg: { from: 'svc', to: 'cache', label: 'get product:42' }, after: x => { x.shown = null; } }];
        if (st.cached != null) {
          const stale = st.cached !== st.db;
          steps.push({ text: `<b>Hit.</b> The copy comes back in about ${CACHE_MS} ms and the database is not asked.${stale ? ` But the copy is <b>old</b>: the page shows \u20AC${st.cached} while the real price is \u20AC${st.db}.` : ''}`, lines: ['hit'], uml: { nodes: ['cache', 'page'] }, rt: { objects: ['cache', 'page'] }, msg: { kind: stale ? 'err' : 'return', from: 'cache', to: 'page', label: `\u20AC${st.cached}` }, after: x => { x.hits++; x.shown = x.cached; x.ms = CACHE_MS; }, log: { text: `HIT  product:42 = ${st.cached} in ~${CACHE_MS} ms${stale ? ` (stale, database says ${st.db})` : ''}`, kind: stale ? 'err' : 'ok' } });
          return steps;
        }
        steps.push({ text: `<b>Miss.</b> The service reads the database, which takes about ${DB_MS} ms.`, lines: ['load'], uml: { nodes: ['svc', 'db'], edges: ['e-db'] }, rt: { objects: ['db'], links: ['l-db'] }, msg: { from: 'svc', to: 'db', label: 'SELECT' }, after: x => { x.misses++; x.queries++; }, log: { text: 'MISS product:42, reading the database', kind: 'info' } });
        steps.push({ text: 'It leaves a copy in the cache, with an expiry time of ten minutes, for whoever comes next.', lines: ['store', 'ttl'], uml: { nodes: ['svc', 'cache'], edges: ['e-cache'] }, rt: { objects: ['cache'], links: ['l-cache'] }, msg: { from: 'svc', to: 'cache', label: `set \u20AC${st.db}` }, after: x => { x.cached = x.db; } });
        steps.push({ text: 'The page gets its product. This visitor waited a little longer so that the next ones don\u2019t have to. Read it again to see the difference.', lines: ['return'], uml: { nodes: ['page'] }, rt: { objects: ['page'] }, msg: { kind: 'return', from: 'svc', to: 'page', label: `\u20AC${st.db}` }, after: x => { x.shown = x.db; x.ms = DB_MS; }, log: { text: `product 42 = ${st.db} in ~${DB_MS} ms`, kind: 'ok' } });
        return steps;
      },
      price: st => {
        const p = st.db === 49 ? 39 : 49;
        const steps = [{ text: `An editor changes the price from \u20AC${st.db} to \u20AC${p}. The <b>database is updated first</b>, because it holds the truth.`, lines: ['change', 'save'], uml: { nodes: ['svc', 'db'], edges: ['e-db'] }, rt: { objects: ['db'], links: ['l-db'] }, msg: { from: 'svc', to: 'db', label: `UPDATE \u20AC${p}` }, after: x => { x.db = p; x.shown = null; }, log: { text: `Database: product 42 = ${p}`, kind: 'info' } }];
        steps.push(st.write === 'remove'
          ? { text: 'Then the key is <b>removed</b> from the cache. It is not overwritten: removing is simpler, and two writers at the same time can\u2019t leave the older price behind. The next reader loads the new one.', lines: ['remove'], uml: { nodes: ['svc', 'cache'], edges: ['e-cache'] }, rt: { objects: ['cache'], links: ['l-cache'] }, msg: { from: 'svc', to: 'cache', label: 'remove' }, after: x => { x.cached = null; }, log: { text: 'Cache: product:42 removed', kind: 'ok' } }
          : { text: st.cached == null ? 'Nobody tells the cache. This time it does not matter, because it holds no copy.' : `Nobody tells the cache. It still holds \u20AC${st.cached} and will serve it for up to ten minutes. Read the product to see it.`, lines: ['remove'], uml: { nodes: ['cache'] }, rt: { objects: ['cache'] }, log: { text: 'Cache: not told about the change', kind: 'warn' } });
        return steps;
      },
      expire: st => [{ text: st.cached == null ? 'Ten minutes pass. There was nothing in the cache.' : 'Ten minutes pass and the entry expires. Whatever was wrong with the copy, it is gone now. This is the safety net under everything else.', lines: ['ttl'], uml: { nodes: ['cache'] }, rt: { objects: ['cache'] }, after: x => { x.cached = null; x.shown = null; }, log: { text: 'product:42 expired', kind: 'info' } }],
      crowd: st => {
        const first = { text: `${CROWD} visitors open product 42 at the same moment.`, lines: ['get', 'look'], uml: { nodes: ['page', 'svc'], edges: ['e-page'] }, rt: { objects: ['page', 'svc'], links: ['l-page'] }, msg: { from: 'page', to: 'svc', label: `${CROWD} \u00D7 GET` }, after: x => { x.shown = null; } };
        if (st.cached != null) return [first, { text: `The copy is there, so all ${CROWD} are hits and the database notices nothing. Press <b>Let it expire</b> first and try again.`, lines: ['hit'], uml: { nodes: ['cache'] }, rt: { objects: ['cache'] }, after: x => { x.hits += CROWD; x.shown = x.cached; x.ms = CACHE_MS; }, log: { text: `${CROWD} hits, 0 database reads`, kind: 'ok' } }];
        const n = st.impl === 'hybrid' ? 1 : CROWD;
        return [first,
          { text: `The key is missing, so all ${CROWD} miss.`, lines: ['look'], uml: { nodes: ['svc', 'cache'], edges: ['e-cache'] }, rt: { objects: ['cache'], links: ['l-cache'] }, after: x => { x.misses += CROWD; } },
          n === 1 ? { text: `<code>HybridCache</code> lets <b>one</b> of them read the database; the other ${CROWD - 1} wait for its result. This works inside one server: with five servers there are at most five reads.`, lines: ['load'], uml: { nodes: ['svc', 'db'], edges: ['e-db'] }, rt: { objects: ['db', 'c-q'], links: ['l-db'] }, msg: { from: 'svc', to: 'db', label: '1 \u00D7 SELECT' }, after: x => { x.queries += 1; }, log: { text: `${CROWD} misses, 1 database read`, kind: 'ok' } }
            : { text: `Each of them runs the same query: <b>${CROWD} reads</b> for one answer. This is a <b>cache stampede</b>, and it comes exactly when the site is busiest.`, lines: ['load'], uml: { nodes: ['svc', 'db'], edges: ['e-db'] }, rt: { objects: ['db', 'c-q'], links: ['l-db'] }, msg: { kind: 'err', from: 'svc', to: 'db', label: `${CROWD} \u00D7 SELECT` }, after: x => { x.queries += CROWD; }, log: { text: `${CROWD} misses, ${CROWD} database reads (stampede)`, kind: 'err' } },
          { text: 'The copy is stored and everybody gets an answer.', lines: ['store', 'return'], uml: { nodes: ['cache', 'page'] }, rt: { objects: ['cache', 'page'] }, after: x => { x.cached = x.db; x.shown = x.db; x.ms = DB_MS; } }];
      }
    },
    quiz: [
      { q: 'Who fills the cache in Cache-Aside?', options: ['The database, with a trigger', 'The cache itself reads the database', 'The browser of the visitor', 'The application, after a miss'], answer: 3, explain: 'The cache stands beside the database and does not know it. When the cache loads the data itself, the pattern is called read-through.' },
      { q: 'A price changes. What is the right order?', options: ['Update the database, then remove the key', 'Remove the key, then update the database', 'Update the cache, then the database an hour later', 'Remove the key and leave the database alone'], answer: 0, explain: 'If the key goes first, a reader can load the old price and put it back before the database changes.' },
      { q: 'You remove keys on every write. Why keep an expiry time as well?', options: ['Because Redis refuses keys without one', 'To make cache hits faster', 'To limit how long a missed removal can hurt', 'To avoid the first miss'], answer: 2, explain: 'A removal can fail, a script can change the database directly, and rare races exist. The TTL is the safety net.' },
      { q: 'What is a cache stampede?', options: ['The cache runs out of memory', 'Many requests miss one key and all load it', 'Two keys have the same name', 'A cache that is never read'], answer: 1, explain: 'It happens when a popular key expires. Let one request load the value and the others wait.' },
      { q: 'For which data is this pattern a poor choice?', options: ['The product descriptions of a shop', 'The list of countries in a form', 'The balance checked before a payment', 'The news on the home page'], answer: 2, explain: 'A decision about money must use the current value, so read it from the database.' },
      { q: 'Redis is down. What should the product page do?', options: ['Read the database, with limits on the load', 'Show an error until Redis is back', 'Show the last page it can remember', 'Write the products into Redis again'], answer: 0, explain: 'A cache is an optimization, so the page should work without it. Protect the database with a bulkhead or timeout, since it now gets every read.' }
    ]
  });
})();
