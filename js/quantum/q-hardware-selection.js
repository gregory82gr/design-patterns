(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-hardware-selection', section: 'quantum', kind: 'lesson', category: 'Operations pattern', level: 4, circle: 2, minutes: 15,
    name: 'Quantum hardware selection',
    tagline: 'Every circuit has a machine it suits best. Choose it from the circuit and the devices’ current data, not from habit or marketing.',
    lesson: {
      why: `<p>A dozen providers offer QPUs built on different physics: superconducting circuits, trapped ions, neutral atoms, photons. They differ in qubit count, in which qubits can talk to each other, in error rates, gate speed, queue and price, and their numbers change with every calibration. The same circuit can give a clean result on one machine and noise on another. <b>Quantum hardware selection</b>, one of the operations patterns of the Atlas, automates the choice. It also teaches what “fitting a circuit to a machine” really involves.</p>`,
      before: ['q-resources', 'q-noise', 'q-circuits'],
      pattern: {
        name: 'Quantum Hardware Selection', aka: 'Device selection, NISQ analyzer',
        intent: 'Automatically choose a suitable quantum computer for a given circuit, based on the circuit’s properties, the devices’ current characteristics and the offerings of the cloud providers.',
        layer: ['compile', 'run'],
        problem: 'Devices differ in size, connectivity, error rates and availability, and these change daily. Choosing by hand is slow and error-prone; the wrong choice wastes money and produces noise.',
        solution: 'Compute the circuit’s width (qubits) and depth. For each available device, check that it fits, compile (transpile) the circuit for it, and estimate the result quality from the compiled depth, the two-qubit gate count and the current calibration data. Rank the devices by quality, cost and waiting time according to the user’s priorities, and send the job to the best one.',
        when: 'When several devices or providers are available; when circuits vary in size and shape; in workflows that should keep working as devices come and go.',
        consequences: 'Better results and less vendor lock-in. But estimates of quality are approximations, calibration data can be stale by the time the job runs, and the selector itself becomes a component to maintain.',
        known: 'The NISQ Analyzer of the University of Stuttgart (PlanQK), provider-agnostic SDKs with backend filters, Azure Quantum and Amazon Braket target lists, research tools such as QC-Adviser.',
        related: ['q-resources', 'q-circuit-cutting', 'q-module'],
        source: DPS.q.engSource.ops
      },
      concepts: [
        {
          title: 'Which machine for which circuit?',
          picture: `<p>Choosing a vehicle: a sports car is fast but fits two people; a bus fits fifty but is slow and has a timetable; a bicycle is free but only for short trips. You choose by the trip, not by which vehicle is “best”.</p>`,
          guide: { see: 'Four circuits and four (fictional) devices. For each device: does the circuit fit, how many two-qubit gates it has after being adapted to the device, the chance of a clean run, and the queue.', play: ['Start with the <b>Bell test</b>: everything fits, and the simulator is the honest choice.', 'Pick <b>QAOA, 32-node graph</b>: the simulator runs out of memory, and on the neighbors-only chip the SWAPs turn 90 two-qubit gates into 360.', 'Switch <b>Prefer</b> to <b>answer today</b>: the fast chip with a short queue can win despite its higher error rate.', 'Pick <b>VQE (50 qubits)</b>: nothing gives a usable result. That is the job of the next lesson.'], keep: 'Fit first (qubits), then quality (gates after routing × error rates), then waiting time and price. The answer changes per circuit.' },
          see: { widget: 'qhwpick' },
          name: `<p>A circuit’s <dfn>width</dfn> is its number of qubits; its <dfn>depth</dfn> the number of time steps. A device’s <dfn>connectivity</dfn> (or coupling map) says which pairs of qubits can share a two-qubit gate.</p>`
        },
        {
          title: 'Transpiling: when qubits aren’t neighbors',
          picture: `<p>A choir where singers can only whisper to the person next to them. To pass a note from the first to the third singer, two of them swap places first. Swapping takes time and invites mistakes.</p>`,
          see: { html: `<div class="q-mini">${M(['q0', 'q1', 'q2'], [[{ q: 0, g: 'H' }], [{ c: 0, t: 2 }]], 'A CNOT between q0 and q2, which are not neighbors on a line')}</div><p class="small">On a chip where q0 and q2 are not connected, this CNOT can’t run directly.</p><div class="q-mini">${M(['q0', 'q1', 'q2'], [[{ q: 0, g: 'H' }], [{ c: 0, t: 1 }], [{ c: 1, t: 0 }], [{ c: 0, t: 1 }], [{ c: 1, t: 2 }]], 'The same circuit after routing: a SWAP made of three CNOTs moves q0 next to q2, then the CNOT runs', { regions: [{ from: 1, to: 3, label: 'SWAP = 3 CNOTs', cls: 'c-amber' }] })}</div><p class="small">After routing: a SWAP (three CNOTs) brings the state of q0 next to q2. One gate became four.</p>` },
          name: `<p><dfn>Transpilation</dfn> rewrites a circuit for a device: it maps logical to physical qubits, inserts <dfn>SWAP</dfn> gates where the connectivity requires them, and translates gates into the device’s native gate set. Good selectors compare devices on the transpiled circuit, never on the original.</p>`
        }
      ],
      hood: [{ title: 'What “chance of a clean run” approximates', html: `<p>The widget multiplies the success probability of every two-qubit gate and every readout: (1 \u2212 e\u2082)<sup>g</sup> \u00B7 (1 \u2212 e<sub>r</sub>)<sup>n</sup>. This crude estimate is often called the expected success probability. Real selectors also weigh single-qubit errors, idle time (decoherence while waiting), crosstalk and the specific qubits the transpiler picked, using per-qubit calibration data that providers publish several times a day.</p>` }],
      dev: [
        'Never hard-code a device name in application code; ask a selector (or configuration) for a target.',
        'Compare on transpiled circuits, and log the device, calibration time and compiled depth with every result.',
        'Keep a simulator target for tests and for circuits small enough to simulate exactly.'
      ],
      codes: [
        { title: 'C#: a simple selector', note: 'Fit, quality after routing, then waiting time. The data would come from the providers’ calibration APIs.', code: `var devices = new Device[]
{
    new("Ion-36",   36,  Links.AllToAll,  0.003, 0.004, TimeSpan.FromHours(6)),
    new("Grid-127", 127, Links.Neighbors, 0.0035, 0.020, TimeSpan.FromMinutes(15)),
    new("Atom-256", 256, Links.Movable,   0.005, 0.015, TimeSpan.FromDays(1)),
};
var circuit = new Circuit(Qubits: 32, TwoQubitGates: 90, RoutingNeed: 1.0);

var ranked = devices
    .Where(d => d.Qubits >= circuit.Qubits)
    .Select(d => (d, ok: d.CleanRunChance(circuit)))
    .Where(x => x.ok >= 0.10)                                   // below this it's mostly noise
    .OrderByDescending(x => x.ok / (1 + x.d.Queue.TotalHours)); // quality per hour of waiting

foreach (var (d, ok) in ranked) Console.WriteLine($"{d.Name}: {ok:P0}, queue {d.Queue}");

enum Links { AllToAll, Neighbors, Movable }
record Circuit(int Qubits, int TwoQubitGates, double RoutingNeed);
record Device(string Name, int Qubits, Links Links, double TwoQubitError, double ReadoutError, TimeSpan Queue)
{
    public double CleanRunChance(Circuit c)
    {
        double swaps = Links switch { Links.Neighbors => c.RoutingNeed, Links.Movable => 0.3 * c.RoutingNeed, _ => 0 };
        double gates = c.TwoQubitGates * (1 + 3 * swaps);         // each SWAP is three CNOTs
        return Math.Pow(1 - TwoQubitError, gates) * Math.Pow(1 - ReadoutError, c.Qubits);
    }
}` }
      ],
      myths: [
        ['“The machine with the most qubits is the best.”', 'Quality after transpiling matters more than size; a small all-to-all machine often wins for a small circuit.'],
        ['“Pick a provider once and stay with it.”', 'Calibration, queues and prices change daily, and new machines appear every few months.']
      ],
      keep: [
        'Fit, then quality after transpiling, then waiting time and price.',
        'Limited connectivity adds SWAPs; each SWAP is three CNOTs and more noise.',
        'Choose with current calibration data, per circuit, automatically.',
        'Keep device choices out of application code.'
      ],
      next: 'q-circuit-cutting'
    },
    quiz: [
      { q: 'What is the first check when selecting a device?', options: ['Does the circuit fit on it?', 'Which vendor is the cheapest?', 'Which device is the newest?', 'Is the queue empty right now?'], answer: 0, explain: 'Width before anything else.' },
      { q: 'Why does limited connectivity hurt results?', options: ['SWAPs add extra noisy gates', 'Qubits get measured twice', 'It removes the T gates', 'It shortens the circuit'], answer: 0, explain: 'One SWAP = three CNOTs.' },
      { q: 'What does transpilation do?', options: ['Rewrites a circuit for a device', 'Encrypts the circuit', 'Removes all measurements', 'Converts qubits to bits'], answer: 0, explain: 'Mapping, routing, native gates.' },
      { q: 'Why compare devices on the transpiled circuit?', options: ['It counts the routing SWAPs', 'It is shorter to type', 'Providers require it', 'It has fewer qubits'], answer: 0, explain: 'The original hides routing costs.' },
      { q: 'Where should device names live?', options: ['In configuration or a selector', 'Hard-coded in the app', 'In each quantum circuit', 'In the user interface'], answer: 0, explain: 'Devices change; code shouldn’t.' }
    ]
  });
})();
