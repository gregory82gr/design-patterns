(function () {
  DPS.registerPattern({
    id: 'ai-structured', section: 'ai', kind: 'lesson', category: 'LLM pattern', level: 1, circle: 2, minutes: 15,
    name: 'Structured output',
    tagline: 'Make the model fill in a C# type instead of writing prose, then check what it filled in.',
    lesson: {
      why: `<p>Code can\u2019t read prose reliably. If your support system must route each email to the right team, you need a <b>category</b>, an <b>urgent</b> flag and a short <b>summary</b>, as values in a C# object, every single time.</p>
<p>Structured output is the pattern that gets you there. It is also the bridge to the rest of the course: function calling (next lesson), RAG and agents all depend on the model returning data your code can trust.</p>`,
      before: ['ai-prompting'],
      concepts: [
        {
          title: 'From prose to a form with boxes',
          picture: `<p>A letter of complaint has to be read by a person. A complaint form with boxes (category, urgent yes/no, short description) can be sorted by a machine. Structured output turns the model\u2019s letter into a form.</p>`,
          guide: { see: 'Four support emails and what the model returns for each, under three ways of asking. Your C# tries to turn each answer into a <code>Ticket</code> object. Green means it worked, red means an exception, amber means it parsed but holds a value your code doesn\u2019t know.', play: ['Start with <b>Just ask</b>: sensible sentences, but 0 of 4 can be parsed.', 'Pick <b>\u201CAnswer in JSON\u201D in the prompt</b>: better, but look at the failures: JSON wrapped in chat text, \u201Cno\u201D instead of <code>false</code>, and a made-up category \u201CLogin\u201D.', 'Pick <b>Structured output (schema)</b>: the provider forces the answer to match the schema, and all four become tickets.'], keep: 'Asking for JSON in words helps but is not a guarantee: you get extra text, wrong types and invented values. Giving the provider a schema makes the shape reliable. The values still need checking, because a perfectly shaped answer can still be wrong.' },
          see: { widget: 'parsebench' },
          name: `<p><dfn>Structured output</dfn> means asking the model for data in a fixed shape, usually <dfn>JSON</dfn>, and turning it into a typed object. The weak version is \u201Canswer in JSON\u201D in the prompt (<dfn>JSON mode</dfn> guarantees only valid JSON). The strong version sends a <dfn>JSON schema</dfn> that the provider enforces while the model writes.</p>`
        },
        {
          title: 'Your C# type is the contract',
          picture: `<p>A printed form decides what can be written: a box for a date only fits a date, a row of tick boxes only allows the listed choices. Designing the form is half the work.</p>`,
          see: { html: `<div class="split2"><div><p class="small-label muted">Your C# type</p><pre class="code">public enum Category { Billing, Technical, Shipping, Other }

public record Ticket(
    [property: Description("What the email is about")]
    Category Category,
    [property: Description("True only if the customer can't use the service at all")]
    bool Urgent,
    [property: Description("One sentence, in English")]
    string Summary);</pre></div>
<div><p class="small-label muted">The schema sent to the provider (generated)</p><pre class="code">{ "type": "object",
  "properties": {
    "category": { "type": "string",
      "enum": ["Billing","Technical","Shipping","Other"],
      "description": "What the email is about" },
    "urgent":  { "type": "boolean", "description": "True only if \u2026" },
    "summary": { "type": "string", "description": "One sentence, in English" } },
  "required": ["category","urgent","summary"] }</pre></div></div>
<p class="small">The schema on the right is what <code>AIJsonUtilities.CreateJsonSchema(typeof(Ticket))</code> really produces. The enum becomes a closed list, so \u201CLogin\u201D can no longer appear; the descriptions become instructions for each field.</p>` },
          name: `<p>In .NET, <code>GetResponseAsync&lt;Ticket&gt;()</code> generates the schema from your type, sends it, and deserializes the answer into a <code>ChatResponse&lt;Ticket&gt;</code>. Enums give closed lists, <code>bool</code> and numbers give real types, and <code>[Description]</code> attributes tell the model what each field means. Your type is the <dfn>output contract</dfn>.</p>`
        },
        {
          title: 'Well formed is not the same as correct',
          picture: `<p>A form can be filled in perfectly, every box in the right format, and still say the wrong thing. The clerk still checks that the order number exists before acting on it.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>The schema guarantees</th><th>Your code must still check</th></tr></thead><tbody>
<tr><td>valid JSON, the right fields, the right types</td><td>that the values make sense (an order id that exists, a date in the future)</td></tr>
<tr><td>a category from the list</td><td>that it is the <em>right</em> category; spot-check with test emails</td></tr>
<tr><td>\u2014</td><td>that the call succeeded at all: use <code>TryGetResult</code> and handle failure</td></tr>
<tr><td>\u2014</td><td>business rules: \u201Curgent\u201D may page an engineer at night, so maybe require a second signal</td></tr>
</tbody></table></div>` },
          name: `<p>Treat model output like <b>user input</b>: <dfn>validate</dfn> it before acting on it. Check ranges, look up ids, apply business rules, and have a fallback (a human queue, a retry, a safe default) for answers that fail. Structured output removes parsing errors, not judgment errors.</p>`
        },
        {
          title: 'Design schemas for a model, not just for a database',
          picture: `<p>A good form has a box for \u201CDon\u2019t know\u201D, so people don\u2019t invent an answer just to fill the box. Models are the same: give them an honest way out.</p>`,
          see: { html: `<ul class="small">
<li><b>Add an escape value.</b> An <code>Other</code> category, or a nullable field, beats a confident wrong guess.</li>
<li><b>Keep it flat and small.</b> Fewer, clearly named fields are filled more reliably than deep nested objects.</li>
<li><b>Describe every field</b> with <code>[Description]</code>, including units and language (\u201Cin euros\u201D, \u201Cin English\u201D).</li>
<li><b>Put a reasoning field first</b> if you want the model to think before deciding: fields are written in order, so a <code>Reason</code> written before <code>Category</code> works like the step-by-step prompting from the last lesson.</li>
</ul>` },
          name: `<p>These are <dfn>schema design</dfn> choices, and they change accuracy as much as the prompt does. Not every model or provider supports every schema feature; when one doesn\u2019t, the library falls back to describing the schema in the prompt, which is less strict. Test with the model you will ship.</p>`
        }
      ],
      hood: [
        {
          title: 'How a provider can force the shape',
          html: `<p>Remember from Level 0 that the model picks each token from a list of probabilities. With a schema, the provider removes every token that would break it <em>before</em> the pick. After <code>"urgent": </code> only <code>true</code> or <code>false</code> are allowed, so \u201Cno\u201D can\u2019t be chosen. This is called <b>constrained decoding</b>.</p>
<p>It explains both the strength and the limit: the shape is guaranteed, but within the allowed tokens the model still picks what seems most likely, which can be wrong.</p>`
        }
      ],
      dev: [
        'Prefer <code>GetResponseAsync&lt;T&gt;</code> over parsing text yourself. Use <code>TryGetResult</code> so a failed answer is a normal code path, not an exception at 3 a.m.',
        'Use enums for any closed set of values, and give them an <code>Other</code> or <code>Unknown</code> member.',
        'Validate values against your own data and rules before acting on them.',
        'Keep the schema small, and version it with the prompt: changing either can change results.'
      ],
      code: `using System.ComponentModel;
using Microsoft.Extensions.AI;

ChatResponse<Ticket> response = await client.GetResponseAsync<Ticket>(
    $"Sort this support email into a ticket:\\n<email>{email}</email>");

if (response.TryGetResult(out Ticket? ticket) && ticket is not null)
    Route(ticket);                       // your code, with your checks
else
    SendToHumanQueue(email);             // a safe fallback

public enum Category { Billing, Technical, Shipping, Other }

public record Ticket(
    [property: Description("What the email is about")] Category Category,
    [property: Description("True only if the customer can't use the service at all")] bool Urgent,
    [property: Description("One sentence, in English")] string Summary);`,
      codeNote: '<code>Route</code> and <code>SendToHumanQueue</code> stand for your own code. Compiled against Microsoft.Extensions.AI 11.1.',
      myths: [
        ['\u201CWith a schema, the answer is correct.\u201D', 'With a schema, the answer is well formed. Whether the category is right is a separate question your tests and checks must answer.'],
        ['\u201CI can just use a regex on the text.\u201D', 'Until the model adds a friendly sentence, a code fence or a different word order. A schema is far more robust than scraping prose.']
      ],
      keep: [
        'Code needs data, not prose: ask for a fixed shape and get a typed object back.',
        '\u201CAnswer in JSON\u201D in the prompt is weak; a schema enforced by the provider is strong.',
        'Your C# type is the contract: enums for closed lists, [Description] for meaning, an escape value for \u201Cdon\u2019t know\u201D.',
        'Well formed is not correct: validate values and keep a fallback.'
      ],
      next: 'ai-function-calling'
    },
    quiz: [
      { q: 'The prompt says \u201Canswer in JSON\u201D. Which failure can still happen?', options: ['Chat text around the JSON', 'The model refuses to read it', 'The answer is always empty', 'The JSON is sent twice'], answer: 0, explain: 'Without an enforced schema, models sometimes wrap JSON in text or code fences, or use the wrong types.' },
      { q: 'How do you stop the model from inventing a category like \u201CLogin\u201D?', options: ['Use an enum in the schema', 'Raise the temperature', 'Ask more politely', 'Remove the description'], answer: 0, explain: 'An enum becomes a closed list in the schema, and the provider only allows those values.' },
      { q: 'The schema is enforced and the ticket parses. What is still not guaranteed?', options: ['That the values are right', 'That the JSON is valid', 'That the fields exist', 'That urgent is a boolean'], answer: 0, explain: 'The schema guarantees the shape, not the judgment. Validate values and test accuracy.' },
      { q: 'Why add an Other value to the Category enum?', options: ['To allow an honest \u201Cnone of these\u201D', 'To make the schema longer', 'Because enums need four values', 'To switch off validation'], answer: 0, explain: 'Without an escape value the model must force every email into a category, even when none fits.' },
      { q: 'What does TryGetResult let your code do?', options: ['Handle a failed answer calmly', 'Retry the call for free', 'Skip the schema entirely', 'Make the model more accurate'], answer: 0, explain: 'It returns false instead of throwing, so a bad answer goes down a normal fallback path.' },
      { q: 'What do [Description] attributes on your record do?', options: ['Tell the model what each field means', 'Mark the fields as required', 'Encrypt the values before sending', 'Hide the fields from the model'], answer: 0, explain: 'Descriptions are copied into the schema and act as instructions for each field.' }
    ]
  });
})();
