(function () {
  DPS.registerPattern({
    id: 'ai-react', section: 'ai', kind: 'lesson', category: 'Agent pattern', level: 3, circle: 0, minutes: 11,
    name: 'ReAct',
    tagline: 'Reason, then act, then reason about what you saw: the pattern behind almost every agent.',
    lesson: {
      why: `<p>The agent loop says <em>what</em> happens: think, act, observe. <b>ReAct</b> (short for <b>Re</b>ason + <b>Act</b>) is the discovery that the two halves need each other. A model that only reasons invents facts. A model that only acts calls tools without asking why. Together, each thought chooses the next action, and each observation corrects the next thought.</p>`,
      before: ['ai-tool-use', 'ai-prompting', 'ai-hallucination'],
      concepts: [
        {
          title: 'Thinking alone, acting alone, or both',
          picture: `<p>A detective who only thinks, in an armchair, builds a beautiful theory on guesses. One who only collects evidence ends up with a pile of facts and no conclusion. A good detective alternates: \u201CIf it was the gardener, his boots will be muddy. Check the boots.\u201D</p>`,
          guide: { see: 'The same question answered in three styles. The tools know the real prices and the shipping rule (shown on top). Each step is labeled Thought, Action or Observation.', play: ['Choose <b>Reason only</b> and run it: neat reasoning, but where do the numbers come from?', 'Choose <b>Act only</b>: real prices, but which part of the question was never checked?', 'Choose <b>ReAct</b> and step through slowly. Find the thought that made the agent check shipping.', 'Compare the number of tool calls: ReAct used more, and was the only one that was right.'], keep: 'Reasoning without actions hallucinates; actions without reasoning miss what the question really asks. ReAct interleaves them: a thought says what is missing, an action fetches it, and the observation changes the next thought.' },
          see: { widget: 'reactrace' },
          name: `<p><dfn>ReAct</dfn> (Yao and others, 2022) is a prompting pattern in which the model writes a <b>Thought</b>, then an <b>Action</b>, then reads the <b>Observation</b>, and repeats. It combines step-by-step reasoning (from Prompt patterns) with tool use, and is the basis of most agents today.</p>`
        },
        {
          title: 'ReAct today: built into the model',
          picture: `<p>Early cars needed a crank at the front to start. Now it is a button, but the engine still works the same way.</p>`,
          see: { html: `<div class="split2"><div><p class="small-label muted">2022: ReAct as text in the prompt</p><pre class="raw">Thought: I need both prices.
Action: GetPrice[Aurora]
Observation: 52 euros
Thought: Now shipping ...</pre><p class="small">Your code parsed \u201CAction:\u201D lines with regular expressions.</p></div><div><p class="small-label muted">Today: native function calling</p><pre class="raw">assistant: (thinking) need both prices
assistant: call GetPrice {"product":"Aurora"}
tool:      52
assistant: call GetShipping ...</pre><p class="small">The model emits structured tool calls; reasoning models think before each one.</p></div></div>` },
          name: `<p>Modern models do ReAct natively: <dfn>function calling</dfn> replaces the parsed \u201CAction:\u201D text, and <dfn>reasoning models</dfn> think before each call. You still get the benefit by asking for it: tell the agent to plan before acting, to check whether results answer every part of the question, and to stop when they do.</p>`
        }
      ],
      dev: [
        'In the instructions, ask the agent to say what it still needs before each tool call, and to check every part of the question before answering.',
        'Log the reasoning (where the provider exposes it) next to each tool call; a wrong thought is often visible one step before the wrong action.',
        'Don\u2019t show the raw reasoning to customers; show the final answer.',
        'If you build ReAct as text yourself (old models, small local models), parse strictly and treat a malformed action as an error observation.'
      ],
      code: `AIAgent agent = chatClient.AsAIAgent(
    name: "Shop assistant",
    instructions: """
        You answer questions about prices and delivery.
        Before each tool call, decide what information is still missing.
        After each result, check: does it change your plan?
        Answer only when every part of the question is covered by tool results.
        Show your calculation in the answer.
        """,
    tools: [AIFunctionFactory.Create(GetPrice), AIFunctionFactory.Create(GetShipping)]);

AgentResponse r = await agent.RunAsync(
    "Which lamp costs me less, delivered to Cyprus: Aurora or Luna?");`,
      codeNote: 'The same agent API as Tool use and the agent loop. The ReAct behavior comes from the model plus these instructions; there is no separate ReAct class.',
      myths: [
        ['\u201CReAct is a library.\u201D', 'It is a pattern: interleaved reasoning and acting. Every agent framework implements some version of it.'],
        ['\u201CIf the reasoning sounds good, the answer is right.\u201D', 'Reasoning is only as good as the facts it rests on. Check that each claim came from an observation.']
      ],
      keep: [
        'ReAct = Reason + Act: thought, action, observation, repeated.',
        'Reasoning alone invents facts; acting alone misses the point of the question.',
        'Modern models do it natively through function calling and built-in reasoning.',
        'Instructions still help: say what is missing, check every part, then answer.'
      ],
      next: 'ai-memory'
    },
    quiz: [
      { q: 'What does ReAct stand for?', options: ['Reason and act', 'React to errors', 'Retrieve and act', 'Reactive agents'], answer: 0, explain: 'Reasoning and acting, interleaved.' },
      { q: 'A model only reasons, with no tools. What is the main risk?', options: ['It invents the facts it reasons with', 'It calls far too many tools', 'It answers much too slowly', 'It can\u2019t write a sentence'], answer: 0, explain: 'With nothing to check against, the reasoning rests on guesses.' },
      { q: 'The act-only agent got real prices but a wrong answer. Why?', options: ['It never asked what the question needed', 'The tool returned wrong prices', 'The temperature was too high', 'It used too few tokens to think'], answer: 0, explain: 'Without a thought step, nobody noticed that \u201Cdelivered\u201D meant shipping must be checked.' },
      { q: 'How do modern models express the \u201CAction\u201D step?', options: ['As structured function calls', 'As lines your code must parse', 'As emails to the user', 'As changes to their weights'], answer: 0, explain: 'Native function calling replaced the parsed text format of early ReAct.' },
      { q: 'Which instruction best supports ReAct behavior?', options: ['Check every part is covered first', 'Always answer in one sentence', 'Never use more than one tool', 'Answer before using any tool'], answer: 0, explain: 'It makes the model compare observations with the question before answering.' }
    ]
  });
})();
