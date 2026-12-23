/* Practice steps: From monolith to services. The format is described in js/practice.js. */
DPS.practice['monolith-to-services'] = [
  {
    kind: 'sort', title: 'One program or services?',
    task: 'A hotel has a booking system. Each sentence is true for only one of the two designs. Which one?',
    groups: [['one', 'one program'], ['many', 'services']],
    items: [
      ['A booking and its invoice are saved in one transaction.', 'one', 'One database, so one transaction can cover both.'],
      ['The restaurant team releases on Monday, the rooms team on Friday.', 'many', 'Each service has its own release.'],
      ['A call from Bookings to Rooms can get lost on the way.', 'many', 'Only a call over a network can get lost.'],
      ['One word changes on the menu, and the whole system is released.', 'one', 'It is one unit, so it is released as one.'],
      ['Only the search of rooms runs in ten copies.', 'many', 'You can copy one service. A copy of one program is a copy of everything.']],
    after: 'Neither column is \u201Cthe good one\u201D. Each has something the other has lost.'
  },
  {
    kind: 'order', title: 'The room that nobody booked',
    task: 'Bookings and Rooms are two services. In the morning, room 12 is empty, but no guest can book it. What happened? Tap the steps in order.',
    items: [
      ['Bookings asks Rooms to hold room 12', 'Everything starts with a request.'],
      ['Rooms saves \u201Croom 12 is held\u201D in its database', 'The request has arrived. What does Rooms do?'],
      ['The answer of Rooms gets lost on the network', 'Rooms has finished its part. What goes wrong on the way back?'],
      ['Bookings gives up and tells the guest \u201Csorry\u201D', 'Bookings has waited and heard nothing.'],
      ['Room 12 stays held, and there is no booking', 'What is left in the two databases?']],
    after: 'Both services did their job, and the result is still wrong. The patterns of this section are for moments like this one.'
  },
  {
    kind: 'gaps', bank: ['RoomsModule', 'new'],
    task: 'A clear border inside one program. <code>Bookings</code> knows only the interface, so the rooms can live in the same program today and in another service one day.',
    code: `
public interface IRooms
{
    Task<bool> Hold(int room);
}

public class RoomsModule : [[IRooms]]                    // today: in the same program
{
    private readonly HashSet<int> _held = [];
    public Task<bool> Hold(int room) => Task.FromResult(_held.Add(room));
}

public class RemoteRooms(HttpClient http) : IRooms      // one day: another service
{
    public async Task<bool> Hold(int room)
    {
        var answer = [[await]] http.PostAsync($"rooms/{room}/hold", null);
        return answer.IsSuccessStatusCode;
    }
}

public class Bookings([[IRooms]] rooms)
{
    public async Task<string> Book(int room) =>
        await rooms.[[Hold]](room) ? "Booked" : "Not available";
}`,
    hints: ['which promise does the module keep?', 'the answer comes over the network, so the code has to wait for it.', 'the border: <code>Bookings</code> must not know which class is behind it.', 'the only method of the interface.'],
    after: '<code>Bookings</code> did not change, but its world did: the second version can be slow, or fail. An interface makes the move easy. It doesn\u2019t make the network disappear.'
  }
];
