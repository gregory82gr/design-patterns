(function () {
  const h = DPS.h;
  const DOCS = { contract: 'contract-2026.pdf', salaries: 'salaries.xlsx' };

  DPS.registerPattern({
    id: 'proxy',
    name: 'Proxy',
    section: 'gof',
    category: 'Structural',
    tagline: 'A stand-in that controls access to the real object.',
    learn: {
      intro: {
        text: `<p>Proxy is a structural pattern in which an object of the <em>same interface</em> stands in front of the real object and decides how, when, or whether calls reach it. The client cannot tell the difference: it holds an <code>IDocumentService</code> either way.</p><p>GoF lists several kinds of proxy, each controlling access for a different reason:</p><ul><li><strong>Virtual proxy</strong>: delays creating an expensive object until it is really needed (lazy loading).</li><li><strong>Protection proxy</strong>: checks permissions before forwarding a call.</li><li><strong>Remote proxy</strong>: represents an object in another process or machine (gRPC and WCF client stubs).</li><li><strong>Caching / smart proxy</strong>: adds caching, reference counting, or logging of access.</li></ul><p>Structurally a proxy looks like a decorator (both wrap an object with the same interface). The difference is intent: a decorator <em>adds behavior</em> and is usually composed by the client in stacks; a proxy <em>controls access</em> to its subject and typically manages that subject\u2019s lifecycle itself.</p>`,
        idea: 'Put an object with the same interface between the client and the real subject, and let it decide whether, when and how the real work happens.',
        how: ['Extract (or reuse) the interface of the real subject.', 'Create a proxy class implementing the same interface.', 'Give it a way to reach the real subject (a reference, a factory or a lazy holder).', 'Implement each method: check, cache, defer or log, then forward to the real subject when appropriate.'],
        principles: ['Same interface (LSP)', 'Separation of concerns', 'Lazy initialization']
      },
      exampleTitle: 'Secure, cached access to a document store',
      problem: `<p>Documents live in a remote archive. Opening one takes about 800 ms, and even creating the archive client is expensive (it authenticates and opens a connection pool). Some documents are confidential: only HR may open <code>salaries.xlsx</code>. Users open the same few documents repeatedly. Putting role checks and caching inside <code>RemoteDocumentService</code> would mix three concerns into the class that talks to the archive.</p>`,
      solution: `<p><code>DocumentServiceProxy</code> implements <code>IDocumentService</code> and combines three proxy roles: <em>protection</em> (checks the current user\u2019s role first), <em>caching</em> (returns documents already fetched), and <em>virtual</em> (creates the real <code>RemoteDocumentService</code> only on the first real fetch, via <code>Lazy&lt;T&gt;</code>). The client code doesn\u2019t change at all; DI simply registers the proxy as <code>IDocumentService</code>.</p>`,
      analogy: 'A company receptionist. Visitors ask for the CEO; the receptionist checks the appointment, answers common questions directly, and only then calls the CEO down.',
      participants: [
        ['Subject (IDocumentService)', 'The common interface of the proxy and the real subject.'],
        ['RealSubject (RemoteDocumentService)', 'Does the real, expensive or sensitive work.'],
        ['Proxy (DocumentServiceProxy)', 'Implements the subject, controls access, and forwards to the real subject.'],
        ['Client (DocumentsController)', 'Works with the subject interface; unaware of the proxy.']
      ],
      whenUse: [
        'Creating or calling the real object is expensive and should be deferred or cached.',
        'Access must be checked or audited before reaching the real object.',
        'The real object is remote and you want a local object that represents it.'
      ],
      whenNot: [
        'You only want to add behavior in a reusable stack: that is a Decorator (or middleware).',
        'The proxy would hide important latency or failure modes that callers must handle (remote calls that look local).',
        'The check or cache logic varies per call site; then it belongs to the caller.'
      ],
      dotnet: [
        '<code>Lazy&lt;T&gt;</code> is a ready-made virtual proxy holder.',
        'EF Core lazy-loading proxies (<code>UseLazyLoadingProxies()</code>) generate subclasses that load navigation properties on first access.',
        'gRPC generated clients and <code>HttpClient</code>-based typed clients are remote proxies.',
        '<code>System.Reflection.DispatchProxy</code> and Castle DynamicProxy create proxies at runtime (used by mocking and AOP libraries).'
      ],
      pros: ['Controls access without changing the real subject or the client.', 'Can defer or avoid expensive work.', 'Concerns (security, caching) live outside the real subject.'],
      cons: ['Extra indirection; response times can become less predictable (cache hit vs miss).', 'Remote proxies can make remote calls look deceptively cheap.'],
      related: ['decorator', 'adapter', 'facade', 'singleton']
    },
    principle: {
      uml: {
        width: 680, height: 290,
        nodes: [
          { id: 'client', x: 20, y: 30, w: 120, title: 'Client' },
          { id: 'subject', x: 230, y: 20, w: 200, kind: 'interface', stereo: 'interface', title: 'Subject', methods: ['+ Request()'] },
          { id: 'real', x: 140, y: 200, w: 180, title: 'RealSubject', methods: ['+ Request()'] },
          { id: 'proxy', x: 400, y: 190, w: 220, title: 'Proxy', fields: ['- realSubject: RealSubject'], methods: ['+ Request()'] }
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'subject', type: 'assoc' },
          { id: 'r1', from: 'real', to: 'subject', type: 'realize', via: [[230, 150], [330, 150]] },
          { id: 'r2', from: 'proxy', to: 'subject', type: 'realize', via: [[510, 150], [330, 150]] },
          { id: 'e2', from: 'proxy', to: 'real', type: 'assoc', label: 'realSubject' }
        ],
        notes: [{ x: 460, y: 30, w: 200, text: 'Request():\n  check / cache / defer\n  realSubject.Request()' }]
      },
      map: [['subject', 'Subject', 'IDocumentService'], ['real', 'RealSubject', 'RemoteDocumentService'], ['proxy', 'Proxy', 'DocumentServiceProxy'], ['client', 'Client', 'DocumentsController']]
    },
    labIntro: 'Pick who is logged in and open documents. Watch the proxy decide: <b>deny</b> without touching the archive, fetch on a <b>cache miss</b> (creating the real service the first time), or answer from the <b>cache</b>.',
    uml: {
      width: 900, height: 380,
      nodes: [
        { id: 'client', x: 20, y: 30, w: 200, title: 'DocumentsController', methods: ['+ Get(name)'] },
        { id: 'subject', x: 320, y: 20, w: 280, kind: 'interface', stereo: 'interface', title: 'IDocumentService', methods: ['+ OpenAsync(name): Document'] },
        { id: 'proxy', x: 20, y: 200, w: 390, title: 'DocumentServiceProxy', fields: ['- _real: Lazy<RemoteDocumentService>', '- _cache: IMemoryCache', '- _user: ICurrentUser'], methods: ['+ OpenAsync(name): Document'] },
        { id: 'real', x: 520, y: 220, w: 350, stereo: 'expensive', title: 'RemoteDocumentService', fields: ['- _archive: ArchiveClient'], methods: ['+ OpenAsync(name): Document  // ~800 ms'] }
      ],
      edges: [
        { id: 'e-client', from: 'client', to: 'subject', type: 'assoc', label: 'IDocumentService' },
        { id: 'r-proxy', from: 'proxy', to: 'subject', type: 'realize', via: [[300, 150], [460, 150]] },
        { id: 'r-real', from: 'real', to: 'subject', type: 'realize', via: [[695, 150], [460, 150]] },
        { id: 'e-real', from: 'proxy', to: 'real', type: 'assoc', label: '_real (lazy)' }
      ],
      notes: [{ x: 660, y: 30, w: 220, text: 'The client cannot tell\nproxy and real subject\napart: same interface.' }]
    },
    initState: () => ({ role: 'hr', realCreated: false, cache: [], fetches: 0, last: null }),
    layoutStates: [{ realCreated: true, cache: ['contract', 'salaries'], last: 'denied' }],
    code: st => `
public interface IDocumentService // @subject
{
    Task<Document> OpenAsync(string name); // @subject
}

// Real subject: slow and expensive to create
public sealed class RemoteDocumentService(ArchiveClient archive) : IDocumentService // @real
{
    public Task<Document> OpenAsync(string name) => archive.DownloadAsync(name); // ~800 ms // @real-open
}

// Proxy: protection + caching + virtual (lazy creation)
public sealed class DocumentServiceProxy( // @proxy
    Func<RemoteDocumentService> createReal, IMemoryCache cache, ICurrentUser user) : IDocumentService // @proxy
{
    private readonly Lazy<RemoteDocumentService> _real = new(createReal); // created on first real use // @lazy

    public async Task<Document> OpenAsync(string name) // @open
    {
        if (Confidential.Contains(name) && !user.IsInRole("HR")) // protection // @check
            throw new UnauthorizedAccessException($"{user.Name} may not open {name}"); // @deny

        if (cache.TryGetValue(name, out Document? doc)) return doc!; // caching // @hit

        doc = await _real.Value.OpenAsync(name); // virtual: _real.Value creates it once // @forward
        cache.Set(name, doc, TimeSpan.FromMinutes(10)); // @store
        return doc; // @return
    }

    private static readonly HashSet<string> Confidential = ["salaries.xlsx"]; // @conf
}

// Client and DI: the controller never changes
builder.Services.AddScoped<IDocumentService, DocumentServiceProxy>(); // @root
public sealed class DocumentsController(IDocumentService docs) { /* docs.OpenAsync(name) */ } // @client`,
    runtime: st => ({
      width: 740, height: 230,
      objects: [
        { id: 'user', x: 15, y: 20, w: 150, round: true, label: st.role === 'hr' ? 'Eleni (HR)' : 'Nikos (Sales)', sub: st.role === 'hr' ? 'role: HR' : 'role: Sales' },
        { id: 'client', x: 15, y: 120, w: 170, label: ': DocumentsController', sub: st.last === 'denied' ? '403 Forbidden' : (st.last ? `200 OK (${st.last})` : ''), cls: st.last === 'denied' ? 'err' : (st.last ? 'active' : '') },
        { id: 'proxy', x: 250, y: 120, w: 210, label: ': DocumentServiceProxy', sub: `cache: ${st.cache.length ? st.cache.length + ' document(s)' : 'empty'}`, cls: 'core' },
        { id: 'real', x: 530, y: 120, w: 195, label: st.realCreated ? ': RemoteDocumentService' : '(not created yet)', sub: st.realCreated ? `${st.fetches} remote fetch(es)` : 'Lazy<T>: IsValueCreated = false', cls: st.realCreated ? 'active' : 'ghost' },
        { id: 'archive', x: 530, y: 20, w: 195, round: true, label: 'Archive (remote)', sub: '~800 ms per file' }
      ],
      links: [
        { id: 'l-user', from: 'user', to: 'client', type: 'dep', dashed: true },
        { id: 'l-client', from: 'client', to: 'proxy' },
        { id: 'l-real', from: 'proxy', to: 'real', label: '_real' },
        { id: 'l-arch', from: 'real', to: 'archive', type: 'dep', dashed: true }
      ]
    }),
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Current user' },
        h('button', { class: 'seg-btn', 'data-k': 'hr', role: 'radio', onclick: () => api.run(s => { s.role = 'hr'; s.last = null; }) }, 'Eleni (HR)'),
        h('button', { class: 'seg-btn', 'data-k': 'sales', role: 'radio', onclick: () => api.run(s => { s.role = 'sales'; s.last = null; }) }, 'Nikos (Sales)'));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Logged in as'), seg),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('open', 'contract') }, 'Open contract-2026.pdf'),
          h('button', { class: 'btn', onclick: () => api.run('open', 'salaries') }, 'Open salaries.xlsx (confidential)'),
          h('button', { class: 'btn btn-ghost', onclick: () => api.run(s => { s.cache = []; }) }, 'Clear cache')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.role; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      open: (st, doc) => {
        const name = DOCS[doc];
        const user = st.role === 'hr' ? 'Eleni' : 'Nikos';
        const steps = [{
          text: `${user} requests <code>${name}</code>. The controller calls <code>docs.OpenAsync(...)</code> on an <code>IDocumentService</code>, which happens to be the proxy.`,
          lines: ['client', 'open'], uml: { nodes: ['client', 'subject', 'proxy'], edges: ['e-client', 'r-proxy'] }, rt: { objects: ['user', 'client', 'proxy'], links: ['l-user', 'l-client'] },
          msg: { from: 'client', to: 'proxy', label: `OpenAsync("${name}")` }, after: x => { x.last = null; }
        }];
        if (doc === 'salaries' && st.role !== 'hr') {
          steps.push(
            { text: '<strong>Protection proxy</strong>: the document is confidential and the user is not in the HR role.', lines: ['check', 'conf'], uml: { nodes: ['proxy'] }, rt: { objects: ['proxy'] }, log: { text: `check: ${name} is confidential, ${user} is not HR`, kind: 'warn' } },
            { text: 'The proxy throws <code>UnauthorizedAccessException</code>. The real service was never created and the archive was never contacted.', lines: ['deny'], uml: { nodes: ['proxy', 'client'] }, rt: { objects: ['proxy', 'client', 'real'] },
              msg: { from: 'proxy', to: 'client', label: '403', kind: 'err' }, after: x => { x.last = 'denied'; }, log: { text: `403 Forbidden: ${user} may not open ${name}`, kind: 'err' } });
          return steps;
        }
        steps.push({ text: doc === 'salaries' ? 'Protection check: HR may open confidential files. Access granted.' : 'Protection check: the document is not confidential.', lines: ['check'], uml: { nodes: ['proxy'] }, rt: { objects: ['proxy'] } });
        if (st.cache.includes(doc)) {
          steps.push({ text: '<strong>Caching proxy</strong>: the document is already in the cache. It is returned immediately; the real service is not called.', lines: ['hit'], uml: { nodes: ['proxy'] }, rt: { objects: ['proxy', 'client'], links: ['l-client'] },
            msg: { from: 'proxy', to: 'client', label: `${name} (cached)`, kind: 'return' }, after: x => { x.last = 'cached'; }, log: { text: `cache hit: ${name} in 1 ms`, kind: 'ok' } });
          return steps;
        }
        if (!st.realCreated) steps.push({ text: '<strong>Virtual proxy</strong>: cache miss, and this is the first real request, so <code>_real.Value</code> creates <code>RemoteDocumentService</code> now (authentication, connection pool). Requests that were denied or cached never paid this cost.',
          lines: ['lazy', 'forward'], uml: { nodes: ['proxy', 'real'], edges: ['e-real'] }, rt: { objects: ['proxy', 'real'] },
          msg: { from: 'proxy', to: 'real', label: 'new (Lazy.Value)', kind: 'create' }, after: x => { x.realCreated = true; }, log: { text: 'creating RemoteDocumentService (connect + auth)', kind: 'info' } });
        steps.push(
          { text: 'The proxy forwards the call to the real subject, which downloads the file from the archive (~800 ms).', lines: ['forward', 'real-open'], uml: { nodes: ['proxy', 'real'], edges: ['e-real'] }, rt: { objects: ['proxy', 'real', 'archive'], links: ['l-real', 'l-arch'] },
            msg: [{ from: 'proxy', to: 'real', label: 'OpenAsync' }, { from: 'real', to: 'archive', label: 'download' }], after: x => { x.fetches++; }, log: `archive: downloaded ${name} in 812 ms` },
          { text: 'On the way back the proxy stores the document in the cache for 10 minutes and returns it. Open it again to see a cache hit.', lines: ['store', 'return'], uml: { nodes: ['proxy', 'client'] }, rt: { objects: ['proxy', 'client'], links: ['l-client'] },
            msg: { from: 'proxy', to: 'client', label: name, kind: 'return' }, after: x => { if (!x.cache.includes(doc)) x.cache.push(doc); x.last = 'fetched'; }, log: { text: `200 OK: ${name}`, kind: 'ok' } });
        return steps;
      }
    },
    quiz: [
      { q: 'What do a proxy and its real subject share?', options: ['Nothing: the proxy has its own unrelated interface', 'The same interface, so clients can\'t tell them apart', 'The same base class with virtual methods only', 'A static instance that all clients share'], answer: 1, explain: 'Same interface is what makes the proxy transparent to the client.' },
      { q: 'A proxy that creates the real object only on first use is a\u2026', options: ['Protection proxy', 'Virtual proxy', 'Remote proxy', 'Adapter'], answer: 1, explain: 'Virtual proxies defer expensive creation; Lazy<T> is a ready-made holder for that.' },
      { q: 'Proxy vs Decorator: what differs?', options: ['The structure: a proxy has no subject reference', 'The intent: a proxy controls access; a decorator adds', 'A decorator cannot be stacked; a proxy can', 'A proxy must always be remote'], answer: 1, explain: 'Their class diagrams are nearly identical; their purposes are not.' },
      { q: 'Which .NET feature generates proxies at runtime?', options: ['DispatchProxy / EF Core lazy-loading proxies', 'Source generators that create records', 'Expression.Compile()', 'Expression.Compile() on a lambda'], answer: 0, explain: 'DispatchProxy and EF Core\u2019s lazy-loading proxies create proxy types dynamically.' },
      { q: 'A risk of remote proxies?', options: ['They cannot implement the subject\'s interfaces', 'Remote calls look cheap, hiding latency and failures', 'They always cache stale data', 'They require the remote subject to be a singleton'], answer: 1, explain: 'Callers must still design for timeouts and partial failure.' }
    ]
  });
})();
