(function () {
  DPS.registerPattern({
    id: 'ai-agentic-rag', section: 'ai', kind: 'lesson', category: 'Agent pattern', level: 3, circle: 3, minutes: 11,
    name: 'Agentic RAG',
    tagline: 'Make search a tool: the agent decides what to look up, checks whether it found enough, and searches again.',
    lesson: {
      why: `<p>Classic RAG from Level 2 searches <b>once</b>, with the user\u2019s question as it was typed, and answers from whatever came back. That works for simple questions. It fails on questions with several parts, on vague wording, and when the first search simply misses.</p>
<p>Agentic RAG brings the two halves of this course together: the retrieval pipeline of Level 2, used as a tool by the agent of Level 3.</p>`,
      before: ['ai-rag', 'ai-hybrid-search', 'ai-react'],
      concepts: [
        {
          title: 'Search once, or search until it is covered',
          picture: `<p>A student writing an essay doesn\u2019t type the whole essay question into a search engine and copy the first result. They search for one part, read, notice what is still missing, search again with better words, and say so if a point can\u2019t be found.</p>`,
          guide: { see: 'A two-part question (is the broken lamp replaced, and does it ship free to Cyprus?) answered by classic RAG and by an agent with a search tool. Each search shows the passages found and their scores; each thought shows what the agent concludes.', play: ['Run <b>Classic RAG (search once)</b> to the end. Which half of the question do the three passages cover? Where did \u201Cships free\u201D come from?', 'Switch to <b>Agentic RAG</b> and step through. Find the thought that triggers the second search.', 'Look at the third search: nothing scores high enough. What does the agent do with that?', 'Move <b>Max searches</b> to 1 and 2: how does the answer change, and is it still honest?'], keep: 'Classic RAG retrieves once and hopes. Agentic RAG splits the question, searches for each part, judges whether the results cover it, rewrites the query when they don\u2019t, and says what it couldn\u2019t find. It costs more calls, so give it a search budget.' },
          see: { widget: 'agenticrag' },
          name: `<p><dfn>Agentic RAG</dfn> gives the agent retrieval as a tool and lets it decide when and what to search. Its usual moves: <dfn>query decomposition</dfn> (split a question into sub-questions), <dfn>query rewriting</dfn> (search again with better words), <b>multi-hop retrieval</b> (use one result to find the next), and a <b>sufficiency check</b> (are all parts covered?) before answering.</p>`
        },
        {
          title: 'When is it worth it?',
          picture: `<p>For \u201Cwhat time do you open?\u201D you read the sign on the door. You only go to the library for the essay.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Question</th><th>Best choice</th></tr></thead><tbody>
<tr><td>Single fact, clear wording: \u201CHow long is the lamp warranty?\u201D</td><td>Classic RAG: one search, fast and cheap</td></tr>
<tr><td>Several parts: \u201CIs it replaced, and does it ship free to Cyprus?\u201D</td><td>Agentic RAG with decomposition</td></tr>
<tr><td>One fact leads to the next: \u201CWho supplies the lamp in my order, and what is their warranty?\u201D</td><td>Agentic RAG, multi-hop (or GraphRAG)</td></tr>
<tr><td>Needs a live lookup too: \u201CIs my replacement under the same warranty?\u201D</td><td>Agent with search and order tools</td></tr>
</tbody></table></div>
<p class="small">A common design routes first: simple questions go straight to classic RAG, complex ones to the agent (Routing, from The five workflows).</p>` },
          name: `<p>Everything from Level 2 still applies inside the tool: chunking, hybrid search, reranking, permission filters and a minimum score. The agent adds judgment on top; it doesn\u2019t replace good retrieval. The grounding rule also still applies: answer only from search results, cite them, and say what they don\u2019t cover.</p>`
        }
      ],
      dev: [
        'Make the search tool return passages with ids and scores, so the agent can cite them and judge their quality.',
        'Apply permission filters inside the tool, from the signed-in user; never let the model choose whose documents to search.',
        'Cap the number of searches, and log every query the agent wrote: they show you how it understood the question.',
        'Evaluate both: classic RAG and agentic RAG on the same question set, for quality, cost and time (Level 4).'
      ],
      code: `using System.ComponentModel;
using Microsoft.Agents.AI;
using Microsoft.Extensions.AI;

// Agentic RAG: search is a tool. The agent decides when, what and how often to search.
AIAgent agent = chatClient.AsAIAgent(
    instructions: """
        Answer questions about the shop's policies.
        Split the question into its parts and search for each.
        If the results don't cover a part, search again with different words (at most 4 searches).
        Answer only from search results and cite them like [1].
        Say clearly which parts the policies don't cover.
        """,
    tools: [AIFunctionFactory.Create(SearchPolicies)]);

AgentResponse r = await agent.RunAsync(
    "My lamp arrived broken. Will the replacement ship free to Cyprus?");

[Description("Searches the shop's policy documents. Returns the best passages with ids and scores.")]
static async Task<string[]> SearchPolicies([Description("A short search query")] string query)
    => await PolicyIndex.HybridSearchAsync(query, top: 3, minScore: 0.6);   // the Level 2 pipeline`,
      codeNote: 'Compiled against Microsoft.Agents.AI 1.29. <code>PolicyIndex.HybridSearchAsync</code> stands for your Level 2 retrieval: hybrid search, reranking and a minimum score.',
      myths: [
        ['\u201CAgentic RAG replaces good retrieval.\u201D', 'It sits on top of it. An agent searching a badly chunked index just searches badly more often.'],
        ['\u201CMore searches always give better answers.\u201D', 'After the parts are covered, more searches add cost and noise. Stop when the sufficiency check passes.']
      ],
      keep: [
        'Agentic RAG: retrieval becomes a tool the agent uses when and how it decides.',
        'Its moves: decompose, rewrite, multi-hop, check sufficiency.',
        'Honest gaps: say what the sources don\u2019t cover, never fill them in.',
        'Use it for complex questions; route simple ones to classic RAG.'
      ],
      next: 'ai-l3-checkpoint'
    },
    quiz: [
      { q: 'What is the main limit of classic RAG?', options: ['It searches once, with the raw question', 'It can\u2019t cite any of its sources', 'It needs a fine-tuned model', 'It only works with GraphRAG'], answer: 0, explain: 'One search with the user\u2019s wording can miss parts of the question.' },
      { q: 'Splitting a question into sub-questions before searching is called\u2026', options: ['Query decomposition', 'Result reranking', 'Chunk overlap', 'Model routing'], answer: 0, explain: 'Each part gets its own search.' },
      { q: 'The third search finds nothing above the minimum score. What should the agent do?', options: ['Say that part isn\u2019t covered', 'Answer from its own memory', 'Lower the score to zero', 'Hide that part of the question'], answer: 0, explain: 'Grounding still applies: report the gap, don\u2019t fill it.' },
      { q: 'Where must permission filters be applied?', options: ['Inside the search tool, from the user', 'In the agent\u2019s instructions', 'In the query the model writes', 'Nowhere, policies are public'], answer: 0, explain: 'Access control belongs in code; the model must not choose whose data to search.' },
      { q: '\u201CHow long is the lamp warranty?\u201D Which approach fits best?', options: ['Classic RAG, one search', 'An agent with ten searches', 'A team of three agents', 'Fine-tuning on the policy'], answer: 0, explain: 'A single clear fact needs only one search; agents add cost without benefit.' }
    ]
  });
})();
