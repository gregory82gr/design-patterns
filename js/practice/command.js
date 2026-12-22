/* Practice steps: Command. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['command'] = [
    {
      kind: 'draw',
      task: 'The invoker <b>keeps</b> a command and knows only the interface. The concrete command <b>implements</b> it, and it <b>keeps</b> the receiver, which does the real work.',
      missing: ['e1', 'e2', 'e3'],
      why: { e3: 'The command knows who does the work. The invoker doesn\u2019t.' }
    },
    {
      kind: 'gaps',
      task: 'A button on a remote control switches on the light, and it can take it back. Each action is an object. Complete it.',
      code: `
public interface ICommand { void Execute(); void Undo(); }

public class Light { public bool IsOn { get; set; } }

public class TurnOn(Light light) : [[ICommand]]
{
    public void Execute() => light.IsOn = [[true]];
    public void Undo() => light.IsOn = [[false]];
}

public class Button(ICommand command)
{
    public void Press() => command.[[Execute]]();
}`,
      hints: ['an action that can be done and undone.', 'what happens to the light?', 'undo is the opposite.', 'the button only says \u201Cdo it\u201D.'],
      after: 'The button knows nothing about lights, so it can hold any command.'
    },
    {
      kind: 'write',
      task: 'Write a command <code>Deposit</code>. It receives an account and an amount, adds the amount when it is executed, and takes it away again when it is undone.',
      given: `
public interface ICommand { void Execute(); void Undo(); }

public class Account { public decimal Balance { get; set; } }`,
      start: `public class Deposit
{

}
`,
      checks: [
        ['<code>Deposit</code> is an <code>ICommand</code>', is('Deposit', 'ICommand'), 'end the first line with <code>: ICommand</code>.'],
        ['it receives the account and the amount', /\bDeposit\((Account \w+,decimal \w+|decimal \w+,Account \w+)\)/, 'a command carries everything it needs: <code>Deposit(Account account, decimal amount)</code>.'],
        ['<code>Execute</code> adds the amount', /void Execute\(\)[\s\S]*?Balance(\+=|=\w+\.Balance\+)/, 'write <code>account.Balance += amount</code>.'],
        ['<code>Undo</code> takes it away', /void Undo\(\)[\s\S]*?Balance(-=|=\w+\.Balance-)/, 'do the opposite of <code>Execute</code>.']],
      solution: `
public class Deposit(Account account, decimal amount) : ICommand
{
    public void Execute() => account.Balance += amount;
    public void Undo() => account.Balance -= amount;
}`
    }
  ];
})();
