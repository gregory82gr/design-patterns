(function () {
  DPS.registerPattern({
    id: 'ai-workflows', section: 'ai', kind: 'lesson', category: 'Foundations', level: 3, circle: 2, minutes: 14,
    name: 'The five workflows',
    tagline: 'Prompt chaining, routing, parallelization, orchestrator\u2013workers and evaluator\u2013optimizer: the patterns to try before a free agent.',
    lesson: {
      why: `<p>Most useful \u201Cagent\u201D systems in production are not free-running agents. They are <b>workflows</b>: models and tools joined by paths that your code defines. They are cheaper, faster, easier to test and easier to explain when something goes wrong.</p>
<p>Anthropic\u2019s guide <em>Building effective agents</em> (2024) named five workflows that cover most needs. Each is a design pattern in the sense of this app: a named, reusable answer to a recurring problem.</p>`,
      before: ['ai-tool-use', 'ai-planning', 'ai-caching-routing'],
      concepts: [
        {
          title: 'Five shapes, one shop',
          picture: `<p>A restaurant kitchen: an assembly line for the starters (chaining), a head waiter who sends each order to the right station (routing), three cooks preparing parts of a dish at once (parallel), a head chef who decides what each cook does for a special order (orchestrator), and a taster who sends a plate back until it is right (evaluator).</p>`,
          guide: { see: 'One pattern at a time: its shape as a small diagram (boxes are model calls or code steps, arrows are the flow), an example from the lamp shop, when to use it and what it costs. The last tab, <b>Agent</b>, is there for contrast.', play: ['Open each of the five patterns and look at the shape: a line, a fork, a fan, a planner or a loop.', 'Compare <b>Orchestrator\u2013workers</b> with <b>Parallelization</b>: both fan out. Who decides the branches in each?', 'Compare <b>Evaluator\u2013optimizer</b> with the reflection widget from Planning and reflection.', 'Open <b>Agent</b> last and read its cost line. Why is it the last thing to try?'], keep: 'Every workflow fixes the shape in code and lets models fill in the boxes. Chaining is a line, routing a switch, parallelization a fan, orchestrator\u2013workers a fan whose branches a model chooses, evaluator\u2013optimizer a loop with a judge. A free agent is the only shape that the model draws itself.' },
          see: { widget: 'workflows' },
          name: `<p><dfn>Prompt chaining</dfn>: fixed steps, each call working on the previous one\u2019s output, with code checks (\u201Cgates\u201D) between. <dfn>Routing</dfn>: classify, then send to a specialized path. <dfn>Parallelization</dfn>: independent calls at the same time, by splitting the work (sectioning) or repeating it to compare (voting). <dfn>Orchestrator\u2013workers</dfn>: a model breaks the task into subtasks at run time and combines the results. <dfn>Evaluator\u2013optimizer</dfn>: one call produces, another judges and gives feedback, in a loop.</p>`
        },
        {
          title: 'Which one fits?',
          picture: `<p>A carpenter doesn\u2019t ask \u201Cwhat is the most powerful tool?\u201D but \u201Cwhat does this joint need?\u201D</p>`,
          guide: { see: 'Five real tasks from the shop. For each, choose the workflow that fits; the explanation appears when you pick the right one.', play: ['Read each task and look for the clue: fixed steps? groups? independent parts? unknown parts? clear criteria?', 'Pick a pattern for each. A wrong pick says so; try again.', 'When all five match, notice what none of them needed.'], keep: 'Ask what you know in advance. Known steps: chaining. Known categories: routing. Independent parts: parallelization. Parts you can\u2019t predict: orchestrator\u2013workers. Clear quality criteria: evaluator\u2013optimizer. Only when you know almost nothing in advance do you need a free agent.' },
          see: { widget: 'wfpick' },
          name: `<p>The workflows <b>combine</b>: a router whose billing branch is a chain, whose last step is an evaluator\u2013optimizer loop. Microsoft Agent Framework has <dfn>workflows</dfn> as a first-class feature: graphs of agents and code steps (executors) with sequential, concurrent, handoff and group-chat builders, checkpoints and human approval steps.</p>`
        }
      ],
      dev: [
        'Start with the simplest workflow that works; measure before adding steps or agents.',
        'Put code checks between steps (\u201Cgates\u201D): did step 1 really find an order number? If not, stop early.',
        'Each box in a workflow can use a different model: a small one for routing, a strong one for the hard step.',
        'In Agent Framework, <code>AgentWorkflowBuilder.BuildSequential</code> and <code>BuildConcurrent</code> cover chaining and parallelization; a workflow can be turned into an agent with <code>AsAIAgent()</code>.'
      ],
      code: `using Microsoft.Agents.AI;
using Microsoft.Agents.AI.Workflows;

AIAgent writer   = chatClient.AsAIAgent(name: "Writer",   instructions: "Write a reply to the customer.");
AIAgent reviewer = chatClient.AsAIAgent(name: "Reviewer", instructions: "Check tone and facts; return the corrected reply.");

// Prompt chaining: writer, then reviewer.
Workflow chain = AgentWorkflowBuilder.BuildSequential([writer, reviewer]);

// Parallelization: three specialists look at the same email at the same time.
AIAgent tone   = chatClient.AsAIAgent(name: "Tone",   instructions: "Rate the tone of the email.");
AIAgent intent = chatClient.AsAIAgent(name: "Intent", instructions: "Name what the customer wants.");
AIAgent risk   = chatClient.AsAIAgent(name: "Risk",   instructions: "Flag legal or safety risk.");
Workflow fanOut = AgentWorkflowBuilder.BuildConcurrent([tone, intent, risk]);

// A workflow can be used like any agent.
AgentResponse r = await chain.AsAIAgent().RunAsync("My lamp arrived broken.");
Console.WriteLine(r.Text);`,
      codeNote: 'Compiled against Microsoft.Agents.AI.Workflows 1.29. Routing and evaluator\u2013optimizer are often plain C#: a <code>switch</code> on a structured-output label, and the <code>for</code> loop from Planning and reflection.',
      myths: [
        ['\u201CWorkflows are a lesser kind of agent.\u201D', 'They are the right tool for most tasks: predictable, testable and cheaper. Many products called agents are workflows inside.'],
        ['\u201CParallel calls are always faster and better.\u201D', 'Faster, yes, if the parts are independent. Better only if combining the results is done carefully.']
      ],
      keep: [
        'Workflows: your code fixes the shape, models fill the boxes.',
        'Chaining (line), routing (switch), parallelization (fan), orchestrator\u2013workers (planned fan), evaluator\u2013optimizer (loop with a judge).',
        'Choose by what you know in advance; combine them freely.',
        'Use a free agent only when the steps can\u2019t be predicted.'
      ],
      next: 'ai-multi-agent'
    },
    quiz: [
      { q: 'Emails always need: extract facts, check them, write the reply. Which workflow?', options: ['Prompt chaining', 'Orchestrator\u2013workers', 'A free-running agent', 'Parallel voting'], answer: 0, explain: 'Fixed steps known in advance, with a gate between them.' },
      { q: 'What separates orchestrator\u2013workers from parallelization?', options: ['A model chooses the subtasks', 'The workers run one at a time', 'It uses only one model call', 'It never combines the results'], answer: 0, explain: 'In parallelization your code fixes the branches; the orchestrator decides them at run time.' },
      { q: 'You ask three times and keep the majority answer. What is this?', options: ['Parallelization by voting', 'Prompt chaining in a line', 'Routing to specialists', 'Replanning after failure'], answer: 0, explain: 'Voting is the form of parallelization that repeats the same task.' },
      { q: 'What is a \u201Cgate\u201D in a prompt chain?', options: ['A code check between steps', 'A firewall for the model', 'A paid tier of the model API', 'The first prompt in the chain'], answer: 0, explain: 'A gate checks a step\u2019s output and stops the chain early if it is wrong.' },
      { q: 'Why try a workflow before a free agent?', options: ['It is cheaper and easier to test', 'It always gives better answers', 'Agents can\u2019t use tools', 'Workflows need no model'], answer: 0, explain: 'A fixed shape is predictable, testable and cheaper.' },
      { q: 'Writer drafts, a judge scores against criteria, repeat. Which workflow?', options: ['Evaluator\u2013optimizer', 'Routing by category', 'Parallel sectioning', 'Prompt chaining'], answer: 0, explain: 'One call produces, another evaluates and feeds back, in a loop.' }
    ]
  });
})();
