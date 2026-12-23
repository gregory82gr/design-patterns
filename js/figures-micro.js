/* "The big picture" figures for the microservices patterns. Same building blocks and rendering as
   js/figures.js. Colors mean the same thing in every figure: blue = a service, amber = a store,
   violet = a message or broker, green = the pattern at work or a success, rose = a failure or an undo,
   gray = clients and other outsiders. */
(function () {
  const { T, box, arrow, path } = DPS.fig;
  const G = (k, s) => `<g data-k="${k}">${s}</g>`;
  const err = s => s.replace('class="fa', 'class="fa ferr');
  const lane = (x, y, w, h, o = {}) => `<rect class="flane${o.dash ? ' fdash' : ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx == null ? 14 : o.rx}"/>`;
  const dot = (x, y, r, cls) => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
  const sm = (x, y, t, o = {}) => T(x, y, t, { cls: 'fsm' + (o.cls ? ' ' + o.cls : ''), a: o.a });
  const bold = (x, y, t, o = {}) => T(x, y, t, { cls: 'fbold', a: o.a });
  const foot = (y, t) => T(390, y, t, { cls: 'fsm fmuted' });
  const line = (x1, y1, x2, y2, o = {}) => `<line class="fa${o.dash ? ' fdash' : ''}${o.err ? ' ferr' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  const bar = (x, y, w, h, c, rx = 5) => `<rect class="fs ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
  const pill = (k, cx, cy, w, t, c = 'c-violet') => box(k, cx - w / 2, cy - 15, w, 30, c, t, null, { rx: 15 });

  /* ---------- Saga (orchestration) ---------- */
  const sagaMap = (() => {
    const col = (k, x, name, cmd, undo, last) =>
      G(k, lane(x, 196, 230, 172) + bold(x + 115, 220, name)) +
      box('do', x + 15, 234, 200, 34, 'c-green', cmd, null, { rx: 8 }) +
      (last ? sm(x + 115, 295, 'last step: nothing to undo', { cls: 'fmuted' }) : box('undo', x + 15, 274, 200, 34, 'c-rose', 'Undo: ' + undo, null, { rx: 8 })) +
      box('db', x + 55, 322, 120, 34, 'c-amber', 'own database', null, { rx: 17 });
    return box('client', 20, 30, 150, 60, 'c-neutral', 'Orders API', 'order submitted') +
      box('orch', 250, 24, 280, 72, 'c-green', 'Orchestrator: OrderSaga', 'decides what happens next') +
      box('state', 610, 30, 150, 60, 'c-amber', 'Saga state', 'order 42: Charging') +
      arrow(170, 60, 250, 60, { label: 'start' }) + arrow(530, 60, 610, 60, { label: 'save' }) +
      G('msg', arrow(300, 96, 145, 194, { both: true }) + arrow(390, 96, 390, 194, { both: true }) + arrow(480, 96, 635, 194, { both: true }) +
        sm(192, 138, 'command \u2193', { cls: 'flab', a: 'end' }) + sm(588, 138, '\u2191 reply event', { cls: 'flab', a: 'start' })) +
      col('part', 20, '1 \u00B7 Inventory', 'ReserveStock', 'ReleaseStock') +
      col('part', 275, '2 \u00B7 Payments', 'ChargePayment', 'RefundPayment') +
      col('part', 530, '3 \u00B7 Shipping', 'ScheduleShipment', null, true) +
      foot(394, 'The services never talk to each other: every command comes from the orchestrator and every reply goes back to it.');
  })();
  const sagaBack = (() => {
    const xs = [20, 212, 404, 596];
    return bold(20, 26, 'Forward: one local commit at a time', { a: 'start' }) +
      box('ok', xs[0], 40, 160, 52, 'c-green', 'Reserve stock', 'committed') +
      box('ok', xs[1], 40, 160, 52, 'c-green', 'Charge payment', 'committed') +
      box('fail', xs[2], 40, 160, 52, 'c-rose', 'Schedule shipment', 'no courier available') +
      box('happy', xs[3], 40, 164, 52, 'c-neutral', 'Approve order', 'not reached', { dash: true }) +
      arrow(180, 66, 212, 66) + arrow(372, 66, 404, 66) + arrow(564, 66, 596, 66, { dash: true }) +
      err(path('M484,92 C484,150 440,176 374,176')) + sm(486, 146, 'compensate', { cls: 'flab', a: 'start' }) +
      box('comp', xs[1], 150, 160, 52, 'c-rose', 'Refund payment', 'undo of step 2') +
      box('comp', xs[0], 150, 160, 52, 'c-rose', 'Release stock', 'undo of step 1') +
      err(arrow(212, 176, 182, 176)) +
      err(arrow(100, 202, 100, 232)) + box('end', xs[0], 232, 160, 44, 'c-neutral', 'Reject order') +
      bold(212, 246, 'Back: undo what was committed, newest first', { a: 'start' }) +
      sm(212, 266, 'The customer really was charged and then refunded. A saga compensates, it does not roll back.', { cls: 'fmuted', a: 'start' });
  })();

  /* ---------- Saga (choreography) ---------- */
  const choreo =
    box('svc', 20, 30, 180, 66, 'c-blue', 'Orders', 'places the order') +
    box('svc', 580, 30, 180, 66, 'c-blue', 'Inventory', 'reserves stock') +
    box('svc', 580, 264, 180, 66, 'c-blue', 'Payments', 'charges the card') +
    box('svc', 20, 264, 180, 66, 'c-blue', 'Shipping', 'books the courier') +
    arrow(200, 63, 580, 63) + pill('ev', 390, 63, 150, '1 OrderPlaced') +
    arrow(670, 96, 670, 264) + pill('ev', 670, 180, 160, '2 StockReserved') +
    arrow(580, 297, 200, 297) + pill('ev', 390, 297, 170, '3 PaymentCharged') +
    arrow(110, 264, 110, 98) + pill('ev', 110, 180, 180, '4 ShipmentScheduled') +
    G('none', lane(270, 130, 240, 100, { dash: true }) + bold(390, 162, 'No one is in charge') + sm(390, 184, 'each service knows only the events') + sm(390, 201, 'it listens to and publishes')) +
    foot(362, 'Orders approves the order when it hears ShipmentScheduled. The process exists only as this chain of reactions.');
  const choreoFail =
    box('pay', 20, 96, 170, 60, 'c-blue', 'Payments', 'card declined') +
    err(arrow(190, 126, 258, 126)) + pill('evf', 340, 126, 164, 'PaymentDeclined', 'c-rose') +
    err(path('M422,120 C470,110 480,54 540,54')) + arrow(422, 126, 540, 126) + path('M422,132 C470,142 480,198 540,198', { dash: true }) +
    box('inv', 542, 24, 218, 58, 'c-rose', 'Inventory', 'releases the stock (undo)') +
    box('ord', 542, 97, 218, 58, 'c-blue', 'Orders', 'rejects the order') +
    box('new', 542, 170, 218, 58, 'c-neutral', 'Analytics (new)', 'counts declined cards', { dash: true }) +
    foot(258, 'Payments publishes one fact and does not know who reacts. A new listener joins without changing anyone.');

  /* ---------- API gateway / BFF ---------- */
  const gateway =
    box('cl', 16, 50, 130, 54, 'c-neutral', 'Mobile app', 'slow network') +
    box('cl', 16, 156, 130, 54, 'c-neutral', 'Web app', 'large screen') +
    box('cl', 16, 262, 130, 54, 'c-neutral', 'Partners', 'stable contract') +
    arrow(146, 77, 206, 77) + arrow(146, 183, 206, 183) + arrow(146, 289, 206, 289) +
    sm(176, 32, 'internet', { cls: 'fmuted' }) +
    G('gw', `<rect class="fs c-green" x="208" y="24" width="134" height="318" rx="12"/>` + bold(275, 48, 'API Gateway')) +
    ['TLS', 'Authentication', 'Rate limiting', 'Logging', 'Routing'].map((t, i) => box('pol', 220, 64 + i * 53, 110, 42, 'c-neutral', t, null, { rx: 8 })).join('') +
    G('net', lane(362, 24, 402, 318, { dash: true }) + bold(563, 46, 'Internal network')) +
    box('bff', 392, 60, 130, 54, 'c-green', 'Mobile BFF', 'small answer') +
    box('bff', 392, 166, 130, 54, 'c-green', 'Web BFF', 'full answer') +
    arrow(342, 87, 392, 87) + arrow(342, 193, 392, 193) +
    ['Catalog', 'Pricing', 'Inventory', 'Reviews'].map((t, i) => box('svc', 624, 60 + i * 69, 124, 48, 'c-blue', t)).join('') +
    [84, 153, 222, 291].map(y => arrow(522, 87, 622, y)).join('') + [84, 153, 222, 291].map(y => arrow(522, 193, 622, y, { dash: true })).join('') +
    G('direct', path('M342,300 C440,300 520,322 622,306') + sm(440, 324, 'plain routing', { cls: 'flab' })) +
    foot(370, 'Outsiders see one address. Everything to the right of the gateway can change without a new app release.');
  const gwTrips = (() => {
    const phone = (y, h) => box('phone', 16, y, 110, h, 'c-neutral', 'Mobile app');
    const net = (y, h) => G('slow', lane(150, y, 330, h, { rx: 10 }) + sm(315, y + 16, 'slow mobile network', { cls: 'fmuted' }));
    return bold(16, 24, 'The app calls every service', { a: 'start' }) + phone(52, 104) + net(36, 126) +
      G('four', ['Catalog', 'Pricing', 'Inventory', 'Reviews'].map((t, i) => arrow(126, 68 + i * 24, 520, 68 + i * 24, { both: true }) + sm(530, 72 + i * 24, t, { a: 'start' })).join('') +
        bold(764, 92, '4 calls in 2 waves', { a: 'end' }) + sm(764, 112, 'about 52 KB', { a: 'end' })) +
      bold(16, 200, 'The app calls its BFF', { a: 'start' }) + phone(214, 90) + net(212, 94) +
      G('one', arrow(126, 259, 518, 259, { both: true })) + box('bff2', 520, 232, 90, 54, 'c-green', 'BFF') +
      G('fan', [226, 248, 270, 292].map(y => arrow(610, 259, 640, y)).join('') + ['Catalog', 'Pricing', 'Inventory', 'Reviews'].map((t, i) => sm(646, 230 + i * 22, t, { a: 'start' })).join('')) +
      bold(764, 256, '1 call', { a: 'end' }) + sm(764, 274, 'about 3 KB', { a: 'end' });
  })();

  /* ---------- Outbox ---------- */
  const outbox =
    box('svc', 16, 110, 130, 60, 'c-blue', 'Orders service', 'place order 42') +
    G('tx', lane(196, 24, 220, 232, { dash: true }) + bold(306, 48, 'One local transaction')) +
    box('biz', 216, 66, 180, 60, 'c-amber', 'Orders table', 'order 42') +
    box('out', 216, 146, 180, 60, 'c-amber', 'Outbox table', 'OrderPlaced, not sent') +
    sm(306, 236, 'both rows or neither', { cls: 'fmuted' }) +
    arrow(146, 130, 214, 100) + arrow(146, 150, 214, 174) +
    box('relay', 460, 146, 130, 60, 'c-green', 'Relay', 'reads, publishes') +
    arrow(396, 176, 458, 176, { both: true }) +
    box('broker', 640, 146, 124, 60, 'c-violet', 'Broker', 'OrderPlaced') +
    arrow(590, 176, 638, 176) +
    G('later', sm(525, 128, 'later, in the', { cls: 'flab' }) + sm(525, 226, 'broker down? the rows wait', { cls: 'flab' }) + sm(525, 142, 'background', { cls: 'flab' })) +
    arrow(702, 146, 702, 92) + box('cons', 640, 36, 124, 54, 'c-blue', 'Shipping', 'and other listeners') +
    foot(286, 'The request ends when the transaction commits. Publishing is somebody else\u2019s job, repeated until it works.');
  const dualWrite = (() => {
    const row = (y, title, body) => bold(16, y, title, { a: 'start' }) + body;
    return row(24, 'Two separate writes', '') +
      box('w1', 16, 38, 170, 48, 'c-green', 'Save order 42', 'committed') + box('gap', 236, 38, 170, 48, 'c-rose', 'Crash', 'deploy, timeout, reboot') +
      box('lost', 456, 38, 170, 48, 'c-neutral', 'Publish event', 'never happens', { dash: true }) +
      arrow(186, 62, 236, 62) + arrow(406, 62, 456, 62, { dash: true }) + sm(640, 58, 'order exists,', { a: 'start' }) + sm(640, 74, 'nobody is told', { a: 'start' }) +
      row(124, 'With the outbox', '') +
      box('w2', 16, 138, 170, 48, 'c-green', 'Save order + event', 'one commit') + box('gap', 236, 138, 170, 48, 'c-rose', 'Crash', 'same moment') +
      box('resume', 456, 138, 170, 48, 'c-green', 'Relay publishes', 'after the restart') +
      arrow(186, 162, 236, 162) + arrow(406, 162, 456, 162) + sm(640, 158, 'a little late,', { a: 'start' }) + sm(640, 174, 'never lost', { a: 'start' });
  })();

  /* ---------- Inbox ---------- */
  const inbox =
    box('broker', 16, 96, 140, 60, 'c-violet', 'Broker', 'at-least-once') +
    arrow(156, 126, 236, 126, { label: 'message 7f3a', lx: 197, ly: 116 }) +
    G('check', `<polygon class="fs c-green" points="320,66 404,126 320,186 236,126"/>` + bold(320, 122, 'Id in the') + bold(320, 139, 'inbox?')) +
    arrow(404, 126, 462, 126, { label: 'no', lx: 430 }) +
    G('tx', lane(464, 24, 180, 204, { dash: true }) + bold(554, 48, 'One transaction')) +
    box('work', 482, 64, 144, 60, 'c-amber', 'Shipments', 'the real work') +
    box('ibx', 482, 144, 144, 60, 'c-amber', 'Inbox table', '+ 7f3a') +
    arrow(644, 126, 690, 126) + box('ack', 692, 98, 74, 56, 'c-neutral', 'Ack', 'done') +
    arrow(320, 186, 320, 254, { label: 'yes', lx: 328, ly: 222, la: 'start' }) + box('skip', 236, 256, 168, 50, 'c-neutral', 'Skip', 'it was done before') +
    path('M404,281 C640,281 729,250 729,156') +
    foot(336, 'A repeated message is still acknowledged, so the broker stops sending it. It just has no second effect.');
  const effOnce =
    G('snd', lane(16, 24, 210, 130, { dash: true }) + bold(121, 46, 'Sender: outbox')) +
    box('snd', 30, 60, 182, 34, 'c-amber', 'Order row', null, { rx: 8 }) + box('snd', 30, 104, 182, 34, 'c-amber', 'Outbox row', null, { rx: 8 }) +
    G('dup', arrow(226, 74, 318, 74) + arrow(226, 104, 318, 104, { dash: true }) + sm(272, 64, '7f3a', { cls: 'flab' }) + sm(272, 124, '7f3a again', { cls: 'flab' })) +
    box('mid', 320, 54, 140, 70, 'c-violet', 'Broker', 'may deliver twice') +
    G('dup', arrow(460, 74, 552, 74) + arrow(460, 104, 552, 104, { dash: true }) + sm(506, 64, '7f3a', { cls: 'flab' }) + sm(506, 124, '7f3a again', { cls: 'flab' })) +
    G('rcv', lane(554, 24, 210, 130, { dash: true }) + bold(659, 46, 'Receiver: inbox')) +
    box('rcv', 568, 60, 182, 34, 'c-amber', 'One shipment', null, { rx: 8 }) + box('rcv', 568, 104, 182, 34, 'c-amber', 'Inbox row 7f3a', null, { rx: 8 }) +
    sm(121, 176, 'nothing is lost') + sm(390, 176, 'at-least-once delivery') + sm(659, 176, 'nothing is done twice') +
    foot(204, 'Together: effectively-once processing, without a transaction that spans both services.');

  /* ---------- Dead letter queue ---------- */
  const dlq = (() => {
    const q = (k, x, y, cls) => G(k, bar(x, y, 26, 26, cls, 6));
    return G('queue', lane(16, 60, 210, 66, { rx: 12 }) + bold(121, 48, 'Main queue')) +
      q('msg', 28, 80, 'c-violet') + q('msg', 62, 80, 'c-violet') + q('msg', 96, 80, 'c-violet') + q('poison', 130, 80, 'c-rose') + q('msg', 164, 80, 'c-violet') +
      arrow(226, 93, 300, 93, { label: 'deliver' }) +
      box('cons', 302, 60, 150, 66, 'c-blue', 'Consumer', 'creates the invoice') +
      arrow(452, 93, 578, 93, { label: 'success' }) + box('ok', 580, 66, 180, 54, 'c-green', 'Done', 'acknowledged') +
      G('retry', path('M377,60 L377,24 L121,24 L121,34') + sm(249, 16, 'temporary error: try again, up to the limit', { cls: 'flab' })) +
      G('dead', err(arrow(377, 126, 377, 216)) + sm(386, 164, 'permanent error: at once', { cls: 'flab', a: 'start' }) + sm(386, 182, 'temporary error: limit reached', { cls: 'flab', a: 'start' })) +
      G('dlq', lane(262, 218, 230, 74, { rx: 12 }) + bold(377, 312, 'Dead letter queue')) + q('poison', 276, 242, 'c-rose') + G('dlq', sm(396, 252, 'message + the reason') + sm(396, 268, 'it failed')) +
      arrow(492, 255, 578, 255, { label: 'alert' }) + box('ops', 580, 226, 180, 58, 'c-neutral', 'A person', 'inspects and fixes') +
      G('replay', path('M670,284 L670,332 L121,332 L121,130') + sm(131, 246, 'replay', { cls: 'flab', a: 'start' }) + sm(131, 262, 'after the fix', { cls: 'flab', a: 'start' })) +
      foot(366, 'The healthy messages behind the poison one keep flowing, and nothing is thrown away.');
  })();

  /* ---------- Retry ---------- */
  const retry = (() => {
    const y = 96, at = (k, x, w, c, t, s) => box(k, x, y - 26, w, 52, c, t, s);
    const wait = (x1, x2, t) => G('wait', `<line class="fa fdash" x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" marker-end="url(#@ah)"/>` + sm((x1 + x2) / 2, y - 10, t, { cls: 'flab' }));
    return bold(16, 28, 'One call, four attempts at most', { a: 'start' }) +
      at('try', 16, 84, 'c-rose', 'Try 1', '503') + wait(100, 158, '~200 ms') + at('try', 160, 84, 'c-rose', 'Try 2', '503') + wait(244, 358, 'about 400 ms') +
      at('try', 360, 84, 'c-rose', 'Try 3', 'timeout') + wait(444, 666, 'about 800 ms') + at('ok', 668, 92, 'c-green', 'Try 4', '200 OK') +
      arrow(16, 146, 764, 146) + sm(764, 164, 'time', { cls: 'fmuted', a: 'end' }) +
      bold(16, 200, 'Is it worth trying again?', { a: 'start' }) +
      box('yes', 16, 214, 236, 62, 'c-green', 'Temporary: retry', '503, 429, timeout, dropped line') +
      box('no', 272, 214, 236, 62, 'c-rose', 'Permanent: stop now', '400, 404: same answer forever') +
      box('idem', 528, 214, 236, 62, 'c-amber', 'Safe to repeat?', 'send an idempotency key');
  })();
  const jitter = (() => {
    // Same 24 retries in both rows: 3 waves of 8, first stacked on one instant, then spread around it.
    const cx = [170, 370, 690], spread = [18, 34, 50];
    const base = 128, base2 = 270;
    let a = '', b = '';
    cx.forEach((x, w) => {
      for (let i = 0; i < 8; i++) {
        a += dot(x, base - 8 - i * 11, 5, 'ffail');
        b += dot(x + (i - 3.5) / 3.5 * spread[w] + (i % 2 ? 2 : -2), base2 - 8 - (w === 0 && i % 2 ? 11 : 0), 5, 'fok');
      }
    });
    const cap = (y, k) => G(k, `<line class="fbound" x1="60" y1="${y}" x2="764" y2="${y}"/>` + sm(520, y - 6, 'what the service can take', { cls: 'fmuted' }));
    return bold(16, 22, 'Without jitter: everyone returns at the same moment', { a: 'start' }) + G('storm', a) + cap(base - 38, 'cap') + arrow(60, base, 764, base) +
      bold(16, 188, 'With jitter: the same retries, spread out', { a: 'start' }) + G('calm', b) + cap(base2 - 38, 'cap') + arrow(60, base2, 764, base2) +
      G('fail0', dot(76, base - 8, 5, 'frej') + dot(76, base2 - 8, 5, 'frej') + sm(76, base + 18, 'all fail', { cls: 'fmuted' }) + sm(76, base2 + 18, 'all fail', { cls: 'fmuted' })) +
      cx.map((x, i) => sm(x, base2 + 18, `retry ${i + 1}`, { cls: 'fmuted' }) + sm(x, base + 18, `retry ${i + 1}`, { cls: 'fmuted' })).join('');
  })();

  /* ---------- Circuit breaker ---------- */
  const breaker = (() => {
    const thick = (x1, y1, x2, y2, c) => `<line class="fwave" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${c ? ` style="stroke:var(${c})"` : ''}/>`;
    const panel = (k, x, title, lines, blade, c, note) =>
      G(k, lane(x, 12, 200, 218) + bold(x + 100, 38, title) + lines.map((t, i) => sm(x + 100, 188 + i * 17, t)).join('')) +
      box(k, x + 8, 90, 60, 44, 'c-blue', 'Caller') + box(k, x + 132, 90, 60, 44, c, 'Service') +
      G(k, line(x + 68, 112, x + 80, 112) + line(x + 120, 112, x + 132, 112) + blade(x) + dot(x + 80, 112, 4, 'fdot') + dot(x + 120, 112, 4, 'fdot')) + sm(x + 100, 158, note, { cls: 'fmuted' });
    return panel('closed', 6, 'Closed', ['calls pass,', 'failures are counted'], x => thick(x + 80, 112, x + 120, 112), 'c-green', 'current flows') +
      panel('open', 290, 'Open', ['calls fail at once,', 'the service can recover'], x => thick(x + 80, 112, x + 108, 78, '--err'), 'c-rose', 'nothing gets through') +
      panel('half', 574, 'Half-open', ['one trial call decides:', 'close or open again'], x => thick(x + 80, 112, x + 116, 98), 'c-neutral', 'one probe only') +
      G('trip', arrow(208, 60, 288, 60) + sm(248, 50, 'too many', { cls: 'flab' }) + sm(248, 78, 'failures', { cls: 'flab' })) +
      G('wait', arrow(492, 60, 572, 60) + sm(532, 50, 'after a', { cls: 'flab' }) + sm(532, 78, 'break', { cls: 'flab' })) +
      G('again', err(path('M640,230 C640,276 400,276 400,232')) + sm(520, 252, 'probe fails: open again', { cls: 'flab' })) +
      G('back', path('M700,230 C700,326 106,326 106,232') + sm(390, 320, 'probe succeeds: close', { cls: 'flab' }));
  })();
  const cbTime = (() => {
    const y = 78, X = [40, 74, 108, 142, 176];
    const seg = (k, x, w, c, t) => G(k, bar(x, 112, w, 30, c, 6) + bold(x + w / 2, 132, t));
    let s = bold(16, 24, 'Calls from checkout, one after another', { a: 'start' });
    s += G('good', dot(X[0], y, 8, 'fok') + dot(X[1], y, 8, 'fok')) + G('bad', dot(X[2], y, 8, 'ffail') + dot(X[3], y, 8, 'ffail') + dot(X[4], y, 8, 'ffail'));
    let r = ''; for (let i = 0; i < 11; i++) r += dot(214 + i * 34, y, 8, 'frej');
    s += G('rej', r) + G('probe', dot(598, y, 8, 'fok')) + G('good', [660, 694, 728].map(x => dot(x, y, 8, 'fok')).join(''));
    s += seg('sc', 24, 168, 'c-green', 'Closed') + seg('so', 196, 370, 'c-rose', 'Open for 30 s') + seg('sh', 570, 58, 'c-amber', 'Half') + seg('sc', 632, 124, 'c-green', 'Closed');
    s += sm(142, 56, '3 failures', { cls: 'flab' }) + sm(384, 56, 'answered at once with a fallback, never sent', { cls: 'flab' }) + sm(598, 56, 'probe', { cls: 'flab' }) + arrow(24, 160, 760, 160) + sm(760, 178, 'time', { cls: 'fmuted', a: 'end' });
    return s;
  })();

  /* ---------- Bulkhead ---------- */
  const ship = (() => {
    const hull = (x, k) => `<path class="fs c-neutral" d="M${x},70 L${x + 350},70 L${x + 306},170 L${x + 44},170 Z"/>`;
    const wave = y => `<path class="fa" style="stroke:#38bdf8" fill="none" d="M10,${y} ${Array.from({ length: 19 }, (_, i) => `q10,-8 20,0 t20,0`).join(' ')}"/>`;
    return G('one', bold(190, 28, 'One open hull') + sm(190, 48, 'one leak fills everything') + '<g transform="translate(0,32)">' + hull(15) + `<path class="fs c-rose" d="M31,106 L349,106 L321,170 L59,170 Z"/>` + bold(190, 146, 'everything floods') + '</g>') +
      G('many', bold(590, 28, 'Bulkheads') + sm(590, 48, 'one leak stays in one compartment') + hull(415) + `<path class="fs c-rose" d="M422.5,87 L502,87 L502,170 L459,170 Z"/>` +
        [502, 590, 678].map(x => `<line class="fu" style="stroke-width:3" x1="${x}" y1="70" x2="${x}" y2="170"/>`).join('') + bold(470, 126, 'leak') + bold(546, 126, 'dry') + bold(634, 126, 'dry') + bold(712, 126, 'dry')) +
      wave(156);
  })();
  const pools = (() => {
    const slot = (k, x, y, c, t) => G(k, bar(x, y, 30, 30, c, 5) + (t ? bold(x + 15, y + 20, t) : ''));
    let s = bold(16, 24, 'One shared pool of 10', { a: 'start' });
    s += box('rep', 16, 40, 130, 42, 'c-neutral', '20 reports') + box('pay', 16, 94, 130, 42, 'c-neutral', 'Payments');
    s += G('shared', lane(206, 60, 354, 54, { rx: 10 })); for (let i = 0; i < 10; i++) s += slot('shared', 212 + i * 34.5, 72, 'c-rose', 'R');
    s += arrow(146, 61, 204, 78) + err(arrow(146, 115, 204, 98)) + sm(576, 82, 'every slot holds a slow report:', { a: 'start' }) + sm(576, 99, 'customers cannot pay', { a: 'start' });
    s += bold(16, 172, 'One pool per dependency', { a: 'start' });
    s += box('rep', 16, 188, 130, 42, 'c-neutral', '20 reports') + box('pay', 16, 248, 130, 42, 'c-neutral', 'Payments');
    s += G('rp', lane(206, 184, 250, 50, { rx: 10 })); for (let i = 0; i < 3; i++) s += slot('rp', 212 + i * 34.5, 194, 'c-rose', 'R');
    s += G('queue', sm(346, 213, 'queue')); for (let i = 0; i < 2; i++) s += slot('queue', 378 + i * 34.5, 194, 'c-amber', 'R');
    s += G('pp', lane(206, 244, 250, 50, { rx: 10 })); for (let i = 0; i < 7; i++) s += slot('pp', 212 + i * 34.5, 254, i < 2 ? 'c-green' : 'c-neutral', i < 2 ? 'P' : '');
    s += arrow(146, 209, 204, 209) + arrow(146, 269, 204, 269);
    s += G('rej', err(arrow(456, 209, 514, 209)) + sm(522, 205, 'the other 15 are rejected at once:', { a: 'start' }) + sm(522, 222, '\u201Creports busy, try again\u201D', { a: 'start' }));
    s += sm(470, 273, 'free slots are always waiting for customers', { a: 'start' });
    return s;
  })();

  /* ---------- Timeout & fallback ---------- */
  const timeout = (() => {
    const x0 = 170, cut = 300;
    const row = (y, t) => bold(16, y + 21, t, { a: 'start' });
    return sm(x0, 24, '0', { cls: 'fmuted' }) + sm(cut, 24, '500 ms', { cls: 'fmuted' }) + sm(600, 24, '30 s', { cls: 'fmuted' }) + sm(764, 24, 'requests waiting', { cls: 'fmuted', a: 'end' }) +
      row(40, 'No timeout') + G('none', bar(x0, 40, 430, 34, 'c-rose') + sm(385, 62, 'the user and the server wait for a service that hangs')) + G('pile', bold(764, 62, '6,000', { a: 'end' })) +
      row(92, 'Timeout') + G('to', bar(x0, 92, cut - x0, 34, 'c-amber') + sm(235, 114, 'wait')) + box('error', cut + 8, 92, 150, 34, 'c-rose', 'clear error', null, { rx: 5 }) + G('pile2', bold(764, 114, '100', { a: 'end' })) +
      row(144, 'With fallback') + G('to', bar(x0, 144, cut - x0, 34, 'c-amber') + sm(235, 166, 'wait')) + box('fb', cut + 8, 144, 220, 34, 'c-green', 'bestsellers from the cache', null, { rx: 5 }) + G('pile2', bold(764, 166, '100', { a: 'end' })) +
      G('cut', `<line class="fbound" x1="${cut + 4}" y1="86" x2="${cut + 4}" y2="190"/>` + sm(cut + 4, 206, 'cancel the call', { cls: 'flab' })) +
      foot(236, 'Waiting requests = arrival rate \u00D7 time: 200 per second \u00D7 30 s = 6,000, but 200 per second \u00D7 0.5 s = 100. Time axis not to scale.');
  })();
  const budget = (() => {
    const X = ms => 30 + ms * .36;
    const span = (k, a, b, y, h, c, t) => box(k, X(a), y, X(b) - X(a), h, c, t, null, { rx: 6 });
    return span('page', 0, 2000, 20, 36, 'c-blue', 'The page has 2 s to answer') +
      span('total', 0, 1500, 70, 36, 'c-green', 'All attempts together: at most 1.5 s') +
      span('att', 0, 500, 120, 36, 'c-amber', 'Attempt 1: 500 ms') + span('pause', 500, 700, 120, 36, 'c-neutral', 'pause') + span('att', 700, 1200, 120, 36, 'c-amber', 'Attempt 2: 500 ms') +
      G('left', `<line class="fbound" x1="${X(1500)}" y1="66" x2="${X(1500)}" y2="172"/>` + sm(X(1530), 134, 'time left for the', { a: 'start' }) + sm(X(1530), 151, 'fallback and the page', { a: 'start' })) +
      arrow(30, 178, 764, 178) + [0, 500, 1000, 1500, 2000].map(m => sm(X(m), 196, m ? m / 1000 + ' s' : '0', { cls: 'fmuted' })).join('');
  })();

  /* ---------- Strangler Fig ---------- */
  const strangler = (() => {
    const feats = ['Catalog', 'Orders', 'Invoices'];
    const stage = (key, x, title, sub, moved, gone) => {
      let s = G(key, lane(x, 12, 248, 330) + bold(x + 124, 36, title) + sm(x + 124, 54, sub, { cls: 'fmuted' })) +
        arrow(x + 124, 62, x + 124, 84) + box('proxy', x + 54, 84, 140, 38, 'c-green', 'Fa\u00E7ade') +
        G('old', lane(x + 12, 158, 106, 172, { dash: gone }) + sm(x + 65, 176, gone ? 'switched off' : 'Monolith')) +
        G('new', sm(x + 183, 176, moved ? 'New services' : 'nothing yet', { cls: moved ? '' : 'fmuted' }));
      if (moved < 3) s += arrow(x + 96, 122, x + 66, 156);
      if (moved) s += arrow(x + 152, 122, x + 182, 156);
      feats.forEach((f, i) => {
        const y = 186 + i * 46, m = i < moved;
        s += gone ? '' : box(m ? 'unused' : 'old', x + 20, y, 90, 36, m ? 'c-neutral' : 'c-blue', m ? 'unused' : f, null, { rx: 8, dash: m });
        if (m) s += box('new', x + 138, y, 90, 36, 'c-green', f, null, { rx: 8 });
      });
      return s;
    };
    return stage('s1', 8, '1 \u00B7 Put it in front', 'nothing changes for the users', 0) +
      stage('s2', 266, '2 \u00B7 Move one by one', 'both systems are running', 2) +
      stage('s3', 524, '3 \u00B7 Switch off', 'nothing points to the old one', 3, true);
  })();
  const stranglerMove = (() => {
    const X = [150, 306, 462, 618], W = 146;
    const row = (y, items) => items.map(([k, c, t, s], i) => box(k, X[i], y, W, 48, c, t, s)).join('');
    return row(24, [['build', 'c-neutral', '1 Build', 'next to the old code'], ['copy', 'c-neutral', '2 Copy the data', 'and keep it in sync'], ['switch', 'c-green', '3 Switch the route', 'one line changes'], ['del', 'c-neutral', '4 Delete the old', 'code and its tables']]) +
      arrow(296, 48, 305, 48) + arrow(452, 48, 461, 48) + arrow(608, 48, 617, 48) +
      bold(16, 122, 'Users reach', { a: 'start' }) + row(92, [['who', 'c-blue', 'Monolith'], ['who', 'c-blue', 'Monolith'], ['who', 'c-green', 'New service'], ['who', 'c-green', 'New service']]) +
      bold(16, 178, 'Orders data', { a: 'start' }) + sm(16, 195, 'owned by', { a: 'start' }) +
      row(152, [['own', 'c-blue', 'Monolith'], ['own', 'c-blue', 'Monolith', 'copy \u2192 new'], ['own', 'c-green', 'New service', 'copy \u2192 old'], ['own', 'c-green', 'New service', 'no copies']]) +
      G('back', err(path('M535,200 C535,250 379,250 379,204')) + sm(457, 258, 'something wrong? switch back', { cls: 'flab' })) +
      G('noback', sm(691, 224, 'no way back from here:', { cls: 'fmuted' }) + sm(691, 241, 'wait until you are sure', { cls: 'fmuted' }));
  })();

  /* ---------- Sidecar ---------- */
  const sidecarPods = (() => {
    const pod = (x, name, lang) => G('pod', lane(x, 84, 220, 216, { dash: true }) + bold(x + 110, 106, name + ' pod')) +
      box('svc', x + 25, 120, 170, 56, 'c-blue', name, lang + ', business code') +
      box('side', x + 25, 226, 170, 56, 'c-green', 'Sidecar', 'encrypts, retries, counts');
    return pod(16, 'Orders', '.NET') + pod(544, 'Pricing', 'Python') +
      G('local', arrow(126, 176, 126, 225) + sm(134, 206, 'localhost', { cls: 'flab', a: 'start' }) + arrow(654, 226, 654, 178) + sm(662, 206, 'localhost', { cls: 'flab', a: 'start' })) +
      G('net', arrow(211, 254, 568, 254) + sm(390, 244, 'encrypted call (mTLS)', { cls: 'flab' }) + sm(390, 274, 'the network between machines', { cls: 'fmuted' })) +
      box('cp', 290, 14, 200, 56, 'c-neutral', 'Control plane', 'policies and certificates') +
      G('cp', path('M330,70 C330,150 280,226 213,236', { dash: true }) + path('M450,70 C450,150 500,226 567,236', { dash: true })) +
      foot(326, 'The two services speak plain HTTP and know nothing about certificates or retries.');
  })();
  const sidecarLib = (() => {
    const langs = ['.NET', 'Python', 'Java'], names = ['Orders', 'Pricing', 'Tax'];
    let s = bold(16, 24, 'A library in every service', { a: 'start' }) + bold(412, 24, 'A sidecar beside every service', { a: 'start' });
    names.forEach((n, i) => {
      const x = 16 + i * 120, x2 = 412 + i * 120;
      s += G('whole', lane(x, 38, 110, 156, { rx: 10 })) + box('biz', x + 8, 46, 94, 48, 'c-blue', n, langs[i]) +
        ['certificates', 'retries', 'metrics'].map((t, j) => G('lib', bar(x + 8, 100 + j * 30, 94, 26, 'c-rose') + sm(x + 55, 117 + j * 30, t))).join('') +
        box('biz', x2 + 8, 46, 94, 48, 'c-blue', n, langs[i]) + arrow(x2 + 55, 94, x2 + 55, 116) + box('one', x2 + 8, 118, 94, 68, 'c-green', 'Sidecar', 'the same');
    });
    return s + G('cost1', bold(191, 222, 'Change a rule: 3 services to rebuild') + sm(191, 241, 'and three versions to keep equal')) +
      G('cost2', bold(587, 222, 'Change a rule: 1 file') + sm(587, 241, 'but every instance runs one more process'));
  })();

  /* ---------- Cache-Aside ---------- */
  const cachePaths = (() => {
    const frame = (x, w, t) => lane(x, 12, w, 290) + bold(x + w / 2, 36, t);
    return G('read', frame(8, 470, 'Reading')) +
      box('who', 20, 130, 96, 54, 'c-neutral', 'Reader') + box('app', 156, 130, 120, 54, 'c-blue', 'Service') +
      box('cache', 356, 54, 110, 64, 'c-green', 'Cache', 'fast, forgets') + box('db', 356, 222, 110, 64, 'c-amber', 'Database', 'the truth') +
      arrow(116, 157, 154, 157) +
      G('look', arrow(236, 130, 354, 72, { both: true }) + sm(276, 84, '1 look: ~1 ms', { cls: 'flab' })) +
      G('miss', arrow(236, 184, 354, 256, { both: true }) + sm(262, 238, '2 on a miss', { cls: 'flab' }) + sm(262, 254, 'read: ~40 ms', { cls: 'flab' })) +
      G('keep', arrow(276, 148, 382, 120) + sm(366, 160, '3 keep a copy', { cls: 'flab' }) + sm(366, 176, 'for 10 minutes', { cls: 'flab' })) +
      G('write', frame(490, 282, 'Writing')) + box('app', 504, 130, 100, 54, 'c-blue', 'Service') +
      box('cache', 652, 54, 108, 64, 'c-green', 'Cache') + box('db', 652, 222, 108, 64, 'c-amber', 'Database') +
      G('save', arrow(572, 184, 650, 246) + sm(588, 232, '1 save', { cls: 'flab' })) +
      G('del', err(arrow(572, 130, 650, 92)) + sm(584, 100, '2 remove', { cls: 'flab' })) +
      foot(328, 'There is no arrow between the cache and the database: they do not know each other.');
  })();
  const cacheOrder = (() => {
    const row = (y, ev, res) => ev.map(([k, c, t, s], i) => box(k, 16 + i * 142, y, 130, 52, c, t, s) + arrow(146 + i * 142, y + 26, 157 + i * 142, y + 26)).join('') + res;
    return bold(16, 24, 'Wrong: remove the key first', { a: 'start' }) +
      row(38, [['ed', 'c-neutral', 'Editor', 'removes the key'], ['rd', 'c-blue', 'Reader', 'miss, reads \u20AC49'], ['put', 'c-rose', 'Reader', 'stores \u20AC49'], ['ed', 'c-neutral', 'Editor', 'saves \u20AC39']], box('bad', 584, 38, 180, 52, 'c-rose', 'Cache: \u20AC49', 'wrong for 10 minutes')) +
      bold(16, 128, 'Right: save first', { a: 'start' }) +
      row(142, [['ed', 'c-neutral', 'Editor', 'saves \u20AC39'], ['late', 'c-blue', 'Reader', 'hit, still \u20AC49'], ['ed', 'c-neutral', 'Editor', 'removes the key'], ['rd2', 'c-blue', 'Reader', 'miss, reads \u20AC39']], box('good', 584, 142, 180, 52, 'c-green', 'Cache: \u20AC39', 'correct again')) +
      arrow(16, 214, 572, 214) + sm(572, 232, 'time', { cls: 'fmuted', a: 'end' });
  })();
  const stampede = (() => {
    const crowd = x => { let s = ''; for (let i = 0; i < 9; i++) s += dot(x, 60 + i * 17, 6, 'frej'); return s; };
    const ys = Array.from({ length: 9 }, (_, i) => 60 + i * 17);
    return bold(16, 24, 'Everyone loads it', { a: 'start' }) + G('crowd', crowd(30)) + G('all', ys.map(y => err(arrow(40, y, 254, 100 + (y - 60) * .4))).join('')) +
      box('db1', 256, 88, 110, 78, 'c-rose', 'Database', '100 equal queries') +
      bold(414, 24, 'One loads it, the others wait', { a: 'start' }) + G('crowd', crowd(428)) + G('wait', ys.map(y => line(438, y, 520, 100 + (y - 60) * .4)).join('')) +
      box('gate', 520, 88, 90, 78, 'c-green', 'One', 'at a time') + arrow(610, 127, 652, 127) + box('db2', 654, 88, 110, 78, 'c-amber', 'Database', '1 query') +
      foot(234, 'The popular key has just expired. Each gray dot stands for about eleven of the 100 requests.');
  })();

  Object.assign(DPS.figures, {
    'saga-orchestration': [
      { title: 'One conductor, three local transactions', w: 780, h: 408, svg: sagaMap,
        caption: 'There is no transaction around the whole picture. Each service commits in its own database, and the orchestrator remembers how far the order has come.',
        parts: {
          client: 'Orders API: starts the saga and returns at once. The customer sees the order as \u201Cpending\u201D until the saga ends.',
          orch: ['Orchestrator', 'Orchestrator: a state machine that sends one command, waits for the reply and picks the next step. It is the only place that knows the whole process.'],
          state: 'Saga state: saved after every step, so after a crash the saga continues where it stopped. It also keeps the ids needed for undoing, such as the payment id.',
          msg: ['Commands and replies', 'Commands go down (\u201Ccharge this order\u201D) and events come back (\u201Ccharged\u201D or \u201Cdeclined\u201D), through a message broker.'],
          part: ['A participant', 'A participant does one local transaction when asked and reports the result. It does not know the other participants or that a saga exists.'],
          do: ['Steps', 'A step: a normal local transaction. Once committed, everybody can see it.'],
          undo: ['Compensations', 'A compensation: a new transaction that cancels the effect of a committed step. Each step that can be followed by a failure needs one.'],
          db: ['Own databases', 'Every service owns its database. This is why one big transaction is not possible here.']
        } },
      { title: 'When a step fails', w: 780, h: 290, svg: sagaBack,
        caption: 'Shipping finds no courier, so the orchestrator walks back through the steps that were already committed.',
        parts: {
          ok: ['Committed steps', 'These steps are finished and visible to everyone. The database cannot roll them back any more.'],
          fail: 'Schedule shipment fails. It changed nothing, so it needs no undo itself.',
          comp: ['Compensations', 'Compensations run in reverse order. They must be safe to repeat, because a compensation may be sent twice, and they are retried until they succeed.'],
          end: 'The order ends as rejected: a clear final state, not something stuck in the middle.',
          happy: 'On the happy path the shipment is scheduled and the order is approved.'
        } }
    ],
    'saga-choreography': [
      { title: 'A chain of reactions', w: 780, h: 376, svg: choreo,
        caption: 'The same order as in the orchestrated saga, without a conductor. Follow the numbers clockwise.',
        parts: {
          svc: ['A service', 'Each service hears an event, does its own local transaction and publishes what happened. It never calls the next service.'],
          ev: ['An event', 'An event is a fact in the past tense. It travels through a broker, and every service that subscribed gets a copy.'],
          none: ['No coordinator', 'No component holds the state of the whole order. Good for independence, harder when you ask \u201Cwhere is order 42 stuck?\u201D: you need correlation ids and tracing.']
        } },
      { title: 'When a step fails', w: 780, h: 272, svg: choreoFail,
        caption: 'Failure is just another event. Whoever did earlier work listens for it and undoes that work.',
        parts: {
          pay: 'Payments: its local step failed, so it says so.', evf: 'PaymentDeclined: the failure event, delivered to every subscriber.',
          inv: 'Inventory: had reserved stock for this order, so it releases it. This is its compensation.', ord: 'Orders: marks the order as rejected.',
          new: 'A new service only has to subscribe. This is the strength of choreography, and also why the full flow is hard to see in the code.'
        } }
    ],
    'api-gateway': [
      { title: 'One front door', w: 780, h: 384, svg: gateway,
        caption: 'The gateway does what every request needs. A Backend for Frontend (BFF) behind it prepares the answer for one kind of client.',
        parts: {
          cl: ['Clients', 'Clients know one address. They do not know how many services exist or how the work is split.'],
          gw: 'API Gateway: the single entry point. Run several instances, because if it stops, everything stops for the outside world.',
          pol: ['Shared policies', 'Shared policies: done once here instead of once in every service. Business rules do not belong in this list.'],
          bff: ['BFFs', 'A BFF calls several services in parallel and returns exactly what one screen needs. The team that builds the client usually owns it.'],
          direct: ['Plain routing', 'Simple requests need no BFF. The gateway forwards them to the service that owns the data.'],
          svc: ['Services', 'Internal services: not reachable from the internet, each owning its data.'],
          net: 'Internal network: calls here take a few milliseconds, so many small calls are cheap.'
        } },
      { title: 'Why the phone is happier', w: 780, h: 318, svg: gwTrips,
        caption: 'The product page from the example below. The work is the same; the BFF moves the many small calls to where the network is fast.',
        parts: {
          phone: ['The phone', 'The phone pays for every trip over the mobile network with time and battery.'],
          slow: ['Slow network', 'The mobile network is the expensive part: every round trip here costs far more than one inside the data center.'],
          four: ['Four calls', 'Catalog must answer first, because the other calls need the SKU. Then three more calls: two waves over the slow network.'],
          one: ['One call', 'One round trip over the slow network, with a small answer.'],
          bff2: 'BFF: makes the same four calls inside the data center and keeps only the fields the screen shows.',
          fan: ['Fan-out', 'The calls to the services still happen, but over the fast internal network.']
        } }
    ],
    outbox: [
      { title: 'The message is saved with the data', w: 780, h: 300, svg: outbox,
        caption: 'Follow the message: it is first a row in the service\u2019s own database, and only later a message on the broker.',
        parts: {
          svc: 'Orders service: writes the order and the event, commits, and answers the customer. It never talks to the broker.',
          tx: 'One local transaction: an ordinary database transaction covers both rows, so there is never an order without its event.',
          biz: 'Orders table: the business data.', out: 'Outbox table: the out-tray. A row waits here until it has been published.',
          relay: 'Relay: a background worker (or change data capture) that publishes waiting rows and marks them as sent.',
          later: ['Later, not never', 'If the broker is down, rows wait and go out when it returns. The price is a small delay.'],
          broker: 'Broker: may receive the same event twice, if the relay crashes after publishing and before marking the row as sent.',
          cons: ['Consumers', 'Consumers must ignore repeats. That is the job of the Inbox pattern.']
        } },
      { title: 'The same crash, two endings', w: 780, h: 200, svg: dualWrite,
        caption: 'Between two separate writes there is always a moment when only the first has happened.',
        parts: {
          w1: 'The order is committed in the database.', gap: ['The crash', 'The process stops at the worst moment. It is rare, but with enough orders it will happen.'],
          lost: 'The event was only in memory, so nobody will ever publish it.', w2: 'The order and its event are committed together.', resume: 'After the restart, the relay finds the row that was not sent and publishes it.'
        } }
    ],
    inbox: [
      { title: 'Have I seen this message before?', w: 780, h: 350, svg: inbox,
        caption: 'Every message carries a unique id. The consumer writes that id down in the same transaction as the work.',
        parts: {
          broker: 'Broker: delivers again whenever it did not get an acknowledgement, even if the work was done.',
          check: ['The check', 'Look up the message id in the inbox table.'],
          tx: 'One transaction: the work and the id are saved together. If either fails, neither is saved and the next delivery starts clean.',
          work: 'Shipments: the real effect of the message.', ibx: 'Inbox table: the ids already processed. A unique key on the id also stops two copies that arrive at the same moment.',
          skip: 'Skip: the work was done by an earlier delivery.', ack: 'Ack: tells the broker to forget the message. It comes last, after the commit.'
        } },
      { title: 'Outbox and inbox together', w: 780, h: 218, svg: effOnce,
        caption: 'The two patterns are halves of one solution: the sender makes sure the message arrives, the receiver makes sure it counts once.',
        parts: {
          snd: ['Sender', 'The sender saves the message with its data, so it is never lost. It may be sent more than once.'],
          dup: ['The repeat', 'The same message with the same id, delivered again. This is normal, not an error.'],
          mid: 'Broker: promises at-least-once delivery.', rcv: ['Receiver', 'The receiver recognizes the id and books one shipment, however many copies arrive.']
        } }
    ],
    'dead-letter': [
      { title: 'A side exit for messages that cannot succeed', w: 780, h: 380, svg: dlq,
        caption: 'Every message leaves the main queue: by success, or through the side exit with a note that says why.',
        parts: {
          queue: 'Main queue: must keep moving. One message that is retried forever would hold up the rest.',
          msg: ['Healthy messages', 'Healthy messages: they should not suffer because of a bad neighbor.'],
          poison: ['A poison message', 'A poison message: it fails every time, for example because of an invalid VAT number.'],
          cons: 'Consumer: decides what kind of error it is. That decision is the heart of the pattern.',
          ok: 'Done: the invoice exists and the message is acknowledged.',
          retry: ['Try again', 'A temporary error (deadlock, short outage) goes back to the queue. The number of deliveries is limited.'],
          dead: ['Side exit', 'Two ways out: an error that can never succeed goes at once; a temporary one goes when its tries are used up.'],
          dlq: 'Dead letter queue: keeps the message and the reason. It should normally be empty, so an alert on \u201Cnot empty\u201D is enough.',
          ops: 'A person looks at the reason, then fixes the bug or the data.', replay: ['Replay', 'After the fix the message is sent to the main queue again. The consumer must be idempotent.']
        } }
    ],
    retry: [
      { title: 'Try again, but wait longer each time', w: 780, h: 290, svg: retry,
        caption: 'The waits double, so a service that is starting up gets more and more room. The three boxes are the questions to answer before adding a retry.',
        parts: {
          try: ['Failed attempts', 'A failed attempt. Each one has its own short timeout, so a hanging call also counts as a failure.'],
          wait: ['The waits', 'Exponential backoff: 200, 400, 800 ms, each changed a little at random (jitter).'],
          ok: ['Success', 'The service is back. The user waited a moment longer and saw no error.'],
          yes: 'Temporary (transient) errors may disappear on their own.', no: 'Permanent errors: the request itself is wrong. Repeating it only adds load.',
          idem: 'If the first try did succeed but the answer was lost, a retry repeats the effect. An idempotency key lets the server recognize the repeat.'
        } },
      { title: 'Why the delay needs some randomness', w: 780, h: 300, svg: jitter,
        caption: 'Each dot is one client. Eight clients fail together and retry three times. The picture shows the idea, not measured data.',
        parts: {
          fail0: ['The failure', 'One short outage makes all clients fail at the same moment.'],
          storm: ['A retry storm', 'All clients wait exactly the same time, so they come back together and knock the service down again.'],
          calm: ['Spread out', 'Each client waits a slightly different time. The same number of retries arrives a few at a time.'],
          cap: ['Capacity', 'The number of requests the service can handle at one moment.']
        } }
    ],
    'circuit-breaker': [
      { title: 'A switch between the caller and the service', w: 780, h: 332, svg: breaker,
        caption: 'Like the fuse box at home: when something is wrong, the switch opens and protects both sides.',
        parts: {
          closed: 'Closed: the normal state. Calls pass and the breaker counts failures.',
          trip: ['It trips', 'When failures pass the threshold (here 3 in 30 s), the switch opens.'],
          open: 'Open: every call fails immediately, without touching the service. The caller uses a fallback instead of waiting for a timeout.',
          wait: ['The break', 'After the break duration (here 30 s) the breaker is ready to test the service.'],
          half: 'Half-open: one call is let through as a test. The others are still rejected.',
          back: ['Recovered', 'The probe succeeded, so normal traffic returns.'], again: ['Still down', 'The probe failed, so the breaker opens for another break.']
        } },
      { title: 'One outage over time', w: 780, h: 188, svg: cbTime,
        caption: 'Green calls succeeded, red calls failed after a wait, gray calls never left the caller.',
        parts: {
          good: ['Successful calls', 'The service answers normally.'], bad: ['Failures', 'Three slow failures: each caller waited for a timeout.'],
          rej: ['Fast answers', 'Checkout gets an answer in no time and shows the flat rate of \u20AC5. The service gets no traffic while it recovers.'],
          probe: ['The probe', 'The first call after the break. It succeeds, so the circuit closes.'],
          sc: ['Closed', 'Closed: all calls go to the service.'], so: ['Open', 'Open: no call goes to the service.'], sh: ['Half-open', 'Half-open: a single test call.']
        } }
    ],
    bulkhead: [
      { title: 'The idea comes from ships', w: 780, h: 216, svg: ship,
        caption: 'The leak is equally bad in both ships. Only the walls decide whether the ship sinks.',
        parts: {
          one: ['Without walls', 'One shared space: a leak anywhere becomes a problem everywhere.'],
          many: ['With walls', 'Watertight walls: the damaged compartment is lost, the ship floats. In software, a compartment is a limited pool of calls, connections or threads.']
        } },
      { title: 'The same idea for outgoing calls', w: 780, h: 304, svg: pools,
        caption: 'R is a slow report query, P a payment. Both halves have ten slots; the difference is who may use them.',
        parts: {
          rep: ['Reports', 'The finance team opens 20 reports at once. Each query takes about 5 seconds.'], pay: ['Payments', 'Customers pay. Each call takes about 100 ms.'],
          shared: ['Shared pool', 'The slow calls hold every slot, so the healthy payment service cannot be reached. No error spread here, only a lack of free slots.'],
          rp: ['Report pool', 'Reports may use 3 slots and no more.'], queue: ['Short queue', 'Two more reports may wait. A long queue would only hide the problem.'],
          rej: ['Rejected fast', 'A quick \u201Cbusy\u201D is better than a long wait, and it costs nothing.'],
          pp: ['Payment pool', 'Seven slots that reports can never take. Most are free, and that is the point.']
        } }
    ],
    timeout: [
      { title: 'How long will you wait?', w: 780, h: 250, svg: timeout,
        caption: 'The Recommendations service hangs while the product page gets 200 views per second.',
        parts: {
          none: ['No timeout', 'Without a limit the page waits as long as the other side likes. HttpClient\u2019s own default is 100 seconds.'],
          pile: ['Requests piling up', 'Little\u2019s law: 200 new requests per second, each staying 30 s, means 6,000 waiting at once, each holding memory and a connection.'],
          to: ['The limit', 'The page waits 500 ms at most, enough for a normal answer.'],
          cut: ['Cancellation', 'When the time is up the CancellationToken fires, so the HTTP call is really abandoned and not only ignored.'],
          error: ['Clear error', 'A timeout alone turns \u201Cslow\u201D into a clear error. For a payment that is the honest answer.'],
          fb: ['Fallback', 'Fallback: a planned second-best answer. The page shows bestsellers and the visitor notices nothing.'],
          pile2: ['Under control', 'With half a second per request, only about 100 are waiting at once.']
        } },
      { title: 'Time limits fit inside each other', w: 780, h: 206, svg: budget,
        caption: 'An example budget. Start from what the user accepts and work inwards: each inner limit must be shorter than the one around it.',
        parts: {
          page: 'The outer limit: what the visitor accepts for the whole page.', total: 'The limit for one dependency, with all its retries and pauses.',
          att: ['One attempt', 'The limit for one attempt: a little more than the normal slow answer (p99).'], pause: ['Pause', 'The backoff before the retry also uses the budget.'],
          left: ['The reserve', 'Keep some time for the fallback and for rendering the page.']
        } }
    ],
    'strangler-fig': [
      { title: 'The new system grows around the old one', w: 780, h: 354, svg: strangler,
        caption: 'The same shop at three moments. The users always knock on the same door.',
        parts: {
          proxy: ['Fa\u00E7ade', 'Fa\u00E7ade: a reverse proxy with a routing table. It decides for every request who answers, and contains no business rules.'],
          s1: ['Stage 1', 'The proxy forwards everything. It is a small step, but from now on every feature can be moved separately.'],
          s2: ['Stage 2', 'Two features have moved and one has not. This stage can last for months, and the shop works all the time.'],
          s3: ['Stage 3', 'The last route has moved, so the monolith can be switched off. The fa\u00E7ade may stay as an API gateway or be removed.'],
          old: ['Monolith', 'The monolith serves whatever has not moved yet, exactly as before.'],
          unused: ['Unused code', 'Old code that no longer gets requests. Keep it for a while as the way back, then delete it.'],
          new: ['New services', 'Each new service takes over one feature, with its own database.']
        } },
      { title: 'Moving one feature', w: 780, h: 272, svg: stranglerMove,
        caption: 'The four steps for Orders. In every step exactly one side owns the data, and the other side only gets copies.',
        parts: {
          build: 'Build the new service. It is running, but no user reaches it, so it can be tested in production.',
          copy: 'Copy the existing orders and keep the copy up to date, for example with change data capture. Compare both sides until they agree.',
          switch: 'Switch the route. The new service now answers and owns the data, and copies flow in the other direction.',
          del: 'Delete the old code and stop the copying. Teams often forget this step, and then the monolith never gets smaller.',
          who: ['Who answers', 'The system that the fa\u00E7ade sends the users to.'], own: ['Who owns the data', 'Only the owner may change the data. Two owners would soon disagree.'],
          back: ['The way back', 'As long as the old side still receives copies, one route change brings the users back without losing orders.'],
          noback: ['The point of no return', 'After deleting, going back means restoring a backup. Do it late and on purpose.']
        } }
    ],
    sidecar: [
      { title: 'A helper beside every service', w: 780, h: 342, svg: sidecarPods,
        caption: 'Orders asks Pricing for a price. Follow the call: down, across and up.',
        parts: {
          svc: ['A service', 'The service contains business code only and can be written in any language.'],
          side: ['A sidecar', 'A separate process, one for every running copy of the service. The same program everywhere.'],
          pod: ['A pod', 'In Kubernetes, a pod holds containers that share one network address and live and die together.'],
          local: ['Localhost', 'The call between a service and its sidecar never leaves the machine, so plain HTTP is enough.'],
          net: ['Across the network', 'Only sidecars talk across the network. Both show a certificate (mutual TLS), so each knows who the other one is.'],
          cp: 'Control plane: gives every sidecar its policies and renews its certificates. The calls themselves do not pass through it.'
        } },
      { title: 'Library or sidecar?', w: 780, h: 254, svg: sidecarLib,
        caption: 'The work is the same in both halves. The question is where it lives and who has to change it.',
        parts: {
          whole: ['One deployment', 'Library and business code are built and released together.'], biz: ['Business code', 'The part that makes this service different from the others.'],
          lib: ['Library code', 'The same features, written with a different library in each language.'], one: ['Sidecar', 'One program, tested once, beside every service.'],
          cost1: ['The price of libraries', 'With one language this is one package update. With three languages it is three projects.'],
          cost2: ['The price of sidecars', 'More memory, two more local steps for each call, and one more thing that can fail.']
        } }
    ],
    'cache-aside': [
      { title: 'Two paths, one in each direction', w: 780, h: 342, svg: cachePaths,
        caption: 'The service does all the work. Reading fills the cache, writing empties it.',
        parts: {
          who: 'Reader: for example the product page.', app: ['The service', 'The only one that knows both the cache and the database.'],
          cache: ['The cache', 'Holds copies in memory. It may lose them at any time, and nothing is lost.'], db: ['The database', 'The source of truth. Every change goes here first.'],
          read: ['Reading', 'Most requests end after step 1.'], write: ['Writing', 'Save, then remove. The next reader brings the new value into the cache.'],
          look: ['Step 1: look', 'If the value is there (a hit), the answer is ready.'], miss: ['Step 2: miss', 'Only when the cache has nothing is the database asked.'],
          keep: ['Step 3: keep a copy', 'The copy gets an expiry time, so a mistake can never live forever.'],
          save: ['Save', 'The database is updated first.'], del: ['Remove', 'The old copy is thrown away, not overwritten.']
        } },
      { title: 'Why the order matters', w: 780, h: 244, svg: cacheOrder,
        caption: 'An editor lowers the price from \u20AC49 to \u20AC39 while a visitor opens the page at the worst moment.',
        parts: {
          ed: ['The editor', 'Two steps, and somebody can always come in between them.'], rd: ['The unlucky reader', 'The key is gone and the database still has the old price.'],
          put: ['The mistake', 'The old price goes back into the cache just before it becomes wrong. Nobody will remove it.'], bad: 'The cache is wrong until the entry expires.',
          late: ['A moment of delay', 'This visitor still sees the old price, but only until the key is removed a moment later.'], rd2: ['The next reader', 'Finds nothing and loads the new price.'],
          good: 'The cache is correct. A rare race is still possible (a slow reader that loaded the old price earlier), and for that there is the expiry time.'
        } },
      { title: 'When a popular key expires', w: 780, h: 250, svg: stampede,
        caption: 'A cache stampede, and the cure that HybridCache has built in.',
        parts: {
          crowd: ['The crowd', '100 requests for the same product arrive in the same moment and all find nothing.'],
          all: ['The stampede', 'Every request runs the same query.'], db1: 'The database gets its heaviest load exactly when the site is busiest.',
          wait: ['Waiting', 'The other requests wait a few milliseconds for the result of the first.'], gate: 'One request per key and server loads the value, and shares it with those who wait.',
          db2: 'One query for 100 visitors. With five servers, five queries at most.'
        } }
    ]
  });

  /* ---------- From monolith to services (a lesson: it places its figures itself; the overview shows the second) ---------- */
  const SHOP = ['Catalog', 'Orders', 'Stock', 'Reports'];
  const oneShop = y => G('prog', lane(16, y, 448, 104) + bold(240, y + 24, 'One program')) +
    SHOP.map((n, i) => box('part', 29 + i * 108, y + 40, 98, 46, 'c-blue', n, null)).join('') +
    arrow(240, y + 104, 240, y + 136, { both: true }) + box('db', 160, y + 138, 160, 42, 'c-amber', 'One database', null, { rx: 20 });
  const manyShops = y => SHOP.map((n, i) => {
    const x = 18 + i * 120;
    return box('svc', x, y, 84, 50, 'c-blue', n) + arrow(x + 42, y + 50, x + 42, y + 80, { both: true }) + box('own', x, y + 82, 84, 40, 'c-amber', 'own data', null, { rx: 19 });
  }).join('') + G('net', arrow(222, y + 25, 256, y + 25) + arrow(378, y + 25, 344, y + 25) + sm(300, y - 12, 'calls over the network', { cls: 'flab' }));
  DPS.figures['monolith-to-services'] = [
    { title: 'The shop as one program', w: 480, h: 254, svg: box('user', 165, 8, 150, 34, 'c-neutral', 'Customers') + arrow(240, 42, 240, 68) + oneShop(70),
      caption: 'Everything the shop does is inside one program with one database.',
      parts: {
        user: 'They visit one address and get everything from it.', prog: ['One program', 'It is started, stopped and released as a whole.'],
        part: ['The parts', 'Catalog shows the products, Orders takes the orders, Stock counts the items, and Reports adds up the month. They call each other with ordinary method calls.'],
        db: 'All the parts keep their data here, so one transaction can cover all of them.'
      } },
    { title: 'The same shop in two shapes', w: 480, h: 442, svg: bold(16, 20, 'Monolith', { a: 'start' }) + oneShop(32) + bold(16, 262, 'Services', { a: 'start' }) + manyShops(296),
      caption: 'The work is the same. What has changed is the borders: who is released together, and who shares data.',
      parts: {
        prog: ['Monolith: one program', 'One release, one process. The parts call each other directly.'], part: ['Monolith: the parts', 'They live and stop together.'],
        db: ['Monolith: one database', 'One transaction covers every change.'],
        svc: ['Services: many programs', 'Each one is released, copied and restarted on its own.'], own: ['Services: own data', 'Only its own service reads and writes it. The others have to ask.'],
        net: ['Services: the network', 'A method call has become a message to another machine. It can be slow, fail or get lost. Most patterns of this section are about this arrow.']
      } }
  ];
})();
