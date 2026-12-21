# Project 5: Qubit lab, a quantum simulator in C# (advanced, quantum)

Qubit lab is a small university spin-off that teaches quantum computing to software engineers. Its course examples run on cloud simulators today, which is slow, needs accounts, and can’t be tested in CI. The team wants its own simulator in C#: small, exact, fast enough for twenty qubits, and covered by tests that check the physics.

The only code that exists is a port of an intern’s Python notebook: one qubit, real numbers, gates in a switch, and a measurement that prints to the console. You are the developer who grows it into a real tool in five sprints, using the ideas of the Quantum Patterns section (and the design patterns of the first sections) as you go.

Every test is exact. Randomness enters through one interface, `IRandomSource`, and tests pass a fixed or seeded source. That is the first lesson of the project: **a quantum simulator is ordinary, deterministic code around a random number**, and it can be tested like any other code.

| Sprint | Ticket | Practices | Difficulty |
| --- | --- | --- | --- |
| [1 One honest qubit](sprint-1-one-qubit) | Half of chapter 2 gives the wrong answer | q-bits, q-measurement, q-gates, q-phase-shift, dip, adapter | 6/10 |
| [2 Many qubits](sprint-2-many-qubits) | Chapter 3 needs entanglement, and the intern’s prototype ran out of memory | q-registers, q-entanglement, q-measurement, q-resources | 7/10 |
| [3 Circuits as data](sprint-3-circuits) | Every course page needs a picture, a histogram and a cost | q-circuits, q-resources, command, builder, visitor | 8/10 |
| [4 Algorithm patterns as modules](sprint-4-patterns) | Grover live on the course page, for any list the student types | q-uniform, q-oracle, q-amplification, q-module, composite, visitor | 9/10 |
| [5 Noise, mitigation and a hybrid loop](sprint-5-noise-hybrid) | Chapter 5: what a real device does to your results | q-noise, q-mitigation, q-vqa, q-split, decorator, strategy | 10/10 |

The simulator is plain C# (.NET 8, `System.Numerics.Complex`), with qubit 0 as the leftmost bit of a label, the same order as Q#. By sprint 5, `QubitLab.Tests` and `QubitLab.Spec` hold 74 tests, and they run in under a second.

Full sprints with diagnosis, design diagrams, hints and code review: https://gregory82gr.github.io/design-patterns/#/labs/lab-qsim
