DPS.patterns['event-sourcing'].without = {
  title: 'Without the pattern',
  intro: `<p>The usual approach is <strong>state-based persistence</strong>: one row per account, updated in place. It is simple and fast to query, but each <code>UPDATE</code> destroys the previous value. Any history you need later must be captured separately, and only for the questions you thought of in advance.</p>`,
  naive: {
    label: 'Update the current state in place',
    code: `
public sealed class AccountService(ShopDbContext db) // @svc
{
    public async Task Withdraw(Guid id, decimal amount) // @withdraw
    {
        var acc = await db.Accounts.FindAsync(id); // @withdraw
        if (acc!.Balance < amount) throw new InsufficientFundsException(); // @withdraw
        acc.Balance -= amount; // the old value is gone // @update
        db.AuditLog.Add(new($"Withdraw {amount}")); // optional, free text, often forgotten // @audit
        await db.SaveChangesAsync(); // @update
    }
}
// Accounts table: Id | Owner | Balance  (just the latest number) // @table`,
    uml: { width: 560, height: 180, nodes: [
      { id: 'svc', x: 20, y: 20, w: 200, title: 'AccountService' },
      { id: 'table', x: 300, y: 20, w: 240, title: 'Accounts', fields: ['Id, Owner, Balance'] },
      { id: 'audit', x: 300, y: 110, w: 240, title: 'AuditLog (free text)' }
    ], edges: [
      { id: 'a', from: 'svc', to: 'table', type: 'dep', label: 'UPDATE' },
      { id: 'b', from: 'svc', to: 'audit', type: 'dep', dashed: true }
    ] }
  },
  pattern: {
    label: 'Event Sourcing',
    code: `
public sealed record MoneyWithdrawn(decimal Amount, DateTimeOffset At) : IAccountEvent; // @events
var account = BankAccount.Rebuild(await store.Read(stream)); // @replay
await store.Append(stream, account.Withdraw(amount), account.Version); // @append
public sealed class StatementProjection { /* builds read models from events */ } // @proj`,
    uml: { width: 600, height: 220, nodes: [
      { id: 'agg', x: 20, y: 20, w: 170, title: 'BankAccount' },
      { id: 'stream', x: 240, y: 20, w: 200, title: 'Stream account-42', fields: ['#1 Opened', '#2 Deposited 100', '#3 Withdrawn 30'] },
      { id: 'proj', x: 20, y: 150, w: 170, title: 'BalanceView' },
      { id: 'newproj', x: 240, y: 150, w: 200, opt: true, title: 'AvgDepositProjection' },
      { id: 'query', x: 460, y: 150, w: 130, opt: true, title: 'Rich query' }
    ], edges: [
      { id: 'p1', from: 'agg', to: 'stream', type: 'dep', label: 'append' },
      { id: 'p2', from: 'stream', to: 'proj', type: 'dep', via: [[300, 175]] }
    ] }
  },
  scenarios: [
    {
      label: '\u201CWhy is my balance \u20AC70?\u201D',
      text: 'A customer disputes their balance and support must explain it.',
      naive: { lines: ['update', 'audit'], nodes: ['table', 'audit'], verdict: 'err', result: 'The table only says 70. The audit log, if it was written, has free text that may be incomplete.', metrics: { 'history available': 'partial' } },
      pattern: { lines: ['events'], nodes: ['stream'], verdict: 'ok', result: 'Read the stream: opened, +100, \u221230. The explanation is the data itself.', metrics: { 'history available': 'complete' } }
    },
    {
      label: 'A new report over past data',
      text: 'Marketing asks for the average deposit size per month for the last two years.',
      naive: { lines: ['table'], nodes: ['table'], verdict: 'err', result: 'Deposits were never stored individually; only the resulting balances. The report can start from today.', metrics: { 'months of data': 0 } },
      pattern: { lines: ['proj'], nodes: ['newproj', 'stream'], show: ['newproj'], verdict: 'ok', result: 'Write a new projection and replay all historical events into it. The report has two years of data on day one.', metrics: { 'months of data': 24 } }
    },
    {
      label: 'List accounts with balance over \u20AC10,000',
      text: 'Compliance needs a quick ad hoc query across all accounts.',
      naive: { lines: ['table'], nodes: ['table'], verdict: 'ok', result: '<code>SELECT * FROM Accounts WHERE Balance &gt; 10000</code>. State-based storage is great at ad hoc queries.', metrics: { 'effort': '1 SQL query' } },
      pattern: { lines: ['proj'], nodes: ['proj', 'query'], show: ['query'], verdict: 'warn', result: 'The honest cost: streams can\u2019t be queried across accounts. You need a projection (like <code>BalanceView</code>) and must keep it up to date.', metrics: { 'effort': 'projection needed' } }
    }
  ],
  smells: [
    ['Lost history', 'Updates in place destroy the information needed later.'],
    ['Bolted-on audit', 'Audit tables written by hand, inconsistently.'],
    ['Reports limited to \u201Cfrom now on\u201D', 'New questions about the past can\u2019t be answered.']
  ],
  solid: [
    ['ocp', 'restored', 'New read models are new projections over existing events; the write side is closed.'],
    ['srp', 'supports', 'The aggregate decides; projections shape data for reading.']
  ],
  takeaway: '<p>Event Sourcing trades simple queries for complete history. It shines where the history <em>is</em> the business; elsewhere, state-based storage with good auditing is usually enough.</p>'
};
