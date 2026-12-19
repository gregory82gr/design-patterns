(function () {
  const { S, G, initial, final, diamond, bar, line, poly, lifeline, msg, note, T } = DPS.uk;
  const ref = (k, x, y, w, hh, name) => `<g data-k="${k}"><rect class="ffrag" x="${x}" y="${y}" width="${w}" height="${hh}"/>` +
    `<path class="fframe-tab" d="M${x},${y} h36 v11 l-7,8 H${x} z"/>` + T(x + 7, y + 14, 'ref', { cls: 'fsm fbold', a: 'start' }) + T(x + w / 2, y + hh / 2 + 9, name, { cls: 'fbold' }) + '</g>';
  const sd = (k, x, y, w, hh, name, inner) => `<g data-k="${k}"><rect class="ffrag" x="${x}" y="${y}" width="${w}" height="${hh}"/>` +
    `<path class="fframe-tab" d="M${x},${y} h${name.length * 6.6 + 30} v11 l-7,8 H${x} z"/>` + T(x + 7, y + 14, 'sd ' + name, { cls: 'fsm fbold', a: 'start' }) + inner + '</g>';

  const anatomy =
    initial('initial', 220, 20) + line(220, 28, 220, 46) +
    ref('ref', 130, 46, 180, 50, 'Sign in') + line(220, 96, 220, 118) +
    diamond('decision', 220, 132) +
    G('guards', poly([[206, 132], [90, 132], [90, 168]], { label: '[cart empty]', lx: 150, ly: 124 }) + poly([[234, 132], [400, 132], [400, 160]], { label: '[has items]', lx: 320, ly: 124 })) +
    ref(null, 20, 168, 140, 46, 'Browse') +
    sd('inline', 300, 160, 230, 120, 'Review cart', lifeline(null, 350, 186, 272, ':User', { w: 64 }) + lifeline(null, 480, 186, 272, ':Cart', { w: 64 }) + msg(null, 350, 474, 236, 'Update(qty)') + msg(null, 474, 350, 258, 'total', { kind: 'reply' })) +
    poly([[90, 214], [90, 320], [206, 320]]) + poly([[415, 280], [415, 320], [234, 320]]) + diamond('merge', 220, 320) +
    line(220, 334, 220, 356) + ref(null, 130, 356, 180, 46, 'Checkout') + line(220, 402, 220, 420) + final('final', 220, 432) +
    G('flow', T(560, 60, 'An activity diagram whose nodes', { cls: 'fsm', a: 'start' }) + T(560, 76, 'are whole interactions.', { cls: 'fsm', a: 'start' }));

  const ex = [
    S(0, initial('start', 400, 20) + line(400, 28, 400, 44)),
    S(1, ref('auth', 300, 44, 200, 46, 'Authenticate') + line(400, 90, 400, 112) + diamond('guest', 400, 126)),
    S(2, G('g1', poly([[386, 126], [180, 126], [180, 160]], { label: '[guest]', lx: 280, ly: 118 })) + ref('create', 80, 160, 200, 46, 'Create guest account') +
      G('g2', poly([[414, 126], [620, 126], [620, 236], [414, 236]], { label: '[member]', lx: 520, ly: 118 })) + poly([[180, 206], [180, 236], [386, 236]]) + diamond('merge', 400, 236)),
    S(3, line(400, 250, 400, 272) + ref('place', 300, 272, 200, 46, 'Place order') + G('seqlink', T(510, 300, '\u2192 the sequence diagram', { cls: 'fsm flab', a: 'start' }))),
    S(4, line(400, 318, 400, 340) + bar('fork', 230, 340, 340, 6) + line(300, 346, 300, 366) + line(500, 346, 500, 366) +
      ref('confirm', 200, 366, 200, 46, 'Send confirmation') + ref('notify', 410, 366, 200, 46, 'Notify warehouse')),
    S(5, line(300, 412, 300, 432) + line(500, 412, 500, 432) + bar('join', 230, 432, 340, 6) + line(400, 438, 400, 456) + final('end', 400, 468)),
    S(6, note('why', 620, 300, 170, 'Each ref box is its\nown sequence diagram.\nThis one is the map.'))
  ].join('');
  const code = `
public async Task<IResult> CheckoutAsync(HttpContext http, Cart cart) // @start
{
    var user = await auth.AuthenticateAsync(http); // @auth
    if (user.IsGuest) // @guest,g1,g2
        user = await accounts.CreateGuestAsync(cart.Email); // @create
    // both paths continue here // @merge

    var id = await orders.PlaceOrderAsync(cart); // @place,seqlink

    await Task.WhenAll( // @fork
        email.SendConfirmationAsync(id), // @confirm
        warehouse.NotifyAsync(id)); // @notify,join
    return Results.Created($"/orders/{id}", id); // @end
}`;

  DPS.figures['uml-interaction-overview'] = [
    { title: 'Interactions as nodes of a flow', w: 780, h: 450, svg: anatomy,
      caption: 'An interaction overview diagram uses activity diagram notation, but each node is a reference to an interaction or a small inline one.',
      parts: {
        initial: ['Initial node', 'Where the overall scenario starts.'],
        ref: ['Interaction use', 'A <code>ref</code> frame names another interaction (usually a sequence diagram) drawn elsewhere. Click through in a tool.'],
        decision: ['Decision', 'Exactly as in activity diagrams, with guards on the branches.'],
        guards: ['Guards', '<code>[cart empty]</code> and <code>[has items]</code> choose the next interaction.'],
        inline: ['Inline interaction', 'A small <code>sd</code> frame drawn in place, when the interaction is short.'],
        merge: ['Merge', 'The paths come together again.'],
        final: ['Final node', 'The overall scenario ends.'],
        flow: ['Idea', 'Flow between interactions, detail inside them.']
      } }
  ];
  DPS.figures['uml-interaction-overview:example'] = [
    { title: 'The checkout journey', w: 800, h: 490, svg: ex.replace(/data-s="\d+"/g, ''),
      caption: 'The overview fits on one screen; each ref box links to a detailed diagram, such as the checkout sequence diagram on the Sequence page.',
      parts: {
        start: ['Start', 'The customer clicks "Checkout".'], auth: 'Interaction: authenticate the user.', guest: ['Decision', 'Is the user a guest?'],
        g1: ['[guest]', 'Guests need an account first.'], create: 'Interaction: create a guest account.', g2: ['[member]', 'Members skip that step.'], merge: ['Merge', 'Both paths continue.'],
        place: 'Interaction: place the order. Its details are the <a href="#/uml/uml-sequence">sequence diagram</a>.', seqlink: ['Link', 'Each ref is a separate, detailed diagram.'],
        fork: ['Fork', 'Two interactions in parallel.'], confirm: 'Interaction: send the confirmation email.', notify: 'Interaction: notify the warehouse.',
        join: ['Join', 'Wait for both.'], end: ['End', 'The journey ends.'], why: ['Note', 'The overview is the table of contents for a set of sequence diagrams.']
      } }
  ];

  DPS.registerPattern({
    id: 'uml-interaction-overview', kind: 'diagram', name: 'Interaction Overview Diagram', section: 'uml', category: 'Interaction',
    tagline: 'An activity diagram whose nodes are whole interactions: the big picture of a scenario.',
    learn: {
      intro: {
        text: `<p>When a scenario has too many branches for one sequence diagram, split it. An <strong>interaction overview diagram</strong> keeps the pieces together: it is an activity diagram (initial node, decisions, forks, final node) whose nodes are <strong>interactions</strong>, either references to other diagrams (<code>ref</code>) or small inline sequence diagrams.</p>
<p>It is the least known of the four interaction diagrams, but the idea is everywhere: a user journey map with links to detailed flows, or the top-level method that calls one service after another. Use it as a <em>table of contents</em> for a set of sequence diagrams.</p>`,
        idea: 'Activity-diagram flow between boxes; each box is a whole interaction with its own detailed diagram.',
        how: ['Follow the flow from the <b>initial node</b> as in an activity diagram.', 'Each <b>ref</b> frame stands for a separate interaction: open it for the details.', 'Small <b>sd</b> frames are inline interactions.', 'Decisions, merges, forks and joins work exactly as in activity diagrams.'],
        principles: ['User journeys', 'Splitting big scenarios', 'Navigation between diagrams', 'Top-level orchestration']
      },
      notation: [
        ['Interaction use', '<code>ref</code> frame with a name', 'another interaction, drawn elsewhere'],
        ['Inline interaction', '<code>sd</code> frame with lifelines', 'a small interaction drawn in place'],
        ['Initial / final node', 'black dot / bull\u2019s-eye', 'start / end'],
        ['Decision / merge', 'diamond', 'choose / rejoin'],
        ['Fork / join', 'thick bar', 'parallel interactions'],
        ['Lifelines list', '<code>lifelines :A, :B</code> in the header', 'which participants appear']
      ],
      exampleTitle: 'The checkout journey',
      mapping: [
        ['<code>ref Authenticate</code>', 'var user = await auth.AuthenticateAsync(http);'],
        ['Decision <code>[guest]</code>', 'if (user.IsGuest) user = await accounts.CreateGuestAsync(cart.Email);'],
        ['Fork of two refs', 'await Task.WhenAll(email.SendConfirmationAsync(id), warehouse.NotifyAsync(id));']
      ],
      mistakes: ['<b>Putting all the detail in the overview.</b> Keep each node small; the detail lives in the referenced diagrams.', '<b>References to nothing.</b> Every ref should name a diagram that exists.', '<b>Using it where one sequence diagram fits.</b> It adds value only when the scenario is too big for one page.'],
      whenUse: ['A use case has many steps and branches, each worth its own sequence diagram.', 'You document a user journey across several services.', 'You need a map that links detailed diagrams together.'],
      whenNot: ['The scenario fits in one sequence diagram.', 'There are no interactions to reference, only steps: use an activity diagram.'],
      dotnet: ['The top-level application service (or an orchestrating saga) often reads like an interaction overview: one call per referenced interaction.', 'Documentation tools like Structurizr, PlantUML with hyperlinks, or a wiki page with linked Mermaid diagrams provide the click-through.'],
      seenIn: [['saga-orchestration', 'Each saga step is an interaction; the orchestrator\u2019s flow is the overview.'], ['facade', 'The facade method calls several subsystem interactions in order.']],
      related: ['uml-activity', 'uml-sequence', 'uml-usecase']
    },
    build: {
      intro: '<p>Draw the checkout journey as an overview of interactions and see the orchestrating method that matches it.</p>',
      w: 800, h: 490, svg: ex, code,
      steps: [
        { t: '<p><b>Start</b> with an initial node.</p>', tags: ['start'] },
        { t: '<p><b>The first interaction</b> as a <code>ref</code> box, followed by a decision.</p>', tags: ['auth', 'guest'] },
        { t: '<p><b>Two branches</b>: guests create an account first; members go straight on. A merge joins them.</p>', tags: ['g1', 'create', 'g2', 'merge'] },
        { t: '<p><b>The main interaction</b>, whose details are a full sequence diagram.</p>', tags: ['place'] },
        { t: '<p><b>A fork</b>: two interactions run in parallel.</p>', tags: ['fork', 'confirm', 'notify'] },
        { t: '<p><b>Join and finish.</b></p>', tags: ['join', 'end'] },
        { t: '<p><b>Use it as a map.</b> Each box opens its own diagram.</p>', tags: [] }
      ]
    },
    quiz: [
      { q: 'Which notation does an interaction overview diagram borrow for its flow?', options: ['Class diagram', 'Activity diagram', 'Deployment diagram', 'Use case diagram'], answer: 1, explain: 'Initial node, decisions, forks and final node come from activity diagrams.' },
      { q: 'What does a "ref" frame mean?', options: ['A reference to an interaction drawn elsewhere', 'A reference to a shared database table', 'A C# ref parameter passed between nodes', 'A required interface of a component'], answer: 0, explain: 'It is an interaction use.' },
      { q: 'When is it most useful?', options: ['When one scenario is too big for one sequence diagram', 'When you need to show the classes and their fields', 'When you need exact timings of state changes', 'When the scenario has only one message'], answer: 0, explain: 'It ties several interactions together.' }
    ]
  });
})();
