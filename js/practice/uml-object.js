/* Practice steps: Object Diagram. The format is described in js/practice.js. */
DPS.practice['uml-object'] = [
  {
    kind: 'draw', title: 'Link the objects',
    task: 'An object diagram shows what exists at one moment. Read the code and link the objects that know each other. One object has no link at all.',
    code: `
public class Book(string title) { public string Title => title; }
public class Member(string name)
{
    public string Name => name;
    public List<Book> Borrowed { get; } = [];
}

public static class Library
{
    public static void Run()
    {
        var ann = new Member("Ann");
        var ben = new Member("Ben");
        var dune = new Book("Dune");
        var emma = new Book("Emma");
        ann.Borrowed.Add(dune);
        ann.Borrowed.Add(emma);
    }
}`,
    palette: [['link', 'is linked to', 'line']],
    uml: { width: 620, height: 230,
      nodes: [{ id: 'ann', x: 30, y: 20, w: 190, title: 'ann : Member', fields: ['name = "Ann"'] }, { id: 'ben', x: 30, y: 150, w: 190, title: 'ben : Member', fields: ['name = "Ben"'] },
        { id: 'dune', x: 400, y: 20, w: 190, title: 'dune : Book', fields: ['title = "Dune"'] }, { id: 'emma', x: 400, y: 150, w: 190, title: 'emma : Book', fields: ['title = "Emma"'] }],
      edges: [{ id: 'a', from: 'ann', to: 'dune', type: 'line', pick: 'link', both: true }, { id: 'b', from: 'ann', to: 'emma', type: 'line', pick: 'link', both: true }] },
    missing: ['a', 'b'],
    why: { a: 'Dune is in Ann\u2019s list.', b: 'Emma is in Ann\u2019s list too. Ben has borrowed nothing, so that object stays without a link.' }
  },
  {
    kind: 'gaps', title: 'Describe one object', notation: true,
    task: 'Ben now borrows the book <code>emma</code>, whose title is "Emma" and which is not late. Fill in the box of that book.',
    code: `
[[emma]] : [[Book]]
-----------------------
title [[=]] "Emma"
isLate = [[false]]`,
    hints: ['the name of the variable comes first.', 'after the colon comes the class.', 'a value is given to the attribute, as in C#.', 'the book is not late.'],
    after: 'Name, colon, class; then the values it has right now.'
  }
];
