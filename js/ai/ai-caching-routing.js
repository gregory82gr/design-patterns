(function () {
  DPS.registerPattern({
    id: 'ai-caching-routing', section: 'ai', kind: 'lesson', category: 'Foundations', level: 2, circle: 2, minutes: 12,
    name: 'Semantic caching and model routing',
    tagline: 'Reuse answers to questions you have already answered, and send each question to the cheapest model that can handle it.',
    lesson: {
      why: `<p>A support assistant hears the same twenty questions all day, in a hundred wordings. Each full RAG call costs tokens, time and money. Two patterns cut that bill: answer repeated questions from a <b>cache</b>, and send easy questions to a <b>small, cheap model</b>.</p>
<p>Both use ideas from earlier: similarity scores and thresholds (Circle 0 and vector search) and structured classification (Level 1). Both can also go wrong in ways that hurt users, which is what the widget is for.</p>`,
      before: ['ai-vector-search', 'ai-calling'],
      concepts: [
        {
          title: 'A cache that understands rephrasing',
          picture: `<p>A help desk keeps a binder of answers it has already written. When a question comes in that means the same as one in the binder, they copy the answer instead of researching again. The danger: two questions that <em>sound</em> alike but need different answers.</p>`,
          guide: { see: 'Eight new questions, each with the most similar question already in the cache and their similarity. Above a threshold, the cached answer is reused (no model call). Green: a correct reuse. Red: a wrong answer served from the cache.', play: ['Start at 0.85: seven hits, but sofas get the lamp answer, Norway gets Cyprus\u2019s answer, and one customer sees another\u2019s order.', 'Raise the threshold to 0.92: fewer hits, but are any still wrong?', 'Switch on <b>Never cache personal questions</b>: the order-tracking mix-up disappears at any threshold.', 'Find the threshold where every hit is correct, and count the model calls you still save.'], keep: 'A semantic cache saves calls by matching meaning, but \u201Csimilar\u201D is not \u201Csame\u201D: a low threshold serves wrong answers confidently. Use a strict threshold, never cache personal or account-specific answers, and expire entries when the underlying documents change.' },
          see: { widget: 'cachesim' },
          name: `<p>A <dfn>semantic cache</dfn> stores question embeddings with their answers and returns a stored answer when a new question is similar enough. It differs from an <dfn>exact cache</dfn> (same text, same answer), which is always safe and is a good first step. Microsoft.Extensions.AI includes exact response caching as middleware.</p>`
        },
        {
          title: 'Model routing: the right model for each question',
          picture: `<p>A hospital doesn\u2019t send every patient to the senior surgeon. A nurse at the front desk sends simple cases to the GP and complex ones to the specialist. Fast, cheap and safe, as long as the triage is good.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Question</th><th>Router says</th><th>Model</th></tr></thead><tbody>
<tr><td>What are your opening hours?</td><td>simple FAQ</td><td>small, cheap, fast</td></tr>
<tr><td>Where is my order 1042?</td><td>lookup with a tool</td><td>small, with function calling</td></tr>
<tr><td>Compare these three lamps for a reading corner and explain the trade-offs.</td><td>needs reasoning</td><td>large</td></tr>
<tr><td>I want to sue you.</td><td>sensitive</td><td>a person</td></tr>
</tbody></table></div>
<p class="small">The router itself can be a small model with structured output (a category enum, from Level 1), simple rules, or both.</p>` },
          name: `<p><dfn>Model routing</dfn> classifies each request and sends it to the cheapest model (or person) that can handle it well. Prices between small and large models often differ by ten times or more, so routing can cut costs dramatically. Measure each route with your evaluation set; a router that sends hard questions to a weak model saves money by losing customers.</p>`
        },
        {
          title: 'Other ways to cut cost and waiting',
          picture: `<p>A kitchen preps the sauces that every dish needs in the morning, instead of making them from scratch for each order.</p>`,
          see: { html: `<ul class="small"><li><b>Prompt caching</b>: many providers bill a repeated prompt prefix (system message, examples, long instructions) much cheaper on later calls. Keep the fixed part first and identical.</li><li><b>Shorter prompts</b>: fewer, better chunks after reranking.</li><li><b>Limits</b>: MaxOutputTokens and short answer formats.</li><li><b>Batching</b>: for work that can wait, batch APIs are usually much cheaper.</li></ul>` },
          name: `<p><dfn>Prompt caching</dfn> (provider side) is different from semantic caching (your side): it reuses the model\u2019s work on an identical prompt <b>prefix</b>, so it is always correct. Level 4 covers cost and latency in depth.</p>`
        }
      ],
      dev: [
        'Begin with an exact cache; add a semantic cache only with a strict threshold and tests for near-miss questions.',
        'Never cache answers that depend on who is asking (orders, accounts, permissions). Key them by user, or skip them.',
        'Expire cached answers when their source documents change.',
        'Log which route and model handled each request, so you can see cost and quality per route.'
      ],
      myths: [
        ['\u201CSimilarity 0.9 means the same question.\u201D', 'Return a lamp vs return a sofa scored 0.89 and need different answers. Thresholds must be tested on your near-misses.'],
        ['\u201CThe biggest model is always the safe choice.\u201D', 'It is the expensive and slow choice. For simple questions a small model is just as accurate.']
      ],
      keep: [
        'A semantic cache reuses answers to questions with the same meaning; a low threshold serves wrong answers.',
        'Never cache personal answers; expire entries when documents change.',
        'Routing sends each question to the cheapest model that handles it well, checked with evaluations.',
        'Provider prompt caching rewards a fixed prompt prefix and is always safe.'
      ],
      next: 'ai-guardrails'
    },
    quiz: [
      { q: 'The cache answers a sofa question with the lamp policy. What went wrong?', options: ['The threshold was too low', 'The cache was too small', 'The model was too large', 'Streaming was turned off'], answer: 0, explain: 'The questions were similar (0.89) but needed different answers; a stricter threshold avoids that.' },
      { q: 'Which answers should never be served from a shared cache?', options: ['Ones about a user\u2019s own account', 'Ones about the opening hours', 'Ones about the return policy', 'Ones listing shipping countries'], answer: 0, explain: 'Personal answers depend on who asks; reusing them leaks data.' },
      { q: 'What does model routing optimize?', options: ['Cost without losing quality', 'The size of the context window', 'The number of chunks', 'The embedding dimension'], answer: 0, explain: 'Easy questions go to cheap models, hard ones to strong models or people.' },
      { q: 'Which cache is always correct?', options: ['An exact-text cache', 'A semantic cache at 0.80', 'A semantic cache at 0.85', 'A cache of retrieved chunks'], answer: 0, explain: 'Exactly the same text gets exactly the same answer; similarity-based caches can mismatch.' },
      { q: 'How do you make the most of provider prompt caching?', options: ['Keep the fixed prompt part first', 'Shuffle the examples each call', 'Put the question first', 'Use a new system message each time'], answer: 0, explain: 'Caching works on an identical prefix, so put the unchanging part first.' },
      { q: 'A policy document changes. What happens to related cached answers?', options: ['They must expire', 'Nothing, they stay valid', 'They become more accurate', 'They move to the router'], answer: 0, explain: 'Cached answers built on old text are now wrong; expire them with the document.' }
    ]
  });
})();
