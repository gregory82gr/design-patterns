(function () {
  DPS.registerPattern({
    id: 'ai-chunking', section: 'ai', kind: 'lesson', category: 'Foundations', level: 2, circle: 0, minutes: 13,
    name: 'Chunking and indexing',
    tagline: 'How you cut documents into pieces decides what retrieval can find. Too small loses meaning, too big drowns it.',
    lesson: {
      why: `<p>Retrieval returns <b>chunks</b>, not documents. If the answer is cut in half, retrieval can only return half of it. If a chunk is a whole manual, the one sentence that matters is buried in thousands of words you pay for and the model must read.</p>
<p>Chunking looks like a boring preprocessing step. In practice it is one of the biggest levers on RAG quality, and it is entirely in your code.</p>`,
      before: ['ai-rag'],
      concepts: [
        {
          title: 'Cutting a document into pieces',
          picture: `<p>You are making flashcards from a textbook. One word per card is useless: \u201Ctwo-year\u201D means nothing alone. A whole chapter per card is useless too: you can\u2019t find anything. A good card holds one complete idea.</p>`,
          guide: { see: 'The shop\u2019s policy (four short sections) cut into chunks. The highlighted sentence is the answer to \u201CHow long is the warranty on lamps?\u201D The chunk that retrieval would pick is outlined, and the text above the list says whether it holds the whole answer.', play: ['Start at 40 words: the best chunk holds the answer and a bit around it.', 'Drag <b>Chunk size</b> down to 8: the answer sentence is cut in two, so no chunk holds all of it.', 'Keep 8 and raise <b>Overlap</b> to 6 or more: neighboring chunks now share words, and the whole sentence fits into one again.', 'Drag the size to 160: one huge chunk with everything. It contains the answer, but buried in unrelated text.', 'Pick <b>By section heading</b>: each chunk is one section, one complete idea. Usually the best start.'], keep: 'A chunk should hold one complete idea, small enough to be precise and big enough to make sense alone. Fixed-size cutting ignores meaning and can cut sentences in half; overlap softens that; splitting along the document\u2019s own structure (headings, paragraphs) usually works best.' },
          see: { widget: 'chunker' },
          name: `<p><dfn>Chunking</dfn> splits documents into retrievable pieces. <dfn>Chunk size</dfn> is usually measured in tokens (a few hundred is a common start). <dfn>Chunk overlap</dfn> repeats a little text between neighbors so ideas on a boundary aren\u2019t lost. <dfn>Structure-aware chunking</dfn> splits on headings, paragraphs or sentences instead of a fixed count.</p>`
        },
        {
          title: 'Give each chunk its context',
          picture: `<p>A photocopied page that says \u201CThis is covered for five years\u201D is useless if you don\u2019t know which product, or which book it came from. Write the title at the top of every copy.</p>`,
          see: { html: `<div class="split2"><div><p class="small-label muted">Bare chunk</p><pre class="code">Has a five-year warranty on the frame.
The warranty covers defects, not damage
from misuse.</pre></div><div><p class="small-label muted">With context</p><pre class="code">Document: Northwind returns and warranty policy
Section: Warranty
Furniture has a five-year warranty on the frame.
The warranty covers defects, not damage
from misuse.</pre></div></div>
<p class="small">The right version is found for \u201Cwarranty on a sofa\u201D and makes sense when the model reads it. Store the source and section as <b>metadata</b> too, for citations and filters.</p>` },
          name: `<p>Adding the document title and section heading to each chunk before embedding is <dfn>contextual chunking</dfn>. Separately, store <dfn>metadata</dfn> with each chunk: source, section, date, language and who may read it. Metadata lets you filter (\u201Conly current policies\u201D, \u201Conly this customer\u2019s files\u201D) before or during the vector search.</p>`
        },
        {
          title: 'Indexing is a pipeline you run again',
          picture: `<p>A shop\u2019s catalog isn\u2019t printed once. When prices change, the pages are updated; when a product is withdrawn, its page is removed. An index that is never refreshed slowly turns into a source of wrong answers.</p>`,
          see: { html: `<ol class="small"><li><b>Load</b> the documents (files, wiki pages, database rows) and extract clean text: PDFs and HTML need care.</li><li><b>Chunk</b> them, add context and metadata.</li><li><b>Embed</b> each chunk.</li><li><b>Upsert</b> into the vector store, keyed by a stable chunk id.</li><li>When a document changes, <b>re-chunk and replace</b> its chunks; when it is deleted, <b>delete</b> them.</li></ol>` },
          name: `<p>The <dfn>ingestion pipeline</dfn> is ordinary background code (a hosted service, a queue worker, a scheduled job). Changing the chunking rules or the embedding model means <dfn>re-indexing</dfn> everything, so keep the pipeline repeatable and the source documents available.</p>`
        }
      ],
      hood: [
        {
          title: 'Small chunks to search, big chunks to read',
          html: `<p>A useful trick: search with <b>small</b> chunks (precise matches), but hand the model the <b>larger</b> section they came from (enough context). Store a parent id with each small chunk; after retrieval, fetch the parents. This is often called parent-document or small-to-big retrieval.</p>`
        }
      ],
      dev: [
        'Start with structure-aware chunks of a few hundred tokens with a small overlap, then measure with real questions before tuning.',
        'Clean the text first: page headers, footers, menus and broken tables make bad chunks.',
        'Give every chunk a stable id, its source and its permissions. Never retrieve chunks the current user may not read.',
        'Treat the index as a cache of your documents: rebuild it when the documents, chunking rules or embedding model change.'
      ],
      myths: [
        ['\u201CThere is one best chunk size.\u201D', 'It depends on the documents and the questions. Short FAQ entries and long legal contracts need different rules. Test with your own data.'],
        ['\u201CBigger chunks are safer: the answer is surely in there.\u201D', 'It may be in there, but diluted. Big chunks also score lower for specific questions and cost more tokens per answer.']
      ],
      keep: [
        'Retrieval returns chunks, so chunking decides what can be found.',
        'A good chunk holds one complete idea; split along headings and paragraphs, with a little overlap.',
        'Add the title and section to each chunk, and store metadata (source, date, permissions) for citations and filters.',
        'Indexing is a repeatable pipeline: update or delete chunks when documents change.'
      ],
      next: 'ai-vector-search'
    },
    quiz: [
      { q: 'Chunks of 8 words: what is the risk?', options: ['Answers get cut in half', 'Chunks cost too much', 'Search becomes too slow', 'Embeddings become longer'], answer: 0, explain: 'Tiny chunks split sentences and ideas, so no single chunk holds the whole answer.' },
      { q: 'One chunk per 50-page manual: what is the risk?', options: ['The answer is buried in noise', 'The answer is cut in half', 'The manual can\u2019t be embedded', 'Citations become exact'], answer: 0, explain: 'Huge chunks dilute the match and fill the prompt with unrelated text.' },
      { q: 'What does chunk overlap do?', options: ['Keeps boundary ideas whole', 'Makes chunks smaller', 'Removes duplicate text', 'Speeds up the search'], answer: 0, explain: 'Neighbors share a few words, so an idea on the boundary appears whole in at least one chunk.' },
      { q: 'Why store \u201Cwho may read it\u201D with each chunk?', options: ['To filter what each user retrieves', 'To make embeddings more accurate', 'To shorten every prompt sent', 'To speed up the chunking step'], answer: 0, explain: 'Permission metadata lets you exclude chunks the current user must not see.' },
      { q: 'You switch to a new embedding model. What must happen?', options: ['Re-embed every chunk', 'Nothing, vectors still match', 'Only new documents change', 'Delete the metadata'], answer: 0, explain: 'Vectors from the old and new models live in different spaces, so the whole index must be rebuilt.' },
      { q: 'Which split usually works best to start with?', options: ['By headings and paragraphs', 'Exactly 8 words each', 'One chunk per document', 'At random positions'], answer: 0, explain: 'The document\u2019s own structure tends to keep complete ideas together.' }
    ]
  });
})();
