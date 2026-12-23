(function () {
  DPS.registerPattern({
    id: 'ai-math-attention', section: 'ai', kind: 'lesson', depth: true, category: 'Under the hood', minutes: 14,
    name: 'The math of attention',
    tagline: 'Dot products, matrices and softmax, the tools of the last two pages, put together in the one formula at the heart of the Transformer.',
    lesson: {
      why: `<p>The attention lesson had a box with the whole formula, worked out for “the cat sat”. It started from three small vectors per word, and we asked you to take a few things on trust. With matrices and softmax in hand, you can now see where each part comes from.</p>
<p class="formula">Attention(Q, K, V) = softmax( Q Kᵀ ÷ √d ) V</p>
<p>Keep <a href="#/ai/ai-attention">that box</a> in mind: this page uses the same sentence and the same numbers.</p>`,
      concepts: [
        {
          title: 'Where Q, K and V come from',
          from: ['ai-attention', '<p>Each word had a query, a key and a value: “what am I looking for”, “what do I offer” and “what do I hand over”. The box said they are computed from the embedding. How?</p>'],
          picture: '<p>One person, three pages of a form: “I am looking for…”, “I can offer…”, “Here is my contribution”. The person is the same. The questions on the form bring out a different side each time.</p>',
          guide: { see: 'The toy embeddings from the first page, multiplied by three different matrices.', play: ['Tap <b>sat</b>. Its query is (0, 2), its key (1, 1) and its value (0.5, 0.5).', 'Open the box in the attention lesson and compare. They are the same vectors.'], keep: 'One embedding and three matrices give three vectors. The model learns the three matrices; the words only pass through them.' },
          see: { widget: 'makeQKV' },
          formula: ['Q = X W<sub>Q</sub>', 'K = X W<sub>K</sub>', 'V = X W<sub>V</sub>'],
          parts: [['X', 'the vectors of all words, one per row'], ['W<sub>Q</sub>, W<sub>K</sub>, W<sub>V</sub>', 'three matrices of learned weights'], ['Q, K, V', 'the queries, keys and values, one row per word']],
          numbers: `<p>“sat” is (0, 1, 1) and W<sub>Q</sub> has the rows (1, 0), (1, 1) and (−1, 1).</p>
<p>Query = 0 × (1, 0) + 1 × (1, 1) + 1 × (−1, 1) = <b>(0, 2)</b>.</p>
<p>A layer has many <b>heads</b>, and each has its own three matrices. GPT-2 (small) splits its 768 numbers among 12 heads, 64 numbers each: 12 × 64 = 768.</p>`,
          name: '<p>So nobody writes the rule “a verb looks for its subject”. The rule is stored in these matrices, and training finds it. Different heads can find different rules, like the proofreaders in the lesson.</p>'
        },
        {
          title: 'Why divide by √d',
          from: ['ai-attention', '<p>The scores were divided by the square root of d, “to keep the numbers tame”. What goes wrong if you leave it out?</p>'],
          picture: '<p>Toss a coin 4 times, and heads and tails will be close. Toss it 400 times, and the difference will usually be larger, though not 100 times larger. It grows with the square root: about 10 times.</p>',
          guide: { see: 'Three typical scores and the attention they lead to, for vectors of different length.', play: ['Make the vectors longer. The scores drift apart, and soon one word takes everything.', 'Choose <b>divided by √d</b> and move the slider again. Nothing changes any more.'], keep: 'Longer vectors give larger dot products. You know from the last page what large gaps do to softmax: the winner takes all.' },
          see: { widget: 'whyScale' },
          formula: ['score = (q · k) ÷ √d'],
          parts: [['q · k', 'the dot product of a query and a key'], ['d', 'how many numbers each of them has'], ['√d', 'the typical size of such a sum of d random terms']],
          numbers: `<p>With d = 64, typical scores are about √64 = 8 away from zero, for example 8, 0 and −8.</p>
<ul><li>softmax(8, 0, −8) ≈ <b>(0.9997, 0.0003, 0)</b></li><li>divided by 8: softmax(1, 0, −1) ≈ <b>(0.67, 0.24, 0.09)</b></li></ul>
<p>“Typical” here means: the numbers in q and k are independent, average 0 and are about 1 in size. That is roughly true when training starts.</p>`,
          name: '<p>Compare it with temperature: √d divides scores before softmax in exactly the same way. It keeps attention soft enough that several words can be heard. In the page on backpropagation you will see that a softmax stuck at 0 and 1 also stops learning.</p>'
        },
        {
          title: 'How the future is hidden',
          from: ['ai-attention', '<p>When a model writes, a word may only look back, never ahead. The formula lets every word look at every other. What stops it?</p>'],
          picture: '<p>A student learns by covering the next word with a finger. If the finger slips, the exercise teaches nothing.</p>',
          guide: { see: 'The attention weights of “the cat sat”. Each row is one word looking at the columns.', play: ['With everything visible, compare with step 3 of the box in the lesson: the same numbers.', 'Switch to <b>hidden</b>. The upper right corner is empty, and each row is shared out again.', 'Look at “the”: as the first word, it can only look at itself.'], keep: 'The mask is applied to the scores, before softmax. So the rest of the row still adds up to 1.' },
          see: { widget: 'causalMask' },
          formula: ['score of a later word = −∞', 'e^(−∞) = 0'],
          parts: [['−∞', 'minus infinity; in code, a very large negative number'], ['e^(−∞)', 'what softmax makes of it: a share of exactly 0']],
          numbers: `<p>“cat” scores the three words 0.71, 1.41 and 1.41. The last one, “sat”, comes later and is hidden.</p>
<p>e⁰·⁷¹ ≈ 2.03 and e¹·⁴¹ ≈ 4.11, so the total is 6.14. The shares are 2.03 ÷ 6.14 ≈ <b>0.33</b> and 4.11 ÷ 6.14 ≈ <b>0.67</b>.</p>`,
          name: '<p>This is <b>causal attention</b>. It also makes training efficient: one pass over a text practices “guess the next word” at every position at once, because no position can see its own answer.</p>'
        },
        {
          title: 'Why long prompts are hard work',
          also: ['ai-cost'],
          from: ['ai-context', '<p>The context window has a limit, and a bigger window isn’t automatically better. Why not simply make it endless?</p>'],
          picture: '<p>At a dinner for 4, everyone can talk with everyone: 6 conversations. At a dinner for 40 there are 780. The table grew 10 times, the conversations 130 times.</p>',
          guide: { see: 'The number of scores one head computes for a prompt, and for one twice as long.', play: ['Move from 1,000 to 2,000 tokens, then to 4,000.', 'Go to <b>100,000</b> tokens, the size of a book.'], keep: 'Attention compares pairs, and pairs grow with the square of the length.' },
          see: { widget: 'pairCount' },
          formula: ['scores for a prompt = n × n', 'scores for one more token = n'],
          parts: [['n', 'the number of tokens in the window']],
          numbers: `<p>1,000 tokens: 1,000 × 1,000 = <b>1 million</b> scores. 2,000 tokens: <b>4 million</b>.</p>
<p>While the model writes, it keeps the keys and values it already has (the “KV cache”). A new token needs only its own row: about 1,000 scores, not another million.</p>`,
          name: '<p>The second line is behind <b>prompt caching</b> in the <a href="#/ai/ai-cost">cost lesson</a>: a provider can keep the work done for the start of a prompt that repeats. Prices usually grow with the number of tokens, not with its square, but the work behind a long prompt is one reason why windows have limits and long prompts take longer.</p>'
        }
      ],
      keep: [
        'Queries, keys and values are one embedding seen through three learned matrices.',
        'Dividing by √d works like a temperature. It keeps several words in play.',
        'The mask gives later words a score of minus infinity, so their share is exactly 0.',
        'Reading a prompt compares pairs, so the work grows with the square of its length.'
      ],
      leads: '<p>We have followed the sentence from ids to the chances of the next word. Everything on the way depended on matrices that “are learned”. The next two pages look at those two words. First, how does a model find out that it is wrong, and which way is better? That is <a href="#/ai/ai-math-learning">loss and gradient descent</a>.</p>',
      next: 'ai-math-learning'
    },
    quiz: [
      { q: 'What is different between the query and the key of the same word?', options: ['The matrix used', 'The embedding used', 'The language used', 'The word order'], answer: 0, explain: 'Both start from the same embedding. One matrix gives the query, another the key.' },
      { q: 'What happens without the division by √d when vectors are long?', options: ['One word takes nearly all attention', 'All words get the same attention', 'Scores all become negative', 'Attention looks only ahead'], answer: 0, explain: 'Long vectors give large gaps between scores, and softmax turns large gaps into almost 100% for one word.' },
      { q: 'Why is the mask set on the scores and not on the finished shares?', options: ['So each row still adds up to 1', 'So the scores stay positive', 'So later words count double', 'So the matrix gets smaller'], answer: 0, explain: 'Softmax then shares 100% among the visible words only.' },
      { q: 'A prompt becomes three times as long. How many times more pairs are there?', options: ['9', '3', '6', '27'], answer: 0, explain: 'Pairs grow with the square of the length: 3 × 3 = 9.' }
    ]
  });
})();
