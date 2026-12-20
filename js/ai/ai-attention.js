(function () {
  const { T, box, arrow } = DPS.fig;

  const stack = {
    w: 480, h: 480, title: 'Inside a Transformer, bottom to top',
    svg: box('out', 40, 14, 400, 54, 'c-rose', 'Scores for every token \u2192 next token', 'the prediction from the language model lesson') +
      arrow(240, 104, 240, 70) +
      `<rect data-k="block" class="fs c-neutral fdash" x="20" y="106" width="440" height="214" rx="14"/>` +
      T(450, 126, 'one layer', { cls: 'fsm fmuted', a: 'end' }) +
      box('ff', 60, 136, 360, 56, 'c-amber', 'Feed-forward', 'each word is processed on its own') +
      arrow(240, 246, 240, 194) +
      box('att', 60, 248, 360, 56, 'c-violet', 'Attention', 'words look at each other and mix in context') +
      T(240, 340, '\u2191 repeated dozens of times (layers) \u2191', { cls: 'fsm fbold' }) +
      arrow(240, 384, 240, 352) +
      box('emb', 40, 386, 400, 44, 'c-green', 'Embeddings (one vector per token)') +
      arrow(240, 452, 240, 432) +
      box('tok', 120, 452, 240, 26, 'c-blue', 'Tokens: The | cat | sat', null, { rx: 6 }),
    parts: {
      tok: ['Tokens', 'The ids from the tokens lesson.'],
      emb: ['Embeddings', 'Each token id is swapped for its vector (the Embeddings lesson). A little extra information about the <b>position</b> of each token is added, so the model knows word order.'],
      att: ['Attention', 'Every token looks at the other tokens and takes in what is relevant: \u201Cit\u201D picks up information from \u201Canimal\u201D. Many <b>attention heads</b> do this side by side, each looking for a different kind of link.'],
      ff: ['Feed-forward', 'A small neural network applied to each token on its own. A good mental model: attention gathers information, feed-forward thinks about it. Much of what the model \u201Cknows\u201D is stored in these weights.'],
      block: ['One layer', 'Attention plus feed-forward make one layer. Large models stack dozens of them (GPT-3 has 96). Lower layers tend to handle grammar and nearby words; higher layers handle meaning and long-range links.'],
      out: ['The prediction', 'After the last layer, the vector of the last token is turned into one score per vocabulary token. Those scores become the probabilities you saw in the language model lesson.']
    },
    caption: 'Tap any part, from the bottom up. This whole stack runs once for every token the model writes.'
  };

  DPS.registerPattern({
    id: 'ai-attention', section: 'ai', kind: 'lesson', category: 'Foundations', level: 0, circle: 2, minutes: 18,
    name: 'Transformers and attention',
    tagline: 'The idea behind every modern LLM: let each word look at every other word and decide which ones matter.',
    lesson: {
      why: `<p>The \u201CT\u201D in GPT stands for <b>Transformer</b>, the design published by Google researchers in 2017 that made today\u2019s models possible. You don\u2019t need its math to use LLMs, but one idea inside it, <b>attention</b>, explains a lot: why models handle long sentences well, why more context helps, and why cost grows with the length of your prompt.</p>`,
      before: ['ai-llm', 'ai-similarity'],
      concepts: [
        {
          title: 'A word\u2019s meaning depends on its neighbors',
          picture: `<p>\u201CI sat on the <b>bank</b> and watched the river.\u201D \u201CI went to the <b>bank</b> to open an account.\u201D Same word, two meanings, and you never even notice the switch: the other words tell you which one is meant.</p>`,
          see: { html: `<div class="two-col"><div class="think-col"><p>I sat on the <mark>bank</mark> and watched the <u>river</u>.</p><p class="small muted">\u201Criver\u201D pulls \u201Cbank\u201D toward <b>shore, water, grass</b>.</p></div><div class="think-col"><p>I went to the <mark>bank</mark> to open an <u>account</u>.</p><p class="small muted">\u201Caccount\u201D pulls \u201Cbank\u201D toward <b>money, loan, branch</b>.</p></div></div>` },
          name: `<p>The embedding from the previous lesson is only a <em>starting point</em>: one vector for \u201Cbank\u201D, whatever the sentence. A Transformer turns it into a <dfn>contextual embedding</dfn>: a vector for \u201Cbank in <em>this</em> sentence\u201D, adjusted by the words around it.</p>`
        },
        {
          title: 'Attention: every word looks at the others',
          picture: `<p>At a dinner table someone says \u201Cshe loved it\u201D. To understand, you glance back over the conversation: who is \u201Cshe\u201D, what is \u201Cit\u201D? You pay a lot of attention to a few earlier words and almost none to the rest.</p>`,
          guide: { see: 'One sentence, each word in its own box. The dark box is the word the model is reading right now. Every other box is colored by how much attention it gets from that word: the darker, the more. The percentage under each word is its share, and all shares add up to 100%.', play: ['The word <b>it</b> is already selected. Find the darkest box: <b>animal</b>, 55%. The model has worked out that “it” means the animal.', 'Press <b>Change “tired” ↔ “wide”</b>. Only the last word changed, yet now <b>street</b> is the darkest box.', 'Tap other words, such as <b>tired</b> or <b>cross</b>, and see where they look.', 'Words with no special link mostly look at themselves and their neighbors, the lighter pattern you see.'], keep: 'Attention is how a word gathers meaning from the rest of the sentence. The links are not written as rules by anyone; the model learned them, and they move when the context changes. Because every word looks at every other word, longer texts mean many more links to compute.' },
          see: { widget: 'attention', opts: {
            focus: 7, key: 'it', swapLabel: 'Change \u201Ctired\u201D \u2194 \u201Cwide\u201D',
            versions: [
              { words: ['The', 'animal', 'didn\u2019t', 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'tired'], note: 'Here \u201Cit\u201D is the animal: animals get tired, streets don\u2019t.',
                rows: { it: { The: 0.02, animal: 0.55, 'didn\u2019t': 0.03, cross: 0.04, the: 0.02, street: 0.07, because: 0.04, it: 0.12, was: 0.03, too: 0.02, tired: 0.06 },
                  tired: { animal: 0.3, it: 0.24, tired: 0.18, was: 0.1, too: 0.1, street: 0.02 }, cross: { animal: 0.3, street: 0.28, cross: 0.2, 'didn\u2019t': 0.12 } } },
              { words: ['The', 'animal', 'didn\u2019t', 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'wide'], note: 'Now \u201Cit\u201D is the street: streets can be wide, animals usually not.',
                rows: { it: { The: 0.02, animal: 0.09, 'didn\u2019t': 0.03, cross: 0.05, the: 0.03, street: 0.52, because: 0.04, it: 0.12, was: 0.03, too: 0.02, wide: 0.05 },
                  wide: { street: 0.34, it: 0.24, wide: 0.18, too: 0.1, was: 0.08, animal: 0.02 }, cross: { animal: 0.3, street: 0.28, cross: 0.2, 'didn\u2019t': 0.12 } } }
            ] } },
          seeAfter: '<p class="muted small">One word at the end of the sentence changed what \u201Cit\u201D refers to, and the attention moved with it. Nobody wrote a rule about animals and streets; the model learned these links from text.</p>',
          name: `<p><dfn>Self-attention</dfn> lets each token compute a weight for every other token (how relevant is it to me?) and then mix in information from the relevant ones. The weights always add up to 100%. Doing this for every pair of tokens is what makes long prompts more expensive: twice the text means about four times the pairs.</p>`
        },
        {
          title: 'Many heads, many layers',
          picture: `<p>A newspaper article passes through several proofreaders. One checks grammar, one checks names and dates, one checks tone. Then the improved draft goes through another round, and another. Each round, the text gets a little more refined.</p>`,
          see: { figure: stack },
          name: `<p>A <dfn>Transformer</dfn> is a stack of identical <dfn>layers</dfn>. Each layer has several <dfn>attention heads</dfn> (the proofreaders, each tracking a different kind of link) followed by a <dfn>feed-forward network</dfn>. The parameters from the language model lesson live in these layers: they are what training adjusts.</p>`
        },
        {
          title: 'Why the Transformer won',
          picture: `<p>Reading a page through a drinking straw, one word at a time, you must remember everything you have passed. Seeing the whole page at once, your eyes can jump straight to whatever matters. Older models read through the straw; Transformers see the whole page.</p>`,
          see: { html: `<div class="two-col"><div class="think-col bad"><h4>Before 2017: one word after another</h4><p class="seq">The \u2192 animal \u2192 didn\u2019t \u2192 cross \u2192 \u2026 \u2192 it</p><p class="small">By the time the model reaches \u201Cit\u201D, \u201Canimal\u201D is ten steps back and half forgotten. And step 10 can\u2019t start before step 9 finishes, so training is slow.</p></div><div class="think-col good"><h4>Transformer: all words at once</h4><p class="seq">it \u2194 every other word, directly</p><p class="small">Distance doesn\u2019t matter: \u201Cit\u201D looks straight at \u201Canimal\u201D. All positions are computed in parallel, which suits graphics cards perfectly, so models could finally be trained on enormous amounts of text.</p></div></div>` },
          name: `<p>The older designs were <dfn>recurrent neural networks</dfn> (RNNs). The 2017 paper <em>Attention Is All You Need</em> dropped recurrence for attention alone. When a model <em>writes</em>, each token may only look back at the tokens before it, never ahead: this is called <dfn>causal attention</dfn>, and it is why the generation loop of the language model lesson works one token at a time.</p>`
        }
      ],
      hood: [
        {
          title: 'The attention formula, on three words',
          html: `<p>Each token gets three small vectors, computed from its embedding:</p>
<ul><li><b>Query (Q)</b>: what am I looking for?</li><li><b>Key (K)</b>: what do I offer? (like the label on a library shelf)</li><li><b>Value (V)</b>: what do I hand over if you pick me? (the books on that shelf)</li></ul>
<p>The whole of attention is one line:</p>
<p class="formula">Attention(Q, K, V) = softmax( Q K\u1D40 \u00F7 \u221Ad ) \u00B7 V</p>
<p>In words: compare my question with everybody\u2019s label (Q\u00B7K), scale the scores down by \u221Ad (d is the length of the vectors), turn the scores into weights that add up to 1 (softmax, explained in the sampling lesson), and blend everybody\u2019s values with those weights. Here it is on \u201Cthe cat sat\u201D with 2-number vectors:</p>`,
          widget: 'attentionMath',
          after: '<p>A real model does exactly this with vectors of 64 to 128 numbers per head, dozens of heads per layer and dozens of layers. The Q, K and V vectors come from multiplying the embedding by three learned matrices, which are among the parameters that training adjusts.</p>'
        }
      ],
      dev: [
        'Attention looks at every pair of tokens, so cost and time grow faster than the length of the prompt. Send what the model needs, not everything you have.',
        'The model sees your whole prompt at once, so the order and labeling of sections matter: clear headings help attention find the right part.',
        'You never call attention directly. It is inside the model; what you control is the text you put in front of it.'
      ],
      myths: [
        ['\u201CAttention weights explain the model\u2019s reasoning.\u201D', 'They show where information flowed in one head of one layer. With hundreds of heads, they are a clue, not an explanation.'],
        ['\u201CThe Transformer reads left to right like we do.\u201D', 'When reading your prompt, all tokens are processed together. Only when writing does it go one token at a time, each looking back.']
      ],
      keep: [
        'A word\u2019s meaning depends on its neighbors; the Transformer turns plain embeddings into contextual ones.',
        'Self-attention: each token weighs every other token and mixes in information from the relevant ones.',
        'A Transformer is a stack of layers, each with attention heads and a feed-forward network.',
        'It won because it handles long-distance links directly and trains in parallel on graphics cards. Longer prompts cost more because every pair of tokens is compared.'
      ],
      next: 'ai-sampling'
    },
    quiz: [
      { q: 'In \u201CThe animal didn\u2019t cross the street because it was too tired\u201D, how does the model work out what \u201Cit\u201D means?', options: ['Attention links \u201Cit\u201D to \u201Canimal\u201D', 'A grammar rule says \u201Cit\u201D means the subject', 'It always picks the nearest noun', 'It asks the user to clarify'], answer: 0, explain: 'Self-attention gives \u201Cit\u201D a high weight on \u201Canimal\u201D, learned from text, not from a written rule.' },
      { q: 'What is a contextual embedding?', options: ['A word\u2019s vector adjusted by its sentence', 'The embedding of a whole document', 'A list of all words near a given word', 'An embedding stored in a database'], answer: 0, explain: 'The Transformer turns the plain vector for \u201Cbank\u201D into a vector for \u201Cbank in this sentence\u201D.' },
      { q: 'What does one layer of a Transformer contain?', options: ['Attention heads and a feed-forward network', 'A tokenizer and a vocabulary', 'A database of facts and an index', 'One rule for every word it knows'], answer: 0, explain: 'Each layer is attention (gather context) plus feed-forward (process each token); models stack dozens of layers.' },
      { q: 'Why did Transformers replace the older recurrent networks?', options: ['They see all words at once and train in parallel', 'They need far less training data', 'They do not use any parameters', 'They read text strictly one letter at a time'], answer: 0, explain: 'Direct links between any two words and parallel training made it possible to train on enormous text collections.' },
      { q: 'Your prompt doubles in length. Roughly what happens to the attention work?', options: ['It grows to about four times as much', 'It stays the same', 'It halves', 'It grows by just one step'], answer: 0, explain: 'Attention compares every pair of tokens, so doubling the tokens gives about four times the pairs.' },
      { q: 'When the model is writing its answer, which tokens can each new token look at?', options: ['Only the tokens before it', 'Only the tokens after it', 'Only the first token of the prompt', 'None, each token is written blind'], answer: 0, explain: 'Causal attention: while generating, a token can only look back, which is why answers are written one token at a time.' }
    ]
  });
})();
