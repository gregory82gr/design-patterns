# Sprint 3: Answer from our policies

> Chunk the policy pages, search them with embeddings, ground every answer in numbered sources, and check the citations.

Difficulty 8/10 · 5–6 hours · Practices: ai-rag, ai-chunking, ai-vector-search, ai-guardrails, ai-hallucination

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/assistant-3

## Ticket LUM-120 — The bot invented a “60-day return window”

_From: Elena, head of support_

A customer returned a lamp after 50 days because the bot told her she had 60. Our policy says 45 days for lamps. She was polite about it; the next one may not be.

I checked a few more answers. The bot knows what a typical shop does, not what **we** do. It also answered a question about the capital of France, which is charming and not its job.

Our policies are on four pages: Returns, Warranty, Shipping, Payments. The bot should answer from those, say where the answer came from, and say “I’m not sure” when they do not cover the question.

## Acceptance criteria

- [ ] The policy text is cut into one chunk per heading.
- [ ] Search returns the closest chunks first and drops chunks below a minimum score.
- [ ] Each chunk is embedded once, when it is added, not on every question.
- [ ] The prompt holds numbered sources inside `<sources>` tags, before the question, and asks for citations.
- [ ] A question no source covers gets “I’m not sure”, and the model is not even called.
- [ ] An answer with no citation, or with a citation of a source that was not given, is replaced by “I’m not sure”.
- [ ] Policy text cannot close the sources block. Without an index, the assistant works as before.

## Constraints

- Depend on `IEmbeddingGenerator<string, Embedding<float>>`; the tests use a fake embedder.
- An in-memory index is enough: four pages do not need a vector database.

## How to work

```bash
cd starter
dotnet test Lumen.Tests   # regression suite: green now, must stay green
dotnet test Lumen.Spec    # this sprint's spec: red until you are done
```

No API key is needed: every test uses `FakeChatClient`, a model you script, from `TestDoubles.cs`.

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
