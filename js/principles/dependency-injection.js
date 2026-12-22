/* Dependency injection and lifetimes: a lesson (kind 'lesson') after the five principles. It explains the
   container and the three lifetimes before Singleton, Proxy and the architectural patterns use them. */
(function () {
  const { T, box, arrow } = DPS.fig;
  const h = (...a) => DPS.h(...a);
  const W = DPS.ai.widgets;
  const { btn, card, says, widget, choice, story } = DPS.lessonKit;

  /* ---------- widgets ---------- */
  /* The container builds an OrderService, one line of the list at a time. */
  W.diBuild = () => {
    let store = 'SqlOrderStore', at = 0;
    const list = h('div', { class: 'mq-cards' }), steps = h('ol', { class: 'mq-steps', 'aria-live': 'polite' });
    const lines = () => [
      ['Somebody asks for an OrderService.'],
      ['The container reads its constructor: it needs an IOrderStore and an INotifier.'],
      [`The list says IOrderStore means ${store}. The container creates one.`, 'store'],
      ['The list says INotifier means EmailNotifier. The container creates one.', 'notify'],
      ['It passes both to the constructor of OrderService. Ready to use.', 'service', 'ok']];
    const next = btn('', () => { at = at < lines().length ? at + 1 : 0; show(); }, 'btn-primary');
    const swap = btn('', () => { store = store === 'SqlOrderStore' ? 'FileOrderStore' : 'SqlOrderStore'; at = 0; show(); });
    function show() {
      const done = lines().slice(0, at), now = at ? done[at - 1][1] : null;
      const row = (key, title, code) => card(now === key ? 'c-violet' : 'c-blue', title, null, h('code', null, code), h('span', { class: 'muted small' }, done.some(s => s[1] === key) ? '\u2713 created' : 'not created yet'));
      list.replaceChildren(row('store', 'IOrderStore means', store), row('notify', 'INotifier means', 'EmailNotifier'), row('service', 'OrderService means', 'OrderService'));
      steps.replaceChildren(...done.map(([text, , kind]) => h('li', { class: kind || null }, text)));
      next.textContent = at === 0 ? 'Ask for an OrderService' : at < lines().length ? 'Next step' : 'Start again';
      swap.textContent = store === 'SqlOrderStore' ? 'Change the list: save to a file' : 'Change the list: save to SQL';
    }
    show();
    return widget(list, steps, h('div', { class: 'btn-row' }, next, swap));
  };

  /* Who gets which object: a number per object, a group per web request. */
  const KINDS = [['c-rose', 'Transient', 'a new one every time'], ['c-violet', 'Scoped', 'one per request'], ['c-green', 'Singleton', 'one for everybody']];
  W.diLife = () => {
    let asks; // how many times each request has asked
    const cards = h('div', { class: 'mq-view' }), out = says();
    const number = (kind, req, i) => kind === 'Singleton' ? 1 : kind === 'Scoped' ? req + 1 : asks.slice(0, req).reduce((a, b) => a + b, 0) + i + 1;
    const again = btn('Ask again in this request', () => { asks[asks.length - 1]++; show('Same request, one more ask. Only Transient made a new object.'); });
    const request = btn('Start a new request', () => { asks.push(1); show('A new request. Transient and Scoped made a new object. Singleton gave the same one as before.'); }, 'btn-primary');
    function show(text) {
      out.textContent = text;
      again.disabled = asks[asks.length - 1] >= 3;
      request.disabled = asks.length >= 4;
      cards.replaceChildren(...KINDS.map(([cls, kind, sub]) => card(cls, kind, sub, ...asks.map((n, req) => h('div', { class: 'mq-line' },
        h('span', { class: 'muted small' }, `Request ${req + 1}:`),
        ...Array.from({ length: n }, (_, i) => h('span', { class: 'mq-msg' + (req === asks.length - 1 && i === n - 1 ? ' fresh' : '') }, 'object ' + number(kind, req, i))))))));
    }
    const reset = () => { asks = [1]; show('The first request asked once, so each kind has made one object.'); };
    reset();
    return widget(cards, out, h('div', { class: 'btn-row' }, request, again, btn('Start over', reset)));
  };

  /* Two overlapping requests and one object that remembers the user. Facts: what the object(s) hold, the greeting. */
  W.diUser = () => story({
    label: 'Lifetime of CurrentUser', start: 'Anna opens the page',
    runs: {
      scoped: ['Scoped', [
        ['Anna\u2019s request starts. The sign-in code writes \u201CAnna\u201D in the object of her request.', null, 'Anna\u2019s object: Anna', '...'],
        ['Before her page is ready, Ben\u2019s request starts. It has its own object, with \u201CBen\u201D.', null, 'Anna\u2019s object: Anna. Ben\u2019s object: Ben', '...'],
        ['Anna\u2019s page reads the object of her request.', 'ok', 'Anna\u2019s object: Anna. Ben\u2019s object: Ben', 'Hello, Anna']]],
      singleton: ['Singleton', [
        ['Anna\u2019s request starts. The sign-in code writes \u201CAnna\u201D in the one shared object.', null, 'the shared object: Anna', '...'],
        ['Before her page is ready, Ben\u2019s request starts and writes \u201CBen\u201D in the same object.', null, 'the shared object: Ben', '...'],
        ['Anna\u2019s page reads the shared object, and greets her as Ben.', 'bad', 'the shared object: Ben', 'Hello, Ben']]],
      transient: ['Transient', [
        ['Anna\u2019s request starts. The sign-in code gets a new object and writes \u201CAnna\u201D in it.', null, 'object 1: Anna', '...'],
        ['Ben\u2019s request starts and gets other objects. No mix-up.', null, 'object 1: Anna', '...'],
        ['Anna\u2019s page asks too, and gets a new, empty object. The name is in the other one.', 'warn', 'object 1: Anna. Object 2: empty', 'Hello, ?']]]
    },
    cards: now => [
      card('c-violet', 'CurrentUser', now ? now[0] : 'nobody yet'),
      card('c-blue', 'Anna\u2019s screen', now ? now[1] : 'nothing yet')]
  });

  /* One object keeps another in a field: does it live too long? */
  const LIVES = ['transient', 'scoped', 'singleton'];
  W.diHold = () => {
    let holder = 'singleton', held = 'scoped';
    const options = LIVES.map(k => [k, k[0].toUpperCase() + k.slice(1)]);
    const a = choice('Lifetime of the report service', options, k => { holder = k; show(); }), b = choice('Lifetime of the order store', options, k => { held = k; show(); });
    const cards = h('div', { class: 'mq-cards' }), out = says();
    function show() {
      a.mark(holder); b.mark(held);
      const trapped = LIVES.indexOf(holder) > LIVES.indexOf(held), stuck = holder === 'singleton' && trapped;
      const life = { transient: 'as long as whoever asked for it', scoped: 'one request', singleton: 'until the app stops' };
      cards.replaceChildren(
        card('c-blue', 'ReportService', `lives: ${life[holder]}`, h('code', null, 'keeps an OrderStore')),
        card(stuck ? 'c-rose' : 'c-green', 'OrderStore', `should live: ${life[held]}`, h('span', null, stuck ? 'kept until the app stops' : trapped ? 'kept until the request ends' : 'lives as planned')));
      out.textContent = stuck && held === 'scoped' ? 'A problem. The store was meant for one request, but the singleton never lets it go. In development, .NET stops with an error and tells you.'
        : stuck ? 'Be careful. The store lives as long as the singleton, and .NET gives no warning. This is fine only if one store can be shared by everybody.'
          : trapped ? 'Fine. The store lives a little longer than planned, but it still ends with the request.'
            : 'Fine. The store lives at least as long as the service that uses it.';
    }
    show();
    return widget(h('p', { class: 'small-label muted' }, 'ReportService is'), a.el, h('p', { class: 'small-label muted' }, 'OrderStore is'), b.el, cards, out);
  };

  /* ---------- figure ---------- */
  const makeOrReceive = {
    w: 480, h: 300, title: 'Making a dependency and receiving it',
    svg: T(16, 24, 'It makes its own', { cls: 'fbold', a: 'start' }) +
      box('makes', 16, 40, 170, 58, 'c-rose', 'OrderService', 'new SqlOrderStore()') +
      arrow(186, 69, 292, 69, { label: 'stuck with' }) +
      box('sql', 294, 40, 170, 58, 'c-amber', 'SqlOrderStore', 'needs a database') +
      T(240, 124, 'No database, no test.', { cls: 'fsm fmuted' }) +
      T(16, 168, 'It receives one', { cls: 'fbold', a: 'start' }) +
      box('gets', 16, 184, 170, 58, 'c-green', 'OrderService', 'asks for IOrderStore') +
      arrow(294, 205, 188, 205) + arrow(294, 252, 188, 228, { dash: true }) +
      box('real', 296, 178, 168, 44, 'c-amber', 'SqlOrderStore') +
      box('fake', 296, 232, 168, 44, 'c-blue', 'FakeOrderStore') +
      T(101, 268, 'Both fit.', { cls: 'fsm fmuted' }),
    parts: {
      makes: ['OrderService, making its own', 'The word <code>new</code> inside the class decides everything. To use another store, you must edit this class.'],
      sql: ['SqlOrderStore', 'A real store that saves to a database. It comes along whether you want it or not.'],
      gets: ['OrderService, receiving', 'Its constructor says \u201CI need something that can store orders\u201D. It doesn\u2019t know which one it will get.'],
      real: ['SqlOrderStore, handed in', 'In the running application, this is the one that is passed in.'],
      fake: ['FakeOrderStore, handed in', 'In a test, you pass in a simple one that keeps the orders in a list. No database is needed.']
    },
    caption: 'The same class twice. Only the place where the store is created has moved, from inside the class to outside.'
  };

  DPS.registerPattern({
    id: 'dependency-injection', section: 'solid', kind: 'lesson', category: 'Foundations', minutes: 15,
    name: 'Dependency injection and lifetimes',
    tagline: 'How a class receives what it needs, who creates it, and how long it lives.',
    lesson: {
      why: `<p>The last principle, <a href="#/solid/dip">Dependency Inversion</a>, said that a class should depend on an interface. That leaves a simple question: who creates the real object, and hands it over?</p>
<p>This lesson answers it in small steps. At the end you will be able to read lines such as <code>AddScoped</code> and <code>AddSingleton</code>, which appear in almost every modern .NET application and in many pages of this school.</p>`,
      before: ['dip'],
      concepts: [
        {
          title: 'Ask for it, don\u2019t make it',
          picture: `<p>A chef needs tomatoes. The chef could grow them in the garden, or simply say \u201CI need tomatoes\u201D and have them delivered. In the second kitchen the chef only cooks, and changing the supplier doesn\u2019t change the recipe.</p>`,
          see: { figure: makeOrReceive },
          name: `<p>Whatever a class needs in order to work is a <dfn>dependency</dfn>. Handing it over from outside is <dfn>dependency injection</dfn>, or <dfn>DI</dfn>. The usual place is the constructor, so you will also hear <dfn>constructor injection</dfn>.</p>
<p>That is the whole idea. You can do it with plain C#, by writing <code>new OrderService(new FakeOrderStore())</code>.</p>`
        },
        {
          title: 'A helper that puts the pieces together',
          picture: `<p>You order a meal by its name. The kitchen has a list that says what goes into it, prepares each part and brings you the finished plate. You never hear about the parts.</p>`,
          guide: {
            see: 'Three entries of a list. Each says what to create when somebody asks for that name.',
            play: ['Press <b>Ask for an OrderService</b>, then <b>Next step</b> until it is ready.', 'Press <b>Change the list: save to a file</b> and ask again. What changed, and what stayed the same?'],
            keep: 'You write the list once. The helper reads each constructor and creates what is needed, in the right order.'
          },
          see: { widget: 'diBuild' },
          name: `<p>The helper is the <dfn>DI container</dfn>. An entry of its list is a <dfn>registration</dfn>, and .NET has a container built in. The place where you write the registrations, usually <code>Program.cs</code>, is the <dfn>composition root</dfn>.</p>
<p>The container saves typing. It isn\u2019t what makes the design good: the constructor that asks for an interface does that.</p>`
        },
        {
          title: 'How long does an object live?',
          picture: `<p>Think of a hotel. A paper cup is used once and thrown away. A room key is yours for the whole stay, and the next guest gets another. The front door is the same for everyone, for as long as the hotel is open.</p>`,
          guide: {
            see: 'Three kinds of registration. Each time somebody asks, you see which object they receive. The same number means the same object. A <b>request</b> is one visit to the website, such as opening a page.',
            play: ['Press <b>Ask again in this request</b>. Which kind made a new object?', 'Press <b>Start a new request</b>. Which kinds made one now?', 'Do both once more, and guess the numbers before you look.'],
            keep: 'Transient is the paper cup, scoped is the room key, singleton is the front door.'
          },
          see: { widget: 'diLife' },
          name: `<p>This choice is called the <dfn>lifetime</dfn> of the object, and you make it when you register it:</p>
<div class="table-scroll"><table class="notation"><thead><tr><th>Lifetime</th><th>You get</th><th>In .NET</th></tr></thead><tbody>
<tr><td><dfn>Transient</dfn></td><td>a new object every time</td><td><code class="mq-name">AddTransient</code></td></tr>
<tr><td><dfn>Scoped</dfn></td><td>one object per request</td><td><code class="mq-name">AddScoped</code></td></tr>
<tr><td><dfn>Singleton</dfn></td><td>one object for the whole application</td><td><code class="mq-name">AddSingleton</code></td></tr></tbody></table></div>`
        },
        {
          title: 'Choosing: who may share it?',
          picture: `<p>A notebook with your own notes should stay with you. If the whole office writes in one notebook, you will soon read somebody else\u2019s notes. A wall clock is different: everyone can look at the same one.</p>`,
          guide: {
            see: 'A small object, <b>CurrentUser</b>, remembers who is signed in. Anna and Ben open the site at almost the same moment.',
            play: ['Follow <b>Scoped</b> to the end. Anna sees her own name.', 'Choose <b>Singleton</b> and follow it again. Whose name does Anna see?', 'Try <b>Transient</b>. Why is the name missing?'],
            keep: 'What belongs to one request should be scoped. Share an object with everybody only when it holds nothing personal.'
          },
          see: { widget: 'diUser' },
          name: `<p>What an object remembers is its <dfn>state</dfn>. The state tells you which lifetime fits:</p>
<ul><li><b>It remembers something about this request</b>, such as the user or the open work with the database: scoped.</li>
<li><b>It remembers nothing</b> and is cheap to create: transient.</li>
<li><b>Everyone may share it</b>, such as settings that don\u2019t change or a cache: singleton. Many requests use it at the same moment, so it must be safe for that (<dfn>thread-safe</dfn>).</li></ul>
<p>If you are not sure, scoped is a sensible first choice in a web application.</p>`
        },
        {
          title: 'One trap: keeping something too long',
          picture: `<p>A guest leaves the hotel, but the front desk keeps that guest\u2019s room key in a drawer and goes on using it for years. The key was made for one stay.</p>`,
          guide: {
            see: '<b>ReportService</b> keeps an <b>OrderStore</b> in a field. You choose the lifetime of each.',
            play: ['Read the first case: a singleton that keeps a scoped store.', 'Change <b>ReportService</b> to Scoped. The problem is gone.', 'Try the other combinations. Which ones need care?'],
            keep: 'An object should not keep something that was meant to live shorter than itself.'
          },
          see: { widget: 'diHold' },
          name: `<p>A short-lived object held by a long-lived one is called a <dfn>captive dependency</dfn>. The usual cure is to give the holder the shorter lifetime too.</p>
<p>You don\u2019t have to watch for the most common case alone. When an ASP.NET Core application runs in development, the container checks for a singleton that keeps a scoped object and reports it.</p>`
        }
      ],
      dev: [
        'Ask for dependencies in the constructor. A long list of them is a hint that the class does too much (<a href="#/solid/srp">Single Responsibility</a>).',
        'Keep all registrations in one place, and don\u2019t ask the container for objects from inside your classes. That hides what a class needs.',
        'Let the container clean up. It disposes the objects it created when their request, or the application, ends.',
        'Entity Framework\u2019s <code>DbContext</code> is registered as scoped by default, so the classes that use it should not be singletons.'
      ],
      code: `// Program.cs of an ASP.NET Core application (.NET 8)
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddScoped<IOrderStore, ListOrderStore>();   // one per request
builder.Services.AddTransient<INotifier, ConsoleNotifier>(); // a new one every time
builder.Services.AddSingleton(TimeProvider.System);          // one clock for everybody
builder.Services.AddScoped<OrderService>();

var app = builder.Build();
app.MapPost("/orders/{product}", (string product, OrderService service) => service.Place(product));
app.Run();

public interface IOrderStore { void Save(string order); }
public interface INotifier { void Tell(string message); }

public sealed class ListOrderStore : IOrderStore
{
    private readonly List<string> _orders = [];
    public void Save(string order) => _orders.Add(order);
}
public sealed class ConsoleNotifier : INotifier
{
    public void Tell(string message) => Console.WriteLine(message);
}

// Asks for what it needs. There is no "new" for any dependency.
public sealed class OrderService(IOrderStore store, INotifier notifier, TimeProvider clock)
{
    public string Place(string product)
    {
        var order = $"{product} at {clock.GetUtcNow():HH:mm}";
        store.Save(order);
        notifier.Tell($"Order placed: {order}");
        return order;
    }
}`,
      codeNote: 'To keep the example short, the store holds its orders in a list, so they disappear when the request ends. A real store would save them to a database. Outside a web request, for example in a background job, you create the scope yourself with <code>IServiceScopeFactory</code>.',
      myths: [
        ['\u201CDependency injection needs a container.\u201D', 'Passing an object to a constructor is already dependency injection. The container is a convenience for when there are many objects.'],
        ['\u201CSingleton is faster, so use it everywhere.\u201D', 'Creating a small object costs almost nothing. Sharing one that remembers things about a user can mix up two users.'],
        ['\u201CDependency injection and Dependency Inversion are the same.\u201D', 'Inversion is the principle: depend on an interface that belongs to you. Injection is a way to hand over the object behind it.']
      ],
      keep: [
        'A class asks for its dependencies in the constructor and doesn\u2019t create them itself.',
        'The DI container reads your registrations and puts the objects together.',
        'Transient: new every time. Scoped: one per request. Singleton: one for the whole application.',
        'Don\u2019t let a long-lived object keep a short-lived one.'
      ]
    },
    quiz: [
      { q: 'Which class uses dependency injection?', options: ['One that creates its store with new in the constructor', 'One that receives its store in the constructor', 'One that reads its store from a static field', 'One that inherits from its store'], answer: 1, explain: 'The dependency is handed over from outside. In the other three, the class itself decides which store it uses.' },
      { q: 'What does the DI container do?', options: ['It checks that every class has an interface', 'It saves objects to the database between requests', 'It creates objects and passes in what they need', 'It makes sure that each class has one object'], answer: 2, explain: 'It reads the constructor, looks up each registration and creates the parts first.' },
      { q: 'A service is registered as scoped. Two classes ask for it during the same web request. What do they get?', options: ['The same object', 'Two different objects', 'The object of the previous request', 'An error, because it is taken'], answer: 0, explain: 'Scoped means one object per request, shared inside that request.' },
      { q: 'An object remembers which user is signed in for the current request. Which lifetime fits?', options: ['Singleton, because there is one website', 'Transient, because users come and go', 'Any of them, the result is the same', 'Scoped, because it belongs to one request'], answer: 3, explain: 'As a singleton it would mix up users. As a transient, each class would get its own empty object.' },
      { q: 'Which of these is a good singleton?', options: ['The shopping cart of the visitor', 'Settings that are read once and never change', 'The open work with the database for one request', 'The name of the user who is signed in'], answer: 1, explain: 'Everybody can share settings that don\u2019t change. The other three belong to one visitor or one request.' },
      { q: 'A singleton keeps a scoped object in a field. What is wrong?', options: ['The scoped object lives longer than it was meant to', 'The singleton is created again for each request', 'The scoped object is created twice per request', 'Nothing, this is the recommended way'], answer: 0, explain: 'The singleton never lets go, so an object made for one request stays until the application stops.' }
    ]
  });
})();
