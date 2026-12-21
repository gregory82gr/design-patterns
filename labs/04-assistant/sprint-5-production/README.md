# Sprint 5: Measure, limit, watch

> A golden set checked in CI, a daily token budget per customer, a trace for every call, and a guard on what goes out.

Difficulty 10/10 · 6–7 hours · Practices: ai-evaluation, ai-cost, ai-tracing, ai-security, decorator

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/assistant-5

## Ticket LUM-140 — Before we launch: numbers, limits, and eyes

_From: Kostas, CTO_

The assistant is good. Before it goes live for every customer, I need four things:

1. **Numbers.** Elena has a list of real questions with the facts each answer must contain. Run them on every build, and fail the build if the assistant gets worse than the last accepted run.

2. **A limit.** Last month a script hit our demo bot ten thousand times in one night. Give every customer a daily token budget. Over it, answer politely without calling the model.

3. **Eyes.** Every model call should leave a trace with its token counts and duration, in OpenTelemetry like the rest of our services. No customer text in the traces.

4. **An output check.** Anna found one more trick: a hidden instruction makes the model write an image link whose address contains the customer’s data. The chat window loads the image, and the data is gone. Make sure no reply can do that.

## Acceptance criteria

- [ ] The golden set passes completely with a faithful model.
- [ ] A wrong fact fails its case, with a reason that names what is missing or forbidden.
- [ ] The gate fails when the pass rate drops below the baseline, and allows a tolerance if one is set.
- [ ] Calls go through under the budget and are counted; over the budget the model is not called at all.
- [ ] The budget is per customer, and starts again the next day.
- [ ] Every model call leaves a span with input and output token counts, and without the customer’s text.
- [ ] Replies lose images and links to unknown sites; links to Lumen’s own site stay.
- [ ] The agent’s replies go through the same guard.

## Constraints

- The budget and the tracing are decorators around `IChatClient`; the assistant and the agent do not change.
- Time comes from `TimeProvider`: no test waits for a real day.

## How to work

```bash
cd starter
dotnet test Lumen.Tests   # regression suite: green now, must stay green
dotnet test Lumen.Spec    # this sprint's spec: red until you are done
```

No API key is needed: every test uses `FakeChatClient`, a model you script, from `TestDoubles.cs`.

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
