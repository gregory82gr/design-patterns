(function () {
  const h = DPS.h;
  const T = {
    restaurant: { label: 'Restaurants', icon: '\uD83C\uDF7D', color: 'red', n: 1000, y: 10 },
    hotel: { label: 'Hotels', icon: '\uD83D\uDECF', color: 'blue', n: 1000, y: 85 },
    pharmacy: { label: 'Pharmacies', icon: '\u271A', color: 'green', n: 1000, y: 160 }
  };
  const ICON_KB = 48, MARKER_B = 40;
  const mem = st => {
    const count = Object.values(st.markers).reduce((a, b) => a + b, 0);
    if (st.mode === 'flyweight') return (Object.keys(st.styles).length * ICON_KB * 1024 + count * MARKER_B);
    return count * (ICON_KB * 1024 + MARKER_B);
  };
  const fmt = b => (b > 1024 * 1024 ? (b / 1024 / 1024).toFixed(1) + ' MB' : (b / 1024).toFixed(0) + ' KB');

  DPS.registerPattern({
    id: 'flyweight',
    name: 'Flyweight',
    section: 'gof',
    category: 'Structural',
    tagline: 'Share the heavy, unchanging part of many similar objects.',
    learn: {
      intro: {
        text: `<p>Flyweight is a structural pattern about <strong>memory</strong>. Some programs need huge numbers of small objects: characters in a document, trees in a game world, markers on a map, cells in a spreadsheet. Each object may be cheap on its own, but if every one carries a copy of the same heavy data (a glyph, a texture, an icon bitmap), the total becomes enormous.</p><p>The pattern splits an object\u2019s state in two. <strong>Intrinsic</strong> state is the same for many objects and never changes (the restaurant icon, its color, its size); it is stored once in a shared <em>flyweight</em> object. <strong>Extrinsic</strong> state is what makes each object unique (latitude, longitude, name); it stays with the object or is passed in by the client. A <strong>flyweight factory</strong> hands out flyweights from a cache so that each distinct intrinsic state exists exactly once.</p><p>Because flyweights are shared, they <em>must</em> be immutable: if one marker could change "its" icon color, it would change it for all thousand restaurants. That requirement is also what makes flyweights safe to share across threads.</p>`,
        idea: 'Store the shared, immutable part of many objects once, and let each object keep only what is unique to it.',
        how: ['Separate intrinsic (shared, immutable) state from extrinsic (per-object) state.', 'Move intrinsic state into an immutable flyweight class.', 'Create a factory that caches flyweights by key and returns the existing instance when possible.', 'Give each lightweight object a reference to its flyweight plus its own extrinsic data.'],
        principles: ['Sharing', 'Immutability', 'Separation of state']
      },
      exampleTitle: 'Thousands of markers on a map',
      problem: `<p>A city map shows 3,000 points of interest: restaurants, hotels and pharmacies. Each marker object was created with its own decoded icon bitmap (48 KB), color and size. 3,000 \u00D7 48 KB is about 140 MB, and the mobile app crashes on low-end phones, although there are only <em>three</em> different icons.</p>`,
      solution: `<p>Create an immutable <code>MarkerStyle</code> (icon bitmap, color, size) and a <code>MarkerStyleFactory</code> that caches one style per category. Each <code>Marker</code> keeps only its coordinates and name (about 40 bytes) and a reference to the shared style. Memory drops from ~140 MB to ~260 KB: three icons plus small markers.</p>`,
      analogy: 'A font. A book has a million letters, but the printer stores the shape of the letter "e" once; each "e" on the page is only a position that refers to that shape.',
      participants: [
        ['Flyweight (MarkerStyle)', 'Holds intrinsic, shared, immutable state.'],
        ['FlyweightFactory (MarkerStyleFactory)', 'Creates and caches flyweights; returns an existing one when the key matches.'],
        ['Context (Marker)', 'Holds extrinsic state and a reference to a flyweight.'],
        ['Client (MapView)', 'Creates contexts through the factory and draws them, passing extrinsic state.']
      ],
      whenUse: [
        'An application uses a very large number of similar objects.',
        'Most of their state can be made extrinsic, and the intrinsic part has few distinct values.',
        'Memory (or allocation rate) is a measured problem.'
      ],
      whenNot: [
        'There are only a few hundred objects: the added complexity is not worth it.',
        'The supposedly shared state is mutable or differs per object.',
        'You have not measured. Profile first; Flyweight trades simplicity for memory.'
      ],
      dotnet: [
        '<strong>String interning</strong>: string literals are flyweights; <code>string.Intern</code> shares equal strings.',
        '<code>ArrayPool&lt;T&gt;.Shared</code> and <code>MemoryPool&lt;T&gt;</code> share buffers (pooling is a close relative).',
        'WPF shares frozen <code>Freezable</code> brushes and geometries; <code>Brushes.Red</code> is a shared, immutable instance.',
        'Cached boxed values, <code>Task.CompletedTask</code> and <code>Array.Empty&lt;T&gt;()</code> are flyweights of one.'
      ],
      pros: ['Large memory savings when many objects share state.', 'Fewer allocations and less GC pressure.', 'Immutable flyweights are thread-safe.'],
      cons: ['Code is more complex: state is split and extrinsic state must be passed around.', 'Saves memory at some CPU cost (lookups, recomputation).'],
      related: ['composite', 'singleton', 'state', 'prototype']
    },
    principle: {
      uml: {
        width: 720, height: 300,
        nodes: [
          { id: 'client', x: 20, y: 20, w: 140, title: 'Client' },
          { id: 'factory', x: 200, y: 20, w: 265, title: 'FlyweightFactory', fields: ['- cache: Dictionary<key, Flyweight>'], methods: ['+ Get(key): Flyweight'] },
          { id: 'fly', x: 480, y: 170, w: 220, title: 'Flyweight', fields: ['- intrinsicState'], methods: ['+ Operation(extrinsicState)'] },
          { id: 'ctx', x: 20, y: 170, w: 240, title: 'Context', fields: ['- extrinsicState', '- flyweight: Flyweight'] }
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'factory', type: 'assoc' },
          { id: 'e2', from: 'factory', to: 'fly', type: 'aggregate', label: 'cache', via: [[590, 60]] },
          { id: 'e3', from: 'ctx', to: 'fly', type: 'assoc', label: 'shared' },
          { id: 'e4', from: 'client', to: 'ctx', type: 'assoc' }
        ],
        notes: [{ x: 270, y: 120, w: 190, text: 'Get(key):\n if !cache[key]: create\n return cache[key]' }]
      },
      map: [['fly', 'Flyweight', 'MarkerStyle (icon, color, size)'], ['factory', 'FlyweightFactory', 'MarkerStyleFactory'], ['ctx', 'Context', 'Marker (lat, lng, name)'], ['client', 'Client', 'MapView']]
    },
    labIntro: 'Add 1,000 markers of a category and watch the memory meter. With <b>Flyweight</b> the factory creates each style once and then returns it from the cache. Switch to <b>Naive</b> and add the same markers.',
    uml: {
      width: 880, height: 360,
      nodes: [
        { id: 'client', x: 20, y: 30, w: 210, title: 'MapView', methods: ['+ AddMarker(type, lat, lng)'] },
        { id: 'factory', x: 260, y: 20, w: 380, title: 'MarkerStyleFactory', fields: ['- _cache: ConcurrentDictionary<string, MarkerStyle>'], methods: ['+ Get(type): MarkerStyle'] },
        { id: 'style', x: 520, y: 200, w: 330, stereo: 'flyweight \u00B7 immutable', title: 'MarkerStyle', fields: ['+ Icon: byte[]  (48 KB, shared)', '+ Color: string', '+ Size: int'], methods: ['+ Draw(canvas, lat, lng)'] },
        { id: 'marker', x: 20, y: 200, w: 300, stereo: 'context', title: 'Marker', fields: ['+ Lat: double, Lng: double', '+ Name: string', '+ Style: MarkerStyle'] }
      ],
      edges: [
        { id: 'e-factory', from: 'client', to: 'factory', type: 'assoc' },
        { id: 'e-cache', from: 'factory', to: 'style', type: 'aggregate', label: 'cache', via: [[685, 140]] },
        { id: 'e-markers', from: 'client', to: 'marker', type: 'aggregate', label: 'markers', via: [[105, 170]] },
        { id: 'e-share', from: 'marker', to: 'style', type: 'assoc', label: 'Style (shared)' }
      ],
      notes: [{ x: 660, y: 40, w: 210, text: 'Intrinsic (shared): icon,\ncolor, size.\nExtrinsic (per marker):\nlat, lng, name.' }]
    },
    initState: () => ({ mode: 'flyweight', markers: {}, styles: {}, hits: 0 }),
    layoutStates: [{ markers: { restaurant: 1000, hotel: 1000, pharmacy: 1000 }, styles: { restaurant: 1, hotel: 1, pharmacy: 1 } }, { mode: 'naive', markers: { restaurant: 1000, hotel: 1000, pharmacy: 1000 } }],
    code: st => st.mode === 'flyweight' ? `
// Flyweight: intrinsic, shared, IMMUTABLE state
public sealed record MarkerStyle(byte[] Icon, string Color, int Size) // @style
{
    public void Draw(ICanvas c, double lat, double lng) => c.DrawImage(Icon, lat, lng, Size, Color); // @draw
}

public sealed class MarkerStyleFactory // @factory
{
    private readonly ConcurrentDictionary<string, MarkerStyle> _cache = new(); // @cache

    public MarkerStyle Get(string type) => // @get
        _cache.GetOrAdd(type, t => new MarkerStyle(LoadIcon($"{t}.png"), ColorFor(t), 32)); // miss: create once // @create
}

// Context: extrinsic state + reference to the shared flyweight
public sealed record Marker(double Lat, double Lng, string Name, MarkerStyle Style) // @marker
{
    public void Draw(ICanvas c) => Style.Draw(c, Lat, Lng); // @mdraw
}

// Client
var styles = new MarkerStyleFactory(); // @client
foreach (var poi in pois) // 3,000 points of interest // @loop
    markers.Add(new Marker(poi.Lat, poi.Lng, poi.Name, styles.Get(poi.Type))); // @add` : `
// Naive: every marker owns a copy of the heavy data
public sealed class Marker(double lat, double lng, string name, string type) // @marker
{
    public double Lat { get; } = lat; // @marker
    public double Lng { get; } = lng; // @marker
    public string Name { get; } = name; // @marker
    public byte[] Icon { get; } = LoadIcon($"{type}.png"); // 48 KB decoded, per marker! // @icon
    public string Color { get; } = ColorFor(type); // @marker
    public int Size { get; } = 32; // @marker
}

// Client
foreach (var poi in pois) // 3,000 points of interest // @loop
    markers.Add(new Marker(poi.Lat, poi.Lng, poi.Name, poi.Type)); // @add`,
    runtime: st => {
      const objs = [
        { id: 'client', x: 15, y: 85, w: 150, label: ': MapView', sub: `memory \u2248 ${fmt(mem(st))}`, cls: mem(st) > 20 * 1024 * 1024 ? 'err' : 'active' }
      ];
      const links = [];
      if (st.mode === 'flyweight') {
        objs.push({ id: 'factory', x: 15, y: 190, w: 175, label: ': MarkerStyleFactory', sub: `${Object.keys(st.styles).length} cached \u00B7 ${st.hits} hits`, cls: 'core' });
        links.push({ id: 'l-f', from: 'client', to: 'factory' });
      }
      Object.keys(T).forEach(k => {
        const n = st.markers[k] || 0;
        objs.push({ id: 'm-' + k, x: 205, y: T[k].y, w: 200, label: n ? `${n.toLocaleString('en')} \u00D7 : Marker` : `(no ${T[k].label.toLowerCase()})`, sub: n ? (st.mode === 'flyweight' ? `${fmt(n * MARKER_B)} (lat, lng, name)` : `${fmt(n * (ICON_KB * 1024 + MARKER_B))} incl. ${n} icons`) : '', cls: n ? (st.mode === 'naive' ? 'err' : '') : 'ghost' });
        if (n) links.push({ id: 'l-m-' + k, from: 'client', to: 'm-' + k, type: 'aggregate' });
        if (st.mode === 'flyweight') {
          const has = !!st.styles[k];
          objs.push({ id: 's-' + k, x: 480, y: T[k].y, w: 230, label: has ? `${T[k].icon} : MarkerStyle` : '(not created)', sub: has ? `${T[k].color} \u00B7 ${ICON_KB} KB \u00B7 shared` : '', cls: has ? 'active' : 'ghost' });
          if (n && has) links.push({ id: 'l-s-' + k, from: 'm-' + k, to: 's-' + k, label: `${n.toLocaleString('en')} refs` });
        }
      });
      return { width: 730, height: 260, objects: objs, links };
    },
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Implementation' },
        h('button', { class: 'seg-btn', 'data-k': 'flyweight', role: 'radio', onclick: () => api.run(s => { s.mode = 'flyweight'; s.markers = {}; s.styles = {}; s.hits = 0; }) }, 'Flyweight'),
        h('button', { class: 'seg-btn', 'data-k': 'naive', role: 'radio', onclick: () => api.run(s => { s.mode = 'naive'; s.markers = {}; s.styles = {}; s.hits = 0; }) }, 'Naive (icon per marker)'));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Implementation'), seg),
        h('div', { class: 'ctl ctl-actions' }, ...Object.keys(T).map(k => h('button', { class: 'btn' + (k === 'restaurant' ? ' btn-primary' : ''), onclick: () => api.run('add', k) }, `+ 1,000 ${T[k].label.toLowerCase()}`))));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.mode; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      add: (st, k) => {
        const t = T[k];
        if (st.mode === 'naive') return [
          { text: `The map creates 1,000 <code>Marker</code> objects for ${t.label.toLowerCase()}. Each constructor decodes the same ${ICON_KB} KB icon <em>again</em>.`,
            lines: ['loop', 'add', 'icon'], uml: { nodes: ['client', 'marker'] }, rt: { objects: ['client', 'm-' + k] },
            msg: { from: 'client', to: 'm-' + k, label: '1,000 \u00D7 new Marker', kind: 'create' }, after: x => { x.markers[k] = (x.markers[k] || 0) + t.n; } },
          { text: `1,000 identical copies of the same bitmap: about ${fmt(t.n * ICON_KB * 1024)} for one category. The data is identical; only lat, lng and name differ.`,
            lines: ['icon'], uml: { nodes: ['marker'] }, rt: { objects: ['m-' + k, 'client'] }, log: { text: `${t.label}: +${fmt(t.n * (ICON_KB * 1024 + MARKER_B))} (total ${fmt(mem(Object.assign({}, st, { markers: Object.assign({}, st.markers, { [k]: (st.markers[k] || 0) + t.n }) })))})`, kind: 'err' } }
        ];
        const miss = !st.styles[k];
        const steps = [
          { text: `For the first ${t.label.toLowerCase().slice(0, -1)} the map asks the factory: <code>styles.Get("${k}")</code>.`,
            lines: ['add', 'get'], uml: { nodes: ['client', 'factory'], edges: ['e-factory'] }, rt: { objects: ['client', 'factory'], links: ['l-f'] },
            msg: { from: 'client', to: 'factory', label: `Get("${k}")` } },
          miss
            ? { text: `Cache <strong>miss</strong>: the factory creates the <code>MarkerStyle</code> once (icon decoded once, ${ICON_KB} KB) and stores it.`, lines: ['create', 'cache', 'style'], uml: { nodes: ['factory', 'style'], edges: ['e-cache'] }, rt: { objects: ['factory', 's-' + k] },
                msg: { from: 'factory', to: 's-' + k, label: 'new MarkerStyle', kind: 'create' }, after: x => { x.styles[k] = 1; }, log: { text: `factory: created style "${k}" (${ICON_KB} KB)`, kind: 'info' } }
            : { text: 'Cache <strong>hit</strong>: the style already exists, so the same instance is returned. No icon is loaded.', lines: ['get', 'cache'], uml: { nodes: ['factory', 'style'], edges: ['e-cache'] }, rt: { objects: ['factory', 's-' + k] }, log: { text: `factory: cache hit "${k}"`, kind: 'ok' } },
          { text: `The other 999 calls to <code>Get("${k}")</code> are all cache hits. Each <code>Marker</code> stores only lat, lng, name and a <em>reference</em> to the shared style (~${MARKER_B} bytes).`,
            lines: ['marker', 'add'], uml: { nodes: ['marker', 'style'], edges: ['e-share', 'e-markers'] }, rt: { objects: ['m-' + k, 's-' + k], links: ['l-s-' + k] },
            msg: { from: 'client', to: 'm-' + k, label: '1,000 \u00D7 new Marker', kind: 'create' }, after: x => { x.markers[k] = (x.markers[k] || 0) + t.n; x.hits += t.n - (miss ? 1 : 0); },
            log: { text: `${t.label}: +${fmt(t.n * MARKER_B + (miss ? ICON_KB * 1024 : 0))}`, kind: 'ok' } },
          { text: 'When drawing, each marker passes its <strong>extrinsic</strong> state (lat, lng) to the shared flyweight: <code>Style.Draw(canvas, Lat, Lng)</code>. Because <code>MarkerStyle</code> is an immutable record, sharing it is safe.',
            lines: ['mdraw', 'draw'], uml: { nodes: ['marker', 'style'] }, rt: { objects: ['m-' + k, 's-' + k], links: ['l-s-' + k] }, msg: { from: 'm-' + k, to: 's-' + k, label: 'Draw(c, lat, lng)' } }
        ];
        return steps;
      }
    },
    quiz: [
      { q: 'What is intrinsic state?', options: ['State unique to each object', 'State shared by many objects, stored once', 'State unique to each object, kept in the flyweight', 'State passed in by the client on every call'], answer: 1, explain: 'Intrinsic state is context-independent and shareable; extrinsic state is per object.' },
      { q: 'Why must flyweights be immutable?', options: ['Immutable objects use less memory', 'Shared: a change through one user affects all others', 'C# requires objects in a dictionary to be readonly', 'So they can be serialized'], answer: 1, explain: 'Shared mutable state would leak changes between unrelated markers.' },
      { q: 'What does the flyweight factory do?', options: ['Creates a new flyweight for every request', 'Returns the flyweight for a key, creating it once', 'Removes flyweights nobody uses', 'Copies the extrinsic state into each new flyweight'], answer: 1, explain: 'Caching by key is what guarantees sharing.' },
      { q: 'Which .NET feature is a flyweight?', options: ['String interning', 'Boxing of value types', 'StringBuilder', 'Lazy<T>'], answer: 0, explain: 'Equal string literals share a single instance.' },
      { q: 'When should you NOT use Flyweight?', options: ['When there are millions of similar objects', 'When counts are small and memory was never measured', 'When the intrinsic state is immutable and shared', 'When the extrinsic state is small'], answer: 1, explain: 'It adds complexity; use it when profiling shows the need.' }
    ]
  });
})();
