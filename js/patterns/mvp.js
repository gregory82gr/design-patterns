(function () {
  const h = DPS.h;
  const GOOD = 'maria@contoso.com', BAD = 'maria@';

  DPS.registerPattern({
    id: 'mvp',
    name: 'MVP',
    section: 'architectural',
    category: 'Presentation',
    tagline: 'Move all UI logic into a presenter that talks to a passive view through an interface.',
    learn: {
      intro: {
        text: `<p>Model-View-Presenter grew out of MVC in the 1990s (Taligent, then Dolphin Smalltalk) for desktop applications, where widgets already handle their own input. Instead of a controller that picks views, MVP puts a <strong>presenter</strong> between a view and the model, and makes the view as dumb as possible.</p><p>The key move is that the presenter talks to the view <strong>through an interface</strong>, such as <code>ICustomerView</code> with properties like <code>Email</code> and methods like <code>ShowError</code>. The real view (a WinForms form, a web page) implements that interface and forwards user events to the presenter. The presenter holds all the <em>UI logic</em>: what to load, what to validate, what message to show, when to save. Because it only knows the interface, a test can hand it a <strong>fake view</strong> and check the behavior of a whole screen without starting any UI.</p><p>Martin Fowler describes two flavors. In <strong>Passive View</strong> (shown here) the view has no logic at all and the presenter pushes every value into it. In <strong>Supervising Controller</strong> the view uses simple data binding for plain fields, and the presenter handles only the complex cases. MVP is still the natural choice for WinForms and for UI frameworks without strong data binding; where binding is first class (WPF, MAUI) its descendant MVVM usually takes over.</p>`,
        idea: 'Put the screen\u2019s logic in a presenter that drives a passive view through an interface, so the logic can be tested without any UI.',
        how: ['Define a view interface with the values and messages the screen needs, plus events for user actions.', 'Make the real view implement it and only forward events and set/get control values.', 'Write a presenter that receives the view interface and the model; it subscribes to view events and contains the logic.', 'In tests, give the presenter a fake view and assert what it set.'],
        principles: ['Dependency Inversion', 'Humble Object', 'Testability']
      },
      exampleTitle: 'Editing a customer in a WinForms back-office app',
      problem: `<p>A back-office desktop app has an \u201CEdit customer\u201D form. All its logic lives in <code>btnSave_Click</code>: read the text boxes, validate the email, call the database, show a <code>MessageBox</code>. Nobody can unit test it, because the logic only runs inside a real form with a real message loop, and the team now wants to move some screens to Avalonia.</p>`,
      solution: `<p>Introduce <code>ICustomerView</code> (<code>CustomerName</code>, <code>Email</code>, <code>ShowError</code>, <code>ShowSaved</code>, <code>SaveClicked</code>). <code>CustomerForm</code> implements it with one-line members. <code>CustomerPresenter</code> loads the customer from <code>ICustomerRepository</code>, validates on save and tells the view what to show. A test uses <code>FakeCustomerView</code>; a future Avalonia window just implements the same interface.</p>`,
      analogy: 'A puppet show. The puppet (view) has no will of its own; the puppeteer (presenter) decides every movement. You can test the puppeteer\u2019s script with a simple stick figure instead of the real puppet.',
      participants: [
        ['View interface (ICustomerView)', 'What the presenter can read, set and listen to. No UI framework types.'],
        ['Passive view (CustomerForm)', 'Implements the interface with trivial code and raises events for user actions.'],
        ['Presenter (CustomerPresenter)', 'All UI logic: loading, validation, deciding messages, calling the model.'],
        ['Model (Customer, ICustomerRepository)', 'Domain data and persistence.'],
        ['Fake view (FakeCustomerView)', 'A test double that records what the presenter did.']
      ],
      whenUse: [
        'WinForms, Web Forms or other UI toolkits without strong data binding.',
        'Screens with real logic that you want to unit test.',
        'The same screen logic must run behind different UI technologies.'
      ],
      whenNot: [
        'WPF, MAUI, Avalonia or Blazor with good binding: MVVM needs less glue code.',
        'Simple forms with no logic: the interface and presenter add ceremony.',
        'Server-rendered web apps: MVC fits the request/response model better.'
      ],
      dotnet: [
        'WinForms: the form implements the view interface; <code>Program.cs</code> creates the presenter with the form and a repository from DI.',
        'Older ASP.NET Web Forms MVP frameworks (WebFormsMVP) used the same idea.',
        'The <em>Humble Object</em> pattern (Meszaros) is the testing principle behind MVP: keep the hard-to-test part thin.',
        'Test with xUnit and a hand-written fake view, or a mock from NSubstitute/Moq.'
      ],
      pros: ['Screen logic becomes unit testable without UI.', 'Views are thin and replaceable.', 'Clear contract (the view interface) between UI and logic.'],
      cons: ['More code: an interface plus forwarding members for every field.', 'Presenters can grow large for complex screens.', 'Passive View means manual syncing of every value.'],
      related: ['mvc', 'mvvm', 'observer', 'mediator']
    },
    principle: {
      uml: {
        width: 730, height: 330,
        nodes: [
          { id: 'user', x: 20, y: 40, w: 110, kind: 'actor', title: 'User' },
          { id: 'iview', x: 180, y: 20, w: 220, kind: 'interface', stereo: 'interface', title: 'IView', methods: ['+ Value { get; set; }', '+ ShowMessage(text)', '+ event ActionRequested'] },
          { id: 'cview', x: 180, y: 200, w: 220, title: 'ConcreteView', fields: ['controls only'] },
          { id: 'presenter', x: 480, y: 20, w: 220, title: 'Presenter', fields: ['- view: IView', '- model: Model'], methods: ['- OnAction()'] },
          { id: 'model', x: 480, y: 200, w: 220, title: 'Model', fields: ['data + rules'] }
        ],
        edges: [
          { id: 'r', from: 'cview', to: 'iview', type: 'realize' },
          { id: 'p-v', from: 'presenter', to: 'iview', type: 'assoc', label: 'reads / updates' },
          { id: 'v-p', from: 'cview', to: 'presenter', type: 'dep', label: 'raises events', dashed: true, via: [[440, 226], [440, 100]] },
          { id: 'p-m', from: 'presenter', to: 'model', type: 'assoc', label: 'uses' },
          { id: 'u', from: 'user', to: 'cview', type: 'dep', label: 'interacts', via: [[75, 226]] }
        ],
        notes: [{ x: 20, y: 290, w: 690, text: 'Passive View: the view has no logic. The presenter only knows IView, so a fake view replaces it in tests.' }]
      },
      map: [['iview', 'View interface', 'ICustomerView'], ['cview', 'Concrete view', 'CustomerForm (WinForms)'], ['presenter', 'Presenter', 'CustomerPresenter'], ['model', 'Model', 'Customer, ICustomerRepository']]
    },
    labIntro: 'Load customer #7, type an email and press <b>Save</b>. Then switch to <b>Unit test (fake view)</b> and run the same actions: the presenter can\u2019t tell the difference, which is the whole point of MVP.',
    uml: {
      width: 900, height: 290,
      nodes: [
        { id: 'iview', x: 20, y: 20, w: 270, kind: 'interface', stereo: 'interface', title: 'ICustomerView', methods: ['+ string CustomerName { get; set; }', '+ string Email { get; set; }', '+ ShowError(msg), ShowSaved()', '+ event SaveClicked'] },
        { id: 'form', x: 20, y: 200, w: 200, title: 'CustomerForm : Form', fields: ['txtName, txtEmail'] },
        { id: 'fake', x: 240, y: 200, w: 190, title: 'FakeCustomerView', fields: ['+ LastError, Saved'] },
        { id: 'presenter', x: 360, y: 20, w: 260, title: 'CustomerPresenter', fields: ['- view, repo, customer'], methods: ['+ Load(id)', '- OnSave()'] },
        { id: 'repo', x: 680, y: 20, w: 200, kind: 'interface', stereo: 'interface', title: 'ICustomerRepository', methods: ['+ Get(id)', '+ Save(c)'] },
        { id: 'customer', x: 680, y: 200, w: 200, title: 'Customer', fields: ['Name, Email'], methods: ['+ ChangeEmail(e)'] }
      ],
      edges: [
        { id: 'r-form', from: 'form', to: 'iview', type: 'realize', via: [[120, 165], [155, 165]] },
        { id: 'r-fake', from: 'fake', to: 'iview', type: 'realize', via: [[335, 165], [155, 165]] },
        { id: 'e-view', from: 'presenter', to: 'iview', type: 'assoc', label: 'view' },
        { id: 'e-repo', from: 'presenter', to: 'repo', type: 'assoc', label: 'repo' },
        { id: 'e-cust', from: 'repo', to: 'customer', type: 'dep', label: 'loads / saves' }
      ]
    },
    umlHighlight: st => ({ dim: [st.mode === 'fake' ? 'form' : 'fake'] }),
    initState: () => ({ mode: 'form', typed: 'good', loaded: false, vName: '', vEmail: '', email: 'maria@old-mail.com', error: '', saves: 0, status: '' }),
    layoutStates: [{ loaded: true, vName: 'Maria Papadopoulou', vEmail: BAD, error: 'Please enter a valid email.', mode: 'fake' }],
    code: st => `
// The contract between presenter and view: no WinForms types here
public interface ICustomerView // @iview
{
    string CustomerName { get; set; } // @iview
    string Email { get; set; } // @iview
    void ShowError(string message); // @iview-err
    void ShowSaved(); // @iview-ok
    event EventHandler SaveClicked; // @iview-evt
}

// Model
public sealed class Customer(int id, string name, string email) // @model
{
    public int Id { get; } = id; // @model
    public string Name { get; private set; } = name; // @model
    public string Email { get; private set; } = email; // @model
    public void ChangeEmail(string e) => Email = e; // @model
}
public interface ICustomerRepository { Customer Get(int id); void Save(Customer c); } // @repo

// Presenter: the screen's logic, testable without UI
public sealed class CustomerPresenter // @pres
{
    private readonly ICustomerView _view; // @pres
    private readonly ICustomerRepository _repo; // @pres
    private Customer _customer = null!; // @pres

    public CustomerPresenter(ICustomerView view, ICustomerRepository repo) // @pres-ctor
    {
        (_view, _repo) = (view, repo); // @pres-ctor
        _view.SaveClicked += (_, _) => OnSave(); // listen to the view // @pres-ctor
    }

    public void Load(int id) // @load
    {
        _customer = _repo.Get(id); // @load-get
        _view.CustomerName = _customer.Name; // push values into the passive view // @load-set
        _view.Email = _customer.Email; // @load-set
    }

    private void OnSave() // @save
    {
        if (!MailAddress.TryCreate(_view.Email, out _)) // read from the view // @save-read
        { _view.ShowError("Please enter a valid email."); return; } // @save-invalid
        _customer.ChangeEmail(_view.Email); // @save-model
        _repo.Save(_customer); // @save-repo
        _view.ShowSaved(); // @save-ok
    }
}

// Passive view (WinForms): only forwards and displays // @form
public partial class CustomerForm : Form, ICustomerView // @form
{
    public string CustomerName { get => txtName.Text; set => txtName.Text = value; } // @form
    public string Email { get => txtEmail.Text; set => txtEmail.Text = value; } // @form
    public void ShowError(string m) => errorProvider.SetError(txtEmail, m); // @form-err
    public void ShowSaved() => statusLabel.Text = "Saved \u2713"; // @form-ok
    public event EventHandler? SaveClicked; // @form
    private void btnSave_Click(object? s, EventArgs e) => SaveClicked?.Invoke(this, e); // @form-click
}

// Unit test: a fake view, no window, no message loop
public sealed class FakeCustomerView : ICustomerView // @fake
{
    public string CustomerName { get; set; } = ""; // @fake
    public string Email { get; set; } = ""; // @fake
    public string? LastError; public bool Saved; // @fake
    public void ShowError(string m) => LastError = m; // @fake-err
    public void ShowSaved() => Saved = true; // @fake-ok
    public event EventHandler? SaveClicked; // @fake
    public void ClickSave() => SaveClicked?.Invoke(this, EventArgs.Empty); // @fake-click
}

[Fact] // @test
public void Invalid_email_shows_error_and_is_not_saved() // @test
{
    var view = new FakeCustomerView(); var repo = new InMemoryCustomerRepository(); // @test
    new CustomerPresenter(view, repo).Load(7); // @test-load
    view.Email = "${BAD}"; view.ClickSave(); // @test-act
    Assert.Equal("Please enter a valid email.", view.LastError); // @test-assert
    Assert.Equal(0, repo.SaveCount); // @test-assert
}`,
    runtime: st => {
      const fake = st.mode === 'fake';
      return {
        width: 790, height: 240,
        objects: [
          { id: 'user', x: 10, y: 40, w: 150, label: fake ? ': xUnit test' : ': User', sub: fake ? 'drives the fake' : 'types, clicks', round: true },
          { id: 'view', x: 200, y: 40, w: 220, label: fake ? ': FakeCustomerView' : ': CustomerForm', sub: st.loaded ? (st.error ? 'error: invalid email' : st.status || st.vEmail) : 'empty', cls: st.error ? 'err' : st.status ? 'active' : '' },
          { id: 'presenter', x: 470, y: 40, w: 220, label: ': CustomerPresenter', sub: 'UI logic, no WinForms', cls: 'core' },
          { id: 'customer', x: 200, y: 165, w: 220, label: ': Customer #7', sub: st.email },
          { id: 'repo', x: 470, y: 165, w: 220, label: fake ? ': InMemoryRepository' : ': SqlCustomerRepository', sub: `saves: ${st.saves}` }
        ],
        links: [
          { id: 'l-user', from: 'user', to: 'view', type: 'dep' },
          { id: 'l-view', from: 'presenter', to: 'view', type: 'assoc' },
          { id: 'l-repo', from: 'presenter', to: 'repo', type: 'assoc' },
          { id: 'l-cust', from: 'repo', to: 'customer', type: 'dep' }
        ],
        frames: [
          { x: 190, y: 12, w: 240, h: 85, label: 'View' },
          { x: 460, y: 12, w: 240, h: 85, label: 'Presenter' },
          { x: 190, y: 137, w: 510, h: 85, label: 'Model' }
        ]
      };
    },
    controls: api => {
      const mode = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'View implementation' },
        ...[['form', 'WinForms form'], ['fake', 'Unit test (fake view)']].map(([k, l]) => h('button', { class: 'seg-btn', 'data-g': 'mode', 'data-k': k, role: 'radio', onclick: () => api.run(s => { s.mode = k; s.loaded = false; s.vName = ''; s.vEmail = ''; s.error = ''; s.status = ''; s.saves = 0; s.email = 'maria@old-mail.com'; }) }, l)));
      const typed = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Email typed' },
        ...[['good', GOOD], ['bad', BAD]].map(([k, l]) => h('button', { class: 'seg-btn', 'data-g': 'typed', 'data-k': k, role: 'radio', onclick: () => api.run(s => { s.typed = k; }) }, l)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'View'), mode),
        h('div', { class: 'ctl' }, h('span', null, 'Email typed'), typed),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn', onclick: () => api.run('load') }, 'Load customer #7'),
          h('button', { class: 'btn btn-primary', onclick: () => api.run('save') }, 'Save')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st[b.dataset.g]; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      load: st => {
        const fake = st.mode === 'fake';
        return [
          { text: fake ? 'The test creates a <code>FakeCustomerView</code> and an in-memory repository, then builds the presenter with them. The presenter subscribes to <code>SaveClicked</code>.' : '<code>Program.cs</code> creates the form, then <code>new CustomerPresenter(form, repo)</code>. The presenter subscribes to the form\u2019s <code>SaveClicked</code> event.',
            lines: fake ? ['test', 'pres-ctor'] : ['pres-ctor'], uml: { nodes: ['presenter', 'iview', fake ? 'fake' : 'form'], edges: ['e-view', fake ? 'r-fake' : 'r-form'] }, rt: { objects: ['presenter', 'view'], links: ['l-view'] },
            msg: { from: 'presenter', to: 'view', label: 'SaveClicked += OnSave' }, after: x => { x.error = ''; x.status = ''; } },
          { text: '<code>Load(7)</code>: the presenter asks the model for customer 7.', lines: fake ? ['test-load', 'load', 'load-get'] : ['load', 'load-get'],
            uml: { nodes: ['presenter', 'repo', 'customer'], edges: ['e-repo', 'e-cust'] }, rt: { objects: ['presenter', 'repo', 'customer'], links: ['l-repo', 'l-cust'] }, msg: { from: 'presenter', to: 'repo', label: 'Get(7)' } },
          { text: 'The presenter <b>pushes</b> values into the view through the interface. The view does not pull anything or know the model exists (Passive View).',
            lines: ['load-set'], uml: { nodes: ['presenter', 'iview'], edges: ['e-view'] }, rt: { objects: ['presenter', 'view'], links: ['l-view'] }, msg: { from: 'presenter', to: 'view', label: 'Email = "maria@old-mail.com"' },
            after: x => { x.loaded = true; x.vName = 'Maria Papadopoulou'; x.vEmail = x.email; }, log: `Loaded customer #7 into the ${fake ? 'fake view' : 'form'}` }
        ];
      },
      save: st => {
        const fake = st.mode === 'fake';
        if (!st.loaded) return [{ text: 'Load the customer first: the presenter has nothing to save yet.', lines: [], log: { text: 'Load customer #7 first', kind: 'warn' } }];
        const email = st.typed === 'good' ? GOOD : BAD;
        const valid = st.typed === 'good';
        const steps = [
          { text: fake ? `The test sets <code>view.Email = "${email}"</code> and calls <code>view.ClickSave()</code>, exactly what a user would do on the form.` : `The user types <code>${email}</code> and clicks Save. <code>btnSave_Click</code> contains one line: raise <code>SaveClicked</code>.`,
            lines: fake ? ['test-act', 'fake-click'] : ['form-click'], uml: { nodes: [fake ? 'fake' : 'form'] }, rt: { objects: ['user', 'view'], links: ['l-user'] },
            msg: { from: 'user', to: 'view', label: fake ? 'ClickSave()' : 'click Save' }, after: x => { x.vEmail = email; x.error = ''; x.status = ''; } },
          { text: 'The view raises the event; the presenter\u2019s <code>OnSave</code> runs. The view made no decision.', lines: ['iview-evt', 'save'], uml: { nodes: ['iview', 'presenter'], edges: ['e-view'] },
            rt: { objects: ['view', 'presenter'], links: ['l-view'] }, msg: { from: 'view', to: 'presenter', label: 'SaveClicked' } },
          { text: `The presenter reads <code>_view.Email</code> through the interface and validates it: <b>${valid ? 'valid' : 'invalid'}</b>.`, lines: ['save-read'], uml: { nodes: ['presenter', 'iview'], edges: ['e-view'] },
            rt: { objects: ['presenter', 'view'], links: ['l-view'] }, msg: { kind: 'return', from: 'view', to: 'presenter', label: `"${email}"` } }
        ];
        if (!valid) {
          steps.push({ text: `The presenter tells the view to show an error and stops. ${fake ? 'The fake simply records it in <code>LastError</code>, and the test\u2019s asserts pass: error shown, nothing saved.' : 'The form shows it with an <code>ErrorProvider</code> icon next to the email box.'}`,
            lines: fake ? ['save-invalid', 'fake-err', 'test-assert'] : ['save-invalid', 'form-err'], uml: { nodes: ['presenter', fake ? 'fake' : 'form'] }, rt: { objects: ['presenter', 'view'], links: ['l-view'] },
            msg: { kind: 'err', from: 'presenter', to: 'view', label: 'ShowError(...)' }, after: x => { x.error = 'Please enter a valid email.'; },
            log: { text: fake ? '\u2713 Test passed: LastError = "Please enter a valid email.", SaveCount = 0 (ran in 2 ms, no UI)' : 'Form shows: Please enter a valid email.', kind: fake ? 'ok' : 'warn' } });
          return steps;
        }
        steps.push(
          { text: 'Valid. The presenter updates the model and saves it through the repository.', lines: ['save-model', 'save-repo'], uml: { nodes: ['presenter', 'repo', 'customer'], edges: ['e-repo', 'e-cust'] },
            rt: { objects: ['presenter', 'repo', 'customer'], links: ['l-repo', 'l-cust'] }, msg: { from: 'presenter', to: 'repo', label: 'Save(customer)' }, after: x => { x.email = email; x.saves++; } },
          { text: `Finally the presenter tells the view to confirm. ${fake ? 'The fake sets <code>Saved = true</code>, which a test can assert.' : 'The form shows \u201CSaved \u2713\u201D in its status bar.'}`, lines: fake ? ['save-ok', 'fake-ok'] : ['save-ok', 'form-ok'],
            uml: { nodes: ['presenter', fake ? 'fake' : 'form'] }, rt: { objects: ['presenter', 'view'], links: ['l-view'] }, msg: { from: 'presenter', to: 'view', label: 'ShowSaved()' },
            after: x => { x.status = 'Saved \u2713'; }, log: { text: `Saved customer #7 with ${email} (${fake ? 'fake view: Saved = true' : 'form shows Saved \u2713'})`, kind: 'ok' } }
        );
        return steps;
      }
    },
    quiz: [
      { q: 'How does the presenter talk to the view in MVP?', options: ['Through the concrete form class', 'Through a view interface such as ICustomerView', 'Through events that the model raises', 'Through shared static properties on the form'], answer: 1, explain: 'Depending on an interface is what lets a fake view replace the real one.' },
      { q: 'In Passive View, where does the validation logic live?', options: ['In the form\u2019s click handler', 'In the presenter', 'In the XAML', 'In the view interface'], answer: 1, explain: 'The view only forwards events and displays what the presenter tells it.' },
      { q: 'What is the main benefit of MVP over code-behind?', options: ['Fewer files and classes per screen', 'Screen logic can be unit tested with a fake view', 'Faster rendering of the form on screen', 'No need for a separate model'], answer: 1, explain: 'The Humble Object idea: keep the hard-to-test UI thin.' },
      { q: 'What distinguishes Supervising Controller from Passive View?', options: ['The presenter binds simple data; the view handles complex logic', 'The view binds simple data; the presenter handles complex logic', 'The view calls the model directly for every action', 'The presenter is replaced by a view model'], answer: 1, explain: 'Supervising Controller lets binding handle trivial syncing.' },
      { q: 'Why did MVVM replace MVP in WPF and MAUI?', options: ['MVP was deprecated by Microsoft in .NET Core', 'Data binding removes most manual view syncing', 'Presenters cannot be unit tested', 'MVVM does not need a model'], answer: 1, explain: 'With first-class binding, the view model exposes properties and the framework syncs them.' }
    ]
  });
})();
