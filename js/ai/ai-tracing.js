(function () {
  DPS.registerPattern({
    id: 'ai-tracing', section: 'ai', kind: 'lesson', category: 'Foundations', level: 4, circle: 1, minutes: 12,
    name: 'Tracing and observability',
    tagline: 'Record every step of every request, so that when an answer is slow, wrong or expensive, you can see exactly why.',
    lesson: {
      why: `<p>Evaluation tells you <em>that</em> something is wrong: the pass rate dropped, a customer complained. It doesn\u2019t tell you <em>where</em>. An AI request is a chain of steps (guards, retrieval, model calls, tools, more model calls) and any of them can be the cause.</p>
<p>A <b>trace</b> is the flight recorder of one request: every step, how long it took, what went in and what came out. With agents it is the only way to know what actually happened.</p>`,
      before: ['ai-evaluation', 'ai-tool-use', 'ai-rag'],
      concepts: [
        {
          title: 'A trace is a timeline of spans',
          picture: `<p>A parcel tracking page: picked up at 9:02, sorting center at 11:40, out for delivery at 7:15 next day. When the parcel is late, you can see at once which leg was slow.</p>`,
          guide: { see: 'Three real-looking traces. Each row is a <b>span</b> (one step), drawn as a bar on a timeline from the start of the request. Colors: model calls, tool calls, your own code, and the whole run on top. Tap a span to see its attributes.', play: ['Open <b>Slow answer</b> and find the longest bar. Tap it: what do its attributes say?', 'Open <b>Wrong answer</b>: the model and the guards look fine. Tap the retrieval span and read the filter.', 'Open <b>Expensive answer</b>: count the model calls, then tap them in order and watch the input tokens grow. Tap the top span.'], keep: 'Slow, wrong and expensive answers each leave a different signature in a trace: one long bar, one step with the wrong inputs, or a staircase of repeated calls with growing tokens. Without the trace, all three look the same: a bad answer.' },
          see: { widget: 'tracewf' },
          name: `<p>A <dfn>trace</dfn> is the record of one request; each step in it is a <dfn>span</dfn> with a start, a duration and <dfn>attributes</dfn> (model name, token counts, tool arguments, scores). This is the same <dfn>distributed tracing</dfn> used for microservices, and the standard is <b>OpenTelemetry</b>, which has semantic conventions for AI (<code>gen_ai.*</code> attributes).</p>`
        },
        {
          title: 'What to record, and what not to',
          picture: `<p>A hospital chart records every dose, time and reading, so the next shift knows exactly what happened. It doesn\u2019t record the patient\u2019s private conversations with visitors.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Record</th><th>Why</th></tr></thead><tbody>
<tr><td>Model, settings, input and output token counts, finish reason, duration</td><td>Cost, speed, cut-off answers</td></tr>
<tr><td>Tool name, arguments, result size, errors, retries</td><td>Agent behavior, slow or failing services</td></tr>
<tr><td>Retrieval query, filters, chunk ids and scores</td><td>Most wrong RAG answers start here</td></tr>
<tr><td>Guard results, approval decisions and who made them</td><td>Safety and audit</td></tr>
<tr><td>Prompt and answer text: <b>only if allowed</b>, masked, with short retention</td><td>Debugging; but it is personal data</td></tr>
</tbody></table></div>` },
          name: `<p><dfn>Observability</dfn> is being able to answer new questions about a running system from what it records: traces, metrics (token use per hour, error rate, p95 latency) and logs. Connect traces to evaluation: sample production traces, score them, and add the bad ones to your test set.</p>`
        }
      ],
      dev: [
        '<code>UseOpenTelemetry()</code> on an <code>IChatClient</code> emits a span per model call with the <code>gen_ai.*</code> attributes; Agent Framework agents and workflows emit spans for runs and steps.',
        'Prompt and answer text is not recorded unless you set <code>EnableSensitiveData</code>; keep it off in production, or mask personal data first.',
        'Send traces to any OpenTelemetry backend: the .NET Aspire dashboard locally, Azure Monitor, Jaeger, Grafana and others.',
        'Put a correlation id (the trace id) in your support tools, so a complaint can be matched to its trace.'
      ],
      code: `using Microsoft.Extensions.AI;
using OpenTelemetry;
using OpenTelemetry.Trace;

using TracerProvider tracing = Sdk.CreateTracerProviderBuilder()
    .AddSource("Shop.Assistant")
    .AddConsoleExporter()            // in production: OTLP to Aspire, Azure Monitor, Jaeger, ...
    .Build();

IChatClient client = baseClient.AsBuilder()
    .UseFunctionInvocation()         // tool loop
    .UseOpenTelemetry(sourceName: "Shop.Assistant",
        configure: o => o.EnableSensitiveData = false)   // no prompt or answer text in traces
    .Build();

// Every model call now produces a span with gen_ai.request.model,
// gen_ai.usage.input_tokens, gen_ai.usage.output_tokens, duration and more.`,
      codeNote: 'Compiled against Microsoft.Extensions.AI 11.1 and OpenTelemetry 1.22 (OpenTelemetry.Exporter.Console). In ASP.NET Core, configure it once with <code>AddOpenTelemetry().WithTracing(...)</code>.',
      myths: [
        ['\u201CLogging the final answer is enough.\u201D', 'The final answer shows the symptom. The cause is in a step before it: the filter, the slow tool, the tenth loop.'],
        ['\u201CTrace everything, including all the text.\u201D', 'Prompts and answers contain personal data. Record them only where allowed, masked, and not for long.']
      ],
      keep: [
        'A trace records one request as spans: steps with timings and attributes.',
        'Slow, wrong and expensive answers leave different signatures in a trace.',
        'Use OpenTelemetry and its gen_ai conventions; keep personal text out by default.',
        'Feed bad production traces back into the test set.'
      ],
      next: 'ai-cost'
    },
    quiz: [
      { q: 'What is a span?', options: ['One timed step in a trace', 'A whole conversation', 'A chunk of a document', 'A unit of model price'], answer: 0, explain: 'A trace is made of spans, each with a start, duration and attributes.' },
      { q: 'An answer is slow. What do you look for in the trace?', options: ['The longest span', 'The first span only', 'The model\u2019s temperature', 'The number of chunks'], answer: 0, explain: 'The longest bar on the timeline is where the time went.' },
      { q: 'The model answered faithfully from the wrong chunks. Which span shows why?', options: ['The retrieval span', 'The output guard span', 'The final model span', 'No span can show it'], answer: 0, explain: 'Its query, filters and scores show what was found and why.' },
      { q: 'A trace shows nine model calls with growing input tokens. What is it?', options: ['An agent looping', 'A slow tool', 'A cache hit', 'A retrieval filter'], answer: 0, explain: 'Repeated rounds re-send the growing history each time.' },
      { q: 'Which standard do .NET AI libraries use for traces?', options: ['OpenTelemetry', 'JSON Schema', 'OAuth 2.0', 'WebSockets'], answer: 0, explain: 'OpenTelemetry, with gen_ai semantic conventions.' },
      { q: 'Should production traces contain full prompts and answers?', options: ['Only if allowed and masked', 'Always, for debugging', 'Never anything at all', 'Only for VIP customers'], answer: 0, explain: 'They contain personal data; record them only with care, or not at all.' }
    ]
  });
})();
