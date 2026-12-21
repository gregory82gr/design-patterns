(function () {
  const { S, G, note, T } = DPS.uk;
  /* Timeline helpers: a row with state names on the left, time on x. */
  const row = (k, x, y, w, hh, name, states) => {
    let s = `<g data-k="${k}"><rect class="flane" x="${x}" y="${y}" width="${w}" height="${hh}"/>` + `<rect class="flane-head" x="${x}" y="${y}" width="110" height="${hh}"/>` +
      T(x + 55, y + hh / 2 + 5, name, { cls: 'fbold fsm' }) + '</g>';
    states.forEach((st, i) => { s += T(x + 124, y + 22 + i * ((hh - 24) / (states.length - 1 || 1)), st, { cls: 'fsm', a: 'start' }); });
    return s;
  };
  const lvl = (y, hh, n, i) => y + 18 + i * ((hh - 24) / (n - 1 || 1));
  const wave = (k, pts) => `<polyline${k ? ` data-k="${k}"` : ''} class="fwave" points="${pts.map(p => p.join(',')).join(' ')}" fill="none"/>`;
  const ruler = (x0, y, x1, ticks, unit) => {
    let s = `<line class="fu" x1="${x0}" y1="${y}" x2="${x1}" y2="${y}"/>`;
    ticks.forEach(([x, t]) => { s += `<line class="fu" x1="${x}" y1="${y}" x2="${x}" y2="${y + 6}"/>` + T(x, y + 20, t, { cls: 'fsm fmuted' }); });
    return s + T(x1, y + 36, unit, { cls: 'fsm fmuted', a: 'end' });
  };
  const span = (k, x1, x2, y, label) => `<g data-k="${k}"><line class="fu" x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" marker-start="url(#@open)" marker-end="url(#@open)"/>` +
    `<line class="fu" x1="${x1}" y1="${y - 6}" x2="${x1}" y2="${y + 6}"/><line class="fu" x1="${x2}" y1="${y - 6}" x2="${x2}" y2="${y + 6}"/>` + T((x1 + x2) / 2, y - 6, label, { cls: 'fsm fbold' }) + '</g>';

  // anatomy: traffic light + button, 0..60 s mapped to x 250..760
  const X = t => 250 + t * 8.5;
  const L1 = { y: 20, h: 110 }, L2 = { y: 150, h: 70 };
  const anatomy =
    row('lifeline', 10, L1.y, 770, L1.h, ':TrafficLight', ['Green', 'Yellow', 'Red']) +
    row('lifeline2', 10, L2.y, 770, L2.h, ':Button', ['Pressed', 'Idle']) +
    wave('states', [[X(0), lvl(L1.y, L1.h, 3, 2)], [X(10), lvl(L1.y, L1.h, 3, 2)], [X(10), lvl(L1.y, L1.h, 3, 0)], [X(32), lvl(L1.y, L1.h, 3, 0)], [X(32), lvl(L1.y, L1.h, 3, 1)], [X(37), lvl(L1.y, L1.h, 3, 1)], [X(37), lvl(L1.y, L1.h, 3, 2)], [X(60), lvl(L1.y, L1.h, 3, 2)]]) +
    wave('btn', [[X(0), lvl(L2.y, L2.h, 2, 1)], [X(26), lvl(L2.y, L2.h, 2, 1)], [X(26), lvl(L2.y, L2.h, 2, 0)], [X(30), lvl(L2.y, L2.h, 2, 0)], [X(30), lvl(L2.y, L2.h, 2, 1)], [X(60), lvl(L2.y, L2.h, 2, 1)]]) +
    G('message', `<line class="fu" x1="${X(27)}" y1="${lvl(L2.y, L2.h, 2, 0)}" x2="${X(32)}" y2="${lvl(L1.y, L1.h, 3, 0) + 2}" marker-end="url(#@open)"/>` + T(X(25), 146, 'request', { cls: 'fsm', a: 'end' })) +
    span('duration', X(32), X(37), 112, '{5 s}') +
    G('change', `<circle class="fball" cx="${X(10)}" cy="${lvl(L1.y, L1.h, 3, 1)}" r="5"/>` + T(X(10) + 8, lvl(L1.y, L1.h, 3, 1) + 4, 'state change', { cls: 'fsm', a: 'start' })) +
    G('tconst', `<line class="fu fdash" x1="${X(26)}" y1="20" x2="${X(26)}" y2="240"/>` + T(X(26), 256, 't = 26', { cls: 'fsm fbold' })) +
    G('ruler', ruler(X(0), 270, X(60), [0, 10, 20, 30, 40, 50, 60].map(t => [X(t), String(t)]), 'seconds'));

  // example: circuit breaker, 0..60 s → x 250..760
  const B = { y: 20, h: 120 }, P = { y: 160, h: 70 }, C = { y: 250, h: 70 };
  const cb = [
    S(0, row('breaker', 10, B.y, 770, B.h, ':CircuitBreaker', ['Closed', 'Half-open', 'Open']) + row('api', 10, P.y, 770, P.h, ':PaymentApi', ['Healthy', 'Failing']) + row('calls', 10, C.y, 770, C.h, 'Calls', ['ok', 'failed']) +
      ruler(X(0), 340, X(60), [0, 10, 20, 30, 40, 50, 60].map(t => [X(t), String(t)]), 'seconds')),
    S(1, wave('apiw', [[X(0), lvl(P.y, P.h, 2, 0)], [X(3), lvl(P.y, P.h, 2, 0)], [X(3), lvl(P.y, P.h, 2, 1)], [X(38), lvl(P.y, P.h, 2, 1)], [X(38), lvl(P.y, P.h, 2, 0)], [X(60), lvl(P.y, P.h, 2, 0)]])),
    S(2, G('fails', [4, 7, 10].map(t => `<circle class="ffail" cx="${X(t)}" cy="${lvl(C.y, C.h, 2, 1)}" r="6"/>`).join('') + `<circle class="fok" cx="${X(1.5)}" cy="${lvl(C.y, C.h, 2, 0)}" r="6"/>`) +
      wave('closed', [[X(0), lvl(B.y, B.h, 3, 0)], [X(10), lvl(B.y, B.h, 3, 0)]])),
    S(3, wave('open', [[X(10), lvl(B.y, B.h, 3, 0)], [X(10), lvl(B.y, B.h, 3, 2)], [X(40), lvl(B.y, B.h, 3, 2)]]) + G('rejected', [15, 22, 30].map(t => `<circle class="frej" cx="${X(t)}" cy="${lvl(C.y, C.h, 2, 1)}" r="6"/>`).join('') + T(X(22), lvl(C.y, C.h, 2, 1) + 22, 'rejected at once', { cls: 'fsm fmuted' }))),
    S(4, span('dur', X(10), X(40), B.y + B.h - 6, '{BreakDuration = 30 s}')),
    S(5, wave('half', [[X(40), lvl(B.y, B.h, 3, 2)], [X(40), lvl(B.y, B.h, 3, 1)], [X(42), lvl(B.y, B.h, 3, 1)]]) + G('trial', `<circle class="fok" cx="${X(41)}" cy="${lvl(C.y, C.h, 2, 0)}" r="6"/>` + T(X(41), lvl(C.y, C.h, 2, 0) + 22, 'trial call ok', { cls: 'fsm' }))),
    S(6, wave('closed2', [[X(42), lvl(B.y, B.h, 3, 1)], [X(42), lvl(B.y, B.h, 3, 0)], [X(60), lvl(B.y, B.h, 3, 0)]]) + G('oks', [46, 52, 57].map(t => `<circle class="fok" cx="${X(t)}" cy="${lvl(C.y, C.h, 2, 0)}" r="6"/>`).join('')) +
      G('timeout', T(X(52), lvl(C.y, C.h, 2, 1) + 2, '{each call \u2264 2 s}', { cls: 'fsm fbold' })))
  ].join('');
  const code = `
builder.Services.AddResiliencePipeline("payments", pipeline => pipeline // @breaker
    .AddCircuitBreaker(new CircuitBreakerStrategyOptions // @breaker
    {
        FailureRatio = 0.5,                         // open when half fail... // @closed,fails
        MinimumThroughput = 3,                      // ...out of at least 3 calls // @closed,fails
        SamplingDuration = TimeSpan.FromSeconds(10), // @closed
        BreakDuration = TimeSpan.FromSeconds(30),   // stay open 30 s // @open,dur,rejected
    }) // then let one trial call through (half-open) // @half,trial
    .AddTimeout(TimeSpan.FromSeconds(2)));          // each call at most 2 s // @timeout`;

  DPS.figures['uml-timing'] = [
    { title: 'States along a time axis', w: 790, h: 312, svg: anatomy,
      caption: 'A timing diagram is a graph: time runs left to right, each lifeline\u2019s state is shown by the height of its line.',
      parts: {
        lifeline: ['Lifeline', 'One row per lifeline. The possible states are listed on the left, one per level.'],
        lifeline2: ['Second lifeline', 'Rows are stacked so you can compare what happens at the same moment.'],
        states: ['State timeline', 'The line sits at the level of the current state; a vertical step is a state change.'],
        btn: ['Button timeline', 'The button is pressed for 4 seconds.'],
        change: ['State change', 'A vertical segment: the object changes state at that instant.'],
        message: ['Message', 'An arrow between lifelines: the button\u2019s request causes the light to change.'],
        duration: ['Duration constraint', '<code>{5 s}</code>: how long a state (or anything between two points) lasts. Write ranges like <code>{3..5 s}</code>.'],
        tconst: ['Time constraint', 'A point in time, here when the button is pressed.'],
        ruler: ['Time ruler', 'The time axis with its unit.']
      } }
  ];
  DPS.figures['uml-timing:example'] = [
    { title: 'A circuit breaker over one minute', w: 790, h: 380, svg: cb.replace(/data-s="\d+"/g, ''),
      caption: 'The payment API fails, the breaker opens and fails fast for 30 seconds, then tests the water and closes again.',
      parts: {
        breaker: ['Breaker', 'The circuit breaker\u2019s state.'], api: ['Payment API', 'The real health of the remote service.'], calls: ['Calls', 'Each dot is one call: green ok, red failed, gray rejected without calling.'],
        apiw: ['API health', 'The API is down from second 3 to 38.'], fails: ['Failures', 'Three calls fail in a row.'], closed: ['Closed', 'Calls go through normally.'],
        open: ['Open', 'After the failures the breaker opens.'], rejected: ['Rejected calls', 'While open, calls fail immediately without waiting for timeouts.'],
        dur: ['Duration constraint', 'The break lasts 30 seconds.'], half: ['Half-open', 'After the break, one trial call is allowed.'], trial: ['Trial call', 'It succeeds\u2026'],
        closed2: ['Closed again', '\u2026so the breaker closes.'], oks: ['Calls succeed', 'Normal traffic resumes.'], timeout: ['Timeout', 'A duration constraint for every call.']
      } }
  ];

  DPS.registerPattern({
    id: 'uml-timing', kind: 'diagram', name: 'Timing Diagram', section: 'uml', category: 'Interaction',
    tagline: 'How states change along a time axis, with exact durations.',
    learn: {
      intro: {
        text: `<p>A <strong>timing diagram</strong> turns the sequence diagram on its side and adds a ruler. Time runs from left to right; each lifeline is a row, and the height of its line shows its <strong>state</strong> at each moment. <strong>Duration</strong> and <strong>time constraints</strong> state the exact timing requirements.</p>
<p>It comes from electronics (logic analyzer traces) and is the least used UML diagram in business software, but it is the right tool whenever <em>when</em> and <em>how long</em> matter: timeouts, retries with back-off, circuit breakers, rate limits, caches that expire, SLAs.</p>`,
        idea: 'Like a heartbeat monitor per object: the line moves up and down between states as time passes.',
        how: ['Read the <b>ruler</b> at the bottom first: unit and scale.', 'For each <b>row</b>, follow the line from left to right; each level is a state.', 'Look for <b>vertical steps</b>: state changes, and the messages that cause them.', 'Read the <b>constraints</b> in braces: <code>{5 s}</code>, <code>{\u2264 2 s}</code>, <code>t = 26</code>.'],
        principles: ['Timeouts and SLAs', 'Resilience behavior', 'Real-time and devices', 'Performance discussions']
      },
      notation: [
        ['Lifeline row', 'horizontal band with the name on the left', 'one participant'],
        ['State timeline', 'line at the level of the current state', 'state over time'],
        ['Value lifeline', 'hexagon-shaped band with values written inside', 'values over time (compact form)'],
        ['Message', 'arrow between rows', 'cause of a change'],
        ['Duration constraint', '<code>{3..5 s}</code> with a bracket', 'how long something lasts'],
        ['Time constraint', '<code>t = 26</code> or <code>{t..t+3}</code>', 'when something happens'],
        ['Time ruler', 'axis with ticks and unit', 'scale']
      ],
      exampleTitle: 'A circuit breaker over one minute',
      mappingTitle: 'From Polly options to the diagram',
      mapping: [
        ['Duration constraint <code>{30 s}</code> on Open', 'BreakDuration = TimeSpan.FromSeconds(30)'],
        ['Change Closed \u2192 Open after failures', 'FailureRatio = 0.5, MinimumThroughput = 3'],
        ['Duration constraint <code>{\u2264 2 s}</code> per call', '.AddTimeout(TimeSpan.FromSeconds(2))']
      ],
      mistakes: ['<b>No units on the ruler.</b> "10" means nothing without ms or s.', '<b>Too many lifelines.</b> Two to four rows are readable; more becomes a wiring diagram.', '<b>Using it for ordering only.</b> If exact times don\u2019t matter, a sequence diagram is simpler.'],
      whenUse: ['Timeouts, back-off, break durations and expiry times must be agreed or explained.', 'You analyze an incident where timing mattered.', 'You design device or real-time behavior.'],
      whenNot: ['Only the order of events matters.', 'There is no requirement on durations.'],
      dotnet: ['Polly v8 options (timeouts, retry delays, circuit breaker durations) are timing constraints written in code.', 'OpenTelemetry traces show real durations; a timing diagram states the intended ones.', 'PlantUML supports timing diagrams (<code>robust</code> and <code>concise</code> lifelines); Mermaid does not.'],
      seenIn: [['circuit-breaker', 'Closed, Open and Half-open over time with a break duration.'], ['retry', 'Back-off delays between attempts.'], ['timeout', 'The time limit on each call.']],
      related: ['uml-state', 'uml-sequence', 'uml-interaction-overview']
    },
    build: {
      intro: '<p>Draw one minute in the life of a circuit breaker, and see the Polly settings that produce it.</p>',
      w: 790, h: 380, svg: cb, code,
      steps: [
        { t: '<p><b>Rows and ruler.</b> Three lifelines, each with its possible states, and a time axis in seconds.</p>', tags: ['breaker'] },
        { t: '<p><b>What really happens.</b> The payment API fails between seconds 3 and 38.</p>', tags: [] },
        { t: '<p><b>Closed.</b> Calls go through; three fail in a row.</p>', tags: ['closed', 'fails'] },
        { t: '<p><b>State change: Open.</b> From now on calls are rejected immediately, which protects both sides.</p>', tags: ['open', 'rejected'] },
        { t: '<p><b>A duration constraint.</b> The breaker stays open for 30 seconds.</p>', tags: ['dur'] },
        { t: '<p><b>Half-open.</b> One trial call is let through, and it succeeds.</p>', tags: ['half', 'trial'] },
        { t: '<p><b>Closed again.</b> Normal traffic resumes. Each call still has its own 2-second limit.</p>', tags: ['timeout'] }
      ]
    },
    quiz: [
      { q: 'In a timing diagram, which way does time run?', options: ['Top to bottom', 'Left to right', 'Right to left', 'It has no time axis'], answer: 1, explain: 'Time runs along the horizontal axis.' },
      { q: 'What does a vertical step in a lifeline\u2019s line mean?', options: ['An error', 'A state change', 'A new object', 'A loop'], answer: 1, explain: 'The line jumps to the level of the new state.' },
      { q: 'How is "the break lasts 30 seconds" written?', options: ['[30 s] guard', '{30 s} duration constraint', '«30 s» stereotype', 'after (30 s) / CloseBreaker()'], answer: 1, explain: 'Constraints go in braces.' },
      { q: 'Which situation suits a timing diagram best?', options: ['Showing which objects send which messages', 'Explaining circuit breaker timings', 'Showing how classes inherit from each other', 'Showing which actor triggers which use case'], answer: 1, explain: 'When durations matter.' }
    ]
  });
})();
