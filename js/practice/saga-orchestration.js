/* Practice steps: Saga with orchestration. The format is described in js/practice.js. */
DPS.practice['saga-orchestration'] = [
  {
    kind: 'sequence',
    task: 'An order that goes wrong. The <b>orchestrator</b> asks the <b>stock</b> to reserve the product, and the stock says yes. Then it asks the <b>payment</b> to charge the card, but the card is declined. So the orchestrator tells the stock to release the product. Five messages.',
    lifelines: [['o', 'Orchestrator'], ['s', 'Stock'], ['p', 'Payment']],
    messages: [['o', 's', 'Reserve'], ['s', 'o', 'reserved', 'reply'], ['o', 'p', 'Charge'], ['p', 'o', 'declined', 'reply'], ['o', 's', 'Release']]
  },
  {
    kind: 'gaps',
    task: 'The same story in C#. When step two fails, step one is undone. Complete it.',
    code: `
public interface IStock { void Reserve(); void Release(); }
public interface IPayment { bool Charge(); }

public class OrderSaga(IStock stock, IPayment payment)
{
    public string Run()
    {
        stock.[[Reserve]]();
        if ([[payment]].Charge()) return "accepted";

        stock.[[Release]]();              // take step one back
        return "canceled";
    }
}`,
    hints: ['the first step.', 'who charges the card?', 'the opposite of the first step.'],
    after: 'The step that undoes another one is called a compensation. A real saga also saves which step it has reached, so that it can continue after a crash.'
  },
  {
    kind: 'write',
    task: 'Write a <code>TripSaga</code>. Its method <code>Run</code> books the hotel first, then the flight. If there is no flight, it cancels the hotel and returns <code>false</code>. If everything works, it returns <code>true</code>.',
    given: `
public interface IHotel { void Book(); void Cancel(); }
public interface IFlight { bool Book(); }     // false: no seats left`,
    start: `public class TripSaga(IHotel hotel, IFlight flight)
{

}
`,
    checks: [
      ['the method <code>Run</code>', /bool Run\(\)/, 'write <code>public bool Run()</code>.'],
      ['it books the hotel, then the flight', /\w+\.Book\(\)[\s\S]*\w+\.Book\(\)/, 'call <code>hotel.Book();</code> and after it <code>flight.Book()</code>.'],
      ['it looks at the answer of the flight', /if\(!?\w+(\.Book\(\))?\)|=\w+\.Book\(\)|if\(\w+(\.Book\(\))?==(true|false)\)/, 'write <code>if (flight.Book()) return true;</code>.'],
      ['without a flight, it cancels the hotel', /\w+\.Cancel\(\)/, 'call <code>hotel.Cancel();</code>.'],
      ['it says how it ended', /(?=[\s\S]*true)(?=[\s\S]*false)|return \w+;/, 'return <code>true</code> when both are booked, and <code>false</code> after canceling.']],
    solution: `
public class TripSaga(IHotel hotel, IFlight flight)
{
    public bool Run()
    {
        hotel.Book();
        if (flight.Book()) return true;

        hotel.Cancel();
        return false;
    }
}`
  }
];
