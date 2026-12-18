DPS.patterns.proxy.without = {
  title: 'Without the pattern',
  intro: `<p>Without a proxy, access control and caching end up in one of two places: inside the real service (mixing concerns with the archive code) or in every caller (duplicating them). The version below shows the second, which is what usually happens when a feature is added "just in this controller".</p>`,
  naive: {
    label: 'Checks and caching in callers',
    code: `
public sealed class DocumentsController(RemoteDocumentService docs, IMemoryCache cache, ICurrentUser user) // @web
{
    public async Task<IActionResult> Get(string name) // @web
    {
        if (name == "salaries.xlsx" && !user.IsInRole("HR")) return Forbid(); // @web-check
        if (!cache.TryGetValue(name, out Document? d)) // @web-cache
        { d = await docs.OpenAsync(name); cache.Set(name, d); } // @web-cache
        return File(d!.Bytes, d.ContentType); // @web
    }
}

public sealed class ReportJob(RemoteDocumentService docs) // @job
{
    // opens salaries.xlsx with no role check and no cache // @job-bug
}

// RemoteDocumentService is created at start-up for every request scope, // @eager
// even when the request is denied or served from cache. // @eager`,
    uml: { width: 620, height: 230, nodes: [
      { id: 'web', x: 20, y: 20, w: 200, title: 'DocumentsController', methods: ['role check', 'cache'] },
      { id: 'job', x: 20, y: 150, w: 200, title: 'ReportJob' },
      { id: 'mobile', x: 240, y: 150, w: 150, opt: true, title: 'MobileApi' },
      { id: 'real', x: 400, y: 20, w: 200, title: 'RemoteDocumentService' }
    ], edges: [
      { id: 'e1', from: 'web', to: 'real', type: 'dep' },
      { id: 'e2', from: 'job', to: 'real', type: 'dep' },
      { id: 'e3', from: 'mobile', to: 'real', type: 'dep' }
    ] }
  },
  pattern: {
    label: 'With Proxy',
    code: `
public sealed class DocumentServiceProxy(Func<RemoteDocumentService> create, IMemoryCache cache, ICurrentUser user) // @proxy
    : IDocumentService // @proxy
{
    private readonly Lazy<RemoteDocumentService> _real = new(create); // @lazy
    public async Task<Document> OpenAsync(string name) // @proxy
    {
        if (IsConfidential(name) && !user.IsInRole("HR")) throw new UnauthorizedAccessException(); // @check
        return await cache.GetOrCreateAsync(name, _ => _real.Value.OpenAsync(name)); // @cache
    }
}

builder.Services.AddScoped<IDocumentService, DocumentServiceProxy>(); // @root
public sealed class DocumentsController(IDocumentService docs) { /* docs.OpenAsync */ } // @clients
public sealed class ReportJob(IDocumentService docs) { /* same rules, automatically */ } // @clients`,
    uml: { width: 620, height: 270, nodes: [
      { id: 'web', x: 20, y: 20, w: 190, title: 'DocumentsController' },
      { id: 'job', x: 20, y: 90, w: 190, title: 'ReportJob' },
      { id: 'mobile', x: 20, y: 160, w: 190, opt: true, title: 'MobileApi' },
      { id: 'iface', x: 300, y: 20, w: 190, kind: 'interface', stereo: 'interface', title: 'IDocumentService' },
      { id: 'proxy', x: 255, y: 170, w: 185, title: 'DocumentServiceProxy' },
      { id: 'real', x: 450, y: 170, w: 160, title: 'RemoteDocService' }
    ], edges: [
      { id: 'a', from: 'web', to: 'iface', type: 'dep' },
      { id: 'b', from: 'job', to: 'iface', type: 'dep' },
      { id: 'c', from: 'mobile', to: 'iface', type: 'dep' },
      { id: 'r1', from: 'proxy', to: 'iface', type: 'realize' },
      { id: 'r2', from: 'real', to: 'iface', type: 'realize' },
      { id: 'p', from: 'proxy', to: 'real', type: 'assoc', label: 'lazy' }
    ] }
  },
  scenarios: [
    {
      label: 'A new client (mobile API)',
      text: 'The mobile app gets its own endpoint for opening documents.',
      naive: { lines: ['web-check', 'web-cache'], nodes: ['web', 'mobile'], show: ['mobile'], verdict: 'err', result: 'The role check and cache logic must be copied again. The report job shows what happens when someone forgets.', metrics: { 'copies of the security rule': 3 } },
      pattern: { lines: ['clients'], nodes: ['mobile', 'iface'], show: ['mobile'], verdict: 'ok', result: 'The new endpoint asks for <code>IDocumentService</code> and gets the proxy. Security and caching apply automatically.', metrics: { 'copies of the security rule': 1 } }
    },
    {
      label: 'Security audit',
      text: 'The auditor asks: "Where is access to confidential documents enforced?"',
      naive: { lines: ['web-check', 'job-bug'], nodes: ['web', 'job'], verdict: 'err', result: 'The honest answer is "in some callers". <code>ReportJob</code> bypasses the rule entirely.', metrics: { 'enforcement points': 'scattered' } },
      pattern: { lines: ['check'], nodes: ['proxy'], verdict: 'ok', result: 'In one class that every caller must go through, because it is the only registered <code>IDocumentService</code>.', metrics: { 'enforcement points': 1 } }
    },
    {
      label: 'Avoid creating the archive client needlessly',
      text: 'Creating the archive client costs 300 ms. Many requests are denied or cached.',
      naive: { lines: ['eager'], nodes: ['real'], verdict: 'warn', result: 'The real service is injected (and created) for every request scope, even when it is never used.', metrics: { 'needless creations': 'many' } },
      pattern: { lines: ['lazy', 'cache'], nodes: ['proxy', 'real'], verdict: 'ok', result: '<code>Lazy&lt;T&gt;</code> creates it only when a real fetch is necessary.', metrics: { 'needless creations': 0 } }
    }
  ],
  smells: [
    ['Duplicated cross-cutting code', 'The same permission check and cache lookup appear in several callers.'],
    ['Bypassable rules', 'A security rule that each caller must remember will eventually be forgotten.'],
    ['Eager expensive dependencies', 'Costly objects are created even when the request never uses them.']
  ],
  solid: [
    ['srp', 'restored', '<code>RemoteDocumentService</code> only talks to the archive; the proxy owns access control and caching; controllers own HTTP.'],
    ['ocp', 'restored', 'Access rules are added without modifying the real service or its clients.'],
    ['lsp', 'supports', 'The proxy must be substitutable for the real service. Throwing <code>UnauthorizedAccessException</code> must be part of the documented contract of <code>OpenAsync</code>.'],
    ['dip', 'restored', 'Clients depend on <code>IDocumentService</code>; DI decides whether they get the proxy.']
  ],
  takeaway: '<p>Rules that must <em>always</em> apply should not depend on callers remembering them. A proxy makes them unavoidable by standing in the only path to the real object.</p>'
};
