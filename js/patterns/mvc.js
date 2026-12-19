(function () {
  const h = DPS.h;
  const avg = st => st.n ? st.sum / st.n : 0;

  DPS.registerPattern({
    id: 'mvc',
    name: 'MVC',
    section: 'architectural',
    category: 'Presentation',
    tagline: 'Split an interactive application into Model, View and Controller.',
    learn: {
      intro: {
        text: `<p>Model-View-Controller is the oldest and best-known <strong>presentation pattern</strong>. It answers a simple question: in an application with a user interface, where should each kind of code live? MVC splits it into three roles with different reasons to change:</p><ul><li>The <strong>Model</strong> is the application\u2019s knowledge: domain objects, business rules and access to data. It knows nothing about screens, HTML or HTTP.</li><li>The <strong>View</strong> presents model data to the user. It contains layout and formatting, and no business decisions.</li><li>The <strong>Controller</strong> receives the user\u2019s input, turns it into operations on the model, and decides which view to show next.</li></ul><p>Trygve Reenskaug created MVC in 1979 for Smalltalk-80, where every widget had its own small model-view-controller triad and views <em>observed</em> the model (the Observer pattern) to redraw themselves. On the web the pattern was adapted: a request arrives, a <strong>front controller</strong> routes it to a controller action, the action calls the model and hands data to a view, and the view renders a response once. There is no live observation; each request is a fresh cycle. This \u201Cweb MVC\u201D (also called Model 2) is what ASP.NET Core MVC, Rails, Spring MVC and Laravel implement.</p><p>The value of MVC is the <strong>separation of concerns</strong>: designers change views without touching rules, the same model can serve an HTML page and a JSON API, and business logic can be unit tested without a web server. The most common mistake is the <em>fat controller</em>, where business rules creep into controller actions; the controller should stay a thin translator between HTTP and the model.</p>`,
        idea: 'Keep business knowledge (Model), presentation (View) and input handling (Controller) in separate parts so each can change and be tested independently.',
        how: ['Put domain objects, business rules and data access in the Model, with no UI types in it.', 'Write Views that only display data they are given (a view model).', 'Write thin Controllers: read input, validate its shape, call the Model, choose a View.', 'Let a router (front controller) map each request to a controller action.'],
        principles: ['Separation of concerns', 'Single Responsibility', 'Observer (classic MVC)']
      },
      exampleTitle: 'A product page with customer reviews (ASP.NET Core MVC)',
      problem: `<p>An online shop shows product pages and lets customers post reviews. The first version is one endpoint that runs SQL, checks the star rating and builds HTML strings. Then the mobile team needs the same data as JSON, a designer wants to redesign the page, and QA wants tests for the rating rules. Everything is tangled in one place, so every change risks breaking the others.</p>`,
      solution: `<p>Split by role. <code>Product</code> and <code>ProductService</code> (the Model) own the data and rules, such as the average rating. <code>ProductsController</code> (the Controller) handles <code>GET /products/42</code> and <code>POST /products/42/reviews</code>: it validates the input shape, calls the service and chooses a response. <code>Details.cshtml</code> (the View) renders a <code>ProductDetailsViewModel</code>. A JSON API is a second controller over the same Model.</p>`,
      analogy: 'A restaurant. The waiter (controller) takes your order and brings back your plate; the kitchen (model) knows the recipes and the stock; the plating and the menu card (view) are about presentation. You can redesign the menu without retraining the cooks.',
      participants: [
        ['Model (Product, ProductService, AppDbContext)', 'Domain data and business rules, plus data access. Independent of UI and HTTP.'],
        ['View (Details.cshtml)', 'Renders a view model into HTML. No business decisions.'],
        ['Controller (ProductsController)', 'Handles a request: binds and validates input, calls the model, selects a view or a result.'],
        ['Front controller / router (ASP.NET Core routing)', 'Maps each URL and HTTP verb to a controller action.'],
        ['View model (ProductDetailsViewModel)', 'A small, view-shaped object, so the view never sees domain entities directly.']
      ],
      whenUse: [
        'Server-rendered web applications with many pages and forms.',
        'The same business logic must be exposed through several front-ends (HTML, JSON, admin).',
        'Several people work on UI and business logic in parallel.'
      ],
      whenNot: [
        'A tiny endpoint or prototype: Minimal APIs with a handler may be enough.',
        'Rich client-side UIs with live data binding: MVVM fits better.',
        'You only build a JSON API: you need controllers and a model, but no views.'
      ],
      dotnet: [
        '<code>AddControllersWithViews()</code> and <code>MapControllerRoute</code> set up ASP.NET Core MVC; <code>Controller.View(model)</code> picks a Razor view.',
        'Model binding and validation: <code>[Required]</code>, <code>[Range]</code> and <code>ModelState.IsValid</code>.',
        'Post/Redirect/Get: <code>RedirectToAction</code> after a successful POST avoids duplicate submissions on refresh.',
        '<code>[ApiController]</code> + <code>ControllerBase</code> give the same controller model for JSON APIs, with automatic 400 ProblemDetails.',
        'Razor Pages are a page-centric variation where the page model combines controller and view-model roles.'
      ],
      pros: ['Clear separation of UI, input handling and business logic.', 'The model is reusable across views and APIs, and testable without HTTP.', 'Well supported by frameworks and widely understood.'],
      cons: ['Controllers tend to grow fat if discipline slips.', 'More files and indirection than a single handler.', 'The term \u201CMVC\u201D means different things in desktop and web, which causes confusion.'],
      related: ['mvp', 'mvvm', 'layered', 'observer', 'strategy']
    },
    principle: {
      uml: {
        width: 740, height: 340,
        nodes: [
          { id: 'user', x: 20, y: 120, w: 120, kind: 'actor', title: 'User' },
          { id: 'view', x: 220, y: 20, w: 200, stereo: 'view', title: 'View', methods: ['+ Render(data)'] },
          { id: 'controller', x: 220, y: 220, w: 200, stereo: 'controller', title: 'Controller', methods: ['+ HandleInput(input)'] },
          { id: 'model', x: 520, y: 115, w: 200, stereo: 'model', title: 'Model', fields: ['- state, rules'], methods: ['+ Query()', '+ Update()'] }
        ],
        edges: [
          { id: 'u-v', from: 'user', to: 'view', type: 'dep', label: 'sees', via: [[80, 52]] },
          { id: 'u-c', from: 'user', to: 'controller', type: 'dep', label: 'acts on', via: [[80, 252]] },
          { id: 'c-m', from: 'controller', to: 'model', type: 'assoc', label: 'updates', via: [[620, 252]] },
          { id: 'c-v', from: 'controller', to: 'view', type: 'dep', label: 'selects' },
          { id: 'v-m', from: 'view', to: 'model', type: 'dep', label: 'reads', via: [[560, 62]] },
          { id: 'm-v', from: 'model', to: 'view', type: 'dep', label: 'notifies (classic)', dashed: true, via: [[680, 32]] }
        ],
        notes: [{ x: 20, y: 300, w: 700, text: 'Web MVC: the controller handles each request, asks the model, then passes data to a view that renders once.' }]
      },
      map: [['model', 'Model', 'Product, ProductService'], ['view', 'View', 'Details.cshtml (Razor)'], ['controller', 'Controller', 'ProductsController'], ['user', 'User', 'Browser sending HTTP requests']]
    },
    labIntro: 'Send requests to the shop and follow them through the three roles. Switch the response to <b>JSON (API)</b> to see that a second controller and a different view reuse the <em>same model</em>. Try the invalid review: the controller rejects it before the model is touched.',
    uml: {
      width: 880, height: 330,
      nodes: [
        { id: 'router', x: 20, y: 20, w: 150, title: 'Routing' },
        { id: 'input', x: 20, y: 110, w: 175, title: 'ReviewInput', fields: ['+ [Range(1,5)] Stars', '+ [Required] Text'] },
        { id: 'apictrl', x: 20, y: 225, w: 200, stereo: 'controller', title: 'ApiProductsController', methods: ['+ Get(id), Post(...)'] },
        { id: 'ctrl', x: 250, y: 20, w: 290, stereo: 'controller', title: 'ProductsController', methods: ['+ Details(id): IActionResult', '+ AddReview(id, input)'] },
        { id: 'vm', x: 610, y: 20, w: 250, title: 'ProductDetailsViewModel', fields: ['+ Name, Rating, ReviewCount'] },
        { id: 'view', x: 610, y: 110, w: 250, stereo: 'view', title: 'Details.cshtml', fields: ['@model ProductDetailsViewModel'] },
        { id: 'svc', x: 250, y: 225, w: 290, stereo: 'model', title: 'ProductService', methods: ['+ GetDetails(id): Product?', '+ AddReview(id, review)'] },
        { id: 'entity', x: 610, y: 225, w: 200, stereo: 'model', title: 'Product', fields: ['+ Name, Reviews'], methods: ['+ AverageRating'] }
      ],
      edges: [
        { id: 'e-route', from: 'router', to: 'ctrl', type: 'dep', label: 'routes' },
        { id: 'e-input', from: 'ctrl', to: 'input', type: 'dep', label: 'binds' },
        { id: 'e-svc', from: 'ctrl', to: 'svc', type: 'assoc', label: 'uses' },
        { id: 'e-apisvc', from: 'apictrl', to: 'svc', type: 'assoc' },
        { id: 'e-entity', from: 'svc', to: 'entity', type: 'assoc', label: 'loads' },
        { id: 'e-vm', from: 'ctrl', to: 'vm', type: 'dep', label: 'creates' },
        { id: 'e-view', from: 'ctrl', to: 'view', type: 'dep', label: 'selects' },
        { id: 'e-render', from: 'view', to: 'vm', type: 'dep' }
      ],
      frames: []
    },
    umlHighlight: st => ({ dim: st.fmt === 'json' ? ['ctrl', 'view'] : ['apictrl'] }),
    initState: () => ({ fmt: 'html', n: 12, sum: 50, resp: '', touched: false }),
    layoutStates: [{ fmt: 'json', resp: '400 ProblemDetails' }, { resp: '302 \u2192 /products/42' }],
    code: st => `
// Program.cs
builder.Services.AddControllersWithViews(); // @route
builder.Services.AddScoped<ProductService>(); // @route
app.MapControllers(); // attribute routes below // @route

// ---------- MODEL: domain + rules + data access. No HTTP, no HTML. ----------
public sealed class Product // @model
{
    public int Id { get; init; } // @model
    public required string Name { get; init; } // @model
    public List<Review> Reviews { get; } = []; // @model
    public double AverageRating => Reviews.Count == 0 ? 0 : Reviews.Average(r => r.Stars); // @model-avg
    public void AddReview(Review r) => Reviews.Add(r); // @model-add
}

public sealed class ProductService(AppDbContext db) // @svc
{
    public Task<Product?> GetDetails(int id) => // @svc-get
        db.Products.Include(p => p.Reviews).FirstOrDefaultAsync(p => p.Id == id); // @svc-get
    public async Task AddReview(int id, Review review) // @svc-add
    {
        var product = await GetDetails(id) ?? throw new NotFoundException(id); // @svc-add
        product.AddReview(review); // @svc-add
        await db.SaveChangesAsync(); // @svc-save
    }
}

// ---------- CONTROLLER: translate HTTP <-> model calls, pick a view ----------
public sealed class ProductsController(ProductService products) : Controller // @ctrl
{
    [HttpGet("products/{id:int}")] // @details
    public async Task<IActionResult> Details(int id) // @details
    {
        var p = await products.GetDetails(id); // @details-svc
        if (p is null) return NotFound(); // @details-svc
        var vm = new ProductDetailsViewModel(p.Name, p.AverageRating, p.Reviews.Count); // @details-vm
        return View(vm); // -> Views/Products/Details.cshtml // @details-view
    }

    [HttpPost("products/{id:int}/reviews")] // @post
    public async Task<IActionResult> AddReview(int id, ReviewInput input) // @post
    {
        if (!ModelState.IsValid) return View("Details", await BuildVm(id)); // shows errors // @post-invalid
        await products.AddReview(id, new Review(input.Stars, input.Text)); // @post-svc
        return RedirectToAction(nameof(Details), new { id }); // Post/Redirect/Get // @post-redirect
    }
}

// A second controller over the SAME model, for the mobile app
[ApiController, Route("api/products")] // @api
public sealed class ApiProductsController(ProductService products) : ControllerBase // @api
{
    [HttpGet("{id:int}")] // @api-get
    public async Task<ActionResult<ProductDetailsViewModel>> Get(int id) => // @api-get
        await products.GetDetails(id) is { } p ? new ProductDetailsViewModel(p.Name, p.AverageRating, p.Reviews.Count) : NotFound(); // @api-get

    [HttpPost("{id:int}/reviews")] // invalid input -> automatic 400 ProblemDetails // @api-post
    public async Task<IActionResult> Post(int id, ReviewInput input) // @api-post
    { await products.AddReview(id, new Review(input.Stars, input.Text)); return Created(); } // @api-post
}

public sealed record ReviewInput([Range(1, 5)] int Stars, [Required, MinLength(3)] string Text); // @input
public sealed record ProductDetailsViewModel(string Name, double Rating, int ReviewCount); // @vm

// ---------- VIEW: Views/Products/Details.cshtml (presentation only) ----------
@model ProductDetailsViewModel // @view
<h1>@Model.Name</h1> // @view
<p>\u2605 @Model.Rating.ToString("0.0") (@Model.ReviewCount reviews)</p> // @view`,
    runtime: st => {
      const json = st.fmt === 'json';
      return {
        width: 790, height: 240,
        objects: [
          { id: 'browser', x: 10, y: 35, w: 160, label: json ? ': Mobile app' : ': Browser', sub: st.resp || 'idle', round: true },
          { id: 'router', x: 200, y: 35, w: 170, label: ': Routing', sub: 'URL \u2192 action' },
          { id: 'controller', x: 420, y: 35, w: 220, label: json ? ': ApiProductsController' : ': ProductsController', sub: 'thin: HTTP \u2194 model', cls: 'core' },
          { id: 'view', x: 200, y: 165, w: 170, label: json ? ': JSON formatter' : ': Details.cshtml', sub: json ? 'System.Text.Json' : 'Razor view' },
          { id: 'service', x: 420, y: 165, w: 220, label: ': ProductService', sub: `\u2605 ${avg(st).toFixed(2)} \u00B7 ${st.n} reviews`, cls: st.touched ? 'active' : '' },
          { id: 'db', x: 665, y: 165, w: 115, label: ': AppDbContext', sub: 'SQL' }
        ],
        links: [
          { id: 'l-req', from: 'browser', to: 'router', type: 'dep' },
          { id: 'l-route', from: 'router', to: 'controller', type: 'dep' },
          { id: 'l-svc', from: 'controller', to: 'service', type: 'assoc' },
          { id: 'l-db', from: 'service', to: 'db', type: 'assoc' },
          { id: 'l-view', from: 'controller', to: 'view', type: 'dep' }
        ],
        frames: [
          { x: 410, y: 7, w: 240, h: 85, label: 'Controller' },
          { x: 190, y: 137, w: 190, h: 85, label: 'View' },
          { x: 410, y: 137, w: 375, h: 85, label: 'Model' }
        ]
      };
    },
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Response format' },
        ...[['html', 'HTML page'], ['json', 'JSON (API)']].map(([k, l]) => h('button', { class: 'seg-btn', 'data-k': k, role: 'radio', onclick: () => api.run(s => { s.fmt = k; s.resp = ''; s.touched = false; }) }, l)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Client'), seg),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('get') }, 'GET product 42'),
          h('button', { class: 'btn', onclick: () => api.run('post', true) }, 'POST valid review'),
          h('button', { class: 'btn', onclick: () => api.run('post', false) }, 'POST invalid review')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.fmt; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      get: st => {
        const json = st.fmt === 'json';
        const url = json ? 'GET /api/products/42' : 'GET /products/42';
        const a = avg(st);
        return [
          { text: `The ${json ? 'mobile app' : 'browser'} sends <code>${url}</code>. Routing (the front controller) maps the URL to an action.`,
            lines: ['route'], uml: { nodes: ['router'] }, rt: { objects: ['browser', 'router'], links: ['l-req'] }, msg: { from: 'browser', to: 'router', label: url }, after: x => { x.touched = false; x.resp = '\u2026'; } },
          { text: json ? 'The route matches <code>ApiProductsController.Get(42)</code>.' : 'The route matches <code>ProductsController.Details(42)</code>. The controller is created per request with <code>ProductService</code> injected.',
            lines: json ? ['api', 'api-get'] : ['ctrl', 'details'], uml: { nodes: ['router', json ? 'apictrl' : 'ctrl'], edges: ['e-route'] }, rt: { objects: ['router', 'controller'], links: ['l-route'] }, msg: { from: 'router', to: 'controller', label: json ? 'Get(42)' : 'Details(42)' } },
          { text: 'The controller does not query the database itself. It asks the <b>Model</b>: <code>products.GetDetails(42)</code>.',
            lines: json ? ['api-get', 'svc-get'] : ['details-svc', 'svc-get'], uml: { nodes: [json ? 'apictrl' : 'ctrl', 'svc'], edges: [json ? 'e-apisvc' : 'e-svc'] }, rt: { objects: ['controller', 'service'], links: ['l-svc'] }, msg: { from: 'controller', to: 'service', label: 'GetDetails(42)' } },
          { text: 'The model loads the product and its reviews through EF Core.',
            lines: ['svc-get'], uml: { nodes: ['svc', 'entity'], edges: ['e-entity'] }, rt: { objects: ['service', 'db'], links: ['l-db'] }, msg: [{ from: 'service', to: 'db', label: 'SELECT \u2026 Id = 42' }] },
          { text: `The model returns a <code>Product</code>. Its <code>AverageRating</code> rule (\u2605 ${a.toFixed(2)}) lives in the model, so every front-end computes it the same way.`,
            lines: ['model', 'model-avg'], uml: { nodes: ['entity'] }, rt: { objects: ['service', 'controller'], links: ['l-svc'] }, msg: { kind: 'return', from: 'service', to: 'controller', label: 'Product' } },
          { text: 'The controller copies what the screen needs into a <code>ProductDetailsViewModel</code>. The view never sees the entity, so it cannot lazy-load or change it by accident.',
            lines: json ? ['api-get', 'vm'] : ['details-vm', 'vm'], uml: { nodes: [json ? 'apictrl' : 'ctrl', 'vm'], edges: ['e-vm'] }, rt: { objects: ['controller'] }, msg: { kind: 'create', from: 'controller', to: 'controller', label: 'new ViewModel' } },
          { text: json ? 'The controller returns the view model; the <b>JSON formatter</b> plays the role of the view and serializes it.' : 'The controller selects the <b>View</b>: <code>View(vm)</code> renders <code>Details.cshtml</code>, which only formats data.',
            lines: json ? ['api-get'] : ['details-view', 'view'], uml: { nodes: json ? ['apictrl', 'vm'] : ['ctrl', 'view', 'vm'], edges: json ? [] : ['e-view', 'e-render'] }, rt: { objects: ['controller', 'view'], links: ['l-view'] }, msg: { from: 'controller', to: 'view', label: json ? 'Ok(vm)' : 'View(vm)' } },
          { text: `The response goes back: ${json ? `<code>200 application/json</code> with <code>{ "name": "Headphones", "rating": ${a.toFixed(2)}, "reviewCount": ${st.n} }</code>` : 'a <code>200 text/html</code> page'}.${json ? ' Same model as the HTML page, different controller and “view”.' : ' Switch to JSON (API) to see the same model serve a different front-end.'}`,
            lines: json ? ['api-get'] : ['view'], uml: { nodes: json ? ['apictrl'] : ['view'] }, rt: { objects: ['view', 'browser'] }, msg: { kind: 'return', from: 'view', to: 'browser', label: json ? '200 JSON' : '200 HTML' },
            after: x => { x.resp = json ? '200 JSON' : '200 HTML page'; }, log: { text: `${url} \u2192 200 ${json ? 'application/json' : 'text/html'} (\u2605 ${a.toFixed(2)}, ${st.n} reviews)`, kind: 'ok' } }
        ];
      },
      post: (st, valid) => {
        const json = st.fmt === 'json';
        const url = json ? 'POST /api/products/42/reviews' : 'POST /products/42/reviews';
        const body = valid ? '{ stars: 5, text: "Great sound" }' : '{ stars: 0, text: "" }';
        const steps = [
          { text: `The ${json ? 'app' : 'form'} posts a review: <code>${body}</code>.`, lines: json ? ['api-post'] : ['post'], uml: { nodes: ['router'] },
            rt: { objects: ['browser', 'router'], links: ['l-req'] }, msg: { from: 'browser', to: 'router', label: url }, after: x => { x.touched = false; x.resp = '\u2026'; } },
          { text: `Routing calls the action. Model binding creates a <code>ReviewInput</code> and checks its attributes: <code>[Range(1,5)]</code>, <code>[Required]</code>. ${valid ? '<code>ModelState.IsValid</code> is <b>true</b>.' : '<code>ModelState.IsValid</code> is <b>false</b>: stars must be 1\u20135 and text is required.'}`,
            lines: ['input', json ? 'api-post' : 'post'], uml: { nodes: [json ? 'apictrl' : 'ctrl', 'input'], edges: ['e-route', 'e-input'] }, rt: { objects: ['router', 'controller'], links: ['l-route'] }, msg: { from: 'router', to: 'controller', label: json ? 'Post(42, input)' : 'AddReview(42, input)' } }
        ];
        if (!valid) {
          steps.push({ text: json ? '<code>[ApiController]</code> answers automatically with <code>400 ProblemDetails</code> listing the field errors. The model is never called.' : 'The controller re-displays the form with validation messages: <code>return View(...)</code>. The model is never called, so invalid data can\u2019t reach the business rules.',
            lines: json ? ['api', 'api-post'] : ['post-invalid'], uml: { nodes: json ? ['apictrl'] : ['ctrl', 'view'], edges: json ? [] : ['e-view'] }, rt: { objects: ['controller', 'view'], links: ['l-view'] }, msg: { kind: 'err', from: 'controller', to: 'view', label: json ? '400' : 'View(errors)' } });
          steps.push({ text: 'The user sees the errors. Shape validation is the controller\u2019s job; business rules stay in the model.', lines: [], rt: { objects: ['view', 'browser'] }, msg: { kind: 'err', from: 'view', to: 'browser', label: json ? '400 ProblemDetails' : '200 form + errors' },
            after: x => { x.resp = json ? '400 ProblemDetails' : 'form + errors'; }, log: { text: `${url} \u2192 ${json ? '400 ProblemDetails' : 'form shown again with 2 errors'}`, kind: 'warn' } });
          return steps;
        }
        const n = st.n + 1, sum = st.sum + 5;
        steps.push(
          { text: 'The controller hands the review to the model: <code>products.AddReview(42, review)</code>.', lines: json ? ['api-post', 'svc-add'] : ['post-svc', 'svc-add'],
            uml: { nodes: [json ? 'apictrl' : 'ctrl', 'svc'], edges: [json ? 'e-apisvc' : 'e-svc'] }, rt: { objects: ['controller', 'service'], links: ['l-svc'] }, msg: { from: 'controller', to: 'service', label: 'AddReview(42, \u26055)' } },
          { text: `The model applies the change: <code>product.AddReview</code> then <code>SaveChangesAsync()</code>. The average becomes \u2605 ${(sum / n).toFixed(2)}.`, lines: ['model-add', 'svc-save'],
            uml: { nodes: ['svc', 'entity'], edges: ['e-entity'] }, rt: { objects: ['service', 'db'], links: ['l-db'] }, msg: { from: 'service', to: 'db', label: 'INSERT Review' }, after: x => { x.n = n; x.sum = sum; x.touched = true; } },
          { text: json ? 'The API returns <code>201 Created</code>.' : 'The controller answers with <code>302 Redirect</code> to the details page (Post/Redirect/Get), so refreshing the page won\u2019t post the review twice.',
            lines: json ? ['api-post'] : ['post-redirect'], uml: { nodes: [json ? 'apictrl' : 'ctrl'] }, rt: { objects: ['controller', 'browser'] }, msg: { kind: 'return', from: 'controller', to: 'browser', label: json ? '201 Created' : '302 \u2192 /products/42' },
            after: x => { x.resp = json ? '201 Created' : '302 \u2192 /products/42'; }, log: { text: `${url} \u2192 ${json ? '201 Created' : '302 redirect'}; now \u2605 ${(sum / n).toFixed(2)} from ${n} reviews`, kind: 'ok' } }
        );
        return steps;
      }
    },
    quiz: [
      { q: 'Where should the rule \u201Caverage rating of a product\u201D live in MVC?', options: ['In the Razor view', 'In the controller action', 'In the Model', 'In the routing table'], answer: 2, explain: 'Business rules belong to the model, so every controller and view uses the same rule.' },
      { q: 'What is the controller\u2019s main job in ASP.NET Core MVC?', options: ['Render the HTML for the response from the model', 'Turn a request into model calls and pick a result', 'Store the data in the database', 'Validate the HTML markup'], answer: 1, explain: 'A thin controller binds input, calls the model and picks a view or result.' },
      { q: 'How does web MVC differ from Reenskaug\u2019s original Smalltalk MVC?', options: ['Web MVC has no model layer', 'Views don\'t observe the model; each request renders once', 'In web MVC the controller renders the HTML itself', 'Web MVC views update themselves by data binding'], answer: 1, explain: 'Classic MVC used Observer for live updates; web MVC follows a request/response cycle.' },
      { q: 'Why redirect after a successful POST (Post/Redirect/Get)?', options: ['Redirects make the POST request complete faster', 'Refreshing the result page won\u2019t resubmit the form', 'HTTP requires a redirect after POST', 'So the form data is cleared from memory'], answer: 1, explain: 'The browser ends on a GET, so refresh is safe.' },
      { q: 'A mobile app needs the product data as JSON. What changes in a clean MVC design?', options: ['Rewrite the model for JSON', 'Add an API controller that returns JSON from the model', 'Copy the SQL into a new endpoint', 'Make the Razor view detect mobile and return JSON'], answer: 1, explain: 'The model is UI-independent, so a new front-end is just a new controller.' },
      { q: 'What is a \u201Cfat controller\u201D?', options: ['A controller that handles many routes', 'A controller holding business rules that belong elsewhere', 'A controller that returns very large views and models', 'A controller with many injected services and filters'], answer: 1, explain: 'It is the most common way MVC degrades.' }
    ]
  });
})();
