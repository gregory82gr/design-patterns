# Sprint 6: When payment is down

> Retries with backoff, a circuit breaker, idempotent charges and refunds that are never lost, all tested with a fake clock.

Difficulty 10/10 · 6–7 hours · Practices: retry, circuit-breaker, timeout, decorator, bulkhead

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/shop-6

## Ticket NW-190 — Post-mortem: Friday night, payment provider outage

_From: Jonas, operations_

Timeline of Friday night:

- 21:40 The provider starts timing out on some calls. Every timeout rejects an order that would have worked a second later.

- 22:05 The provider is fully down. Every checkout waits for a timeout before failing. The Payments service is busy waiting on dead calls.

- 22:30 Someone adds a retry loop as a hotfix. Three customers are charged twice: the provider charged them, then timed out on the answer, and we tried again.

- 23:10 The provider is back. Two refunds requested during the outage were never made.

Fix all four. Sofia will review the money part personally.

## Acceptance criteria

- [ ] Transient failures are retried up to 3 times with backoff of 200, 400 and 800 ms; permanent failures are not retried.
- [ ] After 3 failures in a row the circuit opens and calls fail at once, without reaching the provider; after 30 seconds one trial call decides whether it closes or opens again. A success resets the count.
- [ ] A flaky provider (two failures, then success) leads to a confirmed order.
- [ ] A timeout after the card was charged does not charge it twice.
- [ ] When the provider is down, orders are rejected quickly with “Payment provider unavailable, please try again later” and release their stock; later orders do not even call the provider.
- [ ] When the provider recovers, the shop recovers without a restart.
- [ ] A refund that fails is kept and retried until it succeeds.

## Constraints

- The resilience policies live in their own project with no Northwind dependencies (it could be a NuGet package).
- Waiting and time are injected: tests never sleep for real.

## How to work

```bash
cd starter
dotnet test Northwind.Tests   # regression suite: green now, must stay green
dotnet test Northwind.Spec    # this sprint's spec: red until you are done
```

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
