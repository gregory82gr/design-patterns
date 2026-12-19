(function () {
  const h = DPS.h;
  const eur = n => '\u20AC' + n.toLocaleString('en');
  const H = [
    { id: 'fraud', cls: 'FraudCheckHandler', who: 'Fraud check', limit: null, optional: true },
    { id: 'lead', cls: 'TeamLeadApprover', who: 'Team lead (Kostas)', limit: 500 },
    { id: 'manager', cls: 'ManagerApprover', who: 'Manager (Anna)', limit: 5000 },
    { id: 'director', cls: 'DirectorApprover', who: 'Director (Petros)', limit: 50000 },
    { id: 'board', cls: 'BoardApprover', who: 'Board', limit: Infinity }
  ];

  DPS.registerPattern({
    id: 'chain-of-responsibility',
    name: 'Chain of Responsibility',
    section: 'gof',
    category: 'Behavioral',
    tagline: 'Pass a request along a chain of handlers until one of them handles it.',
    learn: {
      intro: {
        text: `<p>Chain of Responsibility is a behavioral pattern for requests that <em>more than one object could handle</em>, where the sender shouldn\u2019t have to know which one. Instead of a big <code>if/else</code> that decides who handles what, the handlers are linked in a <strong>chain</strong>. The request enters at the first handler; each handler either handles it or passes it to its <em>successor</em>.</p><p>This turns a hard-coded decision into a <em>configuration</em>: which handlers exist, and in what order, is decided when the chain is assembled, and can change without touching the sender or the other handlers. Each handler knows only its own rule and its successor.</p><p>Two variants are common. In the classic GoF form exactly one handler handles the request and the rest never see it (approval limits, event bubbling in UIs). In the <strong>pipeline</strong> form every handler does some work and decides whether to call the next one, which is exactly how ASP.NET Core middleware and <code>HttpClient</code> <code>DelegatingHandler</code>s work.</p>`,
        idea: 'Give several objects a chance to handle a request by linking them in a chain; each one handles it or forwards it.',
        how: ['Define a handler abstraction with Handle(request) and a reference to the next handler.', 'In each concrete handler, check whether it can handle the request; otherwise call next.', 'Assemble the chain in the composition root, in the desired order.', 'Send requests only to the head of the chain.'],
        principles: ['Loose coupling of sender and receiver', 'Single Responsibility', 'Open/Closed Principle']
      },
      exampleTitle: 'Expense approval limits',
      problem: `<p>Employees submit expense claims. A team lead may approve up to \u20AC500, a manager up to \u20AC5,000, a director up to \u20AC50,000, and anything above goes to the board. The first implementation was a method with four <code>if</code> branches that also sent the e-mails. Then finance asked for a fraud check that runs first, HR wanted a special rule for training costs, and every change reopened the same method.</p>`,
      solution: `<p>Each approval level becomes an <code>ApprovalHandler</code> with its own limit and a <code>Next</code> handler. The chain is assembled once: fraud check \u2192 team lead \u2192 manager \u2192 director \u2192 board. The expense service just calls <code>chain.Handle(claim)</code>. Adding the fraud check or a training rule means inserting a handler; reordering means changing the assembly, not the handlers.</p>`,
      analogy: 'Calling technical support. The first-line agent handles common problems; if they can\u2019t, they escalate to second line, then to engineering. You only ever dial one number.',
      participants: [
        ['Handler (ApprovalHandler)', 'Declares Handle(request) and holds the next handler.'],
        ['ConcreteHandler (TeamLeadApprover, ManagerApprover, ...)', 'Handles requests it is responsible for; forwards the rest.'],
        ['Client (ExpenseService)', 'Sends the request to the first handler of the chain.']
      ],
      whenUse: [
        'More than one object may handle a request and the handler isn\u2019t known in advance.',
        'The set of handlers or their order should be configurable.',
        'You want processing steps (logging, auth, validation) composed as a pipeline.'
      ],
      whenNot: [
        'Exactly one handler is always responsible: call it directly.',
        'It is essential that every request is handled: an unterminated chain can silently drop requests, so add a final catch-all.',
        'The chain is so long that debugging "who handled this?" becomes hard; add logging or use explicit routing.'
      ],
      dotnet: [
        'ASP.NET Core middleware: each component receives <code>next</code> and decides whether to call it.',
        '<code>HttpClient</code> message handlers: a chain of <code>DelegatingHandler</code>s (retry, logging, auth) ends in the socket handler.',
        'WPF/WinUI routed events bubble up the visual tree until a handler sets <code>Handled = true</code>.',
        'MediatR pipeline behaviors and <code>IExceptionHandler</code> chains in ASP.NET Core 8.'
      ],
      pros: ['The sender doesn\u2019t know who handles the request.', 'Handlers and their order are configurable at runtime.', 'Each handler has a single rule (SRP); new handlers don\u2019t change existing ones (OCP).'],
      cons: ['A request may reach the end of the chain unhandled.', 'Harder to trace which handler processed a request.'],
      related: ['command', 'composite', 'decorator', 'mediator']
    },
    principle: {
      uml: {
        width: 680, height: 290,
        nodes: [
          { id: 'client', x: 20, y: 30, w: 120, title: 'Client' },
          { id: 'handler', x: 230, y: 20, w: 230, stereo: 'abstract', title: 'Handler', fields: ['# next: Handler'], methods: ['+ SetNext(h: Handler)', '~+ Handle(request)'] },
          { id: 'h1', x: 150, y: 210, w: 180, title: 'ConcreteHandler1', methods: ['+ Handle(request)'] },
          { id: 'h2', x: 360, y: 210, w: 180, title: 'ConcreteHandler2', methods: ['+ Handle(request)'] }
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'handler', type: 'assoc' },
          { id: 'i1', from: 'h1', to: 'handler', type: 'inherit', via: [[240, 170], [345, 170]] },
          { id: 'i2', from: 'h2', to: 'handler', type: 'inherit', via: [[450, 170], [345, 170]] },
          { id: 'self', from: 'handler', to: 'handler', type: 'aggregate', label: 'next', via: [[500, 60], [500, 5], [400, 5]] }
        ],
        notes: [{ x: 500, y: 100, w: 170, text: 'Handle(r):\n  if can handle r:\n    handle it\n  else next?.Handle(r)' }]
      },
      map: [['handler', 'Handler', 'ApprovalHandler'], ['h1', 'ConcreteHandler', 'FraudCheckHandler, TeamLeadApprover, ManagerApprover, DirectorApprover, BoardApprover'], ['client', 'Client', 'ExpenseService']]
    },
    labIntro: 'Set an amount and press <b>Submit expense</b>. The claim enters the chain at the first handler and moves along until someone is allowed to approve it. Tick <b>Fraud check</b> to insert a new handler at the front without changing any other class.',
    uml: {
      width: 900, height: 360,
      nodes: [
        { id: 'client', x: 20, y: 30, w: 180, title: 'ExpenseService', methods: ['+ Submit(claim)'] },
        { id: 'handler', x: 290, y: 20, w: 300, stereo: 'abstract', title: 'ApprovalHandler', fields: ['+ Next: ApprovalHandler?'], methods: ['~+ Handle(claim): Decision', '# Forward(claim): Decision'] },
        { id: 'fraud', x: 20, y: 240, w: 160, opt: false, title: 'FraudCheckHandler' },
        { id: 'lead', x: 195, y: 240, w: 160, title: 'TeamLeadApprover', fields: ['limit 500'] },
        { id: 'manager', x: 370, y: 240, w: 160, title: 'ManagerApprover', fields: ['limit 5,000'] },
        { id: 'director', x: 545, y: 240, w: 160, title: 'DirectorApprover', fields: ['limit 50,000'] },
        { id: 'board', x: 720, y: 240, w: 160, title: 'BoardApprover', fields: ['no limit'] }
      ],
      edges: [
        { id: 'e-client', from: 'client', to: 'handler', type: 'assoc', label: 'head' },
        { id: 'e-next', from: 'handler', to: 'handler', type: 'aggregate', label: 'Next', via: [[640, 60], [640, 5], [500, 5]] },
        ...['fraud', 'lead', 'manager', 'director', 'board'].map((k, i) => ({ id: 'i-' + k, from: k, to: 'handler', type: 'inherit', via: [[[100, 275, 450, 625, 800][i], 190], [440, 190]] }))
      ]
    },
    umlHighlight: st => ({ dim: st.fraud ? [] : ['fraud'] }),
    initState: () => ({ amount: 3200, fraud: false, at: null, result: null }),
    layoutStates: [{ fraud: true, at: 'manager', result: 'ok' }],
    code: st => `
public sealed record ExpenseClaim(string Employee, decimal Amount, string Purpose); // @claim

public abstract class ApprovalHandler // @handler
{
    public ApprovalHandler? Next { get; set; } // @next
    public abstract Decision Handle(ExpenseClaim c); // @handle
    protected Decision Forward(ExpenseClaim c) => // @forward
        Next?.Handle(c) ?? Decision.Rejected("No one may approve this"); // @forward
}

public sealed class FraudCheckHandler(IFraudScore score) : ApprovalHandler // @fraud
{
    public override Decision Handle(ExpenseClaim c) => // @fraud
        score.For(c) > 0.9 ? Decision.Rejected("Suspicious claim") : Forward(c); // @fraud-check
}

public sealed class LimitApprover(string role, decimal limit) : ApprovalHandler // @limit
{
    public override Decision Handle(ExpenseClaim c) => // @limit
        c.Amount <= limit ? Decision.Approved(by: role) : Forward(c); // @limit-check
}
// TeamLeadApprover = LimitApprover("Team lead", 500m), ManagerApprover = ("Manager", 5_000m), ...

// Composition root: the chain is configuration
ApprovalHandler BuildChain(IFraudScore score) // @build
{
    var lead = new LimitApprover("Team lead", 500m); // @build
    lead.Next = new LimitApprover("Manager", 5_000m); // @build
    lead.Next.Next = new LimitApprover("Director", 50_000m); // @build
    lead.Next.Next.Next = new BoardApprover(); // @build
    return ${st.fraud ? 'new FraudCheckHandler(score) { Next = lead }; // new head' : 'lead;'} // @head
}

// Client: one call, no knowledge of who approves
Decision d = chain.Handle(new ExpenseClaim("maria", ${st.amount}m, "Conference")); // @client`,
    runtime: st => {
      const list = H.filter(x => !x.optional || st.fraud);
      const w = 132, gap = 12, x0 = 15;
      const objects = [{ id: 'client', x: x0, y: 20, w: 170, label: ': ExpenseService', sub: `claim ${eur(st.amount)}` }];
      list.forEach((x, i) => objects.push({ id: x.id, x: x0 + i * (w + gap), y: 120, w, label: `: ${x.cls.replace('Approver', '').replace('Handler', '')}`, sub: x.limit === null ? 'score check' : (x.limit === Infinity ? 'no limit' : `\u2264 ${eur(x.limit)}`), cls: st.at === x.id ? (st.result === 'ok' ? 'active' : 'err') : (x.optional ? 'core' : '') }));
      const links = [{ id: 'l-head', from: 'client', to: list[0].id, label: 'head' }];
      for (let i = 0; i < list.length - 1; i++) links.push({ id: `l-${list[i].id}`, from: list[i].id, to: list[i + 1].id, label: 'Next' });
      if (st.result) objects.push({ id: 'result', x: 380, y: 20, w: 250, round: true, label: st.result === 'ok' ? `Approved by ${H.find(x => x.id === st.at).who}` : 'Rejected', sub: '', cls: st.result === 'ok' ? 'active' : 'err' });
      return { width: Math.max(740, x0 + list.length * (w + gap)), height: 200, objects, links };
    },
    controls: api => {
      const out = h('output', { class: 'range-val' });
      const vals = [120, 480, 900, 3200, 12000, 48000, 75000];
      const range = h('input', { type: 'range', min: 0, max: vals.length - 1, step: 1, value: 3, 'aria-label': 'Amount', oninput: e => { const v = vals[+e.target.value]; out.textContent = eur(v); api.run(s => { s.amount = v; s.at = null; s.result = null; }); } });
      out.textContent = eur(api.state.amount);
      const chk = h('input', { type: 'checkbox', class: 'fraud-chk', onchange: e => api.run(s => { s.fraud = e.target.checked; s.at = null; s.result = null; }) });
      return h('div', { class: 'ctl-row' },
        h('label', { class: 'ctl' }, h('span', null, 'Amount'), h('div', { class: 'range-wrap' }, range, out)),
        h('label', { class: 'ctl ctl-check' }, chk, h('span', null, 'Fraud check at the head of the chain')),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('submit', false) }, 'Submit expense'),
          h('button', { class: 'btn', onclick: () => api.run('submit', true) }, 'Submit a suspicious claim')));
    },
    updateControls: (root, st) => { const c = root.querySelector('.fraud-chk'); if (c) c.checked = st.fraud; },
    actions: {
      submit: (st, suspicious) => {
        const list = H.filter(x => !x.optional || st.fraud);
        const steps = [{
          text: `<code>ExpenseService</code> sends the ${eur(st.amount)} claim to the <strong>head</strong> of the chain. It doesn\u2019t know how many handlers there are or who will decide.`,
          lines: ['client'], uml: { nodes: ['client', 'handler'], edges: ['e-client'] }, rt: { objects: ['client', list[0].id], links: ['l-head'] },
          msg: { from: 'client', to: list[0].id, label: `Handle(${eur(st.amount)})` }, after: x => { x.at = null; x.result = null; }
        }];
        for (let i = 0; i < list.length; i++) {
          const x = list[i], next = list[i + 1];
          if (x.limit === null) {
            if (suspicious) {
              steps.push({ text: '<code>FraudCheckHandler</code> scores the claim at 0.97 and <strong>stops the chain</strong>: it rejects the claim itself. No approver ever sees it.', lines: ['fraud-check'], uml: { nodes: ['fraud'] }, rt: { objects: ['fraud'] }, after: s => { s.at = 'fraud'; s.result = 'rejected'; }, log: { text: 'FraudCheck: score 0.97 \u2192 Rejected ("Suspicious claim")', kind: 'err' } });
              return steps;
            }
            steps.push({ text: '<code>FraudCheckHandler</code> scores the claim (0.12, fine). It is not its job to approve, so it calls <code>Forward(c)</code>.', lines: ['fraud-check', 'forward'], uml: { nodes: ['fraud', 'handler'], edges: ['e-next'] }, rt: { objects: ['fraud', next.id], links: ['l-fraud'] },
              msg: { from: 'fraud', to: next.id, label: 'Handle(claim)' }, log: { text: 'FraudCheck: score 0.12 \u2192 forward', kind: 'info' } });
            continue;
          }
          if (st.amount <= x.limit) {
            steps.push({ text: `<code>${x.who}</code>: ${eur(st.amount)} is within the limit${x.limit === Infinity ? '' : ` of ${eur(x.limit)}`}. This handler <strong>handles</strong> the request and the chain stops here.`, lines: x.id === 'board' ? ['handle'] : ['limit-check'], uml: { nodes: [x.id] }, rt: { objects: [x.id] },
              after: s => { s.at = x.id; s.result = 'ok'; }, log: { text: `${x.who}: Approved ${eur(st.amount)}`, kind: 'ok' } });
            if (suspicious && !st.fraud) steps.push({ text: 'Without a fraud check in the chain, the suspicious claim was approved. Tick the checkbox to insert the handler at the head; no existing class changes.', lines: ['head'], uml: { nodes: ['fraud'] }, rt: { objects: [x.id] }, log: { text: '// suspicious claim approved: no fraud handler in the chain', kind: 'warn' } });
            return steps;
          }
          steps.push({ text: `<code>${x.who}</code> may approve up to ${eur(x.limit)}. ${eur(st.amount)} is above that, so it calls <code>Forward(c)</code> and passes the claim on.`, lines: ['limit-check', 'forward'], uml: { nodes: [x.id, 'handler'], edges: ['e-next'] }, rt: { objects: [x.id, next.id], links: ['l-' + x.id] },
            msg: { from: x.id, to: next.id, label: 'Handle(claim)' }, log: { text: `${x.who}: above ${eur(x.limit)} \u2192 forward`, kind: 'info' } });
        }
        return steps;
      }
    },
    quiz: [
      { q: 'What does the sender of a request know in Chain of Responsibility?', options: ['Which handler will process it', 'Only the head of the chain', 'Every handler in the chain', 'The last handler'], answer: 1, explain: 'That is the decoupling: who handles the request is decided by the chain.' },
      { q: 'How do you add a fraud check before all approvers?', options: ['Add a fraud check inside every approver', 'Add a new handler as the new head of the chain', 'Add a new if at the top of ExpenseService.Approve', 'Subclass the first approver'], answer: 1, explain: 'The chain is configuration; inserting a handler doesn\u2019t change the others.' },
      { q: 'What risk must you design for?', options: ['Requests handled twice by two different handlers', 'A request reaching the end of the chain unhandled', 'Handlers knowing the next handler', 'Handlers being created too often'], answer: 1, explain: 'Add a terminal handler or a default decision.' },
      { q: 'Which ASP.NET Core feature is a chain of responsibility (pipeline variant)?', options: ['Middleware with next()', 'Razor view components', 'Options binding', 'Tag helpers'], answer: 0, explain: 'Each middleware may short-circuit or call the next one.' },
      { q: 'Chain of Responsibility vs Decorator?', options: ['A decorator may stop the request; a handler always forwards', 'A handler may stop the request; a decorator always forwards', 'A handler changes the interface; a decorator keeps it', 'Only decorators are linked to the next object'], answer: 1, explain: 'The pipeline variant blurs the line; intent decides the name.' }
    ]
  });
})();
