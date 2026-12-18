DPS.patterns['chain-of-responsibility'].without = {
  title: 'Without the pattern',
  intro: `<p>The first version of approval logic is almost always a cascade of <code>if</code>/<code>else if</code>. Every rule (limits, checks, special cases) and its order are hard-coded in one method, and the method also knows every approver and how to notify them.</p>`,
  naive: {
    label: 'if / else if cascade',
    code: `
public sealed class ExpenseService(IMailer mail, IFraudScore fraud) // @class
{
    public Decision Submit(ExpenseClaim c) // @submit
    {
        if (fraud.For(c) > 0.9) return Decision.Rejected("Suspicious"); // added later // @fraud
        if (c.Purpose == "Training" && c.Amount <= 2_000) // HR special case // @training
            return Approve(c, "HR"); // @training
        if (c.Amount <= 500) return Approve(c, "Team lead"); // @lead
        else if (c.Amount <= 5_000) return Approve(c, "Manager"); // @manager
        else if (c.Amount <= 50_000) return Approve(c, "Director"); // @director
        else return Approve(c, "Board"); // @board
    }
}`,
    uml: { width: 600, height: 200, nodes: [
      { id: 'service', x: 20, y: 20, w: 260, title: 'ExpenseService', methods: ['+ Submit(claim)', '  fraud, HR, 500, 5k, 50k, board'] },
      { id: 'mail', x: 380, y: 20, w: 180, title: 'IMailer' },
      { id: 'fraud', x: 380, y: 100, w: 180, title: 'IFraudScore' }
    ], edges: [
      { id: 'e1', from: 'service', to: 'mail', type: 'dep' },
      { id: 'e2', from: 'service', to: 'fraud', type: 'dep' }
    ] }
  },
  pattern: {
    label: 'With Chain of Responsibility',
    code: `
public abstract class ApprovalHandler // @handler
{
    public ApprovalHandler? Next { get; set; } // @handler
    public abstract Decision Handle(ExpenseClaim c); // @handler
}

public sealed class FraudCheckHandler(IFraudScore s) : ApprovalHandler { /* reject or forward */ } // @fraud
public sealed class LimitApprover(string role, decimal limit) : ApprovalHandler { /* approve or forward */ } // @limit
public sealed class BoardApprover : ApprovalHandler { /* always decides */ } // @board

// configuration, not code paths: // @build
var chain = new FraudCheckHandler(score) // @build
{ Next = new LimitApprover("Team lead", 500) { Next = new LimitApprover("Manager", 5_000) { /* ... */ } } }; // @build`,
    uml: { width: 640, height: 230, nodes: [
      { id: 'service', x: 20, y: 20, w: 160, title: 'ExpenseService' },
      { id: 'handler', x: 240, y: 20, w: 200, stereo: 'abstract', title: 'ApprovalHandler' },
      { id: 'fraud', x: 20, y: 160, w: 110, title: 'FraudCheck' },
      { id: 'training', x: 140, y: 160, w: 110, opt: true, title: 'Training' },
      { id: 'lead', x: 260, y: 160, w: 110, title: 'TeamLead' },
      { id: 'manager', x: 380, y: 160, w: 110, title: 'Manager' },
      { id: 'board', x: 500, y: 160, w: 110, title: '...Board' }
    ], edges: [
      { id: 'e1', from: 'service', to: 'handler', type: 'assoc', label: 'head' },
      { id: 'n', from: 'handler', to: 'handler', type: 'aggregate', label: 'Next', via: [[480, 50], [480, 8], [400, 8]] },
      { id: 'i1', from: 'fraud', to: 'handler', type: 'inherit', via: [[75, 120], [340, 120]] },
      { id: 'i2', from: 'training', to: 'handler', type: 'inherit', via: [[195, 120], [340, 120]] },
      { id: 'i3', from: 'lead', to: 'handler', type: 'inherit', via: [[315, 120], [340, 120]] },
      { id: 'i4', from: 'manager', to: 'handler', type: 'inherit', via: [[435, 120], [340, 120]] },
      { id: 'i5', from: 'board', to: 'handler', type: 'inherit', via: [[555, 120], [340, 120]] }
    ] }
  },
  scenarios: [
    {
      label: 'HR: training up to \u20AC2,000 approved by HR',
      text: 'Training costs up to \u20AC2,000 skip the line managers and go to HR.',
      naive: { lines: ['submit', 'training'], nodes: ['service'], verdict: 'err', result: 'Another branch in the middle of the cascade, and its position matters: put it after the team-lead branch and it never fires for small amounts.', metrics: { 'branches in one method': 7 } },
      pattern: { lines: ['build'], nodes: ['training'], show: ['training'], verdict: 'ok', result: 'A new <code>TrainingApprover</code> handler, inserted after the fraud check in the chain assembly.', added: `public sealed class TrainingApprover : ApprovalHandler
{
    public override Decision Handle(ExpenseClaim c) =>
        c.Purpose == "Training" && c.Amount <= 2_000m ? Decision.Approved("HR") : Next!.Handle(c);
}`, metrics: { 'branches in one method': 1 } }
    },
    {
      label: 'Different chains per country',
      text: 'In Cyprus there is no director level; the manager limit is \u20AC10,000.',
      naive: { lines: ['manager', 'director'], nodes: ['service'], verdict: 'err', result: 'More conditions on the country inside each branch, or a copy of the method per country.', metrics: { 'configurable at runtime': 'no' } },
      pattern: { lines: ['build', 'limit'], nodes: ['handler'], verdict: 'ok', result: 'Build a different chain for Cyprus from the same handler classes.', metrics: { 'configurable at runtime': 'yes' } }
    },
    {
      label: 'Unit-test the manager rule',
      text: 'Test that \u20AC4,999 is approved by the manager and \u20AC5,001 is forwarded.',
      naive: { lines: ['submit', 'manager'], nodes: ['service'], verdict: 'warn', result: 'You must test through the whole method, with fakes for fraud scoring and mail, and pick amounts that avoid every earlier branch.', metrics: { 'test setup': 'whole cascade' } },
      pattern: { lines: ['limit'], nodes: ['manager'], verdict: 'ok', result: '<code>new LimitApprover("Manager", 5000) { Next = fake }</code>: test the rule and assert whether the fake received the claim.', metrics: { 'test setup': 'one handler' } }
    }
  ],
  smells: [
    ['Long conditional cascade', 'An if/else-if chain where each branch is a separate business rule.'],
    ['Order-dependent hidden logic', 'Correctness depends on the position of branches, which is easy to break.'],
    ['Divergent change', 'Every new rule or approver reopens the same method.']
  ],
  solid: [
    ['srp', 'restored', 'Each handler owns exactly one rule.'],
    ['ocp', 'restored', 'New rules are new handlers; the chain assembly changes, not the handlers.'],
    ['dip', 'restored', 'The service depends on the abstract handler, not on approvers.'],
    ['lsp', 'supports', 'Every handler must either decide or forward; a handler that swallows requests silently breaks the chain contract.']
  ],
  takeaway: '<p>If your conditional cascade reads like a list of <em>who is responsible for what</em>, it is a chain waiting to be made explicit. The order becomes configuration, and each rule becomes independently testable.</p>'
};
