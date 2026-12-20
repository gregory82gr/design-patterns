(function () {
  DPS.registerPattern({
    id: 'ai-rag-vs-finetune', section: 'ai', kind: 'lesson', category: 'Foundations', level: 2, circle: 2, minutes: 12,
    name: 'RAG or fine-tuning?',
    tagline: 'Give the model facts at question time, or change the model itself? They solve different problems, and a better prompt comes first.',
    lesson: {
      why: `<p>\u201CShould we train the model on our documents?\u201D is one of the most common questions teams ask, and the answer is usually <b>no</b>. Fine-tuning and RAG sound like two ways to do the same thing. They aren\u2019t: one changes <b>what the model knows at answer time</b>, the other changes <b>how it behaves</b>.</p>`,
      before: ['ai-rag', 'ai-training'],
      concepts: [
        {
          title: 'A reference book or a training course',
          picture: `<p>A new support agent gets two things. A <b>binder</b> with today\u2019s policies, which they look up and which is replaced when policies change. And a <b>training course</b> on how to talk to customers, which changes habits but is never re-read during a call. You would never put next week\u2019s prices into the training course.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th></th><th>RAG (the binder)</th><th>Fine-tuning (the course)</th></tr></thead><tbody>
<tr><td>Changes</td><td>the prompt, per question</td><td>the model\u2019s weights, once</td></tr>
<tr><td>Good for</td><td>facts, private and changing data</td><td>style, format, a narrow skill, a smaller model</td></tr>
<tr><td>Update facts</td><td>re-index a document: minutes</td><td>train again: hours to days</td></tr>
<tr><td>Citations</td><td>yes, from the retrieved sources</td><td>no: knowledge is blended into the weights</td></tr>
<tr><td>Per-user permissions</td><td>yes, filter retrieval</td><td>no: everyone gets the same model</td></tr>
<tr><td>Hallucinations about facts</td><td>reduced</td><td>not reliably reduced</td></tr>
</tbody></table></div>` },
          name: `<p><dfn>Fine-tuning</dfn> continues training a model on your examples (the training lesson in Level 0), producing a new version of it. It shapes <b>behavior</b>: tone, format, how to handle a task. <dfn>RAG</dfn> supplies <b>knowledge</b> at question time. They combine well: a fine-tuned model can still use RAG.</p>`
        },
        {
          title: 'Choosing for your feature',
          picture: `<p>Before booking a course for the new agent, you first check whether a clear checklist on their desk would do. It usually does, and it costs nothing.</p>`,
          guide: { see: 'Six statements about a feature. Switch on the ones that are true; the bars show how strongly each approach fits, and the text below gives a recommendation.', play: ['Start as it is (facts change weekly, answers must cite sources): RAG wins clearly.', 'Switch those two off: with nothing special, a <b>better prompt</b> is the answer.', 'Switch on <b>house style and format</b>: still a prompt first; fine-tuning only helps a little.', 'Switch on <b>a narrow task with thousands of labeled examples</b> and <b>huge volume</b>: now fine-tuning is worth it.', 'Switch on <b>facts change</b> as well: you need both, which is common.'], keep: 'Facts that change, must be cited or must be filtered per user call for RAG. A stable behavior that prompts can\u2019t get right, or a task you want to move to a smaller and cheaper model, calls for fine-tuning. Always start with a better prompt and examples, and measure.' },
          see: { widget: 'decider' },
          name: `<p>A useful order of escalation: <b>prompt engineering</b> (cheapest, minutes), then <b>RAG</b> for knowledge, then <b>fine-tuning</b> for behavior that is still wrong. Each step should be justified by an <dfn>evaluation set</dfn> that shows the previous one isn\u2019t enough.</p>`
        },
        {
          title: 'What fine-tuning really costs',
          picture: `<p>Printing a custom textbook for one employee is expensive, and every new edition is another print run. Notes in a binder are cheap to change.</p>`,
          see: { html: `<ul class="small"><li><b>Data</b>: hundreds to thousands of good input\u2192output examples, checked by people.</li><li><b>Training runs</b> and evaluation each time the data changes.</li><li><b>Versioning</b>: your app now depends on a model only you have, which must be retrained when the base model is updated or retired.</li><li><b>Risk</b>: training on private data can leak it in answers to other users.</li></ul>` },
          name: `<p>Parameter-efficient methods such as <dfn>LoRA</dfn> train small add-on weights instead of the whole model, which makes fine-tuning much cheaper, but the data work and the maintenance remain. That is the real cost.</p>`
        }
      ],
      dev: [
        'Never fine-tune to add facts that change or must be cited. Use RAG.',
        'Try a stronger prompt with examples first, and keep the evaluation set that proves it isn\u2019t enough.',
        'If you fine-tune, keep the training data, the evaluation set and the base model version together, so you can retrain when the base model changes.'
      ],
      myths: [
        ['\u201CFine-tuning on our documents teaches the model our facts.\u201D', 'Partly, unreliably, and without citations or easy updates. It mostly teaches style and patterns.'],
        ['\u201CRAG and fine-tuning are competitors.\u201D', 'They solve different problems and are often used together.']
      ],
      keep: [
        'RAG supplies knowledge at question time; fine-tuning changes behavior by changing the weights.',
        'Changing facts, citations and per-user data mean RAG.',
        'Stable style or a narrow task in a smaller model can justify fine-tuning.',
        'Escalate: prompt, then RAG, then fine-tuning, each backed by an evaluation set.'
      ],
      next: 'ai-caching-routing'
    },
    quiz: [
      { q: 'Prices change every week and answers must cite them. Which approach?', options: ['RAG', 'Fine-tuning', 'A higher temperature', 'A longer system prompt'], answer: 0, explain: 'Changing, citable facts belong in retrieval, not in the weights.' },
      { q: 'What does fine-tuning change?', options: ['The model\u2019s weights', 'The retrieved chunks', 'The vector index', 'The user\u2019s question'], answer: 0, explain: 'Fine-tuning continues training, producing new weights.' },
      { q: 'What should you try first, before RAG or fine-tuning?', options: ['A better prompt with examples', 'Training a new model', 'A bigger GPU cluster', 'Removing the system message'], answer: 0, explain: 'Prompt engineering is cheapest and often enough; escalate only when tests say so.' },
      { q: 'Which need fits fine-tuning best?', options: ['A narrow task moved to a small model', 'Facts that change every single day', 'Answers that must include citations', 'Per-user access to private documents'], answer: 0, explain: 'Fine-tuning shapes behavior and can make a small, cheap model good at one task.' },
      { q: 'Can a fine-tuned model also use RAG?', options: ['Yes, they combine well', 'No, they conflict', 'Only for Greek text', 'Only without a prompt'], answer: 0, explain: 'Fine-tune for behavior, retrieve for facts: a common combination.' },
      { q: 'Why is fine-tuning risky with private customer data?', options: ['It can leak into other users\u2019 answers', 'It makes every answer slower', 'It removes all of the citations', 'It breaks the model\u2019s tokenizer'], answer: 0, explain: 'Whatever is in the training data may resurface for anyone using the model.' }
    ]
  });
})();
