/* Practice steps: Interaction Overview Diagram. The format is described in js/practice.js. */
DPS.practice['uml-interaction-overview'] = [
  {
    kind: 'draw', title: 'Draw the map of a visit',
    task: 'You want to see a doctor. First you <b>find a time</b>. If there is a <b>free</b> one, you <b>book the visit</b>. If the day is <b>full</b>, you <b>join the waiting list</b>. Then you are done. Each box marked \u201Cref\u201D is a whole sequence diagram, drawn on another page.',
    palette: [['flow', 'then', 'assoc'], ['free', '[free]', 'assoc'], ['full', '[full]', 'assoc']],
    uml: { width: 700, height: 240,
      nodes: [{ id: 's', x: 15, y: 54, w: 22, h: 22, shape: 'start', title: '', say: 'Start' }, { id: 'find', x: 80, y: 35, w: 150, h: 60, shape: 'ref', title: 'Find a time' }, { id: 'd', x: 290, y: 40, w: 50, h: 50, shape: 'diamond', title: '', say: 'Decision' },
        { id: 'book', x: 445, y: 35, w: 160, h: 60, shape: 'ref', title: 'Book the visit' }, { id: 'wait', x: 225, y: 165, w: 180, h: 60, shape: 'ref', title: 'Join the waiting list' }, { id: 'e', x: 655, y: 182, w: 26, h: 26, shape: 'end', title: '', say: 'End' }],
      edges: [{ id: 'a', from: 's', to: 'find', type: 'assoc', pick: 'flow' },
        { id: 'b', from: 'find', to: 'd', type: 'assoc', pick: 'flow', hint: 'This arrow goes into the decision, so it has no condition yet.' }, { id: 'c', from: 'd', to: 'book', type: 'assoc', pick: 'free', label: '[free]', hint: 'When can you book?' }, { id: 'n', from: 'd', to: 'wait', type: 'assoc', pick: 'full', label: '[full]', labelDx: 28, hint: 'When do you have to wait?' },
        { id: 'x', from: 'book', to: 'e', type: 'assoc', pick: 'flow', via: [[668, 65]], hint: 'After this box you are done.' }, { id: 'y', from: 'wait', to: 'e', type: 'assoc', pick: 'flow', hint: 'After this box you are done.' }] },
    missing: ['b', 'c', 'n', 'x', 'y'],
    why: { b: 'The arrows work as in an activity diagram.', c: 'The condition goes in square brackets.' }
  },
  {
    kind: 'sort', title: 'On the map, or behind a box?',
    task: 'The overview is a <b>map</b>: which part comes next. The small messages are <b>behind a box</b>, in its own sequence diagram. Where does each of these belong?',
    groups: [['map', 'on the map'], ['box', 'behind a box']],
    items: [
      ['First find a time, then book it.', 'map', 'It says which part follows which.'],
      ['The page sends <code>GetFreeTimes(day)</code> to the calendar.', 'box', 'It is one message between two objects.'],
      ['If the day is full, go to the waiting list.', 'map', 'It is a choice between two parts.'],
      ['The calendar answers with three free times.', 'box', 'It is a reply, one small step inside \u201CFind a time\u201D.']]
  },
  {
    kind: 'gaps', title: 'The map in C#',
    task: 'In code the map is one short method. Every box is a call, and the decision is an <code>if</code>.',
    code: `
public interface IClinic
{
    Task<string?> FindTimeAsync(string day); // null when the day is full
    Task BookVisitAsync(string time);
    Task JoinWaitingListAsync(string day);
}

public class DoctorVisit(IClinic clinic)
{
    public async Task ArrangeAsync(string day)
    {
        var time = await clinic.[[FindTimeAsync]](day);

        [[if]] (time is not null)
            await clinic.[[BookVisitAsync]](time);
        else
            await clinic.[[JoinWaitingListAsync]](day);
    }
}`,
    bank: ['while', 'ArrangeAsync'],
    hints: ['which box comes first?', 'the diamond asks a question once.', 'there is a free time. Which box is next?', 'the day is full. Which box is next?'],
    after: 'You can read the whole story here without opening a single box.'
  }
];
