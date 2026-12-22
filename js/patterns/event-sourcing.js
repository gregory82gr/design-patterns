(function () {
  const h = DPS.h;
  const fold = (evs, upTo) => evs.slice(0, upTo == null ? evs.length : upTo).reduce((b, e) => e.type === 'MoneyDeposited' ? b + e.amount : e.type === 'MoneyWithdrawn' ? b - e.amount : b, 0);
  const lbl = e => e.type === 'AccountOpened' ? 'AccountOpened' : `${e.type} ${e.amount}`;

  DPS.registerPattern({
    id: 'event-sourcing',
    name: 'Event Sourcing',
    section: 'architectural',
    category: 'Application',
    tagline: 'Store every change as an immutable event, and derive current state by replaying them.',
    learn: {
      intro: {
        text: `<p class="muted small">New to aggregates? Read <a href="#/architectural/aggregates">Aggregates</a> first.</p><p>Most applications store <strong>current state</strong>: a row says the balance is \u20AC70, and when it changes the row is overwritten. The history of <em>how</em> it became \u20AC70 is lost, unless someone built a separate audit table. <strong>Event Sourcing</strong> inverts this: the system stores the sequence of <strong>events</strong> that happened (<code>AccountOpened</code>, <code>MoneyDeposited 100</code>, <code>MoneyWithdrawn 30</code>), and current state is derived by <strong>replaying</strong> them.</p><p>Events are facts in the past tense, and they are <strong>immutable</strong> and <strong>append-only</strong>. To handle a command, the aggregate is rebuilt from its event stream, decides whether the command is allowed (for example, enough balance to withdraw), and if so emits new events, which are appended to the stream. Concurrent writers are detected with an <em>expected version</em> check (optimistic concurrency). Because the stream is the source of truth, you can rebuild state as of any point in time, rebuild or create <strong>projections</strong> (read models) from history, and audit everything for free. Long streams are kept fast with <strong>snapshots</strong>.</p><p>The idea is as old as accounting ledgers, and Martin Fowler described it in 2005; Greg Young made it widespread with CQRS, which it pairs with naturally (the event stream feeds the read models). The costs are real: querying current state needs projections, event schemas must evolve without rewriting history (versioning, upcasting), and the mental model is unfamiliar. Use it where history is part of the business, not everywhere.</p>`,
        idea: 'Persist the sequence of domain events instead of the current state; current state, history and read models are all derived from that sequence.',
        how: ['Model changes as past-tense events with the data needed to replay them.', 'Rebuild an aggregate by applying its events in order (a left fold).', 'Handle a command: rebuild, check rules, emit new events, append them with an expected-version check.', 'Build read models with projections that subscribe to the events; add snapshots for long streams.'],
        principles: ['Immutability', 'Append-only log', 'CQRS']
      },
      exampleTitle: 'A bank account as a stream of events',
      problem: `<p>A bank stores <code>Balance</code> in an <code>Accounts</code> table and updates it in place. A customer disputes a fee: \u201Cwhy is my balance \u20AC70?\u201D Support can\u2019t answer without digging through logs. A bug in the interest calculation last month can\u2019t be corrected because the intermediate balances were overwritten. Regulators require a full audit trail.</p>`,
      solution: `<p>The account is a stream <code>account-42</code> of events. <code>BankAccount</code> rebuilds its balance by applying them. <code>Withdraw</code> checks the balance and emits <code>MoneyWithdrawn</code> or refuses. Statements and balances shown on screen are projections. Any past balance is a replay up to that event.</p>`,
      analogy: 'An accountant\u2019s ledger. Nobody erases a line; mistakes are fixed with a new correcting entry. The balance is the sum of the lines, and you can always tell how you got there.',
      participants: [
        ['Event (MoneyDeposited, MoneyWithdrawn)', 'An immutable fact that happened, in the past tense.'],
        ['Event stream (account-42)', 'The ordered events of one aggregate instance.'],
        ['Event store', 'Append-only storage with optimistic concurrency per stream.'],
        ['Aggregate (BankAccount)', 'Rebuilt by applying events; decides on commands and emits new events.'],
        ['Projection (BalanceView, Statement)', 'Builds read models from events.']
      ],
      whenUse: [
        'History is part of the business: finance, ledgers, audit, compliance, logistics tracking.',
        'You need temporal queries (\u201Cstate as of last Tuesday\u201D) or to rebuild read models.',
        'Together with CQRS when many different read models come from the same changes.'
      ],
      whenNot: [
        'Simple CRUD where history has no value.',
        'Teams without experience and no strong need: the learning curve is steep.',
        'Data that must be truly deleted (e.g. GDPR) without a plan such as crypto-shredding.'
      ],
      dotnet: [
        'Marten (on PostgreSQL) provides event streams, projections and snapshots for .NET.',
        'EventStoreDB (KurrentDB) has an official .NET client with append and subscriptions.',
        'Model events as <code>record</code> types; rebuild with <code>events.Aggregate(state, Apply)</code>.',
        'Optimistic concurrency: append with an expected stream version; retry on <code>WrongExpectedVersion</code>.'
      ],
      pros: ['Complete audit history by construction.', 'State at any point in time; read models can be rebuilt or added later.', 'Events integrate naturally with other services.'],
      cons: ['Queries need projections; ad hoc SQL on current state is harder.', 'Event schema versioning is a long-term responsibility.', 'Unfamiliar model; more infrastructure.'],
      related: ['cqrs', 'memento', 'command', 'observer']
    },
    principle: {
      uml: {
        width: 760, height: 320,
        nodes: [
          { id: 'cmd', x: 20, y: 30, w: 150, title: 'Command' },
          { id: 'agg', x: 240, y: 20, w: 210, title: 'Aggregate', methods: ['+ Decide(cmd): Event[]', '+ Apply(event)'] },
          { id: 'store', x: 520, y: 20, w: 220, title: 'Event store', methods: ['+ Append(stream, events, v)', '+ Read(stream)'] },
          { id: 'event', x: 240, y: 170, w: 210, stereo: 'immutable', title: 'Event', fields: ['past tense, facts'] },
          { id: 'proj', x: 520, y: 170, w: 220, title: 'Projection', methods: ['+ When(event)'] },
          { id: 'rm', x: 520, y: 260, w: 220, title: 'Read model' }
        ],
        edges: [
          { id: 'e1', from: 'cmd', to: 'agg', type: 'dep' },
          { id: 'e2', from: 'agg', to: 'event', type: 'dep', label: 'emits / applies' },
          { id: 'e3', from: 'agg', to: 'store', type: 'dep', label: 'append / replay' },
          { id: 'e4', from: 'store', to: 'proj', type: 'dep', label: 'subscribe' },
          { id: 'e5', from: 'proj', to: 'rm', type: 'dep' }
        ],
        notes: [{ x: 20, y: 250, w: 420, text: 'state = events.Aggregate(initial, Apply)' }]
      },
      map: [['event', 'Event', 'MoneyDeposited, MoneyWithdrawn'], ['agg', 'Aggregate', 'BankAccount'], ['store', 'Event store', 'Marten / EventStoreDB, stream account-42'], ['proj', 'Projection', 'BalanceView, Statement']]
    },
    labIntro: 'Deposit and withdraw: nothing is updated in place, events are appended. Try to withdraw more than the balance and watch the aggregate refuse after replaying its stream. Then <b>time-travel</b>: rebuild the balance as it was after any earlier event.',
    uml: {
      width: 900, height: 320,
      nodes: [
        { id: 'handler', x: 20, y: 20, w: 210, title: 'WithdrawHandler', methods: ['+ Handle(cmd)'] },
        { id: 'agg', x: 290, y: 20, w: 260, title: 'BankAccount', fields: ['- balance, version'], methods: ['+ Withdraw(amount): Event[]', '+ Apply(IAccountEvent)'] },
        { id: 'store', x: 620, y: 20, w: 260, title: 'IEventStore', kind: 'interface', stereo: 'interface', methods: ['+ Read(stream)', '+ Append(stream, evs, v)'] },
        { id: 'events', x: 290, y: 200, w: 260, kind: 'interface', stereo: 'interface', title: 'IAccountEvent' },
        { id: 'dep', x: 160, y: 270, w: 190, title: 'MoneyDeposited' },
        { id: 'wd', x: 370, y: 270, w: 190, title: 'MoneyWithdrawn' },
        { id: 'proj', x: 620, y: 200, w: 260, title: 'StatementProjection', methods: ['+ When(event)'] }
      ],
      edges: [
        { id: 'e-h', from: 'handler', to: 'agg', type: 'dep' },
        { id: 'e-store', from: 'handler', to: 'store', type: 'dep', via: [[125, 140], [750, 140]] },
        { id: 'e-ev', from: 'agg', to: 'events', type: 'dep', label: 'emits / applies' },
        { id: 'r-dep', from: 'dep', to: 'events', type: 'realize', via: [[255, 250], [400, 250]] },
        { id: 'r-wd', from: 'wd', to: 'events', type: 'realize', via: [[465, 250], [440, 250]] },
        { id: 'e-proj', from: 'store', to: 'proj', type: 'dep', label: 'subscribe', via: [[850, 170]] }
      ]
    },
    umlHighlight: () => ({ dim: [] }),
    initState: () => ({ events: [{ type: 'AccountOpened', amount: 0 }], view: null, rejected: false }),
    layoutStates: [{ events: [{ type: 'AccountOpened', amount: 0 }, { type: 'MoneyDeposited', amount: 100 }, { type: 'MoneyWithdrawn', amount: 30 }, { type: 'MoneyDeposited', amount: 100 }, { type: 'MoneyWithdrawn', amount: 30 }, { type: 'MoneyDeposited', amount: 100 }, { type: 'MoneyWithdrawn', amount: 30 }], view: 3, rejected: true }],
    code: st => `
// Events: immutable facts, past tense // @events
public interface IAccountEvent; // @events
public sealed record AccountOpened(Guid AccountId, string Owner) : IAccountEvent; // @events
public sealed record MoneyDeposited(decimal Amount, DateTimeOffset At) : IAccountEvent; // @dep
public sealed record MoneyWithdrawn(decimal Amount, DateTimeOffset At) : IAccountEvent; // @wd

public sealed class BankAccount // @agg
{
    public decimal Balance { get; private set; } // never stored, always derived // @agg
    public long Version { get; private set; } // @agg

    public static BankAccount Rebuild(IEnumerable<IAccountEvent> history) => // @rebuild
        history.Aggregate(new BankAccount(), (acc, e) => { acc.Apply(e); return acc; }); // a left fold // @rebuild

    public void Apply(IAccountEvent e) // @apply
    {
        Balance += e switch { MoneyDeposited d => d.Amount, MoneyWithdrawn w => -w.Amount, _ => 0 }; // @apply
        Version++; // @apply
    }

    public IReadOnlyList<IAccountEvent> Deposit(decimal amount) => [new MoneyDeposited(amount, DateTimeOffset.UtcNow)]; // @deposit
    public IReadOnlyList<IAccountEvent> Withdraw(decimal amount) => // decide, don't mutate // @withdraw
        amount > Balance ? throw new InsufficientFundsException(Balance, amount) // @withdraw-rule
                         : [new MoneyWithdrawn(amount, DateTimeOffset.UtcNow)]; // @withdraw
}

public sealed class WithdrawHandler(IEventStore store) // @handler
{
    public async Task Handle(Withdraw cmd, CancellationToken ct) // @handler
    {
        var stream = $"account-{cmd.AccountId}"; // @handler
        var account = BankAccount.Rebuild(await store.Read(stream, ct)); // replay // @h-read
        var newEvents = account.Withdraw(cmd.Amount); // @h-decide
        await store.Append(stream, newEvents, expectedVersion: account.Version, ct); // append-only + optimistic concurrency // @h-append
    }
}

// Time travel: the balance after event #n is just a shorter replay // @travel
var then = BankAccount.Rebuild((await store.Read(stream, ct)).Take(n)); // @travel`,
    runtime: st => {
      const evs = st.events;
      const shown = evs.slice(-6);
      const off = evs.length - shown.length;
      const bal = fold(evs, st.view);
      const objs = [
        { id: 'client', x: 10, y: 30, w: 140, label: ': Teller app', sub: 'commands', round: true },
        { id: 'agg', x: 220, y: 30, w: 230, label: ': BankAccount', sub: st.view != null ? `balance as of #${st.view}: \u20AC${bal}` : `balance \u20AC${bal} \u00B7 v${evs.length}`, cls: st.rejected ? 'err' : 'core' },
        { id: 'proj', x: 560, y: 30, w: 220, label: ': Statement (projection)', sub: `${evs.length - 1} lines` },
        { id: 'store', x: 10, y: 140, w: 140, label: ': Event store', sub: 'account-42' }
      ];
      shown.forEach((e, i) => objs.push({ id: 'ev' + (off + i), x: 170 + i * 103, y: 140, w: 98, label: `#${off + i + 1}`, sub: lbl(e).replace('Money', '').replace('AccountOpened', 'Opened'),
        cls: st.view != null && off + i >= st.view ? 'ghost' : e.type === 'MoneyWithdrawn' ? 'err' : 'active' }));
      const links = [
        { id: 'l-cmd', from: 'client', to: 'agg', type: 'dep' },
        { id: 'l-store', from: 'agg', to: 'store', type: 'dep', via: [[250, 110], [80, 110]] },
        { id: 'l-proj', from: 'store', to: 'proj', type: 'dep', dashed: true, via: [[80, 240], [780, 240], [780, 120], [670, 120]] }
      ];
      return { width: 790, height: 260, objects: objs, links, frames: [{ x: 160, y: 120, w: 625, h: 80, label: 'stream account-42 (append-only)' }] };
    },
    controls: api => h('div', { class: 'ctl-row' },
      h('div', { class: 'ctl ctl-actions' },
        h('button', { class: 'btn btn-primary', onclick: () => api.run('deposit', 100) }, 'Deposit \u20AC100'),
        h('button', { class: 'btn', onclick: () => api.run('withdraw', 30) }, 'Withdraw \u20AC30'),
        h('button', { class: 'btn', onclick: () => api.run('withdraw', 500) }, 'Withdraw \u20AC500'),
        h('button', { class: 'btn', onclick: () => api.run('travel') }, 'Time travel'))),
    updateControls: () => {},
    actions: {
      deposit: (st, amt) => {
        const n = st.events.length;
        return [
          { text: `A deposit of \u20AC${amt}. The handler first <b>replays</b> the stream: ${n} event${n > 1 ? 's' : ''} folded into a balance of \u20AC${fold(st.events)}.`, lines: ['h-read', 'rebuild', 'apply'], uml: { nodes: ['handler', 'store', 'agg'], edges: ['e-store', 'e-h'] },
            rt: { objects: ['client', 'agg', 'store'], links: ['l-cmd', 'l-store'] }, msg: [{ from: 'client', to: 'agg', label: `Deposit(${amt})` }, { kind: 'return', from: 'store', to: 'agg', label: `${n} events` }], after: x => { x.view = null; x.rejected = false; } },
          { text: 'The aggregate decides and returns a new event. Nothing is overwritten: no <code>UPDATE Balance</code> anywhere.', lines: ['deposit', 'dep'], uml: { nodes: ['agg', 'dep'], edges: ['e-ev', 'r-dep'] }, rt: { objects: ['agg'] }, msg: { kind: 'create', from: 'agg', to: 'agg', label: `MoneyDeposited ${amt}` } },
          { text: `The event is <b>appended</b> with <code>expectedVersion: ${n}</code>. If someone else appended in the meantime, the store rejects it and the command is retried.`, lines: ['h-append'], uml: { nodes: ['store'], edges: ['e-store'] },
            rt: { objects: ['agg', 'store', 'ev' + n], links: ['l-store'] }, msg: { from: 'agg', to: 'store', label: `Append(v${n})` }, after: x => { x.events.push({ type: 'MoneyDeposited', amount: amt }); } },
          { text: 'Subscribed projections receive the new event and update their read models, here the customer\u2019s statement.', lines: [], uml: { nodes: ['proj'], edges: ['e-proj'] }, rt: { objects: ['store', 'proj'], links: ['l-proj'] }, msg: { from: 'store', to: 'proj', label: 'When(MoneyDeposited)' },
            log: { text: `#${n + 1} MoneyDeposited ${amt} \u2192 balance \u20AC${fold(st.events) + amt}`, kind: 'ok' } }
        ];
      },
      withdraw: (st, amt) => {
        const n = st.events.length, bal = fold(st.events);
        const steps = [
          { text: `Withdraw \u20AC${amt}. Replay the stream (${n} events) to rebuild the current balance: \u20AC${bal}.`, lines: ['h-read', 'rebuild', 'apply'], uml: { nodes: ['handler', 'store', 'agg'], edges: ['e-store', 'e-h'] },
            rt: { objects: ['client', 'agg', 'store'], links: ['l-cmd', 'l-store'] }, msg: [{ from: 'client', to: 'agg', label: `Withdraw(${amt})` }, { kind: 'return', from: 'store', to: 'agg', label: `${n} events` }], after: x => { x.view = null; x.rejected = false; } }
        ];
        if (amt > bal) {
          steps.push({ text: `The rule runs on the rebuilt state: \u20AC${amt} &gt; \u20AC${bal}. The aggregate throws <code>InsufficientFundsException</code>. No event is created, so nothing is stored; a rejected command leaves no trace in the stream (you may log it elsewhere).`, lines: ['withdraw-rule'],
            uml: { nodes: ['agg'] }, rt: { objects: ['agg', 'client'] }, msg: { kind: 'err', from: 'agg', to: 'client', label: 'InsufficientFunds' }, after: x => { x.rejected = true; },
            log: { text: `Withdraw ${amt} rejected: balance is \u20AC${bal}`, kind: 'err' } });
          return steps;
        }
        steps.push(
          { text: 'Enough balance: the aggregate emits <code>MoneyWithdrawn</code>.', lines: ['withdraw', 'h-decide', 'wd'], uml: { nodes: ['agg', 'wd'], edges: ['e-ev', 'r-wd'] }, rt: { objects: ['agg'] }, msg: { kind: 'create', from: 'agg', to: 'agg', label: `MoneyWithdrawn ${amt}` } },
          { text: `Append with <code>expectedVersion: ${n}</code>. The stream grows; earlier events are untouched.`, lines: ['h-append'], uml: { nodes: ['store'], edges: ['e-store'] },
            rt: { objects: ['agg', 'store', 'ev' + n], links: ['l-store'] }, msg: { from: 'agg', to: 'store', label: `Append(v${n})` }, after: x => { x.events.push({ type: 'MoneyWithdrawn', amount: amt }); },
            log: { text: `#${n + 1} MoneyWithdrawn ${amt} \u2192 balance \u20AC${bal - amt}`, kind: 'ok' } }
        );
        return steps;
      },
      travel: st => {
        const n = st.events.length;
        if (n < 3) return [{ text: 'Add a few deposits and withdrawals first, so there is some history to travel through.', lines: [], log: { text: 'Not enough history yet', kind: 'warn' } }];
        const k = Math.max(1, Math.ceil(n / 2));
        return [
          { text: `Which balance did the customer have after event #${k}? Read the stream and replay only the first ${k} events.`, lines: ['travel', 'rebuild'], uml: { nodes: ['store', 'agg'] },
            rt: { objects: ['store', 'agg'], links: ['l-store'] }, msg: { kind: 'return', from: 'store', to: 'agg', label: `Take(${k})` }, after: x => { x.view = k; x.rejected = false; } },
          { text: `The balance then was <b>\u20AC${fold(st.events, k)}</b>; today it is \u20AC${fold(st.events)}. With state-based storage this number would be gone. Later events are grayed out: they are not applied in this replay.`, lines: ['travel'],
            uml: { nodes: ['agg'] }, rt: { objects: ['agg'] }, log: { text: `Balance after #${k}: \u20AC${fold(st.events, k)} (now \u20AC${fold(st.events)})`, kind: 'info' } },
          { text: 'Back to the present: replaying the full stream gives the current state again.', lines: ['rebuild'], uml: { nodes: ['agg'] }, rt: { objects: ['agg'] }, after: x => { x.view = null; } }
        ];
      }
    },
    quiz: [
      { q: 'What is the source of truth in Event Sourcing?', options: ['The current-state table', 'The append-only sequence of events', 'The projections', 'The latest snapshot of the aggregate'], answer: 1, explain: 'Everything else is derived from the events.' },
      { q: 'How is an aggregate\u2019s current state obtained?', options: ['SELECT the current row by id', 'Replay (fold) its events in order', 'Read it from the projection', 'Load the latest command'], answer: 1, explain: 'state = events.Aggregate(initial, Apply).' },
      { q: 'A withdrawal would overdraw the account. What is stored?', options: ['A MoneyWithdrawn event with a negative balance', 'Nothing: the command is rejected, no event', 'A WithdrawalFailed event that changes the balance', 'The withdrawal, marked for later rollback'], answer: 1, explain: 'Events record facts that happened; a rejected command didn\u2019t change anything.' },
      { q: 'How are concurrent writes to the same stream detected?', options: ['Locks on the read model rows for the stream', 'Append with an expected version number', 'Comparing event timestamps', 'A distributed transaction'], answer: 1, explain: 'If the stream moved on, the append fails and the command is retried.' },
      { q: 'How do you fix a wrong event that was already stored?', options: ['Edit the stored event', 'Delete the event and replay the stream', 'Append a compensating/correcting event', 'Change the projection only'], answer: 2, explain: 'Like a ledger: history is never rewritten.' },
      { q: 'Why does Event Sourcing pair well with CQRS?', options: ['Event Sourcing removes the need for commands', 'Queries need projections fed by the events', 'CQRS stores the events for it', 'Both require MediatR'], answer: 1, explain: 'The event stream naturally feeds many read models.' }
    ]
  });
})();
