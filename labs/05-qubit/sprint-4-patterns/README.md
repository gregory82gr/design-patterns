# Sprint 4: Algorithm patterns as modules

> Uniform superposition, oracles, diffusion, Grover and Deutsch–Jozsa as modules that build circuits from their inputs.

Difficulty 9/10 · 5–6 hours · Practices: q-uniform, q-oracle, q-amplification, q-module, composite, visitor

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/qsim-4

## Ticket QLAB-139 — Grover live on the course page, for any list the student types

_From: Lena, product_

The highlight of chapter 4: the student types a number of qubits and which items are “marked”, presses Run, and sees Grover find them. Today every Grover example in the course is a hand-written circuit for one case.

Mira: “Build the patterns of Level 1 as modules, the way the Quantum module pattern says: generated from their inputs, never for one fixed value. Grover should choose its number of rounds, and the diagram should show _Oracle_ and _Diffusion_ as boxes, not as fifty gates. Deutsch–Jozsa too, it’s the same shape.”

## Acceptance criteria

- [ ] Uniform superposition gives every outcome the same chance.
- [ ] A phase oracle flips only the signs of the marked states, and is its own inverse.
- [ ] Grover chooses about π/4·√(N/M) rounds and finds one item of 8 with more than 94% chance; too many rounds overshoot.
- [ ] Grover works with several marked items, and on 12 qubits; nothing marked is an error.
- [ ] Deutsch–Jozsa tells a constant function from a balanced one in one run.
- [ ] A subcircuit is one step: it counts as its gates in the stats, shows as one box in the diagram, and has an inverse.

## Constraints

- An oracle is a black box: it may mark states directly instead of being compiled to gates.
- Every pattern module returns a `Circuit`; none of them runs anything.

## How to work

```bash
cd starter
dotnet test QubitLab.Tests   # regression suite: green now, must stay green
dotnet test QubitLab.Spec    # this sprint's spec: red until you are done
```

No quantum SDK is needed: the simulator is plain C# with `System.Numerics.Complex`. Tests pass a `FixedRandom` or `SeededRandom`, so every run gives the same result.

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
