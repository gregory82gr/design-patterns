# Sprint 3: The summer menu

> Extras that change price, description and allergens in different ways: wrap, don’t branch.

Difficulty 4/10 · 4 hours · Practices: decorator, ocp, lsp

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/cafe-3

## Ticket BB-131 — Summer menu + allergens (the inspector is coming!)

_From: Maria, owner_

Summer menu starts next month:

- **Soy milk** (+0.40, like oat), **whipped cream** (+0.50) and **large** size (+25% of the drink, extras included, rounded to cents).

- “cream” used to be refused by the till. Now it is a real extra.

And the important one: the food safety inspector wants us to show **allergens** for everything we sell. Latte and cappuccino contain milk; muffin has gluten and egg; croissant gluten and milk. Oat milk means oats _instead of_ milk, soy means soy instead of milk. Whipped cream adds milk back.

Large is always the whole drink, so “latte, large, extra shot” costs the same as “latte, extra shot, large”.

## Acceptance criteria

- [ ] Every product has a description, a cost, a set of allergens and knows whether it is a drink.
- [ ] Each extra is applied by wrapping the product; extras stack in the order typed.
- [ ] Plant milks replace the milk allergen; whipped cream adds milk.
- [ ] Large costs 25% more than everything inside it and is always applied last.
- [ ] Priced lines carry the allergens.
- [ ] A new extra can be written outside the Cafe project, as a new class, without editing the menu’s code paths.
- [ ] Old validation still holds: no extras on food, no shots in tea, unknown extras are refused.

## Constraints

- The receipt format does not change (the extras just appear in the description).
- One characterization test (`latte+cream` refused) **must** change. Change it deliberately and say why in a comment.

## How to work

```bash
cd starter
dotnet test Cafe.Tests   # regression suite: green now, must stay green
dotnet test Cafe.Spec    # this sprint's spec: red until you are done
```

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
