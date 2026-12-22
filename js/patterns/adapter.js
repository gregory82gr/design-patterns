(function () {
  const h = DPS.h;
  const P = {
    acme: { label: 'AcmePay SDK', adapter: 'AcmePayAdapter', adaptee: 'AcmePayClient', call: 'MakePayment(4990, "EUR", tok)', ok: '"OK|tx_8812"', fail: '"ERR|51"', tag: 'acme' },
    bank: { label: 'Legacy bank API', adapter: 'LegacyBankAdapter', adaptee: 'LegacyBankService', call: 'Debit(new DebitRequest{ Amt = 49.90, Cur = 978 })', ok: 'ReturnCode = 0', fail: 'ReturnCode = 1051', tag: 'bank' }
  };
  const KEYS = Object.keys(P);

  DPS.registerPattern({
    id: 'adapter',
    name: 'Adapter',
    section: 'gof',
    category: 'Structural',
    tagline: 'Make an existing class fit the interface your code expects.',
    learn: {
      intro: {
        text: `<p>Adapter is a structural pattern about <em>incompatible interfaces</em>. You often have a class that does exactly the right job but exposes the wrong shape: a third-party SDK, a legacy service, a library written before your design existed. You cannot (or should not) change it, and you don\u2019t want its shape to leak into your code.</p><p>An <strong>adapter</strong> is a small class that implements the interface your code expects (the <strong>target</strong>) and translates each call into calls on the existing class (the <strong>adaptee</strong>). Translation can mean renaming methods, converting units and types (euros to cents, enums to codes), reordering arguments, and turning foreign error conventions into your own exceptions or result types.</p><p>GoF describes two variants. An <em>object adapter</em> holds a reference to the adaptee (composition) and is the normal choice in C#. A <em>class adapter</em> inherits from the adaptee and implements the target; it needs multiple inheritance of implementation, which C# only allows with an interface target and a non-sealed adaptee.</p>`,
        idea: 'Wrap the foreign object in a class that speaks your language, so the rest of the code never sees the foreign shape.',
        how: ['Define (or keep) the target interface that your code depends on.', 'Write an adapter class that implements the target.', 'Give it a reference to the adaptee.', 'In each target method, translate the arguments, call the adaptee, and translate the result and errors back.'],
        principles: ['Dependency Inversion', 'Anti-corruption layer', 'Single Responsibility']
      },
      exampleTitle: 'Plugging payment providers into checkout',
      problem: `<p>The checkout depends on <code>IPaymentGateway.ChargeAsync(Money, cardToken)</code> and expects a <code>PaymentResult</code>. The business signs with two providers. <em>AcmePay</em> ships an SDK whose method takes the amount in <strong>cents</strong> as an <code>int</code> and returns a string like <code>"OK|tx_8812"</code>. The old <em>bank API</em> takes a request object with an ISO numeric currency code and reports errors as numeric return codes. Neither can be changed, and neither looks like <code>IPaymentGateway</code>.</p>`,
      solution: `<p>Write <code>AcmePayAdapter</code> and <code>LegacyBankAdapter</code>. Both implement <code>IPaymentGateway</code>; each holds its provider\u2019s client and converts in both directions: <code>Money</code> \u2192 cents or ISO codes on the way in, strings or return codes \u2192 <code>PaymentResult</code> on the way out. The checkout stays clean, and provider quirks live in exactly one class per provider.</p>`,
      analogy: 'A travel plug adapter: your laptop charger (client) expects a European socket (target); the hotel wall in London (adaptee) provides a British one. The adapter changes the shape, not the electricity.',
      participants: [
        ['Target (IPaymentGateway)', 'The interface the client code is written against.'],
        ['Client (CheckoutService)', 'Collaborates with objects through the target interface.'],
        ['Adaptee (AcmePayClient, LegacyBankService)', 'An existing class with a useful but incompatible interface.'],
        ['Adapter (AcmePayAdapter, LegacyBankAdapter)', 'Implements the target and translates calls to the adaptee.']
      ],
      whenUse: [
        'You want to use an existing class whose interface does not match the one you need.',
        'You integrate third-party or legacy code and want to keep its conventions out of your domain.',
        'You want several different providers behind one common interface.'
      ],
      whenNot: [
        'You own both sides and can simply change the interface.',
        'The adapter would grow business logic. Translation only; rules belong elsewhere.',
        'The "adaptee" already matches closely enough that the adapter is a pure pass-through with no value.'
      ],
      dotnet: [
        '<code>StreamReader</code> / <code>StreamWriter</code> adapt a byte <code>Stream</code> to a text reader/writer interface.',
        '<code>Task.Factory.FromAsync</code> adapts the old Begin/End (APM) pattern to <code>Task</code>.',
        'ADO.NET <code>DbDataAdapter</code> adapts a data source to <code>DataSet</code>.',
        'In DDD this boundary is called an <em>anti-corruption layer</em>: adapters keep a foreign model from leaking into yours.'
      ],
      pros: ['Reuses existing classes without modifying them.', 'Keeps foreign conventions out of the domain.', 'New providers are new adapters (OCP).'],
      cons: ['An extra indirection per call.', 'Can hide significant behavioral differences behind a uniform interface.'],
      related: ['facade', 'decorator', 'proxy', 'bridge']
    },
    principle: {
      uml: {
        width: 700, height: 280,
        nodes: [
          { id: 'client', x: 20, y: 30, w: 120, title: 'Client' },
          { id: 'target', x: 220, y: 20, w: 180, kind: 'interface', stereo: 'interface', title: 'Target', methods: ['+ Request()'] },
          { id: 'adapter', x: 220, y: 180, w: 180, title: 'Adapter', fields: ['- adaptee: Adaptee'], methods: ['+ Request()'] },
          { id: 'adaptee', x: 490, y: 186, w: 190, title: 'Adaptee', methods: ['+ SpecificRequest()'] }
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'target', type: 'assoc' },
          { id: 'e2', from: 'adapter', to: 'target', type: 'realize' },
          { id: 'e3', from: 'adapter', to: 'adaptee', type: 'assoc', label: 'adaptee' }
        ],
        notes: [{ x: 440, y: 40, w: 240, text: 'Request():\n  adaptee.SpecificRequest()\n  (translate in and out)' }]
      },
      map: [['target', 'Target', 'IPaymentGateway'], ['client', 'Client', 'CheckoutService'], ['adapter', 'Adapter', 'AcmePayAdapter, LegacyBankAdapter'], ['adaptee', 'Adaptee', 'AcmePayClient, LegacyBankService']]
    },
    labIntro: 'Choose a provider and press <b>Charge \u20AC49.90</b>. Follow the request through the adapter: units and types are converted on the way in, and the provider\u2019s answer is translated back into a <code>PaymentResult</code>. Try a <b>declined card</b> too.',
    uml: {
      width: 920, height: 400,
      nodes: [
        { id: 'client', x: 20, y: 30, w: 220, title: 'CheckoutService', methods: ['+ PayAsync(order, token)'] },
        { id: 'target', x: 320, y: 20, w: 330, kind: 'interface', stereo: 'interface', title: 'IPaymentGateway', methods: ['+ ChargeAsync(Money, token): PaymentResult'] },
        { id: 'a-acme', x: 200, y: 200, w: 220, title: 'AcmePayAdapter', fields: ['- _client: AcmePayClient'], methods: ['+ ChargeAsync(amount, token)'] },
        { id: 'a-bank', x: 470, y: 200, w: 220, title: 'LegacyBankAdapter', fields: ['- _svc: LegacyBankService'], methods: ['+ ChargeAsync(amount, token)'] },
        { id: 'acme', x: 20, y: 320, w: 380, stereo: 'third-party SDK', title: 'AcmePayClient', methods: ['+ MakePayment(cents: int, cur: string, tok): string'] },
        { id: 'bank', x: 470, y: 320, w: 430, stereo: 'legacy', title: 'LegacyBankService', methods: ['+ Debit(req: DebitRequest): DebitResponse'] }
      ],
      edges: [
        { id: 'e-client', from: 'client', to: 'target', type: 'aggregate', label: 'gateway' },
        { id: 'r-acme', from: 'a-acme', to: 'target', type: 'realize', via: [[310, 150], [485, 150]] },
        { id: 'r-bank', from: 'a-bank', to: 'target', type: 'realize', via: [[580, 150], [485, 150]] },
        { id: 'e-acme', from: 'a-acme', to: 'acme', type: 'assoc', via: [[250, 300]] },
        { id: 'e-bank', from: 'a-bank', to: 'bank', type: 'assoc', via: [[580, 300]] }
      ],
      notes: [{ x: 720, y: 60, w: 190, text: 'Adaptees are not\nchanged. Adapters\ntranslate both ways.' }]
    },
    umlHighlight: st => ({ dim: KEYS.filter(k => k !== st.provider).flatMap(k => ['a-' + k, k]) }),
    initState: () => ({ provider: 'acme', last: null }),
    layoutStates: [{ last: 'ok' }, { provider: 'bank', last: 'fail' }],
    code: st => `
public readonly record struct Money(decimal Amount, string Currency); // @money
public sealed record PaymentResult(bool Success, string? TransactionId, string? Error); // @result

public interface IPaymentGateway // @target
{
    Task<PaymentResult> ChargeAsync(Money amount, string cardToken); // @target
}

// Adapter 1: third-party SDK that wants cents and returns "OK|tx" / "ERR|code"
public sealed class AcmePayAdapter(AcmePayClient client) : IPaymentGateway // @acme
{
    public Task<PaymentResult> ChargeAsync(Money amount, string token) // @acme
    {
        int cents = (int)Math.Round(amount.Amount * 100);               // translate IN // @acme-in
        string raw = client.MakePayment(cents, amount.Currency, token); // adaptee call // @acme-call
        string[] parts = raw.Split('|');                                // translate OUT // @acme-out
        return Task.FromResult(parts[0] == "OK" // @acme-out
            ? new PaymentResult(true, parts[1], null) // @acme-ok
            : new PaymentResult(false, null, AcmeErrors.Describe(parts[1]))); // @acme-err
    }
}

// Adapter 2: legacy service with request objects and numeric return codes
public sealed class LegacyBankAdapter(LegacyBankService svc) : IPaymentGateway // @bank
{
    public async Task<PaymentResult> ChargeAsync(Money amount, string token) // @bank
    {
        var req = new DebitRequest { Amt = (double)amount.Amount, Cur = Iso4217.Numeric(amount.Currency), Card = token }; // @bank-in
        DebitResponse res = await Task.Run(() => svc.Debit(req));       // adaptee call // @bank-call
        return res.ReturnCode == 0                                      // translate OUT // @bank-out
            ? new PaymentResult(true, res.Reference, null) // @bank-ok
            : new PaymentResult(false, null, BankCodes.Describe(res.ReturnCode)); // @bank-err
    }
}

// Client: knows nothing about cents, ISO codes or return codes
public sealed class CheckoutService(IPaymentGateway gateway) // @client
{
    public Task<PaymentResult> PayAsync(Order o, string token) => gateway.ChargeAsync(o.Total, token); // @pay
}

builder.Services.AddSingleton<IPaymentGateway, ${P[st.provider].adapter}>(); // @root`,
    runtime: st => {
      const p = P[st.provider];
      return {
        width: 760, height: 200,
        objects: [
          { id: 'client', x: 15, y: 70, w: 195, label: ': CheckoutService', sub: 'speaks Money / PaymentResult' },
          { id: 'adapter', x: 250, y: 70, w: 210, label: `: ${p.adapter}`, sub: 'as IPaymentGateway', cls: 'active' },
          { id: 'adaptee', x: 530, y: 70, w: 210, label: `: ${p.adaptee}`, sub: st.provider === 'acme' ? 'speaks cents / "OK|tx"' : 'speaks ISO codes / ReturnCode', cls: 'core' },
          { id: 'result', x: 250, y: 160, w: 210, round: true, h: 36, label: st.last ? (st.last === 'ok' ? 'PaymentResult(Success)' : 'PaymentResult(Failed)') : 'no result yet', cls: st.last === 'fail' ? 'err' : (st.last ? 'active' : 'ghost') }
        ],
        frames: [{ x: 5, y: 20, w: 470, h: 125, label: 'your code (your language)' }, { x: 515, y: 20, w: 240, h: 125, label: 'foreign code' }],
        links: [
          { id: 'l-gw', from: 'client', to: 'adapter', type: 'aggregate', label: 'gateway' },
          { id: 'l-ad', from: 'adapter', to: 'adaptee', label: '_client' }
        ]
      };
    },
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Provider' },
        ...KEYS.map(k => h('button', { class: 'seg-btn', 'data-k': k, role: 'radio', onclick: () => { if (api.state.provider !== k) api.run(s => { s.provider = k; s.last = null; }); } }, P[k].label)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Provider (adaptee)'), seg),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('charge', true) }, 'Charge \u20AC49.90'),
          h('button', { class: 'btn', onclick: () => api.run('charge', false) }, 'Charge a declined card')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.provider; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      charge: (st, ok) => {
        const k = st.provider, p = P[k];
        return [
          { text: '<code>CheckoutService</code> calls <code>gateway.ChargeAsync(new Money(49.90m, "EUR"), token)</code>. It only knows <code>IPaymentGateway</code>.',
            lines: ['pay', 'target'], uml: { nodes: ['client', 'target'], edges: ['e-client'] }, rt: { objects: ['client', 'adapter'], links: ['l-gw'] },
            msg: [{ from: 'client', to: 'adapter', label: 'ChargeAsync(\u20AC49.90)' }, { on: 'uml', from: 'client', to: 'target', label: 'ChargeAsync' }], after: x => { x.last = null; } },
          { text: k === 'acme' ? 'The adapter translates <em>in</em>: <code>Money(49.90, "EUR")</code> becomes <code>4990</code> cents and a currency string, the format the SDK demands.' : 'The adapter translates <em>in</em>: it builds a <code>DebitRequest</code>, converts <code>decimal</code> to <code>double</code> and "EUR" to the ISO numeric code <code>978</code>.',
            lines: [k + '-in'], uml: { nodes: ['a-' + k], edges: ['r-' + k] }, rt: { objects: ['adapter'] }, log: { text: k === 'acme' ? '// 49.90 EUR \u2192 4990 cents' : '// EUR \u2192 978, 49.90m \u2192 49.9d', kind: 'info' } },
          { text: `The adapter calls the adaptee in <em>its</em> language: <code>${p.call}</code>. The adaptee was not modified in any way.`,
            lines: [k + '-call'], uml: { nodes: ['a-' + k, k], edges: ['e-' + k] }, rt: { objects: ['adapter', 'adaptee'], links: ['l-ad'] },
            msg: [{ from: 'adapter', to: 'adaptee', label: k === 'acme' ? 'MakePayment(4990, \u2026)' : 'Debit(req)' }, { on: 'uml', from: 'a-' + k, to: k, label: k === 'acme' ? 'MakePayment' : 'Debit' }] },
          { text: `The adaptee answers in its own format: <code>${ok ? p.ok : p.fail}</code>.`,
            lines: [k + '-call'], uml: { nodes: [k] }, rt: { objects: ['adaptee', 'adapter'], links: ['l-ad'] },
            msg: { from: 'adaptee', to: 'adapter', label: ok ? p.ok : p.fail, kind: ok ? 'return' : 'err' }, log: { text: `raw response: ${ok ? p.ok : p.fail}`, kind: ok ? 'out' : 'warn' } },
          { text: ok ? 'The adapter translates <em>out</em>: the raw answer becomes <code>PaymentResult(Success: true, TransactionId)</code>.' : 'The adapter translates the foreign error code into a meaningful <code>PaymentResult(Success: false, Error: "Insufficient funds")</code>. Code 51 / 1051 never leaks into checkout.',
            lines: [k + '-out', k + (ok ? '-ok' : '-err'), 'result'], uml: { nodes: ['a-' + k, 'target'] }, rt: { objects: ['adapter', 'result'] }, after: x => { x.last = ok ? 'ok' : 'fail'; } },
          { text: 'Checkout receives a result in its own vocabulary. Switch provider and charge again: <code>CheckoutService</code> behaves identically.',
            lines: ['pay', 'client'], uml: { nodes: ['client'], edges: ['e-client'] }, rt: { objects: ['client', 'adapter'], links: ['l-gw'] },
            msg: { from: 'adapter', to: 'client', label: ok ? 'Success' : 'Failed', kind: ok ? 'return' : 'err' },
            log: { text: ok ? `Paid \u20AC49.90 via ${p.label} (tx ${k === 'acme' ? 'tx_8812' : 'BK-20931'})` : `Payment declined via ${p.label}: Insufficient funds`, kind: ok ? 'ok' : 'err' } }
        ];
      }
    },
    quiz: [
      { q: 'What does an adapter change?', options: ['The behavior of the adaptee', 'The interface through which the adaptee is used', 'The number of adaptee instances', 'The class hierarchy that the client depends on'], answer: 1, explain: 'An adapter converts an interface; the work itself is still done by the adaptee.' },
      { q: 'Which variant is the normal choice in C#?', options: ['Class adapter: it inherits from the adaptee and target', 'Object adapter: it holds a reference to the adaptee', 'Static adapter: a class of static methods', 'Reflection adapter: it calls by method name'], answer: 1, explain: 'C# has single inheritance of classes, so composition (object adapter) is the idiomatic form.' },
      { q: 'Adapter vs Facade?', options: ['Facade matches one interface; Adapter simplifies a subsystem', 'Adapter matches one interface; Facade simplifies a subsystem', 'Adapter adds behavior; Facade hides classes', 'They are two names for the same pattern'], answer: 1, explain: 'Adapter is about conformance to an existing target; Facade is about simplification.' },
      { q: 'You add a second payment provider with its own SDK. What do you write?', options: ['A new branch in every class that takes payments', 'A second adapter for the same target interface', 'A subclass of the first adapter', 'A new target interface for this provider'], answer: 1, explain: 'The checkout keeps using the same target interface; each foreign SDK gets its own adapter.' },
      { q: 'Where should foreign error codes (e.g. 51 = insufficient funds) be translated?', options: ['In the checkout UI', 'In the adapter', 'In the database', 'Nowhere; propagate them'], answer: 1, explain: 'The adapter is the anti-corruption layer: foreign conventions stop there.' }
    ]
  });
})();
