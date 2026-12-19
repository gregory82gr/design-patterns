# Project 3: Northwind e-shop to microservices (advanced)

Northwind Lite is a whole shop in one static class. Over six sprints you give it a clean architecture and a real domain model, split reads from writes, and then move stock and payments into separate services that talk only through a message broker that can be down or deliver twice. The spec tests check behavior at the boundary, plus architecture tests that fail on a wrong project reference.

| Sprint | Ticket | Focus | Difficulty |
| --- | --- | --- | --- |
| [1 Draw the boundaries](sprint-1-boundaries) | Four projects, replaceable clock and email | Clean Architecture, ports and adapters, architecture tests | 7/10 |
| [2 Protect the invariants](sprint-2-invariants) | Partial stock bug, double cancellation | Aggregate, unit of work, optimistic concurrency, domain events | 8/10 |
| [3 Split reads from writes](sprint-3-cqrs) | Sales report, revenue per day, emails that break checkout | CQRS, projections, isolated event handlers | 8/10 |
| [4 Two services, no lost messages](sprint-4-outbox) | Inventory becomes a service | Transactional outbox, inbox / idempotent consumer, eventual consistency | 9/10 |
| [5 A distributed checkout](sprint-5-saga) | Card payments, timeouts, refunds | Orchestrated saga, compensation, persisted state machine | 10/10 |
| [6 When payment is down](sprint-6-resilience) | Post-mortem of a provider outage | Retry with backoff, circuit breaker, idempotency, decorator | 10/10 |

From sprint 4 on, some older tests change on purpose because the system becomes asynchronous: each changed test says why in a comment. By sprint 6, `Northwind.Tests` and `Northwind.Spec` hold 70 tests, and none of them waits for real time.

Full sprints with diagnosis, design diagrams, hints and code review: https://gregory82gr.github.io/design-patterns/#/labs/lab-shop
