# Sprint 3: Split reads from writes

> Commands change aggregates; queries read views built from domain events. CQRS without a second database.

Difficulty 8/10 · 5–6 hours · Practices: cqrs, observer, repository

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/shop-3

## Ticket NW-130 — Sales report and revenue per day

_From: Sofia, finance_

I need two numbers every morning: the best-selling products (quantity sold, cancellations subtracted) and the revenue per day. A cancellation must reduce the revenue of the day the order was **placed**, not the day it was cancelled, or my daily totals never match the bank.

Jonas adds: “The order history page loads every order through the write model and formats it each time. Also, last Tuesday the email server was down and that made _placing orders_ fail. Emails must never break anything else.”

## Acceptance criteria

- [ ] Order summary and history are answered from a read model, without loading aggregates.
- [ ] Query classes do not depend on the unit of work or repositories.
- [ ] A view can be built from events alone, without the write side.
- [ ] Top products count quantities sold minus cancellations; revenue is booked on the day the order was placed, and a cancellation refunds that day.
- [ ] A failing event handler (email) does not stop other handlers (read models); its error is recorded.
- [ ] A rejected order never appears on the read side.

## How to work

```bash
cd starter
dotnet test Northwind.Tests   # regression suite: green now, must stay green
dotnet test Northwind.Spec    # this sprint's spec: red until you are done
```

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
