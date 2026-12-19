(function () {
  const { S, G, initial, final, state, line, path, note, T } = DPS.uk;
  const pth = (d, o = {}) => `<path class="fu" d="${d}" fill="none" marker-end="url(#@open)"/>` + (o.label ? T(o.lx, o.ly, o.label, { cls: 'fsm', a: o.la }) : '');

  const anatomy =
    initial('initial', 40, 150) + G('t0', line(48, 150, 110, 150)) +
    state('state', 110, 120, 140, 60, 'Idle') +
    state('internal', 340, 90, 210, 112, 'Running', ['entry / StartTimer()', 'do / Process()', 'exit / StopTimer()']) +
    state(null, 640, 120, 120, 60, 'Paused') +
    G('trans', line(250, 135, 340, 125) + T(334, 112, 'start [hasJob] / Log()', { cls: 'fsm', a: 'end' })) +
    G('back', line(340, 175, 250, 168) + T(295, 190, 'done', { cls: 'fsm' })) +
    G('t2', line(550, 130, 640, 140) + T(595, 124, 'pause', { cls: 'fsm' }) + line(640, 165, 550, 175) + T(595, 186, 'resume', { cls: 'fsm' })) +
    G('self', pth('M420,90 C420,38 480,38 480,90', { label: 'tick / count++', lx: 450, ly: 36 })) +
    G('tfinal', line(180, 180, 180, 262) + T(188, 230, 'shutdown', { cls: 'fsm', a: 'start' })) + final('final', 180, 274);

  const ord = [
    S(0, initial('init', 20, 83) + line(28, 83, 40, 83) + state('draft', 40, 60, 100, 46, 'Draft', null, { c: 'c-neutral' })),
    S(1, state('placed', 240, 60, 110, 46, 'Placed') + G('place', line(140, 83, 240, 83) + T(190, 50, 'Place() [lines > 0]', { cls: 'fsm' }))),
    S(2, state('paid', 450, 60, 100, 46, 'Paid') + G('pay', line(350, 83, 450, 83) + T(400, 50, 'PaymentReceived', { cls: 'fsm' }))),
    S(3, state('shipped', 650, 60, 110, 46, 'Shipped') + G('ship', line(550, 83, 650, 83) + T(600, 50, 'Ship()', { cls: 'fsm' })) +
      state('delivered', 650, 200, 110, 46, 'Delivered', null, { c: 'c-green' }) + G('deliver', line(705, 106, 705, 200) + T(713, 158, 'Delivered', { cls: 'fsm', a: 'start' }))),
    S(4, state('cancelled', 320, 240, 130, 46, 'Cancelled', null, { c: 'c-rose' }) + G('cancel1', line(295, 106, 360, 240) + T(300, 180, 'Cancel()', { cls: 'fsm', a: 'end' }))),
    S(5, G('cancel2', line(500, 106, 420, 240) + T(470, 180, 'Cancel() / Refund()', { cls: 'fsm', a: 'start' }))),
    S(6, line(705, 246, 705, 300) + final('end1', 705, 312) + line(385, 286, 385, 320) + final('end2', 385, 332)),
    S(7, note('invalid', 20, 170, 220, 'Any other event in a state\n(e.g. Ship() while Draft)\nis not allowed: the code\nthrows InvalidOperationException.'))
  ].join('');
  const code = `
public enum OrderState { Draft, Placed, Paid, Shipped, Delivered, Cancelled } // @init

public sealed class Order(IPayments payments)
{
    private readonly List<OrderLine> _lines = [];
    public OrderState State { get; private set; } = OrderState.Draft; // @init,draft

    public void Place() // @place,placed
        => State = State == OrderState.Draft && _lines.Count > 0 // @place
            ? OrderState.Placed : throw Invalid(nameof(Place)); // @invalid

    public void PaymentReceived() => Move(OrderState.Placed, OrderState.Paid); // @pay,paid
    public void Ship() => Move(OrderState.Paid, OrderState.Shipped); // @ship,shipped
    public void Delivered() => Move(OrderState.Shipped, OrderState.Delivered); // @deliver,delivered

    public void Cancel() // @cancel1,cancel2,cancelled
    {
        if (State == OrderState.Paid) payments.Refund(this); // @cancel2
        State = State is OrderState.Placed or OrderState.Paid // @cancel1,cancel2
            ? OrderState.Cancelled : throw Invalid(nameof(Cancel)); // @invalid
    }

    private void Move(OrderState from, OrderState to) // @invalid
        => State = State == from ? to : throw Invalid(to.ToString()); // @invalid
    private InvalidOperationException Invalid(string what) => new($"{what} not allowed in {State}"); // @invalid
}`;

  DPS.figures['uml-state'] = [
    { title: 'States, transitions and internal behavior', w: 780, h: 300, svg: anatomy,
      caption: 'A state machine describes one object (or system) that reacts differently to the same event depending on the state it is in.',
      parts: {
        initial: ['Initial pseudostate', 'The black dot points to the state the object starts in.'],
        t0: ['Initial transition', 'The transition taken when the object is created.'],
        state: ['State', 'A rounded rectangle: a situation in which the object waits for events or does something.'],
        internal: ['Internal behavior', '<b>entry /</b> runs when entering, <b>exit /</b> when leaving, <b>do /</b> runs while in the state and can be interrupted by an event.'],
        trans: ['Transition', 'An arrow labeled <code>trigger [guard] / effect</code>: when the event <code>start</code> arrives and <code>hasJob</code> is true, run <code>Log()</code> and move to Running.'],
        back: ['Completion or event', 'Another transition back to Idle on the event <code>done</code>.'],
        t2: ['Two transitions', 'Pause and resume move between Running and Paused.'],
        self: ['Self-transition', 'A transition back to the same state. It exits and re-enters (running exit and entry). For no exit/entry, write an internal transition inside the state: <code>tick / count++</code>.'],
        tfinal: ['Transition to final', 'The shutdown event ends the machine.'],
        final: ['Final state', 'The machine has finished.']
      } }
  ];
  DPS.figures['uml-state:example'] = [
    { title: 'The life of an order', w: 790, h: 360, svg: ord.replace(/data-s="\d+"/g, ''),
      caption: 'Six states and the events that move an order between them. Everything not drawn is forbidden.',
      parts: {
        init: ['Start', 'A new order starts as Draft.'], draft: 'Draft: lines can be added.', placed: 'Placed: waiting for payment.', paid: 'Paid: waiting to be shipped.',
        shipped: 'Shipped: on its way.', delivered: 'Delivered: a final business state.', cancelled: 'Cancelled.',
        place: ['Place() [lines > 0]', 'Trigger Place() with a guard: an empty order cannot be placed.'], pay: ['PaymentReceived', 'A trigger without guard or effect.'],
        ship: ['Ship()', 'Only a paid order can be shipped.'], deliver: ['Delivered', 'The courier confirms delivery.'],
        cancel1: ['Cancel() from Placed', 'A placed order can be cancelled.'], cancel2: ['Cancel() / Refund()', 'A paid order can be cancelled too, but the effect refunds the payment.'],
        end1: ['Final', 'Delivered orders end here.'], end2: ['Final', 'Cancelled orders end here.'],
        invalid: ['Note', 'State machines make illegal transitions explicit.']
      } }
  ];

  DPS.registerPattern({
    id: 'uml-state', kind: 'diagram', name: 'State Machine Diagram', section: 'uml', category: 'Behavioral',
    tagline: 'The states an object can be in and the events that move it between them.',
    learn: {
      intro: {
        text: `<p>A <strong>state machine diagram</strong> (often just "state diagram") describes the <em>lifecycle</em> of one object: the <strong>states</strong> it can be in, the <strong>events</strong> it reacts to, and the <strong>transitions</strong> between states. The same event can have different effects in different states, or be forbidden: <code>Ship()</code> is fine for a paid order and an error for a draft.</p>
<p>The notation comes from David Harel\u2019s statecharts (1987), which added nesting and concurrency to classic finite state machines. Use it whenever an entity has a status field with rules about which changes are allowed: orders, documents, tickets, connections, the circuit breaker in this school\u2019s Microservices section.</p>`,
        idea: 'Rounded boxes are situations; arrows are allowed changes, labeled event [condition] / action.',
        how: ['Start at the <b>black dot</b>: the initial state.', 'Read each <b>transition</b> as <code>event [guard] / effect</code>. All three parts are optional.', 'Look inside states for <b>entry</b>, <b>exit</b> and <b>do</b> behaviors.', 'Notice what is <b>missing</b>: an event with no transition from a state is ignored or forbidden there.', 'Follow arrows to the <b>final state</b> (bull\u2019s-eye), if there is one.'],
        principles: ['Lifecycles', 'Business rules', 'Protocols and connections', 'UI states']
      },
      notation: [
        ['State', 'rounded rectangle', 'a situation of the object'],
        ['Initial pseudostate', 'black dot', 'where it starts'],
        ['Final state', 'bull\u2019s-eye', 'it has finished'],
        ['Transition', '<code>event [guard] / effect</code>', 'allowed change'],
        ['Internal behavior', '<code>entry /</code>, <code>exit /</code>, <code>do /</code>', 'runs on entering, leaving, while in the state'],
        ['Composite state', 'state containing states', 'sub-states share outer transitions'],
        ['Choice', 'diamond', 'dynamic branch on guards'],
        ['History', 'circled <b>H</b>', 'return to the last active sub-state'],
        ['Orthogonal regions', 'state split by dashed lines', 'independent parts active at the same time']
      ],
      exampleTitle: 'The life of an order',
      mapping: [
        ['States', 'public enum OrderState { Draft, Placed, Paid, Shipped, Delivered, Cancelled }'],
        ['Transition with guard', 'State = State == OrderState.Draft && _lines.Count > 0 ? OrderState.Placed : throw ...;'],
        ['Transition with effect', 'if (State == OrderState.Paid) payments.Refund(this);'],
        ['Forbidden event', 'throw new InvalidOperationException($"Ship not allowed in {State}");'],
        ['Library', '// Stateless: machine.Configure(Draft).Permit(Trigger.Place, Placed);']
      ],
      mistakes: ['<b>Confusing it with an activity diagram.</b> Activity boxes are steps that finish; states are situations that last until an event arrives.', '<b>Actions as states.</b> "Sending email" is an activity; "Waiting for confirmation" is a state.', '<b>Unlabeled transitions.</b> Every arrow (except completion transitions) needs a trigger.', '<b>Forgetting forbidden events.</b> Decide and document what happens when an event arrives in the wrong state.'],
      whenUse: ['An entity has a status with rules about allowed changes.', 'A component reacts to events differently over time (connections, circuit breakers, UI).', 'You want to test every allowed and forbidden transition.'],
      whenNot: ['The object has only one or two states.', 'You describe a process across several objects: use an activity or sequence diagram.'],
      dotnet: ['The <b>State</b> pattern implements a state machine with one class per state.', '<b>Stateless</b> (NuGet) builds state machines from a fluent configuration and can export them as diagrams.', 'Polly\u2019s circuit breaker is a state machine: Closed, Open, Half-open.', 'Mermaid <code>stateDiagram-v2</code> and PlantUML draw them from text.'],
      history: '<p>David Harel introduced statecharts in 1987 (<em>Statecharts: A Visual Formalism for Complex Systems</em>), extending finite state machines with hierarchy, concurrency and broadcast. UML adopted them almost unchanged.</p>',
      seenIn: [['state', 'The State pattern turns each state of this diagram into a class.'], ['circuit-breaker', 'Closed, Open and Half-open are states with timed transitions.'], ['saga-orchestration', 'A saga\u2019s progress is a state machine.']],
      related: ['uml-activity', 'uml-timing', 'uml-class']
    },
    build: {
      intro: '<p>Draw the lifecycle of an order and see how each transition becomes a guarded method in C#.</p>',
      w: 790, h: 360, svg: ord, code,
      steps: [
        { t: '<p><b>The initial state.</b> A new order is a Draft.</p>', tags: ['init', 'draft'] },
        { t: '<p><b>A transition with a guard.</b> <code>Place()</code> moves to Placed, but only if the order has lines.</p>', tags: ['place'] },
        { t: '<p><b>An event from outside.</b> The payment provider reports success.</p>', tags: ['pay'] },
        { t: '<p><b>The happy path continues</b> to Shipped and Delivered.</p>', tags: ['ship', 'deliver'] },
        { t: '<p><b>The same event from different states.</b> <code>Cancel()</code> is allowed while Placed\u2026</p>', tags: ['cancel1'] },
        { t: '<p><b>\u2026and while Paid, with an effect:</b> refund the payment first.</p>', tags: ['cancel2'] },
        { t: '<p><b>Final states.</b> Delivered and Cancelled orders don\u2019t change any more.</p>', tags: [] },
        { t: '<p><b>What is not drawn is forbidden.</b> The code turns every missing arrow into an exception.</p>', tags: ['invalid'] }
      ]
    },
    quiz: [
      { q: 'How is a transition label structured?', options: ['state / event [effect]', 'event [guard] / effect', '[effect] event / guard', 'guard : event / state'], answer: 1, explain: 'Trigger, optional guard in brackets, optional effect after a slash.' },
      { q: 'What does "entry / StartTimer()" inside a state mean?', options: ['StartTimer runs every time the state is entered', 'StartTimer runs once, when the object is created', 'StartTimer runs when the state is left', 'StartTimer runs while the state is active, in a loop'], answer: 0, explain: 'entry behavior runs on every entry.' },
      { q: 'Which is a good state name?', options: ['SendEmail', 'Waiting for payment', 'Calculate the order total', 'Click'], answer: 1, explain: 'States are situations that last; actions are activities.' },
      { q: 'Which design pattern implements a state machine with one class per state?', options: ['Strategy', 'State', 'Builder', 'Proxy'], answer: 1, explain: 'The State pattern.' },
      { q: 'Who invented statecharts, the basis of UML state machines?', options: ['David Harel', 'Grady Booch', 'Martin Fowler', 'Kent Beck'], answer: 0, explain: 'Harel, 1987.' }
    ]
  });
})();
