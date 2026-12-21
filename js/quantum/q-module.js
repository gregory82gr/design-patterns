(function () {
  DPS.registerPattern({
    id: 'q-module', section: 'quantum', kind: 'lesson', category: 'Software engineering pattern', level: 4, circle: 3, minutes: 17,
    name: 'Quantum module and hybrid module',
    tagline: 'Package quantum code like any other library: circuits generated from inputs, a hybrid module that owns the loop, and a plain interface that hides the qubits.',
    lesson: {
      why: `<p>Most quantum code today lives in notebooks: a circuit for one input, a loop, a plot. That is fine for research and painful for everyone else. The software-development patterns of Bühler et al. (2023) apply ordinary modularity to quantum software. A <b>Quantum module</b> generates circuits from inputs. A <b>Quantum module template</b> leaves parts open. A <b>Hybrid module</b> bundles the quantum part with its classical loop. A <b>Classical-quantum interface</b> hides all of it from application developers. A <b>Quantum circuit translator</b> makes the result run on any vendor. The operations patterns (2025) then package, test and observe the whole thing. If you know the design patterns of the first sections of this app, this is familiar ground.</p>`,
      before: ['q-qaoa', 'q-orchestration', 'q-hardware-selection'],
      pattern: {
        name: 'Hybrid Module', aka: 'with Quantum Module, Quantum Module Template, Classical-Quantum Interface',
        intent: 'Bundle a complete hybrid algorithm (its quantum modules, its classical pre- and post-processing and the control flow between them) into one module that applications integrate like any other component.',
        layer: ['design', 'build'],
        problem: 'The quantum and classical parts of a hybrid algorithm are tightly coupled: change the circuit and the optimizer, the encoding and the post-processing must change too. Spread over scripts and notebooks, they can’t be reused, tested or versioned together, and application developers would need quantum expertise to use them.',
        solution: 'Write the quantum part as a quantum module: operations that generate the circuit from their inputs (a graph, a molecule, angles), never for one fixed value. Wrap it, the optimizer, the encoding and the post-processing in a hybrid module with a single entry point. Offer that entry point through a classical-quantum interface in the language of the domain (a graph in, a partition out), with a classical fallback behind the same interface.',
        when: 'As soon as quantum code leaves the notebook: when someone else will call it, when it must be tested in CI, or when several applications reuse an algorithm.',
        consequences: 'Reuse, testability, versioning and a clean separation of roles (quantum experts build modules, application developers use interfaces). But a module boundary can hide performance details (shots, queues) that callers then need as options, and generic circuit generators are harder to optimize than hand-written circuits.',
        known: 'Q# operations and libraries (the Std library itself), Qiskit functions and application modules, Classiq models, PennyLane templates, solver services that accept a problem and hide the backend.',
        related: ['q-split', 'q-orchestration', 'q-qaoa'],
        source: DPS.q.engSource.se
      },
      concepts: [
        {
          title: 'The layers of a quantum application',
          picture: `<p>A car: the driver uses a steering wheel and pedals (the interface), not the engine’s injection timing. Mechanics work on the engine as one unit (the hybrid module) built from standard parts (quantum modules), and the same car can run on different fuels (translators and unified execution).</p>`,
          guide: { see: 'The layers between an application and a QPU, each with the pattern that shapes it, for one running example: a route planner that uses QAOA to split a network into two groups.', play: ['Click each layer from top to bottom and read what it does in the example.', 'Ask yourself at each layer: who writes it, and who can change it without telling the others?'], keep: 'Application developers see a domain interface. Quantum experts own the modules. Everything below the translator can change without touching either.' },
          see: { widget: 'qlayers' },
          name: `<p>A <dfn>quantum module</dfn> is reusable quantum logic whose circuits are generated from its inputs. A <dfn>hybrid module</dfn> bundles a whole hybrid algorithm. A <dfn>classical-quantum interface</dfn> exposes it in domain terms. A <dfn>circuit translator</dfn> converts circuits between languages and vendor gate sets (for example to QIR or OpenQASM).</p>`
        },
        {
          title: 'The operations patterns around them',
          picture: `<p>A shop doesn’t only make good products. It packs them, tests every batch, and watches what comes back. Quantum applications need the same discipline, across very different machines.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Operations pattern</th><th>What it does</th></tr></thead><tbody>
<tr><td><b>Quantum application archive</b></td><td>All artifacts of a hybrid application (circuits, classical code, workflows, deployment models) in one versioned archive</td></tr>
<tr><td><b>Unified execution</b></td><td>One interface to run circuits on any provider, translating formats as needed</td></tr>
<tr><td><b>Quantum hardware selection</b></td><td>Choose a device per circuit automatically (Ring 3)</td></tr>
<tr><td><b>Quantum application testing</b></td><td>Unit tests of modules on simulators, circuit tests, deployment and integration tests</td></tr>
<tr><td><b>Unified observability</b></td><td>Collect and analyze execution data across classical and quantum environments</td></tr>
</tbody></table></div><p class="small">After Beisel et al., Operations Patterns for Hybrid Quantum Applications (CLOSER 2025).</p>` },
          name: `<p>Testing deserves a word. Quantum results are random, so tests check <em>statistics</em>: run on a simulator with enough shots and assert that a probability or an expectation value is within a tolerance. Deterministic parts (circuit structure, encodings, post-processing) get ordinary unit tests.</p>`
        }
      ],
      hood: [{ title: 'Why “generated from inputs” matters', html: `<p>A circuit for one graph is data; an operation that builds the circuit for any graph is code. Only code can be versioned, reviewed, tested against many inputs and optimized once for everybody. That is the line between a quantum module and a circuit diagram, and it is why Q# operations take arrays and angles as parameters instead of hard-coding them.</p>` }],
      dev: [
        'Give every quantum algorithm a domain interface first, and a classical implementation behind it; add the quantum one as a second implementation.',
        'Pass shots, target and mitigation as options of the hybrid module, not as global settings.',
        'Test modules statistically on a simulator in CI; test the interface with a fake.'
      ],
      codes: [
        { title: 'Q#: a quantum module for QAOA on any graph', note: 'The circuit is generated from the edges and the angles. The same operation serves the square of Level 3, a 24-city network, or a test graph. Checked on the QDK simulator: for the Level 3 graph with γ = 0.28 and β = 1.26, the most frequent results are 0101 and 1010 (the best cuts).', code: `// One QAOA layer for MaxCut on any graph.
operation QaoaLayer(edges : (Int, Int)[], gamma : Double, beta : Double, qs : Qubit[]) : Unit {
    for (i, j) in edges {
        Rzz(2.0 * gamma, qs[i], qs[j]);      // cost layer: one phase per edge
    }
    for q in qs {
        Rx(2.0 * beta, q);                   // mixer layer
    }
}

// The module's entry point: inputs in, one sample out.
operation SampleCut(n : Int, edges : (Int, Int)[], gammas : Double[], betas : Double[]) : Result[] {
    use qs = Qubit[n];
    ApplyToEach(H, qs);
    for p in 0..Length(gammas) - 1 {
        QaoaLayer(edges, gammas[p], betas[p], qs);
    }
    return MResetEachZ(qs);
}` },
        { title: 'C#: a classical-quantum interface with a fallback', note: 'The application only knows <code>INetworkPartitioner</code>. The hybrid module is one implementation; a classical one is another; a test checks the contract on both.', code: `var graph = new Graph(4, [(0, 1), (1, 2), (2, 3), (3, 0), (0, 2)]);

INetworkPartitioner[] partitioners = [new GreedyPartitioner(), new QaoaPartitioner(new SimulatedQaoa())];
foreach (var p in partitioners)
{
    var groups = p.Partition(graph);
    Console.WriteLine($"{p.GetType().Name}: {groups} cuts {graph.Cut(groups)} links");
}

// The classical-quantum interface: domain terms only.
interface INetworkPartitioner { string Partition(Graph graph); }

record Graph(int Nodes, (int A, int B)[] Edges)
{
    public int Cut(string side) => Edges.Count(e => side[e.A] != side[e.B]);
}

sealed class GreedyPartitioner : INetworkPartitioner
{
    public string Partition(Graph g)
    {
        var side = new char[g.Nodes];
        for (int v = 0; v < g.Nodes; v++)
        {
            side[v] = '0';
            int cut0 = g.Edges.Count(e => (e.A == v && e.B < v && side[e.B] == '1') || (e.B == v && e.A < v && side[e.A] == '1'));
            int cut1 = g.Edges.Count(e => (e.A == v && e.B < v && side[e.B] == '0') || (e.B == v && e.A < v && side[e.A] == '0'));
            side[v] = cut1 > cut0 ? '1' : '0';
        }
        return new string(side);
    }
}

// The hybrid module: owns the samples and the post-processing; the QPU is behind an interface.
interface IQaoaBackend { IEnumerable<string> Sample(Graph g, int shots); }

sealed class QaoaPartitioner(IQaoaBackend backend, int shots = 400) : INetworkPartitioner
{
    public string Partition(Graph g) => backend.Sample(g, shots).MaxBy(g.Cut)!;
}

sealed class SimulatedQaoa : IQaoaBackend
{
    private readonly Random _rng = new(3);
    public IEnumerable<string> Sample(Graph g, int shots)
    {
        // Stand-in for the quantum module: biased toward good cuts, as QAOA is.
        string[] all = Enumerable.Range(0, 1 << g.Nodes).Select(x => Convert.ToString(x, 2).PadLeft(g.Nodes, '0')).ToArray();
        double[] w = all.Select(s => Math.Exp(1.2 * g.Cut(s))).ToArray();
        for (int i = 0; i < shots; i++)
        {
            double r = _rng.NextDouble() * w.Sum();
            int k = 0;
            while ((r -= w[k]) > 0) k++;
            yield return all[k];
        }
    }
}` }
      ],
      myths: [
        ['“Quantum code is too special for normal software engineering.”', 'Modules, interfaces, tests and versioning apply directly; what changes is that tests check statistics.'],
        ['“Hide everything behind the interface.”', 'Hide the qubits, not the costs: callers still need options for time, shots and quality.']
      ],
      keep: [
        'Quantum module: circuits generated from inputs, reusable and testable.',
        'Hybrid module: the quantum part, its loop and its processing, shipped together.',
        'Classical-quantum interface: domain terms only, with a classical fallback behind it.',
        'Operations patterns: archive, unified execution, hardware selection, testing, observability.'
      ],
      next: 'q-l4-checkpoint'
    },
    quiz: [
      { q: 'What makes a quantum module reusable?', options: ['Circuits generated from inputs', 'A fixed circuit for one input', 'A long list of gates', 'Measuring every qubit twice'], answer: 0, explain: 'Code, not a diagram.' },
      { q: 'What does a hybrid module contain?', options: ['Quantum part, loop and processing', 'Only the quantum circuit', 'Only the optimizer', 'Only the user interface'], answer: 0, explain: 'Everything that changes together.' },
      { q: 'What does a classical-quantum interface expose?', options: ['Domain inputs and outputs', 'Qubits and gate angles', 'Raw measurement counts', 'Device calibration data'], answer: 0, explain: 'A graph in, a partition out.' },
      { q: 'What does a quantum circuit translator do?', options: ['Converts circuits between formats', 'Translates the UI text', 'Explains circuits to users', 'Removes noise from results'], answer: 0, explain: 'For example to QIR or OpenQASM.' },
      { q: 'How are quantum modules tested?', options: ['Statistically, on a simulator', 'They can’t be tested', 'Only on real hardware', 'By reading the source'], answer: 0, explain: 'Probabilities within a tolerance.' }
    ]
  });
})();
