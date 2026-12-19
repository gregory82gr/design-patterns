# Sprint 1: Make it testable

> You cannot refactor what you cannot test. Pull the hidden dependencies out of the god class.

Difficulty 2/10 · 3–4 hours · Practices: srp, dip

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/cafe-1

## Ticket BB-101 — Students say happy hour is broken. Is it?

_From: Maria, owner_

Hi! Three students complained yesterday that they didn’t get the happy hour discount at 16:10. Nikos says the till is right. I don’t know who to believe.

Can you make sure happy hour works (20% off drinks from 15:00 to 16:59) and that it is _checked automatically_, so this never becomes an argument again? Also the accountant says the `orders.log` file keeps appearing in weird folders.

Please don’t change anything customers see. The receipts must stay exactly the same.

## Acceptance criteria

- [ ] Happy hour takes 20% off drink lines from 15:00 up to, not including, 17:00.
- [ ] Food is never discounted by happy hour.
- [ ] The till can be given a clock, so tests can choose the time.
- [ ] Each order is written to an order log that tests can replace with an in-memory one.
- [ ] Parsing, pricing, discount calculation and receipt formatting can each be tested on their own.
- [ ] Every characterization test stays green: receipts are byte-for-byte the same.

## Constraints

- `new OrderProcessor()` must keep working exactly as before (production code calls it).
- Do not touch the kitchen and email code yet (that is sprint 4).
- No mocking library. Write the two fakes by hand; they are five lines each.

## How to work

```bash
cd starter
dotnet test Cafe.Tests   # regression suite: green now, must stay green
dotnet test Cafe.Spec    # this sprint's spec: red until you are done
```

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
