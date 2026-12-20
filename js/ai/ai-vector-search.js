(function () {
  DPS.registerPattern({
    id: 'ai-vector-search', section: 'ai', kind: 'lesson', category: 'Foundations', level: 2, circle: 0, minutes: 14,
    name: 'Vector search',
    tagline: 'Retrieval is nearest-neighbor search from Circle 0, with two settings that matter: how many to take, and how close is close enough.',
    lesson: {
      why: `<p>You already know how retrieval works: it is the <b>nearest neighbor search</b> you played with in Circle 0, with fruits. Here the points are chunks of your documents and the mystery fruit is the user\u2019s question.</p>
<p>This lesson adds what changes in a real system: choosing <b>how many</b> chunks to return, deciding <b>when nothing is close enough</b>, filtering by metadata, and searching millions of vectors fast.</p>`,
      before: ['ai-chunking', 'ai-similarity'],
      concepts: [
        {
          title: 'Questions and chunks in the same space',
          picture: `<p>In a supermarket, you walk to the aisle where what you want should be, and take what is on the shelf nearest to you. You don\u2019t read every label in the store.</p>`,
          guide: { title: 'How to use this 3D space (start here)', see: 'The policy chunks as points in a toy 3D space with three named directions: returns, shipping and money. The red <b>?</b> is the question. Lines join it to the chunks that are returned; the list shows the five closest, with their cosine similarity.', play: ['Keep <b>Can I send my lamp back?</b>: the three returned chunks are all about returns.', 'Pick <b>What does delivery cost?</b> and set <b>Top k</b> to 1: only free shipping over 50\u20AC. Raise it to 3 and see what else comes along.', 'Pick <b>Who founded the company?</b>: some chunks are still returned, because something is always nearest. Now raise <b>Minimum score</b> to 0.90: nothing passes, and the app can say \u201CI don\u2019t know\u201D.', 'Drag the space to turn it, as in Circle 0.'], keep: 'Vector search always finds a nearest neighbor, even when nothing is relevant. Top k decides how many chunks go into the prompt; a minimum score decides when \u201Cnearest\u201D is not good enough. Both need tuning with real questions.' },
          see: { widget: 'vecsearch' },
          name: `<p><dfn>Vector search</dfn> (or <dfn>semantic search</dfn>) embeds the query and returns the <dfn>top-k</dfn> stored vectors by similarity, usually cosine. A <dfn>similarity threshold</dfn> drops weak matches. Too few chunks and the answer may be missing; too many and the prompt fills with noise.</p>`
        },
        {
          title: 'Filter first: metadata and permissions',
          picture: `<p>In a library, \u201Conly books in Greek, published after 2020\u201D narrows the shelves before you start looking for the topic. And some rooms are staff only.</p>`,
          see: { html: `<pre class="code">Find the 3 chunks closest to the question
  WHERE language = 'en'
    AND valid_until &gt;= today
    AND tenant_id = current_customer.Tenant</pre>
<p class="small">Vector databases combine the similarity search with ordinary filters on the metadata you stored with each chunk.</p>` },
          name: `<p><dfn>Metadata filtering</dfn> restricts the search to chunks that match conditions. It is how you keep out old versions, other languages and, above all, <b>other customers\u2019 data</b>. Filter in the query, enforced by your code, never by asking the model to ignore things.</p>`
        },
        {
          title: 'Fast search over millions of vectors',
          picture: `<p>To find the nearest caf\u00E9, you don\u2019t measure the distance to every caf\u00E9 in the country. You look in your neighborhood first. You might miss one just across the border, but you are fast and almost always right.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Method</th><th>How</th><th>Good for</th></tr></thead><tbody>
<tr><td>Exact (brute force)</td><td>Compare the question with every vector</td><td>Up to tens of thousands of chunks; tests</td></tr>
<tr><td>Approximate (ANN)</td><td>An index (for example HNSW, a graph of neighbors) jumps close to the answer and searches only there</td><td>Millions of chunks, milliseconds per query</td></tr>
</tbody></table></div>` },
          name: `<p><dfn>Approximate nearest neighbor</dfn> (ANN) indexes trade a tiny bit of accuracy for huge speed. <dfn>HNSW</dfn> is the most common one. A <dfn>vector database</dfn> (or a vector index in a database you already use, such as PostgreSQL with pgvector, SQL Server or Azure AI Search) stores the vectors, metadata and index together.</p>`
        }
      ],
      hood: [
        {
          title: 'Cosine, dot product or distance?',
          html: `<p>Use what the embedding model was trained for, usually cosine. Many models return vectors already scaled to length 1; then the dot product gives exactly the same ranking as cosine and is a little faster, which is why some databases default to it. Euclidean distance ranks normalized vectors the same way too, but remember that smaller means closer.</p>`
        }
      ],
      dev: [
        'Start with top-k around 3 to 5 and measure. Log the scores; they tell you where a sensible threshold lies for your data.',
        'Always filter by permissions in the search query itself.',
        'In .NET, <code>Microsoft.Extensions.VectorData</code> gives one programming model over many vector stores, with an in-memory store for tests.',
        'Small corpus? A list in memory and <code>TensorPrimitives.CosineSimilarity</code> is perfectly fine.'
      ],
      myths: [
        ['\u201CIf something was retrieved, it is relevant.\u201D', 'Something is always nearest. Without a threshold, an off-topic question still gets \u201Csources\u201D, and the model may build an answer on them.'],
        ['\u201CA special vector database is always required.\u201D', 'For small collections, memory is enough; many existing databases now have vector indexes.']
      ],
      keep: [
        'Retrieval embeds the question and returns the top-k nearest chunks.',
        'Nearest isn\u2019t always relevant: use a minimum score so the app can say \u201CI don\u2019t know\u201D.',
        'Filter by metadata in the query, especially permissions.',
        'ANN indexes like HNSW make search over millions of vectors fast, at a tiny cost in accuracy.'
      ],
      next: 'ai-hybrid-search'
    },
    quiz: [
      { q: 'An off-topic question still returns three chunks. Why?', options: ['Something is always nearest', 'The index is broken', 'Top-k was set to zero', 'The chunks were too long'], answer: 0, explain: 'Nearest-neighbor search always returns neighbors. A threshold is needed to reject weak matches.' },
      { q: 'What does a minimum similarity score let your app do?', options: ['Say \u201CI don\u2019t know\u201D honestly', 'Search much faster', 'Use fewer chunks always', 'Skip the embedding step'], answer: 0, explain: 'If nothing passes the threshold, nothing is retrieved, and the grounding prompt leads to an honest \u201CI don\u2019t know\u201D.' },
      { q: 'How do you keep customer A from retrieving customer B\u2019s files?', options: ['A metadata filter in the query', 'A rule in the system prompt', 'A higher score threshold', 'Smaller, finer chunks'], answer: 0, explain: 'Filter by tenant or user in the search itself; prompts can\u2019t enforce access control.' },
      { q: 'What does an ANN index such as HNSW trade?', options: ['A little accuracy for speed', 'Speed for exact results', 'Storage space for privacy', 'Tokens for more accuracy'], answer: 0, explain: 'Approximate search checks only a neighborhood, so it is very fast and almost always finds the true nearest.' },
      { q: 'Top-k is 20 for every question. What is the likely effect?', options: ['Prompts full of noise and cost', 'Answers become more exact', 'Retrieval stops working', 'Embeddings get shorter'], answer: 0, explain: 'Many chunks add unrelated text and tokens; start small and measure.' },
      { q: 'Which similarity measure should you use?', options: ['The one the model was trained for', 'Always Euclidean distance', 'Whichever one is fastest', 'A different one per query'], answer: 0, explain: 'Embedding models are trained with a measure in mind, usually cosine; their documentation says which.' }
    ]
  });
})();
