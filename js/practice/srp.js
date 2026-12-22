/* Practice steps: Single Responsibility. The format is described in js/practice.js. */
DPS.practice['srp'] = [
  {
    kind: 'gaps',
    task: 'A class calculated the price of a ticket <b>and</b> printed it. We split it in two: one class for the rules of the price, one for the look of the text. Complete the names.',
    code: `
public class TicketPrice
{
    public decimal For(int age) => age < 12 ? 5m : 10m;
}

public class TicketPrinter
{
    public string Print(decimal price) => $"Ticket: {price} euro";
}

public class TicketOffice(TicketPrice price, TicketPrinter printer)
{
    public string Sell(int age)
    {
        decimal amount = [[price]].For(age);
        return [[printer]].Print(amount);
    }
}`,
    hints: ['which of the two objects knows the rules of the price?', 'which one knows how the text looks?'],
    after: 'New prices change one class, a new layout changes the other.'
  },
  {
    kind: 'write',
    task: 'This class has two reasons to change: how a grade is calculated, and how it is shown. Move the second one out: write a class <code>GradeReport</code> with a method <code>Show</code>.',
    given: `
// Before. After the split, only Average stays here.
public class Grades(List<int> marks)
{
    public double Average() => marks.Average();
    // public string Show() => $"Average: {Average()}";   <- move this one out
}`,
    start: `public class GradeReport
{
    // a method Show that takes the Grades and returns the text

}
`,
    checks: [
      ['a class <code>GradeReport</code>', /class GradeReport\b/, 'start with <code>public class GradeReport</code>.'],
      ['a method <code>Show</code> that returns a <code>string</code>', /string Show\(/, 'write <code>public string Show(...)</code> inside the class.'],
      ['it receives the <code>Grades</code>', /(Show|GradeReport)\(Grades \w+\)/, 'the text needs an average, so ask for the object that has it: <code>Show(Grades grades)</code>.'],
      ['it asks for the average, it doesn\u2019t calculate it', /\w+\.Average\(\)/, 'call <code>Average()</code> on the grades you received.']],
    solution: `
public class GradeReport
{
    public string Show(Grades grades) => $"Average: {grades.Average()}";
}`
  }
];
