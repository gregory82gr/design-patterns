(function () {
  DPS.registerPattern({
    id: 'ai-tool-use', section: 'ai', kind: 'lesson', category: 'Agent pattern', level: 3, circle: 0, minutes: 14,
    name: 'Tool use and the agent loop',
    tagline: 'Give the model tools and let it keep going: act, look at the result, decide again, until the job is done.',
    lesson: {
      why: `<p>Until now, <b>your code</b> decided every step. In Level 1 the model could ask for one function; in Level 2 your code searched, then asked the model to answer. That is safe and predictable, but every new kind of problem needs new code.</p>
<p>An <b>agent</b> turns this around: you give the model a goal and some tools, and it decides which tool to use next, looks at the result, and decides again. This lesson is the center of Level 3. Everything after it (memory, planning, workflows, teams, approvals) is built around this one loop.</p>`,
      before: ['ai-function-calling', 'ai-context', 'ai-rag'],
      concepts: [
        {
          title: 'From one function call to a loop',
          picture: `<p>A new employee with a checklist does exactly the listed steps. An experienced colleague gets a goal (\u201Csort out this customer\u2019s broken lamp\u201D), and keeps going on their own: look up the order, check the warranty, send a replacement, and stop when the customer is helped.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th></th><th>Who decides the next step?</th><th>Example</th></tr></thead><tbody>
<tr><td>Plain code</td><td>Your code, always</td><td>An order form</td></tr>
<tr><td>One model call</td><td>Your code; the model only writes</td><td>Summarize this email (Level 1)</td></tr>
<tr><td>Workflow</td><td>Your code chooses the path; models do the steps</td><td>RAG pipeline (Level 2)</td></tr>
<tr><td>Agent</td><td>The model, in a loop, until it decides it is done</td><td>Sort out the broken lamp</td></tr>
</tbody></table></div>
<p class="small">Each row gives the model more freedom, and makes the result less predictable. Move down only when the row above can\u2019t do the job.</p>` },
          name: `<p>An <dfn>agent</dfn> is a model that uses tools in a loop to reach a goal, deciding each next step from the results so far. The amount of freedom it gets is its <dfn>autonomy</dfn>. Anthropic\u2019s guide <em>Building effective agents</em> puts it simply: use the simplest solution that works, and add autonomy only when it clearly helps.</p>`
        },
        {
          title: 'The loop: think, act, observe',
          picture: `<p>Cooking without a recipe: taste, add salt, taste again, add lemon, taste again, and stop when it is good. Each taste decides the next move. You also stop if the pot is burning, even if the dish isn\u2019t finished.</p>`,
          guide: { see: 'A customer message, then the agent\u2019s steps one by one: a <b>Thought</b> (what the model decides), an <b>Action</b> (the tool it asks for), and an <b>Observation</b> (the result your code sends back). Below, a counter of model calls, tool calls and tokens.', play: ['Press <b>Next step</b> a few times on <b>Broken lamp</b>. Notice that after every observation the model thinks again.', 'Press <b>Run to the end</b> and count the model calls. Each round re-sends the whole conversation so far.', 'Choose <b>A tool is down</b>: the warranty service fails twice. What does the agent do instead of guessing?', 'Choose <b>Vague request</b>, then move <b>Max tool calls</b> from 6 down to 2. Who stops the loop: the model or your code?'], keep: 'An agent is just the function-calling loop from Level 1, repeated until the model says it is done. Each round is a full model call, so cost grows with every step. The model decides when it has finished, but your code must decide when to stop it anyway: a step budget and an error limit are not optional.' },
          see: { widget: 'agentloop' },
          name: `<p>This is the <dfn>agent loop</dfn>: the model reasons, picks a <dfn>tool</dfn>, your code runs it, the <dfn>observation</dfn> goes back into the conversation, and the model decides again. It ends when the model gives a final answer, or when a <dfn>stop condition</dfn> in your code (a step budget, an error limit, a time limit) ends it first.</p>`
        },
        {
          title: 'Good tools make good agents',
          picture: `<p>A carpenter with three good tools, each clearly labeled, works better than one with fifty unlabeled tools in a heap. The same goes for an agent: it chooses tools by reading their names and descriptions.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Weak tool</th><th>Better tool</th></tr></thead><tbody>
<tr><td><code>DoOrder(string action, string data)</code></td><td><code>GetOrder(int orderId)</code> and <code>CreateReplacement(int orderId)</code>: one job each</td></tr>
<tr><td>Description: \u201CWarranty.\u201D</td><td>\u201CChecks whether a product is still under warranty. Use before offering a repair or replacement.\u201D</td></tr>
<tr><td>Throws an exception with a stack trace</td><td>Returns \u201CError: warranty service timed out. Try again later.\u201D</td></tr>
<tr><td>Returns the whole customer record</td><td>Returns only the fields the task needs</td></tr>
<tr><td>Can delete anything</td><td>Can do only what this agent\u2019s job needs (least privilege)</td></tr>
</tbody></table></div>` },
          name: `<p>Designing tools for a model is called the <dfn>agent\u2013computer interface</dfn>: clear names, one job per tool, precise descriptions, small results and readable errors. Most agent bugs are really tool bugs. Microsoft\u2019s <b>Agent Framework</b> (<code>Microsoft.Agents.AI</code>) builds the loop on top of the <code>IChatClient</code> you already know.</p>`
        }
      ],
      hood: [
        {
          title: 'Why do agents get expensive so fast?',
          html: `<p>Every round sends the whole conversation again: instructions, tool descriptions, the customer\u2019s message and every earlier action and observation. If round 1 sends 1,000 tokens and each round adds 300, round 10 sends 3,700 tokens, and the ten rounds together send about 23,500. Cost grows roughly with the <b>square</b> of the number of steps. That is why budgets, short tool results and fewer, better tools matter so much.</p>`
        }
      ],
      dev: [
        'Start with a workflow (your code decides). Move to an agent only when the steps really can\u2019t be known in advance.',
        'Always set a step budget and an error limit in code. <code>FunctionInvokingChatClient</code> has <code>MaximumIterationsPerRequest</code> and <code>MaximumConsecutiveErrorsPerRequest</code>.',
        'Log every thought, tool call, argument and result. You will need the trace the first time an agent does something odd (Level 4 covers tracing).',
        'Test tools on their own with ordinary unit tests; then test the agent on a set of real tasks.'
      ],
      code: `using System.ComponentModel;
using Microsoft.Agents.AI;
using Microsoft.Extensions.AI;

// An agent = a model + instructions + tools. It runs the loop for you.
AIAgent agent = chatClient.AsAIAgent(
    name: "Support",
    instructions: """
        You help customers of a lamp shop.
        Use the tools to check facts. Never guess an order's status.
        When the problem is solved, or you can't solve it, say so and stop.
        """,
    tools: [
        AIFunctionFactory.Create(GetOrder),
        AIFunctionFactory.Create(CheckWarranty),
        AIFunctionFactory.Create(CreateReplacement)
    ]);

AgentResponse response = await agent.RunAsync("My lamp from order 1042 arrived broken.");
Console.WriteLine(response.Text);

// The loop needs a hard stop that doesn't depend on the model:
IChatClient limited = baseClient.AsBuilder()
    .UseFunctionInvocation(configure: f =>
    {
        f.MaximumIterationsPerRequest = 8;          // at most 8 rounds of tool calls
        f.MaximumConsecutiveErrorsPerRequest = 2;   // stop after 2 failing calls in a row
    })
    .Build();

[Description("Gets an order: product, delivery date, status.")]
static Order GetOrder(int orderId) => new(orderId, "Aurora lamp", new DateOnly(2026, 12, 2), "delivered");

[Description("Checks whether a product is still under warranty.")]
static bool CheckWarranty(string product, DateOnly deliveredOn)
    => deliveredOn.AddYears(2) > DateOnly.FromDateTime(DateTime.Today);

[Description("Ships a free replacement for a broken product.")]
static string CreateReplacement(int orderId) => $"R-{orderId}-1";

record Order(int Id, string Product, DateOnly DeliveredOn, string Status);`,
      codeNote: 'Compiled against Microsoft.Agents.AI 1.29 (Microsoft Agent Framework) and Microsoft.Extensions.AI 11.1. <code>chatClient</code> is any <code>IChatClient</code>, created as in Calling a model from C#.',
      myths: [
        ['\u201CAn agent is a new kind of model.\u201D', 'It is an ordinary model in a loop with tools. The intelligence is the model\u2019s; the loop, the tools and the limits are your code.'],
        ['\u201CThe model will know when to stop.\u201D', 'Usually, not always. A vague goal or a failing tool can keep it going. Your code needs its own stop rules.'],
        ['\u201CMore tools make a smarter agent.\u201D', 'More tools make choosing harder. A few clear tools beat many overlapping ones.']
      ],
      keep: [
        'An agent is a model that uses tools in a loop and decides each next step from the results.',
        'Each round is a full model call; cost and risk grow with every step.',
        'Your code sets the stop rules: step budget, error limit, time limit.',
        'Use the least autonomy that does the job; good, narrow tools make good agents.'
      ],
      next: 'ai-react'
    },
    quiz: [
      { q: 'What makes something an agent rather than a workflow?', options: ['The model decides the next step', 'It uses more than one prompt', 'It calls a large model', 'It uses structured output'], answer: 0, explain: 'In a workflow your code chooses the path; in an agent the model does, in a loop.' },
      { q: 'What goes back to the model after a tool runs?', options: ['The tool\u2019s result, as an observation', 'Nothing, the loop simply ends', 'Only a success or failure flag', 'A brand new system message'], answer: 0, explain: 'The result is added to the conversation, and the model decides the next step from it.' },
      { q: 'A vague request keeps an agent searching. What should stop it?', options: ['A step budget in your code', 'A higher temperature', 'A longer system prompt', 'More search tools to try'], answer: 0, explain: 'Stop rules must not depend on the model: budgets and error limits live in your code.' },
      { q: 'A tool fails twice in a row. What is the safe behavior?', options: ['Stop and hand over to a person', 'Guess the result and continue', 'Call it a hundred more times', 'Remove the tool and continue'], answer: 0, explain: 'An error limit stops the loop; the agent reports the problem instead of inventing an answer.' },
      { q: 'Why does a 10-step agent cost much more than 10 short calls?', options: ['Each round re-sends everything so far', 'Agents use bigger embeddings', 'Tools are billed per character', 'The model trains during the loop'], answer: 0, explain: 'The conversation grows every round and is sent again in full each time.' },
      { q: 'Which tool design is best for an agent?', options: ['One clear job and a precise description', 'One tool that does everything by flags', 'Many tools with similar names', 'A tool that returns all the data'], answer: 0, explain: 'The model picks tools by name and description; narrow, clearly described tools are chosen correctly.' }
    ]
  });
})();
