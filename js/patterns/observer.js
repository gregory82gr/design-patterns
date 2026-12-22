(function () {
  const h = DPS.h;
  const O = {
    display: { cls: 'PriceDisplay', v: 'display', label: 'Display', tag: 'display' },
    alert: { cls: 'AlertService', v: 'alerts', label: 'Alerts', tag: 'alert' },
    audit: { cls: 'AuditLog', v: 'audit', label: 'Audit log', tag: 'audit' }
  };
  const KEYS = Object.keys(O);
  const fmt = n => n.toFixed(2);

  DPS.registerPattern({
    id: 'observer',
    name: 'Observer',
    section: 'gof',
    category: 'Behavioral',
    tagline: 'When one object changes, everyone who cares is told automatically.',
    learn: {
      intro: {
        text: `<p>Observer is a behavioral pattern that defines a <strong>one-to-many dependency</strong> between objects. One object, the <strong>subject</strong>, holds some state. Any number of other objects, the <strong>observers</strong>, need to know when that state changes.</p><p>Instead of the subject calling each interested party by name, observers register themselves with the subject. When the state changes, the subject walks through its list and notifies every registered observer through a common interface. The subject never knows who is listening or why. This idea is the basis of events, data binding and publish/subscribe.</p>`,
        idea: 'Don\u2019t call us, we\u2019ll call you: dependents subscribe, and the subject pushes changes to whoever is listening.',
        how: ['Define an observer interface with an update method.', 'The subject keeps a list of observers and offers subscribe / unsubscribe.', 'When its state changes, the subject notifies every observer in the list.', 'Each observer reacts in its own way and can unsubscribe at any time.'],
        principles: ['Loose coupling', 'Open/Closed Principle', 'Publish / subscribe']
      },
      exampleTitle: 'A stock ticker',
      problem: `<p>A stock ticker receives new prices. A dashboard must refresh, an alerting service must check thresholds and an audit log must record every change. If the ticker calls <code>dashboard.Refresh()</code>, <code>alerts.Check()</code> and <code>audit.Write()</code> directly, it is coupled to all of them. Adding a mobile push notifier means editing the ticker again, and you can\u2019t turn listeners on or off at runtime.</p>`,
      solution: `<p>The ticker (the <strong>subject</strong>) keeps a list of objects that implement a tiny interface, <code>IStockObserver.Update(...)</code>. Anyone interested <em>subscribes</em> itself. When the price changes, the subject loops over the list and calls <code>Update</code> on each one. It knows nothing about what they do. Observers can join and leave at any time.</p>`,
      analogy: 'A newsletter: you subscribe, and every new issue lands in your inbox. The publisher doesn\u2019t know or care what you do with it, and you can unsubscribe whenever you like.',
      participants: [
        ['Subject (StockTicker)', 'Holds state and a list of observers. Offers Subscribe / Unsubscribe and notifies on change.'],
        ['Observer (IStockObserver)', 'The interface the subject calls: Update(symbol, price).'],
        ['Concrete observers', 'PriceDisplay, AlertService, AuditLog react in their own way.'],
        ['Client', 'Wires observers to the subject.']
      ],
      whenUse: [
        'A change to one object requires changing others, and you don\u2019t know how many in advance.',
        'Listeners must be added or removed at runtime.',
        'You want to keep the source of events independent from its consumers (UI updates, domain events, plugins).'
      ],
      whenNot: [
        'There is exactly one, fixed consumer. A direct method call is simpler and easier to follow.',
        'The order of notifications matters or observers depend on each other. Observer gives no ordering guarantees in principle and the flow becomes hard to debug.',
        'Events must survive crashes or cross process boundaries. Use a message broker and the Outbox pattern (see Microservices) instead of in-memory observers.'
      ],
      dotnet: [
        'C# <code>event</code> and <code>EventHandler&lt;T&gt;</code> are a built-in Observer: <code>ticker.PriceChanged += OnPrice;</code>',
        '<code>IObservable&lt;T&gt;</code> / <code>IObserver&lt;T&gt;</code> in the BCL, and Reactive Extensions (System.Reactive) on top of them.',
        '<code>INotifyPropertyChanged</code> in WPF/MAUI data binding (the foundation of MVVM).',
        'MediatR notifications (<code>INotificationHandler&lt;T&gt;</code>) for in-process domain events.',
        'Pitfall: forgetting to unsubscribe (<code>-=</code>) keeps observers alive and causes memory leaks.'
      ],
      pros: ['Loose coupling between subject and observers.', 'Add new observers without changing the subject (Open/Closed).', 'Subscriptions change at runtime.'],
      cons: ['Notification order is not something to rely on.', 'Memory leaks if observers never unsubscribe.', 'Cascades of updates can be hard to trace.'],
      related: ['mediator', 'saga-choreography', 'mvvm']
    },
    principle: {
      uml: {
        width: 740, height: 330,
        nodes: [
          { id: 'subject', x: 20, y: 20, w: 250, title: 'Subject', abstract: true, methods: ['+ Attach(o: Observer)', '+ Detach(o: Observer)', '+ Notify()'] },
          { id: 'observer', x: 470, y: 20, w: 240, kind: 'interface', stereo: 'interface', title: 'Observer', methods: ['+ Update()'] },
          { id: 'csubject', x: 20, y: 220, w: 250, title: 'ConcreteSubject', fields: ['- subjectState'], methods: ['+ GetState()', '+ SetState(value)'] },
          { id: 'cobserver', x: 470, y: 220, w: 240, title: 'ConcreteObserver', fields: ['- observerState'], methods: ['+ Update()'] }
        ],
        edges: [
          { id: 'e1', from: 'subject', to: 'observer', type: 'aggregate', label: 'observers 0..*' },
          { id: 'e2', from: 'csubject', to: 'subject', type: 'inherit' },
          { id: 'e3', from: 'cobserver', to: 'observer', type: 'realize' },
          { id: 'e4', from: 'cobserver', to: 'csubject', type: 'assoc', label: 'subject' }
        ],
        notes: [{ x: 290, y: 120, w: 170, text: 'Notify():\n  foreach o in observers\n    o.Update()' }]
      },
      map: [['subject', 'Subject', 'StockTicker (Subscribe / Unsubscribe / Notify)'], ['csubject', 'ConcreteSubject', 'StockTicker (holds the price)'], ['observer', 'Observer', 'IStockObserver'], ['cobserver', 'ConcreteObserver', 'PriceDisplay, AlertService, AuditLog']]
    },
    labIntro: 'Toggle which observers are <b>subscribed</b>, then change the price. Watch the subject loop over its list. Unsubscribed objects get nothing, and the subject never changes.',
    uml: {
      width: 910, height: 410,
      nodes: [
        { id: 'subject', x: 20, y: 30, w: 320, title: 'StockTicker', fields: ['- _observers: List<IStockObserver>', '- _price: decimal'], methods: ['+ Subscribe(o: IStockObserver)', '+ Unsubscribe(o: IStockObserver)', '+ SetPrice(price: decimal)', '- Notify()'] },
        { id: 'iface', x: 520, y: 50, w: 340, kind: 'interface', stereo: 'interface', title: 'IStockObserver', methods: ['+ Update(symbol: string, price: decimal)'] },
        { id: 'display', x: 340, y: 300, w: 180, title: 'PriceDisplay', methods: ['+ Update(symbol, price)'] },
        { id: 'alert', x: 530, y: 300, w: 180, title: 'AlertService', fields: ['- threshold: decimal'], methods: ['+ Update(symbol, price)'] },
        { id: 'audit', x: 720, y: 300, w: 180, title: 'AuditLog', methods: ['+ Update(symbol, price)'] },
        { id: 'client', x: 20, y: 320, w: 140, title: 'Client', methods: ['+ Main()'] }
      ],
      edges: [
        { id: 'e-obs', from: 'subject', to: 'iface', type: 'aggregate', label: 'observers 0..*' },
        { id: 'r-display', from: 'display', to: 'iface', type: 'realize', via: [[430, 230], [690, 230]] },
        { id: 'r-alert', from: 'alert', to: 'iface', type: 'realize', via: [[620, 230], [690, 230]] },
        { id: 'r-audit', from: 'audit', to: 'iface', type: 'realize', via: [[810, 230], [690, 230]] },
        { id: 'e-client', from: 'client', to: 'subject', type: 'assoc', label: 'subscribes / sets price' }
      ]
    },
    initState: () => ({ price: 148, threshold: 150, subs: { display: true, alert: true, audit: false }, seen: { display: null, alert: null, audit: 0 } }),
    code: st => {
      const subs = KEYS.filter(k => st.subs[k]);
      const subLines = subs.length ? subs.map(k => `ticker.Subscribe(${O[k].v}); // @clientsub,c-${k}`).join('\n') : '// nobody subscribed yet // @clientsub';
      return `
public interface IStockObserver // @iobs
{
    void Update(string symbol, decimal price); // @iobs
}

// Subject: knows observers only through the interface
public sealed class StockTicker(string symbol) // @subject
{
    private readonly List<IStockObserver> _observers = []; // @list
    private decimal _price;

    public void Subscribe(IStockObserver o) => _observers.Add(o); // @sub
    public void Unsubscribe(IStockObserver o) => _observers.Remove(o); // @unsub

    public void SetPrice(decimal price) // @setprice
    {
        _price = price; // @setprice
        Notify(); // @setprice
    }

    private void Notify() // @notify
    {
        foreach (var observer in _observers.ToList()) // @loop
            observer.Update(symbol, _price); // @update
    }
}

public sealed class PriceDisplay : IStockObserver // @display
{
    public void Update(string symbol, decimal price) => // @display
        Console.WriteLine($"[Display] {symbol} = {price:F2}"); // @display
}

public sealed class AlertService(decimal threshold) : IStockObserver // @alert
{
    public void Update(string symbol, decimal price) // @alert
    {
        if (price > threshold) // @alert
            Console.WriteLine($"[Alert] {symbol} is above {threshold}!"); // @alert
    }
}

public sealed class AuditLog : IStockObserver // @audit
{
    private readonly List<string> _entries = []; // @audit
    public void Update(string symbol, decimal price) => // @audit
        _entries.Add($"{DateTime.UtcNow:O} {symbol} {price}"); // @audit
}

// Client: wiring
var ticker = new StockTicker("MSFT"); // @client
IStockObserver display = new PriceDisplay(), alerts = new AlertService(${st.threshold}m), audit = new AuditLog(); // @client
${subLines}
ticker.SetPrice(${fmt(st.price)}m); // @clientset`;
    },
    runtime: st => {
      const objs = [
        { id: 'client', x: 15, y: 20, w: 120, label: ': Program' },
        { id: 'ticker', x: 40, y: 120, w: 200, label: 'ticker : StockTicker', sub: `price = ${fmt(st.price)} \u00B7 ${KEYS.filter(k => st.subs[k]).length} observers` }
      ];
      const ys = { display: 20, alert: 115, audit: 210 };
      const subText = {
        display: st.seen.display == null ? 'shows: \u2014' : `shows: MSFT ${fmt(st.seen.display)}`,
        alert: `threshold ${st.threshold}` + (st.seen.alert == null ? '' : st.seen.alert > st.threshold ? ' \u00B7 ALERT' : ' \u00B7 quiet'),
        audit: `${st.seen.audit} entr${st.seen.audit === 1 ? 'y' : 'ies'}`
      };
      KEYS.forEach(k => objs.push({ id: k, x: 420, y: ys[k], w: 210, label: `${O[k].v} : ${O[k].cls}`, sub: subText[k], cls: st.subs[k] ? (k === 'alert' && st.seen.alert > st.threshold ? 'err' : 'active') : 'ghost' }));
      return {
        width: 660, height: 280, objects: objs,
        links: [{ id: 'l-client', from: 'client', to: 'ticker' }].concat(KEYS.filter(k => st.subs[k]).map(k => ({ id: 'l-' + k, from: 'ticker', to: k, type: 'aggregate' })))
      };
    },
    controls: api => {
      const chips = h('div', { class: 'chips' }, ...KEYS.map(k => h('button', { class: 'chip', 'data-k': k, 'aria-pressed': 'false', onclick: () => api.run('toggle', k) }, h('span', { class: 'chip-dot' }), O[k].cls)));
      const set = p => api.run('setPrice', Math.max(1, +p.toFixed(2)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Subscribed observers (tap to toggle)'), chips),
        h('div', { class: 'ctl' }, h('span', null, 'Change the price'),
          h('div', { class: 'btn-row' },
            h('button', { class: 'btn', onclick: () => set(api.state.price - 5) }, '\u2212 5'),
            h('button', { class: 'btn', onclick: () => set(api.state.price + 5) }, '+ 5'),
            h('button', { class: 'btn btn-primary', onclick: () => set(api.state.price + (Math.random() * 16 - 8)) }, 'Random tick'))));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.chip').forEach(c => { const on = !!st.subs[c.dataset.k]; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
    },
    actions: {
      toggle: (st, k) => {
        const on = !st.subs[k];
        const o = O[k];
        const count = KEYS.filter(x => (x === k ? on : st.subs[x])).length;
        return [
          { text: `The client calls <code>ticker.${on ? 'Subscribe' : 'Unsubscribe'}(${o.v})</code>.`,
            lines: [on ? 'sub' : 'unsub'], uml: { nodes: ['client', 'subject'], edges: ['e-client'] }, rt: { objects: ['client', 'ticker'], links: ['l-client'] },
            msg: { from: 'client', to: 'ticker', label: `${on ? 'Subscribe' : 'Unsubscribe'}(${o.v})` } },
          { text: on
              ? `<code>${o.cls}</code> is added to <code>_observers</code> (now ${count}). The subject only sees an <code>IStockObserver</code>.`
              : `<code>${o.cls}</code> is removed from <code>_observers</code> (now ${count}). It will receive nothing from now on. In C# events this is <code>-=</code>, and forgetting it is a classic memory leak.`,
            lines: ['list', on ? 'sub' : 'unsub'], uml: { nodes: ['subject', 'iface', k], edges: ['e-obs', 'r-' + k] }, rt: { objects: ['ticker', k], links: on ? ['l-' + k] : [] },
            after: x => { x.subs[k] = on; }, log: { text: `// ${o.cls} ${on ? 'subscribed' : 'unsubscribed'}`, kind: 'info' } }
        ];
      },
      setPrice: (st, p) => {
        const subs = KEYS.filter(k => st.subs[k]);
        const steps = [
          { text: `New market data: the client calls <code>ticker.SetPrice(${fmt(p)}m)</code>.`,
            lines: ['clientset', 'setprice'], uml: { nodes: ['client', 'subject'], edges: ['e-client'] }, rt: { objects: ['client', 'ticker'], links: ['l-client'] },
            msg: { from: 'client', to: 'ticker', label: `SetPrice(${fmt(p)})` }, after: x => { x.price = p; } },
          { text: `The state changed, so the subject calls <code>Notify()</code> and loops over its <strong>${subs.length}</strong> observer${subs.length === 1 ? '' : 's'}.`,
            lines: ['notify', 'loop'], uml: { nodes: ['subject'] }, rt: { objects: ['ticker'] }, msg: { from: 'ticker', to: 'ticker', label: 'Notify()' } }
        ];
        if (!subs.length) steps.push({ text: 'Nobody is subscribed, so nothing happens. The subject doesn\u2019t mind: it never depended on any observer.', lines: ['loop'], uml: { nodes: ['subject'] }, rt: { objects: ['ticker'] }, log: { text: '// no observers notified', kind: 'info' } });
        subs.forEach(k => {
          const o = O[k];
          let text, log;
          if (k === 'display') { text = `<code>PriceDisplay.Update</code> prints the new price.`; log = `[Display] MSFT = ${fmt(p)}`; }
          if (k === 'alert') {
            const hot = p > st.threshold;
            text = hot ? `<code>AlertService</code> sees ${fmt(p)} &gt; ${st.threshold} and raises an alert.` : `<code>AlertService</code> sees ${fmt(p)} \u2264 ${st.threshold} and stays quiet. Each observer decides how to react.`;
            log = hot ? { text: `[Alert] MSFT is above ${st.threshold}!`, kind: 'err' } : null;
          }
          if (k === 'audit') { text = `<code>AuditLog</code> silently stores an entry. Not every observer prints something.`; log = { text: `// audit entry #${st.seen.audit + 1} stored`, kind: 'info' }; }
          steps.push({ text: `<code>observer.Update("MSFT", ${fmt(p)})</code> \u2192 ${text}`, lines: ['update', o.tag], uml: { nodes: ['iface', k], edges: ['e-obs', 'r-' + k] }, rt: { objects: ['ticker', k], links: ['l-' + k] },
            msg: [{ from: 'ticker', to: k, label: `Update(${fmt(p)})` }, { on: 'uml', from: 'subject', to: k, label: 'Update' }],
            log, after: x => { if (k === 'audit') x.seen.audit++; else x.seen[k] = p; } });
          st.seen[k] = k === 'audit' ? st.seen.audit + 1 : p;
        });
        return steps;
      }
    },
    quiz: [
      { q: 'What does the subject know about its observers?', options: ['Their concrete classes and constructors', 'Only that they implement the observer interface', 'Nothing; observers poll the subject for changes', 'The order in which they were created'], answer: 1, explain: 'The subject talks to IStockObserver only. That is what keeps them loosely coupled.' },
      { q: 'Which C# feature is a built-in form of Observer?', options: ['record types with value equality', 'event / EventHandler<T>', 'pattern matching', 'Span<T>'], answer: 1, explain: 'Events let any number of handlers subscribe with += and unsubscribe with -=.' },
      { q: 'A common bug with Observer in .NET is\u2026', options: ['Stack overflow on Subscribe', 'Memory leaks when observers never unsubscribe', 'Observers being garbage-collected too early', 'The subject throwing on every Notify'], answer: 1, explain: 'The subject\u2019s list (or event) keeps a reference to the observer, so it can never be collected until you unsubscribe.' },
      { q: 'Why does the sample iterate over _observers.ToList()?', options: ['So observers are notified in sorted order', 'So an observer can unsubscribe during Notify', 'Because foreach requires a fresh list', 'So Notify runs faster on large lists'], answer: 1, explain: 'Modifying a List<T> while enumerating it throws InvalidOperationException; a snapshot avoids that.' },
      { q: 'The process crashes just after the stock changes. What happens to in-memory observers that were not notified yet?', options: ['They are notified when the process restarts', 'They miss it: the list lived in memory', 'The operating system delivers the event', 'The subject retries until they answer'], answer: 1, explain: 'In-memory observers die with the process. Events that must survive a crash or reach another service need messaging, which the Microservices section teaches.' }
    ]
  });
})();
