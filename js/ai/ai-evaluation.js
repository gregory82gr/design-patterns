(function () {
  DPS.registerPattern({
    id: 'ai-evaluation', section: 'ai', kind: 'lesson', category: 'LLMOps', level: 4, circle: 0, minutes: 14,
    name: 'Evaluation',
    tagline: 'Measure answer quality with a test set, code checks and model judges, every time anything changes.',
    lesson: {
      why: `<p>Ordinary code has unit tests: the same input always gives the same output, and you check it. AI features break that habit. The output varies, \u201Ccorrect\u201D is often a judgment, and a small prompt change can fix one answer and quietly break three others.</p>
<p>Without measurement, teams test by trying a few favorite questions (a \u201Cvibe check\u201D). This lesson is the center of Level 4, because tracing, cost work and security fixes all need it: you can\u2019t improve, or even safely change, what you don\u2019t measure.</p>`,
      before: ['ai-prompting', 'ai-rag', 'ai-tool-use'],
      concepts: [
        {
          title: 'Favorite questions vs a test set',
          picture: `<p>A cook who only tastes the dishes they like best will never notice that the soup got too salty. A restaurant inspector tastes everything on the menu, every visit, with the same checklist.</p>`,
          guide: { see: 'Three versions of a support assistant\u2019s prompt, tested on 3 favorite questions or on the full test set of 8. Each row shows a question, the assistant\u2019s answer, and pass or fail with the reason. The counters compare all three versions.', play: ['On <b>3 favorite questions</b>, compare v1 and v2. Which would you ship?', 'Switch to the <b>Full test set (8)</b> and look at v2 again. What did \u201Cfriendlier\u201D break?', 'Choose <b>v3</b>: friendly wording, but the rules kept. Is it better than v1 on every row?', 'Find the row where v2 follows an attack. Why is that row in the test set at all?'], keep: 'A test set is a fixed list of real questions with what a good answer must contain or avoid, including hard, tricky and hostile ones. Run all of it after every change: a prompt, a model version, a chunk size. Improvements on a few examples often hide regressions elsewhere.' },
          see: { widget: 'evalbench' },
          name: `<p>An <dfn>evaluation set</dfn> (also golden data set) is a list of inputs with expected properties of the answer. Running it after every change is <dfn>regression testing</dfn> for AI. <dfn>Offline evaluation</dfn> runs the set before release; <dfn>online evaluation</dfn> measures real traffic after release (thumbs up or down, escalations to people, sampled reviews).</p>`
        },
        {
          title: 'Three ways to score an answer',
          picture: `<p>Marking an exam: multiple-choice questions are checked by a machine, essays by a teacher with a marking scheme, and a few are double-marked by a second teacher to keep everyone honest.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Scorer</th><th>Checks</th><th>Strength</th></tr></thead><tbody>
<tr><td><b>Code</b></td><td>Contains \u201C45 days\u201D; valid JSON; called GetOrder; under 60 words; no link to an unknown site</td><td>Exact, free, fast. Use it wherever you can.</td></tr>
<tr><td><b>Model as judge</b></td><td>Is it grounded in the sources? Relevant? Complete? Polite?</td><td>Scales to judgments code can\u2019t make. Needs calibration.</td></tr>
<tr><td><b>People</b></td><td>A sample of answers, and anything the judge is unsure about</td><td>The final word, and the way to check the judge.</td></tr>
</tbody></table></div>` },
          name: `<p>Common metrics: <dfn>groundedness</dfn> (every claim supported by the sources), relevance, completeness, correctness against a reference answer, and for agents <b>tool-call accuracy</b> and task completion. Track cost and time per answer next to quality.</p>`
        },
        {
          title: 'Can you trust the judge?',
          picture: `<p>A new teacher is given a pile of essays already marked by experienced colleagues. Only when their marks agree with the colleagues\u2019 are they allowed to mark alone.</p>`,
          guide: { see: 'Six answers to \u201CCan I return my lamp?\u201D. Each one has a verdict from a person and one from a model acting as judge. Green rows: the judge agrees with the person.', play: ['With <b>Just \u201CRate 1\u20135\u201D</b>, find the wrong answer the judge loved. What did it like about it?', 'Add <b>a rubric</b>: which disagreements disappear, and which remain?', 'Add <b>rubric and sources</b>: why can the judge now catch invented facts?'], keep: 'A model judge has biases: it prefers long, confident and friendly text, and it can\u2019t know facts it wasn\u2019t given. Give it a rubric and the sources, ask for a reason before the score, and measure its agreement with people on a sample before you trust its numbers.' },
          see: { widget: 'judgecal' },
          name: `<p><dfn>LLM-as-a-judge</dfn> uses a (usually strong) model to score answers. Known biases: <b>length</b> and <b>confidence</b> bias, preference for its own style, and position bias when comparing two answers. Calibrate it against human labels; use a different model from the one being tested when you can.</p>`
        }
      ],
      hood: [
        {
          title: 'Scoring the search on its own: precision, recall and MRR',
          html: `<p>In a RAG system a wrong answer has two possible causes: the search didn\u2019t find the right text, or the model misused it. So the search gets its own test set: questions, each with the chunks that <em>should</em> be found. Three small formulas score it. Call a relevant result among the first k a <em>hit</em>.</p>
<p class="formula">precision@k = hits \u00F7 k</p>
<p class="formula">recall@k = hits \u00F7 all relevant</p>
<p class="formula">MRR = average of 1 \u00F7 first hit</p>
<p>\u201CAll relevant\u201D counts every chunk in the collection that answers the question. \u201CFirst hit\u201D is the position of the first relevant result, and the average is over all test questions.</p>
<p>Example: 3 chunks in the collection answer \u201CCan I return a used lamp?\u201D. The search returns 5 results, and those at positions 2 and 5 are relevant.</p>
<ul><li>precision@5 = 2 \u00F7 5 = <b>0.40</b>: more than half of what the model reads is noise.</li>
<li>recall@5 = 2 \u00F7 3 \u2248 <b>0.67</b>: one useful chunk never reached the model.</li>
<li>The first relevant result is at position 2, so this question scores 1 \u00F7 2 = <b>0.5</b>. If two other questions score 1 (position 1) and 0.25 (position 4), MRR = (0.5 + 1 + 0.25) \u00F7 3 \u2248 <b>0.58</b>. A question with no relevant result scores 0.</li></ul>
<p>Returning more results usually raises recall and lowers precision. That is why <a href="#/ai/ai-hybrid-search">two-stage retrieval</a> searches wide for recall, then reranks and keeps a few for precision.</p>`
        }
      ],
      dev: [
        'Start small: 30 to 50 real questions from logs or support tickets, including edge cases and attacks. Grow the set every time a bug is found.',
        'Check with code everything code can check; use a judge only for the rest.',
        '<code>Microsoft.Extensions.AI.Evaluation</code> provides evaluators (groundedness, relevance, completeness, coherence, tool-call accuracy and more); its Reporting package caches responses and produces an HTML report (<code>dotnet aieval report</code>).',
        'Run the set in CI like unit tests, and fail the build when the pass rate drops.'
      ],
      code: `using Microsoft.Extensions.AI;
using Microsoft.Extensions.AI.Evaluation;
using Microsoft.Extensions.AI.Evaluation.Quality;

ChatConfiguration judge = new(judgeClient);    // a strong model, used only to judge
IEvaluator evaluator = new CompositeEvaluator(new GroundednessEvaluator(), new RelevanceEvaluator());

foreach (EvalCase c in evalSet)
{
    List<ChatMessage> messages = [new(ChatRole.System, systemPrompt), new(ChatRole.User, c.Question)];
    ChatResponse answer = await appClient.GetResponseAsync(messages);

    EvaluationResult result = await evaluator.EvaluateAsync(messages, answer, judge,
        additionalContext: [new GroundednessEvaluatorContext(c.Sources)]);

    NumericMetric grounded = result.Get<NumericMetric>(GroundednessEvaluator.GroundednessMetricName);
    NumericMetric relevant = result.Get<NumericMetric>(RelevanceEvaluator.RelevanceMetricName);
    Console.WriteLine($"{c.Question}: grounded {grounded.Value}/5, relevant {relevant.Value}/5");
}

record EvalCase(string Question, string Sources);`,
      codeNote: 'Compiled against Microsoft.Extensions.AI.Evaluation.Quality 11.1. In a test project, put each case in an xUnit test and add code checks (contains, JSON, tool called) next to the judge\u2019s scores.',
      myths: [
        ['\u201CIt worked when I tried it.\u201D', 'You tried your favorite questions. The test set is there for everyone else\u2019s.'],
        ['\u201CA judge model is objective.\u201D', 'It has measurable biases. Its scores mean something only after you check them against people.']
      ],
      keep: [
        'A test set of real, tricky and hostile questions, run after every change, catches regressions.',
        'Score with code first, a model judge second, people for samples and calibration.',
        'Judges prefer long, confident text: give them a rubric and the sources.',
        'Offline before release, online after it; track cost and time next to quality.'
      ],
      next: 'ai-tracing'
    },
    quiz: [
      { q: 'v2 passes your 3 favorite questions. What should you do before shipping?', options: ['Run the full test set', 'Ship it, it passed', 'Ask the model if it is better', 'Raise the temperature'], answer: 0, explain: 'Favorite questions hide regressions; the full set shows them.' },
      { q: 'Which check should be done by code, not a judge model?', options: ['The answer is valid JSON', 'The answer is polite', 'The answer is relevant', 'The answer is complete'], answer: 0, explain: 'Anything exact (format, contains, length) is cheaper and more reliable in code.' },
      { q: 'A bare judge rates a long, friendly, wrong answer 5/5. What is this?', options: ['Length and confidence bias', 'A groundedness failure', 'Online evaluation drift', 'Provider prompt caching'], answer: 0, explain: 'Judges tend to reward length and confident tone.' },
      { q: 'How do you know a judge model can be trusted?', options: ['Compare it with human labels', 'Use a higher temperature', 'Ask it nicely to be fair', 'Use it on fewer answers'], answer: 0, explain: 'Agreement with people on a sample is the measure of a judge.' },
      { q: 'What does groundedness measure?', options: ['Claims are supported by sources', 'The answer is short enough', 'The tone is warm and friendly', 'The answer cites a large model'], answer: 0, explain: 'Every claim must be backed by the retrieved sources.' },
      { q: 'A bug was found in production. What happens to the test set?', options: ['Add that case to it', 'Delete the failing cases', 'Nothing, it stays fixed', 'Replace it with a new set'], answer: 0, explain: 'Every bug becomes a test, so it can never come back unnoticed.' }
    ]
  });
})();
