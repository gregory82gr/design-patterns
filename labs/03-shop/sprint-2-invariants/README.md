# Sprint 2: Protect the invariants

> An order aggregate that cannot be put in an invalid state, and a unit of work that saves all or nothing.

Difficulty 8/10 · 6 hours · Practices: repository, clean, observer

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/shop-2

## Ticket NW-117 — Stock is wrong again, and a customer got two cancellation emails

_From: Jonas, operations_

Two incidents this week:

- A customer ordered a keyboard and nine monitors. We have three monitors. The order failed, correctly, but the keyboard is gone from stock. This is the “known bug”. It is not funny anymore.

- Two of my colleagues cancelled the same order at the same moment from the admin tool. Both succeeded. The stock was returned twice and the customer got two emails.

Also, marketing wants a limit: at most 10 of one product per order. And please, no more “Thank you for your order” emails for orders that were never saved.

## Acceptance criteria

- [ ] An order cannot be created with an invalid email, no lines, a non-positive quantity, or more than 10 of one product.
- [ ] The status and total cannot be set from outside; the only ways to create an order are placing it and restoring it from storage.
- [ ] A failed order changes nothing: no stock taken, no order saved, no email.
- [ ] Changes that are not committed are discarded.
- [ ] Two units of work that change the same product or order: the second commit fails with a concurrency error.
- [ ] Emails are sent only after the order is saved, from domain events.
- [ ] The known-bug characterization test is replaced by one that pins the fixed behavior.

## How to work

```bash
cd starter
dotnet test Northwind.Tests   # regression suite: green now, must stay green
dotnet test Northwind.Spec    # this sprint's spec: red until you are done
```

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
