DPS.patterns.mvc.without = {
  title: 'Without the pattern',
  intro: `<p>The naive alternative is often called <strong>Smart UI</strong>: each endpoint or page does everything itself. It runs the SQL, applies the business rule and builds the HTML. It is quick to write, and for a single screen it is fine. The cost appears when the same data needs a second front-end, the rules change, or the design changes, because all three concerns are woven together.</p>`,
  naive: {
    label: 'Smart UI: SQL, rules and HTML in one endpoint',
    code: `
app.MapGet("/products/{id:int}", async (int id, SqlConnection cn) => // @get
{
    var p = await cn.QuerySingleAsync( // data access // @sql
        "SELECT Name, AVG(r.Stars) AS Avg, COUNT(*) AS Cnt FROM Products ... WHERE Id = @id", new { id }); // @sql
    return Results.Content( // presentation // @html
        $"<h1>{p.Name}</h1><p>\u2605 {p.Avg:0.0} ({p.Cnt} reviews)</p>", "text/html"); // @html
});

app.MapPost("/products/{id:int}/reviews", async (int id, HttpRequest req, SqlConnection cn) => // @post
{
    var form = await req.ReadFormAsync(); // @post
    var stars = int.Parse(form["stars"]!); // @rule
    if (stars is < 1 or > 5) // business rule // @rule
        return Results.Content("<p class='err'>Stars must be 1-5</p>", "text/html"); // @html2
    await cn.ExecuteAsync("INSERT INTO Reviews ...", new { id, stars, text = form["text"] }); // @sql2
    return Results.Redirect($"/products/{id}"); // @post
});`,
    uml: { width: 600, height: 200, nodes: [
      { id: 'browser', x: 20, y: 30, w: 120, kind: 'actor', title: 'Browser' },
      { id: 'ep', x: 200, y: 20, w: 230, title: 'ProductEndpoints', fields: ['SQL strings', 'rating & star rules', 'HTML strings'] },
      { id: 'db', x: 480, y: 30, w: 100, title: 'SQL DB' },
      { id: 'mobile', x: 200, y: 140, w: 230, opt: true, title: 'ProductApiEndpoints (copy)' }
    ], edges: [
      { id: 'e1', from: 'browser', to: 'ep', type: 'dep' },
      { id: 'e2', from: 'ep', to: 'db', type: 'dep' },
      { id: 'e3', from: 'mobile', to: 'db', type: 'dep', via: [[530, 166]] }
    ] }
  },
  pattern: {
    label: 'MVC: Model, View and Controller separated',
    code: `
public sealed class Product { public double AverageRating => ...; } // MODEL // @model
public sealed class ProductService(AppDbContext db) { /* GetDetails, AddReview */ } // MODEL // @svc
public sealed record ReviewInput([Range(1, 5)] int Stars, [Required] string Text); // @input

public sealed class ProductsController(ProductService products) : Controller // CONTROLLER // @ctrl
{
    public async Task<IActionResult> Details(int id) => View(ToVm(await products.GetDetails(id))); // @ctrl
    public async Task<IActionResult> AddReview(int id, ReviewInput input) { /* validate, call model, redirect */ } // @ctrl
}

// Views/Products/Details.cshtml  (VIEW) // @view
<h1>@Model.Name</h1> <p>\u2605 @Model.Rating.ToString("0.0")</p> // @view`,
    uml: { width: 620, height: 230, nodes: [
      { id: 'ctrl', x: 20, y: 20, w: 190, stereo: 'controller', title: 'ProductsController' },
      { id: 'view', x: 20, y: 150, w: 190, stereo: 'view', title: 'Details.cshtml' },
      { id: 'svc', x: 300, y: 20, w: 170, stereo: 'model', title: 'ProductService' },
      { id: 'model', x: 300, y: 150, w: 170, stereo: 'model', title: 'Product' },
      { id: 'api', x: 500, y: 20, w: 105, opt: true, stereo: 'controller', title: 'ApiCtrl' },
      { id: 'test', x: 500, y: 150, w: 105, opt: true, title: 'Unit test' }
    ], edges: [
      { id: 'p1', from: 'ctrl', to: 'svc', type: 'assoc' },
      { id: 'p2', from: 'ctrl', to: 'view', type: 'dep', label: 'selects' },
      { id: 'p3', from: 'svc', to: 'model', type: 'assoc' },
      { id: 'p4', from: 'api', to: 'svc', type: 'assoc' },
      { id: 'p5', from: 'test', to: 'model', type: 'dep' }
    ] }
  },
  scenarios: [
    {
      label: 'A mobile app needs JSON',
      text: 'The mobile team needs <code>GET /api/products/42</code> returning JSON with the same name, rating and review count.',
      naive: { lines: ['sql', 'rule'], nodes: ['ep', 'mobile'], show: ['mobile'], verdict: 'err', result: 'Copy the endpoint and swap the HTML for JSON. The SQL and the rating rule now exist twice, and the copies will drift apart.', metrics: { 'copies of the SQL': 2, 'copies of the rules': 2 } },
      pattern: { lines: ['svc', 'ctrl'], nodes: ['api', 'svc'], show: ['api'], verdict: 'ok', result: 'Add an <code>ApiProductsController</code> that calls the same <code>ProductService</code>. The model doesn\u2019t change at all.', added: `[ApiController, Route("api/products")]
public sealed class ApiProductsController(ProductService products) : ControllerBase
{
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProductDetailsViewModel>> Get(int id) =>
        await products.GetDetails(id) is { } p ? ToVm(p) : NotFound();
}`, metrics: { 'copies of the SQL': 1, 'copies of the rules': 1 } }
    },
    {
      label: 'Change a review rule',
      text: 'Reviews now need at least 10 characters of text, and verified buyers only.',
      naive: { lines: ['rule', 'post'], nodes: ['ep', 'mobile'], verdict: 'err', result: 'Find every endpoint that accepts reviews (HTML and API copies) and edit each, next to SQL and HTML strings.', metrics: { 'places to edit': 2 } },
      pattern: { lines: ['input', 'svc'], nodes: ['svc', 'model'], verdict: 'ok', result: 'Change <code>ReviewInput</code> (shape) and the model\u2019s <code>AddReview</code> (verified buyer rule). Both front-ends get it for free.', metrics: { 'places to edit': 1 } }
    },
    {
      label: 'Redesign the product page',
      text: 'A designer wants a new layout with a star widget and a review list.',
      naive: { lines: ['html', 'html2'], nodes: ['ep'], verdict: 'warn', result: 'The designer must edit C# string interpolation inside an endpoint that also runs SQL. One typo breaks the data access too.', metrics: { 'files with SQL touched': 1 } },
      pattern: { lines: ['view'], nodes: ['view'], verdict: 'ok', result: 'Edit <code>Details.cshtml</code> only. It has no SQL and no rules, so the risk is limited to presentation.', metrics: { 'files with SQL touched': 0 } }
    },
    {
      label: 'Unit test the rating',
      text: 'QA wants a fast test: \u201Cratings 5, 4 and 3 average to 4.0\u201D.',
      naive: { lines: ['sql'], nodes: ['ep'], verdict: 'err', result: 'The average is computed in SQL inside an HTTP handler, so the test needs a web host and a seeded database.', metrics: { 'test needs DB + HTTP': 'yes' } },
      pattern: { lines: ['model'], nodes: ['model', 'test'], show: ['test'], verdict: 'ok', result: 'Create a <code>Product</code>, add three reviews, assert <code>AverageRating == 4.0</code>. Milliseconds, no infrastructure.', added: `[Fact]
public void Average_is_mean_of_stars()
{
    var p = new Product { Name = "Headphones" };
    p.AddReview(new(5, "...")); p.AddReview(new(4, "...")); p.AddReview(new(3, "..."));
    Assert.Equal(4.0, p.AverageRating);
}`, metrics: { 'test needs DB + HTTP': 'no' } }
    }
  ],
  smells: [
    ['Smart UI', 'Each screen contains its own data access and business rules.'],
    ['Duplicated logic', 'A second front-end copies the SQL and the rules.'],
    ['Mixed languages in one place', 'SQL, C# rules and HTML strings in the same method.'],
    ['Fat controller', 'Even with MVC, rules that creep into actions bring the same problems back.']
  ],
  solid: [
    ['srp', 'restored', 'Model, View and Controller each have one reason to change: rules, presentation, input handling.'],
    ['ocp', 'supports', 'New front-ends (API controller, new views) are added without modifying the model.'],
    ['dip', 'supports', 'Controllers receive the model\u2019s services by injection and views get view models, not data access.']
  ],
  takeaway: '<p>MVC pays off as soon as you have more than one way to present the same data, or rules worth testing. Keep controllers thin: if an action contains an <code>if</code> about business policy, it probably belongs in the model.</p>'
};
