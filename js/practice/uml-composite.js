/* Practice steps: Composite Structure Diagram. The format is described in js/practice.js. */
DPS.practice['uml-composite'] = [
  {
    kind: 'draw', title: 'Open the coffee machine',
    task: 'We look inside one coffee machine. The small square on its border is a <b>port</b>, the button you press. The port passes your order to the <b>brewer</b>. The brewer is connected to the <b>grinder</b> and to the <b>water tank</b>. Draw one arrow and two plain lines.',
    palette: [['pass', 'passes the order to', 'assoc'], ['link', 'is connected to', 'line']],
    uml: { width: 660, height: 250, frames: [{ x: 90, y: 10, w: 560, h: 230, label: 'CoffeeMachine' }],
      nodes: [{ id: 'port', x: 74, y: 109, w: 32, h: 32, shape: 'port', title: 'button' }, { id: 'brew', x: 190, y: 100, w: 150, h: 50, shape: 'part', title: 'b : Brewer' },
        { id: 'grind', x: 470, y: 45, w: 150, h: 50, shape: 'part', title: 'g : Grinder' }, { id: 'tank', x: 470, y: 160, w: 150, h: 50, shape: 'part', title: 't : WaterTank' }],
      edges: [{ id: 'a', from: 'port', to: 'brew', type: 'assoc', pick: 'pass', hint: 'The order comes from outside and moves on, so it has a direction.' },
        { id: 'b', from: 'brew', to: 'grind', type: 'line', pick: 'link', both: true, hint: 'These two are parts that work together: a plain line.' }, { id: 'c', from: 'brew', to: 'tank', type: 'line', pick: 'link', both: true, hint: 'These two are parts that work together: a plain line.' }] },
    missing: ['a', 'b', 'c'],
    why: { a: 'This arrow is called delegation: the port does no work itself.', b: 'A line between two parts is a connector. It is true inside this machine.', c: 'The brewer needs water too.' }
  },
  {
    kind: 'sort', title: 'Solid or dashed box?',
    task: 'A part that <b>belongs</b> to the machine gets a solid box. Something it only <b>uses</b>, and that lives without it, gets a dashed box. Which box does each one get?',
    groups: [['own', 'solid'], ['ref', 'dashed']],
    items: [
      ['The grinder', 'own', 'It is built into this machine.'],
      ['The cup you put under it', 'ref', 'The cup comes from your cupboard and goes back there.'],
      ['The water tank', 'own', 'It is sold together with the machine.'],
      ['The person who makes the coffee', 'ref', 'People exist without the machine.']],
    after: 'Belongs to it: solid. Only used: dashed.'
  },
  {
    kind: 'gaps', title: 'The same machine in C#',
    task: 'The port is an interface, every part is a field, and a connector is a constructor parameter.',
    code: `
public interface IButton { string Press(string drink); }

public class Grinder { public string Grind() => "ground beans"; }
public class WaterTank { public string Heat() => "hot water"; }

public class Brewer([[Grinder]] grinder, WaterTank tank)
{
    public string Make(string drink) => $"{drink}: {grinder.Grind()} and {tank.Heat()}";
}

public class CoffeeMachine : [[IButton]]
{
    private readonly [[Brewer]] _brewer = new(new Grinder(), new WaterTank());

    public string Press(string drink) => _brewer.[[Make]](drink);
}`,
    bank: ['Cup', 'Heat'],
    hints: ['the brewer has two lines in the drawing: one goes to the water tank, and the other?', 'which interface is the port?', 'which part does the port pass the order to?', 'which method of the brewer makes the drink?'],
    after: 'The last line is the arrow you drew: the port passes the order to the brewer.'
  }
];
