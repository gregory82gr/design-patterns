/* Messaging basics: a lesson (kind 'lesson', like the AI lessons) that prepares for Outbox, Inbox,
   Dead Letter Queue and the Sagas. Its four small widgets are used only here. */
(function () {
  const { T, box, arrow } = DPS.fig;
  const h = (...a) => DPS.h(...a);
  const W = DPS.ai.widgets;

  /* ---------- widgets ---------- */
  const btn = (label, onclick, cls) => h('button', { type: 'button', class: 'btn btn-sm' + (cls ? ' ' + cls : ''), onclick }, label);
  const chip = (n, fresh) => h('span', { class: 'mq-msg' + (fresh ? ' fresh' : '') }, '\u2709 ' + n);
  const line = (ids, empty, freshId) => h('div', { class: 'mq-line' }, ...(ids.length ? ids.map(n => chip(n, n === freshId)) : [h('span', { class: 'muted small' }, empty)]));
  const card = (cls, title, sub, ...kids) => h('div', { class: 'mq-card ' + cls }, h('b', null, title), sub ? h('span', { class: 'muted small' }, sub) : null, ...kids);
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const says = () => h('p', { class: 'emb-out', 'aria-live': 'polite' });

  /* One queue, one to three copies of the same worker. */
  W.mqQueue = () => {
    let st;
    const view = h('div', { class: 'mq-view' }), out = says();
    const send = btn('Place an order', () => {
      const n = st.next++;
      st.queue.push(n); st.fresh = n;
      show(st.home ? `Order ${n} is accepted. The workers are away, so its message waits. The customer notices nothing.` : `Order ${n} is accepted and its message joins the end of the queue.`);
    }, 'btn-primary');
    const take = btn('Workers take a message', () => {
      const got = [];
      st.workers.forEach((w, i) => { if (st.queue.length) { const n = st.queue.shift(); w.push(n); got.push(`worker ${i + 1} sends receipt ${n}`); } });
      st.fresh = null;
      const text = got.join(', ');
      show(text[0].toUpperCase() + text.slice(1) + '. ' + (got.length > 1 ? 'Each message went to one worker only.' : 'The message has left the queue.'));
    });
    const away = btn('', () => { st.home = !st.home; st.fresh = null; show(st.home ? 'The email service is down. Orders can still be placed: try it.' : `The email service is back, and ${st.queue.length ? plural(st.queue.length, 'message') + (st.queue.length === 1 ? ' is' : ' are') + ' waiting for it' : 'nothing was waiting'}.`); });
    const more = btn('Add a worker', () => { st.workers.push([]); st.fresh = null; show(`Now ${st.workers.length} workers share the same queue.`); });
    function show(text) {
      out.textContent = text;
      take.disabled = st.home || !st.queue.length;
      more.disabled = st.workers.length >= 3;
      away.textContent = st.home ? 'Bring the workers back' : 'Send the workers away';
      view.replaceChildren(
        card('c-violet', 'Queue: receipts to send', 'first in, first out', line(st.queue, 'empty', st.fresh)),
        h('div', { class: 'mq-cards' }, ...st.workers.map((w, i) => card('c-blue' + (st.home ? ' off' : ''), `Email worker ${i + 1}`, st.home ? 'away' : 'receipts sent:', line(w, 'none yet')))));
    }
    const reset = () => { st = { queue: [], workers: [[]], next: 1, home: false, fresh: null }; show('Place an order to put the first message in the queue.'); };
    reset();
    return h('div', { class: 'ai-widget' }, view, out, h('div', { class: 'btn-row' }, send, take, away, more, btn('Start over', reset)));
  };

  /* One topic, each subscriber with its own copy. */
  W.mqTopic = () => {
    let st;
    const view = h('div', { class: 'mq-view' }), out = says();
    const add = btn('Add Analytics', () => { st.subs.push({ name: 'Analytics', does: 'counts orders', wait: [], done: [] }); st.fresh = null; show('Analytics listens from now on. The Orders service did not change, and does not even know.'); });
    const publish = btn('Publish OrderPlaced', () => {
      const n = st.next++;
      st.subs.forEach(s => s.wait.push(n)); st.fresh = n;
      show(`Orders announced order ${n} once. All ${st.subs.length} listeners got their own copy.`);
    }, 'btn-primary');
    function show(text) {
      out.textContent = text;
      add.disabled = st.subs.length > 3;
      view.replaceChildren(
        card('c-violet', 'Topic: OrderPlaced', st.next === 1 ? 'nothing announced yet' : `${plural(st.next - 1, 'order')} announced`),
        h('div', { class: 'mq-cards' }, ...st.subs.map(s => {
          const b = btn('Handle one', () => { const n = s.wait.shift(); s.done.push(n); st.fresh = null; show(`${s.name} handled order ${n}. The other copies are untouched.`); });
          b.disabled = !s.wait.length;
          b.setAttribute('aria-label', `${s.name}: handle one message`);
          return card('c-blue', s.name, s.does, line(s.wait, 'nothing waiting', st.fresh), h('span', { class: 'muted small' }, `handled: ${s.done.length}`), b);
        })));
    }
    const reset = () => {
      st = { next: 1, fresh: null, subs: [['Shipping', 'packs the order'], ['Email', 'sends the receipt'], ['Invoicing', 'writes the invoice']].map(([name, does]) => ({ name, does, wait: [], done: [] })) };
      show('Publish an event and see who receives it.');
    };
    reset();
    return h('div', { class: 'ai-widget' }, view, out, h('div', { class: 'btn-row' }, publish, add, btn('Start over', reset)));
  };

  /* One message, step by step, with an optional crash. Each step: [text, broker keeps a copy?, receipts sent, kind]. */
  const RUNS = {
    ok: ['No crash', [
      ['The broker hands the message to the worker, and keeps a copy.', true, 0],
      ['The worker emails the receipt.', true, 1],
      ['The worker signs: \u201CI am done with this message.\u201D', true, 1],
      ['The broker sees the signature and deletes its copy. One order, one receipt.', false, 1, 'ok']]],
    before: ['Crash before the email', [
      ['The broker hands the message to the worker, and keeps a copy.', true, 0],
      ['The worker crashes before it sends anything.', true, 0, 'bad'],
      ['No signature came, so the broker delivers its copy again.', true, 0],
      ['The restarted worker emails the receipt and signs.', true, 1],
      ['The broker deletes its copy. The crash lost nothing.', false, 1, 'ok']]],
    after: ['Crash after the email', [
      ['The broker hands the message to the worker, and keeps a copy.', true, 0],
      ['The worker emails the receipt.', true, 1],
      ['The worker crashes before it can sign.', true, 1, 'bad'],
      ['No signature came. The broker cannot know that the email was sent, so it delivers its copy again.', true, 1],
      ['The restarted worker emails the receipt a second time, and signs.', true, 2],
      ['The broker deletes its copy. Nothing was lost, but the customer has two receipts.', false, 2, 'warn']]]
  };
  W.mqAck = () => {
    let run = 'ok', at = 0;
    const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'What happens' }, ...Object.entries(RUNS).map(([k, [label]]) => h('button', { type: 'button', class: 'seg-btn', 'data-k': k, onclick: () => { run = k; at = 0; show(); } }, label)));
    const facts = h('div', { class: 'mq-cards' }), steps = h('ol', { class: 'mq-steps', 'aria-live': 'polite' });
    const next = btn('', () => { at = at < RUNS[run][1].length ? at + 1 : 0; show(); }, 'btn-primary');
    function show() {
      const all = RUNS[run][1], now = all[at - 1];
      seg.querySelectorAll('button').forEach(b => { const on = b.dataset.k === run; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      facts.replaceChildren(
        card('c-violet', 'Broker', !now ? 'has one message' : now[1] ? 'still keeps a copy' : 'copy deleted'),
        card('c-blue', 'Customer', `has ${plural(now ? now[2] : 0, 'receipt')}`));
      steps.replaceChildren(...all.slice(0, at).map(([t, , , kind]) => h('li', { class: kind || null }, t)));
      next.textContent = at === 0 ? 'Deliver the message' : at < all.length ? 'Next step' : 'Watch again';
    }
    show();
    return h('div', { class: 'ai-widget' }, seg, facts, steps, h('div', { class: 'btn-row' }, next));
  };

  /* The same message again and again: one effect that repeats, one that doesn't. */
  W.mqTwice = () => {
    let n = 0;
    const cards = h('div', { class: 'mq-cards' }), out = says();
    const deliver = btn('', () => { n++; show(); }, 'btn-primary');
    function show() {
      cards.replaceChildren(
        card('c-green', 'Set the status to Paid', null, h('code', null, 'order.Status = Paid'), h('span', { class: 'mq-val' }, n ? 'Paid' : 'New')),
        card('c-rose', 'Add 10 loyalty points', null, h('code', null, 'points += 10'), h('span', { class: 'mq-val' }, `${n * 10} points`)));
      deliver.textContent = n ? 'Deliver the same message again' : 'Deliver \u201COrder 42 was paid\u201D';
      out.textContent = n === 0 ? 'Nothing has been delivered yet.' : n === 1 ? 'Delivered once: both results are right.' : `Delivered ${n} times: the status is still right, but the customer has ${n * 10} points instead of 10.`;
    }
    show();
    return h('div', { class: 'ai-widget' }, cards, out, h('div', { class: 'btn-row' }, deliver, btn('Start over', () => { n = 0; show(); })));
  };

  /* ---------- figure ---------- */
  const callOrMessage = {
    w: 480, h: 300, title: 'A direct call and a message',
    svg: T(16, 24, 'A direct call', { cls: 'fbold', a: 'start' }) +
      box('orders', 16, 40, 140, 58, 'c-blue', 'Orders', 'waits') +
      arrow(156, 69, 322, 69, { label: 'send the receipt!' }).replace('class="fa', 'class="fa ferr') +
      box('email', 324, 40, 140, 58, 'c-rose', 'Email', 'restarting') +
      T(240, 124, 'Nobody answers, so the order is stuck too.', { cls: 'fsm fmuted' }) +
      T(16, 168, 'A message', { cls: 'fbold', a: 'start' }) +
      box('orders2', 16, 184, 124, 58, 'c-blue', 'Orders', 'carries on') +
      arrow(140, 213, 176, 213) +
      box('broker', 178, 184, 124, 58, 'c-violet', 'Broker', 'keeps it safe') +
      arrow(302, 213, 338, 213, { dash: true }) +
      box('email2', 340, 184, 124, 58, 'c-blue', 'Email', 'reads it later') +
      T(240, 268, 'The receipt is a little late. The order is fine.', { cls: 'fsm fmuted' }),
    parts: {
      orders: ['Orders, calling', 'It calls the email service and waits for the answer. While it waits, so does the customer.'],
      email: ['Email, called directly', 'It is restarting for a minute. A direct call works only when both sides are running at the same moment.'],
      orders2: ['Orders, sending a message', 'It hands the message to the broker, which takes a moment, and goes on to the next customer.'],
      broker: ['The broker', 'A separate program whose job is to accept messages, keep them safe and hand them out.'],
      email2: ['Email, reading messages', 'When it is running again, it picks up the messages that were waiting.']
    },
    caption: 'The same problem, an email service that is down for a minute, with and without a broker in the middle.'
  };

  DPS.registerPattern({
    id: 'messaging-basics', section: 'microservices', kind: 'lesson', category: 'Foundations', minutes: 15,
    name: 'Messaging basics',
    tagline: 'How services talk by leaving messages for each other, and why a message sometimes arrives twice.',
    lesson: {
      why: `<p>So far one service has always <b>called</b> another and waited for the answer. There is a calmer way: leave a <b>message</b> and carry on. The next few patterns are all built on messages.</p>
<p>You need only a few words to follow them: broker, queue, topic, acknowledgement. This lesson teaches each one with something you can try. No experience with messaging is needed.</p>`,
      before: ['timeout', 'retry'],
      concepts: [
        {
          title: 'Leave a message instead of calling',
          picture: `<p>You phone a friend, and they are in the shower. You can keep calling, or you can send a text. The text waits on their phone, and you get on with your day.</p>`,
          see: { figure: callOrMessage },
          name: `<p>A <dfn>message</dfn> is a small piece of data that one service leaves for another, such as \u201Csend the receipt for order 42\u201D. The program in the middle that keeps and delivers messages is the <dfn>message broker</dfn>. RabbitMQ and Azure Service Bus are two well-known ones.</p>
<p>The service that sends is the <dfn>producer</dfn>. The one that receives is the <dfn>consumer</dfn>. Working this way, without waiting for the other side, is called <dfn>asynchronous</dfn> communication.</p>`
        },
        {
          title: 'A queue: each message goes to one worker',
          picture: `<p>Think of one line at the post office with several open counters. Each customer is served at <b>one</b> counter. When the line gets long, the office opens another counter and the line moves faster.</p>`,
          guide: {
            see: 'A queue of messages and, under it, the email workers that empty it. Each \u2709 is one receipt to send.',
            play: ['Press <b>Place an order</b> three times, then <b>Workers take a message</b>. The oldest message goes first.', 'Press <b>Send the workers away</b> and place two more orders. They are still accepted.', 'Bring the workers back, press <b>Add a worker</b>, and let them take messages. They share the work.'],
            keep: 'The queue holds the work until somebody is free to do it. Each message is done by one worker, however many there are.'
          },
          see: { widget: 'mqQueue' },
          name: `<p>A <dfn>queue</dfn> is a waiting line of messages inside the broker. Several copies of the same service can read from one queue, and each message goes to one of them. They are called <dfn>competing consumers</dfn>, because each one takes the next message it can get.</p>`
        },
        {
          title: 'A topic: everyone who is interested gets a copy',
          picture: `<p>A newsletter is written once, and every subscriber receives their own copy. The writer doesn\u2019t need to know who the subscribers are. If you read yours tomorrow, nobody else has to wait.</p>`,
          guide: {
            see: 'One announcement, <b>OrderPlaced</b>, and the services that listen to it. Each has its own waiting line.',
            play: ['Press <b>Publish OrderPlaced</b>. Every listener receives a copy.', 'Press <b>Handle one</b> for Shipping only. The copies of the others stay where they are.', 'Press <b>Add Analytics</b> and publish again. The new listener gets a copy too, starting from now.'],
            keep: 'With a topic, the sender announces something once and any number of services can react, each at its own pace.'
          },
          see: { widget: 'mqTopic' },
          name: `<p>A <dfn>topic</dfn> delivers a copy of each message to every <dfn>subscriber</dfn>. This style is called <dfn>publish/subscribe</dfn>. It is the {observer} idea, this time between services instead of objects.</p>
<p>The two kinds of delivery fit two kinds of message:</p>
<div class="table-scroll"><table class="notation"><thead><tr><th>Message</th><th>Says</th><th>Usually sent to</th></tr></thead><tbody>
<tr><td><dfn>Command</dfn><br><code class="mq-name">SendReceipt</code></td><td>\u201CPlease do this.\u201D</td><td>a queue, for one receiver</td></tr>
<tr><td><dfn>Event</dfn><br><code class="mq-name">OrderPlaced</code></td><td>\u201CThis happened.\u201D</td><td>a topic, for anyone interested</td></tr></tbody></table></div>`.replace('{observer}', '<a href="#/gof/observer">Observer</a>')
        },
        {
          title: 'Why a message can arrive twice',
          picture: `<p>A courier needs your signature. If you take the parcel but the signature is never recorded, the office has no proof that you got it. To be safe, it sends the parcel again. Better twice than never.</p>`,
          guide: {
            see: 'One message on its way to the email worker, one step at a time. The two boxes show what the broker keeps and what the customer has received.',
            play: ['Follow <b>No crash</b> to the end.', 'Choose <b>Crash before the email</b>. Is the receipt lost?', 'Choose <b>Crash after the email</b>. Count the receipts at the end.'],
            keep: 'The broker deletes a message only when the worker signs for it. If the signature is missing, it delivers again. That is why nothing is lost, and also why a repeat is possible.'
          },
          see: { widget: 'mqAck' },
          name: `<p>The signature is called an <dfn>acknowledgement</dfn>, or <dfn>ack</dfn> for short. Delivering again when no ack arrives is <dfn>redelivery</dfn>. The promise \u201Cit will arrive, perhaps more than once\u201D is <dfn>at-least-once delivery</dfn>, and it is what you normally get from a broker when consumers acknowledge their messages.</p>
<p>A repeat is not a bug in the broker. It is the price of not losing anything.</p>`
        },
        {
          title: 'Making a repeat harmless',
          picture: `<p>Press the button for the elevator twice, and still only one elevator comes. Put a coin in a machine twice, and you have paid twice. Some actions can be repeated safely and others can\u2019t.</p>`,
          guide: {
            see: 'The same message, \u201COrder 42 was paid\u201D, handled in two different ways.',
            play: ['Deliver the message once. Both results are right.', 'Deliver the same message again, two or three times. Compare the two results.'],
            keep: 'You can\u2019t stop repeats from arriving, but you can write the handler so that a repeat changes nothing.'
          },
          see: { widget: 'mqTwice' },
          name: `<p>An action is <dfn>idempotent</dfn> when doing it twice has the same effect as doing it once. Setting a status is idempotent. Adding points is not. You met the same idea in <a href="#/microservices/retry">Retry</a>, where a request could be repeated.</p>
<p>When the action itself can\u2019t be repeated safely, the consumer needs another way to recognize a message it has already handled. There is a pattern for that, and you will learn it soon.</p>`
        }
      ],
      dev: [
        'Give every message a unique id when you create it, and keep the same id when it is sent again.',
        'Acknowledge <b>after</b> the work is done. If you acknowledge first and then crash, the message is lost.',
        'Name commands as orders (<code>SendReceipt</code>) and events in the past tense (<code>OrderPlaced</code>).',
        'Use a direct call when you need the answer right now, for example to show a price. Use a message when the work can happen a little later.'
      ],
      code: `using System.Text;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

var factory = new ConnectionFactory { HostName = "localhost" };
await using var connection = await factory.CreateConnectionAsync();
await using var channel = await connection.CreateChannelAsync();
await channel.QueueDeclareAsync("receipts", durable: true, exclusive: false, autoDelete: false);

// The consumer: do the work first, then acknowledge.
var consumer = new AsyncEventingBasicConsumer(channel);
consumer.ReceivedAsync += async (_, delivery) =>
{
    var orderId = Encoding.UTF8.GetString(delivery.Body.Span);
    Console.WriteLine($"Sending the receipt for order {orderId}");
    await channel.BasicAckAsync(delivery.DeliveryTag, multiple: false);
};
await channel.BasicConsumeAsync("receipts", autoAck: false, consumer);

// The producer: leave a message in the queue and carry on.
await channel.BasicPublishAsync(exchange: "", routingKey: "receipts", body: Encoding.UTF8.GetBytes("42"));
Console.ReadLine();`,
      codeNote: 'One small program plays both parts here, with the RabbitMQ.Client package (version 7). In a real system the producer and the consumer are two services. The exact words differ between brokers: in RabbitMQ a \u201Ctopic\u201D is built from a fanout exchange with one queue per subscriber, in Azure Service Bus it is a topic with subscriptions, and Kafka keeps messages after they are read and remembers how far each group of consumers has got.',
      myths: [
        ['\u201CA message is just a slower call.\u201D', 'The sender does not wait for an answer, and the receiver does not even have to be running. That is a different way of working, not a slower one.'],
        ['\u201CA good broker delivers every message exactly once.\u201D', 'If the ack is lost, the broker can\u2019t know whether the work was done. It has to choose between a possible repeat and a possible loss, and a repeat is easier to handle.'],
        ['\u201CEverything should be a message.\u201D', 'Messages add a broker to run, and results arrive a little later. When you need the answer immediately, a direct call is simpler.']
      ],
      keep: [
        'A message lets a service hand over work without waiting. The broker keeps it until the receiver is ready.',
        'Queue: each message goes to one worker. Topic: every subscriber gets a copy.',
        'The broker deletes a message after the ack. With no ack, it delivers again, so a message can arrive twice.',
        'An idempotent handler gives the same result when a message is repeated.'
      ],
      next: 'outbox'
    },
    quiz: [
      { q: 'The email service is down for five minutes. Orders sends it messages through a broker. What happens to the orders?', options: ['They fail until the email service is back', 'They are accepted, and the receipts go out later', 'They are accepted, but the receipts are lost', 'They wait in the browser of the customer'], answer: 1, explain: 'The broker keeps the messages until the email service can read them. The orders don\u2019t depend on it.' },
      { q: 'Three copies of the email service read from one queue. How many of them handle a given message?', options: ['All three, one after the other', 'None, until two are stopped', 'One of them', 'Two, so that one can check the other'], answer: 2, explain: 'Copies that share a queue split the work: each message is given to one of them.' },
      { q: 'Shipping, Email and Invoicing must all react when an order is placed. What fits best?', options: ['A topic, with each service as a subscriber', 'One queue that all three services share', 'A direct call to whichever service is free', 'A queue with one worker that never stops'], answer: 0, explain: 'A topic gives each subscriber its own copy. On one shared queue, only one of the three would get each message.' },
      { q: 'What does an acknowledgement (ack) tell the broker?', options: ['The message was written correctly', 'The consumer is ready for more work', 'The producer can send the next one', 'The message was handled and can be deleted'], answer: 3, explain: 'Until the ack arrives, the broker keeps its copy and may deliver it again.' },
      { q: 'A worker sends the receipt and then crashes before the ack. What does the broker do?', options: ['It deletes the message, because the work was done', 'It delivers the message again', 'It asks the customer whether the email arrived', 'It returns the message to the producer'], answer: 1, explain: 'The broker sees only that no ack came. It can\u2019t know that the email was sent, so it delivers again.' },
      { q: 'Which of these actions is safe to repeat?', options: ['Add 10 points to the customer', 'Charge the card 20 euros', 'Set the order status to Paid', 'Send one more receipt by email'], answer: 2, explain: 'Setting a value twice leaves the same value, so it is idempotent. The other three have a new effect each time.' }
    ]
  });
})();
