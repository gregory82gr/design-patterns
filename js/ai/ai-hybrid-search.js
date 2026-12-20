(function () {
  DPS.registerPattern({
    id: 'ai-hybrid-search', section: 'ai', kind: 'lesson', category: 'Foundations', level: 2, circle: 1, minutes: 14,
    name: 'Hybrid search and reranking',
    tagline: 'Keywords catch exact codes and names, vectors catch meaning. Use both, then let a reranker put the best result first.',
    lesson: {
      why: `<p>Vector search understands that \u201Cflashing\u201D and \u201Cblinking\u201D mean the same. It is surprisingly bad at exact things: error codes, product numbers, names, rare terms. Old-fashioned <b>keyword search</b> is the opposite.</p>
<p>Real support questions mix both. This lesson combines the two searches, then adds a careful second look at the top results. It is the most common upgrade to a basic RAG system, and often the biggest.</p>`,
      before: ['ai-vector-search'],
      concepts: [
        {
          title: 'Two kinds of search, two kinds of failure',
          picture: `<p>A librarian who knows every book\u2019s <em>topic</em> but not its exact title, and a catalog computer that matches <em>exact words</em> but knows nothing about topics. Ask both, and you rarely miss.</p>`,
          guide: { see: 'Two support questions, five help articles (D1 to D5), and the top three results for each question under four search methods. Green: the right article is first. Amber: it is in the top three but lower. Red: it was missed.', play: ['<b>Keywords</b>: the error code question works (exact match on E-1047), but \u201Cflashing\u201D finds nothing about blinking.', '<b>Vectors</b>: the flashing question works, but the error code question returns the general page about error codes first.', '<b>Hybrid</b>: both right articles are now in the top three, not yet first.', '<b>Hybrid + rerank</b>: both first.'], keep: 'Keyword and vector search fail on different questions, so combining them catches more. Merging the two rankings gets the right documents into the top few; a reranker then reads each candidate together with the question and puts the best one first.' },
          see: { widget: 'hybrid' },
          name: `<p><dfn>Keyword search</dfn> (also lexical or full-text search; <dfn>BM25</dfn> is the classic scoring formula) ranks by shared words, weighting rare words higher. <dfn>Hybrid search</dfn> runs keyword and vector search and merges the results.</p>`
        },
        {
          title: 'Merging two rankings fairly',
          picture: `<p>Two judges rank the same singers, one on voice, one on stage presence. Their scores use different scales, so you can\u2019t add them. But you can add up <em>places</em>: a singer who is 1st and 3rd beats one who is 2nd and 9th.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Article</th><th>Keyword rank</th><th>Vector rank</th><th>Fused score</th></tr></thead><tbody>
<tr><td>D3 error codes</td><td>2</td><td>1</td><td>1/62 + 1/61 = 0.0325</td></tr>
<tr><td>D1 error E-1047</td><td>1</td><td>3</td><td>1/61 + 1/63 = 0.0323</td></tr>
<tr><td>D4 LED drivers</td><td>3</td><td>2</td><td>1/63 + 1/62 = 0.0320</td></tr>
</tbody></table></div>
<p class="small">The question \u201CWhat does E-1047 mean?\u201D. Each list gives 1/(60 + place); the constant 60 keeps a single first place from dominating.</p>` },
          name: `<p><dfn>Reciprocal rank fusion</dfn> (RRF) merges ranked lists using only the positions, so scores on different scales don\u2019t matter. Many search services (Azure AI Search, Elasticsearch, OpenSearch, PostgreSQL setups) offer hybrid search with RRF built in.</p>`
        },
        {
          title: 'Reranking: a careful second look',
          picture: `<p>A recruiter skims 500 CVs in an hour and picks 20. Then a hiring manager reads those 20 slowly, against the job description, and picks the best 3. Fast and rough first, slow and careful second.</p>`,
          see: { html: `<ol class="small"><li><b>Retrieve</b> 20 to 50 candidates with hybrid search (fast, rough).</li><li><b>Rerank</b>: a cross-encoder model reads the question and each candidate <em>together</em> and gives a relevance score (slower, precise).</li><li>Keep the best 3 to 5 for the prompt.</li></ol>` },
          name: `<p>A <dfn>reranker</dfn> (usually a <dfn>cross-encoder</dfn>) scores each question\u2013chunk pair jointly, which is more accurate than comparing two separately made embeddings, but too slow to run on the whole collection. That is why it runs only on the top candidates: <dfn>two-stage retrieval</dfn>.</p>`
        }
      ],
      hood: [
        {
          title: 'Why embeddings struggle with codes',
          html: `<p>An embedding squeezes a whole chunk into one vector that captures its general meaning. \u201CE-1047\u201D and \u201CE-1074\u201D are nearly identical in meaning to the model (both \u201Csome error code\u201D), so they land close together. Keyword search treats them as completely different tokens, which for an error code is exactly right.</p>`
        },
        {
          title: 'Query rewriting',
          html: `<p>Another common upgrade: before searching, ask a model to rewrite the user\u2019s question into a better search query, or into several (\u201Cmulti-query\u201D), and search with all of them. It helps with short, vague or conversational questions (\u201Cand what about sofas?\u201D) that only make sense with the chat history.</p>`
        }
      ],
      dev: [
        'If your search service supports hybrid search with RRF, turn it on: it is usually a configuration change, not new code.',
        'Retrieve more candidates than you need (say 30), rerank, keep the top few.',
        'Measure with a set of real questions and the article that should be found for each: \u201Cright article in the top 3\u201D is a simple, useful score.'
      ],
      myths: [
        ['\u201CVector search replaced keyword search.\u201D', 'It complements it. Exact terms, codes and names are still keyword search\u2019s strength.'],
        ['\u201CA reranker makes retrieval slow.\u201D', 'Run on 20 to 50 candidates, it typically adds a fraction of a second, and often improves answers more than anything else.']
      ],
      keep: [
        'Keyword search is good at exact codes and names; vector search is good at meaning. They fail on different questions.',
        'Hybrid search runs both and merges the lists, often with reciprocal rank fusion.',
        'A reranker reads each top candidate together with the question and reorders them precisely.',
        'Retrieve wide, rerank, keep a few: two-stage retrieval.'
      ],
      next: 'ai-graphrag'
    },
    quiz: [
      { q: 'Which question suits keyword search best?', options: ['What does error E-1047 mean?', 'Why is my light acting strange?', 'Something is wrong with my lamp', 'Is this good for a bedroom?'], answer: 0, explain: 'An exact code is a keyword match; meaning-based questions suit vectors.' },
      { q: 'Why merge rankings by position instead of adding scores?', options: ['The scores use different scales', 'Positions are faster to store', 'Scores are always equal', 'Vectors have no scores'], answer: 0, explain: 'BM25 and cosine scores aren\u2019t comparable; places in each list are.' },
      { q: 'Why does a reranker run only on the top candidates?', options: ['It is too slow for everything', 'It can only read three chunks', 'It needs the answer first', 'It replaces the embeddings'], answer: 0, explain: 'Reading each question\u2013chunk pair together is precise but expensive.' },
      { q: 'What does hybrid search combine?', options: ['Keyword and vector search', 'Two embedding models', 'RAG and fine-tuning', 'Two different chat models'], answer: 0, explain: 'Hybrid search runs lexical and semantic search and fuses the results.' },
      { q: '\u201CFlashing\u201D finds nothing; the article says \u201Cblinking\u201D. Which search fixes it?', options: ['Vector search', 'Keyword search', 'Exact matching', 'A longer query'], answer: 0, explain: 'Embeddings place words with similar meanings close together.' },
      { q: 'What is two-stage retrieval?', options: ['Retrieve wide, then rerank', 'Search twice with one method', 'Embed each chunk twice', 'Ask the model two times'], answer: 0, explain: 'A fast first stage finds candidates; a precise second stage orders them.' }
    ]
  });
})();
