/* From one program to many: the first lesson of Microservices (kind 'lesson'). It follows a shop that grows,
   shows what the split into services gives and what it costs, and which question each pattern of the section
   answers. Its three small widgets are used only here. */
(function () {
  const h = (...a) => DPS.h(...a);
  const W = DPS.ai.widgets;
  const { card, says, widget, choice, story } = DPS.lessonKit;

  /* ---------- widgets ---------- */
  /* The same four situations in one program and in four services.
     Each: [label, one program: { part: state }, text, services: { part: state }, text]; a state is [color, words]. */
  const PARTS = ['Catalog', 'Orders', 'Stock', 'Reports'];
  const all = state => Object.fromEntries(PARTS.map(p => [p, state]));
  const OK = ['c-blue', 'running'], CHANGED = ['c-green', 'the change is here'], AGAIN = ['c-violet', 'tested and released again'],
    DOWN = ['c-rose', 'down'], READY = ['c-green', 'ready, released today'], WAIT = ['c-violet', 'ready, but waiting'], HALF = ['c-rose', 'half finished'];
  const DAYS = {
    change: ['A small change',
      { ...all(AGAIN), Catalog: CHANGED }, 'One sentence changes on the product page. The shop is one program, so all of it is tested, released and restarted.',
      { ...all(OK), Catalog: CHANGED }, 'Only Catalog is tested and released. The other three keep running and don\u2019t notice.'],
    sale: ['A big sale',
      all(['c-violet', '5 copies']), 'Ten times more visitors look at products. Only Catalog is busy, but a copy of the program is a copy of everything.',
      { ...all(['c-blue', '1 copy']), Catalog: ['c-green', '5 copies'] }, 'Only Catalog gets more copies. The others stay as they are.'],
    crash: ['A bug in Reports',
      { ...all(DOWN), Reports: ['c-rose', 'used all the memory'] }, 'A monthly report uses all the memory. The parts share one process, so the whole shop goes down with it.',
      { ...all(OK), Reports: ['c-rose', 'used all the memory'] }, 'Reports is down. Customers still buy, because nobody needs a report to place an order.'],
    teams: ['Two teams',
      { ...all(OK), Orders: WAIT, Reports: HALF }, 'The Orders team has finished. The Reports team is in the middle of something big. There is one release for everybody, so Orders waits.',
      { ...all(OK), Orders: READY, Reports: HALF }, 'Orders releases today. Reports releases when it is ready.']
  };
  W.msDays = ({ split }) => {
    const box = h('div', { class: 'ms-program' + (split ? ' split' : '') }), out = says();
    const pick = choice('What happens', Object.entries(DAYS).map(([k, [label]]) => [k, label]), show);
    function show(k) {
      const [, one, oneText, many, manyText] = DAYS[k];
      const states = split ? many : one;
      pick.mark(k);
      box.replaceChildren(h('span', { class: 'ms-label' }, split ? 'Four programs' : 'One program'),
        h('div', { class: 'mq-cards' }, ...PARTS.map(p => card(states[p][0], p, states[p][1]))));
      out.textContent = split ? manyText : oneText;
    }
    show('change');
    return widget(pick.el, box, out);
  };

  /* One order, step by step. Facts of a step: items left in stock, state of the order. */
  W.msOrder = () => story({
    label: 'Where the order is placed', start: 'Place the order',
    runs: {
      one: ['One program, with a crash', [
        ['The program starts a transaction and takes one item out of stock.', null, '9, not final yet', 'not saved'],
        ['It crashes before it saves the order.', 'bad', '9, not final yet', 'not saved'],
        ['The database sees an unfinished transaction and undoes it. No order, and no missing item.', 'ok', '10', 'not saved']]],
      good: ['Services, a good day', [
        ['Orders asks Stock, over the network, to take one item.', null, '10', 'waiting for Stock'],
        ['Stock saves the change in its own database and answers \u201Cdone\u201D.', null, '9', 'waiting for Stock'],
        ['Orders saves the order in its own database.', 'ok', '9', 'saved']]],
      slow: ['Stock is slow', [
        ['Orders asks Stock to take one item.', null, '10', 'waiting for Stock'],
        ['Stock is busy. Ten seconds pass without an answer, and the customer is still looking at the screen.', 'warn', '10', 'waiting for Stock'],
        ['More customers arrive, and each of them waits inside Orders. Soon Orders has no room for anyone.', 'bad', '10', 'stuck'],
        ['One slow service has stopped another one that had nothing wrong with it.', 'bad', '10', 'stuck']]],
      lost: ['The answer is lost', [
        ['Orders asks Stock to take one item. Stock takes it and saves.', null, '9', 'waiting for Stock'],
        ['The answer gets lost on the network. Orders can\u2019t tell whether the item was taken.', 'warn', '9', 'waiting for Stock'],
        ['Orders asks again, to be safe. Stock takes one more item.', 'bad', '8', 'waiting for Stock'],
        ['The order is saved. One item was sold, and two are missing.', 'bad', '8', 'saved']]],
      crash: ['A crash in the middle', [
        ['Orders asks Stock to take one item. Stock saves the change and answers.', null, '9', 'waiting for Stock'],
        ['Orders crashes before it saves the order.', 'bad', '9', 'not saved'],
        ['Stock finished its own transaction long ago, so nothing is undone. One item is gone, for an order that doesn\u2019t exist.', 'bad', '9', 'not saved']]]
    },
    cards: (now, run) => {
      const where = run === 'one' ? 'the shared database' : null;
      return [
        card('c-green', 'Items in stock', where || 'the database of Stock', h('span', { class: 'mq-val' }, now ? now[0] : '10')),
        card('c-blue', 'The order', where || 'the database of Orders', h('span', { class: 'mq-val' }, now ? now[1] : 'none yet'))];
    }
  });

  /* Every pattern of the section, as the answer to a question that the split has created. */
  const NEEDS = {
    door: ['Finding the way', 'The app of the shop used to know one address. Now there are four.', [
      ['api-gateway', 'Which service does the app call?', 'One front door, which passes each request to the right service.']]],
    fail: ['A service fails', 'A call over the network can be slow, fail or never be answered.', [
      ['timeout', 'How long do I wait for an answer?', 'Set a limit, and have something else to show.'],
      ['retry', 'It failed once. Do I ask again?', 'Yes, after a short pause, and only when asking twice does no harm.'],
      ['circuit-breaker', 'It has been failing for minutes. Do I keep calling?', 'No. Stop for a while, then try again carefully.'],
      ['bulkhead', 'Can one slow service use up everything I have?', 'Not when each one gets its own limited space.']]],
    read: ['Many small trips', 'Showing a price used to be a method call. Now it can be a trip over the network.', [
      ['cache-aside', 'Do I have to ask for the same thing every time?', 'Keep a copy close by, for a while.']]],
    message: ['Nobody is listening', 'The other service may be off at the moment when you have something to tell it.', [
      ['messaging-basics', 'Can I leave a message instead of calling?', 'Yes. This short lesson shows how.'],
      ['outbox', 'I saved the order and then crashed. Who tells the others?', 'The message is saved together with the order, and sent later.'],
      ['inbox', 'The same message came twice. Do I act twice?', 'Remember which messages you have already handled.'],
      ['dead-letter', 'One message fails every time. What do I do with it?', 'Put it aside, so that the others can pass.']]],
    whole: ['Half an order', 'Each service has its own database, so one transaction can\u2019t cover them all.', [
      ['saga-orchestration', 'The payment failed. Who gives the item back?', 'A coordinator that knows every step, and how to undo it.'],
      ['saga-choreography', 'Can they manage without a coordinator?', 'Each service reacts to what the others announce.']]],
    grow: ['Living with many', 'You now run many programs, and perhaps an old big one too.', [
      ['sidecar', 'Do I write the same security code in every service?', 'No. A helper beside each service does it.'],
      ['strangler-fig', 'How do I leave the old program without closing the shop?', 'Move one piece at a time, while it is running.']]]
  };
  W.msNeeds = () => {
    const out = says(), list = h('div', { class: 'ms-needs' });
    const pick = choice('What the split has changed', Object.entries(NEEDS).map(([k, [label]]) => [k, label]), show);
    function show(k) {
      const [, text, answers] = NEEDS[k];
      pick.mark(k);
      out.textContent = text;
      list.replaceChildren(...answers.map(([id, question, answer]) => card('c-green', question, answer, h('a', { href: `#/microservices/${id}` }, DPS.findCatalogEntry(id).name),
        DPS.inMonolith[id] ? h('span', { class: 'ms-need' }, h('span', { class: 'muted small' }, 'In a monolith: '), h('span', { class: 'need need-' + DPS.inMonolith[id].need }, DPS.monolithLabels[DPS.inMonolith[id].need])) : null)));
    }
    show('door');
    return widget(pick.el, out, list);
  };

  const [oneProgram, sideBySide] = DPS.figures['monolith-to-services'];

  DPS.registerPattern({
    id: 'monolith-to-services', section: 'microservices', kind: 'lesson', category: 'Foundations', minutes: 20,
    name: 'From monolith to services',
    tagline: 'Why a growing system is split into services, what the split costs, and why that cost needs patterns.',
    lesson: {
      why: `<p>Every pattern in this section solves a problem that a small program <b>does not have</b>. If you start with the patterns, they look like a lot of work for nothing.</p>
<p>So we start with the story behind them. A shop begins as one program, grows, and is split into services. Some problems disappear, and new ones take their place. When you have seen the new problems, you will know what each pattern is for. The numbers in the story are invented, to keep it simple.</p>`,
      concepts: [
        {
          title: 'One program that does everything',
          picture: `<p>A small restaurant has one kitchen. The cook, the waiter and the cashier are in the same room. To ask for something, you turn your head and say it. Nothing gets lost on the way.</p>`,
          see: { figure: oneProgram },
          name: `<p>An application that is built, tested and released as <b>one unit</b> is a <dfn>monolith</dfn>. Its parts call each other with ordinary method calls inside one running program, and usually share one database.</p>
<p>This gives you two things for free, and they are easy to overlook:</p>
<ul><li><b>A call always has a clear end.</b> It returns or it throws. It doesn\u2019t get lost.</li>
<li><b>A <dfn>transaction</dfn> covers everything.</b> The order and the stock change together, or neither changes.</li></ul>
<p>A monolith is not a mistake, and it is not old-fashioned. For a new system it is usually the best start.</p>`
        },
        {
          title: 'The shop grows, and it starts to hurt',
          picture: `<p>The restaurant now serves five hundred people, and there is still one kitchen. Thirty cooks share the same stove. When the dishwasher breaks and floods the floor, nobody can cook.</p>`,
          guide: {
            see: 'The shop as one program with four parts. The color and the words show what each part is going through.',
            play: ['Look at <b>A small change</b>. How many parts are released again?', 'Try <b>A big sale</b> and <b>A bug in Reports</b>. Only one part is the reason each time. How many are affected?', 'Try <b>Two teams</b>. Who is waiting, and for whom?'],
            keep: 'The code may be good. The trouble is that the four parts share one release, one process and one fate.'
          },
          see: { widget: 'msDays', opts: { split: false } },
          name: `<p>Four different pains, with four names you will hear often:</p>
<ul><li><b>Deployment</b>: a <dfn>deployment</dfn> puts a new version into use. Here every small change deploys everything.</li>
<li><b>Scaling</b>: <dfn>scaling</dfn> means handling more traffic, for example with more copies. Here you copy everything to help one part.</li>
<li><b>Fault isolation</b>: keeping a failure where it started. In one process there is little of it.</li>
<li><b>Team independence</b>: teams that can finish and release without waiting for each other. This is often the strongest reason of all.</li></ul>`
        },
        {
          title: 'Try the cheaper answers first',
          picture: `<p>Before the restaurant opens a second building, it can hire another cook, or give each cook a separate table in the same kitchen. That costs far less than moving.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Step</th><th>What it helps</th><th>What stays</th></tr></thead><tbody>
<tr><td><b>1. More copies</b><br>The same program runs on several servers.</td><td>More visitors. One copy can crash and the others go on.</td><td>One release for everybody. All copies use the same database.</td></tr>
<tr><td><b>2. Clear borders inside</b><br>Each part is a module that others use only through its interface.</td><td>Teams stop breaking each other\u2019s code.</td><td>Still one release and one process.</td></tr>
<tr><td><b>3. Split off one part</b><br>Only the part that really hurts becomes a service.</td><td>That part gets its own releases and its own copies.</td><td>The network arrives, with its problems.</td></tr></tbody></table></div>` },
          name: `<p>The program in front of the copies, which shares the visitors among them, is a <dfn>load balancer</dfn>. One program with clear borders inside is a <dfn>modular monolith</dfn>. You already know its tools: small interfaces from <a href="#/solid/isp">ISP</a>, and dependencies that point to abstractions from <a href="#/solid/dip">DIP</a>.</p>
<p>Many systems stop at step 2 and live there happily for years. It is also the best preparation for step 3, because a part with a clear border is much easier to take out.</p>`
        },
        {
          title: 'One program becomes many',
          picture: `<p>The restaurant opens a separate bakery, a separate bar and a separate kitchen. Each has its own staff, its own storeroom and its own opening hours. If the bar closes for repairs, people can still eat.</p>`,
          guide: {
            see: 'First the two shapes of the shop, one above the other. Then the same four situations as before, this time with four services.',
            play: ['In the figure, compare the arrows and the databases of the two shapes.', 'Below it, go through the four situations again. Count how many parts are affected now.'],
            keep: 'Each service has its own release, its own copies and its own data. What happens to one no longer has to happen to all.'
          },
          see: { figure: sideBySide, widget: 'msDays', opts: { split: true } },
          name: `<p>A <dfn>distributed system</dfn> is several programs, usually on different machines, that work together over a network. <dfn>Microservices</dfn> are one way to build it: small services, each with one business job, that can be <b>deployed independently</b>. Each one <b>owns its data</b>, so the others have to ask it and never read its tables.</p>
<div class="table-scroll"><table class="notation"><thead><tr><th></th><th>Monolith</th><th>Services</th></tr></thead><tbody>
<tr><td><b>Release</b></td><td>everything together</td><td>each on its own</td></tr>
<tr><td><b>More traffic</b></td><td>copy everything</td><td>copy the busy one</td></tr>
<tr><td><b>A crash</b></td><td>can stop everything</td><td>can stay in one place</td></tr>
<tr><td><b>A call</b></td><td>inside the program: very fast, never lost</td><td>over the network: slower, can fail</td></tr>
<tr><td><b>Data</b></td><td>one database, one transaction</td><td>one database each, no shared transaction</td></tr>
<tr><td><b>Finding a bug</b></td><td>one log, one debugger</td><td>follow it through several services</td></tr></tbody></table></div>
<p>Look at the last three rows. There the monolith is better.</p>`
        },
        {
          title: 'The bill: a network in the middle',
          picture: `<p>The bakery is now across the street. You can\u2019t turn your head and ask for bread any more. You phone, and sometimes nobody answers. Or the line drops, and you don\u2019t know if they heard your order.</p>`,
          guide: {
            see: 'A customer buys one item. The boxes show what each database has. At the start there are 10 items.',
            play: ['Start with <b>One program, with a crash</b>. The crash does no harm. Why?', 'Follow <b>Services, a good day</b>. The result is the same as before.', 'Now go through the last three. At the end of each, compare the stock with the order.'],
            keep: 'Nobody wrote a bug here. These things happen because two programs with two databases talk over a network.'
          },
          see: { widget: 'msOrder' },
          name: `<p>When one part of the system fails and the rest is still running, that is a <dfn>partial failure</dfn>. A monolith hardly knows it: usually it runs or it doesn\u2019t. In a distributed system it is part of normal life.</p>
<p>The two gifts of the first idea are gone. A call no longer has a clear end, because <b>no answer</b> doesn\u2019t mean <b>not done</b>. And no single transaction covers both databases.</p>`
        },
        {
          title: 'Each new problem has a pattern',
          picture: `<p>When restaurants spread over a city, they invent new habits: one phone number for all orders, \u201Cif they don\u2019t answer in a minute, call the other one\u201D, a written note for every order. Nobody needed them in one kitchen.</p>`,
          guide: {
            see: 'Six things that the split has changed. Under each one are the questions it raises, and the page that answers them.',
            play: ['Choose <b>A service fails</b> and remember the slow Stock service. Which question would have helped Orders?', 'Choose <b>Half an order</b> and remember the crash in the middle.', 'Go through the others. Read only the questions. You will learn the answers one by one.', 'Look at the label at the bottom of each card. It says whether one program would need the pattern too.'],
            keep: 'A pattern here is an answer to a question. In one program most of these questions never come up between its parts. If you don\u2019t have the question, you don\u2019t need the pattern.'
          },
          see: { widget: 'msNeeds' },
          name: `<p>These are the pages of this section, in the order you will meet them. You don\u2019t have to remember their names now. Two words cover most of them: <dfn>resilience</dfn>, to keep working when a part fails, and <dfn>consistency</dfn>, to have data that agrees across services.</p>
<p>Be careful with \u201Cnever\u201D, though. A monolith also has <b>edges</b>: it calls a bank, a courier, an email provider. There it meets the same network and needs some of the same patterns. And two of them, Bulkhead and Cache-Aside, are useful inside one program as well. Every pattern page has a short part called <b>In a monolith</b> that tells you which case it is, with an example.</p>
<p>When you read a pattern later, come back to its question first: <b>which problem of the split does it solve?</b></p>`
        },
        {
          title: 'Is it worth it?',
          picture: `<p>A family restaurant with ten tables doesn\u2019t need a bakery across the street. It would only spend its evenings on the phone.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Stay with one program when</th><th>Think about splitting when</th></tr></thead><tbody>
<tr><td>one or two teams work on it</td><td>many teams wait for each other to release</td></tr>
<tr><td>you are still finding out what the product is</td><td>the borders between the parts have been stable for a long time</td></tr>
<tr><td>more copies are enough for the traffic</td><td>one part needs far more power than the rest</td></tr>
<tr><td>releases are still slow and done by hand</td><td>releases are automatic, and you can see what runs where</td></tr></tbody></table></div>` },
          name: `<p>Three true stories, in both directions:</p>
<ul><li><b>Amazon, 1998.</b> An internal paper, the <a href="https://www.allthingsdistributed.com/2022/11/amazon-1998-distributed-computing-manifesto.html" target="_blank" rel="noopener"><em>Distributed Computing Manifesto</em></a>, proposed to put services between the applications and their data. The shop was a monolith, and its shared databases had become the bottleneck for new work.</li>
<li><b>Netflix, 2008 to 2016.</b> A serious database corruption in 2008 started <a href="https://about.netflix.com/en/news/completing-the-netflix-cloud-migration" target="_blank" rel="noopener">a move to the cloud</a> that took seven years. On the way, one monolith became hundreds of microservices.</li>
<li><b>Prime Video, 2023.</b> The team that checks the quality of video streams went the other way. It put the separate parts of one tool back together and reported <a href="https://www.infoq.com/news/2023/05/prime-ec2-ecs-saves-costs" target="_blank" rel="noopener">90% lower running costs</a>. This was one tool, not the whole of Prime Video.</li></ul>
<p>Martin Fowler noticed that almost all the successful microservice stories he had heard began with a monolith that grew too big. His advice has a name: <a href="https://martinfowler.com/bliki/MonolithFirst.html" target="_blank" rel="noopener"><dfn>monolith first</dfn></a>.</p>`
        }
      ],
      dev: [
        'Start with one program, and keep its parts apart with clear interfaces.',
        'Before you split, name the pain: releases, traffic, failures or teams. If you can\u2019t name it, don\u2019t split.',
        'Give each service its own data. Two services that write to the same tables are not independent.',
        'Treat every call to another service as something that can be slow, fail, or succeed without telling you.'
      ],
      codes: [
        {
          title: 'In one program',
          note: 'Taking the item is an ordinary method call, and one transaction covers both changes.',
          code: `public async Task PlaceOrder(int productId)
{
    await using var transaction = await db.Database.BeginTransactionAsync();

    await stock.TakeOne(productId);          // the same database
    db.Orders.Add(new Order(productId));
    await db.SaveChangesAsync();

    await transaction.CommitAsync();         // both changes, or neither
}`
        },
        {
          title: 'With two services',
          note: 'Almost the same number of lines, and it looks harmless. The comments show what is new.',
          code: `public async Task PlaceOrder(int productId)
{
    // Slow? Down? Done, but the answer was lost?
    var answer = await stockService.PostAsync($"stock/{productId}/take-one", null);
    answer.EnsureSuccessStatusCode();

    // A crash here: the item is gone, and there is no order.

    db.Orders.Add(new Order(productId));
    await db.SaveChangesAsync();             // only the database of Orders
}`
        }
      ],
      codeNote: 'Here <code>db</code> is an EF Core <code>DbContext</code> and <code>stockService</code> is an <code>HttpClient</code>. The second version is not finished code. The patterns of this section repair it, one problem at a time.',
      myths: [
        ['\u201CA monolith is bad code.\u201D', 'The word says how a system is released, not how well it is written. A monolith can be tidy, and services can be a mess.'],
        ['\u201CMicroservices make a system faster.\u201D', 'Each call between services is slower than a method call. What gets faster is the work of many teams, and you can give more power to one busy part.'],
        ['\u201CWe split it, so now the parts are independent.\u201D', 'If they share a database, or must always be released together, you have a <dfn>distributed monolith</dfn>: the costs of both and the benefits of neither.'],
        ['\u201CModern systems have to be microservices.\u201D', 'Splitting is an answer to a certain kind of growth. Without that growth, you only pay the bill.']
      ],
      keep: [
        'A monolith is released as one unit. Its calls don\u2019t get lost, and one transaction covers everything.',
        'Growth makes sharing painful: one release, one process, many teams waiting.',
        'Services give independent releases, scaling and failures. The price is a network in the middle and data in many places.',
        'The patterns of this section exist because of that price. Between the parts of one program, most of them are not needed.',
        'Try more copies and clear modules first. Split when you can name the pain.'
      ],
      next: 'api-gateway'
    },
    quiz: [
      { q: 'What makes an application a monolith?', options: ['Its code is old and hard to read', 'It has more than a million lines', 'It is built and released as one unit', 'It runs on only one server'], answer: 2, explain: 'The word is about how it is released. A monolith can be small, clean and running in many copies.' },
      { q: 'A shop with one small team has too many visitors for its single server. What do you try first?', options: ['Run more copies of the same program', 'Split the shop into ten services', 'Give each developer a service', 'Rewrite the shop from the beginning'], answer: 0, explain: 'More copies are cheap and often enough. The team is small, so independent releases would bring little.' },
      { q: 'Orders asks Stock to take one item, and no answer comes. What does Orders know?', options: ['The item was not taken', 'The item may or may not have been taken', 'The item was taken twice', 'The Stock service has been switched off'], answer: 1, explain: 'The request may have been lost, or only the answer. No answer doesn\u2019t mean not done.' },
      { q: 'In one program, a crash between two changes does no harm. Why is it different with two services?', options: ['Services crash more often than programs', 'Services can\u2019t use a database', 'The network undoes the first change', 'No single transaction covers both databases'], answer: 3, explain: 'Each service finishes its own transaction. When the second one never happens, nobody undoes the first.' },
      { q: 'Four services share one database and are always released together. What is this?', options: ['A distributed monolith', 'A modular monolith', 'A good first step to independence', 'A normal microservice system'], answer: 0, explain: 'It has the network and its problems, but no part can change or be released on its own.' },
      { q: 'Which is a good reason to split a system into services?', options: ['Method calls inside it are too slow', 'Many teams wait for each other to release', 'The product idea changes every week', 'Its transactions cover too many tables'], answer: 1, explain: 'Independent releases for many teams are the main gain. Calls get slower after a split, and borders that still move are expensive to have between services.' },
      { q: 'Why do distributed systems need patterns that a monolith doesn\u2019t?', options: ['Their code is written in newer languages', 'They always have more users to serve', 'Calls can fail, and data lives in many places', 'Their teams don\u2019t know each other'], answer: 2, explain: 'The network and the separate databases create questions that hardly exist between the parts of one program. Each pattern answers one of them.' }
    ]
  });
})();
