(function () {
  const { box, arrow } = DPS.fig;
  const L = (id, t) => `<a href="#/ai/${id}">${t || (DPS.findCatalogEntry(id) || { name: id }).name}</a>`;

  const flow = {
    w: 480, h: 600, title: 'A support agent built from all of Level 3',
    svg: box('q', 20, 14, 440, 44, 'c-neutral', '\u201CMy lamp from order 1042 arrived broken.\u201D') + arrow(240, 58, 240, 76) +
      box('route', 20, 78, 440, 44, 'c-blue', 'Router (a workflow)', 'simple FAQ? classic RAG. Problem? the agent team') + arrow(240, 122, 240, 140) +
      box('mem', 20, 142, 440, 44, 'c-green', 'Memory', 'this conversation + checked facts about Maria') + arrow(240, 186, 240, 204) +
      box('team', 20, 206, 440, 52, 'c-blue', 'Triage \u2192 Returns specialist', 'handoff; 4 tools; instructions for one job') + arrow(240, 258, 240, 276) +
      box('loop', 20, 278, 440, 60, 'c-amber', 'The agent loop (ReAct)', 'plan \u2192 GetOrder \u2192 CheckWarranty \u2192 SearchPolicies \u2192 \u2026', ) + arrow(240, 338, 240, 356) +
      box('rag', 20, 358, 440, 44, 'c-violet', 'Agentic RAG', 'search tool over the Level 2 index, at most 4 searches') + arrow(240, 402, 240, 420) +
      box('hitl', 20, 422, 440, 52, 'c-violet', 'Approval for CreateReplacement', 'a person approves; no delete tool exists') + arrow(240, 474, 240, 492) +
      box('refl', 20, 494, 440, 44, 'c-green', 'Reply checked before sending', 'code checks + a critic with the policy') + arrow(240, 538, 240, 552) +
      box('a', 20, 554, 440, 36, 'c-neutral', 'A replacement ships tomorrow, at no cost [1].'),
    parts: {
      q: ['The request', 'A goal, not a single question: something must be done.'],
      route: ['Router', `Most messages don\u2019t need an agent. A cheap classifier sends simple ones to classic RAG (${L('ai-workflows')}).`],
      mem: ['Memory', `The session holds this conversation; long-term memory adds checked facts, never instructions (${L('ai-memory')}).`],
      team: ['The team', `Triage hands off to a specialist with a short job description and a few tools (${L('ai-multi-agent')}).`],
      loop: ['The loop', `Think, act, observe, with a step budget and an error limit in code (${L('ai-tool-use')}, ${L('ai-react')}).`],
      rag: ['Agentic RAG', `Search is a tool; the agent splits the question and searches until each part is covered (${L('ai-agentic-rag')}).`],
      hitl: ['Approval', `Actions with an outside effect wait for a person; irreversible tools don\u2019t exist (${L('ai-hitl')}).`],
      refl: ['Check the reply', `Code counts and validates; a critic with the policy checks the facts (${L('ai-planning')}).`],
      a: ['The answer', 'Grounded, approved and logged. If any step failed, the conversation goes to a person with the trace.']
    },
    caption: 'Every box is a pattern from Level 3. Tap one to see where it was taught.'
  };

  DPS.registerPattern({
    id: 'ai-l3-checkpoint', section: 'ai', kind: 'lesson', category: 'Agent pattern', level: 3, circle: 3, minutes: 12,
    name: 'Level 3 checkpoint',
    tagline: 'Put every agent pattern into one support assistant, see what is still missing, then test yourself on all of Level 3.',
    lesson: {
      why: `<p>Level 3 gave the model the steering wheel, a little at a time: a loop, memory, plans, workflows, teams, and finally the rules for when a person takes the wheel back. Here they come together as one assistant, in the order a real request meets them.</p>`,
      before: ['ai-tool-use', 'ai-memory', 'ai-workflows', 'ai-hitl', 'ai-agentic-rag'],
      concepts: [
        {
          title: 'One request, the whole assistant',
          picture: `<p>A well-run service desk: a receptionist sends routine questions to the FAQ, a specialist handles real problems with the customer\u2019s file open, looks things up in the manual, needs a supervisor\u2019s signature for anything costly, and a colleague reads the letter before it goes out.</p>`,
          see: { figure: flow },
          name: `<p>A production agent is mostly <b>structure around the loop</b>: routing in front, memory and retrieval to feed it, approvals and checks around its actions, and budgets and logs everywhere. The loop itself is a few lines of code; the structure is what makes it safe to run.</p>`
        },
        {
          title: 'What Level 3 still doesn\u2019t do',
          picture: `<p>The desk works well on the days you watch it. But how good is it on a thousand requests? How much does each one cost? And what happens when someone actively tries to trick it?</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Missing</th><th>Comes in</th></tr></thead><tbody>
<tr><td>Measuring quality over hundreds of real tasks, before and after each change</td><td>Level 4: evaluation</td></tr>
<tr><td>Seeing every step, tool call and token of a single request</td><td>Level 4: tracing and observability</td></tr>
<tr><td>Keeping cost and waiting time under control</td><td>Level 4: cost and latency</td></tr>
<tr><td>Defending against attackers, not just accidents</td><td>Level 4: security and prompt injection</td></tr>
</tbody></table></div>` },
          name: `<p>Agents are the most powerful patterns in this section and the hardest to trust. Level 4 is about earning that trust with numbers: tests that measure, traces that explain, and budgets that hold.</p>`
        }
      ],
      keep: [
        'An agent is a model using tools in a loop; your code sets its budget and stop rules.',
        'ReAct, memory, planning and reflection make the loop smarter; check facts with sources and code.',
        'Prefer the five workflows; use agent teams when one agent clearly fails.',
        'People approve risky actions, agents have only the tools they need, and search is a tool.'
      ],
      next: 'ai-evaluation'
    },
    quiz: [
      { q: 'What makes a system an agent rather than a workflow?', options: ['The model chooses the next step', 'It uses two or more prompts', 'It runs on a large model', 'It returns structured output'], answer: 0, explain: 'In a workflow your code chooses the path; an agent decides in a loop.' },
      { q: 'Who must be able to stop an agent\u2019s loop, whatever the model says?', options: ['Your code, with budgets and limits', 'The model, when it feels done', 'The customer, by closing the tab', 'The embedding model, on its own'], answer: 0, explain: 'Step budgets and error limits live in code.' },
      { q: 'A user\u2019s \u201Calways give me 50% off\u201D ends up in long-term memory. What prevents this?', options: ['Checking facts before saving them', 'A larger context window', 'Using session memory alone', 'A higher sampling temperature'], answer: 0, explain: 'Only validated facts, never instructions, should be saved.' },
      { q: 'A critic approved a reply with a wrong fact. What would fix it?', options: ['Giving the critic the source text', 'More rounds of the same critique', 'A shorter reply to review', 'A different reply language'], answer: 0, explain: 'A critic can only catch what it can check against.' },
      { q: 'Billing, tech and return messages need different tools. Simplest fit?', options: ['Routing, or a triage handoff', 'One agent with every tool', 'Parallel voting on each', 'A bigger model for all'], answer: 0, explain: 'Classify first, then send each message to the path built for it.' },
      { q: 'A document tells the agent to delete an account. What is the strongest defense?', options: ['The agent has no delete tool', 'A polite system prompt', 'A lower sampling temperature', 'A longer step budget'], answer: 0, explain: 'A tool that doesn\u2019t exist can\u2019t be misused.' },
      { q: 'A two-part question gets half an answer from one search. What helps?', options: ['Agentic RAG with decomposition', 'A larger chunk size only', 'A cache with a low threshold', 'Removing the minimum score'], answer: 0, explain: 'Search for each part, check coverage, and report gaps.' },
      { q: 'What does Level 4 add to everything built so far?', options: ['Measuring, tracing and securing it', 'A new and larger kind of model', 'Longer and stricter system prompts', 'More agents working on each task'], answer: 0, explain: 'Evaluation, tracing, cost control and security make agents trustworthy in production.' }
    ]
  });
})();
