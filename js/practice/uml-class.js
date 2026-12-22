/* Practice steps: Class Diagram. The format is described in js/practice.js. */
DPS.practice['uml-class'] = [
  {
    kind: 'draw', title: 'Draw two arrows',
    task: 'Read the C# first. Then draw what it says: an invoice <b>keeps</b> its customer, and a VIP customer <b>inherits from</b> customer.',
    code: `
public class Customer { }
public class VipCustomer : Customer { }

public class Invoice
{
    public Customer Customer { get; set; } = new();
}`,
    palette: [['assoc', 'keeps a reference', 'assoc'], ['inherit', 'inherits from', 'inherit']],
    uml: { width: 620, height: 210,
      nodes: [{ id: 'invoice', x: 30, y: 20, w: 200, title: 'Invoice' }, { id: 'customer', x: 380, y: 20, w: 200, title: 'Customer' }, { id: 'vip', x: 380, y: 150, w: 200, title: 'VipCustomer' }],
      edges: [
        { id: 'a', from: 'invoice', to: 'customer', type: 'assoc', pick: 'assoc', hint: 'The customer is stored in a property.' },
        { id: 'b', from: 'vip', to: 'customer', type: 'inherit', pick: 'inherit', hint: 'Look at the colon in the declaration of VipCustomer.' }] },
    missing: ['a', 'b'],
    why: { a: 'The property <code>Customer</code> is an association: a solid line with an open arrow.', b: 'The hollow triangle always points at the base class.' }
  },
  {
    kind: 'draw', title: 'Draw a small design',
    task: 'Now all the lines of one class. Go through the code from top to bottom and draw an arrow for each relationship you find. There are four.',
    code: `
public interface IPrinter { void Print(string text); }
public class PdfPrinter : IPrinter
{
    public void Print(string text) { }
}

public class Customer { }
public class InvoiceLine { }

public class Invoice(Customer customer)
{
    private readonly Customer _customer = customer;
    private readonly List<InvoiceLine> _lines = []; // created here, and deleted with the invoice

    public void PrintOn(IPrinter printer) => printer.Print("Invoice");
}`,
    palette: [['assoc', 'keeps a reference', 'assoc'], ['compose', 'owns its parts', 'compose'], ['realize', 'implements', 'realize'], ['dep', 'uses for a moment', 'dep']],
    uml: { width: 720, height: 300,
      nodes: [{ id: 'customer', x: 20, y: 30, w: 160, title: 'Customer' }, { id: 'invoice', x: 270, y: 30, w: 170, title: 'Invoice' }, { id: 'line', x: 270, y: 220, w: 170, title: 'InvoiceLine' },
        { id: 'printer', x: 530, y: 22, w: 170, kind: 'interface', stereo: 'interface', title: 'IPrinter' }, { id: 'pdf', x: 530, y: 220, w: 170, title: 'PdfPrinter' }],
      edges: [
        { id: 'c', from: 'invoice', to: 'customer', type: 'assoc', pick: 'assoc', hint: 'The invoice stores the customer in a field, but the customer lives on without it.' },
        { id: 'l', from: 'invoice', to: 'line', type: 'compose', pick: 'compose', label: '1..*', labelDx: 22, hint: 'The lines are created by the invoice and deleted with it.' },
        { id: 'd', from: 'invoice', to: 'printer', type: 'dep', pick: 'dep', hint: 'The printer is only a parameter. The invoice does not keep it.' },
        { id: 'r', from: 'pdf', to: 'printer', type: 'realize', pick: 'realize', hint: 'Look at the colon: what comes after it is an interface.' }] },
    missing: ['c', 'l', 'd', 'r'],
    why: { c: 'A field that holds an object is an association.', l: 'Whole and parts that live and die together: composition, with the filled diamond at the whole.', d: 'Only a parameter, so a dashed line: a dependency.', r: 'Dashed line, hollow triangle: the class implements the interface.' }
  },
  {
    kind: 'gaps', title: 'Write the members', notation: true,
    task: 'The class has a <b>private</b> decimal field <code>total</code>, a <b>public</b> string property <code>Number</code>, and a <b>public</b> method <code>IsPaid</code> that returns a <code>bool</code>. Write them the way UML does.',
    code: `
Invoice
-----------------------
[[-]] total : [[decimal]]
[[+]] Number : string
-----------------------
+ IsPaid() : [[bool]]`,
    hints: ['which sign means private?', 'UML writes the type after the colon.', 'which sign means public?', 'the return type comes last.'],
    after: 'Sign, name, colon, type: the same order for every member.'
  }
];
