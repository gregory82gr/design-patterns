(function () {
  DPS.registerPattern({
    id: 'ai-probabilities', section: 'ai', kind: 'lesson', category: 'Foundations', level: 0, circle: 0, minutes: 14,
    name: 'From scores to probabilities',
    tagline: 'How any list of scores becomes percentages that add up to 100%, and how a fair spin of a wheel picks one of them.',
    lesson: {
      why: `<p>A language model never \u201Cknows\u201D the next word. It gives every possible word a <b>score</b>, turns the scores into <b>percentages</b>, and then picks one, a bit like spinning a wheel. That is why the same question can get different answers.</p>
<p>This lesson builds those three steps with no AI at all: lunch votes, a scoreboard and a spinning wheel. When you meet temperature and sampling in Circle 2, they will be things you have already played with.</p>`,
      before: ['ai-numbers'],
      concepts: [
        {
          title: 'Shares that add up to 100%',
          picture: `<p>Ten people vote on lunch: 6 want pizza, 3 pasta, 1 salad. Without any math you can say \u201Cmost people want pizza\u201D, and you can turn the votes into shares: 60%, 30%, 10%. Shares always add up to the whole.</p>`,
          guide: { see: 'Lunch votes for three dishes. Each bar shows that dish\u2019s <b>share</b> of all votes, as a percentage.', play: ['Press <b>+</b> next to salad several times: its bar grows, and the other two shrink, even though their votes didn\u2019t change.', 'Remove all votes from pasta: the other two share the whole 100%.', 'Give every dish the same number of votes: three equal bars of 33%.'], keep: 'A share is a count divided by the total. Shares are never negative and always add up to 100%. Making one bigger makes the others smaller. A list of shares like this is all a \u201Cprobability distribution\u201D is.' },
          see: { widget: 'shares' },
          name: `<p>A <dfn>probability</dfn> is a number from 0 to 1 (or 0% to 100%) that says how likely something is. A list of probabilities for every possible outcome, all adding up to 1, is a <dfn>probability distribution</dfn>. The lunch shares are one: if you picked a voter at random, there is a 60% chance they want pizza.</p>`
        },
        {
          title: 'Scores are not shares',
          picture: `<p>Judges on a talent show give scores like 3, 2, 0 or even \u22122. Scores tell you the order, but they are not shares: they don\u2019t add up to anything, and a negative \u201Cshare\u201D makes no sense. You need a fair way to turn any scores into percentages.</p>`,
          guide: { see: 'Four breakfast ideas, each with a <b>score</b> set by a slider. The table turns the scores into percentages in three steps; the bars show the result.', play: ['Read the table left to right: score, then <b>e^score</b> (always positive), then each one divided by the total.', 'Raise <b>toast</b> to 3, equal to eggs: they get equal shares.', 'Push <b>eggs</b> to 5: it takes almost everything. One point more of score means much more share.', 'Give <b>socks</b> a very low score: its share gets tiny, but never exactly zero.'], keep: 'Softmax turns any scores, even negative ones, into percentages that add up to 100%. A higher score always gets a bigger share, and small gaps in score become big gaps in share. Every word an LLM writes goes through exactly this step.' },
          see: { widget: 'softmaxSteps' },
          name: `<p>Raw scores like these are called <dfn>logits</dfn>. The recipe that turns them into a probability distribution is <dfn>softmax</dfn>: make each score positive with the exponential function (e<sup>score</sup>), then divide by the total. An LLM computes one logit for every token in its vocabulary, then applies softmax to get the odds of each one coming next.</p>`
        },
        {
          title: 'A spin of the wheel',
          picture: `<p>A wheel of fortune has slices of different sizes. Spin it and the big slices win most of the time, but not always: now and then a small slice wins. Make the big slices bigger and surprises get rarer.</p>`,
          guide: { see: 'A wheel with one slice per breakfast. Each slice\u2019s size is its probability. The triangle at the top shows which slice wins.', play: ['Press <b>Spin once</b> a few times: eggs win often, cereal sometimes.', 'Press <b>Spin 20 times</b> and compare the counts with the slice sizes.', 'Drag <b>Temperature</b> down to 0.2: eggs almost fill the wheel. Spin again: nearly always eggs.', 'Drag it up to 2: the slices become more even, and surprises happen often.'], keep: 'Picking one outcome at random, with each one\u2019s chance equal to its slice, is sampling. Temperature reshapes the slices before the spin: low temperature means safe, predictable picks; high means more variety and more risk.' },
          see: { widget: 'wheel' },
          name: `<p>Picking an outcome at random according to its probability is <dfn>sampling</dfn>. <dfn>Temperature</dfn> divides the scores before softmax: below 1 it makes the favorite stronger, above 1 it evens things out. LLMs do this once for every token they write, which is why the same prompt can give different answers. Circle 2 shows the full version.</p>`
        },
        {
          title: 'Likely is not the same as true',
          picture: `<p>A weather forecast says \u201C70% chance of rain\u201D. If it stays dry, the forecast wasn\u2019t broken: 30% of the time, that is what happens. And a forecaster can be very confident and still wrong if their information was bad.</p>`,
          see: { html: `<div class="shadow-grid"><div><b>What a probability says</b><p>\u201CGiven what I have seen, this is how often I expect this outcome.\u201D</p></div><div><b>What it does not say</b><p>\u201CThis is true.\u201D A model can give 95% to a wrong word if its training text pointed that way.</p></div></div>
<p class="small">Keep this in mind for Circle 3: when a model makes things up, it is usually picking a very likely-sounding word, not a checked fact.</p>` },
          name: `<p>A model\u2019s probabilities measure how <dfn>plausible</dfn> a continuation is, based on patterns in its training text. They are not a measure of truth. A setting that always picks the top choice is called <dfn>greedy decoding</dfn>: it is repeatable, but the most likely word can still be the wrong one.</p>`
        }
      ],
      hood: [
        {
          title: 'The softmax formula',
          html: `<p>For scores z\u2081, z\u2082, \u2026, z\u2099, the probability of option i is:</p>
<p class="formula">p\u1D62 = e^(z\u1D62) \u00F7 \u03A3 e^(z\u2C7C)</p>
<p>With the starting breakfast scores 3, 2, 0, \u22122: e\u00B3 \u2248 20.1, e\u00B2 \u2248 7.4, e\u2070 = 1, e\u207B\u00B2 \u2248 0.14, total \u2248 28.6. So eggs \u2248 70%, toast \u2248 26%, pizza \u2248 3.5%, socks \u2248 0.5%.</p>
<p>e is a fixed number, about 2.718. Raising it to a power makes every score positive, and each extra point of score multiplies the result by about 2.7. That is why small gaps in score become big gaps in probability.</p>`
        },
        {
          title: 'What temperature does to the formula',
          html: `<p>With temperature T, every score is divided by T first:</p>
<p class="formula">p\u1D62 = e^(z\u1D62 / T) \u00F7 \u03A3 e^(z\u2C7C / T)</p>
<p>T = 0.5 doubles every gap between scores, so the favorite pulls further ahead. T = 2 halves the gaps, so the options get closer. At T close to 0 the top option gets almost 100%, which is the same as greedy decoding.</p>`
        }
      ],
      dev: [
        'Model APIs let you set temperature, and often top-p (the sampling lesson in Circle 2 shows it). For answers that must be repeatable, like extracting data, use a low temperature; for brainstorming, a higher one.',
        'Some APIs can return the probabilities (often as \u201Clog probabilities\u201D) of the tokens they chose. Low values are a useful warning that the model was unsure.',
        'Never treat a model\u2019s confidence as proof. Check facts against a source you trust.'
      ],
      code: `// Softmax in plain C#.
static double[] Softmax(double[] scores, double temperature = 1.0)
{
    double max = scores.Max();  // subtract the max to avoid huge numbers
    double[] e = scores.Select(s => Math.Exp((s - max) / temperature)).ToArray();
    double total = e.Sum();
    return e.Select(x => x / total).ToArray();
}

double[] p = Softmax([3, 2, 0, -2]);  // about 0.70, 0.26, 0.035, 0.005`,
      myths: [
        ['\u201CA random pick means the model is unreliable.\u201D', 'The randomness is a setting. It helps answers sound natural and varied; you can turn it down when you need repeatable output.'],
        ['\u201C90% sure means 90% likely to be true.\u201D', 'It means the model found that continuation 90% plausible. Whether it is true depends on what the model saw, which can be wrong or out of date.']
      ],
      keep: [
        'A probability distribution is a list of shares for every outcome, adding up to 100%.',
        'Softmax turns any scores (logits), even negative ones, into such a distribution. Higher score, bigger share.',
        'Sampling picks one outcome at random, by its share. Temperature makes the pick safer (low) or bolder (high).',
        'Probabilities measure how plausible something is, not whether it is true.'
      ],
      next: 'ai-tokens'
    },
    quiz: [
      { q: 'Votes are pizza 6, pasta 3, salad 1. What is pasta\u2019s share?', options: ['30%', '3%', '33%', '60%'], answer: 0, explain: '3 out of 10 votes is 30%.' },
      { q: 'What does softmax do?', options: ['Turns scores into percentages', 'Picks the highest score', 'Removes negative scores', 'Sorts the scores by size'], answer: 0, explain: 'Softmax turns any list of scores into probabilities that add up to 100%.' },
      { q: 'One option has a score of \u22122. What is its probability after softmax?', options: ['Small, but above zero', 'Exactly zero', 'Negative', 'The same as the others'], answer: 0, explain: 'e to any power is positive, so every option keeps at least a tiny share.' },
      { q: 'You lower the temperature. What happens on the wheel?', options: ['The favorite gets a bigger slice', 'All slices become equal', 'The smallest slice grows', 'The wheel stops spinning'], answer: 0, explain: 'Low temperature widens the gaps between scores, so the top option takes more of the wheel.' },
      { q: 'Why can the same question get two different answers from a model?', options: ['Each word is sampled by chance', 'The model forgets its training', 'The question is read differently', 'Models change every hour'], answer: 0, explain: 'Each token is picked by a weighted random draw, so different runs can take different paths.' },
      { q: 'A model gives a wrong word 95%. What does that show?', options: ['Likely is not the same as true', 'The softmax was computed wrong', 'Temperature was set too high', 'Probabilities are always 95%'], answer: 0, explain: 'Probabilities measure plausibility from training patterns, not truth.' }
    ]
  });
})();
