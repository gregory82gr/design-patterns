(function () {
  const tokens = [['eggs', 3.0], ['toast', 2.6], ['cereal', 2.3], ['oatmeal', 1.8], ['pancakes', 1.4], ['fruit', 1.2], ['nothing', 0.3], ['pizza', -0.6], ['socks', -3.0]];
  const p1 = DPS.ai.softmax(tokens.map(t => t[1]), 1);
  const prompt = 'For breakfast I usually eat';

  DPS.registerPattern({
    id: 'ai-sampling', section: 'ai', kind: 'lesson', category: 'Foundations', level: 0, circle: 2, minutes: 14,
    name: 'Temperature and sampling',
    tagline: 'The model offers many possible next words. Sampling picks one, and temperature decides how adventurous the pick is.',
    lesson: {
      why: `<p>Every model API has settings called <b>temperature</b> and <b>top-p</b>. They decide whether the model plays it safe or takes chances, and they are the reason the same question can get different answers. Set them well and your app is reliable where it must be and creative where it may be.</p>`,
      before: ['ai-llm', 'ai-probabilities'],
      concepts: [
        {
          title: 'The model gives odds, then something picks',
          picture: `<p>Ask a friend where to eat. Their favorite place comes to mind first, but they also like three others, and on a different day they might name one of those. They are not wrong either time: they are choosing among good options.</p>`,
          see: { html: `<p class="nw-text">${prompt} <span class="nw-caret">___</span></p>`, bars: tokens.map((t, i) => [t[0], p1[i]]), after: '<p class="small muted">The model\u2019s odds for the next word (bars show the share, from 0 to 1). It does not output \u201Ceggs\u201D; it outputs this whole list. A separate step then picks one word from it.</p>' },
          name: `<p>For each position the model produces a score for every token, called a <dfn>logit</dfn>, and turns the scores into a <dfn>probability distribution</dfn> that adds up to 100%. Choosing one token from that distribution is <dfn>sampling</dfn>. Always taking the top one is called <dfn>greedy decoding</dfn>.</p>`
        },
        {
          title: 'Temperature: how bold the pick is',
          picture: `<p>Think of a dial on a cautious-to-adventurous scale. Turned low, your friend always names their favorite. Turned high, they might suggest the odd little place they tried once. Turned very high, they say random things.</p>`,
          guide: { see: 'An unfinished sentence, a <b>Temperature</b> slider, and bars with the odds of each possible next word. Below, a button that lets the model choose 10 times, so you can see what it actually picks.', play: ['At temperature 1, press <b>Generate 10 times</b> a few times: mostly eggs and toast, sometimes cereal or oatmeal.', 'Slide to <b>0</b>: one bar becomes 100%. Generate again: eggs, every time.', 'Slide to <b>2</b>: the bars become almost equal. Generate: now even pizza and socks appear.', 'Find a value you would use for a serious app, and one for brainstorming.'], keep: 'The model’s knowledge (the order of the bars) never changes here. Temperature only changes how much the top word is favored when choosing. Low means safe and repeatable; high means varied and eventually silly.' },
          see: { widget: 'sampling', opts: { prompt, tokens, T: 1 } },
          seeAfter: '<p class="muted small">At 0 the answer is always \u201Ceggs\u201D. Around 1 you get a natural mix. At 2 even \u201Cpizza\u201D and \u201Csocks\u201D start to appear: the text becomes creative, then strange.</p>',
          name: `<p><dfn>Temperature</dfn> reshapes the distribution before sampling. Low temperature (toward 0) sharpens it so the top token almost always wins; high temperature (above 1) flattens it so unlikely tokens get a real chance. It changes <em>how</em> the model chooses, not <em>what</em> it knows.</p>`
        },
        {
          title: 'Top-p: cut off the long tail',
          picture: `<p>Before your friend picks, you say: \u201COnly from the places that together get 90% of your votes.\u201D The good options stay in; the one-in-a-thousand ideas are crossed off the list, however adventurous the mood.</p>`,
          guide: { see: 'The same odds, with a second slider, <b>Top-p</b>. Words that top-p removes are faded, crossed out and marked “cut”. They can no longer be picked.', play: ['Temperature starts high (1.8), so odd words have real chances. Generate 10 times and look for pizza or socks.', 'Move <b>Top-p</b> down to about 0.8: the unlikely words at the bottom get cut.', 'Generate again: still some variety, but no more nonsense.', 'Push top-p down to 0.3 and see how few words survive.'], keep: 'Top-p doesn’t make the model smarter; it removes the long tail of unlikely words before choosing. You keep variety among the sensible options and lose the strange ones.' },
          see: { widget: 'sampling', opts: { prompt, tokens, T: 1.8, topP: true } },
          name: `<p><dfn>Top-p</dfn> (also called <dfn>nucleus sampling</dfn>) keeps the smallest set of top tokens whose probabilities add up to <em>p</em> and samples only among them. With top-p 0.9, the rare tokens in the last 10% can never be picked. A related setting, <dfn>top-k</dfn>, keeps a fixed number of top tokens instead. Providers usually advise changing temperature or top-p, not both.</p>`
        },
        {
          title: 'Which setting for which job',
          picture: `<p>An accountant and a poet both write, but you want different things from them. You would not ask the accountant to be creative with the totals.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Task</th><th>Temperature</th><th>Why</th></tr></thead><tbody>
<tr><td>Extract fields, classify, answer from documents, write code</td><td><b>0 \u2013 0.3</b></td><td>There is one right answer; surprises are bugs.</td></tr>
<tr><td>General chat, explanations, summaries</td><td><b>about 0.5 \u2013 1</b></td><td>Natural wording, little risk.</td></tr>
<tr><td>Brainstorming, names, stories</td><td><b>about 1 \u2013 1.3</b></td><td>Variety is the point; you will pick the best.</td></tr>
</tbody></table></div>` },
          name: `<p>These are starting points, not laws; test with your own prompts. Two warnings. Even at temperature 0, answers may still vary slightly between calls, so never build logic that depends on exact wording. And some models, especially reasoning models (the Beyond lesson), accept only their default settings.</p>`
        }
      ],
      hood: [
        {
          title: 'Softmax and temperature, with numbers',
          html: `<p>The model\u2019s scores <em>z</em> can be any numbers. <b>Softmax</b> turns them into probabilities:</p>
<p class="formula">p\u1D62 = e^(z\u1D62 \u00F7 T) \u00F7 \u03A3\u2C7C e^(z\u2C7C \u00F7 T)</p>
<ol><li>Divide every score by the temperature <b>T</b>.</li><li>Raise <i>e</i> (\u2248 2.718) to that power. This makes every number positive and makes big scores much bigger.</li><li>Divide each by the total, so they add up to 1.</li></ol>
<p>Dividing by a small T stretches the gaps between scores, so the top one dominates. Dividing by a big T squeezes the gaps, so everyone gets closer to an equal share. Move the slider and watch every column change:</p>`,
          widget: 'sampling', opts: { prompt, tokens: tokens.slice(0, 5), T: 1, table: true, noSample: true },
          after: '<p>Softmax is also step 3 of the attention formula in the Transformer lesson: wherever a model needs weights that add up to 1, it uses softmax.</p>'
        }
      ],
      dev: [
        'Set temperature explicitly in every call; don\u2019t rely on the provider\u2019s default.',
        'Use low temperature for anything your code parses or acts on. Use higher values only where people read and choose.',
        'Tests must not depend on exact wording. Check structure and facts, or use a fake model (Lab 4).',
        'In .NET, <code>ChatOptions</code> in Microsoft.Extensions.AI has <code>Temperature</code>, <code>TopP</code> and <code>MaxOutputTokens</code>.'
      ],
      code: `using Microsoft.Extensions.AI;

var precise = new ChatOptions { Temperature = 0.1f, MaxOutputTokens = 300 };
var creative = new ChatOptions { Temperature = 1.1f, MaxOutputTokens = 300 };

// Same client, same model, different behavior:
// await client.GetResponseAsync("Extract the order number from: ...", precise);
// await client.GetResponseAsync("Suggest five names for a coffee shop", creative);`,
      myths: [
        ['\u201CHigher temperature makes the model smarter or more creative in a deep sense.\u201D', 'It only makes unlikely tokens more likely. Past a point that is not creativity, just noise.'],
        ['\u201CTemperature 0 means the answer is fixed forever.\u201D', 'It removes the deliberate randomness, but tiny numeric differences and model updates can still change the output.']
      ],
      keep: [
        'The model outputs odds for every token; sampling picks one of them.',
        'Temperature reshapes the odds: low for safe and repeatable, high for varied and risky.',
        'Top-p cuts the unlikely tail before picking; change temperature or top-p, usually not both.',
        'Low temperature for code, extraction and facts; higher for brainstorming. Never depend on exact wording.'
      ],
      next: 'ai-training'
    },
    quiz: [
      { q: 'What does the model actually output for the next position?', options: ['A probability for every possible token', 'One single word it is sure about', 'A sentence copied from training', 'A yes or no answer only'], answer: 0, explain: 'The model gives a whole distribution; sampling then chooses one token from it.' },
      { q: 'You set temperature to 0. What happens?', options: ['The top token is always chosen', 'Every token gets an equal chance', 'The model refuses to answer', 'Only rare tokens are chosen'], answer: 0, explain: 'Temperature 0 is greedy decoding: the highest-probability token wins every time.' },
      { q: 'At temperature 2, the answers start to include odd words. Why?', options: ['High temperature flattens the odds', 'The model learned new words', 'The prompt was too short', 'Top-p was set to zero'], answer: 0, explain: 'Dividing the scores by a large T squeezes them together, giving unlikely tokens a real chance.' },
      { q: 'What does top-p 0.9 do?', options: ['Samples only from the top 90% of the odds', 'Picks the top token 90% of the time', 'Cuts the answer at 90% of its length', 'Raises every probability by 0.9'], answer: 0, explain: 'Nucleus sampling keeps the smallest set of top tokens that add up to 90% and drops the rest.' },
      { q: 'Your app extracts invoice totals from emails. Which temperature fits best?', options: ['Close to 0', 'About 1.5', 'Exactly 2', 'Change it randomly per call'], answer: 0, explain: 'Extraction has one right answer; low temperature keeps the output predictable.' },
      { q: 'Temperature is 0. Should a unit test compare the answer to an exact expected string?', options: ['No, wording can still change', 'Yes, temperature 0 guarantees it', 'Yes, if the prompt is short', 'No, because tests cannot call code'], answer: 0, explain: 'Small numeric differences and model updates can change the output. Test structure and facts, or use a fake model.' }
    ]
  });
})();
