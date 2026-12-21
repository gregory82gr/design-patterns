(function () {
  const { box, arrow } = DPS.fig;
  const L = (id, t) => `<a href="#/ai/${id}">${t || (DPS.findCatalogEntry(id) || { name: id }).name}</a>`;

  const flow = {
    w: 480, h: 470, title: 'One support email, all of Level 1',
    svg: box('mail', 20, 14, 440, 48, 'c-neutral', 'A customer email arrives', '\u201CWhere is order 1042? It\u2019s my son\u2019s birthday!\u201D') +
      arrow(240, 62, 240, 84) +
      box('msgs', 20, 86, 440, 52, 'c-amber', 'Messages and options', 'system rules + the email in <email> tags, temperature 0') +
      arrow(240, 138, 240, 160) +
      box('prompt', 20, 162, 440, 52, 'c-green', 'Prompt patterns', 'role, exact format, examples, delimiters') +
      arrow(240, 214, 240, 236) +
      box('struct', 20, 238, 440, 52, 'c-blue', 'Structured output', 'Ticket { Shipping, Urgent = false, Summary }') +
      arrow(240, 290, 240, 312) +
      box('tool', 20, 314, 440, 52, 'c-violet', 'Function calling', 'GetOrderStatus(1042) \u2192 shipped, arrives Dec 23') +
      arrow(240, 366, 240, 388) +
      box('reply', 20, 390, 440, 64, 'c-rose', 'A checked, streamed reply', 'routed to the shipping team, answer drafted for the customer'),
    parts: {
      mail: ['The input', 'Untrusted text from outside. Everything after this point treats it as data.'],
      msgs: ['Messages and options', `A system message with the rules, a user message with the email, low temperature, a token limit (${L('ai-calling')}).`],
      prompt: ['Prompt patterns', `The rules name the role and the exact output, examples cover the tricky cases, and the email sits inside tags (${L('ai-prompting')}).`],
      struct: ['Structured output', `The model fills in a <code>Ticket</code> record, enforced by a schema; your code validates it before routing (${L('ai-structured')}).`],
      tool: ['Function calling', `To answer, the model asks for <code>GetOrderStatus</code>. Your code checks the order belongs to this customer, runs it, and returns the result (${L('ai-function-calling')}).`],
      reply: ['The reply', 'Checked values drive your code (routing); the text reply can be streamed to a support agent who approves it.']
    },
    caption: 'Each box is one lesson of Level 1. Tap a box to see which part it plays.'
  };

  DPS.registerPattern({
    id: 'ai-l1-checkpoint', section: 'ai', kind: 'lesson', category: 'LLM pattern', level: 1, circle: 3, minutes: 12,
    name: 'Level 1 checkpoint',
    tagline: 'Put the four patterns together on one real feature, see what is still missing, and test yourself on all of Level 1.',
    lesson: {
      why: `<p>You can now call a model, write prompts that survive real inputs, get typed data back and let the model ask your code to act. Here the four come together on one feature: sorting and answering support email. Then we look honestly at what is still missing, which is exactly what Levels 2 to 4 add.</p>`,
      before: ['ai-calling', 'ai-prompting', 'ai-structured', 'ai-function-calling'],
      concepts: [
        {
          title: 'One feature, four patterns',
          picture: `<p>A kitchen line: one cook preps, one cooks, one plates, one checks before the dish leaves. Each station is simple; the order and the hand-offs make the restaurant work.</p>`,
          see: { figure: flow },
          name: `<p>A feature built on a model is a <dfn>pipeline</dfn> of ordinary code around one or more model calls. The model handles language; your code handles rules, data and effects. Keeping that split clear is the most important design habit in this whole section.</p>`
        },
        {
          title: 'What is still missing',
          picture: `<p>A brilliant new colleague now has a phone, a form to fill in and permission to look up orders. They still haven\u2019t read your company handbook, they work one step at a time, and nobody measures their work yet.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Still missing</th><th>Why it matters</th><th>Comes in</th></tr></thead><tbody>
<tr><td>Your documents and policies</td><td>The model doesn\u2019t know your return policy or product manuals, so it may guess (hallucinate).</td><td>Level 2: RAG</td></tr>
<tr><td>Several steps toward a goal</td><td>One question, one tool round. Real tasks need plans, many tools and memory.</td><td>Level 3: agents</td></tr>
<tr><td>Proof that it works</td><td>A test bench of four cases is a start; production needs evaluation, tracing and cost control.</td><td>Level 4: in production</td></tr>
<tr><td>Real security</td><td>Delimiters and least privilege are first steps; attackers will try harder.</td><td>Level 4: security</td></tr>
</tbody></table></div>` },
          name: `<p>These gaps are not flaws of Level 1; they are the reason the next levels exist. Each one is a family of <dfn>patterns</dfn> with names, trade-offs and code, just like the design patterns elsewhere in this app.</p>`
        }
      ],
      keep: [
        'A model call is messages in, one message out; your code keeps the history and checks FinishReason and Usage.',
        'Prompts are code: role, exact format, examples and delimiters, proven by a set of tests.',
        'Structured output gives typed data; validate it before acting on it.',
        'Function calling lets the model ask; your code acts, with permission checks and confirmations.'
      ],
      next: 'ai-rag'
    },
    quiz: [
      { q: 'A chatbot forgets the customer\u2019s name between messages. What should the code do?', options: ['Resend the chat history', 'Raise MaxOutputTokens', 'Lower the temperature', 'Switch to streaming'], answer: 0, explain: 'Calls are stateless; memory is the history your code sends.' },
      { q: 'The answer stops mid-sentence. What do you check first?', options: ['FinishReason and MaxOutputTokens', 'The model\u2019s temperature setting', 'The tool descriptions in use', 'The JSON schema of the reply'], answer: 0, explain: 'FinishReason Length means the token limit cut it off.' },
      { q: 'Which pattern makes a classifier return exactly one label?', options: ['An exact output format rule', 'Streaming the response', 'A longer chat history', 'A higher temperature'], answer: 0, explain: 'Say exactly what to return; structured output makes it even stricter.' },
      { q: 'Untrusted text tries to give the model orders. What is the first defense in the prompt?', options: ['Delimiters and a data-only rule', 'More few-shot examples', 'A bigger context window', 'Asking for JSON output'], answer: 0, explain: 'Fence the input off and declare it data. Enforce what matters in code.' },
      { q: 'You need a category your code can switch on. Best approach?', options: ['GetResponseAsync<T> with an enum', 'Regex on the answer text', 'Ask the model to be careful', 'Stream and read the first word'], answer: 0, explain: 'A typed result with an enum gives a closed set of values, enforced by the schema.' },
      { q: 'The ticket parsed perfectly. Can you act on it right away?', options: ['No, validate the values first', 'Yes, the schema proves it right', 'Yes, if temperature was 0', 'No, parse it a second time'], answer: 0, explain: 'A schema guarantees the shape, not the correctness. Validate against your data and rules.' },
      { q: 'In function calling, what does the model return when it needs data?', options: ['A request: a name and arguments', 'The finished function result', 'An open database connection', 'Compiled C# code to run'], answer: 0, explain: 'It returns a function call request; your code runs the function and sends back the result.' },
      { q: 'Where must the check \u201Cthis order belongs to this customer\u201D live?', options: ['Inside your C# function', 'In the system prompt', 'In the tool description', 'In the few-shot examples'], answer: 0, explain: 'Only code can enforce permissions; prompts can be argued with.' }
    ]
  });
})();
