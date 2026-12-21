# Sprint 2: Fields, not prose

> Ask for JSON with a schema, validate it in code, retry once, and hand over to a person when it still fails.

Difficulty 7/10 · 3–4 hours · Practices: ai-structured, ai-prompting, ai-guardrails

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/assistant-2

## Ticket LUM-114 — Sort the inbox for us

_From: Elena, head of support_

Our help-desk screen has three things for every email: a category (Order, Returns, Warranty, Billing or Other), a draft answer, and a “needs a person” flag. Today we fill them in by hand, two hundred times a day.

Can the assistant fill them in? We tried in the playground and the model sometimes answered with a nice paragraph instead, or invented a category called “Complaint”. The screen crashed both times.

And one rule from finance: **anything about money is answered by a person**, whatever the bot thinks.

## Acceptance criteria

- [ ] A JSON reply becomes a `Triage` record with a category, an answer and a flag.
- [ ] The model is asked for JSON that matches a schema (the response format carries the schema).
- [ ] Prose, or JSON that does not parse, gets exactly one retry, with a message that says what was wrong.
- [ ] After two bad replies, the email goes to a person with a polite hand-over answer.
- [ ] An unknown category or an empty answer counts as a bad reply.
- [ ] Billing questions always need a person, even if the model says they do not.
- [ ] The triage prompt keeps the rules and the delimiters from sprint 1.

## Constraints

- Use the structured output support of Microsoft.Extensions.AI (`GetResponseAsync<T>`), not your own JSON prompt and parser.
- No more than two calls per email: each one costs money.

## How to work

```bash
cd starter
dotnet test Lumen.Tests   # regression suite: green now, must stay green
dotnet test Lumen.Spec    # this sprint's spec: red until you are done
```

No API key is needed: every test uses `FakeChatClient`, a model you script, from `TestDoubles.cs`.

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
