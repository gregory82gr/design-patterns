(function () {
  const { S, G, rcls, legend, line, poly, note, small } = DPS.uk;

  const svg =
    legend(20, 24, [['blue', 'Abstract Factory'], ['violet', 'Factory Method'], ['green', 'Prototype'], ['amber', 'Singleton']]) +
    S(0, rcls('iface', 300, 45, 280, 'IWidgetFactory', [['blue', 'Abstract Factory: Abstract factory']], null, ['+ CreateButton(label) : Button', '+ CreateTextBox(text) : TextBox']) +
      rcls('widget', 330, 620, 260, 'Widget', [['green', 'Prototype: Prototype']], ['+ Background, Foreground'], ['+ Clone() : Widget', '~+ Draw() : string'], { abstract: true }) +
      rcls('button', 60, 790, 190, 'Button', [['blue', 'Abstract Factory: Product']], ['+ Label : string'], null) +
      rcls('textbox', 360, 790, 200, 'TextBox', [['blue', 'Abstract Factory: Product']], ['+ Placeholder : string'], null) +
      rcls('rounded', 60, 900, 190, 'RoundedButton', [['blue', 'Product (light family)']], null, null) +
      G('pgen', poly([[155, 790], [155, 765], [460, 765]], { end: 'none' }) + line(460, 790, 460, 730, { end: 'tri' }) + line(155, 900, 155, 860, { end: 'tri' }))) +
    S(1, rcls('base', 280, 190, 320, 'WidgetFactory', [['blue', 'Abstract Factory: Abstract factory'], ['violet', 'Factory Method: Creator']], null, ['+ CreateButton(label)', '+ CreateTextBox(text)', '~# MakeButton() : Button', '~# MakeTextBox() : TextBox'], { abstract: true }) +
      G('impl', line(440, 190, 440, 131, { end: 'tri', dash: true }))) +
    S(2, rcls('light', 20, 400, 250, 'LightWidgets', [['blue', 'AF: Concrete factory'], ['violet', 'FM: Concrete creator'], ['amber', 'Singleton']], ['_+ Instance : LightWidgets'], ['# MakeButton()', '# MakeTextBox()']) +
      rcls('dark', 300, 400, 250, 'DarkWidgets', [['blue', 'AF: Concrete factory'], ['violet', 'FM: Concrete creator'], ['amber', 'Singleton']], ['_+ Instance : DarkWidgets'], ['# MakeButton()', '# MakeTextBox()']) +
      G('gen', poly([[145, 400], [145, 370], [425, 370]], { end: 'none' }) + poly([[425, 400], [425, 370]], { end: 'none' }) + line(440, 370, 440, 322, { end: 'tri' })) +
      G('creates', line(100, 538, 100, 790, { end: 'open', dash: true }) + small(108, 700, '\u00ABcreates\u00BB', 'start') + line(390, 538, 390, 620, { end: 'open', dash: true }) + small(398, 590, '\u00ABcreates\u00BB', 'start'))) +
    S(3, rcls('proto', 580, 400, 290, 'PrototypeWidgets', [['blue', 'AF: Concrete factory'], ['violet', 'FM: Concrete creator'], ['green', 'Prototype: Client']], ['- buttonPrototype : Button', '- textBoxPrototype : TextBox'], ['# MakeButton()   => clone', '# MakeTextBox()  => clone']) +
      G('gen', poly([[725, 400], [725, 370], [425, 370]], { end: 'none' })) +
      G('clones', poly([[725, 554], [725, 675], [590, 675]], { end: 'open', dash: true }) + small(733, 620, '\u00ABclones\u00BB', 'start'))) +
    S(4, note('note', 620, 790, 255, 'One interface, three ways to fill it:\nsubclasses with factory methods\n(Light, Dark), or prototypes chosen\nat runtime (high contrast). The\nsubclass factories live once each.'));

  const code = `// Program.cs
Render(LightWidgets.Instance); // @light
Render(DarkWidgets.Instance); // @dark

// A theme assembled at runtime, e.g. from user settings: no new subclass. // @proto
var highContrast = new PrototypeWidgets( // @proto
    new Button("black", "yellow"), // @proto
    new TextBox("black", "yellow", border: 3)); // @proto
Render(highContrast); // @proto

Console.WriteLine(ReferenceEquals(LightWidgets.Instance, LightWidgets.Instance)); // True // @single

static void Render(IWidgetFactory factory) // the client only knows the interface // @iface
{
    Widget[] form = [factory.CreateButton("OK"), factory.CreateTextBox("Your name")]; // @iface
    foreach (var widget in form) Console.WriteLine(widget.Draw()); // @iface
}

// ---- Abstract Factory ----
public interface IWidgetFactory // @iface
{
    Button CreateButton(string label); // @iface
    TextBox CreateTextBox(string placeholder); // @iface
}

// ---- ...implemented with Factory Methods ----
public abstract class WidgetFactory : IWidgetFactory // @base
{
    public Button CreateButton(string label) // @base
    {
        var button = MakeButton();          // which class? the subclass decides // @base,fm
        button.Label = label; // @base
        return button; // @base
    }
    public TextBox CreateTextBox(string placeholder) // @base
    {
        var box = MakeTextBox(); // @base,fm
        box.Placeholder = placeholder; // @base
        return box; // @base
    }
    protected abstract Button MakeButton();   // factory method // @fm
    protected abstract TextBox MakeTextBox(); // factory method // @fm
}

// ---- Concrete factories, each a Singleton ----
public sealed class LightWidgets : WidgetFactory // @light
{
    public static LightWidgets Instance { get; } = new(); // @light,single
    private LightWidgets() { } // @single
    protected override Button MakeButton() => new RoundedButton("white", "black"); // @light
    protected override TextBox MakeTextBox() => new TextBox("white", "black", border: 1); // @light
}

public sealed class DarkWidgets : WidgetFactory // @dark
{
    public static DarkWidgets Instance { get; } = new(); // @dark,single
    private DarkWidgets() { } // @single
    protected override Button MakeButton() => new Button("#222", "white"); // @dark
    protected override TextBox MakeTextBox() => new TextBox("#222", "white", border: 0); // @dark
}

// ---- ...or implemented with Prototypes ----
public sealed class PrototypeWidgets(Button buttonPrototype, TextBox textBoxPrototype) : WidgetFactory // @proto
{
    protected override Button MakeButton() => (Button)buttonPrototype.Clone(); // @proto,clone
    protected override TextBox MakeTextBox() => (TextBox)textBoxPrototype.Clone(); // @proto,clone
}

// ---- Products, cloneable ----
public abstract class Widget(string background, string foreground) // @widget
{
    public string Background { get; } = background; // @widget
    public string Foreground { get; } = foreground; // @widget
    public Widget Clone() => (Widget)MemberwiseClone(); // shallow copy: enough for strings // @widget,clone
    public abstract string Draw(); // @widget
}

public class Button(string background, string foreground) : Widget(background, foreground) // @widget
{
    public string Label { get; set; } = ""; // @widget
    public override string Draw() => $"[ {Label} ] on {Background}"; // @widget
}

public sealed class RoundedButton(string background, string foreground) : Button(background, foreground) // @widget
{
    public override string Draw() => $"( {Label} ) on {Background}"; // @widget
}

public sealed class TextBox(string background, string foreground, int border) : Widget(background, foreground) // @widget
{
    public string Placeholder { get; set; } = ""; // @widget
    public int Border { get; } = border; // @widget
    public override string Draw() => $"|{Placeholder}| border {Border}px on {Background}"; // @widget
}`;

  const parts = {
    iface: ['IWidgetFactory', 'The <b>Abstract Factory</b>: one method per product of the family. The client renders a whole form through it and never names a concrete widget class.'],
    base: ['WidgetFactory', 'Where two patterns meet. As an <b>abstract factory</b> it implements the public creation methods; as a <b>Factory Method creator</b> it leaves one step, <em>which class to instantiate</em>, to subclasses: <code>MakeButton</code>, <code>MakeTextBox</code>.'],
    impl: ['Realization', 'The base class implements the interface; clients still depend only on the interface.'],
    light: ['LightWidgets', 'Three roles: a concrete factory (light family), a concrete creator (overrides the factory methods), and a <b>Singleton</b> (one static <code>Instance</code>, private constructor).'],
    dark: ['DarkWidgets', 'The dark family. Same structure, different products.'],
    gen: ['Inheritance', 'All concrete factories share the creation flow of WidgetFactory.'],
    creates: ['creates', 'Subclass factories create their products with <code>new</code>: the factory method is the only place that names a concrete class.'],
    proto: ['PrototypeWidgets', 'The GoF alternative: instead of one subclass per family, the factory is <em>configured</em> with prototype objects and clones them. A new theme is data, not code.'],
    clones: ['clones', 'MakeButton returns a copy of the stored prototype, so each form gets its own button.'],
    widget: ['Widget', 'The <b>Prototype</b>: every widget can copy itself. <code>MemberwiseClone</code> is a shallow copy, fine for strings and numbers; deep-copy any mutable references.'],
    button: ['Button', 'A product. Families differ by subclass (RoundedButton) or by data (colors).'],
    textbox: ['TextBox', 'The second product of each family.'],
    rounded: ['RoundedButton', 'Only the light family uses rounded buttons: the kind of difference Abstract Factory keeps consistent.'],
    pgen: ['Product hierarchy', 'Buttons and text boxes are widgets, so all of them are cloneable.'],
    note: ['The point', 'GoF: "Abstract Factory classes are often implemented with factory methods, but they can also be implemented using Prototype. A concrete factory is often a singleton." This page draws that sentence.']
  };

  DPS.figures['combo-factories'] = [{ title: 'One family interface, three ways to implement it', w: 890, h: 960, svg: svg.replace(/data-s="\d+"/g, ''), parts,
    caption: 'The creational patterns are rarely alone. Abstract Factory defines what a family contains; Factory Method or Prototype decide how each product is made; Singleton makes sure each factory exists once.' }];

  DPS.registerPattern({
    id: 'combo-factories', kind: 'combo', name: 'Abstract Factory + Factory Method + Prototype + Singleton', section: 'gof', category: 'Combination',
    tagline: 'How the creational patterns are built out of each other.',
    combo: [
      { id: 'abstract-factory', c: 'blue', job: 'Guarantees that a form gets widgets from one consistent family.' },
      { id: 'factory-method', c: 'violet', job: 'Implements each Create method: subclasses choose the concrete class.' },
      { id: 'prototype', c: 'green', job: 'The alternative implementation: clone configured examples instead of subclassing.' },
      { id: 'singleton', c: 'amber', job: 'One instance per concrete factory, since factories hold no per-use state.' }
    ],
    learn: {
      intro: {
        text: `<p>The GoF catalogue presents the creational patterns one by one, but their own "Implementation" sections keep pointing at each other. <strong>Abstract Factory</strong> says what a family of products is (a button and a text box that look alike). It doesn\u2019t say how a factory actually makes them. The book gives two answers: with <strong>Factory Methods</strong> (one subclass per family) or with <strong>Prototypes</strong> (clone configured examples). And because a factory holds no per-request state, each concrete factory is often a <strong>Singleton</strong>.</p>
<p>The scenario: a UI toolkit with light and dark themes, plus a high-contrast theme assembled at runtime from accessibility settings.</p>`,
        idea: 'Abstract Factory is the interface; Factory Method and Prototype are two ways to implement it; Singleton is how many of each you keep.',
        why: [
          '<b>Abstract Factory alone</b> fixes the interface but leaves every concrete factory to repeat the same creation flow (create, set label, return).',
          '<b>Factory Method</b> removes that repetition: the base class keeps the flow, subclasses only answer "which class?". But every new theme still needs a new subclass.',
          '<b>Prototype</b> removes the subclasses: a theme becomes a set of example objects, which can come from configuration.',
          '<b>Singleton</b> stops the program from creating a new factory object every time a form is rendered.'
        ]
      },
      roles: [
        ['IWidgetFactory', [['abstract-factory', 'Abstract factory']], 'Create a button, create a text box.'],
        ['WidgetFactory', [['abstract-factory', 'Abstract factory (base)'], ['factory-method', 'Creator']], 'The shared creation flow, with abstract factory methods.'],
        ['LightWidgets, DarkWidgets', [['abstract-factory', 'Concrete factory'], ['factory-method', 'Concrete creator'], ['singleton', 'Singleton']], 'One subclass per family, one instance each.'],
        ['PrototypeWidgets', [['abstract-factory', 'Concrete factory'], ['factory-method', 'Concrete creator'], ['prototype', 'Client']], 'Clones the widgets it was configured with.'],
        ['Widget', [['prototype', 'Prototype']], 'Every widget can <code>Clone()</code> itself.'],
        ['Button, RoundedButton, TextBox', [['abstract-factory', 'Product']], 'The members of each family.']
      ],
      interplay: `<p>Look at <code>WidgetFactory.CreateButton</code>: it is the Abstract Factory\u2019s method, but its body is a <em>Template</em> with one hole, <code>MakeButton()</code>, which is the Factory Method. So the client calls the abstract factory, the abstract factory calls the factory method, and the subclass answers. Three levels, each with one job.</p>
<p><code>PrototypeWidgets</code> fills the same hole differently: it clones. Because it is still a <code>WidgetFactory</code>, the client cannot tell the difference. That is the payoff of building patterns on interfaces: implementations can be swapped even across patterns.</p>
<p>The <strong>Singleton</strong> is the most debated part. The classic version (<code>static Instance</code>) is shown here because it is what GoF describe. In an ASP.NET Core app you would rather register <code>services.AddSingleton&lt;IWidgetFactory, LightWidgets&gt;()</code>: the container guarantees one instance, and tests can still pass a fake.</p>`,
      flowTitle: 'Rendering a form with the high-contrast theme',
      flow: [
        'Settings say "high contrast", so the app builds a <code>PrototypeWidgets</code> with a black/yellow button and a thick-bordered text box.',
        '<code>Render</code> calls <code>factory.CreateButton("OK")</code>: the interface method.',
        'WidgetFactory\u2019s implementation calls <code>MakeButton()</code>; PrototypeWidgets answers with a clone of its stored button.',
        'The base sets the label on the copy and returns it. The prototype itself is untouched, ready for the next form.',
        'Light and dark themes follow the same path, but their <code>MakeButton</code> uses <code>new</code>.'
      ],
      whenUse: [
        'Products must come in consistent families (theme, database provider, platform), and the client must not mix them.',
        'Some families are known at compile time (subclasses) and others are built at runtime (prototypes).',
        'Factories are stateless and shared across the app.'
      ],
      whenNot: [
        'There is one family: a few <code>new</code> calls or a static factory method are enough.',
        'Products are configured, not subclassed: a factory that reads options (Options pattern) beats a class hierarchy.',
        'You use dependency injection already: let the container create and share the factory instead of a hand-written Singleton.'
      ],
      mistakes: [
        '<b>Shallow clones of mutable state.</b> <code>MemberwiseClone</code> copies references: two buttons sharing one <code>List&lt;string&gt;</code> of CSS classes will change together.',
        '<b>Returning the prototype itself.</b> Forgetting <code>Clone()</code> makes every form share one button object.',
        '<b>Singleton with state.</b> A factory that caches "the last created button" becomes a hidden global and breaks under concurrency.',
        '<b>A factory method that is public.</b> Then clients bypass the creation flow. Keep it <code>protected</code>.'
      ],
      dotnet: [
        '<b>ADO.NET</b>: <code>DbProviderFactory</code> (SqlClientFactory, NpgsqlFactory) is an Abstract Factory for connections, commands and parameters, and each provider exposes a static <code>Instance</code>: a Singleton.',
        '<b>IHttpClientFactory</b> creates configured <code>HttpClient</code>s and is registered as a singleton.',
        '<b>DI containers</b> are generalized factories: <code>AddSingleton</code>, <code>AddScoped</code> and <code>AddTransient</code> decide the lifetime pattern for you.',
        '<code>ICloneable</code> exists but is discouraged (it doesn\u2019t say deep or shallow); records with <code>with</code> are the modern prototype.'
      ],
      senior: `<p>A senior developer treats these four as a toolbox for one question: "who decides which concrete class, and when?". Compile time: Factory Method. Configuration time: Prototype, or an options object. Startup: the DI container. Lifetime: Singleton or a container scope. They rarely hand-write a Singleton any more, but they recognize it inside every <code>static Instance</code> and every <code>AddSingleton</code>.</p>`,
      related: ['abstract-factory', 'factory-method', 'prototype', 'singleton', 'template-method']
    },
    build: {
      intro: '<p>Start from the family interface and its products, then implement it twice: once with factory methods and once with prototypes.</p>',
      w: 890, h: 960, svg, code,
      steps: [
        { t: '<p><b>The family.</b> <code>IWidgetFactory</code> creates a button and a text box; the client\u2019s <code>Render</code> only knows this interface. The products are Widgets.</p>', tags: ['iface', 'widget'], k: ['iface', 'widget', 'button', 'textbox'] },
        { t: '<p><b>Factory Method inside Abstract Factory.</b> <code>WidgetFactory</code> implements the creation flow once and leaves two protected abstract factory methods.</p>', tags: ['base', 'fm'], k: ['base', 'impl'] },
        { t: '<p><b>Concrete families, as Singletons.</b> LightWidgets and DarkWidgets override the factory methods. A private constructor and a static <code>Instance</code> make each exist once.</p>', tags: ['light', 'dark', 'single'], k: ['light', 'dark', 'gen', 'creates'] },
        { t: '<p><b>Prototype instead of subclasses.</b> PrototypeWidgets fills the same holes by cloning configured examples. A new theme needs no new class.</p>', tags: ['proto', 'clone'], k: ['proto', 'clones', 'widget'] },
        { t: '<p><b>Run it.</b> Three themes, one client. <code>ReferenceEquals</code> confirms the singleton.</p>', tags: ['iface', 'single'], k: ['note'] }
      ]
    },
    quiz: [
      { q: 'In WidgetFactory, what is MakeButton()?', options: ['A Builder step that the widget director calls in order', 'A Factory Method used to implement the Abstract Factory', 'A Prototype that clones a button', 'A Template Method hook'], answer: 1, explain: 'The abstract factory\u2019s CreateButton delegates the choice of class to a protected factory method.' },
      { q: 'What does PrototypeWidgets avoid?', options: ['One clone per widget instance', 'One subclass per theme', 'The need for a widget interface', 'Passing the factory to the client'], answer: 1, explain: 'A theme becomes a set of configured prototypes instead of a new class.' },
      { q: 'Why can concrete factories safely be singletons?', options: ['Their methods are static', 'They hold no per-use state', 'Abstract Factory requires one instance', 'They create each product only once'], answer: 1, explain: 'A stateless object can be shared by everyone.' },
      { q: 'Two forms share the same TextBox object. What is the likely bug?', options: ['The prototype was returned instead of a clone', 'The factory was registered as transient', 'The TextBox class is sealed', 'The two forms use different factories'], answer: 0, explain: 'MakeTextBox must return prototype.Clone(), not the prototype.' },
      { q: 'Which patterns are in this .NET code?', code: 'DbProviderFactory f = SqlClientFactory.Instance;\nusing var conn = f.CreateConnection();\nusing var cmd = f.CreateCommand();', options: ['Abstract Factory and Singleton', 'Builder and Prototype (cloned connections)', 'Factory Method and Proxy', 'Prototype and Singleton'], answer: 0, explain: 'DbProviderFactory creates a family of ADO.NET objects; SqlClientFactory.Instance is the single provider instance.' },
      { q: 'In a modern ASP.NET Core app, what usually replaces a hand-written Singleton?', options: ['A static class with static members and a lock', 'services.AddSingleton<...>() in the DI container', 'A [ThreadStatic] field', 'A static readonly field in Program'], answer: 1, explain: 'The container guarantees one instance and keeps it replaceable in tests.' }
    ]
  });
})();
