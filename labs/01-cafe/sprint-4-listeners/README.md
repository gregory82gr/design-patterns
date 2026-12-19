# Sprint 4: Everybody wants to know

> The till announces orders; the kitchen, email, loyalty and display listen, and one broken listener breaks nothing.

Difficulty 5/10 · 4–5 hours · Practices: observer, srp, dip

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/cafe-4

## Ticket BB-142 — Kitchen screen, loyalty app, customer display, and the email outage

_From: Maria, owner_

We bought a kitchen screen, signed up for a loyalty app and put a display above the counter. All three need to know about each order:

- **Kitchen**: one ticket per food line, like “#17: 2 x Muffin”. No drinks.

- **Loyalty**: 1 point per whole euro of the total, per email address.

- **Display**: “Order #17 is being prepared”.

- **Email receipts** as before, but the subject should have the order number.

Last Saturday the email server was down and **the till refused to sell anything** for an hour. That must never happen again. If email (or anything else) fails, sell the coffee and write a warning in the order log.

## Acceptance criteria

- [ ] Orders get numbers 1, 2, 3... per till.
- [ ] The kitchen gets one ticket per food line, and only food.
- [ ] An email receipt is sent only when an address is given.
- [ ] Loyalty gives one point per whole euro.
- [ ] A listener that throws does not stop the sale or the other listeners; a WARN line is written to the order log.
- [ ] Listeners are notified only after the order has been recorded.
- [ ] An invalid order notifies nobody.
- [ ] The static `Log` field no longer exists.

## Constraints

- The till must not reference `KitchenScreen`, `LoyaltyProgram` or any other concrete listener.
- Adding a fifth listener next month must not change `OrderProcessor`.

## How to work

```bash
cd starter
dotnet test Cafe.Tests   # regression suite: green now, must stay green
dotnet test Cafe.Spec    # this sprint's spec: red until you are done
```

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
