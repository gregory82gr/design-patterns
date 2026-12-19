(function () {
  const { S, G, rcls, legend, line, poly, note, small } = DPS.uk;
  const sp = '\u00A0';

  const svg =
    legend(20, 24, [['amber', 'Builder'], ['green', 'Composite']]) +
    S(0, rcls('component', 540, 45, 260, 'MenuComponent', [['green', 'Composite: Component']], ['+ Title : string'], ['~+ Print(indent)', '~+ Count() : int'], { abstract: true }) +
      rcls('item', 440, 260, 200, 'MenuItem', [['green', 'Composite: Leaf'], ['amber', 'Builder: Product part']], ['+ Url : string'], null) +
      rcls('menu', 670, 260, 220, 'Menu', [['green', 'Composite: Composite'], ['amber', 'Builder: Product']], ['- children'], ['+ Children : IReadOnlyList']) +
      G('gen', poly([[540, 260], [540, 220], [780, 220], [780, 260]], { end: 'none' }) + line(670, 220, 670, 155, { end: 'tri' })) +
      G('agg', poly([[890, 300], [905, 300], [905, 100], [800, 100]], { end: 'open', start: 'dia' }) + small(812, 92, 'children 1..*', 'start'))) +
    S(1, rcls('builder', 20, 45, 300, 'MenuBuilder', [['amber', 'Builder: Builder']], ['- children : List<MenuComponent>', '- titles : HashSet<string>'], ['+ Item(title, url) : MenuBuilder', '+ Submenu(title, configure) : MenuBuilder', '+ Apply(recipe) : MenuBuilder', '+ Build() : Menu']) +
      G('builds', line(320, 190, 440, 290, { end: 'open', dash: true }) + small(392, 274, '\u00ABbuilds\u00BB items and menus', 'end'))) +
    S(2, G('nested', poly([[320, 92], [350, 92], [350, 132], [320, 132]], { end: 'open' }) + small(356, 116, 'a nested builder', 'start') + small(356, 130, 'per submenu', 'start'))) +
    S(3, rcls('director', 20, 280, 300, 'StandardMenus', [['amber', 'Builder: Director']], null, ['_+ Account(MenuBuilder)']) +
      G('uses', line(170, 280, 170, 203, { end: 'open', dash: true }) + small(178, 246, '\u00ABuses\u00BB', 'start'))) +
    S(4, note('tree', 340, 420, 290, ['The built tree (Print):', 'Main', '\u251C Home', '\u251C Products', `\u2502${sp}${sp}\u251C All products`, `\u2502${sp}${sp}\u2514 By category`, `\u2502${sp}${sp}${sp}${sp}${sp}${sp}\u251C Books`, `\u2502${sp}${sp}${sp}${sp}${sp}${sp}\u2514 Music`, '\u2514 Account', `${sp}${sp}${sp}${sp}\u251C Profile`, `${sp}${sp}${sp}${sp}\u2514 Sign out`].join('\n'))) +
    S(5, note('note', 650, 420, 250, 'The builder hides how the tree\nis assembled, and validates it:\nno empty menus, no duplicate\ntitles. The result is immutable:\nonly the builder can create a Menu.'));

  const code = `// Program.cs
var menu = new MenuBuilder("Main") // @builder
    .Item("Home", "/") // @builder
    .Submenu("Products", p => p // a nested builder for the subtree // @nested
        .Item("All products", "/products") // @nested
        .Submenu("By category", c => c // @nested
            .Item("Books", "/c/books") // @nested
            .Item("Music", "/c/music"))) // @nested
    .Apply(StandardMenus.Account) // a reusable recipe: the Director // @director
    .Build(); // @builder

menu.Print(); // @print
Console.WriteLine($"{menu.Count()} links"); // 6 links // @print

try { new MenuBuilder("Bad").Item("Home", "/").Item("Home", "/home").Build(); } // @valid
catch (InvalidOperationException ex) { Console.WriteLine(ex.Message); } // Duplicate entry 'Home' in 'Bad' // @valid

// ---- Composite: the product ----
public abstract class MenuComponent(string title) // @component
{
    public string Title { get; } = title; // @component
    public abstract void Print(int indent = 0); // @component
    public abstract int Count(); // @component
}

public sealed class MenuItem(string title, string url) : MenuComponent(title) // @item
{
    public string Url { get; } = url; // @item
    public override void Print(int indent = 0) => Console.WriteLine($"{new string(' ', indent)}- {Title} ({Url})"); // @item
    public override int Count() => 1; // @item
}

public sealed class Menu : MenuComponent // @menu
{
    private readonly List<MenuComponent> _children; // @menu
    internal Menu(string title, IEnumerable<MenuComponent> children) : base(title) => _children = [.. children]; // only the builder creates menus // @menu
    public IReadOnlyList<MenuComponent> Children => _children; // read-only: the tree cannot change after Build // @menu
    public override void Print(int indent = 0) // @menu
    {
        Console.WriteLine($"{new string(' ', indent)}{Title}"); // @menu
        foreach (var child in _children) child.Print(indent + 2); // @menu
    }
    public override int Count() => _children.Sum(c => c.Count()); // @menu
}

// ---- Builder ----
public sealed class MenuBuilder(string title) // @builder
{
    private readonly List<MenuComponent> _children = []; // @builder
    private readonly HashSet<string> _titles = []; // @builder,valid

    public MenuBuilder Item(string itemTitle, string url) { Add(new MenuItem(itemTitle, url)); return this; } // @builder

    public MenuBuilder Submenu(string menuTitle, Action<MenuBuilder> configure) // @nested
    {
        var nested = new MenuBuilder(menuTitle); // @nested
        configure(nested); // @nested
        Add(nested.Build()); // the subtree is built, validated, then attached // @nested
        return this; // @nested
    }

    public MenuBuilder Apply(Action<MenuBuilder> recipe) { recipe(this); return this; } // @director

    public Menu Build() => _children.Count == 0 // @builder,valid
        ? throw new InvalidOperationException($"Menu '{title}' is empty") // @valid
        : new Menu(title, _children); // @builder

    private void Add(MenuComponent component) // @valid
    {
        if (!_titles.Add(component.Title)) // @valid
            throw new InvalidOperationException($"Duplicate entry '{component.Title}' in '{title}'"); // @valid
        _children.Add(component); // @valid
    }
}

// ---- Director: a reusable construction recipe ----
public static class StandardMenus // @director
{
    public static void Account(MenuBuilder b) => // @director
        b.Submenu("Account", a => a.Item("Profile", "/me").Item("Sign out", "/logout")); // @director
}`;

  const parts = {
    component: ['MenuComponent', 'The <b>Composite</b> component: every entry has a title, can print itself and count its links.'],
    item: ['MenuItem', 'A <b>leaf</b>: a link. For the Builder it is one part of the product.'],
    menu: ['Menu', 'The <b>composite</b> and the Builder\u2019s <b>product</b>. Its constructor is <code>internal</code> and its children are read-only, so a Menu can only be created, complete and valid, by the builder.'],
    gen: ['Inheritance', 'Items and menus share one type, so a menu can contain both.'],
    agg: ['children', 'The recursive link. The builder is what fills it.'],
    builder: ['MenuBuilder', 'The <b>Builder</b>. Each method adds one part and returns the builder (a fluent interface). <code>Build()</code> checks the rules and returns the finished product.'],
    builds: ['builds', 'The builder creates every MenuItem and Menu; client code never calls their constructors.'],
    nested: ['Nested builders', 'The trick that makes Builder fit Composite: <code>Submenu</code> creates a <em>new builder</em> for the subtree, lets the lambda configure it, builds it, then attaches the result. The shape of the C# code mirrors the shape of the tree.'],
    director: ['StandardMenus', 'The <b>Director</b>: a reusable recipe that drives a builder. Every app that needs an Account menu applies the same recipe.'],
    uses: ['uses', 'A director only knows the builder\u2019s methods, not the product classes.'],
    tree: ['The product', 'What <code>Print()</code> shows: a Composite tree, built through one fluent expression.'],
    note: ['Why a builder', 'Validation in one place, immutable products, and readable nested construction.']
  };

  DPS.figures['combo-builder-composite'] = [{ title: 'Building a menu tree fluently', w: 920, h: 600, svg: svg.replace(/data-s="\d+"/g, ''), parts,
    caption: 'Composite gives the menu its recursive shape. Builder hides how that shape is assembled, nests one builder per subtree, and refuses to produce an invalid tree.' }];

  DPS.registerPattern({
    id: 'combo-builder-composite', kind: 'combo', name: 'Builder + Composite', section: 'gof', category: 'Combination',
    tagline: 'Readable construction of valid, immutable trees.',
    combo: [
      { id: 'builder', c: 'amber', job: 'Assembles the tree step by step, validates it, and hands out a finished product.' },
      { id: 'composite', c: 'green', job: 'Gives the product its recursive shape: menus contain items and menus.' }
    ],
    learn: {
      intro: {
        text: `<p>Composite structures are pleasant to <em>use</em> (one <code>Print()</code> call prints the whole tree) and unpleasant to <em>create</em>. Building a three-level menu with constructors means many temporary variables, many <code>Add</code> calls in the right order, and nothing stops you from adding the same title twice or leaving a submenu empty.</p>
<p>The GoF Builder chapter lists exactly this as a related pattern: <em>"A Composite is what the builder often builds."</em> The builder takes over construction, validates as it goes, and returns a finished, immutable tree. With C# lambdas, nested builders make the construction code look like the tree itself.</p>`,
        idea: 'Composite is the shape of the result; Builder is the safe, readable way to produce that shape.',
        why: [
          '<b>Composite alone</b>: construction is scattered <code>new</code> and <code>Add</code> calls, and the tree can be modified, or left invalid, at any time.',
          '<b>Builder alone</b> works for flat objects; for trees you need a way to build subtrees, which is where nesting comes in.',
          'Together: one expression builds the tree, rules are checked in one place, and the product can be made immutable.'
        ]
      },
      roles: [
        ['MenuComponent', [['composite', 'Component']], 'Title, Print, Count.'],
        ['MenuItem', [['composite', 'Leaf'], ['builder', 'Product part']], 'A link.'],
        ['Menu', [['composite', 'Composite'], ['builder', 'Product']], 'A group of entries; only the builder can create it.'],
        ['MenuBuilder', [['builder', 'Builder']], 'Fluent methods, nested builders for submenus, validation in <code>Build</code>.'],
        ['StandardMenus', [['builder', 'Director']], 'Reusable construction recipes.']
      ],
      interplay: `<p>The key move is <strong>one builder per composite node</strong>. <code>Submenu("Products", p =&gt; ...)</code> creates a fresh MenuBuilder, passes it to the lambda, builds it (validating that subtree) and adds the resulting Menu as a child. Recursion in the structure becomes recursion in construction, and the indentation of the C# code mirrors the tree.</p>
<p><strong>Encapsulation</strong> completes the design. Menu\u2019s constructor is <code>internal</code> and its children are exposed as <code>IReadOnlyList</code>: outside the assembly, the only way to get a Menu is through the builder, so every Menu that exists has passed validation. That is the real value of Builder: not fewer keystrokes, but an invariant you never have to check again.</p>
<p>The <strong>Director</strong> appears naturally as a method that takes a builder: <code>Apply(StandardMenus.Account)</code>. Recipes compose: an admin menu can apply the account recipe and add its own entries.</p>`,
      flowTitle: 'What happens in Submenu("Products", ...)',
      flow: [
        'The outer builder creates <code>new MenuBuilder("Products")</code>.',
        'It calls the lambda with that nested builder; the lambda adds "All products" and calls <code>Submenu("By category", ...)</code>, which repeats the process one level deeper.',
        'The nested builder\u2019s <code>Build()</code> checks that the subtree is not empty and returns an immutable Menu.',
        '<code>Add</code> checks the title is unique at this level, then attaches the subtree. If anything fails, an exception names the menu, and no half-built tree escapes.'
      ],
      whenUse: [
        'You construct trees in code: menus, UI layouts, documents, HTML or XML, test data.',
        'The tree has rules (no duplicates, depth limits, required children) that should be enforced once.',
        'You want the product immutable after construction.'
      ],
      whenNot: [
        'Trees come from data (JSON, a database): a deserializer or mapper is the builder.',
        'The tree is small and built in one place: object and collection initializers (<code>new Menu { Children = { ... } }</code>) are readable enough.',
        'The tree must change at runtime anyway: a mutable Composite with validation in its Add method is simpler.'
      ],
      mistakes: [
        '<b>Returning the builder\u2019s own list.</b> If Menu kept a reference to the builder\u2019s <code>List</code>, reusing the builder would change existing menus. Copy on Build.',
        '<b>Validating too late.</b> Checking duplicates only at the very end gives error messages without context; validate per level as parts are added.',
        '<b>Public product constructors.</b> Then the builder is optional and its rules can be bypassed.',
        '<b>Reusing a builder after Build.</b> Decide whether it is allowed; if not, throw on any call after Build.'
      ],
      dotnet: [
        '<b>ASP.NET Core minimal APIs</b>: <code>app.MapGroup("/orders")</code> returns a nested route builder; endpoints form a tree.',
        '<b>System.Xml.Linq</b>: <code>new XElement("menu", new XElement("item", ...))</code> builds a Composite in one nested expression (a functional builder).',
        '<b>EF Core model building</b>: <code>modelBuilder.Entity&lt;Order&gt;(o =&gt; o.OwnsMany(...))</code> uses nested builder lambdas the same way as <code>Submenu</code>.',
        '<b>Microsoft.Extensions.Configuration</b>: <code>ConfigurationBuilder</code> produces a tree of configuration sections.'
      ],
      senior: `<p>A senior developer adds a builder when they notice that the same validation is repeated wherever a tree is created, or that tests build the same structures with fifteen lines of setup. The nested-lambda style is idiomatic in .NET (EF Core, ASP.NET Core, Serilog), so teammates recognize it instantly. They keep the builder in the same assembly as the product so <code>internal</code> constructors can enforce that the builder is the only way in.</p>`,
      related: ['builder', 'composite', 'combo-tree-ops']
    },
    build: {
      intro: '<p>Start from the tree, then add a builder that makes it easy to create and impossible to break.</p>',
      w: 920, h: 600, svg, code,
      steps: [
        { t: '<p><b>The Composite.</b> Items and menus share MenuComponent; a Menu holds children. Note the <code>internal</code> constructor and read-only children: the product is sealed off.</p>', tags: ['component', 'item', 'menu'], k: ['component', 'item', 'menu', 'gen', 'agg'] },
        { t: '<p><b>The Builder.</b> <code>Item</code> adds a leaf; <code>Build</code> returns the finished Menu. Every method returns the builder, so calls chain.</p>', tags: ['builder'], k: ['builder', 'builds'] },
        { t: '<p><b>Nested builders.</b> <code>Submenu</code> builds a subtree with its own builder and attaches the result. The code\u2019s indentation now matches the tree.</p>', tags: ['nested'], k: ['nested'] },
        { t: '<p><b>The Director.</b> A reusable recipe applied with <code>Apply</code>.</p>', tags: ['director'], k: ['director', 'uses'] },
        { t: '<p><b>The result.</b> One expression produced a valid, immutable tree; <code>Print</code> and <code>Count</code> work on it as on any Composite.</p>', tags: ['print'], k: ['tree'] },
        { t: '<p><b>Validation.</b> A duplicate title throws with a precise message, and no invalid Menu ever exists.</p>', tags: ['valid'], k: ['note'] }
      ]
    },
    quiz: [
      { q: 'How does MenuBuilder build a subtree?', options: ['By cloning the parent menu and editing it', 'With a nested builder configured by a lambda', 'With reflection over the menu classes', 'By passing a visitor to each item'], answer: 1, explain: 'One builder per composite node: recursion in construction mirrors recursion in structure.' },
      { q: 'Why is Menu\u2019s constructor internal?', options: ['So Menu can be subclassed in the assembly', 'So every Menu goes through the builder\'s validation', 'Because records require internal constructors', 'So the builder can be a singleton'], answer: 1, explain: 'The builder\u2019s rules can\u2019t be bypassed.' },
      { q: 'What role does StandardMenus.Account play?', options: ['Product: the finished menu', 'Director: a reusable recipe that drives the builder', 'Composite: a menu that holds the other menus as children', 'Concrete builder'], answer: 1, explain: 'It knows the steps, not the product classes.' },
      { q: 'Which patterns are in this code?', code: 'modelBuilder.Entity<Order>(o =>\n{\n    o.HasKey(x => x.Id);\n    o.OwnsMany(x => x.Lines, l => l.Property(p => p.Qty));\n});', options: ['Builder with nested builders producing a tree', 'Composite whose nodes are created by cloning a Prototype', 'Abstract Factory with one product', 'Decorator around each menu item'], answer: 0, explain: 'EF Core\u2019s ModelBuilder uses nested builder lambdas, exactly like Submenu.' },
      { q: 'The builder\u2019s internal list is passed directly to Menu. What can go wrong?', options: ['The menu is copied twice and so uses more memory', 'Reusing the builder later changes menus already built', 'The code does not compile without ToList()', 'Print visits the items in the wrong order'], answer: 1, explain: 'Copy the list on Build so products are independent of the builder.' }
    ]
  });
})();
