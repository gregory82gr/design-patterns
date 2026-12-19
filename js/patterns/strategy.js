(function () {
  const h = DPS.h;
  const S = {
    standard: { cls: 'StandardShipping', obj: 'standard', label: 'Standard', base: 4.99, perKg: 0.5, tag: 'std' },
    express: { cls: 'ExpressShipping', obj: 'express', label: 'Express', base: 14.99, perKg: 1.2, tag: 'exp' },
    eco: { cls: 'EcoShipping', obj: 'eco', label: 'Eco', base: 2.49, perKg: 0.3, tag: 'eco' }
  };
  const price = (k, w) => +(S[k].base + S[k].perKg * w).toFixed(2);
  const eur = n => '\u20AC' + n.toFixed(2);

  DPS.registerPattern({
    id: 'strategy',
    name: 'Strategy',
    section: 'gof',
    category: 'Behavioral',
    tagline: 'Swap algorithms at runtime without touching the code that uses them.',
    learn: {
      intro: {
        text: `<p>Strategy is a behavioral pattern about <em>algorithms</em>. Many tasks can be done in several ways: sorting, pricing, compressing, validating, routing. The naive approach puts every variant in one class and picks one with <code>if</code>/<code>switch</code>. Strategy instead turns each variant into a separate object that follows a common interface.</p><p>The object that needs the work, the <strong>context</strong>, keeps a reference to one strategy and <strong>delegates</strong> to it. It doesn\u2019t know which concrete algorithm it is using, so algorithms can be added, replaced and tested independently, and even switched while the program runs.</p>`,
        idea: 'Encapsulate what varies: separate how something is done from the code that needs it done, and make the "how" swappable.',
        how: ['Define an interface that every variant of the algorithm implements.', 'Put each variant in its own class.', 'Give the context a field of the interface type and delegate the work to it.', 'Let the client (or the DI container) choose the strategy, and replace it when needed.'],
        principles: ['Open/Closed Principle', 'Composition over inheritance', 'Program to an interface']
      },
      exampleTitle: 'Shipping costs in an online shop',
      problem: `<p>An online shop calculates shipping costs. It starts with one rule, then marketing asks for <em>express</em>, then <em>eco</em>, then a holiday special. Every new rule adds another branch to a growing <code>switch</code> inside <code>OrderService</code>. The class changes every time pricing changes, the branches are hard to test in isolation, and two developers editing the same method keep colliding.</p>`,
      solution: `<p>Pull each algorithm out into its own class behind a common interface (<code>IShippingStrategy</code>). The class that needs the calculation (the <strong>context</strong>) only holds a reference to that interface and <em>delegates</em> to it. Choosing a different behavior means passing in a different object, at construction time or at runtime. Adding a rule means adding a class, not editing existing ones (Open/Closed Principle).</p>`,
      analogy: 'Getting to the airport: you can take a bus, a taxi or ride a bike. The goal is the same and you choose the strategy based on budget and time. The airport doesn\u2019t care how you arrived.',
      participants: [
        ['Strategy (IShippingStrategy)', 'The common interface every algorithm implements.'],
        ['Concrete strategies', 'StandardShipping, ExpressShipping, EcoShipping: one algorithm each.'],
        ['Context (ShippingCalculator)', 'Holds a strategy and delegates the work to it. It never knows which concrete class it has.'],
        ['Client', 'Picks the concrete strategy and gives it to the context.']
      ],
      whenUse: [
        'You have several variants of an algorithm and want to switch between them at runtime.',
        'A class is full of conditionals that select behavior.',
        'You want to test each algorithm in isolation and hide its details from the caller.'
      ],
      whenNot: [
        'There are only two variants that will never change. A simple <code>if</code> is clearer.',
        'The variants differ by a single value. Pass the value (or a <code>Func&lt;Order, decimal&gt;</code>) instead of building a class hierarchy.',
        'Clients would need to know the details of every strategy to choose one. That leaks the complexity you wanted to hide.'
      ],
      dotnet: [
        '<code>IComparer&lt;T&gt;</code> passed to <code>List&lt;T&gt;.Sort</code> is a strategy for ordering.',
        'ASP.NET Core authentication schemes and <code>IPasswordHasher&lt;TUser&gt;</code> are pluggable strategies.',
        'In modern C# a lightweight strategy is often just a delegate: <code>Func&lt;Order, decimal&gt;</code>.',
        'With DI, register several implementations and pick one by key: <code>[FromKeyedServices("express")] IShippingStrategy s</code> (.NET 8 keyed services).'
      ],
      pros: ['Open/Closed: add algorithms without editing the context.', 'Removes conditionals.', 'Each algorithm is testable on its own.'],
      cons: ['More classes to navigate.', 'The client must know the strategies exist to choose one.'],
      related: ['state', 'template-method', 'decorator']
    },
    principle: {
      uml: {
        width: 700, height: 290,
        nodes: [
          { id: 'context', x: 20, y: 20, w: 230, title: 'Context', fields: ['- strategy: Strategy'], methods: ['+ ContextInterface()'] },
          { id: 'strategy', x: 420, y: 20, w: 240, kind: 'interface', stereo: 'interface', title: 'Strategy', methods: ['+ AlgorithmInterface()'] },
          { id: 'a', x: 300, y: 210, w: 180, title: 'ConcreteStrategyA', methods: ['+ AlgorithmInterface()'] },
          { id: 'b', x: 500, y: 210, w: 180, title: 'ConcreteStrategyB', methods: ['+ AlgorithmInterface()'] },
          { id: 'client', x: 20, y: 210, w: 130, title: 'Client' }
        ],
        edges: [
          { id: 'e1', from: 'context', to: 'strategy', type: 'aggregate', label: 'strategy' },
          { id: 'e2', from: 'a', to: 'strategy', type: 'realize', via: [[390, 160], [540, 160]] },
          { id: 'e3', from: 'b', to: 'strategy', type: 'realize', via: [[590, 160], [540, 160]] },
          { id: 'e4', from: 'client', to: 'context', type: 'assoc', via: [[85, 150]] },
          { id: 'e5', from: 'client', to: 'a', type: 'dep', label: '\u00ABcreates\u00BB' }
        ],
        notes: [{ x: 160, y: 112, w: 220, text: 'ContextInterface() calls\nstrategy.AlgorithmInterface()' }]
      },
      map: [['context', 'Context', 'ShippingCalculator'], ['strategy', 'Strategy', 'IShippingStrategy'], ['a', 'ConcreteStrategy', 'StandardShipping, ExpressShipping, EcoShipping'], ['client', 'Client', 'Program (composition root / DI)']]
    },
    labIntro: 'Pick a shipping strategy, set the parcel weight and press <b>Get quote</b>. Then switch strategy and quote again: the <code>ShippingCalculator</code> code never changes.',
    uml: {
      width: 880, height: 400,
      nodes: [
        { id: 'client', x: 20, y: 40, w: 120, title: 'Client', methods: ['+ Main()'] },
        { id: 'ctx', x: 200, y: 30, w: 290, title: 'ShippingCalculator', fields: ['- _strategy: IShippingStrategy'], methods: ['+ SetStrategy(s: IShippingStrategy)', '+ Quote(order: Order): decimal'] },
        { id: 'iface', x: 560, y: 40, w: 290, kind: 'interface', stereo: 'interface', title: 'IShippingStrategy', methods: ['+ Calculate(order: Order): decimal'] },
        { id: 'standard', x: 330, y: 270, w: 170, title: 'StandardShipping', methods: ['+ Calculate(order)'] },
        { id: 'express', x: 520, y: 270, w: 170, title: 'ExpressShipping', methods: ['+ Calculate(order)'] },
        { id: 'eco', x: 710, y: 270, w: 160, title: 'EcoShipping', methods: ['+ Calculate(order)'] }
      ],
      edges: [
        { id: 'e-client', from: 'client', to: 'ctx', type: 'assoc', label: 'uses' },
        { id: 'e-strategy', from: 'ctx', to: 'iface', type: 'aggregate', label: 'strategy' },
        { id: 'r-standard', from: 'standard', to: 'iface', type: 'realize', via: [[415, 200], [705, 200]] },
        { id: 'r-express', from: 'express', to: 'iface', type: 'realize', via: [[605, 200], [705, 200]] },
        { id: 'r-eco', from: 'eco', to: 'iface', type: 'realize', via: [[790, 200], [705, 200]] }
      ],
      notes: [{ x: 20, y: 160, w: 240, text: 'The context depends only on the\ninterface. New strategies plug in\nwithout changing it.' }]
    },
    initState: () => ({ strategy: 'standard', weight: 3 }),
    code: st => {
      const s = S[st.strategy];
      return `
public record Order(decimal WeightKg); // @order

public interface IShippingStrategy // @iface
{
    decimal Calculate(Order order); // @iface
}

public sealed class StandardShipping : IShippingStrategy // @std
{
    public decimal Calculate(Order order) => 4.99m + order.WeightKg * 0.5m; // @std
}

public sealed class ExpressShipping : IShippingStrategy // @exp
{
    public decimal Calculate(Order order) => 14.99m + order.WeightKg * 1.2m; // @exp
}

public sealed class EcoShipping : IShippingStrategy // @eco
{
    public decimal Calculate(Order order) => 2.49m + order.WeightKg * 0.3m; // @eco
}

// Context: knows only the interface, never the concrete class
public sealed class ShippingCalculator(IShippingStrategy strategy) // @ctx
{
    private IShippingStrategy _strategy = strategy; // @field

    public void SetStrategy(IShippingStrategy strategy) => _strategy = strategy; // @set

    public decimal Quote(Order order) => _strategy.Calculate(order); // @quote
}

// Client: chooses the strategy
var calculator = new ShippingCalculator(new StandardShipping()); // @client
calculator.SetStrategy(new ${s.cls}()); // @clientset
decimal price = calculator.Quote(new Order(WeightKg: ${st.weight}m)); // @clientquote
Console.WriteLine($"${s.label}: {price:C}"); // @print`;
    },
    runtime: st => {
      const objs = [
        { id: 'client', x: 15, y: 105, w: 120, label: ': Program' },
        { id: 'calc', x: 175, y: 97, w: 240, label: 'calculator : ShippingCalculator', sub: `_strategy = ${S[st.strategy].label}` }
      ];
      const ys = { standard: 25, express: 105, eco: 185 };
      for (const k in S) objs.push({ id: k, x: 450, y: ys[k], w: 190, label: `: ${S[k].cls}`, sub: `${eur(S[k].base)} + ${eur(S[k].perKg)}/kg`, cls: k === st.strategy ? 'active' : 'ghost' });
      return {
        width: 660, height: 260, objects: objs,
        links: [
          { id: 'l-client', from: 'client', to: 'calc' },
          { id: 'l-strategy', from: 'calc', to: st.strategy, type: 'aggregate', label: '_strategy' }
        ]
      };
    },
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Strategy' },
        ...Object.keys(S).map(k => h('button', { class: 'seg-btn', 'data-k': k, role: 'radio', onclick: () => { if (api.state.strategy !== k) api.run('setStrategy', k); } }, S[k].label)));
      const out = h('output', { class: 'range-val' });
      const range = h('input', { type: 'range', min: 1, max: 20, step: 1, value: api.state.weight, 'aria-label': 'Weight in kg', oninput: e => { out.textContent = e.target.value + ' kg'; api.run(s => { s.weight = +e.target.value; }); } });
      out.textContent = api.state.weight + ' kg';
      return h('div', { class: 'ctl-row' },
        h('label', { class: 'ctl' }, h('span', null, 'Strategy'), seg),
        h('label', { class: 'ctl' }, h('span', null, 'Parcel weight'), h('div', { class: 'range-wrap' }, range, out)),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('quote') }, 'Get quote'),
          h('button', { class: 'btn', onclick: () => api.run('compare') }, 'Compare all')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.strategy; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      setStrategy: (st, k) => {
        const s = S[k];
        return [
          { text: `The client calls <code>SetStrategy(new ${s.cls}())</code>. It decides <em>which</em> algorithm, the context doesn\u2019t.`,
            lines: ['clientset', 'set'], uml: { nodes: ['client', 'ctx'], edges: ['e-client'] }, rt: { objects: ['client', 'calc'], links: ['l-client'] },
            msg: { from: 'client', to: 'calc', label: `SetStrategy(${s.label})` } },
          { text: `<code>_strategy</code> now points to a <code>${s.cls}</code>. No <code>if</code> or <code>switch</code> was edited: the context code is untouched.`,
            lines: ['field', 'set', s.tag], uml: { nodes: ['ctx', k], edges: ['e-strategy', 'r-' + k] }, rt: { objects: ['calc', k], links: ['l-strategy'] },
            after: x => { x.strategy = k; }, log: { text: `// strategy switched to ${s.cls}`, kind: 'info' } }
        ];
      },
      quote: st => quoteSteps(st.strategy, st.weight, true),
      compare: st => {
        const all = [];
        const orig = st.strategy;
        const keys = [orig].concat(Object.keys(S).filter(k => k !== orig));
        keys.forEach((k, i) => {
          if (i > 0) all.push({ text: `Swap in <code>${S[k].cls}</code> with <code>SetStrategy</code>.`, lines: ['clientset', 'set'], uml: { nodes: ['client', 'ctx'], edges: ['e-client'] }, rt: { objects: ['client', 'calc'] }, msg: { from: 'client', to: 'calc', label: `SetStrategy(${S[k].label})` }, after: x => { x.strategy = k; } });
          all.push(...quoteSteps(k, st.weight, false));
        });
        all.push({ text: 'Same context, same <code>Quote()</code> call, three different results. That is the Strategy pattern.', lines: ['quote'], uml: { nodes: ['ctx', 'iface'], edges: ['e-strategy'] }, rt: {} });
        return all;
      }
    },
    quiz: [
      { q: 'In the Strategy pattern, who usually decides which concrete strategy is used?', options: ['The context, with an internal switch', 'The client or DI container that configures the context', 'Each strategy, by checking the input and deciding if it applies', 'The base class, through inheritance'], answer: 1, explain: 'The client or composition root chooses and injects the strategy. If the context chose with a switch, the conditional would come back.' },
      { q: 'What does the context depend on?', options: ['Every concrete strategy class', 'Only the strategy interface', 'The client', 'Nothing at all'], answer: 1, explain: 'Depending only on the abstraction lets you add strategies without touching the context.' },
      { q: 'Which .NET API is a textbook example of Strategy?', options: ['IComparer<T> passed to List<T>.Sort', 'IDisposable with a using block', 'StringBuilder.Append', 'Lazy<T>.Value'], answer: 0, explain: 'Sort delegates the comparison algorithm to whatever IComparer<T> you pass in.' },
      { q: 'Strategy vs State: what is the key difference?', options: ['Strategy uses inheritance; State uses interfaces', 'Strategy is chosen from outside; a State switches itself', 'State is chosen from outside; a Strategy switches itself', 'Strategy holds data; State holds only behavior'], answer: 1, explain: 'The structure is similar, but State objects know about each other and drive transitions; strategies are independent and picked by the client.' },
      { q: 'You need two hard-coded variants that will never change. Best choice?', options: ['Strategy with DI and keyed services', 'A simple if/else or a Func<> parameter', 'Abstract Factory', 'Observer'], answer: 1, explain: 'Patterns have a cost. For tiny, stable variation, keep it simple.' }
    ]
  });

  function quoteSteps(k, w, includePrint) {
    const s = S[k], p = price(k, w);
    return [
      { text: `The client calls <code>calculator.Quote(order)</code> for a ${w} kg parcel.`,
        lines: ['clientquote', 'quote'], uml: { nodes: ['client', 'ctx'], edges: ['e-client'] }, rt: { objects: ['client', 'calc'], links: ['l-client'] },
        msg: { from: 'client', to: 'calc', label: 'Quote(order)' } },
      { text: `The context doesn\u2019t calculate anything. It <strong>delegates</strong> to <code>_strategy.Calculate(order)</code> through the interface.`,
        lines: ['quote', 'iface'], uml: { nodes: ['ctx', 'iface'], edges: ['e-strategy'] }, rt: { objects: ['calc', k], links: ['l-strategy'] },
        msg: [{ from: 'calc', to: k, label: 'Calculate(order)' }, { on: 'uml', from: 'ctx', to: 'iface', label: 'Calculate' }] },
      { text: `<code>${s.cls}</code> runs its own formula: ${eur(s.base)} + ${w} kg \u00D7 ${eur(s.perKg)} = <b>${eur(p)}</b>.`,
        lines: [s.tag], uml: { nodes: [k], edges: ['r-' + k] }, rt: { objects: [k] } },
      { text: `The result returns to the context\u2026`, lines: ['quote'], uml: { nodes: ['ctx'], edges: ['e-strategy'] }, rt: { objects: ['calc'], links: ['l-strategy'] },
        msg: { from: k, to: 'calc', label: eur(p), kind: 'return' } },
      { text: `\u2026and back to the client, which prints it.`, lines: includePrint ? ['clientquote', 'print'] : ['clientquote'], uml: { nodes: ['client'] }, rt: { objects: ['client'] },
        msg: { from: 'calc', to: 'client', label: eur(p), kind: 'return' }, log: `${s.label} (${w} kg): ${eur(p)}` }
    ];
  }
})();
