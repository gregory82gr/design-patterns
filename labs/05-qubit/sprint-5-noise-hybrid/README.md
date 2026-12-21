# Sprint 5: Noise, mitigation and a hybrid loop

> Backends behind an interface, readout noise as a decorator, readout error mitigation, and a variational loop that survives both.

Difficulty 10/10 · 6–7 hours · Practices: q-noise, q-mitigation, q-vqa, q-split, decorator, strategy

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/qsim-5

## Ticket QLAB-152 — Chapter 5: what a real device does to your results

_From: Mira, course lead_

Students run our perfect simulator, then a real QPU, and think the QPU is broken: the Bell pair disagrees, the VQE stops short of the right energy. Chapter 5 should let them see that on the simulator first, and fix it.

Please add a “real device” mode with readout errors (a 0 is read as 1 about 4% of the time, a 1 as 0 about 10%), the readout error mitigation from Level 4, and a small variational loop that uses the parameter-shift rule, so we can show the hybrid pattern working through noise. Jonas: “Seeds everywhere. And the loop must count its circuit runs, they’re what a real QPU bills.”

## Acceptance criteria

- [ ] Backends share one interface; the ideal one returns exactly the simulator’s counts.
- [ ] Readout noise wraps any backend (its name says so) and misreads bits at the given rates.
- [ ] A noisy Bell state shows 01 and 10.
- [ ] Calibration measures each qubit’s two flip rates; mitigation recovers the Bell distribution within a few percent.
- [ ] Mitigated probabilities are never negative and add up to one.
- [ ] The variational loop finds the angle that minimizes ⟨Z⟩ (near π), with two runs per step, and counts its runs.
- [ ] Through readout noise the minimum rises to about −0.8; with mitigation it returns below −0.95.

## Constraints

- The loop must not know whether its backend is noisy or mitigated.
- Shots must be positive everywhere.

## How to work

```bash
cd starter
dotnet test QubitLab.Tests   # regression suite: green now, must stay green
dotnet test QubitLab.Spec    # this sprint's spec: red until you are done
```

No quantum SDK is needed: the simulator is plain C# with `System.Numerics.Complex`. Tests pass a `FixedRandom` or `SeededRandom`, so every run gives the same result.

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
