(function () {
  const { box, arrow } = DPS.fig;
  const L = (id, t) => `<a href="#/ai/${id}">${t || (DPS.findCatalogEntry(id) || { name: id }).name}</a>`;

  const flow = {
    w: 480, h: 560, title: 'A support question through all of Level 2',
    svg: box('q', 20, 14, 440, 44, 'c-neutral', '\u201CCan I return my Aurora lamp after 40 days?\u201D') + arrow(240, 58, 240, 76) +
      box('ig', 20, 78, 440, 44, 'c-violet', 'Input guards', 'injection and topic check, mask personal data') + arrow(240, 122, 240, 140) +
      box('cache', 20, 142, 440, 44, 'c-blue', 'Cache and router', 'seen before? which model?') + arrow(240, 186, 240, 204) +
      box('ret', 20, 206, 440, 52, 'c-green', 'Hybrid retrieval + rerank', 'keywords + vectors, filtered by permissions, top 3') + arrow(240, 258, 240, 276) +
      box('idx', 20, 278, 440, 44, 'c-amber', 'Index (built ahead of time)', 'chunks with context and metadata, embedded') + arrow(240, 322, 240, 340) +
      box('gen', 20, 342, 440, 52, 'c-rose', 'Grounding prompt + model', 'only the sources, cite them, say \u201CI don\u2019t know\u201D') + arrow(240, 394, 240, 412) +
      box('og', 20, 414, 440, 44, 'c-violet', 'Output guards', 'grounded? personal data? policy?') + arrow(240, 458, 240, 476) +
      box('a', 20, 478, 440, 60, 'c-neutral', 'Yes, lamps can be returned within 45 days [1],', 'if unused and in the original box [2].'),
    parts: {
      q: ['The question', 'Untrusted input from a customer.'],
      ig: ['Input guards', `Stop attacks and off-topic requests, mask personal data (${L('ai-guardrails')}).`],
      cache: ['Cache and router', `Reuse an answer to the same question, or pick the cheapest capable model (${L('ai-caching-routing')}).`],
      ret: ['Retrieval', `Hybrid search finds exact names like \u201CAurora\u201D and meanings like \u201Csend back\u201D; a reranker puts the best first (${L('ai-vector-search')}, ${L('ai-hybrid-search')}).`],
      idx: ['The index', `Built by the ingestion pipeline: structure-aware chunks with titles, metadata and permissions (${L('ai-chunking')}).`],
      gen: ['Generation', `The grounding prompt with numbered sources in delimiters (${L('ai-rag')}).`],
      og: ['Output guards', `A groundedness check and personal-data check before the customer sees it (${L('ai-guardrails')}).`],
      a: ['The answer', 'Grounded, cited and checked. If anything failed along the way, a fallback or a person takes over.']
    },
    caption: 'Every box is a pattern from Level 2. Tap one to see where it was taught.'
  };

  DPS.registerPattern({
    id: 'ai-l2-checkpoint', section: 'ai', kind: 'lesson', category: 'RAG pattern', level: 2, circle: 3, minutes: 12,
    name: 'Level 2 checkpoint',
    tagline: 'Follow one question through a complete, production-style RAG pipeline, then test yourself on all of Level 2.',
    lesson: {
      why: `<p>Level 2 added knowledge to the model without changing it: look things up, put them in the prompt, and check the result. Here every pattern takes its place in one pipeline, in the order a real question meets them.</p>`,
      before: ['ai-rag', 'ai-chunking', 'ai-vector-search', 'ai-hybrid-search', 'ai-guardrails'],
      concepts: [
        {
          title: 'One question, the whole pipeline',
          picture: `<p>A well-run reference desk: a receptionist screens visitors, regular questions get the printed answer sheet, the rest go to a librarian who searches the catalog two ways, reads the best pages, answers with page numbers, and a supervisor checks anything that sounds off.</p>`,
          see: { figure: flow },
          name: `<p>A production RAG system is a <dfn>pipeline</dfn> of small, testable steps around the model. Most of them are ordinary code you can unit-test: guards, cache rules, filters, prompt building. When an answer is wrong, the logs of each step tell you where.</p>`
        },
        {
          title: 'What Level 2 still doesn\u2019t do',
          picture: `<p>The librarian answers one question at a time from the books. They don\u2019t go and fetch a parcel, plan a week of work or decide on their own what to look up next.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Missing</th><th>Comes in</th></tr></thead><tbody>
<tr><td>Deciding what to look up, and looking again if the first search was weak</td><td>Level 3: agentic RAG</td></tr>
<tr><td>Taking several actions toward a goal, with memory</td><td>Level 3: agents and workflows</td></tr>
<tr><td>Measuring answer quality and cost over thousands of questions</td><td>Level 4: evaluation, tracing, cost</td></tr>
</tbody></table></div>` },
          name: `<p>In Level 2 your code decides every step. In Level 3 the model starts deciding some of them, which is powerful, and is exactly why everything you built here (grounding, permissions, guards) becomes even more important.</p>`
        }
      ],
      keep: [
        'RAG: retrieve, augment, generate, with a grounding prompt and citations.',
        'Retrieval quality comes from chunking, metadata filters, hybrid search and reranking.',
        'Choose RAG for knowledge and fine-tuning for behavior; cache and route to control cost.',
        'Guard both sides of the model, with fallbacks and logs.'
      ],
      next: 'ai-tool-use'
    },
    quiz: [
      { q: 'What does the \u201Caugment\u201D step of RAG do?', options: ['Puts sources into the prompt', 'Trains the model on documents', 'Adds more embedding dimensions', 'Raises the temperature'], answer: 0, explain: 'Augment means adding the retrieved chunks to the prompt.' },
      { q: 'The answer sentence is split across two chunks. What helps?', options: ['Structure-aware chunks with overlap', 'A higher sampling temperature', 'A larger MaxOutputTokens limit', 'More few-shot examples in the prompt'], answer: 0, explain: 'Split along headings and add overlap so complete ideas stay together.' },
      { q: 'An off-topic question still returns sources. What fixes it?', options: ['A minimum similarity score', 'A bigger top-k value', 'Longer chunks', 'A semantic cache'], answer: 0, explain: 'A threshold lets retrieval return nothing, so the app can say it doesn\u2019t know.' },
      { q: 'Users search by error code and by description. Which retrieval?', options: ['Hybrid search with reranking', 'Vector search alone', 'Keyword search alone', 'GraphRAG alone'], answer: 0, explain: 'Keywords catch exact codes, vectors catch meaning; a reranker orders the merged list.' },
      { q: 'Prices change weekly. RAG or fine-tuning?', options: ['RAG', 'Fine-tuning', 'Both equally', 'Neither works'], answer: 0, explain: 'Changing facts belong in retrieval; fine-tuning is for behavior.' },
      { q: 'Why never cache answers about a customer\u2019s own order?', options: ['Another customer could get them', 'They are too long to store', 'They never repeat', 'Caches can\u2019t hold numbers'], answer: 0, explain: 'A shared cache would serve personal data to someone else.' },
      { q: 'Where must per-customer access control be enforced?', options: ['In the retrieval filter', 'In the system prompt', 'In the answer\u2019s tone', 'In the chunk size'], answer: 0, explain: 'Filter by tenant or user in the search query; prompts can\u2019t enforce access.' },
      { q: 'An answer states a number no source contains. Which guard?', options: ['A groundedness check', 'An injection check', 'PII masking', 'A topic check'], answer: 0, explain: 'Groundedness checks compare each claim against the retrieved sources.' }
    ]
  });
})();
