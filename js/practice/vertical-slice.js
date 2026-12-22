/* Practice steps: Vertical Slice. The format is described in js/practice.js. */
DPS.practice['vertical-slice'] = [
  {
    kind: 'draw',
    task: 'In slice A the endpoint calls the handler, and the handler calls the data code. Slice B is simpler: its endpoint calls an SQL query directly. Draw the three arrows. None of them leaves its slice.',
    palette: [['dep', 'calls', 'dep']],
    missing: ['ea', 'eb', 'ec'],
    picks: { ea: ['dep'], eb: ['dep'], ec: ['dep'] },
    why: { ec: 'A slice has only the parts it needs. A simple request stays simple.' }
  },
  {
    kind: 'gaps',
    task: 'Everything about canceling a booking is in one place: what comes in, and what happens. Complete it.',
    code: `
public class BookingDb { public HashSet<int> Bookings { get; } = []; }

public static class CancelBooking                 // one slice
{
    public record Command(int BookingId);         // what comes in

    public class Handler(BookingDb db)            // what happens
    {
        public bool Handle([[Command]] command) => [[db]].Bookings.[[Remove]](command.BookingId);
    }
}`,
    hints: ['what comes into this slice?', 'where are the bookings?', 'the booking must go.'],
    after: 'When this feature changes, you open one file.'
  },
  {
    kind: 'write',
    task: 'Now write a whole slice: <code>AddBooking</code>. It has the same two parts, a <code>Command</code> and a <code>Handler</code>.',
    given: `
public class BookingDb { public HashSet<int> Bookings { get; } = []; }`,
    start: `public static class AddBooking
{

}
`,
    checks: [
      ['a record <code>Command</code> with the number of the booking', /record Command\(int \w+\)/, 'write <code>public record Command(int BookingId);</code>.'],
      ['a class <code>Handler</code> that receives the <code>BookingDb</code>', /class Handler\b[\s\S]*\(BookingDb \w+\)|class Handler\(BookingDb \w+\)/, 'write <code>public class Handler(BookingDb db)</code>.'],
      ['a method <code>Handle</code> that takes the command', /\w+ Handle\(Command \w+\)/, 'write <code>public bool Handle(Command command)</code>.'],
      ['it adds the booking', /Bookings\.Add\(\w+\.\w+\)/, 'call <code>db.Bookings.Add(command.BookingId)</code>.']],
    solution: `
public static class AddBooking
{
    public record Command(int BookingId);

    public class Handler(BookingDb db)
    {
        public bool Handle(Command command) => db.Bookings.Add(command.BookingId);
    }
}`,
    after: 'You repeated two or three lines from the other slice. Here that is fine: the slices stay independent.'
  }
];
