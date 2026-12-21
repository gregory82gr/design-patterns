(function () {
  DPS.registerPattern({
    id: 'q-resources', section: 'quantum', kind: 'lesson', category: 'Engineering pattern', level: 4, circle: 0, minutes: 15,
    name: 'Resource estimation',
    tagline: 'Know how many qubits and how much time a quantum program needs, on which hardware, before you build or buy anything.',
    lesson: {
      why: `<p>Levels 1 to 3 counted <em>logical</em> qubits: the perfect qubits of the textbook. Real machines have noisy <em>physical</em> qubits, and a fault-tolerant computer spends hundreds or thousands of them to make one good logical qubit. Whether an algorithm is useful, and when, is therefore an engineering question with a number as its answer. Resource estimation answers it from the program itself, long before the hardware exists. It is the first habit of Level 4, because every other decision (which machine, whether to cut, whether to mitigate) starts from these numbers.</p>`,
      before: ['q-noise', 'q-speedup', 'q-split'],
      pattern: {
        name: 'Resource Estimation', aka: 'Quantum resource estimation, fault-tolerant cost model',
        intent: 'Compute the logical and physical qubits, the runtime and the error budget a quantum program needs on a given hardware and error-correction scheme, without running it.',
        layer: ['design', 'compile'],
        problem: 'Asymptotic speedups say nothing about when an algorithm beats a classical computer in practice. Teams need to know how big a machine must be, and how fast and how good its qubits, before they invest in an algorithm, a provider or a roadmap.',
        solution: 'Compile the program to logical operations (qubits, T gates, rotations, measurements). Choose qubit parameters (gate times, error rates) and an error-correcting code. From the error budget, derive the code distance, then the physical qubits per logical qubit, the extra qubits for T-state factories, and the runtime. Repeat for several hardware assumptions.',
        when: 'Before committing to a fault-tolerant algorithm; to compare algorithms or implementations of the same one; to see which hardware improvement matters most.',
        consequences: 'Turns hype into numbers and finds hot spots (often the T gates). But the numbers are only as good as the assumed hardware, and they ignore engineering limits such as wiring and cooling.',
        known: 'Microsoft Quantum resource estimator (Q#, Qiskit and QIR input), published estimates for factoring RSA-2048 and for chemistry such as FeMoco, Google and IBM roadmaps.',
        related: ['q-hardware-selection', 'q-speedup', 'q-noise'],
        source: 'Sources: M. E. Beverland et al., Assessing requirements to scale to practical quantum advantage (2022); Microsoft Quantum resource estimator documentation; C. Gidney, How to factor 2048 bit RSA integers with less than a million noisy qubits (2025). An engineering practice rather than a pattern of the Atlas.'
      },
      concepts: [
        {
          title: 'Logical qubits are made of physical qubits',
          picture: `<p>A message shouted across a noisy factory floor: one shout gets garbled, so you send it by many people at once and take the majority. The more noise, the more people you need. A logical qubit is a team of physical qubits that constantly check each other, so that the team almost never makes a mistake even though each member often does.</p>`,
          guide: { see: 'One logical qubit drawn as a square patch of physical qubits (the surface code): dark dots carry the data, light dots check for errors. On the right, the totals for a whole program.', play: ['Pick <b>Add two 8-bit numbers</b>: 24 logical qubits become about 15,000 physical qubits for the algorithm.', 'Switch the error rate to <b>0.01%</b>: the patch shrinks and the total drops five times.', 'Drag the depth up: longer programs need larger patches, because every step is a chance for an error.', 'Pick the chemistry example and watch the runtime.'], keep: 'Physical qubits = logical qubits × a patch whose size depends on how good the qubits are and how long the program runs. Better qubits beat more qubits.' },
          see: { widget: 'qresest' },
          name: `<p>The <dfn>surface code</dfn> arranges physical qubits in a square; its <dfn>code distance</dfn> <em>d</em> is how many errors in a row it takes to fool it. A logical qubit uses about 2<em>d</em>² physical qubits, and its error rate falls exponentially with <em>d</em>, as long as the physical error rate is below the code’s <dfn>threshold</dfn> (about 1%).</p>`
        },
        {
          title: 'What a resource estimate reports',
          picture: `<p>A building quote: not only the bricks, but the crane, the workers, how long it takes, and how much can go wrong. A resource estimate lists the same things for a quantum program.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Number</th><th>What it means</th><th>8-bit addition (0.1% qubits)</th></tr></thead><tbody>
<tr><td>Logical qubits</td><td>The qubits of the program, plus room to move them around (layout)</td><td>24 \u2192 63 after layout</td></tr>
<tr><td>Logical depth</td><td>Steps of error-corrected operations</td><td>28</td></tr>
<tr><td>T gates / Toffolis</td><td>The expensive gates: each needs a “magic state”</td><td>7 Toffolis</td></tr>
<tr><td>Code distance</td><td>Size of each logical-qubit patch</td><td>11</td></tr>
<tr><td>T-state factories</td><td>Extra qubits that distill magic states</td><td>14 factories, \u2248 90,700 qubits</td></tr>
<tr><td>Physical qubits</td><td>Everything together</td><td>\u2248 106,000</td></tr>
<tr><td>Runtime</td><td>Wall-clock time on that hardware</td><td>\u2248 123 \u00B5s</td></tr>
</tbody></table></div><p class="small">From the Microsoft resource estimator for the Q# program below, with its default gate-based qubits (error rate 10\u207B\u00B3) and an error budget of 0.1%. With 10\u207B\u2074 qubits the same program needs about 17,000 physical qubits.</p>` },
          name: `<p><dfn>T gates</dfn> (and the Toffolis built from them) can’t be done directly in the surface code; they consume <dfn>magic states</dfn> made by <dfn>T-state factories</dfn>. For many programs the factories, not the algorithm, are most of the machine. Estimates published in 2025 put RSA-2048 factoring at under a million physical qubits and about a week, with 0.1% error qubits.</p>`
        }
      ],
      hood: [{ title: 'The formulas behind the widget', html: `<p>With physical error rate <em>p</em>, threshold <em>p</em><sub>th</sub> = 0.01 and prefactor 0.03, the logical error per qubit per cycle is 0.03 \u00B7 (<em>p</em>/<em>p</em><sub>th</sub>)<sup>(d+1)/2</sup>. The estimator picks the smallest odd <em>d</em> for which this, times the logical qubits after layout and the logical depth, stays within half the error budget. A logical cycle takes (4 two-qubit gate times + 2 measurement times) \u00B7 <em>d</em>, here 400 ns \u00B7 <em>d</em>. Layout turns <em>Q</em> logical qubits into 2<em>Q</em> + \u2308\u221A(8<em>Q</em>)\u2309 + 1 to leave room for moving data. The widget reproduces the estimator’s algorithm numbers exactly; it leaves out the factories.</p>` }],
      dev: [
        'Estimate early and keep the estimate in the repository next to the code: it is a regression test for cost.',
        'Compare implementations, not just algorithms: a different adder or a different rotation synthesis can halve the qubits.',
        'Report ranges for several hardware assumptions rather than one number.'
      ],
      codes: [
        { title: 'Q#: the program to estimate', note: 'Nothing about hardware here: the estimator counts logical operations from the program itself.', code: `import Std.Arithmetic.*;

// Add a superposition of all n-bit numbers x to a register y, in place: y += x.
operation AddNumbers(n : Int) : Unit {
    use x = Qubit[n];
    use y = Qubit[n];
    ApplyToEach(H, x);
    RippleCarryCGIncByLE(x, y);
    ResetAll(x + y);
}` },
        { title: 'Python: estimate it for two kinds of qubits', note: 'Runs locally with the <code>qsharp</code> package; no quantum computer and no account needed.', code: `import qsharp

qsharp.init(target_profile=qsharp.TargetProfile.Unrestricted)
qsharp.eval(open("AddNumbers.qs").read())

for qubits in ["qubit_gate_ns_e3", "qubit_gate_ns_e4"]:
    r = qsharp.estimate("AddNumbers(8)", params={"qubitParams": {"name": qubits}})
    counts = r["physicalCounts"]
    print(qubits, counts["physicalQubits"], r["physicalCountsFormatted"]["runtime"])

# qubit_gate_ns_e3 105966 123 microsecs
# qubit_gate_ns_e4 17150 56 microsecs` },
        { title: 'C#: the same cost model as a function', note: 'A tiny version of the estimator’s formulas, handy for back-of-the-envelope checks in a planning tool.', code: `var (layout, d, physical, runtime) = Estimate(logical: 24, depth: 28, p: 1e-3, budget: 1e-3);
Console.WriteLine($"layout {layout}, d = {d}, {physical:N0} physical qubits, {runtime * 1e6:F1} µs");

static (int Layout, int D, long Physical, double Runtime) Estimate(int logical, long depth, double p, double budget)
{
    int layout = 2 * logical + (int)Math.Ceiling(Math.Sqrt(8.0 * logical)) + 1;
    double target = budget / 2 / (layout * (double)depth);
    int d = 3;
    while (0.03 * Math.Pow(p / 0.01, (d + 1) / 2.0) > target) d += 2;
    return (layout, d, (long)layout * 2 * d * d, depth * 400e-9 * d);
}` }
      ],
      myths: [
        ['“A 1,000-qubit chip can run a 1,000-qubit algorithm.”', 'Those are physical qubits. A 1,000-logical-qubit algorithm needs hundreds of thousands to millions of them.'],
        ['“More qubits is always the goal.”', 'Below threshold, better qubits shrink every logical qubit. Ten times lower error can cut the machine several times.']
      ],
      keep: [
        'Logical qubits are built from many physical qubits; the code distance sets how many.',
        'Better physical qubits and shorter programs both shrink the machine.',
        'T gates need magic-state factories, often the largest part.',
        'Estimate before you build: physical qubits, runtime, for several hardware assumptions.'
      ],
      next: 'q-mitigation'
    },
    quiz: [
      { q: 'What does the code distance d of a surface code control?', options: ['How many errors it can withstand', 'How many logical qubits exist', 'The number of shots needed', 'The speed of the classical CPU'], answer: 0, explain: 'Larger d, rarer logical errors.' },
      { q: 'Roughly how many physical qubits does one surface-code logical qubit use?', options: ['About 2d²', 'Exactly one', 'About d', 'About 2ᵈ'], answer: 0, explain: 'A square patch of data and check qubits.' },
      { q: 'What happens to the estimate when physical qubits get ten times better?', options: ['Far fewer physical qubits', 'More logical qubits', 'No change at all', 'The runtime doubles'], answer: 0, explain: 'A smaller distance suffices.' },
      { q: 'Why does a longer program need a larger code distance?', options: ['More steps, more chances for errors', 'Longer programs use more T factories only', 'The layout changes with time', 'It does not need one'], answer: 0, explain: 'The error budget is shared by all steps.' },
      { q: 'What are T-state factories for?', options: ['Making magic states for T gates', 'Cooling the processor', 'Reading out qubits faster', 'Translating Q# to OpenQASM'], answer: 0, explain: 'T gates consume magic states.' }
    ]
  });
})();
