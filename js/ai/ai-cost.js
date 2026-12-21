(function () {
  DPS.registerPattern({
    id: 'ai-cost', section: 'ai', kind: 'lesson', category: 'Foundations', level: 4, circle: 2, minutes: 12,
    name: 'Cost and latency',
    tagline: 'Where the money and the waiting time go, and the levers that bring both down without losing quality.',
    lesson: {
      why: `<p>A demo answers ten questions a day. Production answers ten thousand, every day, and each one is paid per token and waited for by a person. A feature that costs a fraction of a cent per question can still cost thousands a month, and an answer that takes eight seconds feels broken.</p>
<p>This lesson gathers the levers you met along the way (token counts, streaming, caching, routing, step budgets) into one picture, and shows why every one of them must be checked against the test set from Evaluation.</p>`,
      before: ['ai-evaluation', 'ai-tokens', 'ai-caching-routing'],
      concepts: [
        {
          title: 'Where the money and the time go',
          picture: `<p>A taxi meter: you pay a little to get in, then by the distance. Here you pay by the tokens you send (instructions, history, documents) and, at a higher rate, by the tokens the model writes. Time works the same way: the model reads your prompt quickly, but writes word by word.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Cost driver</th><th>Typical cause</th><th>Lever</th></tr></thead><tbody>
<tr><td>Input tokens</td><td>Long instructions, whole history, too many chunks, big tool results</td><td>Trim history, rerank to fewer chunks, small tool results, prompt caching</td></tr>
<tr><td>Output tokens (several times the input price)</td><td>Long answers, verbose reasoning</td><td><code>MaxOutputTokens</code>, short formats, structured output</td></tr>
<tr><td>Number of calls</td><td>Agent loops, reflection rounds, multi-agent handoffs</td><td>Workflows instead of agents, step budgets, fewer rounds</td></tr>
<tr><td>Model price</td><td>The largest model for everything</td><td>Routing to small models, caching repeated answers</td></tr>
</tbody></table></div>` },
          name: `<p>Two numbers describe waiting: <dfn>time to first token</dfn> (TTFT, how soon the first words appear) and total time. Streaming doesn\u2019t make the answer faster, but it makes the wait feel much shorter. Measure <dfn>p95 latency</dfn> (the time 95% of requests stay under), not just the average: the slowest requests are the ones customers remember.</p>`
        },
        {
          title: 'Pull the levers, watch quality',
          picture: `<p>Running a delivery business: smaller vans for small parcels, a stock of the most-ordered items close to customers, and a tracking link so waiting feels shorter. Each saves money or time, and each can go too far: a van too small for the parcel.</p>`,
          guide: { see: 'A support assistant\u2019s monthly bill, how soon the first words appear, how long the full answer takes, and the pass rate on your test set. Sliders change the traffic, prompt and answer size, the share sent to a small model, and the share answered from a cache.', play: ['Raise <b>Prompt tokens</b> from 3,000 to 8,000 (a long history, many chunks). What happens to the bill?', 'Turn on <b>Stream the answer</b>: which number drops, and which stays the same?', 'Move <b>Sent to the small model</b> to 60%, then to 100%. Watch the test set pass rate.', 'Add 30% <b>Answered from cache</b>. Find a setting that is cheap, fast and still passes.'], keep: 'Cost is tokens times price times calls; time is mostly the tokens the model writes. Shorter prompts, routing, caching and streaming all help, and each has a limit. The test set decides how far you can go: savings that fail your evaluations are not savings.' },
          see: { widget: 'costcalc' },
          name: `<p>Two more provider-side levers: <dfn>prompt caching</dfn> (a repeated prompt prefix is billed much cheaper; keep fixed instructions first and identical) and <dfn>batch APIs</dfn> (work that can wait hours, such as nightly summaries or evaluation runs, often at about half price). Put a <dfn>token budget</dfn> on every user and every feature, enforced in code.</p>`
        }
      ],
      dev: [
        'Read <code>ChatResponse.Usage</code> (input, output and total tokens) on every call and record it with the trace; cost per feature and per customer comes from there.',
        'Middleware is the natural place for limits: a <code>DelegatingChatClient</code> can check a budget before each call and record usage after it.',
        '<code>UseDistributedCache</code> adds an exact-match response cache to any <code>IChatClient</code> (Redis, SQL Server or in-memory).',
        'Load-test with realistic prompts: provider rate limits (tokens per minute) are often the first wall you hit.'
      ],
      code: `using Microsoft.Extensions.AI;
using Microsoft.Extensions.Caching.Distributed;

IChatClient client = baseClient.AsBuilder()
    .UseDistributedCache(cache)                                       // same request: no model call
    .Use(inner => new BudgetChatClient(inner, maxTokensPerDay: 2_000_000))
    .Build();

ChatResponse r = await client.GetResponseAsync("What are your opening hours?",
    new ChatOptions { ModelId = "small-model", MaxOutputTokens = 200 });
Console.WriteLine($"in {r.Usage?.InputTokenCount}, out {r.Usage?.OutputTokenCount}");

// A budget in code: the model can't talk its way past it.
sealed class BudgetChatClient(IChatClient inner, long maxTokensPerDay) : DelegatingChatClient(inner)
{
    private long _used;   // in a real app: per customer, per day, in a shared store

    public override async Task<ChatResponse> GetResponseAsync(
        IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        if (Interlocked.Read(ref _used) >= maxTokensPerDay)
            throw new InvalidOperationException("Daily AI budget reached.");

        ChatResponse response = await base.GetResponseAsync(messages, options, cancellationToken);
        Interlocked.Add(ref _used, response.Usage?.TotalTokenCount ?? 0);
        return response;
    }
}`,
      codeNote: 'Compiled against Microsoft.Extensions.AI 11.1. <code>cache</code> is any <code>IDistributedCache</code>; a streaming version of the budget client would also override <code>GetStreamingResponseAsync</code>.',
      myths: [
        ['\u201CThe cheapest model is the cheapest choice.\u201D', 'Not if it fails and the customer asks three more times, or a person has to step in. Cost per <em>solved</em> request is what counts.'],
        ['\u201CStreaming makes the model faster.\u201D', 'The total time is the same. The first words arrive sooner, which is what people feel.']
      ],
      keep: [
        'Cost = tokens \u00D7 price \u00D7 calls; output tokens cost more than input.',
        'Time is mostly output; stream answers and watch p95, not only the average.',
        'Levers: shorter prompts, limits, caching, routing, prompt caching, batching, budgets in code.',
        'Every saving must still pass the test set.'
      ],
      next: 'ai-security'
    },
    quiz: [
      { q: 'Which tokens usually cost more per token?', options: ['Output tokens', 'Input tokens', 'System message tokens', 'They cost the same'], answer: 0, explain: 'Providers charge several times more for generated tokens.' },
      { q: 'What does streaming improve?', options: ['Time to the first words', 'The total cost of a call', 'The answer\u2019s accuracy', 'The context window'], answer: 0, explain: 'The total time is unchanged; the first words appear much sooner.' },
      { q: 'Why watch p95 latency, not only the average?', options: ['Slow requests are what users remember', 'It is always lower than the average', 'Providers bill by it, not the average', 'It counts tokens instead of seconds'], answer: 0, explain: 'The average hides the slow tail that frustrates people.' },
      { q: 'Routing 100% to the small model drops the pass rate. What now?', options: ['Route less to it', 'Ship it, it\u2019s cheaper', 'Remove the test set', 'Raise the temperature'], answer: 0, explain: 'Savings that fail the evaluation are not savings.' },
      { q: 'Nightly summaries can wait hours. Which lever fits?', options: ['A batch API', 'Streaming', 'A larger model', 'More reflection rounds'], answer: 0, explain: 'Batch processing is much cheaper for work that isn\u2019t urgent.' },
      { q: 'Where should a per-customer token budget be enforced?', options: ['In code, such as middleware', 'In the system prompt', 'In the customer\u2019s message', 'In the embedding model'], answer: 0, explain: 'A limit in code holds whatever the model is told.' }
    ]
  });
})();
