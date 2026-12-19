(function () {
  const { S, G, rcls, legend, line, poly, note, small } = DPS.uk;

  const svg =
    legend(20, 24, [['blue', 'Observer'], ['green', 'Composite'], ['violet', 'Strategy']]) +
    S(0, rcls('model', 20, 45, 230, 'Portfolio', [['blue', 'Observer: Subject']], ['- prices : Dictionary'], ['+ SetPrice(symbol, price)', '+ event Changed'])) +
    S(1, rcls('view', 470, 45, 230, 'View', [['green', 'Composite: Component'], ['blue', 'Observer: Observer']], null, ['~+ Render(indent)', '+ OnModelChanged()'], { abstract: true }) +
      G('assoc', line(250, 92, 470, 92, { end: 'open' }) + small(360, 84, 'Changed (0..* subscribers)') + small(462, 108, '*', 'end'))) +
    S(2, rcls('chart', 40, 210, 190, 'PriceChart', [['green', 'Composite: Leaf']], null, ['+ Render(indent)']) +
      G('gen', poly([[135, 210], [135, 180], [585, 180]], { end: 'none' }) + poly([[585, 180], [585, 145]], { end: 'tri' }))) +
    S(3, rcls('composite', 620, 210, 230, 'CompositeView', [['green', 'Composite: Composite']], ['- children : List<View>'], ['+ Add(View) : CompositeView', '+ Render(indent)']) +
      G('gen', poly([[735, 210], [735, 180], [585, 180]], { end: 'none' })) +
      G('agg', poly([[850, 250], [870, 250], [870, 100], [700, 100]], { end: 'open', start: 'dia' }) + small(780, 92, 'children 0..*'))) +
    S(4, rcls('table', 290, 210, 250, 'PriceTable', [['green', 'Composite: Leaf'], ['violet', 'Strategy: Context']], null, ['+ Controller : IController', '+ OnKey(key)', '+ Render(indent)']) +
      G('gen', poly([[415, 210], [415, 180]], { end: 'none' }))) +
    S(5, rcls('ictl', 290, 390, 250, 'IController', [['violet', 'Strategy: Strategy']], null, ['+ Handle(key, model)']) +
      G('uses', line(415, 326, 415, 390, { end: 'open' }) + small(424, 366, 'controller', 'start'))) +
    S(6, rcls('edit', 170, 520, 200, 'EditController', [['violet', 'Strategy: Concrete']], null, ['+ Handle(key, model)']) +
      rcls('ro', 460, 520, 210, 'ReadOnlyController', [['violet', 'Strategy: Concrete']], null, ['+ Handle(key, model)']) +
      G('real', poly([[270, 520], [270, 495], [415, 495], [415, 460]], { end: 'tri', dash: true }) + poly([[565, 520], [565, 495], [415, 495]], { end: 'none', dash: true }))) +
    S(7, note('note', 640, 390, 225, 'The model never knows the views.\nViews never know which\ncontroller handles their input.\nThe screen is a tree of views.\nThree patterns, three freedoms.'));

  const code = `// Program.cs: wire the three patterns together
var model = new Portfolio(); // @model
var table = new PriceTable(model, new EditController()); // @table
var chart = new PriceChart(model); // @chart
var screen = new CompositeView("Dashboard") // @composite
    .Add(table) // @composite
    .Add(new CompositeView("Sidebar").Add(chart)); // @composite

model.SetPrice("ACME", 10m);         // both views redraw // @notify
table.OnKey("+");                     // EditController raises the price // @edit
table.Controller = new ReadOnlyController(); // swap the strategy at runtime // @ro
table.OnKey("+");                     // now ignored // @ro
screen.Render();                      // draw the whole tree // @render

// ---- Observer: the subject ----
public sealed class Portfolio // @model
{
    private readonly Dictionary<string, decimal> _prices = new(); // @model
    public event Action? Changed; // @model,assoc
    public IReadOnlyDictionary<string, decimal> Prices => _prices; // @model

    public void SetPrice(string symbol, decimal price) // @model
    {
        _prices[symbol] = price; // @model
        Changed?.Invoke(); // notify every subscribed view // @notify
    }
}

// ---- Composite: component, and Observer: observer ----
public abstract class View // @view
{
    protected View(Portfolio? model) // @view
    {
        if (model is not null) model.Changed += OnModelChanged; // subscribe // @view,assoc
    }
    public virtual void OnModelChanged() => Render(); // @view
    public abstract void Render(int indent = 0); // @view
}

// ---- Composite: composite ----
public sealed class CompositeView(string title) : View(null) // @composite
{
    private readonly List<View> _children = []; // @composite,agg
    public CompositeView Add(View child) { _children.Add(child); return this; } // @composite,agg
    public override void Render(int indent = 0) // @composite
    {
        Console.WriteLine(new string(' ', indent) + $"[{title}]"); // @composite
        foreach (var child in _children) child.Render(indent + 2); // recursion // @render
    }
}

// ---- Composite: leaves ----
public sealed class PriceChart : View // @chart
{
    private readonly Portfolio _model; // @chart
    public PriceChart(Portfolio model) : base(model) => _model = model; // @chart
    public override void Render(int indent = 0) => // @chart
        Console.WriteLine(new string(' ', indent) + string.Concat(_model.Prices.Select(p => $"{p.Key} {new string('#', (int)p.Value)} "))); // @chart
}

public sealed class PriceTable : View // @table
{
    private readonly Portfolio _model; // @table
    public PriceTable(Portfolio model, IController controller) : base(model) // @table
        => (_model, Controller) = (model, controller); // @table
    public IController Controller { get; set; } // Strategy: the context holds a strategy // @table,uses
    public void OnKey(string key) => Controller.Handle(key, _model); // delegate input // @table,uses
    public override void Render(int indent = 0) => // @table
        Console.WriteLine(new string(' ', indent) + string.Join(", ", _model.Prices.Select(p => $"{p.Key}: {p.Value}"))); // @table
}

// ---- Strategy ----
public interface IController { void Handle(string key, Portfolio model); } // @ictl

public sealed class EditController : IController // @edit
{
    public void Handle(string key, Portfolio model) // @edit
    {
        if (key == "+") model.SetPrice("ACME", model.Prices.GetValueOrDefault("ACME") + 1m); // @edit
    }
}

public sealed class ReadOnlyController : IController // @ro
{
    public void Handle(string key, Portfolio model) => Console.WriteLine("read-only: key ignored"); // @ro
}`;

  const parts = {
    model: ['Portfolio (the Model)', 'The <b>Subject</b> of Observer. It holds the data and raises <code>Changed</code> after every change. It has no idea what a view is: that is what makes it testable and reusable.'],
    view: ['View', 'Two roles at once. For <b>Composite</b> it is the Component: every view, simple or nested, can <code>Render</code>. For <b>Observer</b> it is the Observer: its constructor subscribes to the model and <code>OnModelChanged</code> redraws.'],
    assoc: ['Model \u2192 views', 'The Observer link. In C# it is the <code>event Action Changed</code>; each <code>+=</code> adds one subscriber. The arrow points from the subject to its observers because the subject calls them, without knowing their types.'],
    chart: ['PriceChart', 'A <b>Composite leaf</b>: it draws itself and has no children. As a View it also observes the model.'],
    composite: ['CompositeView', 'The <b>Composite</b>: a view made of views. <code>Render</code> draws a title and then asks every child to render. A dashboard, a sidebar, a tab page: all the same class.'],
    agg: ['children', 'The recursive link that makes Composite work: a CompositeView holds Views, and a View can be another CompositeView.'],
    gen: ['Inheritance from View', 'Leaves and composites share the View type, so a client can treat a whole screen like a single view.'],
    table: ['PriceTable', 'A Composite leaf <em>and</em> the <b>Context</b> of Strategy. It does not decide what a key press means; it forwards it to its current controller.'],
    uses: ['controller', 'The Strategy link: a field of the interface type, replaceable at runtime (<code>table.Controller = new ReadOnlyController()</code>).'],
    ictl: ['IController', 'The <b>Strategy</b> interface: one method that handles input for a view.'],
    edit: ['EditController', 'A concrete strategy: <code>+</code> raises the price, which makes the model notify the views. Input flows View \u2192 Controller \u2192 Model \u2192 (Observer) \u2192 Views.'],
    ro: ['ReadOnlyController', 'Another concrete strategy: the same view becomes read-only without touching its code.'],
    real: ['Realization', 'Both controllers implement IController, so PriceTable can use either.'],
    note: ['Three freedoms', 'Observer frees the model from the views, Composite frees the client from the shape of the screen, Strategy frees the view from its input policy.']
  };

  DPS.figures['combo-mvc'] = [{ title: 'Model\u2013View\u2013Controller as three patterns', w: 890, h: 610, svg: svg.replace(/data-s="\d+"/g, ''), parts,
    caption: 'The analysis from chapter 1 of the GoF book: MVC is not one pattern but a collaboration of Observer (model \u2192 views), Composite (nested views) and Strategy (view \u2192 controller).' }];

  DPS.registerPattern({
    id: 'combo-mvc', kind: 'combo', name: 'MVC: Observer + Composite + Strategy', section: 'gof', category: 'Combination',
    tagline: 'The oldest pattern compound: what MVC is made of.',
    combo: [
      { id: 'observer', c: 'blue', job: 'Keeps every view in sync with the model, while the model knows nothing about views.' },
      { id: 'composite', c: 'green', job: 'Lets views contain views, so a whole screen is treated like one view.' },
      { id: 'strategy', c: 'violet', job: 'Puts the response to user input in a replaceable controller object.' }
    ],
    learn: {
      intro: {
        text: `<p>The Gang of Four open their book (1994, chapter 1) not with a single pattern but with <strong>Smalltalk-80\u2019s Model\u2013View\u2013Controller</strong>, and they take it apart. MVC, they show, is three patterns working together: the model notifies views (<em>Observer</em>), views nest inside views (<em>Composite</em>), and a view hands input to a controller it can swap (<em>Strategy</em>). They also mention Factory Method (choosing the default controller) and Decorator (adding scrolling to a view).</p>
<p>This is the best first example of a <strong>pattern compound</strong>: a design where each pattern solves one part of the problem, and the classes where two patterns meet carry two roles at once. Learning to see these seams is what lets you read real frameworks, which almost never use one pattern alone.</p>`,
        idea: 'A real design is a set of patterns that share classes. Find which role each class plays in each pattern, and the design explains itself.',
        why: [
          '<b>Observer alone</b> keeps views in sync, but says nothing about screens made of nested panels, or about who decides what a key press does.',
          '<b>Composite alone</b> gives you a tree of views, but the tree has no data and no way to react to changes.',
          '<b>Strategy alone</b> makes input handling swappable, but without the other two there is nothing to display and no one to notify.',
          'Together, each class has one job per pattern, and changing one aspect (a new view, a new layout, a new input policy) touches one place.'
        ]
      },
      roles: [
        ['Portfolio', [['observer', 'Subject']], 'Holds the prices; raises <code>Changed</code> after each change.'],
        ['View', [['composite', 'Component'], ['observer', 'Observer']], 'Base class of every view: subscribes to the model and can render.'],
        ['CompositeView', [['composite', 'Composite']], 'A view that renders its child views: dashboard, sidebar, tab page.'],
        ['PriceChart', [['composite', 'Leaf']], 'A view that draws a bar chart.'],
        ['PriceTable', [['composite', 'Leaf'], ['strategy', 'Context']], 'A view that lists prices and forwards key presses to its controller.'],
        ['IController', [['strategy', 'Strategy']], 'The input-handling policy.'],
        ['EditController, ReadOnlyController', [['strategy', 'Concrete strategy']], 'Two policies: edit the model, or ignore input.']
      ],
      interplay: `<p>Follow one key press: <b>View \u2192 Controller \u2192 Model \u2192 Views</b>. <code>PriceTable.OnKey("+")</code> delegates to its <em>Strategy</em>, <code>EditController</code>, which calls <code>model.SetPrice</code>. The model, as <em>Subject</em>, raises <code>Changed</code>. Every subscribed View, in its <em>Observer</em> role, redraws itself. If the screen is redrawn from the top, <em>Composite</em> walks the tree.</p>
<p>Notice the <strong>direction of knowledge</strong>: the controller knows the model, the views know the model, but the model knows neither. That one-way dependency is what makes the model the stable center you can test without a UI.</p>
<p>The classes where patterns meet are the interesting ones. <code>View</code> is both a Composite component and an Observer: every node of the tree can react to the model. <code>PriceTable</code> is a Composite leaf and a Strategy context: it is part of the layout, and it delegates a decision.</p>`,
      flowTitle: 'One key press, step by step',
      flow: [
        'The user presses <kbd>+</kbd> on the price table. <code>PriceTable.OnKey</code> does not interpret it: it calls <code>Controller.Handle</code> (Strategy).',
        '<code>EditController</code> decides that <kbd>+</kbd> means "raise the ACME price" and calls <code>model.SetPrice</code>.',
        'The model updates its dictionary and invokes <code>Changed</code> (Observer). It does not know who is listening.',
        'PriceTable and PriceChart both run <code>OnModelChanged</code> and redraw. A third view added tomorrow would redraw too, with no change to the model.',
        'Swap in <code>ReadOnlyController</code> and the same key press is ignored: same view, different policy.'
      ],
      whenUse: [
        'You build a UI with several views of the same data that must stay consistent.',
        'Screens are made of nested panels that you want to treat uniformly (render, resize, enable).',
        'The same view must react differently to input depending on mode or permissions.'
      ],
      whenNot: [
        'One screen, one view, no nesting: a plain form with code-behind is simpler.',
        'Your UI framework already gives you the compound (Razor views, XAML layouts, data binding): use its version instead of rebuilding it.',
        'Input never varies: a controller interface with one implementation is ceremony.'
      ],
      mistakes: [
        '<b>A model that knows its views.</b> Calling <code>chart.Redraw()</code> from the model breaks the Observer half: the model can no longer be reused or tested alone.',
        '<b>Forgetting to unsubscribe.</b> A view that is removed from the tree but still subscribed to <code>Changed</code> keeps living and keeps redrawing: the classic .NET event memory leak.',
        '<b>Logic in the view.</b> If the view decides what <kbd>+</kbd> means, the Strategy half is gone and you cannot swap the policy.',
        '<b>Confusing GoF MVC with ASP.NET Core MVC.</b> On the web, the controller receives the request first and picks a view, and there is no live Observer link. Same name, different compound.'
      ],
      dotnet: [
        '<b>WPF / .NET MAUI</b>: <code>INotifyPropertyChanged</code> is the Observer half; the visual tree of panels and controls is the Composite half; <code>ICommand</code> plays the controller role.',
        '<b>Blazor</b>: components nest (Composite) and re-render when state changes; <code>EventCallback</code> passes input up.',
        '<b>ASP.NET Core MVC</b>: the web variant. Views are a tree of layouts, partials and view components (Composite); there is no Observer, because each request builds the page again.'
      ],
      senior: `<p>A senior developer does not ask "which pattern is this?" but "which part of this changes, and which pattern isolates it?". In a dashboard the data changes (Observer), the layout changes (Composite), and the permissions change (Strategy). Each pattern draws a line around one axis of change. When a new requirement arrives, they first find its axis; if it doesn\u2019t match an existing line, that is the moment to add a pattern, not before.</p>`,
      related: ['observer', 'composite', 'strategy', 'mvc', 'mvvm']
    },
    build: {
      intro: '<p>Add one pattern at a time and watch the roles accumulate on the shared classes. The C# lines that each step adds light up below the diagram.</p>',
      w: 890, h: 610, svg, code,
      steps: [
        { t: '<p><b>Start with the model.</b> <code>Portfolio</code> stores prices and raises an event when one changes. This is the <b>Subject</b> of Observer.</p>', tags: ['model'], k: ['model'] },
        { t: '<p><b>Observer.</b> The abstract <code>View</code> subscribes to <code>Changed</code> in its constructor and redraws in <code>OnModelChanged</code>. The model can now have any number of views without knowing them.</p>', tags: ['view', 'assoc'], k: ['view', 'assoc'] },
        { t: '<p><b>A first leaf.</b> <code>PriceChart</code> is a concrete View. Because it inherits from View, it is automatically an observer.</p>', tags: ['chart'], k: ['chart'] },
        { t: '<p><b>Composite.</b> <code>CompositeView</code> is a View that contains Views. Now <code>View</code> wears a second hat: Component of a tree. A whole dashboard renders with one call.</p>', tags: ['composite', 'agg', 'render'], k: ['composite', 'agg', 'view'] },
        { t: '<p><b>A leaf that delegates.</b> <code>PriceTable</code> is another leaf. It owns a <code>Controller</code> and forwards key presses to it: it becomes the <b>Context</b> of Strategy.</p>', tags: ['table'], k: ['table'] },
        { t: '<p><b>Strategy.</b> <code>IController</code> is the policy for user input. PriceTable only knows this interface.</p>', tags: ['ictl', 'uses'], k: ['ictl', 'uses'] },
        { t: '<p><b>Two policies.</b> <code>EditController</code> changes the model; <code>ReadOnlyController</code> ignores input. Swapping them is one assignment.</p>', tags: ['edit', 'ro'], k: ['edit', 'ro', 'real'] },
        { t: '<p><b>Run it.</b> <code>SetPrice</code> makes both views redraw (Observer), <kbd>+</kbd> goes through the controller (Strategy), and <code>screen.Render()</code> walks the tree (Composite). Three patterns, one design.</p>', tags: ['notify', 'render'], k: ['note'] }
      ]
    },
    quiz: [
      { q: 'In GoF\u2019s analysis of MVC, which pattern connects the model to its views?', options: ['Strategy', 'Observer', 'Composite', 'Mediator'], answer: 1, explain: 'The model is the Subject and the views are Observers; the model notifies without knowing view types.' },
      { q: 'Which pattern lets a dashboard contain panels that contain more views?', options: ['Composite', 'Decorator', 'Observer', 'Builder'], answer: 0, explain: 'Composite: a CompositeView is a View that holds Views.' },
      { q: 'What role does the controller play?', options: ['Subject of Observer', 'Leaf of Composite', 'Strategy used by a view', 'Facade over the model'], answer: 2, explain: 'The view delegates input handling to a replaceable controller: the Strategy pattern.' },
      { q: 'Which class plays two roles in the example?', options: ['Portfolio', 'IController', 'PriceTable', 'ReadOnlyController'], answer: 2, explain: 'PriceTable is a Composite leaf and the Context of Strategy. View is another class with two roles.' },
      { q: 'Look at this code. Which patterns do you see?', code: 'public abstract class Widget\n{\n    protected Widget(Store store) => store.Changed += Redraw;\n    public abstract void Redraw();\n}\npublic sealed class Panel(Store store) : Widget(store)\n{\n    private readonly List<Widget> _items = [];\n    public override void Redraw() { foreach (var w in _items) w.Redraw(); }\n}', options: ['Observer and Composite', 'Strategy and Decorator', 'Observer and Strategy', 'Composite only'], answer: 0, explain: 'Widgets subscribe to the store\u2019s event (Observer), and Panel holds Widgets and forwards Redraw to them (Composite).' },
      { q: 'A removed view keeps redrawing and is never garbage-collected. What went wrong?', options: ['The view holds a strong reference to the controller', 'It never unsubscribed from the model\u2019s event', 'The strategy object was registered as static', 'The model was created as a Singleton'], answer: 1, explain: 'The model\u2019s event still references the view. Unsubscribe (or use weak events) when a view is removed.' },
      { q: 'Why is "the model doesn\u2019t know the views" valuable?', options: ['It makes the model faster', 'The model can be tested and reused without any UI', 'It removes the need for events', 'It lets views write to the model\'s fields directly'], answer: 1, explain: 'The one-way dependency keeps the model stable and UI-free.' }
    ]
  });
})();
