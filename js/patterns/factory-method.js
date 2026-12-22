(function () {
  const h = DPS.h;
  const C = {
    email: { creator: 'EmailService', product: 'EmailNotification', label: 'Email', icon: '\u2709', ch: 'email' },
    sms: { creator: 'SmsService', product: 'SmsNotification', label: 'SMS', icon: '\u260E', ch: 'SMS' },
    push: { creator: 'PushService', product: 'PushNotification', label: 'Push', icon: '\u{1F514}', ch: 'push' }
  };
  const KEYS = Object.keys(C);
  const ROW = { email: 150, sms: 230, push: 310 };

  const nodes = [
    { id: 'creator', x: 20, y: 20, w: 320, title: 'NotificationService', abstract: true, methods: ['~# CreateNotification(): INotification', '+ Notify(to: string, message: string)'] },
    { id: 'iface', x: 560, y: 20, w: 300, kind: 'interface', stereo: 'interface', title: 'INotification', methods: ['+ Deliver(to: string, message: string)'] }
  ];
  const edges = [{ id: 'e-uses', from: 'creator', to: 'iface', type: 'dep', label: 'uses' }];
  KEYS.forEach(k => {
    nodes.push({ id: 'c-' + k, x: 60, y: ROW[k], w: 230, title: C[k].creator, methods: ['# CreateNotification()'] });
    nodes.push({ id: 'p-' + k, x: 580, y: ROW[k], w: 230, title: C[k].product, methods: ['+ Deliver(to, message)'] });
    edges.push({ id: 'inh-' + k, from: 'c-' + k, to: 'creator', type: 'inherit', via: [[32, ROW[k] + 26]] });
    edges.push({ id: 'real-' + k, from: 'p-' + k, to: 'iface', type: 'realize', via: [[840, ROW[k] + 26]] });
    edges.push({ id: 'new-' + k, from: 'c-' + k, to: 'p-' + k, type: 'dep', label: '\u00ABcreates\u00BB' });
  });

  DPS.registerPattern({
    id: 'factory-method',
    name: 'Factory Method',
    section: 'gof',
    category: 'Creational',
    tagline: 'Let subclasses decide which class to instantiate.',
    learn: {
      intro: {
        text: `<p>Factory Method is a creational pattern about <em>who decides which class to instantiate</em>. Code that writes <code>new SomeClass()</code> is tied to that exact class, so when the class has to vary, every such <code>new</code> becomes a problem.</p><p>The pattern moves object creation into a separate, overridable method: the <strong>factory method</strong>. A base class, the <strong>creator</strong>, contains the logic that uses the created object but leaves the choice of concrete class to its subclasses. The creator only works with an abstract <strong>product</strong> type, so new products can be added without touching it.</p>`,
        idea: 'Replace a direct constructor call with a call to a method that subclasses override to pick the concrete class.',
        how: ['Define a product interface for the objects being created.', 'In the creator, declare an abstract (or virtual) factory method that returns the product interface.', 'Write the creator\u2019s logic against the product interface, calling the factory method when it needs an object.', 'Each concrete creator overrides the factory method to return its own concrete product.'],
        principles: ['Dependency Inversion Principle', 'Open/Closed Principle', 'Framework hooks (inversion of control)']
      },
      exampleTitle: 'Sending notifications',
      problem: `<p>A notification service validates the message, logs it, delivers it and records metrics. Delivery used to be email only, so the code says <code>new EmailNotification()</code> right in the middle of that workflow. Now the business wants SMS and push too. Copy-pasting the workflow three times duplicates the shared logic; sprinkling <code>if (channel == ...)</code> around every <code>new</code> couples the workflow to every channel.</p>`,
      solution: `<p>Keep the shared workflow in a base class (the <strong>creator</strong>) and replace the direct <code>new</code> with a call to an abstract method, <code>CreateNotification()</code>: the <strong>factory method</strong>. Each subclass overrides it to return its own <strong>product</strong>. The workflow is written once, against the <code>INotification</code> interface, and never mentions a concrete class.</p>`,
      analogy: 'A logistics company plans deliveries the same way everywhere, but the road branch uses trucks and the sea branch uses ships. Head office writes the plan; each branch decides which vehicle to "create".',
      participants: [
        ['Product (INotification)', 'The interface of the objects the factory method creates.'],
        ['Concrete products', 'EmailNotification, SmsNotification, PushNotification.'],
        ['Creator (NotificationService)', 'Declares the factory method and contains the business logic that uses the product.'],
        ['Concrete creators', 'Override the factory method to return a specific product.']
      ],
      whenUse: [
        'A class contains a workflow that needs an object, but subclasses should choose its concrete type.',
        'You are building a framework or library and want users to extend it by subclassing (e.g. "override CreateX to customize").',
        'You want to keep construction details out of the code that uses the object.'
      ],
      whenNot: [
        'There is no shared workflow in the creator. Then you just need a simple factory (a static method or a DI registration).',
        'In most ASP.NET Core apps, constructor injection of <code>INotification</code> or an <code>IServiceProvider</code>-based factory gives the same decoupling without inheritance.',
        'You need to create <em>families</em> of related objects together. That is Abstract Factory.'
      ],
      dotnet: [
        '<code>DbProviderFactory.CreateConnection()</code> / <code>CreateCommand()</code> in ADO.NET.',
        '<code>WebRequest.Create(uri)</code> returned an <code>HttpWebRequest</code> or <code>FtpWebRequest</code> depending on the scheme.',
        'ASP.NET Core <code>ControllerBase</code> helpers like <code>Ok()</code>, <code>NotFound()</code> create concrete <code>IActionResult</code> products.',
        'The DI-friendly cousin: <code>services.AddTransient&lt;Func&lt;string, INotification&gt;&gt;(...)</code> or <code>IHttpClientFactory.CreateClient(name)</code>.'
      ],
      pros: ['The workflow is written once and depends only on the product interface.', 'New products need a new creator subclass, not edits (Open/Closed).', 'Construction logic lives in one place per product.'],
      cons: ['Requires a parallel hierarchy of creators.', 'Inheritance-based: can be heavier than injecting a factory delegate.'],
      related: ['abstract-factory', 'template-method', 'prototype']
    },
    principle: {
      uml: {
        width: 720, height: 330,
        nodes: [
          { id: 'product', x: 20, y: 20, w: 200, kind: 'interface', stereo: 'interface', title: 'Product', methods: ['+ Operation()'] },
          { id: 'creator', x: 420, y: 20, w: 280, title: 'Creator', abstract: true, methods: ['~+ FactoryMethod(): Product', '+ AnOperation()'] },
          { id: 'cproduct', x: 20, y: 220, w: 200, title: 'ConcreteProduct', methods: ['+ Operation()'] },
          { id: 'ccreator', x: 420, y: 220, w: 280, title: 'ConcreteCreator', methods: ['+ FactoryMethod(): Product'] }
        ],
        edges: [
          { id: 'e1', from: 'creator', to: 'product', type: 'dep', label: 'uses' },
          { id: 'e2', from: 'cproduct', to: 'product', type: 'realize' },
          { id: 'e3', from: 'ccreator', to: 'creator', type: 'inherit' },
          { id: 'e4', from: 'ccreator', to: 'cproduct', type: 'dep', label: '\u00ABcreates\u00BB' }
        ],
        notes: [
          { x: 230, y: 110, w: 180, text: 'AnOperation():\n  p = FactoryMethod()\n  p.Operation()' },
          { x: 400, y: 285, w: 310, text: 'FactoryMethod(): return new ConcreteProduct()' }
        ]
      },
      map: [['product', 'Product', 'INotification'], ['cproduct', 'ConcreteProduct', 'EmailNotification, SmsNotification, PushNotification'], ['creator', 'Creator', 'NotificationService (Notify = AnOperation)'], ['ccreator', 'ConcreteCreator', 'EmailService, SmsService, PushService']]
    },
    labIntro: 'Pick a <b>concrete creator</b> and press <b>Notify</b>. The same base-class <code>Notify</code> method runs every time; only the object returned by <code>CreateNotification()</code> changes.',
    uml: { width: 900, height: 380, nodes, edges,
      notes: [{ x: 345, y: 96, w: 200, text: 'Notify() is written once;\nsubclasses pick the product.' }] },
    initState: () => ({ creator: 'email', to: 'maria', message: 'Your order has shipped', product: null, inbox: [] }),
    code: st => {
      const c = C[st.creator];
      const products = KEYS.map(k => `
public sealed class ${C[k].product} : INotification // @p-${k}
{
    public void Deliver(string to, string message) => // @p-${k}
        Console.WriteLine($"[${C[k].label}] to {to}: {message}"); // @p-${k}
}`).join('\n');
      const creators = KEYS.map(k => `
public sealed class ${C[k].creator} : NotificationService // @c-${k}
{
    protected override INotification CreateNotification() => new ${C[k].product}(); // @c-${k},new-${k}
}`).join('\n');
      return `
public interface INotification // @iprod
{
    void Deliver(string to, string message); // @iprod
}
${products}

// Creator: the shared workflow, written once
public abstract class NotificationService // @creator
{
    protected abstract INotification CreateNotification(); // @factory

    public void Notify(string to, string message) // @op
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(message); // @op
        INotification notification = CreateNotification(); // @call
        notification.Deliver(to, message.Trim()); // @deliver
    }
}
${creators}

// Client: the only place that names a concrete creator
NotificationService service = new ${c.creator}(); // @client
service.Notify("${st.to}", "${st.message.replace(/"/g, '\\"')}"); // @clientcall`;
    },
    runtime: st => {
      const c = C[st.creator];
      const objs = [
        { id: 'client', x: 15, y: 30, w: 120, label: ': Program' },
        { id: 'service', x: 180, y: 22, w: 220, label: `service : ${c.creator}`, sub: 'is-a NotificationService' },
        { id: 'product', x: 180, y: 150, w: 220, label: st.product ? `: ${C[st.product].product}` : '(not created yet)', sub: st.product ? 'as INotification' : 'created on demand', cls: st.product ? 'active' : 'ghost' },
        { id: 'user', x: 460, y: 150, w: 180, round: true, label: `${st.to}\u2019s inbox`, sub: st.inbox.length ? `${st.inbox.length} message${st.inbox.length > 1 ? 's' : ''} \u00B7 last: ${C[st.inbox[st.inbox.length - 1]].label}` : 'empty' }
      ];
      return {
        width: 660, height: 230, objects: objs,
        links: [
          { id: 'l-client', from: 'client', to: 'service' },
          { id: 'l-product', from: 'service', to: 'product', type: 'dep', label: st.product ? 'created' : '' },
          { id: 'l-user', from: 'product', to: 'user', type: 'dep', dashed: true }
        ].filter(l => st.product || l.id === 'l-client')
      };
    },
    umlHighlight: st => ({ dim: KEYS.filter(k => k !== st.creator).flatMap(k => ['c-' + k]) }),
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Concrete creator' },
        ...KEYS.map(k => h('button', { class: 'seg-btn', 'data-k': k, role: 'radio', onclick: () => { if (api.state.creator !== k) api.run('choose', k); } }, C[k].creator)));
      const msg = h('input', { type: 'text', class: 'input', value: api.state.message, maxlength: 40, 'aria-label': 'Message', oninput: e => api.run(s => { s.message = e.target.value || ' '; }) });
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Concrete creator'), seg),
        h('label', { class: 'ctl' }, h('span', null, 'Message'), msg),
        h('div', { class: 'ctl ctl-actions' }, h('button', { class: 'btn btn-primary', onclick: () => api.run('notify') }, 'Notify')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.creator; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      choose: (st, k) => [{
        text: `The client now builds a <code>${C[k].creator}</code>. This is the <strong>only</strong> line that names a concrete type; the workflow in <code>NotificationService</code> stays the same.`,
        lines: ['client'], uml: { nodes: ['c-' + k, 'creator'], edges: ['inh-' + k] }, rt: { objects: ['client', 'service'] },
        msg: { from: 'client', to: 'service', label: `new ${C[k].creator}()`, kind: 'create' },
        after: x => { x.creator = k; x.product = null; }, log: { text: `// using ${C[k].creator}`, kind: 'info' }
      }],
      notify: st => {
        const k = st.creator, c = C[k];
        const text = (st.message || '').trim() || '(empty)';
        return [
          { text: `The client calls <code>service.Notify("${DPS.esc(st.to)}", \u2026)</code>. <code>Notify</code> is inherited from the abstract base class.`,
            lines: ['clientcall', 'op'], uml: { nodes: ['creator', 'c-' + k], edges: ['inh-' + k] }, rt: { objects: ['client', 'service'], links: ['l-client'] },
            msg: { from: 'client', to: 'service', label: 'Notify(to, msg)' }, after: x => { x.product = null; } },
          { text: `Shared logic runs first (validation). Then the base class calls the abstract <code>CreateNotification()</code>. It doesn\u2019t know what it will get back.`,
            lines: ['op', 'call', 'factory'], uml: { nodes: ['creator'] }, rt: { objects: ['service'] }, msg: { from: 'service', to: 'service', label: 'CreateNotification()' } },
          { text: `Virtual dispatch lands in <code>${c.creator}</code>\u2019s override, which does <code>new ${c.product}()</code>. That is the factory method at work.`,
            lines: ['c-' + k], uml: { nodes: ['c-' + k, 'p-' + k], edges: ['new-' + k] }, rt: { objects: ['service', 'product'], links: ['l-product'] },
            msg: [{ from: 'service', to: 'product', label: `new ${c.product}()`, kind: 'create' }, { on: 'uml', from: 'c-' + k, to: 'p-' + k, label: 'new' }],
            after: x => { x.product = k; } },
          { text: `Back in the base class, the object is used only as an <code>INotification</code>: <code>notification.Deliver(...)</code>.`,
            lines: ['deliver', 'iprod'], uml: { nodes: ['creator', 'iface', 'p-' + k], edges: ['e-uses', 'real-' + k] }, rt: { objects: ['service', 'product'], links: ['l-product'] },
            msg: [{ from: 'service', to: 'product', label: 'Deliver(to, msg)' }, { on: 'uml', from: 'creator', to: 'iface', label: 'Deliver' }] },
          { text: `<code>${c.product}</code> sends it over ${c.ch}. Swap the creator and run again: <code>Notify</code> never changes.`,
            lines: ['p-' + k], uml: { nodes: ['p-' + k] }, rt: { objects: ['product', 'user'], links: ['l-user'] },
            msg: { from: 'product', to: 'user', label: `${c.icon} ${text.slice(0, 18)}`, kind: 'return' },
            log: `[${c.label}] to ${st.to}: ${text}`, after: x => { x.inbox.push(k); } }
        ];
      }
    },
    quiz: [
      { q: 'What is the "factory method" in this example?', options: ['Notify()', 'CreateNotification()', 'Deliver()', 'The constructor of EmailService'], answer: 1, explain: 'CreateNotification is the overridable method that decides which product is created.' },
      { q: 'Where does the shared business workflow live?', options: ['In every concrete product', 'In the abstract creator (NotificationService)', 'In the client that creates and calls Notify', 'In the INotification interface'], answer: 1, explain: 'The creator holds the logic that uses the product; subclasses only supply the product.' },
      { q: 'Which part of the code does a new kind of product NOT touch in Factory Method?', options: ['The new product class', 'The creator method that uses the product', 'The new creator subclass', 'The place where the creator is chosen'], answer: 1, explain: 'The creator works with the product interface, so its own logic stays closed. You add a product and a creator, and choose the new creator at startup.' },
      { q: 'Adding a Slack channel with this design means\u2026', options: ['Editing Notify() to add a new branch for Slack', 'Adding SlackNotification and SlackService classes', 'Changing the INotification interface', 'Editing every existing creator'], answer: 1, explain: 'Open/Closed: extend with new classes; existing code stays untouched.' },
      { q: 'In a typical ASP.NET Core app, a lighter alternative is often\u2026', options: ['A Singleton', 'Injecting INotification or a factory delegate through DI', 'Reflection with Activator.CreateInstance everywhere', 'A static global variable'], answer: 1, explain: 'DI already decouples construction; use Factory Method when you need the inheritance-based extension point.' }
    ]
  });
})();
