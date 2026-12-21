# Sprint 3: Circuits as data

> Command, Builder and Visitor: circuits you can build, run a thousand times, invert, count and draw.

Difficulty 8/10 · 4–5 hours · Practices: q-circuits, q-resources, command, builder, visitor

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/qsim-3

## Ticket QLAB-127 — Every course page needs a picture, a histogram and a cost

_From: Lena, product_

For every example in the course we want three things next to the code: a drawing of the circuit, a histogram of 1,000 shots, and its size (how many gates, how many two-qubit gates, how deep). Today an example is a sequence of method calls on a `StateVector`, so we can run it, and that’s all.

Mira adds: “And I want `circuit.Inverse()`. Half of the patterns in Level 1 (uncompute, the inverse QFT) undo a circuit.” Jonas: “Histograms with a seed, please, or the screenshots in the course change every build.”

## Acceptance criteria

- [ ] A builder records the steps of a circuit in order and checks every qubit index when it is added.
- [ ] A built circuit never changes when the builder goes on.
- [ ] The simulator runs a circuit, and samples counts that add up to the number of shots, one random number per shot.
- [ ] The same seed gives the same counts; zero shots are rejected.
- [ ] A circuit followed by its inverse does nothing.
- [ ] Stats count gates, two-qubit gates and depth (gates on different qubits share a layer).
- [ ] The diagram draws one text line per qubit, one column per step.

## Constraints

- Sampling runs the circuit once per call, not once per shot.
- No type switch over instruction kinds outside the instructions themselves.

## How to work

```bash
cd starter
dotnet test QubitLab.Tests   # regression suite: green now, must stay green
dotnet test QubitLab.Spec    # this sprint's spec: red until you are done
```

No quantum SDK is needed: the simulator is plain C# with `System.Numerics.Complex`. Tests pass a `FixedRandom` or `SeededRandom`, so every run gives the same result.

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
