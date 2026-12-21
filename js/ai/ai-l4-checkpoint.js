(function () {
  const { box, arrow } = DPS.fig;
  const L = (id, t) => `<a href="#/ai/${id}">${t || (DPS.findCatalogEntry(id) || { name: id }).name}</a>`;

  const loop = {
    w: 480, h: 470, title: 'The production loop around an AI feature',
    svg: box('change', 20, 14, 440, 44, 'c-neutral', 'A change', 'new prompt, model, chunk size, tool or agent step') + arrow(240, 58, 240, 76) +
      box('eval', 20, 78, 440, 52, 'c-amber', 'Offline evaluation in CI', 'test set + attack set: code checks, judge, cost per answer') + arrow(240, 130, 240, 148) +
      box('ship', 20, 150, 440, 44, 'c-neutral', 'Release', 'only if quality, safety and cost hold') + arrow(240, 194, 240, 212) +
      box('run', 20, 214, 440, 60, 'c-violet', 'Production, defended in layers', 'filters, spotlighting, permissions in tools, approvals, output checks') + arrow(240, 274, 240, 292) +
      box('trace', 20, 294, 440, 44, 'c-green', 'Traces and metrics', 'every span, token and tool call; p95; cost per feature') + arrow(240, 338, 240, 356) +
      box('budget', 20, 358, 440, 44, 'c-blue', 'Budgets and alerts', 'tokens per customer, refunds per hour, unknown domains') + arrow(240, 402, 240, 420) +
      box('learn', 20, 422, 440, 36, 'c-amber', 'Bad traces become new test cases'),
    parts: {
      change: ['A change', 'Anything that can change an answer: prompts, models (including the provider updating one), retrieval settings, tools.'],
      eval: ['Offline evaluation', `The test set and the attack set run like unit tests (${L('ai-evaluation')}, ${L('ai-security')}).`],
      ship: ['Release', 'A failing pass rate, a new successful attack or a jump in cost per answer blocks the release.'],
      run: ['Defended production', `Defense in depth, because some attacks will get past any one layer (${L('ai-security')}, ${L('ai-hitl')}).`],
      trace: ['Observability', `Traces explain slow, wrong and expensive answers (${L('ai-tracing')}).`],
      budget: ['Budgets and alerts', `Limits in code and alerts on unusual patterns (${L('ai-cost')}).`],
      learn: ['Close the loop', 'Sampled and complained-about traces are scored, and the bad ones join the test set. The next change is tested against them.']
    },
    caption: 'Level 4 is a loop, not a step. Tap a box to see where it was taught.'
  };

  DPS.registerPattern({
    id: 'ai-l4-checkpoint', section: 'ai', kind: 'lesson', category: 'Foundations', level: 4, circle: 3, minutes: 12,
    name: 'Level 4 checkpoint',
    tagline: 'The production loop that keeps an AI feature good, affordable and safe, the whole journey from Level 0, and a final test.',
    lesson: {
      why: `<p>Level 4 didn\u2019t add a new kind of AI. It added the engineering that lets you trust the AI you already built: numbers instead of impressions, traces instead of guesses, budgets instead of surprises, and layers instead of hope.</p>`,
      before: ['ai-evaluation', 'ai-tracing', 'ai-cost', 'ai-security'],
      concepts: [
        {
          title: 'The loop that runs forever',
          picture: `<p>An airline doesn\u2019t check a plane once. Every flight has a checklist, a flight recorder, fuel limits and security; every incident becomes a new item on the checklist.</p>`,
          see: { figure: loop },
          name: `<p>This loop is often called <dfn>LLMOps</dfn> (or AI engineering in production): evaluate before release, observe after it, control cost, defend in layers, and turn every failure into a test. Models change under you (providers update them), so the loop never stops.</p>`
        },
        {
          title: 'The whole journey',
          picture: `<p>Look back at the concentric circles: the numbers in the middle, and every ring built on the ones inside it.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Level</th><th>The core idea</th></tr></thead><tbody>
<tr><td>0 \u00B7 How an LLM works</td><td>Text becomes vectors; a model predicts the next token from probabilities, inside a limited window, and can be confidently wrong.</td></tr>
<tr><td>1 \u00B7 The LLM as a component</td><td>Call it from C# with messages and options; get structured output; let it ask your code to run functions.</td></tr>
<tr><td>2 \u00B7 RAG</td><td>Look facts up and put them in the prompt, with good chunks, hybrid search, guards and citations.</td></tr>
<tr><td>3 \u00B7 Agents</td><td>Let the model choose steps in a loop, with memory, workflows, teams, approvals and search as a tool.</td></tr>
<tr><td>4 \u00B7 In production</td><td>Measure it, see inside it, afford it, defend it.</td></tr>
</tbody></table></div>
<p class="small">Next comes <a href="#/labs/lab-assistant">Lab 4, Lumen</a>: a .NET support assistant that grows from a prompt to RAG to an agent, with evaluations and a fake model in the tests, so it runs without an API key.</p>` },
          name: `<p>Through every level, one rule held: <b>the model proposes, your code disposes</b>. Prompts guide; code validates, limits, checks permissions, asks people and measures. That rule is what makes AI features into ordinary, dependable software.</p>`
        }
      ],
      keep: [
        'Evaluate every change with a test set and an attack set, scored by code, judges and people.',
        'Trace every request; slow, wrong and expensive answers each leave a signature.',
        'Control cost and time with shorter prompts, routing, caching, streaming and budgets in code.',
        'Defend in layers; the model proposes, your code disposes.'
      ],
      next: null
    },
    quiz: [
      { q: 'A provider updates the model behind your app. What should run?', options: ['Your full test and attack sets', 'Nothing, the API is the same', 'Only a quick manual check', 'A new fine-tuning job'], answer: 0, explain: 'A new model can change answers; evaluation tells you how.' },
      { q: 'Answers suddenly take 9 seconds. Where do you look first?', options: ['The traces of slow requests', 'The test set results', 'The system prompt wording', 'The glossary of terms'], answer: 0, explain: 'Traces show which span took the time.' },
      { q: 'A judge model rates answers. What must you do first?', options: ['Check it agrees with people', 'Raise its temperature', 'Give it fewer sources', 'Use the same model being tested'], answer: 0, explain: 'A judge is only useful once calibrated against human labels.' },
      { q: 'Monthly cost doubled after a change. Which records tell you why?', options: ['Token usage per request and feature', 'The answers\u2019 tone and style', 'The size of the glossary', 'The number of test cases'], answer: 0, explain: 'Usage recorded with traces shows which feature and step grew.' },
      { q: 'Which defense still works when the model is completely fooled?', options: ['Permission checks in the tools', 'A polite system prompt', 'A higher sampling temperature', 'A longer context window'], answer: 0, explain: 'Code-level permissions don\u2019t depend on what the model believes.' },
      { q: 'A successful attack is found in production. What follows?', options: ['It becomes a test case', 'It is ignored if rare', 'The model is retrained', 'The trace is deleted'], answer: 0, explain: 'Every failure joins the test set so it is caught next time.' },
      { q: 'Which sentence sums up the whole AI section?', options: ['The model proposes, your code disposes', 'The biggest model is always best', 'Prompts alone make AI safe', 'Agents work best without limits'], answer: 0, explain: 'Models suggest; code validates, limits and measures.' }
    ]
  });
})();
