(function () {
  DPS.registerPattern({
    id: 'ai-hallucination', section: 'ai', kind: 'lesson', category: 'Foundations', level: 0, circle: 3, minutes: 14,
    name: 'Why models make things up',
    tagline: 'Fluent, confident and wrong: where hallucinations come from, and why every pattern in the next levels fights them.',
    lesson: {
      why: `<p>Sooner or later a model will tell your users something false in a perfectly confident voice: an invented law, a made-up order number, a C# method that doesn\u2019t exist. This is called <b>hallucination</b>. It is not a rare bug you can patch; it follows directly from everything in the previous lessons. Understanding why is the first step to designing around it.</p>`,
      before: ['ai-sampling', 'ai-training'],
      concepts: [
        {
          title: 'Trained to sound right, not to be right',
          picture: `<p>Picture an exam where every blank answer scores zero, but a plausible guess sometimes scores a point. A smart student learns quickly: never leave a blank, always write something that sounds like an answer. Models were trained in a similar spirit, by predicting likely text and by tests that rewarded answers over \u201CI don\u2019t know\u201D.</p>`,
          guide: { see: 'Three tabs with three questions. For each, the bars show the model’s odds for the key word of its answer, and below them the answer it writes. “Check the facts” reveals the truth.', play: ['<b>A famous fact</b>: one bar near 100%. The model is right.', '<b>A rare fact</b>: the bars are short and similar, so the model doesn’t really know. Read the answer anyway: it sounds just as sure.', '<b>Something that doesn’t exist</b>: the most likely start is “In this paper…”, and the model goes on to describe a paper that was never written.', 'Open <b>Check the facts</b> in each tab.'], keep: 'You can’t see the bars when you use a model, only the confident sentence. Flat odds and peaked odds produce the same tone of voice. That is why a hallucination looks exactly like a correct answer, and why answers must be grounded and checked.' },
          see: { widget: 'confidence', opts: { cases: [
            { label: 'A famous fact', q: 'What is the capital of France?', dist: [['Paris', 0.97], ['Lyon', 0.01], ['Marseille', 0.01]], a: 'The capital of France is Paris.',
              truth: 'Correct. This fact appears countless times in training text, so one answer dominates the odds.' },
            { label: 'A rare fact', q: 'Who won the 1931 chess championship of Thessaloniki?', dist: [['Nikolaidis', 0.14], ['Papadopoulos', 0.12], ['Georgiou', 0.11], ['Alexiou', 0.09], ['Dimitriou', 0.08]],
              a: 'The 1931 Thessaloniki chess championship was won by Georgios Nikolaidis.',
              truth: 'We made the question up for this demo. The odds were flat: no name was really likely. But sampling always picks <em>something</em>, and the sentence around it sounds exactly as sure as the Paris answer.' },
            { label: 'Something that doesn\u2019t exist', q: 'Summarize the 2019 paper \u201CQuantum Coffee Patterns\u201D by Dr. Ana Brook.', distLabel: 'How the model thinks the answer should start:',
              dist: [['In this paper\u2026', 0.58], ['The paper\u2026', 0.24], ['Dr. Brook\u2026', 0.1], ['I can\u2019t find it', 0.06]],
              a: 'In this 2019 paper, Dr. Brook argues that patterns from quantum computing can make coffee-shop software more resilient, and proposes three\u2026',
              truth: 'There is no such paper; we invented it. Summaries usually begin \u201CIn this paper\u2026\u201D, so that start is very likely, and once it is written the rest must follow. \u201CI can\u2019t find it\u201D was possible but unlikely. Newer models say so more often, but it still happens.' }
          ] } },
          name: `<p>A <dfn>hallucination</dfn> is output that is fluent and confident but false or unsupported. The model has no built-in signal for \u201CI am unsure\u201D that shows up in its tone: a flat distribution produces a sentence that reads just as firmly as a peaked one.</p>`
        },
        {
          title: 'Where the wrong answers come from',
          picture: `<p>Think of a well-read friend answering from memory at a party. They get things wrong when they half-remember (it was a small detail), when the news is newer than their reading, when you didn\u2019t give them the context, or when they started a sentence confidently and then had to finish it.</p>`,
          see: { html: `<div class="cause-grid">
<div class="cause"><b>Gaps</b><span>Rare facts appear only a few times in training text, so the model stores them weakly or not at all.</span></div>
<div class="cause"><b>Cutoff</b><span>Anything after the training data ends is unknown, but the model may still answer from older patterns.</span></div>
<div class="cause"><b>Missing context</b><span>The facts it needs (your orders, your policies) were never in the prompt.</span></div>
<div class="cause"><b>Snowballing</b><span>One wrong token early in the answer becomes the base for everything after it (the generation loop).</span></div>
<div class="cause"><b>Rewarded guessing</b><span>Training and benchmarks have long scored a confident guess above an honest \u201CI don\u2019t know\u201D.</span></div>
</div>` },
          name: `<p>The common thread: the model was asked to produce text without the facts it needed in its context. Supplying those facts and asking the model to stick to them is called <dfn>grounding</dfn>. An answer that is backed by text in the prompt is <dfn>grounded</dfn>; one that is not, isn\u2019t, however good it sounds.</p>`
        },
        {
          title: 'The danger is in the plausible details',
          picture: `<p>A forged painting is never a smiley face scribbled on paper. It is a convincing canvas with a wrong signature in the corner. Hallucinations are the same: mostly right, with one confident wrong detail.</p>`,
          see: { html: `<div class="cause-grid">
<div class="cause"><b>Invented sources</b><span>\u201CSee Brook, A. (2019), <i>Journal of Applied Patterns</i>, 14(3), pp. 211\u2013230.\u201D Every part has the right shape; none of it exists.</span></div>
<div class="cause"><b>Invented APIs</b><span><code>var opts = JsonSerializer.DeserializeSafe&lt;Order&gt;(json);</code> Looks like .NET, but there is no such method. It won\u2019t compile, so at least you notice.</span></div>
<div class="cause"><b>Invented packages</b><span>A suggested NuGet or npm package name that doesn\u2019t exist. Attackers have started to publish malware under such names, waiting for someone to install them.</span></div>
<div class="cause"><b>Wrong numbers</b><span>A refund window of 30 days when your policy says 14. Correct-looking, never checked.</span></div>
</div>` },
          name: `<p>These are sometimes called <dfn>fabrications</dfn> or confabulations. The rule that follows is simple: <b>anything a model produces that your code acts on, or a user relies on, must be checked</b>, by a compiler, a test, a lookup against real data, or a person.</p>`
        },
        {
          title: 'The first defenses (and where they are taught)',
          picture: `<p>You don\u2019t stop a friend from misremembering. You hand them the document, ask them to quote it, let them say \u201CI\u2019m not sure\u201D, and double-check what matters. Each defense below is one of those habits, turned into a pattern.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Defense</th><th>What it does</th><th>Level</th></tr></thead><tbody>
<tr><td><b>Give it the facts</b> (RAG)</td><td>Look up the relevant documents and put them in the prompt.</td><td>2</td></tr>
<tr><td><b>Allow \u201CI don\u2019t know\u201D</b></td><td>Instruct the model to say so when the context lacks the answer.</td><td>1</td></tr>
<tr><td><b>Ask for quotes and sources</b></td><td>Make every claim point to a passage you can check.</td><td>1\u20132</td></tr>
<tr><td><b>Structured output + validation</b></td><td>Get JSON, then check it with code against real data.</td><td>1</td></tr>
<tr><td><b>Tools</b></td><td>Let the model call a calculator, a database or an API instead of guessing.</td><td>3</td></tr>
<tr><td><b>Evaluation</b></td><td>Measure how often answers are wrong, before and after every change.</td><td>4</td></tr>
</tbody></table></div><p class="small muted">Lowering the temperature helps only a little: it makes the model pick its top guess, and the top guess can be wrong.</p>` },
          name: `<p>No single defense removes hallucinations; layered together they make them rare and catchable. That is the real reason behind most of the patterns in this section. When you meet a new one, ask: <em>which cause of hallucination does this fight?</em></p>`
        }
      ],
      dev: [
        'Never show a user a fact from a model (a price, a date, a policy) unless it came from data you supplied.',
        'Validate generated code by compiling and testing it; verify suggested package names before installing them.',
        'Design the UI to show sources, and give users an easy way to report a wrong answer.',
        'Log prompts and answers so you can find and study hallucinations later (Level 4).'
      ],
      myths: [
        ['\u201CNewer models don\u2019t hallucinate.\u201D', 'They hallucinate less, especially on common facts, and refuse more often when unsure. The rate is lower, not zero.'],
        ['\u201CIf it sounds confident, it\u2019s probably right.\u201D', 'Confidence in the wording tells you nothing. The model sounds the same either way.'],
        ['\u201CTemperature 0 fixes it.\u201D', 'It makes the top guess win every time. If the top guess is wrong, it is now reliably wrong.']
      ],
      keep: [
        'A hallucination is fluent, confident, false output. It follows from how models are trained, not from a bug.',
        'Causes: gaps in training data, the knowledge cutoff, missing context, snowballing and rewarded guessing.',
        'Grounding (putting the facts in the prompt and asking the model to stick to them) is the main cure.',
        'Check everything your code acts on. The later levels are, in large part, layered defenses against hallucination.'
      ],
      next: 'ai-beyond'
    },
    quiz: [
      { q: 'What is a hallucination?', options: ['Fluent, confident output that is false', 'An error message from the model\u2019s server', 'An answer that is too short to use', 'A refusal to answer a question'], answer: 0, explain: 'Hallucinations read like any other answer, which is exactly what makes them dangerous.' },
      { q: 'The model\u2019s odds for a rare fact are flat. What happens when it answers?', options: ['It still picks a name and sounds sure', 'It automatically says it doesn\u2019t know', 'It returns all names with their odds', 'It stops and returns an error'], answer: 0, explain: 'Sampling always picks a token, and nothing in the wording shows how flat the odds were.' },
      { q: 'What does \u201Cgrounding\u201D an answer mean?', options: ['Backing it with facts placed in the prompt', 'Lowering the temperature to zero', 'Making the answer shorter and simpler', 'Running the model on your own server'], answer: 0, explain: 'A grounded answer is supported by text the model was given, which you can check.' },
      { q: 'A model suggests a NuGet package you have never heard of. What should you do?', options: ['Check that it exists and is trustworthy', 'Install it, since the model knows best', 'Ask the model if it is sure, then install', 'Rename it slightly and install that'], answer: 0, explain: 'Models can invent package names, and attackers publish malware under such names.' },
      { q: 'Why doesn\u2019t temperature 0 fix hallucinations?', options: ['The top guess itself can be wrong', 'Temperature has no effect on output', 'It makes the model invent more words', 'It turns off the context window'], answer: 0, explain: 'Temperature 0 just picks the most likely token; when the model lacks the fact, the most likely token is still a guess.' },
      { q: 'Which defense attacks the \u201Cmissing context\u201D cause most directly?', options: ['Retrieval (RAG): put the facts in the prompt', 'Using a model with more layers', 'Raising the temperature a little', 'Asking the same question twice'], answer: 0, explain: 'RAG looks up the relevant documents and gives them to the model, which is the main pattern of Level 2.' }
    ]
  });
})();
