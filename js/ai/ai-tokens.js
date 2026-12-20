(function () {
  const { T, box, arrow } = DPS.fig;

  const pipe = {
    w: 480, h: 300, title: 'From your text to what the model receives',
    svg: box('text', 20, 20, 440, 50, 'c-blue', '\u201CUnbelievable pizza!\u201D', 'what you type') +
      arrow(240, 70, 240, 96) +
      box('split', 20, 98, 440, 50, 'c-amber', 'Un | believ | able | \u2423pizza | !', 'split into tokens') +
      arrow(240, 148, 240, 174) +
      box('ids', 20, 176, 440, 50, 'c-violet', '1451 | 42379 | 481 | 23317 | 2', 'each token becomes a number (an id)') +
      arrow(240, 226, 240, 252) +
      box('model', 80, 254, 320, 40, 'c-green', 'The model sees only these numbers'),
    parts: {
      text: ['Your text', 'Ordinary characters: letters, spaces, punctuation, emoji.'],
      split: ['Tokens', 'The tokenizer cuts the text into pieces it has in its vocabulary. Common words stay whole; rare words are built from smaller pieces.'],
      ids: ['Token ids', 'Every piece in the vocabulary has a fixed number. The ids here are made up for the example; each model family has its own vocabulary and numbers.'],
      model: ['The model', 'The model never sees letters. It sees a list of ids and answers with ids, which the tokenizer turns back into text.']
    },
    caption: 'The same splitting runs in reverse on the way out: the model produces ids, and they are turned back into text.'
  };

  DPS.registerPattern({
    id: 'ai-tokens', section: 'ai', kind: 'lesson', category: 'Foundations', level: 0, circle: 1, minutes: 12,
    name: 'Tokens: how a model reads',
    tagline: 'Models don\u2019t read letters or words. They read tokens, and that explains prices, limits and some very odd mistakes.',
    lesson: {
      why: `<p>Every model price list, every \u201Cmaximum length\u201D and every limit you will meet is counted in <b>tokens</b>. Tokens also explain why a brilliant model can fail to count the letters in \u201Cstrawberry\u201D. Ten minutes here will save you real money and confusion later.</p>`,
      before: ['ai-numbers'],
      concepts: [
        {
          title: 'Text is cut into pieces',
          picture: `<p>Think of LEGO. With a few thousand standard bricks you can build anything. You don\u2019t need a special brick for every possible model: common shapes have their own brick, rare shapes are built from small ones. A model\u2019s vocabulary works the same way.</p>`,
          guide: { see: 'A text box and, under it, the same text cut into colored chips. Each chip is one <b>token</b>, the piece the model actually reads. The little ␣ sign is a space that belongs to the token. Under the chips you see counts: characters, words and tokens.', play: ['Tap <b>The cat sat on the mat.</b>: common short words are one token each, 7 tokens for 6 words.', 'Tap <b>Tokenization is unbelievable!</b>: long or rare words split into several pieces (Token + ization, un + believ + able).', 'Tap <b>Γεια σου κόσμε</b>: almost every letter becomes its own token. Compare the “tokens per word” number.', 'Type your own text. Then press <b>Show what the model receives</b>: the chips turn into numbers, which is all the model ever sees.'], keep: 'Text is not read letter by letter or word by word, but in tokens from a fixed list. Common English words are cheap (one token); rare words, numbers and other languages cost more tokens. Since price and limits are counted in tokens, this is where cost comes from.' },
          see: { widget: 'tokenizer', opts: { text: 'The cat sat on the mat.', presets: ['The cat sat on the mat.', 'Tokenization is unbelievable!', 'Hello world', 'var total = 1250;', 'Γεια σου κόσμε'] } },
          seeAfter: '<p>Try the Greek example: it needs far more tokens per word, because the toy vocabulary has almost no Greek pieces. Real tokenizers have the same bias on a smaller scale: they were built mostly from English text, so the same sentence in Greek usually costs more tokens.</p>',
          name: `<p>A <dfn>token</dfn> is a piece of text from the model\u2019s fixed <dfn>vocabulary</dfn>: a whole word, part of a word, a punctuation mark or a space. The <dfn>tokenizer</dfn> is the small program that cuts text into tokens and glues them back. A rough rule for English: <b>1 token \u2248 \u00BE of a word</b>, or about 4 characters.</p>`
        },
        {
          title: 'The model only sees numbers',
          picture: `<p>A cloakroom gives you ticket number 47 for your coat. Staff behind the counter never look at the coat, only at the number. Inside the model it is the same: each token is just its ticket number.</p>`,
          see: { figure: pipe },
          name: `<p>Each token has a <dfn>token id</dfn>, an integer between 0 and the vocabulary size (often 50,000 to 200,000). Going from text to ids is <dfn>encoding</dfn>; going back is <dfn>decoding</dfn>. In the tokenizer above, press \u201CShow what the model receives\u201D to see ids instead of text.</p>`
        },
        {
          title: 'Why tokens explain strange mistakes',
          picture: `<p>Imagine someone hands you a word written on three LEGO bricks: <b>straw</b> | <b>berry</b>. Now count the letter \u201Cr\u201D, without looking inside the bricks. You would have to remember how each brick is spelled. That is the model\u2019s position.</p>`,
          see: { html: `<div class="tok-chips static"><span class="tok c0">str</span><span class="tok c1">aw</span><span class="tok c2">berry</span></div>
<p class="small">A common way a tokenizer splits \u201Cstrawberry\u201D. The model receives three ids, not ten letters, so \u201Chow many r\u2019s?\u201D is a memory question, not a looking question.</p>
<ul class="small"><li><b>Counting letters, reversing words, rhymes:</b> harder than they should be.</li><li><b>Arithmetic on long numbers:</b> \u201C1234567\u201D may become \u201C123\u201D | \u201C456\u201D | \u201C7\u201D.</li><li><b>Unusual spacing or capitals</b> change the tokens, and so slightly change the answer.</li></ul>` },
          name: `<p>Because tokenizers usually split text into <dfn>subwords</dfn>, the model has no direct view of individual characters. The method most tokenizers use, <dfn>byte-pair encoding (BPE)</dfn>, builds the vocabulary by repeatedly merging the most frequent pairs of characters in a large sample of text. Frequent words end up as one token; rare ones stay in pieces.</p>`
        },
        {
          title: 'Tokens are the unit of cost and size',
          picture: `<p>A taxi meter runs on distance, not on how many passengers ride. A model\u2019s meter runs on tokens: the ones you send in and the ones it writes back.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>What</th><th>Counted in</th><th>Why you care</th></tr></thead><tbody>
<tr><td><b>Price</b></td><td>tokens in + tokens out</td><td>Output tokens usually cost several times more than input tokens.</td></tr>
<tr><td><b>Maximum input</b></td><td>tokens</td><td>The context window (the context window lesson) is a token budget.</td></tr>
<tr><td><b>Maximum answer</b></td><td>tokens</td><td>A \u201Cmax tokens\u201D setting cuts the answer off, even mid-sentence.</td></tr>
<tr><td><b>Speed</b></td><td>tokens per second</td><td>Longer answers take longer, one token at a time.</td></tr>
</tbody></table></div>` },
          name: `<p><dfn>Input tokens</dfn> (also called prompt tokens) are what you send; <dfn>output tokens</dfn> (completion tokens) are what the model writes. Model providers report both for every call. Counting them before you send is how you stay inside limits and budgets.</p>`
        }
      ],
      hood: [
        {
          title: 'How byte-pair encoding builds a vocabulary',
          html: `<p>Start with every single character as its own token. Then repeat:</p>
<ol><li>Count every pair of neighboring tokens in a big sample of text.</li><li>Merge the most frequent pair into a new token.</li><li>Stop when the vocabulary reaches the size you want.</li></ol>
<p>Example with the sample \u201C<code>low lower lowest</code>\u201D: the pair <code>l o</code> is most frequent, so <code>lo</code> becomes a token; then <code>lo w</code> \u2192 <code>low</code>; then <code>low e</code> \u2192 <code>lowe</code>... After tens of thousands of merges, common English words are single tokens.</p>
<p>Modern tokenizers work on <b>bytes</b> rather than characters, so any text, in any language or emoji, can always be encoded: in the worst case one token per byte. That guarantee is why there is no \u201Cunknown word\u201D for an LLM.</p>`
        }
      ],
      dev: [
        'Estimate cost and length in tokens, not characters. For English, divide the character count by about 4.',
        'Count exactly with the tokenizer of the model family you use. In .NET, the <code>Microsoft.ML.Tokenizers</code> package has the tokenizers of the common model families.',
        'Always set a maximum number of output tokens, and check whether the answer was cut off (the response says why it stopped).',
        'Text in Greek and other non-English languages usually needs more tokens: budget for it.'
      ],
      code: `using Microsoft.ML.Tokenizers;

// The tokenizer used by many OpenAI models (needs the matching data package).
Tokenizer tokenizer = TiktokenTokenizer.CreateForModel("gpt-4o");

string text = "Tokenization is unbelievable!";
IReadOnlyList<int> ids = tokenizer.EncodeToIds(text);
int count = tokenizer.CountTokens(text);

Console.WriteLine($"{count} tokens: {string.Join(", ", ids)}");`,
      codeNote: 'Each model family has its own tokenizer, so counts differ between providers. Use the count your provider reports as the final word.',
      myths: [
        ['\u201CA token is a word.\u201D', 'Sometimes. Often it is part of a word, a space plus a word, or a single punctuation mark.'],
        ['\u201CAll models count tokens the same way.\u201D', 'Each model family has its own vocabulary. The same text can be 10 tokens for one model and 13 for another.']
      ],
      keep: [
        'Models read and write tokens: pieces of text from a fixed vocabulary, each with a number (id).',
        'Roughly 1 token \u2248 \u00BE of an English word; other languages usually need more.',
        'Prices, input limits and answer limits are all counted in tokens.',
        'Odd failures with spelling, counting letters or long numbers come from the model seeing tokens, not characters.'
      ],
      next: 'ai-embeddings'
    },
    quiz: [
      { q: 'What does a model actually receive when you send it text?', options: ['A list of token ids (numbers)', 'The letters, one by one', 'A picture of the text', 'The words, as strings'], answer: 0, explain: 'The tokenizer turns text into token ids; the model works only with those numbers.' },
      { q: 'Roughly how many tokens is 300 words of English text?', options: ['About 400', 'About 30', 'About 1,500', 'Exactly 300'], answer: 0, explain: 'A token is about three quarters of an English word, so 300 words is roughly 400 tokens.' },
      { q: 'Why can a model struggle to count the letters in \u201Cstrawberry\u201D?', options: ['It sees a few tokens, not the letters', 'It has never seen the word before', 'Counting is turned off by default', 'The word is too long for its window'], answer: 0, explain: 'The word arrives as a few subword tokens, so the letters are not directly visible to the model.' },
      { q: 'You translate a prompt from English to Greek. What usually happens to the token count?', options: ['It goes up', 'It goes down', 'It stays exactly the same', 'It drops to zero'], answer: 0, explain: 'Tokenizers are built mostly from English text, so other languages are split into more, smaller pieces.' },
      { q: 'What is the provider charging you for on a typical model call?', options: ['Input tokens plus output tokens', 'The number of words in the answer', 'Seconds of waiting time', 'Characters in the question only'], answer: 0, explain: 'Usage is measured in tokens in and tokens out, and output tokens usually cost more.' },
      { q: 'Your app shows answers that stop mid-sentence. What is the most likely reason?', options: ['The maximum output tokens was reached', 'The model ran out of words it knows', 'The tokenizer removed the last part', 'The answer was too similar to the question'], answer: 0, explain: 'A max-tokens limit cuts the answer off. Check the stop reason in the response and raise the limit or ask for shorter answers.' }
    ]
  });
})();
