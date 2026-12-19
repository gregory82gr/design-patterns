(function () {
  const { S, G, initial, final, flowFinal, diamond, bar, action, line, poly, note, T } = DPS.uk;
  const obj = (k, x, y, w, hh, name) => `<g data-k="${k}"><rect class="fs c-amber" x="${x}" y="${y}" width="${w}" height="${hh}" rx="0"/>` + T(x + w / 2, y + hh / 2 + 5, name, { cls: 'fbold' }) + '</g>';

  const anatomy =
    initial('initial', 300, 22) + G('flow', line(300, 30, 300, 50)) +
    action('action', 230, 50, 140, 40, 'Receive order') + line(300, 90, 300, 111) +
    diamond('decision', 300, 125) +
    G('guard', line(300, 139, 300, 170, { label: '[in stock]', lx: 308, ly: 158, la: 'start' }) + line(314, 125, 520, 125, { label: '[out of stock]', lx: 410, ly: 117 })) +
    bar('fork', 190, 170, 220, 6) + line(250, 176, 250, 200) + line(350, 176, 350, 200) +
    action(null, 180, 200, 140, 40, 'Charge card') + action(null, 330, 200, 120, 40, 'Pack items') +
    line(250, 240, 250, 264) + line(390, 240, 390, 264) + bar('join', 190, 264, 220, 6) +
    line(300, 270, 300, 296) + action(null, 230, 296, 140, 40, 'Ship') + line(300, 336, 300, 360) + final('final', 300, 372) +
    action(null, 520, 105, 160, 40, 'Notify customer') + line(600, 145, 600, 178) + flowFinal('flowfinal', 600, 190) +
    obj('object', 40, 202, 110, 36, 'Invoice') + G('objflow', line(180, 220, 150, 220, { end: 'open' }));

  const L = { c: 0, s: 240, w: 520 };
  const lanes = (k, x, w, name) => `<g data-k="${k}"><rect class="flane" x="${x}" y="0" width="${w}" height="540"/><rect class="flane-head" x="${x}" y="0" width="${w}" height="30"/>` + T(x + w / 2, 20, name, { cls: 'fbold' }) + '</g>';
  const ful = [
    S(0, lanes('lane-c', 0, 240, 'Customer') + lanes('lane-s', 240, 280, 'Shop') + lanes('lane-w', 520, 280, 'Warehouse')),
    S(1, initial('start', 120, 50) + line(120, 58, 120, 74) + action('place', 55, 74, 130, 38, 'Place order') + G('f1', poly([[185, 93], [380, 93], [380, 130]]))),
    S(2, action('check', 310, 130, 140, 38, 'Check stock') + line(380, 168, 380, 196) + diamond('decision', 380, 210)),
    S(3, G('no', poly([[366, 210], [120, 210], [120, 232]], { label: '[no]', lx: 300, ly: 202 })) + action('cancel', 40, 232, 160, 38, 'Get cancellation') + line(120, 270, 120, 290) + flowFinal('end1', 120, 302)),
    S(4, G('yes', line(380, 224, 380, 262, { label: '[yes]', lx: 388, ly: 248, la: 'start' })) + bar('fork', 300, 262, 410, 6) +
      line(380, 268, 380, 290) + line(665, 268, 665, 290) + action('charge', 310, 290, 140, 38, 'Charge payment') + action('pack', 590, 290, 150, 38, 'Pick and pack')),
    S(5, line(380, 328, 380, 356) + line(665, 328, 665, 356) + bar('join', 300, 356, 410, 6)),
    S(6, line(665, 362, 665, 386) + action('ship', 590, 386, 150, 38, 'Ship parcel')),
    S(7, G('f2', poly([[590, 405], [120, 405], [120, 440]])) + action('receive', 45, 440, 150, 38, 'Receive parcel') + line(120, 478, 120, 500) + final('end2', 120, 512))
  ].join('');
  const code = `
public async Task FulfillAsync(Order order) // @start,place
{
    var inStock = await stock.IsAvailableAsync(order); // @check
    if (!inStock) // @decision,no
    {
        await email.SendCancellationAsync(order); // @cancel
        return; // @end1
    }

    await Task.WhenAll( // @yes,fork
        payments.ChargeAsync(order), // @charge
        warehouse.PickAndPackAsync(order)); // @pack
    // both tasks finished here: the join // @join

    await warehouse.ShipAsync(order); // @ship
    // ...the customer receives the parcel // @receive,end2
}`;

  DPS.figures['uml-activity'] = [
    { title: 'Actions, decisions and parallel flows', w: 780, h: 392, svg: anatomy,
      caption: 'Activity diagrams are flowcharts with precise semantics, including parallel work. Imagine a token traveling along the arrows.',
      parts: {
        initial: ['Initial node', 'A black dot: where the flow starts.'],
        flow: ['Control flow', 'An arrow from one node to the next: when the first finishes, the next can start.'],
        action: ['Action', 'A rounded rectangle: one step of work.'],
        decision: ['Decision', 'A diamond with one incoming and several outgoing flows. Exactly one guard must be true. The same shape with several incoming flows is a <b>merge</b>.'],
        guard: ['Guards', 'Conditions in square brackets on the outgoing flows: <code>[in stock]</code>, <code>[out of stock]</code>.'],
        fork: ['Fork', 'A thick bar with one flow in and several out: the branches run in parallel.'],
        join: ['Join', 'A thick bar with several flows in and one out: wait until all branches have finished.'],
        final: ['Activity final', 'A bull\u2019s-eye: the whole activity ends (all branches stop).'],
        flowfinal: ['Flow final', 'A circle with an X: only this branch ends; the rest of the activity continues.'],
        object: ['Object node', 'A rectangle for data that flows between actions (an invoice, a file, a message).'],
        objflow: ['Object flow', 'An arrow from an action to an object node: the action produces it.']
      } }
  ];
  DPS.figures['uml-activity:example'] = [
    { title: 'Order fulfillment across three departments', w: 800, h: 540, svg: ful.replace(/data-s="\d+"/g, ''),
      caption: 'Swimlanes (partitions) show who does each action. Parallel work between departments is a fork and a join.',
      parts: {
        'lane-c': ['Customer lane', 'A partition (swimlane): actions done by the customer.'], 'lane-s': ['Shop lane', 'Actions done by the shop system.'], 'lane-w': ['Warehouse lane', 'Actions done by the warehouse.'],
        start: ['Start', 'Initial node.'], place: 'The customer places an order.', f1: ['Flow across lanes', 'Control passes from the customer to the shop.'],
        check: 'The shop checks stock.', decision: ['Decision', 'In stock or not?'],
        no: ['[no]', 'The out-of-stock branch.'], cancel: 'The customer gets a cancellation.', end1: ['Flow final', 'This branch ends.'],
        yes: ['[yes]', 'The in-stock branch.'], fork: ['Fork', 'Charging and packing start in parallel, in different departments.'],
        charge: 'The shop charges the payment.', pack: 'The warehouse picks and packs.',
        join: ['Join', 'Shipping starts only when both are done.'], ship: 'The warehouse ships.', f2: ['Flow', 'The parcel reaches the customer.'],
        receive: 'The customer receives the parcel.', end2: ['Activity final', 'The activity ends.']
      } }
  ];

  DPS.registerPattern({
    id: 'uml-activity', kind: 'diagram', name: 'Activity Diagram', section: 'uml', category: 'Behavioral',
    tagline: 'A workflow or algorithm as actions, decisions and parallel branches.',
    learn: {
      intro: {
        text: `<p>An <strong>activity diagram</strong> shows a flow of work: a business process, the steps of a use case, or the logic of an algorithm. It looks like a flowchart, but it has precise rules (UML 2 defines them as a <em>token game</em>, like Petri nets) and it can show things a flowchart cannot: <strong>parallel branches</strong> with fork and join, <strong>swimlanes</strong> for who does what, and <strong>object flows</strong> for data passed between steps.</p>
<p>Business analysts use it to describe processes; developers use it for workflows, background jobs and complex methods. It is also the basis of BPMN, the notation many workflow engines use.</p>`,
        idea: 'Follow a token from the black dot: rounded boxes are work, diamonds are choices, thick bars split and join parallel work.',
        how: ['Start at the <b>initial node</b> and follow the arrows.', 'At a <b>decision</b>, read the guards and take the one that is true. A diamond with several inputs is a <b>merge</b>.', 'At a <b>fork</b>, all outgoing branches run; at a <b>join</b>, wait until all have arrived.', 'Use <b>swimlanes</b> to see who does each action, and note where the flow crosses from one lane to another (hand-offs).', 'The <b>activity final</b> ends everything; a <b>flow final</b> ends one branch.'],
        principles: ['Business processes', 'Workflows and jobs', 'Algorithms', 'Use case scenarios']
      },
      notation: [
        ['Initial node', 'black dot', 'start'],
        ['Action', 'rounded rectangle', 'a step of work'],
        ['Control flow', 'arrow', 'order of steps'],
        ['Decision / merge', 'diamond', 'choose one path / bring paths together'],
        ['Guard', '<code>[condition]</code> on a flow', 'when the flow can be taken'],
        ['Fork / join', 'thick bar', 'start parallel branches / wait for all'],
        ['Activity final', 'bull\u2019s-eye', 'the whole activity ends'],
        ['Flow final', 'circle with X', 'one branch ends'],
        ['Partition', 'swimlane', 'who performs the actions'],
        ['Object node', 'rectangle', 'data flowing between actions'],
        ['Signal send / receive', 'arrow-shaped pentagon / notched box', 'send or wait for an event']
      ],
      exampleTitle: 'Order fulfillment across three departments',
      mapping: [
        ['Action', 'await warehouse.ShipAsync(order);'],
        ['Decision with guards', 'if (!inStock) { ... } else { ... }'],
        ['Fork + join', 'await Task.WhenAll(payments.ChargeAsync(order), warehouse.PickAndPackAsync(order));'],
        ['Flow final on a branch', 'return; // this path ends early'],
        ['Loop (decision back to an earlier action)', 'while (!done) { ... }']
      ],
      mistakes: ['<b>Decisions without guards</b> or with guards that overlap. Exactly one outgoing flow must be possible.', '<b>A join with no matching fork</b>, or a fork whose branches never join: the activity can deadlock or never end.', '<b>Mixing decision and merge</b> in one diamond: use one diamond to split, another to bring paths together.', '<b>Every line of code as an action.</b> Actions should be meaningful steps.'],
      whenUse: ['You describe a business process with several roles.', 'A job or workflow has parallel steps and hand-offs.', 'You explain the steps of a use case with its alternatives.'],
      whenNot: ['The interesting part is which objects talk to each other: use a sequence diagram.', 'The behavior depends mainly on an object\u2019s current state: use a state machine.'],
      dotnet: ['<code>Task.WhenAll</code> is a fork and join; <code>Parallel.ForEachAsync</code> is a fork over many items.', 'Workflow engines such as Elsa Workflows, Azure Durable Functions and Logic Apps run activity-style diagrams.', 'Mermaid <code>flowchart</code> and PlantUML <code>activity</code> (new syntax) draw them from text.'],
      seenIn: [['saga-orchestration', 'The orchestrator\u2019s steps and compensations form an activity.'], ['template-method', 'The template method is a fixed activity with replaceable actions.'], ['retry', 'A decision loops back to the call until the attempts run out.']],
      related: ['uml-state', 'uml-interaction-overview', 'uml-usecase']
    },
    build: {
      intro: '<p>Draw an order fulfillment process with swimlanes, and compare it with an async C# method that does the same thing.</p>',
      w: 800, h: 540, svg: ful, code,
      steps: [
        { t: '<p><b>Swimlanes first.</b> Three partitions: who does what.</p>', tags: [] },
        { t: '<p><b>Start and the first action.</b> The customer places an order; the flow then crosses into the shop\u2019s lane.</p>', tags: ['place'] },
        { t: '<p><b>An action and a decision.</b> The shop checks stock; the diamond splits the flow.</p>', tags: ['check', 'decision'] },
        { t: '<p><b>The [no] branch</b> ends with a flow final: only this path stops.</p>', tags: ['no', 'cancel', 'end1'] },
        { t: '<p><b>The [yes] branch forks.</b> Charging and packing run in parallel, in two lanes.</p>', tags: ['yes', 'fork', 'charge', 'pack'] },
        { t: '<p><b>A join</b> waits for both branches.</p>', tags: ['join'] },
        { t: '<p><b>Continue</b> with shipping.</p>', tags: ['ship'] },
        { t: '<p><b>Finish</b> in the customer\u2019s lane. The activity final ends the whole process.</p>', tags: ['receive', 'end2'] }
      ]
    },
    quiz: [
      { q: 'What does a thick black bar with one input and several outputs mean?', options: ['A decision: one output is taken', 'A fork: the outputs run in parallel', 'A merge of alternative flows', 'A join: wait for all outputs'], answer: 1, explain: 'Fork starts parallel branches; a join waits for them.' },
      { q: 'Which C# construct is closest to a fork followed by a join?', options: ['if / else if / else with two branches', 'await Task.WhenAll(a, b)', 'a foreach loop', 'try / finally'], answer: 1, explain: 'Both tasks run, and execution continues only when both are done.' },
      { q: 'What is the difference between an activity final and a flow final?', options: ['Flow final ends all flows; activity final ends one', 'Activity final ends all flows; flow final ends one', 'They are synonyms in UML 2.5', 'Activity final is used only in sub-activities'], answer: 1, explain: 'Bull\u2019s-eye ends the activity; circle with X ends one flow.' },
      { q: 'What are swimlanes (partitions) for?', options: ['Showing which actions run in parallel', 'Showing who performs each action', 'Grouping actions into loops', 'Showing the data passed between actions'], answer: 1, explain: 'They group actions by responsible actor or component.' },
      { q: 'Where do guards go?', options: ['On a decision\'s outgoing flows, in brackets', 'Inside the action that is conditional', 'On the incoming flow of a merge', 'In a note attached to the decision'], answer: 0, explain: '[condition] labels choose the path.' }
    ]
  });
})();
