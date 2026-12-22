(function () {
  DPS.registerPattern({
    id: 'ai-multi-agent', section: 'ai', kind: 'lesson', category: 'Agent pattern', level: 3, circle: 2, minutes: 12,
    name: 'Multi-agent systems',
    tagline: 'Several specialized agents, each with a short job description and a few tools, handing work to each other.',
    lesson: {
      why: `<p>As an agent gets more jobs, its instructions grow long and its tool list gets crowded. It starts picking the wrong tool, or forgets half of a request. The same thing happens to people, and the solution is the same: <b>specialize</b>, and agree how work is handed over.</p>
<p>This is Single Responsibility from SOLID, applied to agents: each agent has one reason to change.</p>`,
      before: ['ai-workflows', 'ai-tool-use', 'ai-function-calling'],
      concepts: [
        {
          title: 'One agent with everything, or a team',
          picture: `<p>A tiny shop has one person who does sales, repairs and accounting, and occasionally refunds the wrong thing. A bigger shop has a front desk that listens and sends you to the right specialist, who knows their four forms by heart.</p>`,
          guide: { see: 'Four customer messages, handled by two designs: one agent that holds all 12 tools, or a triage agent that hands off to Billing, Tech or Returns (each with 3 or 4 tools). For each message: the steps, how many model calls, how many tools were in view, and whether the result was right.', play: ['With <b>One agent, 12 tools</b>, try <b>Charged twice</b> and <b>Lamp flickers</b>. Which tools did it pick, and why are they wrong?', 'Switch to <b>Triage + 3 specialists</b> and try the same two messages.', 'Try <b>Two problems</b> in both designs. Which one handles both halves?', 'Try <b>Just a question</b> and compare the model calls. When is a team not worth it?'], keep: 'Specialists with short instructions and few tools choose correctly more often, and can be tested and improved one at a time. The price is more model calls and more moving parts. For simple questions, a single agent (or no agent) is better.' },
          see: { widget: 'handoff' },
          name: `<p>A <dfn>multi-agent system</dfn> splits work between agents with separate instructions and tools. In a <dfn>handoff</dfn>, one agent passes the conversation to another, which takes over. With a <dfn>supervisor</dfn> (the orchestrator\u2013workers workflow with agents as workers), a manager agent calls specialists as tools and keeps control.</p>`
        },
        {
          title: 'Ways to organize a team',
          picture: `<p>A relay race, a manager with a team, and a meeting round a table are three very different ways of working together.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Shape</th><th>How it works</th><th>Good for</th></tr></thead><tbody>
<tr><td><b>Sequential</b></td><td>A fixed pipeline of agents (prompt chaining)</td><td>Write, then review, then translate</td></tr>
<tr><td><b>Handoff</b></td><td>The current agent decides who takes over</td><td>Customer support with specialists</td></tr>
<tr><td><b>Supervisor</b></td><td>A manager calls agents like tools and combines results</td><td>Research, reports, multi-part tasks</td></tr>
<tr><td><b>Group chat</b></td><td>Agents take turns in one conversation, chosen by a manager</td><td>Brainstorming, debate, review boards</td></tr>
</tbody></table></div>
<p class="small">Agents in different systems, even from different companies, can talk through open protocols: <b>MCP</b> (Model Context Protocol) shares tools and data with agents, and <b>A2A</b> (Agent2Agent) lets agents call each other.</p>` },
          name: `<p>Multi-agent designs pay a real price: every handoff is extra model calls, errors can pass from agent to agent, and debugging needs a trace across all of them. Measure first; split an agent only when one agent with good tools demonstrably fails.</p>`
        }
      ],
      dev: [
        'Split by responsibility (billing, tech, returns), not by step; each agent gets only the tools its job needs.',
        'Write handoff descriptions as carefully as tool descriptions: they are how the triage agent chooses.',
        'Pass only what the next agent needs; long shared histories cost tokens and confuse specialists.',
        'Trace the whole team: which agent did what, in which order (Level 4).'
      ],
      code: `using Microsoft.Agents.AI;
using Microsoft.Agents.AI.Workflows;

AIAgent triage  = chatClient.AsAIAgent(name: "Triage",  instructions: "Find out what the customer needs and hand off. Don't solve it yourself.");
AIAgent billing = chatClient.AsAIAgent(name: "Billing", instructions: "Invoices, payments and refunds.", tools: billingTools);
AIAgent tech    = chatClient.AsAIAgent(name: "Tech",    instructions: "Lamps that don't work.",           tools: techTools);
AIAgent returns = chatClient.AsAIAgent(name: "Returns", instructions: "Returns and replacements.",        tools: returnTools);

Workflow team = AgentWorkflowBuilder.CreateHandoffBuilderWith(triage)
    .WithHandoff(triage, billing, "Questions about money")
    .WithHandoff(triage, tech, "A product that doesn't work")
    .WithHandoff(triage, returns, "Sending something back")
    .Build();

AgentResponse r = await team.AsAIAgent().RunAsync("I was charged twice for order 1042.");`,
      codeNote: 'Compiled against Microsoft.Agents.AI.Workflows 1.29. For the supervisor shape, turn a specialist into a tool with <code>billing.AsAIFunction()</code> and give it to a manager agent.',
      myths: [
        ['\u201CMore agents means a smarter system.\u201D', 'More agents means more calls, more cost and more places to fail. Many tasks are best done by one agent or one workflow.'],
        ['\u201CAgents in a team check each other\u2019s work.\u201D', 'Only if you design a reviewer step. Otherwise one agent\u2019s mistake is the next agent\u2019s input.']
      ],
      keep: [
        'Specialized agents: short instructions, few tools, one responsibility each.',
        'Shapes: sequential, handoff, supervisor, group chat.',
        'The price: more calls, passed-on errors, harder debugging.',
        'Split only when one agent with good tools clearly fails.'
      ],
      next: 'ai-hitl'
    },
    quiz: [
      { q: 'Why did the single agent with 12 tools pick the wrong one?', options: ['Too many similar tools in view', 'The model was too small', 'The temperature was zero', 'The tools had no code'], answer: 0, explain: 'Choosing among many overlapping tools is harder; specialists see only a few.' },
      { q: 'In a handoff, what happens?', options: ['Another agent takes over the conversation', 'The user is asked to start again', 'Two agents answer at the same time', 'The model is fine-tuned on the chat'], answer: 0, explain: 'The current agent passes control to the specialist that fits.' },
      { q: 'A manager agent calls specialists as tools and combines their answers. What shape?', options: ['Supervisor', 'Group chat', 'Handoff', 'Sequential'], answer: 0, explain: 'The supervisor keeps control and uses agents like tools.' },
      { q: 'What is the main cost of a multi-agent design?', options: ['More calls and harder debugging', 'Shorter answers to users', 'Fewer tools in the whole system', 'Shorter instructions to maintain'], answer: 0, explain: 'Each handoff adds calls, and mistakes can travel between agents.' },
      { q: 'Which SOLID idea does splitting agents by job follow?', options: ['Single responsibility', 'Liskov substitution', 'Interface segregation only', 'Dependency inversion'], answer: 0, explain: 'Each agent has one job and one reason to change.' },
      { q: 'Which protocol gives an agent access to tools and data on a server?', options: ['MCP', 'RAG', 'RRF', 'LoRA'], answer: 0, explain: 'The Model Context Protocol exposes tools and data to agents; A2A lets agents call each other.' }
    ]
  });
})();
