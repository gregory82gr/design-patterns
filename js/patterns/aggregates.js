/* Aggregates: a lesson (kind 'lesson') between Layered and Clean. It explains the domain words (invariant,
   aggregate root, boundary) that Clean, Vertical Slice, CQRS, Event Sourcing and Repository use. */
(function () {
  const { T, box, arrow } = DPS.fig;
  const h = (...a) => DPS.h(...a);
  const W = DPS.ai.widgets;
  const { btn, card, plural, says, widget, story } = DPS.lessonKit;

  /* ---------- widgets ---------- */
  /* An order that may hold at most 6 cups. Without a door, each caller must remember the rule. */
  const MAX = 6;
  W.agRule = ({ door }) => {
    let cups;
    const cards = h('div', { class: 'mq-cards' }), out = says();
    const callers = [['The website', true], ['The phone app', true], ['The import job', false]];
    const add = ([who, checks]) => {
      const fits = cups + 2 <= MAX;
      if (door) {
        if (fits) cups += 2;
        show(fits ? `${who} asked the order to add 2 cups. The order checked its rule and said yes.` : `${who} asked for 2 more cups. The order said no: at most ${MAX}.`);
      } else if (checks && !fits) show(`${who} checked the rule first, and did not add anything.`);
      else {
        cups += 2;
        show(checks ? `${who} checked the rule, then added 2 cups.` : `The import job added 2 cups. Nobody told it about the rule${cups > MAX ? ', and now the rule is broken.' : '. This time it was lucky.'}`);
      }
    };
    function show(text) {
      const broken = cups > MAX;
      out.textContent = text;
      cards.replaceChildren(
        card(broken ? 'c-rose' : 'c-green', 'Order 42', `at most ${MAX} cups`, h('span', { class: 'mq-val' }, plural(cups, 'cup')), h('span', null, broken ? '\u2717 rule broken' : '\u2713 rule kept')),
        card('c-blue', 'Who checks the rule?', null, h('span', null, door ? 'The order itself, every time.' : 'Each caller, if it remembers.'), h('code', null, door ? 'order.AddCups(2)' : 'order.Cups += 2')));
    }
    const reset = () => { cups = 0; show('The order is empty. Let the three programs add cups to it.'); };
    reset();
    return widget(cards, out, h('div', { class: 'btn-row' }, ...callers.map(c => btn(c[0] + ' adds 2', () => add(c), 'btn-primary')), btn('Start over', reset)));
  };

  /* Sort five things: part of the Order aggregate, or something of its own? */
  const THINGS = [
    ['Order line', '2 cups of latte', true, 'A line has no meaning without its order, and the limit counts the cups of all lines.'],
    ['Delivery address', 'of this order', true, 'It is a copy that belongs to this order. If the customer moves next year, this order doesn\u2019t change.'],
    ['Customer', 'Anna', false, 'Anna exists before and after this order, and has other orders too. The order only notes who she is.'],
    ['Product', 'Latte', false, 'The menu has a life of its own. The order notes which product it was, and the price on that day.'],
    ['Total to pay', '\u20AC9.00', true, 'It must always match the lines, so the same guard looks after both.']];
  W.agSort = () => {
    let picks;
    const view = h('div', { class: 'mq-cards' }), out = says();
    const pick = (i, inside) => {
      const [name, , right, why] = THINGS[i];
      picks[i] = inside;
      show(`${name}: ${inside === right ? 'yes' : 'not quite'}. ${why}`);
    };
    function show(text) {
      const good = picks.filter((p, i) => p === THINGS[i][2]).length;
      out.textContent = text + (good === THINGS.length ? ' All five are in the right place.' : '');
      view.replaceChildren(...THINGS.map(([name, sub, right], i) => {
        const p = picks[i], choice = (inside, label) => { const b = btn(label, () => pick(i, inside)); b.setAttribute('aria-pressed', p === inside); b.setAttribute('aria-label', `${name}: ${label}`); return b; };
        return card(p == null ? 'c-blue' : p === right ? 'c-green' : 'c-rose', name, sub,
          h('span', null, p == null ? 'Where does it go?' : `${p === right ? '\u2713' : '\u2717'} ${p ? 'inside the order' : 'on its own'}`),
          h('div', { class: 'btn-row' }, choice(true, 'Inside'), choice(false, 'On its own')));
      }));
    }
    const reset = () => { picks = THINGS.map(() => null); show('Choose a place for each of the five.'); };
    reset();
    return widget(view, out, h('div', { class: 'btn-row' }, btn('Start over', reset)));
  };

  /* Two people save at the same time. Facts: what is stored, Anna's screen, Ben's screen. */
  W.agSize = () => story({
    label: 'Size of the aggregate', start: 'Both open the page',
    runs: {
      big: ['One big aggregate', [
        ['The caf\u00E9 and all its orders are one aggregate. Anna and Ben each load all of it, at version 1.', null, 'Caf\u00E9 with 300 orders: version 1', 'changes order 7', 'changes order 8'],
        ['Anna saves. The version of the whole aggregate becomes 2.', null, 'Caf\u00E9 with 300 orders: version 2', 'saved', 'changes order 8'],
        ['Ben saves. His copy is still version 1, so the save is refused, although he changed another order.', 'bad', 'Caf\u00E9 with 300 orders: version 2', 'saved', 'refused, must try again']]],
      small: ['One aggregate per order', [
        ['Each order is its own aggregate. Anna loads order 7 and Ben loads order 8.', null, 'Order 7: version 1. Order 8: version 1', 'changes order 7', 'changes order 8'],
        ['Anna saves. Only order 7 gets a new version.', null, 'Order 7: version 2. Order 8: version 1', 'saved', 'changes order 8'],
        ['Ben saves. Nobody else has touched order 8, so it works.', 'ok', 'Order 7: version 2. Order 8: version 2', 'saved', 'saved']]]
    },
    cards: now => [
      card('c-violet', 'Database', now ? now[0] : 'waiting'),
      card('c-blue', 'Anna', now ? now[1] : 'nothing yet'),
      card('c-blue', 'Ben', now ? now[2] : 'nothing yet')]
  });

  /* ---------- figures ---------- */
  const twoAggregates = {
    w: 480, h: 292, title: 'Two aggregates that know each other by id',
    svg: '<rect class="fs c-green fdash" x="10" y="36" width="270" height="186" rx="14"/>' +
      T(20, 24, 'Order aggregate', { cls: 'fbold', a: 'start' }) +
      box('order', 30, 54, 230, 54, 'c-green', 'Order', 'the root, checks the rules') +
      box('line', 30, 150, 106, 54, 'c-blue', 'Lines') + box('address', 154, 150, 106, 54, 'c-blue', 'Address') +
      arrow(83, 108, 83, 148) + arrow(207, 108, 207, 148) +
      '<rect class="fs c-amber fdash" x="340" y="36" width="130" height="186" rx="14"/>' +
      T(350, 24, 'Stock aggregate', { cls: 'fbold', a: 'start' }) +
      box('stock', 352, 54, 106, 54, 'c-amber', 'StockItem', 'the root') +
      arrow(260, 81, 350, 81, { dash: true, label: 'by id' }) +
      T(145, 246, 'first save', { cls: 'fsm fmuted' }) + T(405, 246, 'second save', { cls: 'fsm fmuted' }) +
      T(240, 276, 'The order is placed first. The stock follows a moment later.', { cls: 'fsm fmuted' }),
    parts: {
      order: ['Order, the root', 'The only object that others may talk to. It guards the rules of everything inside the dashed line.'],
      line: ['Order lines', 'Part of the order. They are loaded, changed and saved together with it.'],
      address: ['Delivery address', 'A copy that belongs to this order.'],
      stock: ['StockItem, another root', 'It guards its own rule: stock can\u2019t go below zero. The order holds only the id of the product, not this object.']
    },
    caption: 'Each dashed line is one aggregate and one save. Between them there is only an id.'
  };

  DPS.registerPattern({
    id: 'aggregates', section: 'architectural', kind: 'lesson', category: 'Foundations', minutes: 15,
    name: 'Aggregates: who guards the rules?',
    tagline: 'How a small group of objects protects its own rules, so that no other code can break them.',
    lesson: {
      why: `<p>In <a href="#/architectural/layered">Layered</a> architecture, business rules have a layer of their own. But a rule can still be forgotten when the data it protects is open to everybody. Where should a rule live so that nobody can go around it?</p>
<p>The answer has a formal name, <b>aggregate</b>, and a simple idea: put a guard at the door. The next patterns use this word often. You need no experience with Domain-Driven Design to follow this lesson.</p>`,
      before: ['layered'],
      concepts: [
        {
          title: 'A rule that must always be true',
          picture: `<p>An elevator carries at most six people. If each passenger has to count before stepping in, it works until somebody doesn\u2019t count.</p>`,
          guide: {
            see: 'An order in a caf\u00E9 with one rule: at most 6 cups, because that is what fits in the box. Three programs can add cups.',
            play: ['Press <b>The website adds 2</b> four times. It checks the rule and stops at 6.', 'Press <b>The import job adds 2</b>. What happens to the rule?'],
            keep: 'When every caller has to remember a rule, one that forgets is enough to break it.'
          },
          see: { widget: 'agRule', opts: { door: false } },
          name: `<p>A rule that must be true every time the data is saved is an <dfn>invariant</dfn>. \u201CAt most 6 cups\u201D is one. \u201CThe total equals the sum of the lines\u201D is another.</p>`
        },
        {
          title: 'One door, with a guard',
          picture: `<p>Now the elevator has a sensor at its door. It doesn\u2019t matter who comes in or what they remember. The seventh person hears a beep and the door stays open.</p>`,
          guide: {
            see: 'The same order and the same three programs. This time nobody can change the cups directly. They have to ask the order.',
            play: ['Let all three programs add cups until the order says no.', 'Try to break the rule with <b>The import job</b>.'],
            keep: 'The check is written once, in the object that owns the data. Even a program that has never heard of the rule can\u2019t break it.'
          },
          see: { widget: 'agRule', opts: { door: true } },
          name: `<p>An <dfn>aggregate</dfn> is a small group of objects that is changed as one unit. The one object that outside code may talk to is its <dfn>aggregate root</dfn>. Here the root is <code>Order</code>.</p>
<p>In C#, the door is a method such as <code>AddCups</code>, and the data behind it can be read but not set from outside. It is the encapsulation you already know, for a group of objects.</p>`
        },
        {
          title: 'What belongs inside?',
          picture: `<p>When you move house, some things go in the box with the lamp: its bulb, its cable, its screws. The table that it stood on doesn\u2019t. It has its own place on the truck.</p>`,
          guide: {
            see: 'Five things that have to do with an order. Some are part of it, and some only have a connection to it.',
            play: ['For each one, ask: \u201CDoes a rule of the order need it, or does it live without the order?\u201D', 'Choose <b>Inside</b> or <b>On its own</b>, and read the reason.'],
            keep: 'Inside goes what the root needs to keep its rules. Everything with a life of its own stays outside.'
          },
          see: { widget: 'agSort' },
          name: `<p>The line between inside and outside is the <dfn>aggregate boundary</dfn>. The order doesn\u2019t hold the <code>Customer</code> object. It holds a <code>CustomerId</code>, which is called a <dfn>reference by id</dfn>.</p>
<p>Two more words that you will meet: an <dfn>entity</dfn> has an identity that stays the same while its data changes, like an order with a number. A <dfn>value object</dfn> is only its values, like an address or an amount of money.</p>`
        },
        {
          title: 'Keep it small',
          picture: `<p>If a whole library had one sign-out sheet, only one reader at a time could borrow a book. With a card in each book, everybody can borrow at once.</p>`,
          guide: {
            see: 'Anna and Ben work in the same caf\u00E9 and change two <b>different</b> orders at the same moment. The database gives every aggregate a version number, to notice when two people change the same thing.',
            play: ['Follow <b>One big aggregate</b> to the end. Why is Ben refused?', 'Choose <b>One aggregate per order</b> and compare.'],
            keep: 'An aggregate is loaded and saved as a whole. The bigger it is, the more often people get in each other\u2019s way.'
          },
          see: { widget: 'agSize' },
          name: `<p>Checking the version when you save, instead of locking the data while somebody works, is <dfn>optimistic concurrency</dfn>. A refused save is a <dfn>concurrency conflict</dfn>, and the usual answer is to load again and repeat.</p>
<p>A good first design is one root with only the parts that its rules need.</p>`
        },
        {
          title: 'When two aggregates are involved',
          picture: `<p>You buy a jacket, and the shop hands it to you at once. The stock list in the back room is updated a minute later. Nobody makes you wait at the counter for that.</p>`,
          see: { figure: twoAggregates },
          name: `<p>The usual guide is to change <b>one aggregate in each save</b>, and to let the others follow a little later. The order announces what happened with a <dfn>domain event</dfn>, such as <code>OrderPlaced</code>, and other code reacts to it. The short time in which the two don\u2019t agree yet is called <dfn>eventual consistency</dfn>.</p>
<p>It is a guide and not a law. When both aggregates are in the same database and may not disagree even for a moment, you can save them together. <a href="#/architectural/repository">Repository &amp; Unit of Work</a>, later in this section, shows how.</p>`
        }
      ],
      dev: [
        'Give the root methods that say what happens in the business, such as <code>AddCups</code> or <code>Cancel</code>, instead of public setters.',
        'Show lists as <code>IReadOnlyList</code>, so that nobody outside can add to them.',
        'Load and save the whole aggregate through its root. Don\u2019t save an order line on its own.',
        'If your application only stores and shows data and has hardly any rules, you don\u2019t need aggregates.'
      ],
      code: `public sealed class Order(Guid id, Guid customerId)
{
    private const int MaxCups = 6;
    private readonly List<OrderLine> _lines = [];

    public Guid Id { get; } = id;
    public Guid CustomerId { get; } = customerId;      // another aggregate: only its id
    public IReadOnlyList<OrderLine> Lines => _lines.AsReadOnly();   // look, but don't touch
    public decimal Total => _lines.Sum(l => l.Cups * l.Price);

    // The door. Every change comes through here, so the rule is always checked.
    public void AddCups(Guid productId, int cups, decimal price)
    {
        if (cups <= 0)
            throw new ArgumentOutOfRangeException(nameof(cups), "Add at least one cup.");
        if (_lines.Sum(l => l.Cups) + cups > MaxCups)
            throw new InvalidOperationException($"An order holds at most {MaxCups} cups.");

        _lines.Add(new OrderLine(productId, cups, price));
    }
}

public sealed record OrderLine(Guid ProductId, int Cups, decimal Price);`,
      codeNote: 'The total is calculated from the lines, so it can never disagree with them. The idea comes from Eric Evans\u2019s book <em>Domain-Driven Design</em> (2003), often shortened to <dfn>DDD</dfn>. In EF Core, a <code>rowversion</code> column can play the part of the version number.',
      myths: [
        ['\u201CAn aggregate is a class that contains a list.\u201D', 'What makes it an aggregate is the guard: one root, rules that are always kept, and one save for the whole group.'],
        ['\u201CEverything that is connected belongs together.\u201D', 'An order is connected to a customer, a product and a caf\u00E9. If all of them were inside, every change would load and lock half the database.'],
        ['\u201CEvery table needs its own aggregate.\u201D', 'Order lines have a table of their own, but no life of their own. They belong to the order.']
      ],
      keep: [
        'An invariant is a rule that must be true every time the data is saved.',
        'An aggregate is a group of objects behind one door. The root is the door, and it checks the rules.',
        'Inside goes only what the rules need. Other aggregates are known by their id.',
        'Keep aggregates small, and as a rule change one in each save.'
      ],
      next: 'clean'
    },
    quiz: [
      { q: 'What is an invariant?', options: ['A value that is set once and never changes', 'A rule that must be true every time the data is saved', 'A class that can\u2019t be inherited', 'A copy of an object from an earlier moment'], answer: 1, explain: 'The data may change as often as you like, as long as the rule stays true. \u201CAt most 6 cups\u201D is an example.' },
      { q: 'What is the job of the aggregate root?', options: ['It saves the objects to the database', 'It creates the user interface for the group', 'It is the only way in, and it checks the rules', 'It keeps a list of all aggregates'], answer: 2, explain: 'Outside code talks only to the root, so no change can go around its rules.' },
      { q: 'An order may hold at most 6 cups. Where does the check belong?', options: ['In the Order, in the method that adds cups', 'In each page that lets people add cups', 'In a report that runs every night', 'In the documentation for the team'], answer: 0, explain: 'Written once in the Order, the check works for every caller, including the ones that will be written next year.' },
      { q: 'How should an Order refer to its Customer?', options: ['It holds the whole Customer object', 'It holds a list of all customers', 'It doesn\u2019t know about customers at all', 'It holds the id of the customer'], answer: 3, explain: 'The customer has a life of its own, so it is another aggregate. An id is enough to find it.' },
      { q: 'A caf\u00E9 and all its orders are one aggregate. What goes wrong when many people work at the same time?', options: ['Orders are saved without their lines', 'Changes to different orders collide', 'The rules of an order are no longer checked', 'Each person sees a different menu'], answer: 1, explain: 'There is one version for everything, so two people who change different orders still get in each other\u2019s way.' },
      { q: 'Placing an order also has to lower the stock, which is another aggregate. What is the usual guide?', options: ['Put the stock inside the order', 'Let the user update the stock by hand', 'Save the order, and let the stock follow shortly after', 'Remove the rules of the stock'], answer: 2, explain: 'One aggregate in each save, and the other reacts a moment later. If the two may never disagree and share a database, saving them together is also possible.' }
    ]
  });
})();
