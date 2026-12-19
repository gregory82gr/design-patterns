# Sprint 5: A second shop

> One codebase, many branches: let a factory method decide what each branch is made of.

Difficulty 6/10 · 4–6 hours · Practices: factory-method, template-method, ocp, decorator

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/cafe-5

## Ticket BB-160 — We are opening at the airport!!

_From: Maria, owner_

Big news: Brew & Byte Airport opens next month. Same till software, but:

- Prices are **15% higher** on everything, extras included, rounded to cents per item.

- **No happy hour** (we are open 24 hours) and no Tuesday deal. Students keep their 10%.

- **No tea**, but we sell **bagels** (2.80 before the markup; gluten and sesame).

- Receipts say “Brew & Byte - Airport”. The town shop’s receipts stay exactly as they are.

The university asked about a kiosk on campus too. Please make that easy.

## Acceptance criteria

- [ ] Airport unit prices are 15% higher, applied to the whole decorated product and rounded per item.
- [ ] The airport has no happy hour; students still get 10%.
- [ ] Each branch has its own menu: tea is unknown at the airport, bagel unknown in town.
- [ ] Receipts name the branch, except the original town shop.
- [ ] The town branch produces exactly the same receipts as the old till.
- [ ] Listeners work the same in every branch.
- [ ] A new branch is one new subclass (the spec writes a campus kiosk inside the test project).

## Constraints

- No `if (branch == ...)` or `switch` on branch names anywhere.
- All 49 earlier tests stay green.

## How to work

```bash
cd starter
dotnet test Cafe.Tests   # regression suite: green now, must stay green
dotnet test Cafe.Spec    # this sprint's spec: red until you are done
```

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
