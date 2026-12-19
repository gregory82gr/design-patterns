(function () {
  const h = DPS.h;
  const DRV = {
    rest: { label: ': RoomsController', sub: 'POST /bookings', how: 'An HTTP request arrives at the REST adapter, which maps JSON to a <code>BookRoom</code> command.' },
    slack: { label: ': SlackCommandHandler', sub: '/book A 10:00', how: 'A Slack slash command arrives. The Slack adapter parses the text <code>/book A 10:00</code> into the same <code>BookRoom</code> command.' },
    test: { label: ': xUnit test', sub: 'calls the port', how: 'A test calls the driving port directly, with no HTTP and no Slack.' }
  };
  const DRN = {
    prod: { cal: ': PostgresRoomCalendar', calSub: 'SQL', note: ': EmailNotifier', noteSub: 'SMTP' },
    test: { cal: ': InMemoryRoomCalendar', calSub: 'List<Booking>', note: ': FakeNotifier', noteSub: 'records messages' }
  };
  const overlaps = (list, room, start) => list.some(b => b.room === room && Math.abs(b.start - start) < 60);
  const hhmm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

  DPS.registerPattern({
    id: 'hexagonal',
    name: 'Hexagonal (Ports & Adapters)',
    section: 'architectural',
    category: 'Application',
    tagline: 'Isolate the application core behind ports; plug technology in through adapters on both sides.',
    learn: {
      intro: {
        text: `<p>Alistair Cockburn described the Hexagonal Architecture in 2005, and later renamed it <strong>Ports and Adapters</strong>, which explains it better. His goal was to let an application \u201Cbe equally driven by users, programs, automated tests or batch scripts, and be developed and tested in isolation from its eventual run-time devices and databases\u201D.</p><p>Picture the application core as a hexagon (the number of sides doesn\u2019t matter; it just leaves room to draw many connections). The core has no idea whether it is called from a web page or a chat bot, or whether it stores data in Postgres or memory. Everything it exchanges with the outside goes through <strong>ports</strong>, which are interfaces in the core\u2019s own language. There are two kinds:</p><ul><li><strong>Driving (primary) ports</strong> on the left: what the application offers, such as <code>IBookRoom</code>. <strong>Driving adapters</strong> (REST controller, Slack handler, CLI, test) call them.</li><li><strong>Driven (secondary) ports</strong> on the right: what the application needs, such as <code>IRoomCalendar</code> and <code>INotifier</code>. <strong>Driven adapters</strong> (Postgres, email, Teams, in-memory fakes) implement them.</li></ul><p>Hexagonal and Clean Architecture share the dependency rule (adapters depend on the core, never the reverse). The difference is emphasis: Hexagonal has no prescribed rings inside the core, and it makes the <em>symmetry</em> explicit. A test is just another driving adapter, and an in-memory store is just another driven adapter, so the whole application can run with no infrastructure at all.</p>`,
        idea: 'The core talks to the outside world only through ports it defines; adapters translate between those ports and specific technologies, on the driving and the driven side.',
        how: ['Write the core use cases with no framework references.', 'Define driving ports (interfaces the core implements) for every way the app is used.', 'Define driven ports (interfaces the core calls) for everything it needs: storage, messaging, notifications, time.', 'Write adapters for each technology on both sides, and wire them at start-up.'],
        principles: ['Dependency Inversion', 'Symmetry of inputs and outputs', 'Testability in isolation']
      },
      exampleTitle: 'Booking meeting rooms from the web and from Slack',
      problem: `<p>An office app books meeting rooms. It started as a web API, with booking logic in the controller and SQL in a helper. Now people want to book from Slack, and HR wants Teams notifications instead of email. Each new channel copies the booking logic, and nobody can test the \u201Cno overlapping bookings\u201D rule without a database.</p>`,
      solution: `<p>The core is <code>BookingService</code>, which implements the driving port <code>IBookRoom</code> and uses two driven ports: <code>IRoomCalendar</code> (stored bookings) and <code>INotifier</code>. <code>RoomsController</code> and <code>SlackCommandHandler</code> are driving adapters; <code>PostgresRoomCalendar</code> and <code>EmailNotifier</code> are driven adapters. Tests drive the port directly with in-memory adapters.</p>`,
      analogy: 'A games console. Controllers of any brand plug into the same input ports, and any TV or monitor plugs into the video output port. The console\u2019s games don\u2019t care which ones you use.',
      participants: [
        ['Application core (BookingService, Booking)', 'Business rules and use cases; no framework or I/O code.'],
        ['Driving port (IBookRoom)', 'The API the core offers to the outside.'],
        ['Driving adapters (RoomsController, SlackCommandHandler, tests)', 'Translate an external trigger into calls on a driving port.'],
        ['Driven ports (IRoomCalendar, INotifier)', 'What the core needs from the outside, defined in its own terms.'],
        ['Driven adapters (PostgresRoomCalendar, EmailNotifier, in-memory fakes)', 'Implement driven ports with concrete technology.']
      ],
      whenUse: [
        'The same use cases are triggered from several channels (API, messages, chat, CLI, schedules).',
        'You want to run the whole application in tests with no infrastructure.',
        'External systems (storage, notification, payment) are likely to change.'
      ],
      whenNot: [
        'A single-channel CRUD app with no real rules.',
        'The team would create ports for everything, including things that will never change.',
        'Performance-critical paths where an extra abstraction per call matters (rare in business apps).'
      ],
      dotnet: [
        'Driving adapters: ASP.NET Core controllers or Minimal API endpoints, <code>BackgroundService</code> consumers, gRPC services, SlackNet handlers.',
        'Driven adapters: EF Core or Dapper repositories, <code>HttpClient</code>-based API clients, MailKit or Graph API notifiers.',
        'Register adapters per environment: <code>if (env.IsDevelopment()) services.AddSingleton&lt;INotifier, ConsoleNotifier&gt;()</code>.',
        '<code>TimeProvider</code> (.NET 8) is a built-in driven port for time, with <code>FakeTimeProvider</code> for tests.'
      ],
      pros: ['Any number of entry points share one core.', 'The core runs and is tested without infrastructure.', 'Technology choices can be deferred and changed.'],
      cons: ['More interfaces and adapter classes.', 'Mapping between adapter models and core models.', 'Easy to overdo with ports nobody needs.'],
      related: ['clean', 'layered', 'adapter', 'repository', 'facade']
    },
    principle: {
      uml: {
        width: 780, height: 330,
        frames: [{ x: 190, y: 15, w: 400, h: 255, label: 'Application core (the hexagon)' }],
        nodes: [
          { id: 'dra', x: 15, y: 60, w: 150, title: 'Driving adapter', fields: ['UI, API, test'] },
          { id: 'inport', x: 205, y: 60, w: 160, kind: 'interface', stereo: 'driving port', title: 'IUseCase' },
          { id: 'core', x: 270, y: 165, w: 170, title: 'Application', fields: ['use cases + rules'] },
          { id: 'outport', x: 415, y: 60, w: 160, kind: 'interface', stereo: 'driven port', title: 'IRepository' },
          { id: 'dna', x: 615, y: 60, w: 150, title: 'Driven adapter', fields: ['DB, email, API'] }
        ],
        edges: [
          { id: 'a1', from: 'dra', to: 'inport', type: 'dep', label: 'calls' },
          { id: 'a2', from: 'core', to: 'inport', type: 'realize', via: [[300, 140], [285, 140]] },
          { id: 'a3', from: 'core', to: 'outport', type: 'dep', label: 'uses', via: [[410, 140], [495, 140]] },
          { id: 'a4', from: 'dna', to: 'outport', type: 'realize' }
        ],
        notes: [{ x: 15, y: 285, w: 750, text: 'Left: the world drives the app. Right: the app drives the world. Both kinds of adapter depend on the core.' }]
      },
      map: [['dra', 'Driving adapter', 'RoomsController, SlackCommandHandler, test'], ['inport', 'Driving port', 'IBookRoom'], ['core', 'Application core', 'BookingService, Booking'], ['outport', 'Driven port', 'IRoomCalendar, INotifier'], ['dna', 'Driven adapter', 'PostgresRoomCalendar, EmailNotifier']]
    },
    labIntro: 'Book a room from the web, from Slack or from a test: three <b>driving adapters</b>, one core. Then switch the <b>driven adapters</b> to in-memory fakes. Book the same slot twice to see the core\u2019s rule reject the overlap, whichever adapters are plugged in.',
    uml: {
      width: 900, height: 340,
      frames: [{ x: 210, y: 10, w: 470, h: 320, label: 'Core (no framework references)' }],
      nodes: [
        { id: 'rest', x: 8, y: 40, w: 190, title: 'RoomsController' },
        { id: 'slack', x: 8, y: 140, w: 190, title: 'SlackCommandHandler' },
        { id: 'test', x: 8, y: 240, w: 190, title: 'BookingTests' },
        { id: 'ibook', x: 225, y: 130, w: 190, kind: 'interface', stereo: 'driving port', title: 'IBookRoom', methods: ['+ Book(cmd)'] },
        { id: 'svc', x: 440, y: 40, w: 225, title: 'BookingService', methods: ['+ Book(cmd): BookingId'] },
        { id: 'booking', x: 225, y: 245, w: 190, title: 'Booking', methods: ['+ Overlaps(other)'] },
        { id: 'ical', x: 520, y: 130, w: 150, kind: 'interface', stereo: 'driven port', title: 'IRoomCalendar', methods: ['+ For(room), Add(b)'] },
        { id: 'inote', x: 440, y: 235, w: 225, kind: 'interface', stereo: 'driven port', title: 'INotifier', methods: ['+ Send(to, msg)'] },
        { id: 'pg', x: 695, y: 60, w: 195, title: 'PostgresRoomCalendar' },
        { id: 'mem', x: 695, y: 140, w: 195, title: 'InMemoryRoomCalendar' },
        { id: 'email', x: 695, y: 225, w: 195, title: 'EmailNotifier' },
        { id: 'fake', x: 695, y: 275, w: 195, title: 'FakeNotifier' }
      ],
      edges: [
        { id: 'e-rest', from: 'rest', to: 'ibook', type: 'dep', via: [[205, 54], [205, 145]] },
        { id: 'e-slack', from: 'slack', to: 'ibook', type: 'dep' },
        { id: 'e-test', from: 'test', to: 'ibook', type: 'dep', via: [[205, 254], [205, 180]] },
        { id: 'r-svc', from: 'svc', to: 'ibook', type: 'realize', via: [[320, 66]] },
        { id: 'e-cal', from: 'svc', to: 'ical', type: 'dep', via: [[595, 110]] },
        { id: 'e-note', from: 'svc', to: 'inote', type: 'dep', via: [[470, 160]] },
        { id: 'e-booking', from: 'svc', to: 'booking', type: 'dep', via: [[430, 84], [430, 271]] },
        { id: 'r-pg', from: 'pg', to: 'ical', type: 'realize', via: [[686, 74], [686, 142]] },
        { id: 'r-mem', from: 'mem', to: 'ical', type: 'realize' },
        { id: 'r-email', from: 'email', to: 'inote', type: 'realize' },
        { id: 'r-fake', from: 'fake', to: 'inote', type: 'realize' }
      ]
    },
    umlHighlight: st => ({ dim: [...['rest', 'slack', 'test'].filter(k => k !== st.drv), ...(st.drn === 'prod' ? ['mem', 'fake'] : ['pg', 'email'])] }),
    initState: () => ({ drv: 'rest', drn: 'prod', bookings: [], sent: 0, last: '' }),
    layoutStates: [{ drv: 'slack', drn: 'test', bookings: [{ room: 'A', start: 600 }, { room: 'A', start: 660 }], sent: 2, last: 'rejected' }],
    code: st => `
// ===== Core: ports are defined here, in the core's own language ===== // @core
public interface IBookRoom { Task<BookingId> Book(BookRoom cmd, CancellationToken ct); } // DRIVING port // @ibook
public interface IRoomCalendar { Task<IReadOnlyList<Booking>> For(RoomId room, DateOnly day); Task Add(Booking b); } // DRIVEN port // @ical
public interface INotifier { Task Send(string to, string message); } // DRIVEN port // @inote

public sealed record Booking(RoomId Room, DateTime Start, DateTime End, string By) // @booking
{
    public bool Overlaps(Booking o) => Room == o.Room && Start < o.End && o.Start < End; // the rule // @booking-rule
}

public sealed class BookingService(IRoomCalendar calendar, INotifier notifier) : IBookRoom // @svc
{
    public async Task<BookingId> Book(BookRoom cmd, CancellationToken ct) // @svc-book
    {
        var wanted = new Booking(cmd.Room, cmd.Start, cmd.Start.AddHours(1), cmd.By); // @svc-book
        var existing = await calendar.For(cmd.Room, DateOnly.FromDateTime(cmd.Start)); // @svc-load
        if (existing.Any(wanted.Overlaps)) throw new RoomTakenException(cmd.Room, cmd.Start); // @svc-rule
        await calendar.Add(wanted); // @svc-save
        await notifier.Send(cmd.By, $"Room {cmd.Room} booked at {cmd.Start:HH:mm}"); // @svc-notify
        return wanted.Id; // @svc-save
    }
}

// ===== Driving adapters (left side): translate triggers into port calls ===== // @driving
[ApiController, Route("bookings")] // @rest
public sealed class RoomsController(IBookRoom book) : ControllerBase // @rest
{ [HttpPost] public async Task<IActionResult> Post(BookRequest r, CancellationToken ct) => Ok(await book.Book(r.ToCommand(User), ct)); } // @rest

public sealed class SlackCommandHandler(IBookRoom book) : ISlashCommandHandler // @slack
{ public async Task<SlashCommandResponse> Handle(SlashCommand c) { await book.Book(BookParser.Parse(c.Text, c.UserName), default); return new("Booked \u2705"); } } // @slack

[Fact] public async Task Second_booking_in_same_slot_is_rejected() // @test
{
    IBookRoom book = new BookingService(new InMemoryRoomCalendar(), new FakeNotifier()); // @test
    await book.Book(new("A", Today.At(10, 00), "maria"), default); // @test
    await Assert.ThrowsAsync<RoomTakenException>(() => book.Book(new("A", Today.At(10, 30), "nikos"), default)); // @test
}

// ===== Driven adapters (right side): implement the core's needs ===== // @driven
public sealed class PostgresRoomCalendar(NpgsqlDataSource db) : IRoomCalendar { /* SQL */ } // @pg
public sealed class InMemoryRoomCalendar : IRoomCalendar { private readonly List<Booking> _all = []; /* ... */ } // @mem
public sealed class EmailNotifier(SmtpClient smtp) : INotifier { /* MailKit */ } // @email
public sealed class FakeNotifier : INotifier { public List<string> Sent { get; } = []; /* ... */ } // @fake`,
    runtime: st => {
      const d = DRN[st.drn];
      const list = st.bookings.map(b => `${b.room} ${hhmm(b.start)}`).join(', ') || 'empty';
      const drv = k => ({ id: k, x: 10, y: { rest: 30, slack: 125, test: 220 }[k], w: 165, label: DRV[k].label, sub: DRV[k].sub, round: true, cls: st.drv === k ? '' : 'ghost' });
      return {
        width: 900, height: 300,
        objects: [
          drv('rest'), drv('slack'), drv('test'),
          { id: 'ibook', x: 195, y: 125, w: 145, label: 'IBookRoom', sub: 'driving port' },
          { id: 'svc', x: 360, y: 60, w: 170, label: ': BookingService', sub: st.last || 'use case', cls: st.last === 'rejected' ? 'err' : 'core' },
          { id: 'booking', x: 360, y: 200, w: 170, label: ': Booking', sub: 'rule: no overlap' },
          { id: 'ical', x: 545, y: 60, w: 140, label: 'IRoomCalendar', sub: 'driven port' },
          { id: 'inote', x: 545, y: 200, w: 140, label: 'INotifier', sub: 'driven port' },
          { id: 'cal', x: 705, y: 60, w: 185, label: d.cal, sub: list },
          { id: 'note', x: 705, y: 200, w: 185, label: d.note, sub: `${d.noteSub} \u00B7 ${st.sent}` }
        ],
        links: [
          ...['rest', 'slack', 'test'].map(k => ({ id: 'l-' + k, from: k, to: 'ibook', type: 'dep', dashed: st.drv !== k })),
          { id: 'l-impl', from: 'svc', to: 'ibook', type: 'realize' },
          { id: 'l-booking', from: 'svc', to: 'booking', type: 'dep' },
          { id: 'l-ical', from: 'svc', to: 'ical', type: 'dep' },
          { id: 'l-inote', from: 'svc', to: 'inote', type: 'dep' },
          { id: 'l-cal', from: 'cal', to: 'ical', type: 'realize' },
          { id: 'l-note', from: 'note', to: 'inote', type: 'realize' }
        ],
        frames: [{ x: 185, y: 22, w: 510, h: 265, label: 'Application core (hexagon)' }]
      };
    },
    controls: api => {
      const seg = (g, opts, label) => h('div', { class: 'seg', role: 'radiogroup', 'aria-label': label },
        ...opts.map(([k, l]) => h('button', { class: 'seg-btn', 'data-g': g, 'data-k': k, role: 'radio', onclick: () => api.run(s => { s[g] = k; s.last = ''; if (g === 'drn') { s.bookings = []; s.sent = 0; } }) }, l)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Driving adapter (left)'), seg('drv', [['rest', 'REST API'], ['slack', 'Slack'], ['test', 'Test']], 'Driving adapter')),
        h('div', { class: 'ctl' }, h('span', null, 'Driven adapters (right)'), seg('drn', [['prod', 'Postgres + Email'], ['test', 'In-memory + Fake']], 'Driven adapters')),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('book', 600) }, 'Book room A 10:00'),
          h('button', { class: 'btn', onclick: () => api.run('book', 630) }, 'Book room A 10:30')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st[b.dataset.g]; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      book: (st, start) => {
        const D = DRV[st.drv], d = DRN[st.drn];
        const clash = overlaps(st.bookings, 'A', start);
        const steps = [
          { text: `${D.how} The adapter depends on the core\u2019s port, not on <code>BookingService</code>.`, lines: [st.drv, 'ibook'],
            uml: { nodes: [st.drv, 'ibook'], edges: ['e-' + st.drv] }, rt: { objects: [st.drv, 'ibook'], links: ['l-' + st.drv] }, msg: { from: st.drv, to: 'ibook', label: `Book(A, ${hhmm(start)})` }, after: x => { x.last = ''; } },
          { text: '<code>BookingService</code> implements the driving port, so the call lands in the core. From here on, the code is identical for every driving adapter.', lines: ['svc', 'svc-book'],
            uml: { nodes: ['ibook', 'svc'], edges: ['r-svc'] }, rt: { objects: ['ibook', 'svc'], links: ['l-impl'] }, msg: { from: 'ibook', to: 'svc', label: 'dispatch' } },
          { text: `The core asks a driven port for the room\u2019s bookings. The plugged-in adapter is <code>${d.cal.slice(2)}</code>.`, lines: ['svc-load', 'ical', st.drn === 'prod' ? 'pg' : 'mem'],
            uml: { nodes: ['svc', 'ical', st.drn === 'prod' ? 'pg' : 'mem'], edges: ['e-cal', st.drn === 'prod' ? 'r-pg' : 'r-mem'] }, rt: { objects: ['svc', 'ical', 'cal'], links: ['l-ical', 'l-cal'] },
            msg: [{ from: 'svc', to: 'ical', label: 'For(A, today)' }, { from: 'ical', to: 'cal', label: st.drn === 'prod' ? 'SELECT' : 'filter list' }] },
          { text: `The rule lives in the core: <code>Booking.Overlaps</code>. ${clash ? `Room A already has a booking that overlaps ${hhmm(start)}\u2013${hhmm(start + 60)}.` : 'No overlap.'}`, lines: ['svc-rule', 'booking-rule'],
            uml: { nodes: ['svc', 'booking'], edges: ['e-booking'] }, rt: { objects: ['svc', 'booking'], links: ['l-booking'] }, msg: { kind: clash ? 'err' : 'return', from: 'booking', to: 'svc', label: clash ? 'Overlaps = true' : 'Overlaps = false' } }
        ];
        if (clash) {
          steps.push({ text: `The core throws <code>RoomTakenException</code>. The driving adapter translates it into its own world: ${st.drv === 'rest' ? '<code>409 Conflict</code>' : st.drv === 'slack' ? 'a Slack reply \u201CRoom A is taken \u274C\u201D' : 'the test\u2019s <code>Assert.ThrowsAsync</code> passes'}.`, lines: ['svc-rule', st.drv],
            uml: { nodes: ['svc', st.drv] }, rt: { objects: ['svc', st.drv], links: ['l-' + st.drv] }, msg: { kind: 'err', from: 'svc', to: st.drv, label: st.drv === 'rest' ? '409 Conflict' : st.drv === 'slack' ? 'Room A is taken' : 'RoomTakenException' },
            after: x => { x.last = 'rejected'; }, log: { text: `Rejected: room A overlaps at ${hhmm(start)} (${st.drv === 'test' ? '\u2713 test passed' : st.drv === 'rest' ? '409' : 'Slack reply'})`, kind: st.drv === 'test' ? 'ok' : 'err' } });
          return steps;
        }
        steps.push(
          { text: `The core saves through <code>IRoomCalendar</code> and notifies through <code>INotifier</code>. Right now that means ${st.drn === 'prod' ? 'an SQL insert and an email' : 'a list in memory and a recorded message'}.`, lines: ['svc-save', 'svc-notify', 'inote', st.drn === 'prod' ? 'email' : 'fake'],
            uml: { nodes: ['svc', 'ical', 'inote', st.drn === 'prod' ? 'email' : 'fake'], edges: ['e-cal', 'e-note', st.drn === 'prod' ? 'r-email' : 'r-fake'] }, rt: { objects: ['svc', 'ical', 'cal', 'inote', 'note'], links: ['l-ical', 'l-cal', 'l-inote', 'l-note'] },
            msg: [{ from: 'svc', to: 'ical', label: 'Add(booking)' }, { from: 'svc', to: 'inote', label: 'Send(...)' }, { from: 'inote', to: 'note', label: st.drn === 'prod' ? 'SMTP' : 'record' }],
            after: x => { x.bookings.push({ room: 'A', start }); x.sent++; } },
          { text: `The booking id goes back to the driving adapter, which answers in its own format: ${st.drv === 'rest' ? '<code>200 OK</code> JSON' : st.drv === 'slack' ? '\u201CBooked \u2705\u201D in Slack' : 'a value the test can assert'}.`, lines: [st.drv],
            uml: { nodes: [st.drv] }, rt: { objects: ['svc', st.drv], links: ['l-' + st.drv] }, msg: { kind: 'return', from: 'svc', to: st.drv, label: 'BookingId' }, after: x => { x.last = 'booked'; },
            log: { text: `Booked room A ${hhmm(start)} via ${st.drv.toUpperCase()} \u2192 ${d.cal.slice(2)} + ${d.note.slice(2)}`, kind: 'ok' } }
        );
        return steps;
      }
    },
    quiz: [
      { q: 'What is a driving (primary) port?', options: ['An interface the core uses to reach a database', 'An interface the outside uses to drive the core', 'An adapter that implements an interface of the core', 'The TCP port the application listens on'], answer: 1, explain: 'Driving adapters call driving ports; the core implements them.' },
      { q: 'What is a driven (secondary) port?', options: ['An interface the core needs and an adapter implements', 'An interface the outside uses to call the core', 'A REST endpoint that the outside world uses to drive the core', 'A UI component that calls a use case'], answer: 0, explain: 'The core calls driven ports; infrastructure adapters implement them.' },
      { q: 'In Hexagonal Architecture, what is a unit test?', options: ['Something outside the architecture', 'Just another driving adapter', 'A driven port', 'Infrastructure'], answer: 1, explain: 'Cockburn\u2019s goal was that tests drive the app exactly like users and programs do.' },
      { q: 'How does Hexagonal differ from Clean Architecture?', options: ['Hexagonal points dependencies outward; Clean inward', 'Hexagonal stresses inside/outside; Clean names rings', 'Hexagonal has no interfaces; Clean has many', 'Clean has no adapters; Hexagonal has many'], answer: 1, explain: 'They share the dependency rule; the emphasis differs.' },
      { q: 'Adding a Microsoft Teams bot as a new way to book rooms requires\u2026', options: ['A change in BookingService for Teams', 'A new driving adapter calling IBookRoom', 'A new driven port', 'A new driven adapter'], answer: 1, explain: 'New channels are new adapters on the driving side.' }
    ]
  });
})();
