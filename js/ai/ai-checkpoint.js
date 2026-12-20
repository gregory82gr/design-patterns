(function () {
  const { T, box, arrow, path } = DPS.fig;
  const L = (id, t) => `<a href="#/ai/${id}">${t || (DPS.findCatalogEntry(id) || { name: id }).name}</a>`;

  const journey = {
    w: 480, h: 560, title: 'The journey of one answer',
    svg: `<rect data-k="win" class="fs c-neutral fdash" x="22" y="66" width="398" height="208" rx="12"/>` +
      T(410, 84, 'context window', { cls: 'fsm fmuted', a: 'end' }) +
      box('q', 40, 10, 360, 46, 'c-blue', 'Your question', '\u201CIs my order late?\u201D') +
      arrow(220, 56, 220, 92) +
      box('tok', 40, 94, 340, 42, 'c-amber', 'Tokenizer \u2192 token ids') +
      arrow(210, 136, 210, 152) +
      box('emb', 40, 154, 340, 42, 'c-green', 'Embeddings: one vector per token') +
      arrow(210, 196, 210, 212) +
      box('tf', 40, 214, 340, 50, 'c-violet', 'Transformer layers', 'attention + feed-forward, learned in training') +
      arrow(210, 264, 210, 290) +
      box('prob', 40, 292, 340, 42, 'c-rose', 'Probabilities for every next token') +
      arrow(210, 334, 210, 350) +
      box('samp', 40, 352, 340, 42, 'c-amber', 'Sampling: temperature, top-p') +
      arrow(210, 394, 210, 410) +
      box('new', 40, 412, 340, 42, 'c-blue', 'One new token \u2192 text') +
      path('M380,433 L452,433 L452,115 L382,115', { label: 'add it, repeat', lx: 446, ly: 280, la: 'end' }) +
      arrow(210, 454, 210, 488, { label: 'end token', lx: 220, ly: 476, la: 'start' }) +
      box('done', 40, 490, 340, 50, 'c-green', 'The full answer', 'fluent, and only as true as the context allowed'),
    parts: {
      q: ['Your question', `The app adds instructions and the conversation so far: the model keeps nothing between calls (${L('ai-context', 'context window')}).`],
      win: ['The context window', `Everything inside the dashed box must fit the model\u2019s token budget, including the answer as it grows (${L('ai-context')}).`],
      tok: ['Tokenizer', `Text becomes pieces from a fixed vocabulary, each with an id. Cost and limits are counted here (${L('ai-tokens')}).`],
      emb: ['Embeddings', `Each id becomes a vector that places it in meaning space (${L('ai-embeddings')}).`],
      tf: ['Transformer layers', `Attention lets every token gather context from the others; feed-forward blocks process it. The weights come from pre-training, fine-tuning and RLHF (${L('ai-attention')}, ${L('ai-training')}).`],
      prob: ['Probabilities', `The last layer gives a score to every token in the vocabulary; softmax turns the scores into odds (${L('ai-sampling')}).`],
      samp: ['Sampling', `One token is picked from the odds. Temperature and top-p decide how adventurous the pick is (${L('ai-sampling')}).`],
      new: ['One new token', `It is added to the text, and the whole loop runs again. That is why answers appear word by word (${L('ai-llm')}).`],
      done: ['The full answer', `When the model emits an end token (or hits the length limit) the answer is complete. If the facts were missing from the context, it may still sound sure and be wrong (${L('ai-hallucination')}).`]
    },
    caption: 'Tap each step. Every link opens the lesson where it was explained.'
  };

  DPS.registerPattern({
    id: 'ai-checkpoint', section: 'ai', kind: 'lesson', category: 'Foundations', level: 0, circle: 3, minutes: 15,
    name: 'Level 0 checkpoint',
    tagline: 'Put the pieces together: follow one answer from your question to the last word, then check yourself on all of Level 0.',
    lesson: {
      why: `<p>You have built Level 0 in four circles: numbers and vectors, then text as numbers, then the model, then training and limits. Here they come together in the order a model actually uses them, so you can see how each one depends on the others. If every step below makes sense, you are ready for Level 1, where you start calling models from C#.</p>`,
      before: ['ai-similarity', 'ai-probabilities', 'ai-llm', 'ai-tokens', 'ai-embeddings', 'ai-attention', 'ai-context', 'ai-sampling', 'ai-training', 'ai-hallucination', 'ai-beyond'],
      concepts: [
        {
          title: 'One answer, from start to finish',
          picture: `<p>Follow a parcel through a sorting center: it is weighed, labeled, scanned, routed and loaded. Each station does one simple job; together they deliver millions of parcels. A model answering you is a line of simple stations too, run once for every token of the answer.</p>`,
          see: { figure: journey },
          name: `<p>Running a trained model on your input is <dfn>inference</dfn>. Every call to a model is this loop: tokenize, embed, run the Transformer, turn scores into odds, sample, append, repeat, inside the limits of the context window.</p>`
        },
        {
          title: 'What a model can and can\u2019t do on its own',
          picture: `<p>A brilliant new colleague who has read everything but has no access to your systems, no notebook, and no way to check facts. Very useful, if you set them up properly. The next levels are that setup.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>On its own, a model\u2026</th><th>Because</th><th>Fixed by</th></tr></thead><tbody>
<tr><td>writes fluent text, code and summaries</td><td>pre-training on huge text</td><td>\u2014 (its strength)</td></tr>
<tr><td>answers in free text your code can\u2019t parse</td><td>it predicts tokens, not objects</td><td>Level 1: structured output</td></tr>
<tr><td>doesn\u2019t know your data or recent events</td><td>training data and cutoff</td><td>Level 2: RAG</td></tr>
<tr><td>can\u2019t act: no email, no database, no lookup</td><td>it only produces text</td><td>Level 3: tools and agents</td></tr>
<tr><td>is sometimes confidently wrong</td><td>trained to be likely, not true</td><td>Levels 2\u20134: grounding, checks, evaluation</td></tr>
<tr><td>forgets everything between calls</td><td>calls are stateless</td><td>Levels 1 and 3: history and memory</td></tr>
</tbody></table></div>` },
          name: `<p>Every pattern in the rest of this section is one row of this table turned into a reusable design. You now have the vocabulary to understand all of them.</p>`
        }
      ],
      keep: [
        'An answer is a loop: tokenize, embed, Transformer, probabilities, sample, append, repeat.',
        'The context window is the model\u2019s whole world for one call; your code decides what goes in it.',
        'The model is fluent by training and true only when grounded in facts you supply.',
        'Next: Level 1, the LLM as a component in your C# code.'
      ],
      next: 'ai-calling'
    },
    quiz: [
      { q: 'Put these in the order a model uses them: (a) sampling, (b) tokenizing, (c) attention, (d) embeddings.', options: ['b, d, c, a', 'd, b, a, c', 'a, b, c, d', 'c, d, b, a'], answer: 0, explain: 'Text is tokenized, tokens become embeddings, the Transformer applies attention, and finally one token is sampled from the odds.' },
      { q: 'Your 2,000-word Greek prompt costs more than you expected. What is the most likely reason?', options: ['Greek text needs more tokens per word', 'The model charges extra for long words', 'Embeddings for Greek are stored twice', 'Temperature is higher for Greek text'], answer: 0, explain: 'Tokenizers are built mostly from English, so other languages are split into more tokens, and you pay per token.' },
      { q: 'Search finds \u201CI forgot my login\u201D for the question \u201CHow do I reset my password?\u201D What makes this possible?', options: ['Their embeddings are close in meaning', 'They contain exactly the same words', 'The model memorized both sentences', 'A rule maps login to password'], answer: 0, explain: 'Semantic search compares embeddings, so texts with the same meaning match even with different words.' },
      { q: 'What lets a model work out what \u201Cit\u201D refers to in a sentence?', options: ['Attention between the tokens', 'A higher temperature setting', 'A larger tokenizer vocabulary', 'The knowledge cutoff date'], answer: 0, explain: 'Self-attention lets \u201Cit\u201D weigh the other words and pick up information from the one it refers to.' },
      { q: 'In a long chat, the bot forgets a rule from the first message. What happened?', options: ['The message fell out of the context window', 'The model chose to ignore the rule', 'The rule was removed by RLHF', 'The tokenizer could not read it'], answer: 0, explain: 'When the history outgrows the window, the oldest messages are dropped unless your code keeps them.' },
      { q: 'You need the same reliable extraction every time. Which setting helps most?', options: ['A low temperature', 'A high temperature', 'A smaller context window', 'More attention heads'], answer: 0, explain: 'Low temperature makes the model take its most likely token, keeping the output predictable.' },
      { q: 'Which training stage gives a model most of its knowledge?', options: ['Pre-training on huge amounts of text', 'Fine-tuning on example conversations', 'Learning from human preferences', 'Choosing the temperature at runtime'], answer: 0, explain: 'Pre-training is where knowledge and language skill come from; the later stages mostly shape behavior.' },
      { q: 'A model invents a confident answer about a paper that doesn\u2019t exist. What is the main cure?', options: ['Ground it: supply real sources in the prompt', 'Ask the same question again, louder', 'Raise the temperature so it tries harder', 'Switch to a model with more layers'], answer: 0, explain: 'Hallucinations come mostly from missing facts. Grounding, the core of RAG, supplies them.' },
      { q: 'What is special about a mixture-of-experts model?', options: ['Only some experts run for each token', 'It is several chatbots in one window', 'It consults human experts online', 'It has no attention layers at all'], answer: 0, explain: 'A router picks a few experts per token, so a big model costs about as much as a smaller one to run.' },
      { q: 'Two embeddings point almost the same way but one is much longer. What is their cosine similarity?', options: ['Close to 1', 'Close to 0', 'Close to \u22121', 'Exactly 0.5'], answer: 0, explain: 'Cosine similarity compares only the direction of the arrows, not their length.' },
      { q: 'What turns the model\u2019s raw scores into odds that add up to 100%?', options: ['Softmax', 'The tokenizer', 'Attention', 'Fine-tuning'], answer: 0, explain: 'Softmax makes every score positive and divides by the total, giving a probability distribution.' },
      { q: 'Why are model calls called stateless?', options: ['Nothing is kept between calls', 'They never return any answer', 'They don\u2019t use any parameters', 'They run without a tokenizer'], answer: 0, explain: 'Each call starts blank; your code sends the history and any memory every time.' }
    ]
  });
})();
