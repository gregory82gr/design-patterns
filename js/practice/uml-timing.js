/* Practice steps: Timing Diagram. The format is described in js/practice.js. */
DPS.practice['uml-timing'] = [
  {
    kind: 'timeline', title: 'Draw the line of a kettle',
    task: 'You switch the kettle on at minute <b>1</b>. It heats the water for <b>3 minutes</b>, then keeps it warm for <b>4 minutes</b>, and then it switches itself off. The line is always at the height of the current state.',
    name: ':Kettle', states: ['Heating', 'Keeping warm', 'Off'], unit: 'minutes',
    items: [
      [0, 1, 'Off', 'Nobody has switched it on yet.'],
      [1, 4, 'Heating', 'It was switched on at minute 1. What does it do first?'],
      [4, 8, 'Keeping warm', 'The water is hot. What happens for the next 4 minutes?'],
      [8, 10, 'Off', 'The 4 minutes are over.']],
    after: 'Flat means that nothing changes. Straight up or down is a change of state.'
  },
  {
    kind: 'timeline', title: 'A door with a timer',
    task: 'An automatic door opens when somebody arrives, and closes <b>5 seconds</b> after the <b>last</b> person arrived. One person arrives at second <b>2</b> and another at second <b>4</b>.',
    name: ':Door', states: ['Open', 'Closed'], unit: 'seconds',
    items: [
      [0, 2, 'Closed', 'Nobody has arrived yet.'],
      [2, 9, 'Open', 'Somebody arrived at second 2. The second person starts the 5 seconds again: 4 + 5 = 9.'],
      [9, 12, 'Closed', 'The last person arrived at second 4, and 5 seconds have passed.']],
    after: 'The door stays open for 7 seconds in all, because the second person started the 5 seconds again.'
  },
  {
    kind: 'gaps', title: 'The timer in C#',
    task: 'In the diagram you would write <code>{5 s}</code> next to the open door. This is the same rule in code.',
    code: `
public static class Door
{
    private static readonly TimeSpan StayOpen = TimeSpan.[[FromSeconds]]([[5]]);

    public static string StateAt(TimeSpan now, TimeSpan lastArrival) =>
        now - lastArrival < [[StayOpen]] ? "[[Open]]" : "Closed";
}`,
    bank: ['FromMinutes', '7', 'now'],
    hints: ['is the time in the diagram in seconds or in minutes?', 'how long after the last person does the door close?', 'less time has passed than which limit?', 'the limit has not been reached. Which state is it?'],
    after: 'A time in braces, such as {5 s}, is called a duration constraint.'
  }
];
