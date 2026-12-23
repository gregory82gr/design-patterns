(function () {
  DPS.registerPattern({
    id: 'ai-math-probability', section: 'ai', kind: 'lesson', depth: true, category: 'Under the hood', minutes: 11,
    name: 'Probability and softmax',
    tagline: 'What softmax and temperature really do to the scores, and what happens when a model makes many choices in a row.',
    lesson: {
      why: `<p>The last page ended with one score for every token. You know the next step from Circle 0: softmax turns the scores into shares. The boxes there gave you the formula. This page looks at what the formula <em>means</em>, first for two breakfasts, then for a whole sentence.</p>`,
      concepts: [
        {
          title: 'Only the gap between scores counts',
          from: ['ai-probabilities', '<p>Softmax raises e to the power of every score, then divides by the total. Any rule that makes numbers positive would give shares. Why this one?</p>'],
          picture: '<p>Two runners finish a race 1 second apart. It makes no difference whether the clock started at noon or at midnight. Only the gap decides who won, and how clearly.</p>',
          guide: { see: 'Two of the breakfasts from Circle 0, with their scores 3 and 2.', play: ['Press <b>Add 100 to both scores</b>. The bars don’t move.', 'Change the gap from 1 to 2, then to 3. Each extra point multiplies the odds by the same number.', 'Set the gap to 0, then below it.'], keep: 'A gap of 1 always means “about 2.7 times as likely”, wherever the two scores are.' },
          see: { widget: 'gapRatio', opts: {} },
          formula: ['p₁ ÷ p₂ = e^(z₁ − z₂)'],
          parts: [['p₁, p₂', 'the shares of two options after softmax'], ['z₁, z₂', 'their scores'], ['e', 'a fixed number, about 2.718']],
          numbers: `<p>Eggs score 3 and toast 2. The gap is 1, so eggs are e¹ ≈ <b>2.7</b> times as likely.</p>
<p>Check it with the shares from Circle 0, where pizza and socks were on the list too: 70% ÷ 26% ≈ <b>2.7</b>. The other options take a part of the whole, but they don’t change this ratio.</p>`,
          name: '<p>A score has no meaning of its own, so there is no such thing as “a good score of 12”. It only says something next to the other scores. This is why the lesson called them <b>scores, not shares</b>.</p>'
        },
        {
          title: 'Temperature shrinks or stretches the gap',
          from: ['ai-sampling', '<p>Low temperature makes the favorite win, high temperature gives the others a chance. How can one number do both?</p>'],
          picture: '<p>Look at two hills from close by, and one is clearly higher. Look from far away, and they seem equal. The hills are the same; you changed the scale.</p>',
          guide: { see: 'The same two scores, 3 and 2. The gap stays 1.', play: ['Set the temperature to <b>0.5</b>: the gap counts double.', 'Set it to <b>2</b>: the gap counts half.', 'Go down to <b>0.2</b>. This is almost “always eggs”.'], keep: 'Temperature divides the gap. It never changes the order of the options.' },
          see: { widget: 'gapRatio', opts: { temperature: true } },
          formula: ['p₁ ÷ p₂ = e^((z₁ − z₂) ÷ T)'],
          parts: [['T', 'the temperature'], ['z₁ − z₂', 'the gap between the scores']],
          numbers: `<ul><li>T = 1: e¹ ≈ <b>2.7</b> times as likely</li><li>T = 0.5: e² ≈ <b>7.4</b> times</li><li>T = 2: e⁰·⁵ ≈ <b>1.6</b> times</li></ul>
<p>As T gets close to 0, the ratio grows without limit. Dividing by exactly 0 is impossible, so “temperature 0” in an API is handled as its own case: take the highest score.</p>`,
          name: '<p>Temperature changes <em>how</em> the model chooses, not <em>what</em> it knows, as the lesson put it. In the formula you can see it: the scores z come out of the model, and T is applied after them.</p>'
        },
        {
          title: 'Many choices in a row multiply',
          also: ['ai-tool-use', 'ai-planning'],
          from: ['ai-llm', '<p>An answer is written one piece at a time, and every piece depends on the ones before it. How likely is a whole sentence?</p>'],
          picture: '<p>A relay team wins only if every handover works. Each one is easy. With twenty of them, dropping the baton somewhere is no longer rare.</p>',
          guide: { see: 'The chance that one step goes right, and the chance that all steps do.', play: ['Start with 95% and 10 steps.', 'Go to <b>20</b> steps, about the length of a longer agent run.', 'Now raise the single step to <b>99%</b>. A small gain per step is a big gain for the chain.'], keep: 'Chances of steps in a row are multiplied, so they shrink with every step.' },
          see: { widget: 'chainOdds' },
          formula: ['P(w₁ w₂ w₃) = P(w₁) × P(w₂ | w₁) × P(w₃ | w₁ w₂)', 'n equal steps:  pⁿ'],
          parts: [['P(w₂ | w₁)', 'the chance of w₂ when w₁ is already there; read the line as “given”'], ['pⁿ', 'p multiplied by itself n times']],
          numbers: `<p>In the language model lesson, “The cat sat on the” continued with “mat” at 38%, and after “mat” came a full stop at 46%.</p>
<p>Both together: 0.38 × 0.46 ≈ <b>0.17</b>. With “moon” (1%) and then a full stop (30%) it is 0.01 × 0.30 = <b>0.003</b>.</p>
<p>The simple form pⁿ assumes that a mistake in one step doesn’t depend on the others and that nobody repairs it.</p>`,
          name: '<p>This is one reason why an <a href="#/ai/ai-tool-use">agent</a> needs a step budget, and why <a href="#/ai/ai-planning">plans are checked</a> along the way. A check that repairs a mistake breaks the chain of multiplications.</p>'
        }
      ],
      keep: [
        'Softmax looks only at gaps between scores. One point more means about 2.7 times as likely.',
        'Temperature divides those gaps. The order of the options stays the same.',
        'Chances of steps in a row multiply, so long chains need checks.'
      ],
      leads: '<p>Softmax appears in one more place inside the model, long before the last step. There it doesn’t choose a word. It decides how much each word listens to the others. That is <a href="#/ai/ai-math-attention">the math of attention</a>.</p>',
      next: 'ai-math-attention'
    },
    quiz: [
      { q: 'You add 5 to every score before softmax. What happens to the shares?', options: ['Nothing', 'They all grow', 'The favorite gets more', 'They become equal'], answer: 0, explain: 'Only the gaps count, and adding the same number to all scores leaves every gap as it was.' },
      { q: 'What does a temperature of 2 do to the gap between two scores?', options: ['It halves it', 'It doubles it', 'It turns it around', 'It leaves it as it is'], answer: 0, explain: 'Every score is divided by the temperature, so every gap is divided by it too.' },
      { q: 'Each of 2 steps goes right 90% of the time, independently. How often do both go right?', options: ['81%', '90%', '180%', '45%'], answer: 0, explain: '0.9 × 0.9 = 0.81.' },
      { q: 'Which change can a higher temperature never make?', options: ['Put another option first', 'Make rare options likelier', 'Bring the shares closer', 'Make the pick less certain'], answer: 0, explain: 'Dividing all gaps by the same positive number keeps the order. The favorite stays the favorite.' }
    ]
  });
})();
