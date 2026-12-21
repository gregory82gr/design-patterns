# Project 4: Lumen support assistant (advanced, AI)

Lumen is a small online shop for lamps. Its support team answers about two hundred emails a day, and most of them ask the same things: where is my order, can I return this, is it under warranty. During a hackathon, a developer wrote a chatbot for the website in one afternoon. It calls a language model with one long string, and it works well enough that customers like it.

Over five sprints you take a hackathon chatbot to production: a prompt you can test, structured output, answers grounded in the shop's own policies (RAG), an agent that acts on orders without being talked into harm, and evaluations, a token budget, traces and an output guard.

| Sprint | Ticket | Practices (AI Patterns lessons) | Difficulty |
| --- | --- | --- | --- |
| [1 A prompt you can test](sprint-1-testable-prompt) | The bot promised a customer a refund. And cut another answer in half. | ai-calling, ai-prompting, adapter, dip | 6/10 |
| [2 Fields, not prose](sprint-2-structured) | Sort the inbox for us | ai-structured, ai-prompting, ai-guardrails | 7/10 |
| [3 Answer from our policies](sprint-3-rag) | The bot invented a “60-day return window” | ai-rag, ai-chunking, ai-vector-search, ai-guardrails, ai-hallucination | 8/10 |
| [4 An agent that can’t be talked into harm](sprint-4-agent) | Let it act on orders. Then read the security review. | ai-function-calling, ai-tool-use, ai-react, ai-hitl, ai-agentic-rag, ai-security | 9/10 |
| [5 Measure, limit, watch](sprint-5-production) | Before we launch: numbers, limits, and eyes | ai-evaluation, ai-cost, ai-tracing, ai-security, decorator | 10/10 |

Every test uses a fake model (`FakeChatClient`) and a fake embedder, so no API key or network is needed and every run gives the same result. The code uses [Microsoft.Extensions.AI](https://learn.microsoft.com/dotnet/ai/microsoft-extensions-ai) 11.1. By sprint 5, `Lumen.Tests` and `Lumen.Spec` hold about 60 tests.

Full sprints with diagnosis, design diagrams, hints and code review: https://gregory82gr.github.io/design-patterns/#/labs/lab-assistant
