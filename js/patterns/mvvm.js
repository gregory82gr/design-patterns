(function () {
  const h = DPS.h;
  const PRICE = 24.9, EXPRESS = 7;
  const total = st => st.qty * PRICE + (st.express ? EXPRESS : 0);
  const eur = n => '\u20AC' + n.toFixed(2);

  DPS.registerPattern({
    id: 'mvvm',
    name: 'MVVM',
    section: 'architectural',
    category: 'Presentation',
    tagline: 'Bind the view to a view model that exposes state and commands; the framework keeps them in sync.',
    learn: {
      intro: {
        text: `<p>Model-View-ViewModel was introduced by John Gossman at Microsoft in 2005 for WPF. It is a descendant of Martin Fowler\u2019s <em>Presentation Model</em> and of MVP, designed around one feature: <strong>data binding</strong>. When the UI framework can connect a text box to a property automatically, you no longer need a presenter that pushes values into the view.</p><p>The <strong>ViewModel</strong> is a plain class that represents the <em>state and behavior of a screen</em>: properties such as <code>Quantity</code> and <code>Total</code>, and <strong>commands</strong> such as <code>SubmitCommand</code>. It knows nothing about the view: no controls, no windows. The <strong>View</strong> (XAML) declares bindings like <code>Text="{Binding Quantity}"</code>. The <strong>binding engine</strong> copies user input into the view model and listens to <code>INotifyPropertyChanged</code> events to copy changes back to the screen. The <strong>Model</strong> is the domain and services underneath.</p><p>The result is a view with almost no code-behind and a view model that can be tested by setting properties and calling commands. The direction of knowledge is strict: View \u2192 ViewModel \u2192 Model, never back. MVVM is the standard for WPF, .NET MAUI, Avalonia, WinUI and Uno, and its ideas also underlie Blazor components and front-end frameworks with reactive state.</p>`,
        idea: 'Expose a screen\u2019s state and actions as bindable properties and commands on a view model, and let data binding keep the view in sync.',
        how: ['Create a view model with properties for every value the screen shows or edits, raising PropertyChanged when they change.', 'Expose user actions as ICommand objects, with CanExecute to enable or disable buttons.', 'Set the view\u2019s DataContext (BindingContext in MAUI) to the view model and declare bindings in XAML.', 'Keep the view model free of UI types so it can be tested directly.'],
        principles: ['Data binding', 'Observer (INotifyPropertyChanged)', 'Command pattern']
      },
      exampleTitle: 'An order form in a .NET MAUI / WPF app',
      problem: `<p>An order screen has a quantity field, an \u201Cexpress shipping\u201D checkbox, a total and a Submit button that should only be enabled when the quantity is positive. In code-behind each event handler recalculates the total and sets the label and the button state. The same code is copied into three handlers, the tablet layout adds a second total label that someone forgets to update, and nothing can be tested without the UI.</p>`,
      solution: `<p><code>OrderViewModel</code> exposes <code>Quantity</code>, <code>Express</code>, a computed <code>Total</code> and <code>SubmitCommand</code>. When <code>Quantity</code> changes it raises <code>PropertyChanged</code> for <code>Total</code> and re-evaluates <code>CanExecute</code>. The XAML only declares bindings. Any number of labels can bind to <code>Total</code>, and tests set <code>Quantity</code> and assert <code>Total</code>.</p>`,
      analogy: 'A car dashboard. The engine computer (view model) publishes speed, fuel and warnings; the gauges (view) are wired to those signals and update by themselves. You can replace the dashboard design without touching the engine computer, and test the computer on a bench without any dashboard.',
      participants: [
        ['View (OrderPage.xaml)', 'Declares layout and bindings. Little or no code-behind.'],
        ['ViewModel (OrderViewModel)', 'Screen state as properties, actions as commands; raises PropertyChanged. No UI types.'],
        ['Binding engine (WPF/MAUI)', 'Copies values between controls and view model properties; listens to change notifications.'],
        ['Command (IAsyncRelayCommand)', 'Wraps an action plus CanExecute, bound to buttons.'],
        ['Model (IOrderService, Order)', 'Domain logic and data access used by the view model.']
      ],
      whenUse: [
        'XAML-based UIs with data binding: WPF, MAUI, Avalonia, WinUI, Uno.',
        'Screens with derived values and enable/disable rules that you want to test.',
        'Several views (phone, tablet, desktop) over the same screen logic.'
      ],
      whenNot: [
        'UI frameworks without binding (WinForms): MVP is simpler.',
        'Tiny dialogs where a few lines of code-behind are clearer.',
        'Server-rendered web pages: MVC fits the request/response cycle.'
      ],
      dotnet: [
        '<code>INotifyPropertyChanged</code> and <code>ICommand</code> are the two contracts the binding engine understands.',
        'CommunityToolkit.Mvvm: <code>[ObservableProperty]</code>, <code>[NotifyPropertyChangedFor]</code>, <code>[RelayCommand]</code> and <code>[NotifyCanExecuteChangedFor]</code> generate the boilerplate with source generators.',
        '<code>WeakReferenceMessenger</code> lets view models communicate without referencing each other.',
        'MAUI uses <code>BindingContext</code>; WPF and Avalonia use <code>DataContext</code>. Compiled bindings (<code>x:DataType</code>) catch binding errors at build time.'
      ],
      pros: ['Very little view code; views are easy to redesign.', 'View models are testable without UI.', 'Many views can bind to the same state, and updates propagate automatically.'],
      cons: ['Binding errors can fail silently at runtime (use compiled bindings).', 'Debugging binding chains is harder than following direct calls.', 'Overkill for simple screens; view models can become bloated.'],
      related: ['mvp', 'mvc', 'observer', 'command', 'mediator']
    },
    principle: {
      uml: {
        width: 760, height: 320,
        nodes: [
          { id: 'view', x: 20, y: 40, w: 200, stereo: 'view', title: 'View', fields: ['bindings, layout'] },
          { id: 'vm', x: 290, y: 20, w: 240, stereo: 'viewmodel', title: 'ViewModel', fields: ['+ Properties', '+ Commands: ICommand'], methods: ['- OnChanged()'] },
          { id: 'inpc', x: 290, y: 200, w: 240, kind: 'interface', stereo: 'interface', title: 'INotifyPropertyChanged', methods: ['+ event PropertyChanged'] },
          { id: 'model', x: 600, y: 40, w: 140, stereo: 'model', title: 'Model' }
        ],
        edges: [
          { id: 'bind', from: 'view', to: 'vm', type: 'dep', label: 'data binding' },
          { id: 'r', from: 'vm', to: 'inpc', type: 'realize' },
          { id: 'listen', from: 'view', to: 'inpc', type: 'dep', label: 'listens', dashed: true, via: [[120, 232]] },
          { id: 'use', from: 'vm', to: 'model', type: 'assoc', label: 'uses' }
        ],
        notes: [{ x: 20, y: 285, w: 720, text: 'Knowledge flows one way: View \u2192 ViewModel \u2192 Model. The view model never references the view.' }]
      },
      map: [['view', 'View', 'OrderPage.xaml'], ['vm', 'ViewModel', 'OrderViewModel'], ['inpc', 'Change notification', 'ObservableObject (CommunityToolkit.Mvvm)'], ['model', 'Model', 'IOrderService, Order']]
    },
    labIntro: 'Change the quantity or tick express shipping, and watch the binding engine carry the change into the view model and the <code>PropertyChanged</code> events carry the new total back to <em>two</em> labels. No code updates the labels directly. Then press Submit, which is bound to a command.',
    uml: {
      width: 900, height: 310,
      nodes: [
        { id: 'view', x: 20, y: 20, w: 265, stereo: 'view', title: 'OrderPage.xaml', fields: ['Text="{Binding Quantity}"', 'Text="{Binding Total}"', 'Command="{Binding SubmitCommand}"'] },
        { id: 'vm', x: 340, y: 20, w: 285, stereo: 'viewmodel', title: 'OrderViewModel', fields: ['+ Quantity: int', '+ Express: bool', '+ Total: decimal (computed)'], methods: ['+ SubmitCommand: IAsyncRelayCommand', '- CanSubmit(): bool'] },
        { id: 'inpc', x: 340, y: 220, w: 285, kind: 'interface', stereo: 'interface', title: 'INotifyPropertyChanged', methods: ['+ event PropertyChanged'] },
        { id: 'iorder', x: 680, y: 20, w: 200, kind: 'interface', stereo: 'interface', title: 'IOrderService', methods: ['+ PlaceAsync(order)'] },
        { id: 'svc', x: 680, y: 160, w: 200, stereo: 'model', title: 'OrderService' }
      ],
      edges: [
        { id: 'e-bind', from: 'view', to: 'vm', type: 'dep', label: 'binds' },
        { id: 'e-inpc', from: 'vm', to: 'inpc', type: 'realize' },
        { id: 'e-listen', from: 'view', to: 'inpc', type: 'dep', dashed: true, label: 'listens', via: [[150, 252]] },
        { id: 'e-svc', from: 'vm', to: 'iorder', type: 'assoc' },
        { id: 'e-impl', from: 'svc', to: 'iorder', type: 'realize' }
      ]
    },
    umlHighlight: () => ({ dim: [] }),
    initState: () => ({ qty: 1, express: false, placed: 0, status: '', busy: false }),
    layoutStates: [{ qty: 0, express: true, status: 'Order #1042 placed' }, { qty: 12, express: true }],
    code: st => `
// ---------- ViewModel (CommunityToolkit.Mvvm generates the boilerplate) ----------
public partial class OrderViewModel(IOrderService orders) : ObservableObject // @vm
{
    private const decimal UnitPrice = 24.90m; // @vm

    [ObservableProperty] // generates Quantity property + PropertyChanged // @qty
    [NotifyPropertyChangedFor(nameof(Total))] // Total depends on Quantity // @qty-notify
    [NotifyCanExecuteChangedFor(nameof(SubmitCommand))] // @qty-can
    private int _quantity = ${st.qty}; // @qty

    [ObservableProperty] // @express
    [NotifyPropertyChangedFor(nameof(Total))] // @express
    private bool _express${st.express ? ' = true' : ''}; // @express

    public decimal Total => Quantity * UnitPrice + (Express ? 7m : 0m); // computed // @total

    [ObservableProperty] private string _status = ""; // @status

    [RelayCommand(CanExecute = nameof(CanSubmit))] // generates SubmitCommand // @cmd
    private async Task SubmitAsync() // @submit
    {
        var id = await orders.PlaceAsync(new Order(Quantity, Express)); // @submit-svc
        Status = $"Order #{id} placed"; // raises PropertyChanged("Status") // @submit-status
    }
    private bool CanSubmit() => Quantity > 0; // @can
}

// ---------- View: OrderPage.xaml (no logic, only bindings) ----------
<ContentPage x:DataType="vm:OrderViewModel"> // @view
  <Stepper Value="{Binding Quantity}" /> // two-way // @view-qty
  <CheckBox IsChecked="{Binding Express}" /> // @view-express
  <Label Text="{Binding Total, StringFormat='{0:C}'}" /> // main total // @view-total
  <Label Text="{Binding Total, StringFormat='Sidebar: {0:C}'}" /> // tablet sidebar // @view-total
  <Button Text="Submit" Command="{Binding SubmitCommand}" /> // enabled by CanExecute // @view-btn
  <Label Text="{Binding Status}" /> // @view-status
</ContentPage>

// OrderPage.xaml.cs: the only code-behind // @view
public OrderPage(OrderViewModel vm) { InitializeComponent(); BindingContext = vm; } // @view

// ---------- Test: no UI at all ----------
[Fact] public void Total_includes_express() // @test
{
    var vm = new OrderViewModel(new FakeOrderService()) { Quantity = 2, Express = true }; // @test
    Assert.Equal(56.80m, vm.Total); // @test
}`,
    runtime: st => {
      const t = total(st);
      return {
        width: 790, height: 300,
        objects: [
          { id: 'stepper', x: 15, y: 35, w: 165, label: 'Stepper', sub: `Quantity = ${st.qty}` },
          { id: 'check', x: 15, y: 95, w: 165, label: 'CheckBox', sub: `Express ${st.express ? '\u2611' : '\u2610'}` },
          { id: 'lbl', x: 15, y: 155, w: 165, label: 'Label (total)', sub: eur(t), cls: 'active' },
          { id: 'side', x: 15, y: 215, w: 165, label: 'Label (sidebar)', sub: eur(t), cls: 'active' },
          { id: 'btn', x: 205, y: 235, w: 150, label: 'Button Submit', sub: st.qty > 0 ? (st.status || 'enabled') : 'disabled', cls: st.qty > 0 ? '' : 'ghost' },
          { id: 'binding', x: 215, y: 110, w: 150, label: ': Binding engine', sub: 'syncs both ways' },
          { id: 'vm', x: 420, y: 100, w: 210, label: ': OrderViewModel', sub: `Qty ${st.qty} \u00B7 Total ${eur(t)}`, cls: 'core' },
          { id: 'svc', x: 665, y: 100, w: 115, label: ': OrderService', sub: `orders: ${st.placed}` }
        ],
        links: [
          { id: 'l-stepper', from: 'stepper', to: 'binding', type: 'dep' },
          { id: 'l-check', from: 'check', to: 'binding', type: 'dep' },
          { id: 'l-lbl', from: 'lbl', to: 'binding', type: 'dep' },
          { id: 'l-side', from: 'side', to: 'binding', type: 'dep' },
          { id: 'l-btn', from: 'btn', to: 'vm', type: 'dep', label: 'Command' },
          { id: 'l-vm', from: 'binding', to: 'vm', type: 'dep' },
          { id: 'l-svc', from: 'vm', to: 'svc', type: 'assoc' }
        ],
        frames: [
          { x: 5, y: 8, w: 360, h: 287, label: 'View (XAML)' },
          { x: 410, y: 72, w: 230, h: 85, label: 'ViewModel' },
          { x: 655, y: 72, w: 130, h: 85, label: 'Model' }
        ]
      };
    },
    controls: api => h('div', { class: 'ctl-row' },
      h('div', { class: 'ctl ctl-actions' },
        h('button', { class: 'btn', onclick: () => api.run('qty', 1) }, 'Quantity +1'),
        h('button', { class: 'btn', onclick: () => api.run('qty', -1) }, 'Quantity \u22121'),
        h('button', { class: 'btn', onclick: () => api.run('express') }, 'Toggle express'),
        h('button', { class: 'btn btn-primary', onclick: () => api.run('submit') }, 'Click Submit'))),
    updateControls: () => {},
    actions: {
      qty: (st, d) => {
        const q = Math.max(0, st.qty + d);
        if (q === st.qty) return [{ text: 'Quantity is already 0; the stepper\u2019s minimum stops it.', lines: ['view-qty'], log: { text: 'Quantity cannot go below 0', kind: 'warn' } }];
        const t = q * PRICE + (st.express ? EXPRESS : 0);
        const flip = (st.qty > 0) !== (q > 0);
        const steps = [
          { text: `The user taps the stepper: its value becomes ${q}. The view has no handler for this; the two-way binding <code>{Binding Quantity}</code> takes over.`,
            lines: ['view-qty'], uml: { nodes: ['view'] }, rt: { objects: ['stepper', 'binding'], links: ['l-stepper'] }, msg: { from: 'stepper', to: 'binding', label: `Value = ${q}` } },
          { text: 'The binding engine sets the view model property. The generated setter stores the value and raises <code>PropertyChanged("Quantity")</code>.',
            lines: ['qty'], uml: { nodes: ['view', 'vm'], edges: ['e-bind'] }, rt: { objects: ['binding', 'vm'], links: ['l-vm'] }, msg: { from: 'binding', to: 'vm', label: `Quantity = ${q}` }, after: x => { x.qty = q; x.status = ''; } },
          { text: `Because of <code>[NotifyPropertyChangedFor(nameof(Total))]</code>, it also raises <code>PropertyChanged("Total")</code>. The view model doesn\u2019t know who listens.`,
            lines: ['qty-notify', 'total'], uml: { nodes: ['vm', 'inpc'], edges: ['e-inpc'] }, rt: { objects: ['vm', 'binding'], links: ['l-vm'] }, msg: { kind: 'return', from: 'vm', to: 'binding', label: 'PropertyChanged("Total")' } },
          { text: `The binding engine re-reads <code>Total</code> (${eur(t)}) and updates <b>every</b> control bound to it: the main label and the tablet sidebar. Adding a third label needs no C#.`,
            lines: ['view-total'], uml: { nodes: ['view', 'inpc'], edges: ['e-listen'] }, rt: { objects: ['binding', 'lbl', 'side'], links: ['l-lbl', 'l-side'] },
            msg: [{ from: 'binding', to: 'lbl', label: eur(t) }, { from: 'binding', to: 'side', label: eur(t) }], log: `Quantity = ${q} \u2192 Total ${eur(t)}` }
        ];
        if (flip) steps.push({ text: `<code>[NotifyCanExecuteChangedFor]</code> makes the command re-check <code>CanSubmit()</code>: Quantity ${q > 0 ? '&gt; 0, so the button is <b>enabled</b>' : 'is 0, so the button is <b>disabled</b>'}.`,
          lines: ['qty-can', 'can'], uml: { nodes: ['vm'] }, rt: { objects: ['vm', 'btn'], links: ['l-btn'] }, msg: { kind: q > 0 ? 'return' : 'err', from: 'vm', to: 'btn', label: `CanExecute = ${q > 0}` }, log: { text: `Submit ${q > 0 ? 'enabled' : 'disabled'}`, kind: q > 0 ? 'ok' : 'warn' } });
        return steps;
      },
      express: st => {
        const e = !st.express;
        const t = st.qty * PRICE + (e ? EXPRESS : 0);
        return [
          { text: `The user ${e ? 'ticks' : 'unticks'} the checkbox. <code>IsChecked="{Binding Express}"</code> sends it to the view model.`, lines: ['view-express'], uml: { nodes: ['view'] },
            rt: { objects: ['check', 'binding'], links: ['l-check'] }, msg: { from: 'check', to: 'binding', label: `IsChecked = ${e}` } },
          { text: '<code>Express</code> changes and, because <code>Total</code> depends on it, <code>PropertyChanged("Total")</code> is raised as well.', lines: ['express', 'total'], uml: { nodes: ['vm', 'inpc'], edges: ['e-bind', 'e-inpc'] },
            rt: { objects: ['binding', 'vm'], links: ['l-vm'] }, msg: [{ from: 'binding', to: 'vm', label: `Express = ${e}` }], after: x => { x.express = e; x.status = ''; } },
          { text: `Both total labels update to ${eur(t)}. The rule \u201Cexpress costs \u20AC7\u201D lives in one place, <code>Total</code>.`, lines: ['view-total'], uml: { nodes: ['view'], edges: ['e-listen'] },
            rt: { objects: ['binding', 'lbl', 'side'], links: ['l-lbl', 'l-side'] }, msg: [{ kind: 'return', from: 'vm', to: 'binding', label: 'PropertyChanged("Total")' }, { from: 'binding', to: 'lbl', label: eur(t) }, { from: 'binding', to: 'side', label: eur(t) }], log: `Express ${e ? 'on' : 'off'} \u2192 Total ${eur(t)}` }
        ];
      },
      submit: st => {
        if (st.qty <= 0) return [{ text: 'The button is disabled because <code>CanSubmit()</code> returns false. The command can\u2019t run, so no <code>if</code> is needed in a click handler.', lines: ['can', 'view-btn'], uml: { nodes: ['vm'] }, rt: { objects: ['btn'] }, log: { text: 'Submit is disabled (Quantity = 0)', kind: 'warn' } }];
        const id = 1042 + st.placed;
        return [
          { text: 'The user clicks Submit. The button is bound to <code>SubmitCommand</code>, so it calls <code>Execute</code> on the command. There is no click handler.', lines: ['view-btn', 'cmd'], uml: { nodes: ['view', 'vm'], edges: ['e-bind'] },
            rt: { objects: ['btn', 'vm'], links: ['l-btn'] }, msg: { from: 'btn', to: 'vm', label: 'SubmitCommand.Execute()' } },
          { text: 'The command runs <code>SubmitAsync</code>, which calls the model through <code>IOrderService</code>. (A test would pass a fake service here.)', lines: ['submit', 'submit-svc'], uml: { nodes: ['vm', 'iorder', 'svc'], edges: ['e-svc', 'e-impl'] },
            rt: { objects: ['vm', 'svc'], links: ['l-svc'] }, msg: { from: 'vm', to: 'svc', label: `PlaceAsync(${st.qty}${st.express ? ', express' : ''})` } },
          { text: `The service returns order #${id}. The view model sets <code>Status</code>; its <code>PropertyChanged</code> updates the status text through binding.`, lines: ['submit-status', 'view-status'], uml: { nodes: ['vm', 'view'], edges: ['e-listen'] },
            rt: { objects: ['svc', 'vm', 'btn'], links: ['l-svc', 'l-btn'] }, msg: [{ kind: 'return', from: 'svc', to: 'vm', label: `#${id}` }, { kind: 'return', from: 'vm', to: 'btn', label: 'Status' }],
            after: x => { x.placed++; x.status = `Order #${id} placed`; }, log: { text: `Order #${id} placed: ${st.qty} \u00D7 \u20AC24.90${st.express ? ' + express' : ''} = ${eur(total(st))}`, kind: 'ok' } }
        ];
      }
    },
    quiz: [
      { q: 'What does the view model know about the view?', options: ['Everything: it sets control values', 'Nothing: the view binds to it', 'Only the button names', 'Only the layout'], answer: 1, explain: 'Knowledge flows View \u2192 ViewModel \u2192 Model. The binding engine does the syncing.' },
      { q: 'Which interface lets the binding engine know a property changed?', options: ['IObservable<T>', 'INotifyPropertyChanged', 'INotifyCollectionChanged only', 'IChangeTracking'], answer: 1, explain: 'The view model raises PropertyChanged; bindings listen and refresh the controls.' },
      { q: 'How is a button\u2019s click handled in MVVM?', options: ['A Click handler in the code-behind file', 'The button binds to an ICommand on the view model', 'An event that the model subscribes to', 'A trigger in the model class that calls the view'], answer: 1, explain: 'Commands also provide CanExecute, which enables or disables the button.' },
      { q: 'A tablet layout needs a second label showing the total. What code changes?', options: ['Every event handler that updates totals', 'None: add a label bound to Total', 'The model', 'The command'], answer: 1, explain: 'Any number of controls can bind to the same property.' },
      { q: 'Which pattern is INotifyPropertyChanged an example of?', options: ['Observer', 'Singleton', 'Builder', 'Adapter'], answer: 0, explain: 'The view model is the subject; bindings are observers.' },
      { q: 'What does [NotifyPropertyChangedFor(nameof(Total))] do in CommunityToolkit.Mvvm?', options: ['Makes Total read-only in the view', 'Raises PropertyChanged for Total when this one changes', 'Caches Total until this property changes', 'Binds Total to the same field in the model'], answer: 1, explain: 'Derived properties need to be announced when their inputs change.' }
    ]
  });
})();
