(function () {
  const h = DPS.h;
  const A = {
    plain: { cls: 'Alert', label: 'Alert', tag: 'alert' },
    urgent: { cls: 'UrgentAlert', label: 'UrgentAlert', tag: 'urgent' },
    digest: { cls: 'DigestAlert', label: 'DigestAlert', tag: 'digest' }
  };
  const I = {
    email: { cls: 'EmailSender', label: 'Email', icon: '\u2709', tag: 'email' },
    sms: { cls: 'SmsSender', label: 'SMS', icon: '\u260E', tag: 'sms' },
    teams: { cls: 'TeamsSender', label: 'Teams', icon: '#', tag: 'teams' }
  };
  const EVENTS = ['Disk 91% full on db-01', 'Backup finished', 'CPU 97% on web-03'];

  DPS.registerPattern({
    id: 'bridge',
    name: 'Bridge',
    section: 'gof',
    category: 'Structural',
    tagline: 'Split one class hierarchy into two that can vary independently.',
    learn: {
      intro: {
        text: `<p>Bridge is a structural pattern for a problem that inheritance creates by itself: a class that varies along <strong>two independent dimensions</strong>. Suppose alerts can be normal, urgent or digest (one dimension), and can be sent by e-mail, SMS or Teams (another dimension). Modeling every combination as a subclass gives 3 \u00D7 3 = 9 classes, and every new option in one dimension multiplies the count. That is the <em>Cartesian product explosion</em>.</p><p>Bridge cuts the hierarchy in two. The <strong>abstraction</strong> (<code>Alert</code> and its refinements) holds a reference to an <strong>implementor</strong> (<code>IMessageSender</code> and its implementations) and delegates the low-level work to it. The reference is the "bridge". Now each dimension grows on its own: 3 + 3 classes instead of 3 \u00D7 3, and they are combined at runtime.</p><p>"Abstraction" and "implementation" here do not mean interface vs class. They mean a <em>high-level</em> layer (what an alert does: format, repeat, batch) and a <em>platform</em> layer (how bytes reach a person). This is the same idea as "prefer composition over inheritance", applied deliberately at design time.</p>`,
        idea: 'When a class varies in two directions, turn one direction into a separate hierarchy and connect the two with a reference instead of inheritance.',
        how: ['Identify the two independent dimensions of variation.', 'Make the platform-like dimension an interface (implementor) with primitive operations.', 'Give the abstraction a field of that interface and build its operations on top of the primitives.', 'Refine the abstraction by subclassing it; add implementors by implementing the interface. Combine them at runtime.'],
        principles: ['Composition over inheritance', 'Open/Closed Principle', 'Single Responsibility']
      },
      exampleTitle: 'Monitoring alerts over many channels',
      problem: `<p>A monitoring system raises alerts. Some are normal, some are <em>urgent</em> (prefixed, repeated until acknowledged) and some are <em>digests</em> (batched, sent hourly). Operations wants them by e-mail, by SMS and in a Teams channel. The first implementation used inheritance: <code>UrgentEmailAlert</code>, <code>UrgentSmsAlert</code>, <code>DigestTeamsAlert</code>\u2026 Adding WhatsApp means three more classes; adding a "silent" alert type means three more again, and the urgent logic is copied into every urgent subclass.</p>`,
      solution: `<p>Split it: <code>Alert</code> (abstraction) with refinements <code>UrgentAlert</code> and <code>DigestAlert</code> decides <em>what</em> to send and <em>when</em>; <code>IMessageSender</code> (implementor) with <code>EmailSender</code>, <code>SmsSender</code> and <code>TeamsSender</code> decides <em>how</em> it is delivered. Each <code>Alert</code> receives a sender in its constructor. Any alert type works with any channel, and both sides grow independently.</p>`,
      analogy: 'A TV remote and a TV. Remotes (basic, advanced with voice) and TVs (brand A, brand B) evolve separately; any remote that speaks the common protocol controls any TV.',
      participants: [
        ['Abstraction (Alert)', 'The high-level interface for clients. Holds a reference to an implementor.'],
        ['RefinedAbstraction (UrgentAlert, DigestAlert)', 'Extends the abstraction with variations of high-level behavior.'],
        ['Implementor (IMessageSender)', 'Primitive operations the abstraction is built on.'],
        ['ConcreteImplementor (EmailSender, SmsSender, TeamsSender)', 'Platform-specific implementations.']
      ],
      whenUse: [
        'A class varies along two (or more) orthogonal dimensions.',
        'You want to choose or switch the implementation at runtime.',
        'You see subclasses named after combinations (UrgentSmsAlert, LinuxPdfRenderer).'
      ],
      whenNot: [
        'There is only one dimension of variation: plain Strategy or inheritance is simpler.',
        'The two "dimensions" are not really independent (every abstraction needs special handling per implementor).',
        'The implementor interface would have to be huge to support all abstractions.'
      ],
      dotnet: [
        '<code>ILogger</code> (abstraction used by your code) bridges to logging providers (Console, Debug, Application Insights, Serilog sinks) as implementors.',
        'ADO.NET: the <code>DbConnection</code>/<code>DbCommand</code> abstraction over provider implementations.',
        '<code>Stream</code> wrappers like <code>StreamWriter</code> bridge text-level operations to any byte-level <code>Stream</code>.',
        'With DI: register implementors and let the container compose them; keyed services allow several at once.'
      ],
      pros: ['Avoids a combinatorial explosion of subclasses.', 'Both hierarchies are open for extension (OCP).', 'Implementation can be switched at runtime.', 'High-level code is isolated from platform details.'],
      cons: ['More indirection and an extra interface.', 'Getting the split right up front requires design effort.'],
      related: ['adapter', 'strategy', 'abstract-factory', 'state']
    },
    principle: {
      uml: {
        width: 740, height: 300,
        nodes: [
          { id: 'abs', x: 20, y: 20, w: 220, title: 'Abstraction', fields: ['# impl: Implementor'], methods: ['+ Operation()'] },
          { id: 'refined', x: 20, y: 200, w: 220, title: 'RefinedAbstraction', methods: ['+ Operation()'] },
          { id: 'impl', x: 420, y: 20, w: 240, kind: 'interface', stereo: 'interface', title: 'Implementor', methods: ['+ OperationImpl()'] },
          { id: 'ca', x: 360, y: 200, w: 170, title: 'ConcreteImplA', methods: ['+ OperationImpl()'] },
          { id: 'cb', x: 550, y: 200, w: 170, title: 'ConcreteImplB', methods: ['+ OperationImpl()'] }
        ],
        edges: [
          { id: 'bridge', from: 'abs', to: 'impl', type: 'aggregate', label: 'impl  (the bridge)' },
          { id: 'i1', from: 'refined', to: 'abs', type: 'inherit' },
          { id: 'r1', from: 'ca', to: 'impl', type: 'realize', via: [[445, 150], [540, 150]] },
          { id: 'r2', from: 'cb', to: 'impl', type: 'realize', via: [[635, 150], [540, 150]] }
        ],
        notes: [{ x: 120, y: 120, w: 190, text: 'Operation():\n  impl.OperationImpl()' }]
      },
      map: [['abs', 'Abstraction', 'Alert'], ['refined', 'RefinedAbstraction', 'UrgentAlert, DigestAlert'], ['impl', 'Implementor', 'IMessageSender'], ['ca', 'ConcreteImplementor', 'EmailSender, SmsSender, TeamsSender']]
    },
    labIntro: 'Pick an alert type (abstraction) and a channel (implementor), then <b>Raise alert</b>. Any combination works without a dedicated class. Change only one side and raise again.',
    uml: {
      width: 920, height: 400,
      nodes: [
        { id: 'monitor', x: 20, y: 35, w: 110, title: 'Monitor' },
        { id: 'alert', x: 220, y: 32, w: 260, title: 'Alert', fields: ['# sender: IMessageSender'], methods: ['+ Raise(text)', '# Format(text): string'] },
        { id: 'urgent', x: 148, y: 250, w: 202, title: 'UrgentAlert', methods: ['+ Raise(text) // repeat x3'] },
        { id: 'digest', x: 358, y: 250, w: 188, title: 'DigestAlert', fields: ['- _buffer: List<string>'], methods: ['+ Raise(text)  // batch'] },
        { id: 'iface', x: 600, y: 32, w: 290, kind: 'interface', stereo: 'interface', title: 'IMessageSender', methods: ['+ Send(to, subject, body)'] },
        { id: 'email', x: 578, y: 250, w: 108, title: 'EmailSender' },
        { id: 'sms', x: 692, y: 250, w: 100, title: 'SmsSender' },
        { id: 'teams', x: 800, y: 250, w: 110, title: 'TeamsSender' }
      ],
      frames: [{ x: 140, y: 5, w: 410, h: 340, label: 'abstraction side' }, { x: 570, y: 5, w: 345, h: 340, label: 'implementation side' }],
      edges: [
        { id: 'e-mon', from: 'monitor', to: 'alert', type: 'assoc' },
        { id: 'bridge', from: 'alert', to: 'iface', type: 'aggregate', label: 'sender' },
        { id: 'i-urgent', from: 'urgent', to: 'alert', type: 'inherit', via: [[245, 180], [350, 180]] },
        { id: 'i-digest', from: 'digest', to: 'alert', type: 'inherit', via: [[452, 180], [350, 180]] },
        { id: 'r-email', from: 'email', to: 'iface', type: 'realize', via: [[632, 180], [745, 180]] },
        { id: 'r-sms', from: 'sms', to: 'iface', type: 'realize', via: [[740, 180], [745, 180]] },
        { id: 'r-teams', from: 'teams', to: 'iface', type: 'realize', via: [[855, 180], [745, 180]] }
      ],
      notes: [{ x: 230, y: 360, w: 480, text: '3 alert types + 3 channels = 6 classes, not 3 \u00D7 3 = 9 combination classes' }]
    },
    umlHighlight: st => ({ dim: [...Object.keys(I).filter(k => k !== st.impl), ...['urgent', 'digest'].filter(k => k !== st.abs)] }),
    initState: () => ({ abs: 'plain', impl: 'email', sent: 0, buffer: 0, ev: 0 }),
    code: st => `
// Implementor: primitive "how to deliver"
public interface IMessageSender // @iface
{
    Task SendAsync(string to, string subject, string body); // @iface
}

public sealed class EmailSender(SmtpClient smtp) : IMessageSender { /* smtp.SendMailAsync(...) */ } // @email
public sealed class SmsSender(ISmsApi api) : IMessageSender { /* api.SendAsync(to, body[..160]) */ } // @sms
public sealed class TeamsSender(HttpClient http) : IMessageSender { /* POST to webhook */ } // @teams

// Abstraction: "what to send and when", built on the implementor
public class Alert(IMessageSender sender, string onCall) // @alert
{
    protected IMessageSender Sender { get; } = sender; // the bridge // @bridge
    protected virtual string Format(string text) => $"[{DateTime.UtcNow:HH:mm}] {text}"; // @format
    public virtual Task RaiseAsync(string text) => Sender.SendAsync(onCall, "Alert", Format(text)); // @raise
}

// Refined abstractions: vary the high-level behavior only
public sealed class UrgentAlert(IMessageSender sender, string onCall) : Alert(sender, onCall) // @urgent
{
    public override async Task RaiseAsync(string text) // @urgent
    {
        for (int i = 1; i <= 3; i++) // repeat until acknowledged (simplified) // @urgent-loop
            await Sender.SendAsync(onCall, "URGENT", $"!!! {Format(text)} ({i}/3)"); // @urgent-send
    }
}

public sealed class DigestAlert(IMessageSender sender, string onCall) : Alert(sender, onCall) // @digest
{
    private readonly List<string> _buffer = []; // @digest
    public override Task RaiseAsync(string text) { _buffer.Add(Format(text)); return Task.CompletedTask; } // @digest-add
    public Task FlushAsync() => Sender.SendAsync(onCall, $"Digest ({_buffer.Count})", string.Join('\\n', _buffer)); // @digest-flush
}

// Client: picks one of each side; any combination works
Alert alert = new ${A[st.abs].cls}(new ${I[st.impl].cls}(/*...*/), "ops@shop.gr"); // @client
await alert.RaiseAsync("${EVENTS[st.ev % EVENTS.length]}"); // @client-raise`,
    runtime: st => ({
      width: 720, height: 210,
      objects: [
        { id: 'monitor', x: 15, y: 80, w: 130, label: ': Monitor' },
        { id: 'abs', x: 200, y: 72, w: 210, label: `alert : ${A[st.abs].cls}`, sub: st.abs === 'digest' ? `buffer: ${st.buffer} item(s)` : 'abstraction', cls: 'active' },
        { id: 'impl', x: 470, y: 72, w: 220, label: `: ${I[st.impl].cls}`, sub: `implementor \u00B7 ${st.sent} sent`, cls: 'active' },
        { id: 'person', x: 470, y: 160, w: 220, round: true, h: 40, label: `ops@shop.gr (${I[st.impl].label})` }
      ],
      frames: [{ x: 185, y: 40, w: 240, h: 110, label: 'abstraction side' }, { x: 455, y: 40, w: 250, h: 110, label: 'implementation side' }],
      links: [
        { id: 'l-mon', from: 'monitor', to: 'abs' },
        { id: 'l-bridge', from: 'abs', to: 'impl', type: 'aggregate', label: 'Sender' },
        { id: 'l-person', from: 'impl', to: 'person', type: 'dep', dashed: true }
      ]
    }),
    controls: api => {
      const segA = h('div', { class: 'seg seg-a', role: 'radiogroup', 'aria-label': 'Alert type' },
        ...Object.keys(A).map(k => h('button', { class: 'seg-btn', 'data-k': k, role: 'radio', onclick: () => api.run(s => { s.abs = k; s.buffer = 0; }) }, A[k].label)));
      const segI = h('div', { class: 'seg seg-i', role: 'radiogroup', 'aria-label': 'Channel' },
        ...Object.keys(I).map(k => h('button', { class: 'seg-btn', 'data-k': k, role: 'radio', onclick: () => api.run(s => { s.impl = k; s.sent = 0; }) }, I[k].label)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Abstraction (alert type)'), segA),
        h('div', { class: 'ctl' }, h('span', null, 'Implementor (channel)'), segI),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('raise') }, 'Raise alert'),
          h('button', { class: 'btn', onclick: () => api.run('flush') }, 'Flush digest')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-a .seg-btn').forEach(b => { const on = b.dataset.k === st.abs; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      root.querySelectorAll('.seg-i .seg-btn').forEach(b => { const on = b.dataset.k === st.impl; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      raise: st => {
        const a = A[st.abs], i = I[st.impl], ev = EVENTS[st.ev % EVENTS.length];
        const absNode = st.abs === 'plain' ? 'alert' : st.abs;
        const steps = [{
          text: `The monitor detects "${ev}" and calls <code>alert.RaiseAsync(...)</code> on a <code>${a.cls}</code>. It has no idea which channel is behind it.`,
          lines: ['client-raise', st.abs === 'plain' ? 'raise' : st.abs], uml: { nodes: ['monitor', absNode], edges: ['e-mon'] }, rt: { objects: ['monitor', 'abs'], links: ['l-mon'] },
          msg: { from: 'monitor', to: 'abs', label: 'RaiseAsync(text)' }, after: x => { x.ev++; }
        }];
        if (st.abs === 'digest') {
          steps.push({ text: '<code>DigestAlert</code> doesn\u2019t send anything yet: its high-level policy is to <strong>buffer</strong>. Raise a few more, then press <b>Flush digest</b>.',
            lines: ['digest-add', 'format'], uml: { nodes: ['digest'] }, rt: { objects: ['abs'] }, after: x => { x.buffer++; }, log: { text: `buffered: ${ev}`, kind: 'info' } });
          return steps;
        }
        const n = st.abs === 'urgent' ? 3 : 1;
        for (let k = 1; k <= n; k++) steps.push({
          text: st.abs === 'urgent' ? `<code>UrgentAlert</code> adds its own policy (prefix + repeat ${k}/3), then crosses the <strong>bridge</strong>: <code>Sender.SendAsync(...)</code>.` : 'The base <code>Alert</code> formats the text and crosses the <strong>bridge</strong>: <code>Sender.SendAsync(...)</code>. Delivery is the implementor\u2019s job.',
          lines: st.abs === 'urgent' ? ['urgent-loop', 'urgent-send', 'bridge'] : ['raise', 'format', 'bridge'], uml: { nodes: [absNode, 'iface', i.tag], edges: ['bridge', 'r-' + i.tag] }, rt: { objects: ['abs', 'impl'], links: ['l-bridge'] },
          msg: [{ from: 'abs', to: 'impl', label: `SendAsync(${st.abs === 'urgent' ? `!!! ${k}/3` : 'Alert'})` }, { on: 'uml', from: 'alert', to: 'iface', label: 'SendAsync' }]
        }, {
          text: `<code>${i.cls}</code> delivers it its own way. It knows nothing about urgency or digests.`,
          lines: [i.tag, 'iface'], uml: { nodes: [i.tag] }, rt: { objects: ['impl', 'person'], links: ['l-person'] },
          msg: { from: 'impl', to: 'person', label: i.icon, kind: 'return' }, after: x => { x.sent++; },
          log: { text: `${i.icon} [${i.label}] ${st.abs === 'urgent' ? `URGENT !!! ${ev} (${k}/3)` : `Alert: ${ev}`}`, kind: st.abs === 'urgent' ? 'warn' : 'out' }
        });
        return steps;
      },
      flush: st => {
        if (st.abs !== 'digest') return [{ text: 'Only <code>DigestAlert</code> has a buffer to flush. Select it as the abstraction first.', lines: ['digest'], uml: { nodes: ['digest'] }, rt: { objects: ['abs'] } }];
        const i = I[st.impl];
        return [
          { text: `<code>FlushAsync()</code> combines ${st.buffer} buffered alert(s) into one message and crosses the bridge once.`, lines: ['digest-flush', 'bridge'], uml: { nodes: ['digest', 'iface', i.tag], edges: ['bridge', 'r-' + i.tag] }, rt: { objects: ['abs', 'impl'], links: ['l-bridge'] },
            msg: { from: 'abs', to: 'impl', label: `SendAsync(Digest (${st.buffer}))` } },
          { text: `The same <code>${i.cls}</code> delivers the digest. A new alert policy required zero changes on the implementation side.`, lines: [i.tag], uml: { nodes: [i.tag] }, rt: { objects: ['impl', 'person'], links: ['l-person'] },
            msg: { from: 'impl', to: 'person', label: i.icon, kind: 'return' }, after: x => { x.sent++; x.buffer = 0; }, log: { text: `${i.icon} [${i.label}] Digest (${st.buffer} alerts)`, kind: 'ok' } }
        ];
      }
    },
    quiz: [
      { q: 'What problem does Bridge primarily solve?', options: ['Two existing classes with incompatible interfaces', 'A hierarchy that grows as the product of two dimensions', 'A complex subsystem with too many classes', 'An object that is expensive to create'], answer: 1, explain: 'Splitting the dimensions turns m \u00D7 n subclasses into m + n classes.' },
      { q: 'In Bridge, the "abstraction" is\u2026', options: ['Always a C# interface with no code', 'The high-level layer that delegates to an implementor', 'The concrete, platform-specific code', 'The abstract base class of all the implementors'], answer: 1, explain: 'Abstraction/implementation here means high-level vs platform layer, not interface vs class.' },
      { q: 'With 4 alert types and 5 channels, how many classes does Bridge need (ignoring the base types)?', options: ['20', '9', '5', '4'], answer: 1, explain: '4 + 5 = 9, instead of 4 \u00D7 5 = 20 combination subclasses.' },
      { q: 'Bridge vs Adapter?', options: ['Bridge is designed up front; Adapter fixes a mismatch after', 'Adapter is designed up front; Bridge fixes a mismatch after', 'Bridge changes the interface; Adapter keeps it', 'Bridge uses inheritance; Adapter uses composition'], answer: 0, explain: 'Both use composition; their intent and timing differ.' },
      { q: 'Which .NET API has a Bridge-like structure?', options: ['ILogger and logging providers', 'IEnumerable<T> and LINQ operators', 'Task and async/await', 'Lazy<T>'], answer: 0, explain: 'Your code uses the ILogger abstraction; providers implement the delivery.' }
    ]
  });
})();
