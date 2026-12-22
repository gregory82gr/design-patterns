/* Practice steps: Liskov Substitution. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['lsp'] = [
    {
      kind: 'gaps',
      task: 'A penguin is a bird, but it can\u2019t fly. If <code>Bird</code> has a method <code>Fly</code>, a penguin must break its promise. So flying moves to its own interface. Complete it.',
      code: `
public abstract class Bird
{
    public abstract string Eat();
}

public interface IFlyer { string Fly(); }

public class Swallow : Bird, [[IFlyer]]
{
    public override string Eat() => "insects";
    public string Fly() => "up and away";
}

public class Penguin : [[Bird]]
{
    public [[override]] string Eat() => "fish";
}`,
      hints: ['a swallow can fly: which interface says so?', 'a penguin is still a bird, and nothing more.', 'which keyword replaces an abstract method of the base class?'],
      after: 'Code that asks for an <code>IFlyer</code> can never get a penguin by mistake.'
    },
    {
      kind: 'write',
      task: 'Every <code>Account</code> lets you pay money in. Only some let you take it out. Write a class <code>SavingsAccount</code> that accepts deposits and does <b>not</b> pretend that it allows withdrawals.',
      given: `
public abstract class Account
{
    public decimal Balance { get; protected set; }
    public abstract void Deposit(decimal amount);
}

public interface IWithdrawable { void Withdraw(decimal amount); }`,
      start: `public class SavingsAccount
{

}
`,
      checks: [
        ['<code>SavingsAccount</code> is an <code>Account</code>', is('SavingsAccount', 'Account'), 'put <code>: Account</code> after the name of the class.'],
        ['it overrides <code>Deposit</code>', /override void Deposit\(decimal \w+\)/, '<code>Deposit</code> is abstract, so write <code>public override void Deposit(decimal amount)</code>.'],
        ['the deposit changes the balance', /Balance(\+=|=(this\.)?Balance\+)/, 'add the amount to <code>Balance</code>.'],
        ['no <code>Withdraw</code>, not even one that throws', /^(?![\s\S]*(Withdraw|throw ))/, 'remove everything about withdrawals. A promise that is never made can\u2019t be broken.']],
      solution: `
public class SavingsAccount : Account
{
    public override void Deposit(decimal amount) => Balance += amount;
}`
    }
  ];
})();
