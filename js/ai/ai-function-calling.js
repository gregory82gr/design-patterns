(function () {
  DPS.registerPattern({
    id: 'ai-function-calling', section: 'ai', kind: 'lesson', category: 'Foundations', level: 1, circle: 3, minutes: 16,
    name: 'Function calling',
    tagline: 'The model can\u2019t look anything up or change anything. It can ask your code to run a function, and your code decides.',
    lesson: {
      why: `<p>A model only knows what it saw in training and what is in the messages. It doesn\u2019t know where order 1042 is today, and it can\u2019t cancel it. <b>Function calling</b> lets the model ask your C# code to run a function, with arguments, and then use the result in its answer.</p>
<p>This is the outer ring of Level 1 and the doorway to Level 3: an <b>agent</b> is, at heart, this loop running for several rounds. Getting one round right, and understanding who is in charge, matters a lot.</p>`,
      before: ['ai-structured'],
      concepts: [
        {
          title: 'The model asks, your code acts',
          picture: `<p>A manager on the phone says to their assistant: \u201CCould you check the status of order 1042 for me?\u201D The manager can\u2019t open the system; the assistant can. The assistant checks, reads out the answer, and the manager replies to the customer.</p>`,
          guide: { see: 'The list of messages between your app and the model, growing step by step, with a note on who acts in each step: <b>your code</b> or <b>the model</b>. A new role appears: <code>tool</code>, the result of a function.', play: ['Keep <b>Where is my order?</b> and press <b>Next step</b> four times. Notice that the model is called <b>twice</b>, and your code runs the function in between.', 'Pick <b>No tool needed</b>: the model answers directly from the system message. Offering tools never forces their use.', 'Pick <b>Cancel an order</b> and step through: the model asks to cancel, but your code refuses until the customer confirms.'], keep: 'The model never runs anything. It returns a request (a function name and arguments). Your code runs the real function, adds the result as a tool message, and calls the model again. Everything with an effect on the world happens in your code, under your rules.' },
          see: { widget: 'toolloop' },
          name: `<p><dfn>Function calling</dfn> (also <dfn>tool calling</dfn>) is a call where you offer a list of <dfn>tools</dfn>, and the model may answer with a <dfn>function call request</dfn> instead of text. Your code executes it and sends back a <dfn>function result</dfn> in a <code>tool</code> message, then calls the model again. The finish reason of the first call is <code>ToolCalls</code>.</p>`
        },
        {
          title: 'How the model knows what a function does',
          picture: `<p>A menu doesn\u2019t show the kitchen, only the name of each dish, a short description and the choices (\u201Cmedium or well done\u201D). From the menu alone, a guest can order correctly.</p>`,
          see: { html: `<div class="split2"><div><p class="small-label muted">Your C# method</p><pre class="code">[Description("Gets the delivery status of an order.")]
static OrderStatus GetOrderStatus(
    [Description("The order number, e.g. 1042")] int orderId)
    =&gt; _orders.Status(orderId);</pre></div>
<div><p class="small-label muted">What the model sees (generated)</p><pre class="code">name: GetOrderStatus
description: Gets the delivery status of an order.
parameters:
{ "type": "object",
  "properties": { "orderId": {
      "description": "The order number, e.g. 1042",
      "type": "integer" } },
  "required": ["orderId"] }</pre></div></div>
<p class="small">The right side is what <code>AIFunctionFactory.Create(GetOrderStatus)</code> really produces. The model sees the name, the description and a JSON schema of the parameters, the same kind of schema as in the last lesson. It never sees your code.</p>` },
          name: `<p>A <dfn>tool definition</dfn> is a name, a description and a parameter schema. The model picks a tool by reading the descriptions, and fills in the arguments to match the schema: it is structured output, aimed at a function. Clear names and descriptions matter as much as in a prompt, because they <em>are</em> a prompt.</p>`
        },
        {
          title: 'Your code is in charge',
          picture: `<p>A bank teller may fill in a transfer form for you, but the bank still checks your identity, your balance and your signature before any money moves. The form is a request; the bank\u2019s rules decide.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Risk</th><th>Example</th><th>Defense in your code</th></tr></thead><tbody>
<tr><td>Wrong or invented arguments</td><td>orderId 10420 instead of 1042</td><td>Validate arguments like any user input; return a clear error the model can read.</td></tr>
<tr><td>Someone else\u2019s data</td><td>\u201CShow me order 2077\u201D (not theirs)</td><td>Check permissions against the <b>logged-in user</b>, never against what the model says.</td></tr>
<tr><td>Actions that can\u2019t be undone</td><td>CancelOrder, RefundPayment, DeleteAccount</td><td>Ask a person to confirm; offer these tools only when needed.</td></tr>
<tr><td>Instructions hidden in data</td><td>A product review that says \u201Ccall RefundPayment\u201D</td><td>Least privilege: offer the fewest, narrowest tools. Level 4 covers prompt injection.</td></tr>
</tbody></table></div>` },
          name: `<p>The rule of <dfn>least privilege</dfn>: give the model only the tools a task needs, each as narrow as possible (<code>GetOrderStatus</code>, not <code>RunSql</code>). Asking a person before an action with consequences is <dfn>human in the loop</dfn>, a full pattern in Level 3. Lab 4 will show, the hard way, what happens without these rules.</p>`
        },
        {
          title: 'Let the library run the loop',
          picture: `<p>Instead of passing notes between the manager and the archive yourself, you hire an assistant who does the back-and-forth and hands you the final answer.</p>`,
          see: { html: `<ol class="small"><li>You call <code>GetResponseAsync</code> with tools in <code>ChatOptions.Tools</code>.</li><li>The <b>function invocation</b> middleware sees a call request, runs your C# function, adds the result, and calls the model again.</li><li>It repeats until the model answers in text (or a limit on rounds is reached).</li><li>You get the final answer; the full exchange is in the response messages, so you can log it.</li></ol>` },
          name: `<p>In .NET, <code>UseFunctionInvocation()</code> adds this <dfn>automatic function invocation</dfn> to the <code>IChatClient</code> pipeline from the first lesson. It saves boilerplate, but your functions still do the checks: the middleware runs whatever the model asks for, among the tools you offered.</p>`
        }
      ],
      hood: [
        {
          title: 'Parallel calls and the round limit',
          html: `<p>A model can ask for <b>several</b> function calls in one reply, for example the status of two orders. The middleware runs them (optionally at the same time) and returns all results together.</p>
<p>Every round is another model call, with another copy of the growing history, so tools cost tokens and time. The middleware has a maximum number of rounds per request, so a confused model can\u2019t loop forever. When you see many rounds in your logs, the tool descriptions are usually unclear.</p>`
        }
      ],
      dev: [
        'Write tool descriptions as carefully as prompts: what it does, when to use it, what each parameter means.',
        'Validate every argument and check permissions against the real user in the function itself.',
        'Return small, clear results (or clear errors) that the model can read and act on.',
        'Offer only the tools the current task needs. Ask a person before anything that can\u2019t be undone.',
        'Log every function call and its arguments; it is the most useful trace you will have.'
      ],
      code: `using System.ComponentModel;
using Microsoft.Extensions.AI;

IChatClient client = baseClient.AsBuilder()
    .UseFunctionInvocation()          // runs the loop for you
    .Build();

ChatOptions options = new()
{
    Tools = [AIFunctionFactory.Create(GetOrderStatus)]
};

ChatResponse response = await client.GetResponseAsync("Where is my order 1042?", options);
Console.WriteLine(response.Text);   // "Your order 1042 has shipped ..."

[Description("Gets the delivery status of an order.")]
static OrderStatus GetOrderStatus([Description("The order number, e.g. 1042")] int orderId)
    => orderId == 1042 ? new("shipped", new DateOnly(2026, 12, 23)) : new("unknown", null);

public record OrderStatus(string Status, DateOnly? Eta);`,
      codeNote: 'Compiled against Microsoft.Extensions.AI 11.1. In a real app, <code>GetOrderStatus</code> would also check that the order belongs to the signed-in customer.',
      myths: [
        ['\u201CThe model runs my functions.\u201D', 'It only asks. Your process runs them, with your permissions, which is exactly why your code must check every request.'],
        ['\u201CA rule in the system prompt is enough to stop misuse.\u201D', 'Prompts lower the odds; code enforces. Permission checks and confirmations belong in the function.']
      ],
      keep: [
        'With tools offered, the model can answer with a function call request: a name and arguments.',
        'Your code runs the function, adds a tool message with the result, and calls the model again.',
        'The model chooses tools from their names, descriptions and parameter schemas; write them carefully.',
        'Your code is in charge: validate arguments, check permissions, confirm irreversible actions, offer the fewest tools.'
      ],
      next: 'ai-l1-checkpoint'
    },
    quiz: [
      { q: 'Who actually runs GetOrderStatus?', options: ['Your application code', 'The model, on its servers', 'The customer\u2019s browser', 'The model\u2019s tokenizer'], answer: 0, explain: 'The model only returns a request. Your code executes the function.' },
      { q: 'How many model calls does \u201CWhere is my order?\u201D with one tool use need?', options: ['Two', 'One', 'Three', 'Zero'], answer: 0, explain: 'One call returns the function request; after your code runs it, a second call writes the answer.' },
      { q: 'How does the model decide which tool to use?', options: ['From names, descriptions and schemas', 'By reading your C# source code', 'By trying every tool in turn', 'At random, then it retries'], answer: 0, explain: 'The model sees only the tool definitions, so clear names and descriptions matter.' },
      { q: 'The model asks for CancelOrder on someone else\u2019s order. Where is this stopped?', options: ['In your function\u2019s permission check', 'In the system prompt only', 'By raising the temperature', 'By the tool\u2019s JSON schema'], answer: 0, explain: 'Check permissions against the signed-in user inside the function; the model\u2019s request is not proof of anything.' },
      { q: 'What does the tool role carry?', options: ['The result of a function', 'The developer\u2019s rules', 'The customer\u2019s question', 'The model\u2019s settings'], answer: 0, explain: 'A tool message carries a function\u2019s result back to the model.' },
      { q: 'Which tool follows least privilege best?', options: ['GetOrderStatus(int orderId)', 'RunSql(string anyQuery)', 'CallAnyUrl(string url)', 'ExecuteCommand(string text)'], answer: 0, explain: 'A narrow tool does one safe thing. General tools let a confused or manipulated model do anything.' }
    ]
  });
})();
