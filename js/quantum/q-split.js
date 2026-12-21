(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-split', section: 'quantum', kind: 'lesson', category: 'Hybrid pattern', level: 3, circle: 0, minutes: 14,
    name: 'Quantum-classic split',
    tagline: 'Run only the part that needs a quantum computer on the QPU. Everything else stays on ordinary CPUs.',
    lesson: {
      why: `<p>No useful quantum program is only quantum. Shor’s algorithm has a quantum core and a classical shell; VQE is a loop where a CPU tunes a quantum circuit; every result needs classical post-processing. The tenth pattern of Leymann’s language, <b>Quantum-classic split</b>, makes this explicit, and it is the parent of every pattern in Level 3. It is also the pattern closest to everyday software architecture: a QPU is a remote, expensive, noisy accelerator, and you design around it the way you design around a GPU or a cloud service.</p>`,
      before: ['q-verify', 'q-loading'],
      pattern: {
        name: 'Quantum-Classic Split', aka: 'Hybrid quantum-classical algorithm',
        intent: 'Divide a computation into parts that run on a quantum computer and parts that run on classical computers, so that the quantum part is as small and as short as possible.',
        figure: DPS.q.loopFig(['prepare, optimize, decide', 'run circuit, sample'], ['circuit + parameters', 'measurement counts'], 'A CPU sends a circuit and parameters to a QPU, the QPU sends back measurement counts, and the loop repeats'),
        figureCaption: 'The QPU only runs circuits and returns counts. Everything else (preprocessing, encoding choices, post-processing, optimization, checks) runs classically, often in a loop.',
        stages: ['prepare', 'measure', 'check'],
        problem: 'Today’s QPUs have few qubits, short coherence times and high error rates, and every call goes over a network to a shared device. Running a whole algorithm on them is impossible or wasteful.',
        solution: 'Identify the steps that profit from quantum effects (sampling from an entangled state, interference, estimating an expectation value) and keep only those on the QPU. Do preprocessing, encoding decisions, post-processing, optimization and verification classically. Split further until each quantum circuit is short enough for the hardware.',
        when: 'Always, in practice. The open question is only where to cut: how much the QPU does per call, and how often the two sides talk.',
        consequences: 'Fits noisy hardware and makes the classical part testable with ordinary tools. But every round trip has latency (queues, network), so loops with thousands of calls are slow, and the split must be redesigned when hardware improves.',
        known: 'Shor (classical gcd and continued fractions), all variational algorithms (VQA, VQE, QAOA), quantum kernel estimators, error mitigation, circuit cutting.',
        related: ['q-vqa', 'q-kernel', 'q-verify', 'q-orchestration'],
        source: DPS.q.hybSource
      },
      concepts: [
        {
          title: 'Who does what?',
          picture: `<p>A restaurant with one very special oven. The chef uses it only for the dish that needs it; chopping, plating and washing up happen elsewhere. Booking the oven costs time, so the chef prepares everything first and batches the orders.</p>`,
          guide: { see: 'Three algorithms broken into steps. For each step, decide whether it runs on a CPU or on the QPU; the marks tell you whether you were right.', play: ['Start with <b>Shor’s factoring</b>: only two of five steps are quantum.', 'Try <b>VQE</b>: the loop goes back and forth between CPU and QPU.', 'Try the <b>quantum kernel classifier</b>: the QPU only estimates similarities; the learning is classical.'], keep: 'In every case the QPU does the one thing classical computers can’t do well, and nothing else. Most of the code, and most of the bugs, are classical.' },
          see: { widget: 'qsplit' },
          name: `<p>A <dfn>hybrid quantum-classical algorithm</dfn> alternates between classical code and quantum circuits. The quantum part is often called the <dfn>quantum kernel</dfn> of the program (not to be confused with the kernel functions of machine learning, Ring 4).</p>`
        },
        {
          title: 'Where to cut: the cost of a round trip',
          picture: `<p>Asking a colleague in another building a question takes a walk each way. A quick question is fine; a thousand of them in a row ruins the day. Each call to a cloud QPU has the same overhead: queue, network, calibration, shots.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Where the loop runs</th><th>Typical round trip</th><th>1,000 optimizer steps</th></tr></thead><tbody>
<tr><td>Laptop and a local simulator</td><td>milliseconds</td><td>seconds</td></tr>
<tr><td>Cloud QPU, one job per step</td><td>seconds to minutes (queue)</td><td>hours to days</td></tr>
<tr><td>Cloud QPU, loop in a hybrid “session” next to the device</td><td>well under a second</td><td>minutes</td></tr>
</tbody></table></div>
<p class="small">Orders of magnitude only; they vary by provider and load. Cloud providers offer sessions or “hybrid jobs” that run the classical loop next to the QPU for exactly this reason (Level 4: Orchestrated execution).</p>` },
          name: `<p>Two numbers drive the design: the <dfn>latency</dfn> of one quantum call and the number of <dfn>shots</dfn> each call needs. Good splits make few, well-batched calls; the patterns of Level 4 (orchestration, hybrid runtimes) exist to shrink the round trip.</p>`
        }
      ],
      hood: [{ title: 'How the modern QDK handles the split', html: `<p>Microsoft’s current Quantum Development Kit runs Q# from Python (the <code>qsharp</code> package), from Jupyter or VS Code, and submits jobs to Azure Quantum. Q# itself has classical control flow, so short loops can live inside the Q# program (adaptive or “integrated hybrid” execution on supported hardware); longer loops live in the host language. C# no longer hosts Q# programs, so this section’s C# shows the classical side of each pattern with a simulated QPU.</p>` }],
      dev: [
        'Define a narrow interface for the quantum part: inputs (circuit parameters, data) and outputs (counts or expectation values). Everything behind it can be a simulator in tests.',
        'Batch: send many parameter sets or circuits per job instead of one job per value.',
        'Keep pre- and post-processing in ordinary, unit-tested code; it is where most errors hide.'
      ],
      codes: [
        { title: 'C#: the split as an interface, with a simulated QPU', note: 'The optimizer only sees <code>IQpu</code>. In tests it gets a simulator; in production, a client that submits jobs.', code: `IQpu qpu = new SimulatedQpu(shots: 1000);

double theta = 0.3;
for (int step = 0; step < 30; step++)
{
    double[] e = qpu.EstimateZ([theta + Math.PI / 2, theta - Math.PI / 2]);   // one batched call
    theta -= 0.4 * (e[0] - e[1]) / 2;
}
Console.WriteLine($"theta = {theta:F3}, <Z> = {qpu.EstimateZ([theta])[0]:F3}");

interface IQpu { double[] EstimateZ(double[] angles); }

sealed class SimulatedQpu(int shots) : IQpu
{
    private readonly Random _rng = new(7);
    public double[] EstimateZ(double[] angles) => angles.Select(t =>
    {
        double pZero = Math.Pow(Math.Cos(t / 2), 2);          // Ry(t)|0⟩ measured in Z
        int zeros = Enumerable.Range(0, shots).Count(_ => _rng.NextDouble() < pZero);
        return (2.0 * zeros - shots) / shots;
    }).ToArray();
}` }
      ],
      myths: [
        ['“Quantum computers will replace classical computers.”', 'They are accelerators for a few tasks. Every quantum program is mostly classical code.'],
        ['“The quantum part should do as much as possible.”', 'The opposite: today, the smaller and shorter the quantum part, the better it works.']
      ],
      keep: [
        'Quantum-classic split: only the steps that need quantum effects run on the QPU.',
        'The QPU runs circuits and returns counts; the CPU prepares, optimizes, post-processes and checks.',
        'Round trips are expensive: batch calls and keep loops close to the device.',
        'It is the parent of every hybrid pattern in this level.'
      ],
      next: 'q-vqa'
    },
    quiz: [
      { q: 'In Shor’s algorithm, which step runs on the QPU?', options: ['Period finding', 'The gcd at the end', 'Picking a random a', 'Checking the factors'], answer: 0, explain: 'Everything else is classical.' },
      { q: 'What does a QPU return to the classical side?', options: ['Measurement counts', 'Its full state vector', 'The source code', 'An error-free answer'], answer: 0, explain: 'You only ever get samples.' },
      { q: 'Why keep the quantum part small today?', options: ['Few qubits, short coherence, noise', 'Quantum code is hard to type', 'CPUs are slower at everything', 'It has no real reason'], answer: 0, explain: 'Short circuits survive the noise.' },
      { q: 'Why batch many parameter sets into one QPU job?', options: ['Each round trip has a large latency', 'QPUs forget the circuit', 'Batching removes noise', 'It reduces the qubit count'], answer: 0, explain: 'Queues and network dominate.' },
      { q: 'Which software idea fits this pattern best?', options: ['An accelerator behind an interface', 'A global singleton object', 'A trigger in a database', 'A static helper class'], answer: 0, explain: 'Like a GPU or a remote service.' }
    ]
  });
})();
