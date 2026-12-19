# Sprint 1: Draw the boundaries

> Split the static monolith into Domain, Application, Infrastructure and Api, and let tests enforce the dependency rule.

Difficulty 7/10 · 5–6 hours · Practices: clean, hexagonal, dip, srp

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/shop-1

## Ticket NW-101 — Before we split anything: boundaries

_From: Marta, CTO_

We will eventually run parts of the shop as separate services. Before that, the code must have real boundaries. Today everything is in one class with static fields, and our tests have to call `Reset()` and run one at a time.

Please restructure into four projects: **Domain** (business rules, no dependencies), **Application** (use cases and the interfaces they need), **Infrastructure** (in-memory implementations of those interfaces) and **Api** (the existing `ShopService`, now just wiring things together). I want tests that fail if someone adds a wrong project reference.

Jonas adds: “The nightly job sends emails at odd times and the tests can’t check them. Make the clock and the email sender replaceable.”

## Acceptance criteria

- [ ] Domain references no other Northwind project; Application references only Domain; Infrastructure does not reference Api.
- [ ] The repository, notifier and clock interfaces live in Application; their implementations live in Infrastructure.
- [ ] No public static mutable state is left anywhere; two ShopService instances do not share data.
- [ ] Use cases can be tested with a fake clock and a recording notifier.
- [ ] The pricing rule (10% off totals over 100) is a pure domain rule.
- [ ] The old public API (PlaceOrder, CancelOrder, OrderSummary, History, StockOf) behaves exactly as before. The known stock bug stays for now.

## Constraints

- Do not fix the stock bug in this sprint. Restructuring and changing behavior in one step makes both harder to review.
- No dependency-injection container: wire things by hand in the Api.

## How to work

```bash
cd starter
dotnet test Northwind.Tests   # regression suite: green now, must stay green
dotnet test Northwind.Spec    # this sprint's spec: red until you are done
```

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
