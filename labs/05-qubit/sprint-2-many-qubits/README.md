# Sprint 2: Many qubits

> A state vector of 2ⁿ amplitudes, gates on one qubit of many, CNOT and entanglement, and twenty qubits in a second.

Difficulty 7/10 · 4–5 hours · Practices: q-registers, q-entanglement, q-measurement, q-resources

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/qsim-2

## Ticket QLAB-114 — Chapter 3 needs entanglement, and the intern’s prototype ran out of memory

_From: Mira, course lead_

Chapter 3 is about registers and Bell pairs, so the simulator needs many qubits and a CNOT. Last summer an intern tried: every gate became a full matrix built with Kronecker products. It worked up to 12 qubits and then took the build server down.

Requirements from the course: labels in the same order as Q# (qubit 0 on the left), measurement of one qubit that collapses its partners, and the GHZ example with five qubits. Jonas wants a test that proves twenty qubits run in seconds.

## Acceptance criteria

- [ ] A register of n qubits starts in |0…0⟩ and has 2ⁿ amplitudes.
- [ ] Qubit 0 is the leftmost bit of a label, as in Q#.
- [ ] H and CNOT make a Bell state; its two halves always agree when measured.
- [ ] Measuring one qubit collapses the state and renormalizes it.
- [ ] Controlled gates work in both directions; controlled Z is symmetric.
- [ ] Twenty qubits with an H on each run in under five seconds.
- [ ] Wrong qubit indices and a control equal to the target are rejected.

## Constraints

- Never build a 2ⁿ × 2ⁿ matrix.
- Keep `OneQubit` and its tests: the course still uses it for chapter 1.

## How to work

```bash
cd starter
dotnet test QubitLab.Tests   # regression suite: green now, must stay green
dotnet test QubitLab.Spec    # this sprint's spec: red until you are done
```

No quantum SDK is needed: the simulator is plain C# with `System.Numerics.Complex`. Tests pass a `FixedRandom` or `SeededRandom`, so every run gives the same result.

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
