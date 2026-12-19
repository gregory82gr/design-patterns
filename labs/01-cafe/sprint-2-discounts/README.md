# Sprint 2: Discounts keep changing

> Turn each discount into a strategy, so a new promotion is a new class and nothing else.

Difficulty 3/10 · 3 hours · Practices: strategy, ocp

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/cafe-2

## Ticket BB-117 — Tuesday latte deal + no more double discounts

_From: Maria, owner_

Two things from the marketing meeting.

**1. Tuesday latte deal.** On Tuesdays, lattes are 2-for-1: for every two lattes, the cheaper one is free. Five lattes means two free. Oat milk and extras count, so with a plain latte and an oat latte the plain one is free.

**2. No stacking.** Students at happy hour were getting 20% off drinks _and_ 10% off everything. From now on the customer gets the **single best** discount, and the receipt shows only that one.

Next month we want a Friday croissant offer, and maybe a loyalty discount after that. I don’t want to wait a week each time!

## Acceptance criteria

- [ ] On Tuesdays every second latte (sorted by price, most expensive first) is free.
- [ ] The Tuesday offer ignores other drinks.
- [ ] Only the best single discount is applied; a tie keeps the first rule.
- [ ] Discount amounts are rounded to cents.
- [ ] A new discount rule can be added without editing `PriceCalculator` (a test proves it by adding one).
- [ ] The receipt shows the name of the applied discount.

## Constraints

- Keep `Calculate(lines, customerType, now)` working: sprint 1 tests use it.
- Keep the existing rule names (“Happy hour discount”, “Student discount”): they are printed on receipts.

## How to work

```bash
cd starter
dotnet test Cafe.Tests   # regression suite: green now, must stay green
dotnet test Cafe.Spec    # this sprint's spec: red until you are done
```

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
