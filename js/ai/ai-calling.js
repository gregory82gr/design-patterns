(function () {
  const { box, arrow } = DPS.fig;

  const pipe = {
    w: 480, h: 360, title: 'One interface, a pipeline of helpers, any provider',
    svg: box('app', 20, 16, 440, 46, 'c-blue', 'Your code', 'talks only to IChatClient') +
      arrow(240, 62, 240, 84) +
      box('mw', 20, 86, 440, 120, 'c-green', '', '') +
      box('log', 40, 104, 120, 40, 'c-neutral', 'Logging') + box('cache', 180, 104, 120, 40, 'c-neutral', 'Cache') + box('fn', 320, 104, 120, 40, 'c-neutral', 'Tools') +
      DPS.fig.T(240, 172, 'optional helpers (middleware)', { cls: 'fsm fmuted' }) + DPS.fig.T(240, 190, 'each one is also an IChatClient', { cls: 'fsm fmuted' }) +
      arrow(240, 206, 240, 228) +
      box('prov', 20, 230, 440, 46, 'c-violet', 'Provider client', 'OpenAI, Azure OpenAI, Ollama, \u2026') +
      arrow(240, 276, 240, 298) +
      box('model', 120, 300, 240, 44, 'c-rose', 'The model', 'over HTTPS'),
    parts: {
      app: ['Your code', 'Your services depend on the <code>IChatClient</code> interface from <b>Microsoft.Extensions.AI</b>, not on one vendor\u2019s SDK. Tests can pass in a fake client.'],
      mw: ['Middleware', 'Helpers you stack with <code>AsBuilder()</code>: logging, caching of repeated questions, OpenTelemetry, and automatic function calling. Each wraps the next, like ASP.NET Core middleware.'],
      log: ['Logging', 'Records every request and response, so you can see what was actually sent.'],
      cache: ['Cache', 'Returns a stored answer when exactly the same messages are sent again: faster and free.'],
      fn: ['Function invocation', 'Runs the C# functions the model asks for and sends the results back (the last lesson of this level).'],
      prov: ['Provider client', 'Turns the common types into one provider\u2019s HTTP API. Switching provider changes one line of setup, not your business code.'],
      model: ['The model', 'Runs on the provider\u2019s servers (or your own machine with Ollama). It receives the messages, returns text, a finish reason and token counts.']
    },
    caption: 'Like ILogger for logging: one abstraction, many implementations. Tap a box to read what it does.'
  };

  DPS.registerPattern({
    id: 'ai-calling', section: 'ai', kind: 'lesson', category: 'Foundations', level: 1, circle: 0, minutes: 16,
    name: 'Calling a model from C#',
    tagline: 'A model call is a list of messages in, one message out. What to send, which options matter, what comes back, and how to show it as it is written.',
    lesson: {
      why: `<p>Level 0 explained what happens inside a model. From here on, the model is a <b>component</b> your C# code calls, like a database or a payment API. This lesson is the center of Level 1: every later pattern, prompts, structured output, tools, sends exactly these messages.</p>
<p>Four things to get right: <b>what you send</b> (messages with roles), <b>what you set</b> (options), <b>what you get back</b> (text, finish reason, token counts) and <b>how it reaches the user</b> (streaming).</p>`,
      before: ['ai-context', 'ai-sampling', 'ai-tokens'],
      concepts: [
        {
          title: 'Every call sends the whole conversation',
          picture: `<p>Imagine a help desk where a different person answers each time you write, and nobody keeps notes. To get a sensible reply, every note you hand over must repeat the whole story so far. That is exactly how a model call works.</p>`,
          guide: { see: 'On top, the chat as the customer sees it. Below, <b>what the app really sends</b> on each call: a list of messages, each with a <b>role</b>. The newest message is highlighted.', play: ['Press <b>Send next message</b> three times and watch the list grow: each call repeats every earlier question and answer.', 'Press <b>Start again</b>, turn off <b>Send the history</b>, and send the three messages again.', 'Look at the third answer: without the history, the model can\u2019t know the customer\u2019s name, because it was never sent on that call.'], keep: 'The model remembers nothing between calls. The \u201Cmemory\u201D of a chat is the list of messages your code keeps and sends again every time. That is also why long chats get slower and more expensive: the input grows on every call.' },
          see: { widget: 'chatcall' },
          name: `<p>A <dfn>chat message</dfn> has a <dfn>role</dfn> and content. Your code keeps the <dfn>chat history</dfn> (a <code>List&lt;ChatMessage&gt;</code>) and sends all of it on each call, because model calls are <dfn>stateless</dfn>. You met the limit on this list in the context window lesson: when it gets too long, old messages must be dropped or summarized.</p>`
        },
        {
          title: 'Three roles: director, customer, actor',
          picture: `<p>A play script has stage directions in italics (for the actors, never read aloud), the audience\u2019s questions, and the actor\u2019s lines. The model reads all three, but treats directions as the rules of the performance.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Role</th><th>Who writes it</th><th>Use it for</th></tr></thead><tbody>
<tr><td><code>system</code></td><td>you, the developer</td><td>Rules that hold for the whole chat: who the assistant is, tone, what it must never do, the answer format.</td></tr>
<tr><td><code>user</code></td><td>the person (or your code on their behalf)</td><td>The question or the data to work on.</td></tr>
<tr><td><code>assistant</code></td><td>the model</td><td>Its earlier answers, sent back as history. You can also write one yourself to show an example answer.</td></tr>
<tr><td><code>tool</code></td><td>your code</td><td>The result of a function the model asked for (the last lesson of this level).</td></tr>
</tbody></table></div>` },
          name: `<p>The <dfn>system message</dfn> (some providers call it <dfn>instructions</dfn> or the developer message) comes first and sets the rules. Models are trained to give it more weight than user messages, but not absolute weight: a clever user message can still push against it, which is why Level 4 covers <em>prompt injection</em>.</p>`
        },
        {
          title: 'Options, and what comes back',
          picture: `<p>Ordering a taxi, you choose the car size and set a price limit. When you arrive you get a receipt: the distance and the price, and whether you got all the way or the driver stopped at the limit.</p>`,
          guide: { see: 'A model\u2019s answer about returning a lamp, and the \u201Creceipt\u201D that comes with every response: why it stopped, how many tokens went in and out, and what that costs.', play: ['Drag <b>MaxOutputTokens</b> down to 20: the text stops mid-sentence and <code>FinishReason</code> becomes <b>Length</b>.', 'Drag it up until the reason turns to <b>Stop</b>: the model finished on its own.', 'Watch the cost line: output tokens cost more than input tokens, so long answers dominate the bill.'], keep: 'Always set a maximum, and always check <code>FinishReason</code>. \u201CLength\u201D means your user got half an answer. <code>Usage</code> tells you the tokens of every call: log it, because it is your bill.' },
          see: { widget: 'callopts' },
          name: `<p><dfn>ChatOptions</dfn> holds the settings of one call: <code>ModelId</code>, <code>Temperature</code> (from the sampling lesson), <code>MaxOutputTokens</code> and more. The <dfn>ChatResponse</dfn> holds the answer\u2019s messages and <code>Text</code>, the <dfn>finish reason</dfn> (<code>Stop</code>, <code>Length</code>, <code>ToolCalls</code>, <code>ContentFilter</code>) and the <dfn>usage</dfn> (input and output token counts).</p>`
        },
        {
          title: 'Streaming: show the answer as it is written',
          picture: `<p>A letter arrives all at once, after days. A phone call starts at once, and you hear each word as it is said. The total time can be the same; the phone call <em>feels</em> much faster.</p>`,
          guide: { see: 'The same answer, asked for in two ways. The text under the box gives the time until the first word appeared and until the end.', play: ['Press <b>Ask and wait</b>: nothing shows for several seconds, then the whole answer appears.', 'Press <b>Ask with streaming</b>: the first words appear after well under a second, and the rest flows in.', 'Compare the total times: they are about the same.'], keep: 'Models write one token at a time (the generation loop from Level 0). Streaming hands you each piece as soon as it exists. It doesn\u2019t make the model faster, but users see progress immediately. Use it for anything a person reads; skip it when your code needs the complete answer first.' },
          see: { widget: 'streamsim' },
          name: `<p><dfn>Streaming</dfn> returns the answer as a series of small <dfn>updates</dfn>. In C#, <code>GetStreamingResponseAsync</code> gives an <code>IAsyncEnumerable&lt;ChatResponseUpdate&gt;</code> you read with <code>await foreach</code>. The delay before the first piece is the <dfn>time to first token</dfn>, the number users notice most.</p>`
        },
        {
          title: 'One interface for every provider',
          picture: `<p>A travel adapter lets the same charger work in any country. Your phone doesn\u2019t care whose sockets are in the wall.</p>`,
          see: { figure: pipe },
          name: `<p><dfn>IChatClient</dfn>, from the <code>Microsoft.Extensions.AI</code> package, is .NET\u2019s common interface for chat models. Providers ship an implementation, and helpers such as logging, caching and function calling are added as <dfn>middleware</dfn> around it. Your business code depends on the interface, so it can be tested with a fake client and moved to another provider without rewrites.</p>`
        }
      ],
      hood: [
        {
          title: 'What actually goes over the wire',
          html: `<p>Under the C# types, a call is an HTTPS POST with a JSON body. Roughly, for most providers:</p>
<pre class="code">{
  "model": "gpt-4o-mini",
  "temperature": 0.2,
  "max_tokens": 200,
  "messages": [
    { "role": "system", "content": "You are the help desk of Northwind Shop." },
    { "role": "user", "content": "My lamp arrived broken. What can I do?" }
  ]
}</pre>
<p>The response carries the new message, a finish reason and a usage block with token counts. Field names differ between providers; <code>IChatClient</code> hides those differences.</p>`
        }
      ],
      dev: [
        'Register the client once, in dependency injection, and inject <code>IChatClient</code> where you need it. Keep API keys in user secrets or a key vault, never in code.',
        'Keep the history in your code (per user or per session) and trim it when it grows; the model keeps nothing.',
        'Set <code>MaxOutputTokens</code>, check <code>FinishReason</code>, and log <code>Usage</code> for every call.',
        'Calls fail: networks drop, providers rate-limit (HTTP 429). Use timeouts and retries with back-off, as for any remote service.'
      ],
      code: `using Microsoft.Extensions.AI;

// Any provider: here OpenAI (package Microsoft.Extensions.AI.OpenAI).
IChatClient client = new OpenAI.Chat.ChatClient("gpt-4o-mini", apiKey).AsIChatClient();

List<ChatMessage> history =
[
    new(ChatRole.System, "You are the help desk of Northwind Shop. Answer in one short sentence."),
    new(ChatRole.User, "My lamp arrived broken. What can I do?")
];

ChatOptions options = new() { Temperature = 0.2f, MaxOutputTokens = 200 };

ChatResponse response = await client.GetResponseAsync(history, options);
Console.WriteLine(response.Text);
Console.WriteLine($"Tokens in/out: {response.Usage?.InputTokenCount}/{response.Usage?.OutputTokenCount}");

if (response.FinishReason == ChatFinishReason.Length)
    Console.WriteLine("The answer was cut off.");

history.AddMessages(response);   // keep the answer, or the next call won't know it

// Streaming: print each piece as it arrives.
await foreach (ChatResponseUpdate update in client.GetStreamingResponseAsync(history))
    Console.Write(update.Text);`,
      codeNote: 'Compiled against Microsoft.Extensions.AI 11.1. Package and type names still move between versions; check the current docs when you start.',
      myths: [
        ['\u201CThe model remembers our earlier chat.\u201D', 'Only if your code sends it again. Chat apps feel continuous because the app resends the history on every call.'],
        ['\u201CStreaming makes the model faster.\u201D', 'It makes it <em>feel</em> faster. The total time is about the same; the first words just arrive much sooner.']
      ],
      keep: [
        'A call sends a list of messages with roles (system, user, assistant, tool) and gets one message back.',
        'Calls are stateless: your code keeps the history and sends it every time.',
        'Set MaxOutputTokens, check FinishReason (Length means cut off), and log Usage.',
        'Stream answers that people read; IChatClient lets you swap providers and add helpers without touching business code.'
      ],
      next: 'ai-prompting'
    },
    quiz: [
      { q: 'A user asks \u201Cwhat did I just say?\u201D and the model has no idea. Most likely cause?', options: ['The app didn\u2019t send the history', 'The model\u2019s memory is full', 'Temperature was set too low', 'The system message was too short'], answer: 0, explain: 'Model calls are stateless. If the earlier messages aren\u2019t in the request, the model never sees them.' },
      { q: 'Where do rules like \u201Calways answer in English\u201D belong?', options: ['In the system message', 'In every assistant message', 'In ChatOptions.ModelId', 'In the tool messages'], answer: 0, explain: 'The system message holds the rules for the whole conversation.' },
      { q: 'FinishReason is Length. What happened?', options: ['The answer hit the token limit', 'The model finished normally', 'The model asked for a tool', 'The history was too short'], answer: 0, explain: 'Length means MaxOutputTokens (or the context window) cut the answer off.' },
      { q: 'What does streaming improve?', options: ['How soon the first words appear', 'The total cost of the call', 'The accuracy of the answer', 'The size of the context window'], answer: 0, explain: 'Streaming shows tokens as they are generated; total time and cost stay about the same.' },
      { q: 'Why depend on IChatClient instead of one vendor\u2019s SDK?', options: ['To swap providers and test with fakes', 'Because it makes calls free', 'Because it adds memory to models', 'Because vendors require it'], answer: 0, explain: 'One abstraction means your business code doesn\u2019t change when the provider does, and tests can use a fake client.' },
      { q: 'Each message in a long chat makes calls slower and pricier. Why?', options: ['The whole history is sent every time', 'The model reads more slowly at night', 'Streaming switches itself off', 'Old messages are charged twice'], answer: 0, explain: 'Every call resends all earlier messages, so the input tokens keep growing.' }
    ]
  });
})();
