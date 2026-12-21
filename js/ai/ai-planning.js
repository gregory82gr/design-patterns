(function () {
  DPS.registerPattern({
    id: 'ai-planning', section: 'ai', kind: 'lesson', category: 'Agent pattern', level: 3, circle: 1, minutes: 12,
    name: 'Planning and reflection',
    tagline: 'Make a plan before acting, check the work after, and know when to stop improving.',
    lesson: {
      why: `<p>The agent loop decides one step at a time. For longer tasks that is like driving to a new city by choosing each turn at the junction: you get somewhere, not always where you meant to go. Two patterns help. <b>Planning</b>: write down the steps first, then follow and adjust them. <b>Reflection</b>: look at the result, critique it, and improve it.</p>`,
      before: ['ai-tool-use', 'ai-react', 'ai-structured'],
      concepts: [
        {
          title: 'Plan first, then execute',
          picture: `<p>Before cooking a dinner for eight, you write a list: buy, prep, oven on at 6, starter at 7. If the shop is out of fish, you don\u2019t give up; you change the plan to chicken and carry on.</p>`,
          see: { html: `<ol class="small"><li><b>Plan</b> (one model call, structured output): \u201C1. Find the order. 2. Check the warranty. 3. Check stock of the same lamp. 4. Create the replacement. 5. Email the customer.\u201D</li><li><b>Execute</b> step by step, with tools; your code tracks which steps are done (working state).</li><li><b>Replan</b> when a step fails or reveals something new: \u201CStep 3: out of stock. New plan: 3a. offer the Luna lamp or a refund. 3b. wait for the customer\u2019s choice.\u201D</li><li><b>Finish</b> when all steps are done, or the step budget runs out.</li></ol>
<p class="small">A plan written as data (a list of steps) can be shown to a person, approved, logged and tested. A plan that lives only inside the model\u2019s head can\u2019t.</p>` },
          name: `<p><dfn>Plan-and-execute</dfn> separates deciding <em>what</em> to do from doing it. The plan is usually structured output; execution can be a simple loop, or a different (cheaper) model per step. <dfn>Replanning</dfn> updates the remaining steps when reality disagrees with the plan.</p>`
        },
        {
          title: 'Reflection: draft, critique, revise',
          picture: `<p>A writer finishes a draft and hands it to an editor with a checklist: \u201CToo long, three apologies, and you promised a discount we don\u2019t give.\u201D The writer fixes exactly those points. A good editor checks facts against the source, not just the style.</p>`,
          guide: { see: 'A model\u2019s first reply to a customer, checked against five rules. Each round, a critic (another model call) lists the problems and a writer call fixes them. The counter shows how many checks pass and how many model calls it took.', play: ['Start at <b>0</b> rounds: read the first draft and count the red rules.', 'Move to <b>1</b>, then <b>2</b> rounds: which problems disappear, and which stays?', 'At <b>3</b> rounds the critic says \u201CLooks good!\u201D but the return period is still wrong. Why can\u2019t it see that?', 'Turn on <b>Give the critic the policy text</b> and go to 4 rounds: when does the loop stop by itself?'], keep: 'Reflection improves what the critic can check. Give it explicit criteria and the facts to check against, stop as soon as everything passes, and set a maximum number of rounds. A critic with no source of truth only polishes style; it can approve a wrong answer just as confidently.' },
          see: { widget: 'reflect' },
          name: `<p><dfn>Reflection</dfn> (also self-critique or self-refine) loops a draft through a critic and a reviser. It works best when the critic has <b>external feedback</b>: a checklist, the source documents, a compiler, unit tests or a validator in code. When the critic is a different prompt or model from the writer, the pattern is the <dfn>evaluator\u2013optimizer</dfn> workflow of the next ring.</p>`
        }
      ],
      hood: [
        {
          title: 'Why can\u2019t a model just check its own answer?',
          html: `<p>It can catch some mistakes: missing parts, wrong format, contradictions inside the text. But a model checking a fact it got wrong usually has the same wrong belief, so it confirms it. Research on self-correction finds that models improve reliably only with outside signals: tool results, tests, retrieved sources, or a stronger checker. Code is the best critic you have: if a reply must be under 60 words, count them in C#.</p>`
        }
      ],
      dev: [
        'Write plans as structured output (a list of steps with ids), so your code can track, show and log them.',
        'Let code do the checks that code can do (length, format, JSON schema, banned promises) and use a model critic only for the rest.',
        'Always cap the rounds; stop early when the critic passes the draft.',
        'Ask a person to approve plans that include expensive or irreversible steps (see Human in the loop).'
      ],
      code: `// Draft, critique, revise: a reflection loop with a fixed number of rounds.
string draft = (await client.GetResponseAsync(
    $"Write a short, kind reply to this customer email:\\n<email>{customerEmail}</email>")).Text;

for (int round = 1; round <= 3; round++)
{
    var review = await client.GetResponseAsync<Review>($"""
        Review this reply against the checklist: answers the question, matches the policy,
        apologizes once, under 60 words, no promises we can't keep.
        <policy>{returnPolicy}</policy>
        <reply>{draft}</reply>
        """);

    if (!review.TryGetResult(out Review? r) || r.Passes) break;   // good enough: stop

    draft = (await client.GetResponseAsync(
        $"Improve the reply. Fix only these problems:\\n{string.Join("\\n", r.Problems)}\\n<reply>{draft}</reply>")).Text;
}

public record Review(bool Passes, string[] Problems);`,
      codeNote: 'Only Microsoft.Extensions.AI: structured output (Level 1) for the review, and a <code>for</code> loop for the rounds. The policy text in the critic\u2019s prompt is what lets it catch factual mistakes.',
      myths: [
        ['\u201CMore rounds of reflection always help.\u201D', 'After the checks pass, extra rounds cost money and can make the text worse. Stop when it passes.'],
        ['\u201CA plan means the agent will follow it.\u201D', 'Models drift. Keep the plan in your code, mark steps done there, and replan explicitly.']
      ],
      keep: [
        'Plan-and-execute: write the steps as data, follow them, replan when reality changes.',
        'Reflection: draft, critique against explicit criteria, revise, with a maximum number of rounds.',
        'A critic can only catch what it can check: give it sources, tests or code checks.',
        'Stop as soon as the draft passes.'
      ],
      next: 'ai-workflows'
    },
    quiz: [
      { q: 'Why write a plan as structured output?', options: ['Code can track, show and log it', 'The model reads JSON faster', 'It makes the model more creative', 'It removes the need for tools'], answer: 0, explain: 'A plan as data can be checked, approved and followed by your code.' },
      { q: 'Step 3 of the plan fails: the lamp is out of stock. What should happen?', options: ['Replan the remaining steps', 'Skip it and carry on as planned', 'Start the whole task again', 'Stop and say nothing to anyone'], answer: 0, explain: 'Replanning adapts the rest of the plan to what was found.' },
      { q: 'The critic approved a reply with a wrong return period. What was missing?', options: ['The policy text to check against', 'A higher temperature for the critic', 'More rounds of the same critique', 'A longer reply to look at'], answer: 0, explain: 'Without the source, the critic can\u2019t know the fact is wrong.' },
      { q: 'When should a reflection loop stop?', options: ['When the checks pass or rounds run out', 'Only after exactly ten rounds', 'When the reply gets longer', 'When the model says thank you'], answer: 0, explain: 'Stop early on success, and always cap the number of rounds.' },
      { q: 'A reply must be under 60 words. Who should check that?', options: ['Your code, by counting', 'A second model, by reading', 'The customer, after sending', 'Nobody, models get it right'], answer: 0, explain: 'Anything code can check exactly, code should check.' }
    ]
  });
})();
