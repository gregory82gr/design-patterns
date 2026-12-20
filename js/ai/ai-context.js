(function () {
  const { T, box, arrow } = DPS.fig;

  const parts = {
    w: 480, h: 300, title: 'Everything inside one context window',
    svg: `<rect data-k="win" class="fs c-neutral" x="10" y="10" width="460" height="280" rx="14"/>` +
      T(240, 32, 'Context window (for example 200,000 tokens)', { cls: 'fbold' }) +
      box('sys', 30, 48, 420, 40, 'c-violet', 'Instructions (system prompt)') +
      box('docs', 30, 96, 420, 40, 'c-green', 'Documents or data you add') +
      box('hist', 30, 144, 420, 40, 'c-blue', 'The conversation so far') +
      box('q', 30, 192, 420, 40, 'c-amber', 'The new question') +
      box('ans', 30, 240, 420, 40, 'c-rose', 'Room for the answer', null, { dash: true }),
    parts: {
      win: ['The context window', 'The maximum number of tokens the model can handle in one call: everything you send <b>plus</b> everything it writes back.'],
      sys: ['Instructions', 'The rules for the model: its role, its tone, what it must never do. Level 1 covers how to write them.'],
      docs: ['Documents and data', 'Facts the model needs for this question, such as help articles or a customer\u2019s order. Choosing what goes here is the job of RAG (Level 2).'],
      hist: ['The conversation', 'Earlier messages. The model has no memory between calls, so your code sends the history again every time.'],
      q: ['The new question', 'What the user just asked.'],
      ans: ['Room for the answer', 'The answer\u2019s tokens count too. If the window is full, there is no room left to answer.']
    },
    caption: 'The model sees this whole box at once, and nothing outside it.'
  };

  DPS.registerPattern({
    id: 'ai-context', section: 'ai', kind: 'lesson', category: 'Foundations', level: 0, circle: 3, minutes: 12,
    name: 'The context window',
    tagline: 'The model\u2019s short-term memory: what it can see in one call, and what silently falls out.',
    lesson: {
      why: `<p>A model doesn\u2019t remember you. Every call starts blank, and it knows only what fits in the text you send with that call. That text has a size limit, the <b>context window</b>. Most surprising chatbot behavior (\u201Cit forgot my name!\u201D) and most of the patterns in Levels 2 and 3 come down to managing this one box.</p>`,
      before: ['ai-tokens'],
      concepts: [
        {
          title: 'A desk, not a library',
          picture: `<p>Picture a worker at a desk. Whatever papers are on the desk, they can read and use. Anything not on the desk does not exist for them, even if it is in a filing cabinet next door. The desk has a fixed size: put a new page on a full desk and an old one must go.</p>`,
          see: { figure: parts },
          name: `<p>The <dfn>context window</dfn> is the maximum number of tokens the model can take into account in one call, counting both input and output. Everything the model uses to answer must be in it. Modern models have windows from tens of thousands to over a million tokens; a short novel is about 100,000.</p>`
        },
        {
          title: 'The model has no memory between calls',
          picture: `<p>Think of a doctor who sees a new patient every 10 minutes and remembers nothing from earlier visits. To continue your treatment, you bring your file every time. Chat apps do exactly that: they resend the whole conversation with every new message.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>You type</th><th>What the app actually sends</th></tr></thead><tbody>
<tr><td>Hi, I\u2019m Eleni.</td><td><code>[Hi, I\u2019m Eleni.]</code></td></tr>
<tr><td>What\u2019s a good name for a cat?</td><td><code>[Hi, I\u2019m Eleni.] [Nice to meet you!] [What\u2019s a good name for a cat?]</code></td></tr>
<tr><td>What\u2019s my name?</td><td><code>[Hi, I\u2019m Eleni.] [Nice to meet you!] [\u2026cat?] [How about Miso?] [What\u2019s my name?]</code></td></tr>
</tbody></table></div><p class="small muted">The model \u201Cremembers\u201D your name only because the first message is sent again. Each call is longer than the last.</p>` },
          name: `<p>Model calls are <dfn>stateless</dfn>: nothing is kept on the model\u2019s side between calls. The <dfn>conversation history</dfn> is kept by your code and sent again each time. This is why long chats get slower and more expensive, and why \u201Cmemory\u201D for agents (Level 3) is something you build.</p>`
        },
        {
          title: 'When the window is full, the oldest text falls out',
          picture: `<p>Back at the full desk: the worker pushes the oldest page into the bin to make room. Usually that\u2019s fine. Sometimes the oldest page said \u201CIMPORTANT: allergic to peanuts\u201D.</p>`,
          guide: { see: 'A slider for the size of the context window, a bar showing how full it is, the model’s answer to the last question, and the whole conversation with the token count of each message. Messages that don’t fit appear faded and struck through: they are not sent at all.', play: ['Leave the slider at 230: everything fits, and the answer respects the peanut allergy (green).', 'Move the slider slowly left. At about 200 the first message no longer fits and fades out.', 'Read the answer now (red): the model suggests peanuts, confidently, because it never saw the allergy.', 'Move it further left and watch more of the conversation disappear, newest messages last.'], keep: 'The model sees only what is inside the window for this one call. When there isn’t room, the oldest text is usually dropped, and the model gives no warning: it answers with whatever it has. Deciding what stays in the window is your code’s job.' },
          see: { widget: 'context', opts: {
            start: 230, min: 60, max: 260, reserve: 20, keyMsg: 0,
            messages: [
              { r: 'user', text: 'Hi! I\u2019m Eleni. Important: I\u2019m allergic to peanuts.', t: 18 },
              { r: 'model', text: 'Nice to meet you, Eleni. I\u2019ll keep that in mind.', t: 15 },
              { r: 'user', text: 'Can you help me plan a week in Crete?', t: 12 },
              { r: 'model', text: 'Of course! Day 1: Chania old town. Day 2: Balos lagoon. Day 3: Samaria gorge\u2026 (a long plan)', t: 80 },
              { r: 'user', text: 'What should I pack for May?', t: 9 },
              { r: 'model', text: 'Light clothes, a jacket for the evenings, good shoes and sunscreen.', t: 40 },
              { r: 'user', text: 'Can you suggest a snack for the flight?', t: 11 }
            ],
            good: 'Some crackers, dried fruit or a banana. I left out anything with peanuts, since you\u2019re allergic.',
            goodNote: 'The first message is inside the window, so the allergy is taken into account.',
            bad: 'A bag of honey-roasted peanuts travels well and keeps you full!',
            badNote: '\u26A0 The first message fell outside the window. The model never saw the allergy, and it answered confidently anyway.'
          } },
          name: `<p>When a conversation outgrows the window, something must be dropped. The simplest strategy, <dfn>truncation</dfn>, drops the oldest messages. Better strategies keep the instructions and key facts pinned at the top, or replace old messages with a short <dfn>summary</dfn>. The model will not warn you that something is missing; it answers with what it has.</p>`
        },
        {
          title: 'Bigger is not automatically better',
          picture: `<p>A desk the size of a football field holds everything, but finding the one page that matters takes longer, and pages in the middle of the pile get overlooked. A tidy desk with the right five pages often beats a huge messy one.</p>`,
          see: { html: '', bars: [['Fact at the start', 0.92], ['Fact in the middle', 0.61], ['Fact at the end', 0.88]], after: '<p class="small muted">Illustrative: how often a model uses a fact correctly depending on where it sits in a very long prompt. Research (Liu and colleagues, 2023, \u201CLost in the Middle\u201D) found this U shape in many models; newer models are better, but the lesson holds.</p>' },
          name: `<p>Even inside the window, attention is not spread evenly. Facts buried in the middle of a very long prompt are more likely to be ignored, an effect known as <dfn>lost in the middle</dfn>. And every token costs money and time. Deciding what goes into the window, and where, is called <dfn>context engineering</dfn>: it is the core skill behind RAG and agents.</p>`
        }
      ],
      dev: [
        'Your code owns the history. Store it, send it with each call, and decide what to drop when it grows.',
        'Count tokens before sending (the Tokens lesson) and always leave room for the answer.',
        'Put the most important instructions at the start, and repeat critical rules near the end of a long prompt.',
        'Send the few documents that matter, not the whole database. Level 2 is about choosing them.'
      ],
      myths: [
        ['\u201CThe model remembers our earlier chats.\u201D', 'Only if the app sends them again, or stores notes and adds them to the prompt. The model itself keeps nothing.'],
        ['\u201CA million-token window means I don\u2019t need RAG.\u201D', 'Huge prompts are slow, expensive and get lost in the middle. Picking the right few pages still wins most of the time.']
      ],
      keep: [
        'The context window is everything the model can see in one call, input and output together, counted in tokens.',
        'Calls are stateless: the conversation is resent each time by your code.',
        'When the window fills up, something is dropped, and the model will not tell you.',
        'More context is not always better: the middle of long prompts is used less well, and every token costs.'
      ],
      next: 'ai-hallucination'
    },
    quiz: [
      { q: 'What does the context window limit?', options: ['The tokens of one call, input plus output', 'The number of users who can chat at once', 'How many calls you can make per day', 'The size of the model\u2019s training data'], answer: 0, explain: 'It is the token budget of a single call, and the answer counts toward it.' },
      { q: 'A chatbot answers \u201CWhat\u2019s my name?\u201D correctly. Why can it do that?', options: ['The app resent the earlier messages', 'The model saved your name on its server', 'The model guessed it from your accent', 'Names are kept in the model\u2019s training'], answer: 0, explain: 'Calls are stateless; the history, including your name, is sent again with every message.' },
      { q: 'A long chat forgets an instruction from the very first message. What most likely happened?', options: ['The first message was dropped to fit the window', 'The model chose to disobey the instruction', 'The instruction expired after ten minutes', 'The tokenizer could not read that message'], answer: 0, explain: 'When the conversation outgrows the window, the oldest messages are usually truncated first.' },
      { q: 'You put a key fact in the middle of a very long prompt. What is the risk?', options: ['The model may overlook it', 'The model will repeat it twice', 'The call will be rejected', 'The fact will be moved to the end'], answer: 0, explain: 'The \u201Clost in the middle\u201D effect: facts in the middle of long contexts are used less reliably.' },
      { q: 'Why do long conversations get slower and more expensive?', options: ['The whole history is sent with every message', 'The model gets tired as the chat goes on', 'The provider adds a fee after ten messages', 'Old messages are translated each time'], answer: 0, explain: 'Each call contains all earlier messages, so the input grows with every turn.' },
      { q: 'What is a better way to handle a conversation that no longer fits?', options: ['Keep key facts pinned and summarize old turns', 'Delete the instructions to make room', 'Send only the very last message each time', 'Split each message into single letters'], answer: 0, explain: 'Pin what must not be lost and compress the rest; plain truncation can drop exactly the wrong thing.' }
    ]
  });
})();
