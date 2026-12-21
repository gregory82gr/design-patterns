(function () {
  const { box, arrow, T } = DPS.fig;
  const node = (k, x, y, w, c, t) => box(k, x, y, w, 40, c, t);

  const graph = {
    w: 480, h: 360, title: 'A small knowledge graph of the shop',
    svg: node('lyon', 170, 20, 140, 'c-blue', 'Lyon warehouse') +
      node('aurora', 20, 130, 130, 'c-amber', 'Aurora lamp') + node('nova', 330, 130, 130, 'c-amber', 'Nova lamp') +
      node('lumen', 20, 270, 130, 'c-green', 'Lumen Ltd') + node('fr', 175, 270, 130, 'c-violet', 'France') + node('be', 330, 270, 130, 'c-violet', 'Belgium') +
      arrow(200, 60, 100, 128) + T(118, 96, 'stores', { cls: 'fsm fmuted' }) +
      arrow(280, 60, 390, 128) + T(362, 96, 'stores', { cls: 'fsm fmuted' }) +
      arrow(85, 170, 85, 268) + T(52, 222, 'made by', { cls: 'fsm fmuted' }) +
      arrow(240, 60, 240, 268) + T(270, 160, 'ships to', { cls: 'fsm fmuted' }) +
      arrow(300, 60, 380, 268) + T(372, 222, 'ships to', { cls: 'fsm fmuted' }),
    parts: {
      lyon: ['Entity: Lyon warehouse', 'Extracted from the logistics documents. Links: stores Aurora and Nova, ships to France and Belgium.'],
      aurora: ['Entity: Aurora lamp', 'A product. Links: stored in Lyon, made by Lumen Ltd.'],
      nova: ['Entity: Nova lamp', 'A product. Link: stored in Lyon.'],
      lumen: ['Entity: Lumen Ltd', 'A supplier, found in the purchasing contracts.'],
      fr: ['Entity: France', 'A market served by the Lyon warehouse.'],
      be: ['Entity: Belgium', 'A market served by the Lyon warehouse.']
    },
    caption: '\u201CIf Lyon closes, which lamps can\u2019t reach France?\u201D follows two links (ships to, stores). No single text chunk says it.'
  };

  DPS.registerPattern({
    id: 'ai-graphrag', section: 'ai', kind: 'lesson', category: 'RAG pattern', level: 2, circle: 1, minutes: 12,
    name: 'GraphRAG',
    tagline: 'When the answer is spread across many documents, retrieve through the links between things, not just similar text.',
    lesson: {
      why: `<p>Vector search finds chunks that <b>look like</b> the question. Some questions have no such chunk: \u201CWhich products depend on this supplier?\u201D, \u201CWhat are the main complaints across all tickets this month?\u201D The answer is a <b>connection</b> between facts in different documents, or a summary of many.</p>
<p>GraphRAG adds a map of the things in your documents and how they relate. It is newer and costlier than plain RAG, so this lesson is about knowing when it is worth it.</p>`,
      before: ['ai-hybrid-search'],
      concepts: [
        {
          title: 'Questions that connect the dots',
          picture: `<p>A detective\u2019s wall: photos of people and places, joined by red strings. No single note says who did it; following the strings does.</p>`,
          see: { figure: graph },
          name: `<p>A <dfn>knowledge graph</dfn> stores <dfn>entities</dfn> (products, suppliers, places, people) as nodes and their <dfn>relationships</dfn> as edges. Questions that must follow several links are <dfn>multi-hop</dfn> questions; plain vector search often returns only one hop of the chain.</p>`
        },
        {
          title: 'How GraphRAG builds and uses the graph',
          picture: `<p>An analyst reads every report, writes each name and connection on index cards, groups related cards into piles, and writes a one-page summary of each pile. Later, questions are answered from the cards and summaries.</p>`,
          see: { html: `<ol class="small"><li><b>Extract</b>: a model reads each chunk and lists entities and relationships (structured output from Level 1).</li><li><b>Build</b> the graph, merging duplicates (\u201CLumen\u201D, \u201CLumen Ltd\u201D).</li><li><b>Summarize</b> groups of closely linked entities (communities).</li><li><b>Answer</b>: find the entities in the question, walk their links, and give the model the connected facts and summaries, plus the original chunks.</li></ol>` },
          name: `<p><dfn>GraphRAG</dfn> retrieves through the graph: local search follows links around the entities in a question; global search uses <dfn>community summaries</dfn> to answer questions about a whole collection (\u201Cwhat are the main themes?\u201D). The approach was popularized by Microsoft Research in 2024; several open-source libraries implement it.</p>`
        },
        {
          title: 'When it is worth it',
          picture: `<p>You don\u2019t hire a detective to find your keys. For most lookups, the plain search works. The wall of strings pays off only for tangled questions.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Use plain or hybrid RAG when\u2026</th><th>Consider GraphRAG when\u2026</th></tr></thead><tbody>
<tr><td>the answer is in one place (a policy, a manual page)</td><td>answers chain facts across documents</td></tr>
<tr><td>documents change often</td><td>the collection is fairly stable</td></tr>
<tr><td>cost and simplicity matter</td><td>you need overviews of a whole collection</td></tr>
</tbody></table></div>
<p class="small">Building the graph means running a model over every chunk, which costs far more than embedding, and updating it is harder.</p>` },
          name: `<p>GraphRAG is a <dfn>trade-off</dfn>: better answers to relational and global questions, for a higher indexing cost and more moving parts. Start with hybrid search and a reranker; add a graph when your test questions show multi-hop failures.</p>`
        }
      ],
      dev: [
        'Collect real questions first. If few need several hops or whole-collection overviews, you don\u2019t need a graph.',
        'If your data is already relational (products, suppliers, warehouses in a database), query it directly with function calling instead of extracting a graph from text.',
        'Keep links back from each entity to the chunks it came from, so answers can still cite sources.'
      ],
      myths: [
        ['\u201CGraphRAG is the next version of RAG; everyone should switch.\u201D', 'It solves specific question types at a higher cost. For most lookups, hybrid search with reranking is better value.'],
        ['\u201CThe model needs a graph database to reason about relations.\u201D', 'Often a SQL query through a tool is simpler and exact, when the relations already live in your database.']
      ],
      keep: [
        'Some answers are connections or summaries across many documents; no single chunk contains them.',
        'GraphRAG extracts entities and relationships into a graph and retrieves by following links and community summaries.',
        'It costs much more to build and update than a vector index.',
        'Use it when tests show multi-hop or whole-collection questions failing; otherwise hybrid RAG is enough.'
      ],
      next: 'ai-rag-vs-finetune'
    },
    quiz: [
      { q: 'Which question most needs GraphRAG?', options: ['If Lyon closes, which lamps miss France?', 'What is the return period for lamps?', 'Do you accept PayPal for large orders?', 'How long does delivery to Cyprus take?'], answer: 0, explain: 'It follows two links (ships to, stores) across documents; the others are single lookups.' },
      { q: 'What is a multi-hop question?', options: ['One that follows several links', 'One asked many times', 'One with a long answer', 'One in two languages'], answer: 0, explain: 'Answering it means following a chain of relationships between entities.' },
      { q: 'What makes GraphRAG expensive to build?', options: ['A model reads every chunk', 'It needs a bigger GPU', 'It stores no text', 'It skips embeddings'], answer: 0, explain: 'Entity and relationship extraction runs a model over the whole collection.' },
      { q: 'Your relations already live in SQL tables. Simplest option?', options: ['Query them through a tool', 'Extract a graph from text', 'Fine-tune the model', 'Embed the tables only'], answer: 0, explain: 'Function calling with a real query is exact and avoids building a graph from text.' },
      { q: 'What are community summaries for?', options: ['Answering whole-collection questions', 'Speeding up every embedding step', 'Storing user passwords safely', 'Replacing the original chunks'], answer: 0, explain: 'Summaries of linked groups let the model answer \u201Cwhat are the main themes?\u201D style questions.' },
      { q: 'What should you try before GraphRAG?', options: ['Hybrid search with reranking', 'A larger context window', 'A higher temperature', 'Removing all citations'], answer: 0, explain: 'Hybrid search plus a reranker fixes most retrieval problems for much less cost.' }
    ]
  });
})();
