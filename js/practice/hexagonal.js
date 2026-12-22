/* Practice steps: Hexagonal Architecture. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['hexagonal'] = [
    {
      kind: 'draw',
      task: 'The application in the middle has a port on each side. It <b>implements</b> the driving port on the left, and it <b>uses</b> the driven port on the right. The driven adapter <b>implements</b> the driven port.',
      missing: ['a2', 'a3', 'a4'],
      why: { a2: 'Left side: the world calls the application.', a4: 'Right side: the application calls the world, through its own interface.' }
    },
    {
      kind: 'gaps',
      task: 'A pizza shop. Customers reach it through one port, and it reaches the kitchen through another. Complete it.',
      code: `
public interface IOrderPizza { string Order(string kind); }    // driving port
public interface IKitchen { void Cook(string kind); }          // driven port

public class PizzaShop([[IKitchen]] kitchen) : [[IOrderPizza]]
{
    public string Order(string kind)
    {
        kitchen.[[Cook]](kind);
        return $"{kind}, ready in 20 minutes";
    }
}

public class PhoneAdapter([[IOrderPizza]] shop)                 // a driving adapter
{
    public string Ring(string kind) => "Hello! " + shop.Order(kind);
}`,
      hints: ['what does the shop need from outside?', 'what does the shop offer to the outside?', 'what can the kitchen do?', 'the telephone knows only the port, not the shop behind it.'],
      after: 'A web page can use the same port tomorrow. The shop won\u2019t notice.'
    },
    {
      kind: 'write',
      task: 'The kitchen moves to another building, and orders now go there by email. Write the driven adapter <code>EmailKitchen</code>. It receives an <code>IMailer</code> and sends one mail for every pizza.',
      given: `
public interface IKitchen { void Cook(string kind); }           // the port
public interface IMailer { void Send(string to, string text); }`,
      start: `public class EmailKitchen
{

}
`,
      checks: [
        ['<code>EmailKitchen</code> fits the port', is('EmailKitchen', 'IKitchen'), 'end the first line with <code>: IKitchen</code>.'],
        ['it receives an <code>IMailer</code>', /\bEmailKitchen\(IMailer \w+\)/, 'put it in the constructor: <code>EmailKitchen(IMailer mailer)</code>.'],
        ['it has the method <code>Cook</code>', /void Cook\(string \w+\)/, 'the port asks for <code>public void Cook(string kind)</code>.'],
        ['it sends a mail', /\w+\.Send\([^,()]+,[^()]+\)/, 'call <code>mailer.Send("kitchen@pizza.example", kind)</code>.']],
      solution: `
public class EmailKitchen(IMailer mailer) : IKitchen
{
    public void Cook(string kind) => mailer.Send("kitchen@pizza.example", kind);
}`,
      after: 'You have seen this shape before: an adapter is the Adapter pattern at the edge of the application.'
    }
  ];
})();
