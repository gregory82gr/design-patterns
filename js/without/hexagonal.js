DPS.patterns.hexagonal.without = {
  title: 'Without the pattern',
  intro: `<p>Without ports and adapters, the booking logic is written <em>inside</em> the first entry point that needed it, usually a web controller, and it talks to Postgres and SMTP directly. Every new channel copies the logic; every infrastructure change edits it; and the one rule that matters, \u201Cno overlapping bookings\u201D, can only be tested through HTTP with a real database.</p>`,
  naive: {
    label: 'Logic inside the web controller, I/O inline',
    code: `
[ApiController, Route("bookings")] // @rest
public sealed class RoomsController(NpgsqlDataSource db, SmtpClient smtp) : ControllerBase // @rest
{
    [HttpPost] public async Task<IActionResult> Post(BookRequest r) // @rest
    {
        await using var cn = await db.OpenConnectionAsync(); // @sql
        var taken = await cn.ExecuteScalarAsync<bool>("SELECT EXISTS (... overlap SQL ...)", r); // the rule, in SQL // @rule
        if (taken) return Conflict(); // @rule
        await cn.ExecuteAsync("INSERT INTO bookings ...", r); // @sql
        await smtp.SendAsync(new MimeMessage(/* to r.By */)); // @smtp
        return Ok(); // @rest
    }
}

public sealed class SlackCommandHandler(NpgsqlDataSource db, SmtpClient smtp) // copy of the above // @slack
{ /* same SQL, same overlap rule, same email */ } // @slack`,
    uml: { width: 600, height: 200, nodes: [
      { id: 'rest', x: 20, y: 20, w: 200, title: 'RoomsController', fields: ['rule + SQL + SMTP'] },
      { id: 'slack', x: 20, y: 120, w: 200, title: 'SlackCommandHandler', fields: ['rule + SQL + SMTP'] },
      { id: 'pg', x: 330, y: 20, w: 120, title: 'Postgres' },
      { id: 'smtp', x: 330, y: 120, w: 120, title: 'SMTP' },
      { id: 'teams', x: 470, y: 120, w: 120, opt: true, title: 'Teams API' }
    ], edges: [
      { id: 'a', from: 'rest', to: 'pg', type: 'dep' },
      { id: 'b', from: 'rest', to: 'smtp', type: 'dep' },
      { id: 'c', from: 'slack', to: 'pg', type: 'dep' },
      { id: 'd', from: 'slack', to: 'smtp', type: 'dep' }
    ] }
  },
  pattern: {
    label: 'Ports & adapters',
    code: `
public interface IBookRoom { Task<BookingId> Book(BookRoom cmd, CancellationToken ct); } // driving port // @ports
public interface IRoomCalendar { /* ... */ } public interface INotifier { /* ... */ } // driven ports // @ports
public sealed class BookingService(IRoomCalendar cal, INotifier n) : IBookRoom { /* rule: Booking.Overlaps */ } // @core
public sealed class RoomsController(IBookRoom book) { /* maps HTTP */ } // @adapters
public sealed class SlackCommandHandler(IBookRoom book) { /* maps Slack */ } // @adapters
public sealed class EmailNotifier : INotifier { } // @adapters`,
    uml: { width: 600, height: 220, nodes: [
      { id: 'rest', x: 10, y: 20, w: 140, title: 'REST adapter' },
      { id: 'slack', x: 10, y: 90, w: 140, title: 'Slack adapter' },
      { id: 'test', x: 10, y: 160, w: 140, opt: true, title: 'Test' },
      { id: 'core', x: 200, y: 80, w: 170, title: 'BookingService' },
      { id: 'email', x: 430, y: 40, w: 150, title: 'EmailNotifier' },
      { id: 'teams', x: 430, y: 130, w: 150, opt: true, title: 'TeamsNotifier' }
    ], edges: [
      { id: 'p1', from: 'rest', to: 'core', type: 'dep' },
      { id: 'p2', from: 'slack', to: 'core', type: 'dep' },
      { id: 'p3', from: 'test', to: 'core', type: 'dep' },
      { id: 'p4', from: 'email', to: 'core', type: 'realize', label: 'INotifier' },
      { id: 'p5', from: 'teams', to: 'core', type: 'realize' }
    ] }
  },
  scenarios: [
    {
      label: 'Book from Slack too',
      text: 'People want to type <code>/book A 10:00</code> in Slack.',
      naive: { lines: ['slack', 'rule', 'sql', 'smtp'], nodes: ['slack'], verdict: 'err', result: 'The Slack handler copies the overlap SQL, the insert and the email. Two copies of the rule now drift apart.', metrics: { 'copies of the rule': 2 } },
      pattern: { lines: ['adapters'], nodes: ['slack', 'core'], verdict: 'ok', result: 'A new driving adapter that parses the text and calls <code>IBookRoom</code>. The core is unchanged.', metrics: { 'copies of the rule': 1 } }
    },
    {
      label: 'Notify via Teams instead of email',
      text: 'HR moves notifications to Microsoft Teams.',
      naive: { lines: ['smtp', 'slack'], nodes: ['rest', 'slack', 'teams'], show: ['teams'], verdict: 'err', result: 'Edit every handler that sends email (web and Slack), next to the booking rule.', metrics: { 'classes edited': 2 } },
      pattern: { lines: ['adapters'], nodes: ['teams', 'core'], show: ['teams'], verdict: 'ok', result: 'Write <code>TeamsNotifier : INotifier</code> and register it. No entry point and no rule changes.', metrics: { 'classes edited': 0 } }
    },
    {
      label: 'Test the overlap rule',
      text: 'Prove that a 10:30 booking is rejected when 10:00\u201311:00 is taken.',
      naive: { lines: ['rule'], nodes: ['rest', 'pg'], verdict: 'err', result: 'The rule is an SQL query inside a controller: you need an HTTP test host and a Postgres instance.', metrics: { 'infrastructure needed': 'web + DB + SMTP' } },
      pattern: { lines: ['core'], nodes: ['test', 'core'], show: ['test'], verdict: 'ok', result: 'Drive <code>IBookRoom</code> from the test with <code>InMemoryRoomCalendar</code> and <code>FakeNotifier</code>.', added: `IBookRoom book = new BookingService(new InMemoryRoomCalendar(), new FakeNotifier());
await book.Book(new("A", Today.At(10, 0), "maria"), default);
await Assert.ThrowsAsync<RoomTakenException>(() => book.Book(new("A", Today.At(10, 30), "nikos"), default));`, metrics: { 'infrastructure needed': 'none' } }
    }
  ],
  smells: [
    ['Logic in the entry point', 'Business rules live in a controller or message handler.'],
    ['Copy per channel', 'Each new way of triggering the use case duplicates it.'],
    ['Rules expressed in infrastructure', 'The overlap rule is an SQL query, untestable without a database.']
  ],
  solid: [
    ['dip', 'restored', 'Both sides depend on ports owned by the core.'],
    ['ocp', 'restored', 'New channels and new technologies are new adapters.'],
    ['srp', 'restored', 'Adapters translate; the core decides.'],
    ['isp', 'supports', 'Each port is small and specific (IRoomCalendar, INotifier).']
  ],
  takeaway: '<p>Hexagonal Architecture treats every user, program and test the same way: as an adapter on the outside. If you can run your core with only in-memory adapters, you have achieved its goal.</p>'
};
