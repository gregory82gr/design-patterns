DPS.patterns.mvvm.without = {
  title: 'Without the pattern',
  intro: `<p>Without MVVM, a XAML page still works through <strong>code-behind event handlers</strong>, just like WinForms. Every handler reads controls, recomputes derived values and writes them back to other controls. The UI framework\u2019s binding engine sits unused, and the same recalculation code is repeated wherever an input can change.</p>`,
  naive: {
    label: 'Code-behind handlers update controls by hand',
    code: `
public partial class OrderPage : ContentPage // @page
{
    private void Stepper_ValueChanged(object? s, ValueChangedEventArgs e) // @h1
    {
        var total = (decimal)stepper.Value * 24.90m + (chkExpress.IsChecked ? 7m : 0m); // copy #1 // @calc1
        lblTotal.Text = total.ToString("C"); // @update1
        btnSubmit.IsEnabled = stepper.Value > 0; // @enable
    }

    private void Express_CheckedChanged(object? s, CheckedChangedEventArgs e) // @h2
    {
        var total = (decimal)stepper.Value * 24.90m + (chkExpress.IsChecked ? 7m : 0m); // copy #2 // @calc2
        lblTotal.Text = total.ToString("C"); // @update2
    }

    private async void Submit_Clicked(object? s, EventArgs e) // @h3
    {
        var id = await new HttpOrderService().PlaceAsync(new((int)stepper.Value, chkExpress.IsChecked)); // @submit
        lblStatus.Text = $"Order #{id} placed"; // @submit
    }
}`,
    uml: { width: 560, height: 200, nodes: [
      { id: 'page', x: 20, y: 20, w: 280, title: 'OrderPage (code-behind)', fields: ['3 event handlers', 'total formula \u00D7 2', 'new HttpOrderService()'] },
      { id: 'controls', x: 370, y: 20, w: 170, title: 'Controls', fields: ['stepper, chkExpress', 'lblTotal, btnSubmit'] },
      { id: 'sidebar', x: 370, y: 130, w: 170, opt: true, title: 'lblSidebarTotal' }
    ], edges: [
      { id: 'e1', from: 'page', to: 'controls', type: 'assoc', label: 'reads / writes' },
      { id: 'e2', from: 'page', to: 'sidebar', type: 'assoc', via: [[160, 156]] }
    ] }
  },
  pattern: {
    label: 'MVVM: bindings to a view model',
    code: `
public partial class OrderViewModel(IOrderService orders) : ObservableObject // @vm
{
    [ObservableProperty, NotifyPropertyChangedFor(nameof(Total))] private int _quantity; // @qty
    [ObservableProperty, NotifyPropertyChangedFor(nameof(Total))] private bool _express; // @qty
    public decimal Total => Quantity * 24.90m + (Express ? 7m : 0m); // one formula // @total
    [RelayCommand(CanExecute = nameof(CanSubmit))] private Task SubmitAsync() => ...; // @cmd
}
<Label Text="{Binding Total, StringFormat='{0:C}'}" /> // @view
<Button Command="{Binding SubmitCommand}" /> // @view`,
    uml: { width: 600, height: 220, nodes: [
      { id: 'view', x: 20, y: 20, w: 170, stereo: 'view', title: 'OrderPage.xaml' },
      { id: 'vm', x: 250, y: 20, w: 170, stereo: 'viewmodel', title: 'OrderViewModel' },
      { id: 'svc', x: 470, y: 20, w: 115, kind: 'interface', stereo: 'interface', title: 'IOrderService' },
      { id: 'sidebar', x: 20, y: 140, w: 170, opt: true, title: 'Sidebar label' },
      { id: 'test', x: 250, y: 140, w: 170, opt: true, title: 'Unit test' },
      { id: 'coupon', x: 440, y: 140, w: 150, opt: true, title: 'Coupon property' }
    ], edges: [
      { id: 'b', from: 'view', to: 'vm', type: 'dep', label: 'binds' },
      { id: 's', from: 'vm', to: 'svc', type: 'assoc' },
      { id: 'sb', from: 'sidebar', to: 'vm', type: 'dep', via: [[290, 166]] },
      { id: 't', from: 'test', to: 'vm', type: 'dep' }
    ] }
  },
  scenarios: [
    {
      label: 'Show the total twice (tablet layout)',
      text: 'On tablets, a sidebar also shows the total.',
      naive: { lines: ['update1', 'update2'], nodes: ['page', 'sidebar'], show: ['sidebar'], verdict: 'err', result: 'Every handler that writes <code>lblTotal</code> must also write <code>lblSidebarTotal</code>. Forget one and the two labels disagree.', metrics: { 'handlers edited': 2 } },
      pattern: { lines: ['view'], nodes: ['sidebar', 'vm'], show: ['sidebar'], verdict: 'ok', result: 'Add one XAML line, <code>&lt;Label Text="{Binding Total}" /&gt;</code>. The binding engine keeps it in sync.', metrics: { 'handlers edited': 0 } }
    },
    {
      label: 'Unit test the total',
      text: 'Test that 2 items with express shipping cost \u20AC56.80.',
      naive: { lines: ['calc1', 'calc2'], nodes: ['page'], verdict: 'err', result: 'The formula is inside event handlers of a page; testing needs a UI thread and real controls.', metrics: { 'needs UI': 'yes' } },
      pattern: { lines: ['total'], nodes: ['vm', 'test'], show: ['test'], verdict: 'ok', result: 'Create the view model with a fake service, set properties, assert <code>Total</code>.', added: `var vm = new OrderViewModel(new FakeOrderService()) { Quantity = 2, Express = true };
Assert.Equal(56.80m, vm.Total);`, metrics: { 'needs UI': 'no' } }
    },
    {
      label: 'Add a coupon that changes the total',
      text: 'A coupon box takes 10% off the total.',
      naive: { lines: ['calc1', 'calc2', 'h1', 'h2'], nodes: ['page'], verdict: 'err', result: 'Add a third handler with a third copy of the formula, and update the other two copies. Three places to keep consistent.', metrics: { 'copies of the formula': 3 } },
      pattern: { lines: ['qty', 'total'], nodes: ['vm', 'coupon'], show: ['coupon'], verdict: 'ok', result: 'Add a <code>Coupon</code> observable property that notifies <code>Total</code>, and change the one formula.', metrics: { 'copies of the formula': 1 } }
    }
  ],
  smells: [
    ['Duplicated recalculation', 'The total formula is copied into every handler that can change an input.'],
    ['Manual synchronization', 'Code writes to labels and button states one by one.'],
    ['Hidden dependencies', '<code>new HttpOrderService()</code> inside a handler can\u2019t be replaced in a test.']
  ],
  solid: [
    ['srp', 'restored', 'The view lays out controls; the view model holds screen state and rules.'],
    ['dip', 'restored', 'The view model depends on <code>IOrderService</code>, injected; the view depends only on bindings.'],
    ['ocp', 'supports', 'New views and new controls bind to existing properties without changing the view model.']
  ],
  takeaway: '<p>MVVM turns \u201Cupdate these five controls\u201D into \u201Cthis property changed\u201D. The binding engine does the synchronization, so screen logic lives in one testable class and views can be redesigned freely.</p>'
};
