(function () {
  DPS.registerPattern({
    id: 'ai-math-search', section: 'ai', kind: 'lesson', depth: true, category: 'Under the hood', minutes: 13,
    name: 'Search and statistics',
    tagline: 'The math around the model: why rare words matter, why search is fast, and when a test result is more than luck.',
    lesson: {
      why: `<p>The first five pages were about the model of Level 0. From Level 2 on, you build <em>around</em> a finished model: you look up the right text, and you test the answers. Both have a little math of their own. It needs only two things you have already met on these pages: logarithms and chances.</p>
<p>The boxes in the lessons already cover precision, recall and MRR, so this page doesn’t repeat them.</p>`,
      concepts: [
        {
          title: 'Rare words say more',
          from: ['ai-hybrid-search', '<p>Keyword search ranks by shared words, “weighting rare words higher”. How much higher should the code E-1047 count than the word “lamp”?</p>'],
          picture: '<p>You are meeting a stranger at the station. “She wears shoes” doesn’t help. “She carries a cello” does, because few people do.</p>',
          guide: { see: 'Four words and how many of 1,000 chunks contain them. The bar shows the weight of each word.', play: ['Tap the words from top to bottom.', 'Compare “lamp” with “E-1047”. In a lamp shop, the word lamp is almost everywhere.'], keep: 'A word that is everywhere weighs almost nothing. The fewer chunks contain it, the more it counts.' },
          see: { widget: 'rareWords' },
          formula: ['weight of a word = ln(N ÷ n)'],
          parts: [['N', 'the number of chunks'], ['n', 'how many of them contain the word']],
          numbers: `<ul><li>“lamp”, in 500 of 1,000 chunks: ln(2) ≈ <b>0.69</b></li><li>“E-1047”, in 2 of 1,000: ln(500) ≈ <b>6.2</b></li></ul>
<p>The code counts about 9 times as much. This is the surprise of the page on loss, −ln(p), with p = n ÷ N: a rare word is a surprising one.</p>`,
          name: '<p>The weight is called <b>inverse document frequency</b> (IDF). BM25, the formula named in the lesson, uses a close relative of it and adds two corrections: repeating a word helps less and less, and long chunks get no unfair advantage. An embedding has no such weight for a code, which is why hybrid search keeps both.</p>'
        },
        {
          title: 'Why searching millions is fast',
          from: ['ai-vector-search', '<p>An index such as HNSW “jumps close to the answer and searches only there”. How few steps can that be?</p>'],
          picture: '<p>Think of a number between 1 and 1,000. If each question cuts the possibilities in half, ten questions are enough. For a million, twenty.</p>',
          guide: { see: 'The comparisons for checking everything, and for halving what is left.', play: ['Move from a thousand to a million vectors. The first row grows a thousand times, the second doubles.'], keep: 'When each step throws away half, the number of steps grows very slowly.' },
          see: { widget: 'halving' },
          formula: ['steps ≈ log₂(N)'],
          parts: [['N', 'the number of vectors'], ['log₂', 'how many times you can halve N until 1 is left']],
          numbers: `<p>1,000 → 500 → 250 → … → 1 takes about <b>10</b> halvings, because 2¹⁰ = 1,024. A million takes about <b>20</b>, a billion about <b>30</b>.</p>`,
          name: '<p>HNSW doesn’t halve exactly. It has layers like a road map: motorways first, then main roads, then streets. But its number of hops grows in the same slow way, with the logarithm. At each hop it compares the question with a handful of neighbors, so a real search makes hundreds or thousands of comparisons instead of millions. The price is the one you know: now and then it misses the true nearest.</p>'
        },
        {
          title: 'How sure is a test score?',
          from: ['ai-evaluation', '<p>On the full test set, version 1 passed 6 of 8 questions and version 2 passed 5 of 8. Is version 1 better, or was it lucky?</p>'],
          picture: '<p>Toss a fair coin 8 times and you may well see 6 heads. Toss it 800 times and you will not see 600.</p>',
          guide: { see: 'The same two pass rates, 75% and 63%, as if they had come from test sets of different sizes. Each bar shows where the true rate probably lies.', play: ['With <b>8</b> questions the bars cover each other almost completely.', 'Add questions until the text says that version 1 is probably better.', 'Going from 500 to 2,000 questions only halves the bars.'], keep: 'A small test set gives a wide range. To halve the range you need four times as many questions.' },
          see: { widget: 'margin' },
          formula: ['margin ≈ 1.96 × √(p(1 − p) ÷ n)'],
          parts: [['p', 'the share of questions passed'], ['n', 'the number of questions'], ['1.96', 'chosen so that the range catches the true rate about 95 times in 100']],
          numbers: `<p>6 of 8: √(0.75 × 0.25 ÷ 8) ≈ 0.153, times 1.96 ≈ <b>0.30</b>. The true rate may be anywhere from 45% to 100%.</p>
<p>With 200 questions at the same 75%, the margin is <b>0.06</b>.</p>
<p class="muted small">The formula is an approximation. It is rough for fewer than about 30 questions and for rates close to 0% or 100%, where the Wilson interval is a better choice.</p>`,
          name: '<p>This doesn’t make the small test set useless. In the lesson, version 2 followed an attack, and one such failure is reason enough not to ship. But for “3 points better on average” you need many more questions. When both versions answer the same questions, look first at those where they differ: that comparison is sharper than two separate averages.</p>'
        },
        {
          title: 'Agreement that isn’t luck',
          from: ['ai-evaluation', '<p>With a rubric, the judge agreed with people on 4 of 6 answers. How much of that would a judge get by guessing?</p>'],
          picture: '<p>Two people forecast the weather in a desert. Both say “sun” every day and agree 99% of the time. That doesn’t show that either of them can forecast.</p>',
          guide: { see: 'The judge from the evaluation lesson with its three kinds of instructions, scored again.', play: ['Start with <b>+ a rubric</b>. Seen agreement 0.67, by luck 0.5.', 'Try <b>Just “Rate 1–5”</b>: kappa is below zero.', 'Try <b>+ rubric and sources</b>.'], keep: 'Kappa asks: of the agreement that luck doesn’t already give you, how much did the judge reach?' },
          see: { widget: 'kappa' },
          formula: ['κ = (seen − luck) ÷ (1 − luck)'],
          parts: [['κ', 'Cohen’s kappa: 1 is full agreement, 0 is no better than luck'], ['seen', 'the share of answers on which both agree'], ['luck', 'the agreement expected if both kept their share of “good” verdicts but gave them out at random']],
          numbers: `<p>People called 3 of 6 answers good. The judge with the rubric called 5 of 6 good.</p>
<ul><li>luck: ½ × ⅚ (both good) + ½ × ⅙ (both bad) = <b>0.5</b></li><li>κ = (0.67 − 0.5) ÷ (1 − 0.5) ≈ <b>0.33</b></li></ul>`,
          name: '<p>“Measure its agreement with people before you trust its numbers” was the advice of the lesson. Kappa is a fair way to do it, above all when most answers are good: then a judge that says “good” every time already agrees most of the time.</p>'
        }
      ],
      keep: [
        'The weight of a word is the logarithm of how rare it is.',
        'When each step throws away a large part, a million items need only a few steps.',
        'Four times as many test questions make a score twice as exact.',
        'Compare agreement with what luck would give before you trust a judge.'
      ],
      leads: `<p>You have now seen the math behind every level of this section: arrows and matrices, chances, attention, learning, search and measuring. Most of it was multiplying and adding, plus one curve, the exponential, and its mirror image, the logarithm.</p>
<p>If you want to go further, <a href="https://udlbook.github.io/udlbook/" target="_blank" rel="noopener"><em>Understanding Deep Learning</em></a> by S. J. D. Prince (free to download) starts about where this part stops. If you would rather build something, <a href="#/labs/lab-assistant">Lab 4, Lumen</a>, needs none of this.</p>`
    },
    quiz: [
      { q: 'Which word gets the highest weight in a keyword search?', options: ['One found in 2 chunks', 'One found in 200 chunks', 'One found in 900 chunks', 'One found in every chunk'], answer: 0, explain: 'The fewer chunks contain a word, the more it says about them.' },
      { q: 'An index halves what is left at each step. About how many steps does it need for a million vectors?', options: ['20', '1,000', '500,000', '6'], answer: 0, explain: '2²⁰ is about a million.' },
      { q: 'You want the margin of your test score to be half as large. How many questions do you need?', options: ['4 times as many', '2 times as many', 'Half as many', '10 times as many'], answer: 0, explain: 'The margin shrinks with the square root of the number of questions.' },
      { q: 'A judge says “good” to every answer, and 90% of the answers are good. What is its kappa?', options: ['0', '0.9', '1', '0.5'], answer: 0, explain: 'It agrees in 90% of the cases, but luck alone gives the same 90%. So kappa is 0.' }
    ]
  });
})();
