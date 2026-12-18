DPS.patterns.mvp.without = {
  title: 'Without the pattern',
  intro: `<p>The default in WinForms is <strong>code-behind</strong>: double-click a button and write the logic in the generated event handler. Loading, validation, database calls and message boxes all end up inside the form class. It works, but that logic can only run inside a live window, so it can\u2019t be unit tested or reused with another UI.</p>`,
  naive: {
    label: 'Code-behind: logic inside the form',
    code: `
public partial class CustomerForm : Form // @form
{
    private readonly AppDbContext _db = new(); // @db

    private void CustomerForm_Load(object? s, EventArgs e) // @load
    {
        var c = _db.Customers.Find(7)!; // @load
        txtName.Text = c.Name; txtEmail.Text = c.Email; // @load
    }

    private void btnSave_Click(object? s, EventArgs e) // @save
    {
        if (!MailAddress.TryCreate(txtEmail.Text, out _)) // UI logic // @rule
        { MessageBox.Show("Please enter a valid email."); return; } // blocks a test! // @msgbox
        var c = _db.Customers.Find(7)!; // @persist
        c.Email = txtEmail.Text; _db.SaveChanges(); // @persist
        statusLabel.Text = "Saved"; // @save
    }
}`,
    uml: { width: 560, height: 190, nodes: [
      { id: 'form', x: 20, y: 20, w: 260, title: 'CustomerForm : Form', fields: ['controls', 'validation rules', 'AppDbContext'], methods: ['btnSave_Click(...)'] },
      { id: 'db', x: 380, y: 40, w: 150, title: 'AppDbContext' },
      { id: 'avalonia', x: 355, y: 120, w: 195, opt: true, title: 'CustomerWindow (copy)' }
    ], edges: [
      { id: 'e1', from: 'form', to: 'db', type: 'assoc' },
      { id: 'e2', from: 'avalonia', to: 'db', type: 'assoc', via: [[455, 100]] }
    ] }
  },
  pattern: {
    label: 'MVP: passive view + presenter',
    code: `
public interface ICustomerView { string Email { get; set; } void ShowError(string m); event EventHandler SaveClicked; } // @iview
public sealed class CustomerPresenter(ICustomerView view, ICustomerRepository repo) { /* Load, OnSave */ } // @pres
public partial class CustomerForm : Form, ICustomerView { /* one-line members */ } // @form
public sealed class FakeCustomerView : ICustomerView { /* records calls for tests */ } // @fake`,
    uml: { width: 600, height: 220, nodes: [
      { id: 'iview', x: 200, y: 20, w: 170, kind: 'interface', stereo: 'interface', title: 'ICustomerView' },
      { id: 'pres', x: 420, y: 20, w: 165, title: 'CustomerPresenter' },
      { id: 'form', x: 20, y: 150, w: 170, title: 'CustomerForm' },
      { id: 'fake', x: 210, y: 150, w: 160, opt: true, title: 'FakeCustomerView' },
      { id: 'avalonia', x: 390, y: 150, w: 190, opt: true, title: 'CustomerWindow' }
    ], edges: [
      { id: 'p1', from: 'pres', to: 'iview', type: 'assoc' },
      { id: 'p2', from: 'form', to: 'iview', type: 'realize', via: [[105, 120], [285, 120]] },
      { id: 'p3', from: 'fake', to: 'iview', type: 'realize', via: [[290, 120]] },
      { id: 'p4', from: 'avalonia', to: 'iview', type: 'realize', via: [[485, 120], [285, 120]] }
    ] }
  },
  scenarios: [
    {
      label: 'Unit test the email rule',
      text: 'QA wants an automated test: \u201Can invalid email shows an error and nothing is saved\u201D.',
      naive: { lines: ['rule', 'msgbox', 'persist'], nodes: ['form', 'db'], verdict: 'err', result: 'The rule only runs inside <code>btnSave_Click</code> of a live form, and <code>MessageBox.Show</code> blocks until someone clicks OK. You need UI automation and a real database.', metrics: { 'test speed': 'seconds', 'needs UI + DB': 'yes' } },
      pattern: { lines: ['fake', 'pres'], nodes: ['pres', 'fake'], show: ['fake'], verdict: 'ok', result: 'Create the presenter with a <code>FakeCustomerView</code> and an in-memory repository, set <code>Email</code>, call <code>ClickSave()</code>, assert <code>LastError</code>.', added: `var view = new FakeCustomerView(); var repo = new InMemoryCustomerRepository();
new CustomerPresenter(view, repo).Load(7);
view.Email = "maria@"; view.ClickSave();
Assert.Equal("Please enter a valid email.", view.LastError);`, metrics: { 'test speed': 'ms', 'needs UI + DB': 'no' } }
    },
    {
      label: 'Move the screen to Avalonia',
      text: 'The team ports the edit screen to Avalonia for macOS users.',
      naive: { lines: ['load', 'save', 'rule', 'persist'], nodes: ['form', 'avalonia'], show: ['avalonia'], verdict: 'err', result: 'All logic is tied to WinForms controls, so it is rewritten (copied) in the new window. Two copies of the rules now evolve separately.', metrics: { 'logic rewritten': 'all' } },
      pattern: { lines: ['iview'], nodes: ['avalonia', 'iview'], show: ['avalonia'], verdict: 'ok', result: 'Write <code>CustomerWindow : Window, ICustomerView</code> with one-line members. The presenter is reused unchanged.', metrics: { 'logic rewritten': 'none' } }
    },
    {
      label: 'Add a rule: no disposable emails',
      text: 'Reject emails from disposable domains such as mailinator.com.',
      naive: { lines: ['rule'], nodes: ['form'], verdict: 'warn', result: 'Add another check in the click handler, and in every other form that edits an email.', metrics: { 'classes edited': 'every form' } },
      pattern: { lines: ['pres'], nodes: ['pres'], verdict: 'ok', result: 'Add the check in <code>CustomerPresenter.OnSave</code> (or in the model) and cover it with a fake-view test.', metrics: { 'classes edited': 1 } }
    }
  ],
  smells: [
    ['Logic in event handlers', 'Validation and persistence live in <code>btnSave_Click</code>.'],
    ['Untestable UI logic', '<code>MessageBox.Show</code> and controls make tests need a real window.'],
    ['Framework lock-in', 'Changing UI technology means rewriting the logic.']
  ],
  solid: [
    ['srp', 'restored', 'The form displays; the presenter decides; the model stores.'],
    ['dip', 'restored', 'The presenter depends on <code>ICustomerView</code> and <code>ICustomerRepository</code>, not on WinForms or EF Core.'],
    ['isp', 'supports', 'Each screen has its own small view interface with only what that screen needs.'],
    ['lsp', 'supports', 'Any implementation of the view interface (form, window, fake) must behave as the presenter expects.']
  ],
  takeaway: '<p>MVP is the <em>Humble Object</em> idea applied to screens: make the part that is hard to test (the UI) so thin it barely needs testing, and move everything else to a presenter you can test in milliseconds.</p>'
};
