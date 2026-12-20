(function () {
  const { T, box, arrow, path } = DPS.fig;
  DPS.ai.figs = DPS.ai.figs || {};

  DPS.ai.figs.nested = {
    w: 480, h: 360, title: 'AI, machine learning, deep learning, LLM',
    svg: `<ellipse data-k="ai" class="fs c-neutral" cx="240" cy="180" rx="232" ry="172"/>` +
      `<ellipse data-k="ml" class="fs c-blue" cx="240" cy="208" rx="182" ry="138"/>` +
      `<ellipse data-k="dl" class="fs c-green" cx="240" cy="236" rx="130" ry="102"/>` +
      `<ellipse data-k="llm" class="fs c-violet" cx="240" cy="266" rx="78" ry="62"/>` +
      T(240, 38, 'Artificial intelligence', { cls: 'fbold' }) + T(240, 56, 'rules or learning', { cls: 'fsm fmuted' }) +
      T(240, 96, 'Machine learning', { cls: 'fbold' }) + T(240, 113, 'learns from examples', { cls: 'fsm fmuted' }) +
      T(240, 160, 'Deep learning', { cls: 'fbold' }) + T(240, 177, 'many-layer neural networks', { cls: 'fsm fmuted' }) +
      T(240, 262, 'LLM', { cls: 'fbold' }) + T(240, 280, 'trained on text', { cls: 'fsm fmuted' }),
    parts: {
      ai: ['Artificial intelligence', 'Any technique that makes a computer do something we would call intelligent: play chess, plan a route, recognize speech. It includes old systems built from rules that people wrote by hand.'],
      ml: ['Machine learning', 'AI that <b>learns from examples</b> instead of following rules a person wrote. Show it thousands of emails marked \u201Cspam\u201D or \u201Cnot spam\u201D and it finds the pattern by itself.'],
      dl: ['Deep learning', 'Machine learning with <b>neural networks</b> of many layers: millions or billions of small adjustable numbers. Behind image recognition, speech and translation since about 2012.'],
      llm: ['Large language model', 'A deep-learning model trained on a huge amount of text to <b>predict the next piece of text</b>. GPT, Claude, Gemini and Llama are LLMs. <em>Generative AI</em> is the wider family that also creates images, audio and video.']
    },
    caption: 'Every LLM is deep learning, all deep learning is machine learning, and all machine learning is AI. Not the other way round.'
  };

  const loop = {
    w: 480, h: 330, title: 'How a whole answer is written',
    svg: box('text', 20, 20, 200, 62, 'c-blue', 'Text so far', 'your question + words so far') +
      box('model', 270, 20, 190, 62, 'c-violet', 'The model', 'guesses the next token') +
      box('token', 270, 140, 190, 62, 'c-amber', 'One new token', 'e.g. \u201C mat\u201D') +
      box('append', 20, 140, 200, 62, 'c-green', 'Add it to the text', 'the text is now longer') +
      box('stop', 140, 258, 200, 56, 'c-rose', 'Stop?', 'end token or length limit') +
      arrow(220, 51, 268, 51) + arrow(365, 82, 365, 138) + arrow(270, 171, 222, 171) +
      path('M120,140 L120,84', { label: 'repeat', lx: 108, ly: 116, la: 'end' }) +
      arrow(240, 202, 240, 256, { label: 'after every token', lx: 250, ly: 232, la: 'start' }),
    parts: {
      text: ['Text so far', 'At the start this is just your question. After each round it also holds every token the model has written so far.'],
      model: ['The model', 'Reads <b>all</b> the text so far and produces a score for every token it knows: how likely each one is to come next.'],
      token: ['One new token', 'One token is chosen from those scores. Usually a likely one, but not always the top one (more on this in the sampling lesson).'],
      append: ['Add it to the text', 'The new token is glued to the end of the text, and the whole thing goes back into the model for the next round.'],
      stop: ['Stop?', 'The loop ends when the model produces a special <em>end</em> token, or when your code\u2019s length limit is reached. A 300-word answer means roughly 400 rounds.']
    },
    caption: 'This is why answers appear word by word on screen: they really are produced one piece at a time.'
  };

  const A = [['purred', 0.31], ['fell asleep', 0.2], ['looked up', 0.16], ['waited', 0.12], ['stretched', 0.09]];
  const tree = {
    '': [['mat', 0.38], ['floor', 0.21], ['sofa', 0.15], ['windowsill', 0.11], ['keyboard', 0.08], ['moon', 0.01]],
    'mat': [['.', 0.46], ['and', 0.24], [',', 0.12], ['all day', 0.07], ['again', 0.05]],
    'floor': [['.', 0.41], ['and', 0.25], ['next to me', 0.12], [',', 0.1]],
    'sofa': [['.', 0.38], ['and', 0.3], ['all day', 0.12], ['again', 0.08]],
    'windowsill': [['.', 0.4], ['and', 0.3], ['watching birds', 0.17]],
    'keyboard': [['and', 0.42], ['.', 0.25], ['again', 0.14], ['while I worked', 0.1]],
    'moon': [['.', 0.3], ['and', 0.25], ['?', 0.2], [',', 0.1]],
    'keyboard|and': [['typed nonsense', 0.31], ['deleted my code', 0.2], ['purred', 0.17], ['fell asleep', 0.12]]
  };
  Object.keys(tree).filter(k => !k.includes('|')).forEach(k => { if (!tree[k + '|and']) tree[k + '|and'] = A; });

  DPS.registerPattern({
    id: 'ai-llm', section: 'ai', kind: 'lesson', category: 'Foundations', level: 0, circle: 2, minutes: 15,
    name: 'What is a language model?',
    tagline: 'Before tokens, vectors and agents: what this thing actually is, and the one trick it performs.',
    lesson: {
      why: `<p>You will soon call language models from your code the way you call a database or a web API. To do that safely you need a correct picture of what is on the other side. Not a magic brain, and not a search engine, but something stranger and simpler: <b>a program that has read a huge amount of text and is very good at guessing what text comes next</b>.</p><p>This lesson builds that picture from zero, using the tokens, vectors and probabilities from the inner circles. No new math, no code until the end.</p>`,
      before: ['ai-embeddings', 'ai-probabilities'],
      concepts: [
        {
          title: 'Circles inside circles',
          picture: `<p>Think of \u201Cvehicle\u201D, \u201Ccar\u201D and \u201Celectric car\u201D. Every electric car is a car, and every car is a vehicle, but not every vehicle is a car. The AI words work the same way.</p>`,
          seeText: '<p>Tap each circle, from the outside in.</p>',
          see: { figure: DPS.ai.figs.nested },
          name: `<p><dfn>Artificial intelligence (AI)</dfn> is the whole field. <dfn>Machine learning (ML)</dfn> is the part that learns from data. <dfn>Deep learning</dfn> is ML with many-layer neural networks. A <dfn>large language model (LLM)</dfn> is a deep-learning model trained on text. \u201CLarge\u201D refers to its size: billions of internal numbers, trained on trillions of words.</p>`
        },
        {
          title: 'Learning from examples instead of rules',
          picture: `<p>You never gave a child a rulebook for \u201Cdog\u201D (four legs, fur, barks...). You pointed at dogs, and after enough examples the child could recognize a dog it had never seen. Machine learning works the same way: you show examples and the program works out the rules.</p>`,
          see: { html: `<div class="two-col">
<div class="think-col bad"><h4>Classic programming: you write the rules</h4><pre class="code mini-code">if (subject.Contains("WIN MONEY"))
    return Verdict.Spam;
if (sender.EndsWith(".xyz"))
    return Verdict.Spam;
return Verdict.Ok;</pre><p class="small">Works until spammers write \u201CW1N M0NEY\u201D. Then you write another rule, and another.</p></div>
<div class="think-col good"><h4>Machine learning: the rules are learned</h4><ol class="small"><li>Collect 100,000 emails, each marked spam or not spam.</li><li><b>Train</b>: a program adjusts millions of internal numbers until it labels those emails correctly.</li><li>The result, the <b>model</b>, scores emails it has never seen.</li></ol><p class="small">Nobody wrote the rules. Nobody can fully read them either: they are spread across the numbers.</p></div></div>` },
          name: `<p><dfn>Training</dfn> is the process of adjusting a model\u2019s internal numbers, its <dfn>parameters</dfn>, until it does well on the examples. The finished <dfn>model</dfn> is those numbers plus the program that uses them. Running a trained model on new input is called <dfn>inference</dfn>: that is what happens each time you call one.</p>`
        },
        {
          title: 'The one trick: guess the next word',
          picture: `<p>Your phone keyboard suggests the next word as you type. After \u201CSee you\u201D it offers \u201Ctomorrow\u201D, \u201Csoon\u201D, \u201Clater\u201D. An LLM is the same idea grown enormous: it has read so much text that its guesses take into account grammar, facts, style and even reasoning patterns.</p>`,
          guide: { see: 'A sentence that stops halfway (“The cat sat on the …?”) and under it a list of words with bars. Each bar is how likely the toy model thinks that word comes <em>next</em>. A longer bar means “more likely”. The percentages don’t add up to 100% because thousands of other words share the rest.', play: ['Press <b>Let the model pick</b>: the most likely word (the longest bar) is added to the sentence, shown highlighted.', 'Look at the new list: the bars changed, because the sentence is now longer and the model reconsiders.', 'Press <b>Start over</b> and this time tap a less likely word yourself, such as <b>keyboard</b>. See how the next guesses change to fit your choice.', 'Try <b>moon</b>: the model still continues, even though it found that word very unlikely.'], keep: 'The model never “knows the answer”. At every step it only scores the possible next words, one word is chosen, and the whole thing repeats. Change one word and every later guess changes with it. That loop is all an LLM does.' },
          see: { widget: 'nextword', opts: { start: 'The cat sat on the', tree } },
          seeAfter: '<p class="muted small">Notice that \u201Cmoon\u201D is possible but very unlikely. The model has never been told \u201Ccats don\u2019t sit on the moon\u201D; it has just rarely seen that sentence.</p>',
          name: `<p>This is <dfn>next-token prediction</dfn>. Given some text, the model produces a <dfn>probability</dfn> for every possible next piece. (The pieces are called <em>tokens</em>; they are often whole words, sometimes parts of words. Next lesson.) Everything an LLM does, from answering questions to writing code, is this one trick repeated.</p>`
        },
        {
          title: 'A whole answer, one piece at a time',
          picture: `<p>Imagine writing a story with a friend where each of you may add only one word, then pass the page back. The LLM plays that game alone: it adds one piece, reads everything again, adds the next piece, and so on.</p>`,
          see: { figure: loop },
          name: `<p>Generating text this way is called <dfn>autoregressive generation</dfn>: each new token depends on everything before it, including the tokens the model itself just wrote. That is also why a model can talk itself into a mistake: once a wrong word is on the page, the rest of the answer builds on it.</p>`
        },
        {
          title: 'A function you call, not a database you query',
          picture: `<p>Think of a colleague who has read every book in the library but answers only from memory. They are fast, fluent and usually helpful. They never look anything up, they can misremember, and if you ask the same question twice you may get two different wordings.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th></th><th>An ordinary C# method</th><th>A call to an LLM</th></tr></thead><tbody>
<tr><td><b>Same input, same output?</b></td><td>Yes, always</td><td>Not necessarily: wording can change</td></tr>
<tr><td><b>Speed</b></td><td>Microseconds</td><td>Hundreds of milliseconds to many seconds</td></tr>
<tr><td><b>Cost</b></td><td>Practically free</td><td>Paid per piece of text in and out</td></tr>
<tr><td><b>Can it be wrong?</b></td><td>Only if the code has a bug</td><td>Yes, even when it sounds certain</td></tr>
<tr><td><b>Knows recent events?</b></td><td>Reads live data</td><td>Only what was in its training text</td></tr>
</tbody></table></div>` },
          name: `<p>To your code, an LLM is a <dfn>probabilistic</dfn> function from text to text. It is powerful, but every pattern in the later levels exists because of the right-hand column: retrieval (Level 2) fixes the \u201Conly from memory\u201D problem, agents (Level 3) let it act, and evaluation (Level 4) measures how often it is wrong.</p>`
        }
      ],
      dev: [
        'Treat a model call like a slow, paid, remote service: set timeouts, handle failures, and log what you send and receive.',
        'Never use the raw output as a source of truth. Check it, or ground it in data you trust (that is what RAG does).',
        'Because the output can vary, unit tests should use a <b>fake model</b> that returns fixed answers. Lab 4 is built that way.',
        'Level 1 shows the real C# call. For now, keep the picture: text in, one token at a time out.'
      ],
      myths: [
        ['\u201CIt looks the answer up somewhere.\u201D', 'A plain model call looks nothing up. It writes from patterns stored in its parameters during training. Looking things up is something you add (Level 2).'],
        ['\u201CIt understands like a person.\u201D', 'It produces text that fits what it has seen. That can include real reasoning steps, but it has no lived experience and no built-in sense of what is true.'],
        ['\u201CAI means LLMs.\u201D', 'LLMs are one small, very visible circle. Route planners, recommendation systems and fraud detection are AI too.']
      ],
      keep: [
        'AI \u2283 machine learning \u2283 deep learning \u2283 LLMs: each is a part of the one before.',
        'Machine learning learns rules from examples; the result is a model made of numbers called parameters.',
        'An LLM does one thing: given text, it predicts the next token. Answers are built by repeating this, one token at a time.',
        'To your code it is a slow, paid, sometimes-wrong function from text to text.'
      ],
      next: 'ai-attention'
    },
    quiz: [
      { q: 'What is the one thing an LLM is trained to do?', options: ['Predict the next piece of text', 'Look answers up in a database', 'Apply rules written by experts', 'Search the web for every question'], answer: 0, explain: 'Everything an LLM does is built on next-token prediction, repeated many times.' },
      { q: 'How is machine learning different from classic programming?', options: ['It learns the rules from examples', 'It runs faster on the same hardware', 'It needs no data at all to work', 'It only works for recognizing images'], answer: 0, explain: 'In classic programming a person writes the rules; in machine learning a program finds them by training on examples.' },
      { q: 'Which order of the circles is correct, from inside to outside?', options: ['LLM, deep learning, machine learning, AI', 'AI, machine learning, deep learning, LLM', 'Machine learning, LLM, AI, deep learning', 'Deep learning, AI, LLM, machine learning'], answer: 0, explain: 'Every LLM is a deep-learning model, deep learning is a kind of machine learning, and machine learning is part of AI.' },
      { q: 'A model writes a 200-word answer. How was the answer produced?', options: ['One token at a time, each added to the text', 'All 200 words were planned and written at once', 'It was copied from a matching web page', 'A template was filled in with your keywords'], answer: 0, explain: 'Generation is autoregressive: one token is chosen, appended, and the longer text goes back into the model.' },
      { q: 'You send the same question to an LLM twice. What should your code expect?', options: ['The wording of the answers may differ', 'The same answer, byte for byte', 'An error, because it was asked before', 'A shorter answer the second time'], answer: 0, explain: 'Model output is probabilistic. Code and tests must not depend on the exact wording.' },
      { q: 'Why can an LLM sound fluent even when it is wrong?', options: ['It learned how text sounds, not what is true', 'It checks every fact before it answers', 'It refuses topics it does not know well', 'It copies its answers from expert sites'], answer: 0, explain: 'The model is trained to produce likely text. Fluency comes for free; truth does not.' }
    ]
  });
})();
