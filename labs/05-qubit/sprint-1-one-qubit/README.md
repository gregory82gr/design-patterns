# Sprint 1: One honest qubit

> Complex amplitudes, gates as matrices, and measurements whose randomness comes from outside.

Difficulty 6/10 · 3–4 hours · Practices: q-bits, q-measurement, q-gates, q-phase-shift, dip, adapter

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/qsim-1

## Ticket QLAB-101 — Half of chapter 2 gives the wrong answer

_From: Mira, course lead_

Students noticed it before we did: the S and T examples in chapter 2 show nothing. The notebook simulator skips S because “it needs an _i_”. Without complex amplitudes there are no phases, and without phases there is no interference worth the name.

Jonas adds: “I can’t write a single test for measurement. `Measure()` makes a new `Random` every call and prints to the console. And an unknown gate name just prints a line and goes on, so a typo in a course example gives a silently wrong result.”

## Acceptance criteria

- [ ] Amplitudes are complex numbers; the S gate adds a phase of _i_, and T twice is S.
- [ ] X, Y, Z, H, S and T exist as 2×2 matrices and are unitary; Rx, Ry and Rz take an angle.
- [ ] Every gate has an adjoint that undoes it (and H, X, Y, Z are their own adjoints).
- [ ] Measurement follows the Born rule, collapses the qubit, and takes its randomness from an `IRandomSource`.
- [ ] A seed makes a thousand measurements repeatable.
- [ ] An unknown gate name throws instead of printing.
- [ ] The old `QuantumSim` API still works for the course examples, and S is now correct there too.

## Constraints

- Use `System.Numerics.Complex`; no quantum library.
- No mocking library: `FixedRandom` in the tests is a dozen lines.

## How to work

```bash
cd starter
dotnet test QubitLab.Tests   # regression suite: green now, must stay green
dotnet test QubitLab.Spec    # this sprint's spec: red until you are done
```

No quantum SDK is needed: the simulator is plain C# with `System.Numerics.Complex`. Tests pass a `FixedRandom` or `SeededRandom`, so every run gives the same result.

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
