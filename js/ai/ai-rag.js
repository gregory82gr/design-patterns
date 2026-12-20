(function () {
  const { box, arrow, T } = DPS.fig;

  const two = {
    w: 480, h: 390, title: 'RAG has two pipelines',
    svg: T(120, 22, 'Once, ahead of time', { cls: 'fbold' }) + T(360, 22, 'On every question', { cls: 'fbold' }) +
      box('docs', 20, 36, 200, 46, 'c-neutral', 'Your documents', 'policies, manuals, tickets') + arrow(120, 82, 120, 100) +
      box('chunk', 20, 102, 200, 46, 'c-amber', 'Cut into chunks') + arrow(120, 148, 120, 166) +
      box('embed', 20, 168, 200, 46, 'c-green', 'Embed each chunk', 'a vector per chunk') + arrow(120, 214, 120, 232) +
      box('store', 20, 234, 200, 54, 'c-blue', 'Vector store', 'chunks + vectors') +
      box('q', 260, 36, 200, 46, 'c-neutral', 'The question') + arrow(360, 82, 360, 100) +
      box('ret', 260, 102, 200, 46, 'c-blue', 'Retrieve', 'embed it, find nearest') + arrow(360, 148, 360, 166) +
      box('aug', 260, 168, 200, 46, 'c-violet', 'Augment', 'sources into the prompt') + arrow(360, 214, 360, 232) +
      box('gen', 260, 234, 200, 54, 'c-rose', 'Generate', 'answer with citations') +
      arrow(220, 261, 258, 125) +
      T(240, 330, 'The store is filled once (and updated when documents change).', { cls: 'fsm fmuted' }) +
      T(240, 350, 'Questions only read from it.', { cls: 'fsm fmuted' }),
    parts: {
      docs: ['Your documents', 'The knowledge the model doesn\u2019t have: your policies, manuals, wiki, past tickets. Usually private, often changing.'],
      chunk: ['Chunking', 'Documents are cut into pieces small enough to retrieve precisely (the next lesson).'],
      embed: ['Embedding', 'Each chunk gets an embedding vector, exactly as in the Level 0 embeddings lesson.'],
      store: ['Vector store', 'A database that keeps each chunk\u2019s text and vector and can find the nearest vectors quickly (the vector search lesson).'],
      q: ['The question', 'What the user asks, in their own words.'],
      ret: ['Retrieve', 'The question is embedded with the same model, and the closest chunks are fetched.'],
      aug: ['Augment', 'The chunks are put into the prompt as numbered sources, inside delimiters, with a rule to answer only from them.'],
      gen: ['Generate', 'The model writes the answer from the sources and cites them, or says it doesn\u2019t know.']
    },
    caption: 'Left: indexing, done in the background. Right: answering, done per question. Tap a box.'
  };

  DPS.registerPattern({
    id: 'ai-rag', section: 'ai', kind: 'lesson', category: 'Foundations', level: 2, circle: 0, minutes: 16,
    name: 'Retrieval-augmented generation',
    tagline: 'Look the facts up first, put them in the prompt, and let the model answer from them, with sources.',
    lesson: {
      why: `<p>A model knows only what it saw in training. It has never read your return policy, your product manuals or yesterday\u2019s price change, and when asked, it may <b>make an answer up</b> that sounds perfect (the hallucination lesson in Level 0).</p>
<p><b>RAG</b> is the most used pattern for fixing this. It is also built entirely from things you already know: embeddings and similarity (Level 0), prompts with delimiters and structured calls (Level 1). This lesson is the center of Level 2; every later lesson improves one of its steps.</p>`,
      before: ['ai-embeddings', 'ai-hallucination', 'ai-prompting'],
      concepts: [
        {
          title: 'An open-book exam',
          picture: `<p>In a closed-book exam, a student who doesn\u2019t know the answer may write something plausible and hope. In an open-book exam, they look the answer up first and copy the relevant line, with the page number. Same student, far better answers.</p>`,
          guide: { see: 'A customer question and what happens to it. With RAG off, the model answers from memory. With RAG on, you see the four steps: the question, the pieces of the policy that were found (with their similarity scores), the prompt that is built from them, and the answer with numbered citations.', play: ['Keep <b>Can I return a lamp after 40 days?</b> and RAG off: a confident answer, \u201C60 days\u201D, that no document supports.', 'Turn on <b>Look it up first (RAG)</b>: the policy says 45 days for lamps, and the answer cites it.', 'Pick <b>Do you ship to Norway?</b> with RAG on: the sources don\u2019t mention Norway, so the model says it can\u2019t confirm instead of guessing.'], keep: 'RAG doesn\u2019t make the model smarter; it gives it the right page to read. The answer is only as good as what retrieval found, and the rule \u201Csay you don\u2019t know if the sources don\u2019t say\u201D is what turns a missing fact into an honest answer instead of an invented one.' },
          see: { widget: 'ragflow' },
          name: `<p><dfn>Retrieval-augmented generation (RAG)</dfn>: <b>retrieve</b> relevant text from your own data, <b>augment</b> the prompt with it, and let the model <b>generate</b> the answer from it. Answers that stay inside the supplied sources are <dfn>grounded</dfn>; numbered sources let users check them, which is called <dfn>citation</dfn>.</p>`
        },
        {
          title: 'Two pipelines: indexing and answering',
          picture: `<p>A library is organized once: books are catalogued and shelved. After that, every visitor\u2019s question is answered by looking things up, not by reorganizing the library.</p>`,
          see: { figure: two },
          name: `<p>The <dfn>indexing pipeline</dfn> (or ingestion) runs ahead of time: load documents, cut them into <dfn>chunks</dfn>, embed each chunk, store text and vector in a <dfn>vector store</dfn>. The <dfn>query pipeline</dfn> runs per question: embed the question with the <b>same</b> embedding model, retrieve the nearest chunks, build the prompt, generate. The next two lessons open the chunking and retrieval boxes.</p>`
        },
        {
          title: 'The prompt that makes it work',
          picture: `<p>Handing someone a stack of photocopies isn\u2019t enough. You also say: \u201CAnswer only from these pages, tell me which page, and if it isn\u2019t there, say so.\u201D</p>`,
          see: { html: `<pre class="code">You answer questions for Northwind Shop customers.
Use only the sources below. Cite each fact like [1].
If the sources don't contain the answer, say you don't know
and suggest contacting support. Never use outside knowledge.

&lt;sources&gt;
[1] Lamps and other lighting can be returned within 45 days.
[2] Items must be unused and in the original box.
&lt;/sources&gt;</pre>
<p class="small">All the prompt patterns from Level 1 at work: a clear role, an exact rule for missing information, a citation format, and delimiters around the retrieved text (which is untrusted input, too).</p>` },
          name: `<p>This <dfn>grounding prompt</dfn> is half of RAG\u2019s quality. Without \u201Csay you don\u2019t know\u201D, the model fills gaps from memory and the hallucinations come back. With structured output you can even get the answer and the list of cited source ids as separate fields, and check that every cited id was really retrieved.</p>`
        },
        {
          title: 'What RAG can and can\u2019t fix',
          picture: `<p>An open book helps only if the right page is in it, the student finds it, and they read it properly. Each step can fail on its own.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Failure</th><th>Looks like</th><th>Fixed in</th></tr></thead><tbody>
<tr><td>The answer isn\u2019t in the documents</td><td>\u201CI don\u2019t know\u201D (good) or an invented answer (bad prompt)</td><td>this lesson: the grounding prompt</td></tr>
<tr><td>It is there, but cut in half</td><td>half an answer</td><td>Chunking</td></tr>
<tr><td>It is there, but not found</td><td>answers about the wrong topic</td><td>Vector search, Hybrid search</td></tr>
<tr><td>Facts spread over many documents</td><td>partial answers to \u201Cwhich\u2026 all\u2026\u201D questions</td><td>GraphRAG</td></tr>
<tr><td>Found and given, but misread</td><td>a claim the sources don\u2019t support</td><td>Guardrails (groundedness checks)</td></tr>
</tbody></table></div>` },
          name: `<p>Debug RAG step by step: first check <b>what was retrieved</b> (log the chunk ids and scores for every question), then what the model did with it. Most bad RAG answers are <dfn>retrieval failures</dfn>, not model failures.</p>`
        }
      ],
      hood: [
        {
          title: 'Why not just paste all the documents into the prompt?',
          html: `<p>For a handful of short documents, you can, and it is a fine start. But context windows are finite, every token is paid on every call, long prompts are slower, and models pay less attention to the middle of very long inputs (the \u201Clost in the middle\u201D effect from the context window lesson). Retrieval sends only the few chunks that matter: cheaper, faster and often more accurate.</p>`
        }
      ],
      dev: [
        'Embed documents and questions with the same embedding model; vectors from different models can\u2019t be compared.',
        'Keep the chunk text, its source (document, page, URL) and its permissions next to each vector, so you can cite and filter.',
        'Log retrieved chunk ids and scores with every answer. It is the first thing you will look at when an answer is wrong.',
        'In .NET, <code>IEmbeddingGenerator</code> (Microsoft.Extensions.AI) makes the vectors; <code>Microsoft.Extensions.VectorData</code> gives one interface over vector databases (Azure AI Search, Qdrant, PostgreSQL with pgvector, SQL Server, in-memory for tests).'
      ],
      code: `using System.Numerics.Tensors;
using Microsoft.Extensions.AI;

// Indexing: embed every chunk once.
GeneratedEmbeddings<Embedding<float>> vectors = await embedder.GenerateAsync(chunks);
var index = chunks.Zip(vectors, (text, e) => (Text: text, Vector: e.Vector)).ToList();

// Answering: embed the question, take the three closest chunks.
ReadOnlyMemory<float> q = await embedder.GenerateVectorAsync(question);
var sources = index
    .Select(c => (c.Text, Score: TensorPrimitives.CosineSimilarity(q.Span, c.Vector.Span)))
    .OrderByDescending(c => c.Score)
    .Take(3)
    .Select((c, i) => $"[{i + 1}] {c.Text}");

string system = """
    Use only the sources below. Cite each fact like [1].
    If the sources don't contain the answer, say you don't know.
    """;

ChatResponse answer = await chat.GetResponseAsync(
[
    new(ChatRole.System, system),
    new(ChatRole.User, $"<sources>\\n{string.Join("\\n", sources)}\\n</sources>\\n\\nQuestion: {question}")
]);`,
      codeNote: 'An in-memory index, fine for a few thousand chunks and for tests. For more, use a vector store through Microsoft.Extensions.VectorData. Compiled against Microsoft.Extensions.AI 11.1.',
      myths: [
        ['\u201CRAG teaches the model our documents.\u201D', 'Nothing in the model changes. The documents are looked up and pasted into the prompt on every question.'],
        ['\u201CWith RAG, the model can\u2019t hallucinate.\u201D', 'It hallucinates much less, if retrieval finds the right text and the prompt forbids outside knowledge. Both need testing.']
      ],
      keep: [
        'RAG = retrieve relevant chunks, augment the prompt with them, generate the answer from them.',
        'Indexing (chunk, embed, store) runs ahead of time; retrieval and generation run per question, with the same embedding model.',
        'The grounding prompt matters: only the sources, cite them, say \u201CI don\u2019t know\u201D when they are silent.',
        'Most bad RAG answers are retrieval failures. Log what was retrieved.'
      ],
      next: 'ai-chunking'
    },
    quiz: [
      { q: 'What does RAG add to a model call?', options: ['Relevant text from your own data', 'New weights for the model', 'A bigger context window', 'A higher sampling temperature'], answer: 0, explain: 'RAG retrieves relevant chunks and puts them in the prompt; the model itself is unchanged.' },
      { q: 'Which part of RAG runs before any question is asked?', options: ['Chunking and embedding documents', 'Generating the final answer', 'Embedding the user\u2019s question', 'Citing the sources found'], answer: 0, explain: 'Indexing (chunk, embed, store) runs ahead of time; the rest runs per question.' },
      { q: 'The sources don\u2019t mention Norway. What should a good RAG answer do?', options: ['Say it can\u2019t confirm it', 'Guess from general knowledge', 'Repeat the last answer', 'Pick the closest country'], answer: 0, explain: 'The grounding prompt tells the model to admit missing information instead of filling it in.' },
      { q: 'Why must questions and chunks use the same embedding model?', options: ['Their vectors wouldn\u2019t match', 'It is cheaper to pay one provider', 'Models refuse other vectors', 'The chunks would be too long'], answer: 0, explain: 'Each model builds its own space; only vectors from the same model are comparable.' },
      { q: 'A RAG answer is wrong. What do you check first?', options: ['Which chunks were retrieved', 'The model\u2019s temperature', 'The answer\u2019s length', 'The user\u2019s spelling'], answer: 0, explain: 'Most failures are retrieval failures, so look at what was found before blaming the model.' },
      { q: 'What is a grounded answer?', options: ['One supported by the given sources', 'One written at temperature 0', 'One shorter than 50 tokens', 'One that uses no prompt'], answer: 0, explain: 'Grounded means every claim comes from the supplied sources.' }
    ]
  });
})();
