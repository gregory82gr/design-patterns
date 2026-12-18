DPS.patterns.flyweight.without = {
  title: 'Without the pattern',
  intro: `<p>The straightforward design gives every marker everything it needs to draw itself, including its own decoded icon. With ten markers nobody notices. With thousands, memory grows linearly with data that is identical for most objects. This comparison is about <em>resources</em> more than about changeability, so the change requests are about scale.</p>`,
  naive: {
    label: 'Every marker owns its icon',
    code: `
public sealed class Marker(double lat, double lng, string name, string type) // @marker
{
    public double Lat { get; } = lat; // @extrinsic
    public double Lng { get; } = lng; // @extrinsic
    public string Name { get; } = name; // @extrinsic
    public byte[] Icon { get; } = LoadIcon($"{type}.png"); // 48 KB each // @icon
    public string Color { get; set; } = ColorFor(type); // mutable, per marker // @color
}

foreach (var poi in pois) markers.Add(new Marker(poi.Lat, poi.Lng, poi.Name, poi.Type)); // @loop`,
    uml: { width: 600, height: 200, nodes: [
      { id: 'map', x: 20, y: 20, w: 150, title: 'MapView' },
      { id: 'marker', x: 260, y: 20, w: 300, title: 'Marker', fields: ['Lat, Lng, Name', 'Icon: byte[]  (48 KB each)', 'Color (mutable)'] },
      { id: 'mem', x: 260, y: 140, w: 300, kind: 'actor', stereo: 'memory', title: '3,000 \u00D7 48 KB \u2248 140 MB' }
    ], edges: [
      { id: 'e1', from: 'map', to: 'marker', type: 'aggregate', label: '3,000' },
      { id: 'e2', from: 'marker', to: 'mem', type: 'dep' }
    ] }
  },
  pattern: {
    label: 'With Flyweight',
    code: `
public sealed record MarkerStyle(byte[] Icon, string Color, int Size); // shared, immutable // @style

public sealed class MarkerStyleFactory // @factory
{
    private readonly ConcurrentDictionary<string, MarkerStyle> _cache = new(); // @factory
    public MarkerStyle Get(string type) => _cache.GetOrAdd(type, Create); // @factory
}

public sealed record Marker(double Lat, double Lng, string Name, MarkerStyle Style); // ~40 bytes // @marker

foreach (var poi in pois) markers.Add(new Marker(poi.Lat, poi.Lng, poi.Name, styles.Get(poi.Type))); // @loop`,
    uml: { width: 600, height: 230, nodes: [
      { id: 'map', x: 20, y: 20, w: 150, title: 'MapView' },
      { id: 'factory', x: 240, y: 20, w: 190, title: 'MarkerStyleFactory' },
      { id: 'marker', x: 20, y: 140, w: 200, title: 'Marker', fields: ['Lat, Lng, Name'] },
      { id: 'style', x: 300, y: 130, w: 260, stereo: 'immutable', title: 'MarkerStyle', fields: ['Icon (48 KB, 1 per type)'] }
    ], edges: [
      { id: 'e1', from: 'map', to: 'factory', type: 'assoc' },
      { id: 'e2', from: 'map', to: 'marker', type: 'aggregate', label: '3,000' },
      { id: 'e3', from: 'factory', to: 'style', type: 'aggregate', label: '3' },
      { id: 'e4', from: 'marker', to: 'style', type: 'assoc', label: 'shared' }
    ] }
  },
  scenarios: [
    {
      label: 'Show 50,000 markers (whole country)',
      text: 'Product wants to zoom out and show every point of interest in Greece.',
      naive: { lines: ['icon', 'loop'], nodes: ['marker', 'mem'], verdict: 'err', result: '50,000 \u00D7 48 KB \u2248 2.3 GB. The app is killed by the OS long before that.', metrics: { 'memory': '\u2248 2.3 GB', 'icon decodes': '50,000' } },
      pattern: { lines: ['marker', 'loop'], nodes: ['marker', 'style'], verdict: 'ok', result: '3 icons + 50,000 \u00D7 40 bytes \u2248 2 MB.', metrics: { 'memory': '\u2248 2 MB', 'icon decodes': 3 } }
    },
    {
      label: 'Faster start-up',
      text: 'The map must appear in under one second on mid-range phones.',
      naive: { lines: ['icon'], nodes: ['marker'], verdict: 'err', result: 'Decoding a PNG 3,000 times dominates start-up time and allocates 140 MB, triggering many GC collections.', metrics: { 'decodes': 3000 } },
      pattern: { lines: ['factory'], nodes: ['factory'], verdict: 'ok', result: 'Three decodes at most; everything else is a dictionary lookup.', metrics: { 'decodes': 3 } }
    },
    {
      label: 'Highlight one selected marker',
      text: 'When a user taps a restaurant, that marker should turn orange.',
      naive: { lines: ['color'], nodes: ['marker'], verdict: 'ok', result: 'Easy: each marker has its own mutable <code>Color</code>.', metrics: { 'complexity': 'low' } },
      pattern: { lines: ['style', 'marker'], nodes: ['style', 'marker'], verdict: 'warn', result: 'The style is shared and immutable, so you must <em>not</em> change it. Store "selected" as extrinsic state on the marker, or use a separate "selected" flyweight. This is the price of sharing.', metrics: { 'complexity': 'medium' } }
    }
  ],
  smells: [
    ['Duplicated heavy data', 'Many objects hold identical copies of large, unchanging data.'],
    ['Memory proportional to object count', 'Most of each object\u2019s footprint is not unique to it.'],
    ['Mutable state that should be shared', 'Per-object setters on data that is conceptually per-type.']
  ],
  solid: [
    ['srp', 'supports', 'Splitting state clarifies responsibilities: the style describes how a category looks, the marker where it is.'],
    ['ocp', 'supports', 'New categories are new cache entries, not new code paths.'],
    ['lsp', 'supports', 'Markers are substitutable regardless of which shared style they reference.']
  ],
  takeaway: '<p>Flyweight is an optimization pattern. Its design lesson, separating <em>what is shared</em> from <em>what is unique</em> and making the shared part immutable, is valuable even when memory isn\u2019t a problem.</p>'
};
