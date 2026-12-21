(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-warm-start', section: 'quantum', kind: 'lesson', category: 'Hybrid pattern', level: 3, circle: 2, minutes: 15,
    name: 'Warm start',
    tagline: 'Begin the quantum search from a good classical answer instead of from scratch: better results with the same short circuit.',
    lesson: {
      why: `<p>A variational algorithm that starts from nothing wastes most of its short circuit rediscovering what a classical heuristic already knows in milliseconds. <b>Warm start</b> hands the quantum algorithm a head start: an approximate classical solution, a relaxed problem’s answer, or angles that worked on a similar problem. It is cheap to add, and with today’s shallow circuits it often makes the difference between noise and a useful answer.</p>`,
      before: ['q-qaoa', 'q-vqe'],
      pattern: {
        name: 'Warm Start',
        intent: 'Improve or speed up a variational quantum algorithm by initializing its state or parameters from an approximate solution computed classically (or from a previous run).',
        figure: M(['q0', 'q1', 'q2', 'q3'], [[{ box: 'Classical solver', from: 0, to: 3, cls: 'un' }], [0, 1, 2, 3].map(q => ({ q, g: 'Ry θᵢ' })), [{ box: 'C(γ)', from: 0, to: 3, cls: 'or' }], [{ box: 'B̃(β)', from: 0, to: 3 }], [0, 1, 2, 3].map(q => ({ q, g: 'M' }))], 'Warm-start QAOA: a classical solution sets the start angles and the mixer', { regions: [{ from: 0, to: 1, label: 'warm start', cls: 'c-amber' }, { from: 2, to: 3, label: 'QAOA layer', cls: 'c-blue' }] }),
        figureCaption: 'Warm-start QAOA (Egger, Mareček and Woerner, 2021): a classical (relaxed or greedy) solution c sets each qubit’s start rotation θᵢ = 2·arcsin(√cᵢ), and the mixer B̃(β) rotates around that start instead of around X.',
        stages: ['prepare'],
        problem: 'A variational algorithm starting from a generic state or random parameters needs many iterations, may get stuck in poor local optima, and with few layers can’t get far from where it started.',
        solution: 'Compute an approximate solution classically: a relaxation (e.g. a continuous version of the problem), a greedy or local-search heuristic, the Hartree–Fock state in chemistry, or the optimal parameters of a related instance. Use it as the initial state, the initial parameters, or both, softened so the quantum part can still move away from it.',
        when: 'A classical heuristic gives decent but imperfect answers; the quantum part is shallow; similar instances are solved repeatedly (parameter transfer).',
        consequences: 'Better answers and fewer iterations for the same depth. But the result depends on the quality of the classical start; trusting it too much can trap the search in the classical answer’s neighborhood, and the comparison with the classical solver alone must stay honest.',
        known: 'Warm-start QAOA (Egger et al. 2021), Hartree–Fock initial states in VQE, parameter transfer between graphs and between bond lengths, layer-by-layer initialization of QAOA.',
        related: ['q-qaoa', 'q-vqe', 'q-vqa', 'q-initialization'],
        source: DPS.q.hybSource
      },
      concepts: [
        {
          title: 'Start where the classical solver left off',
          picture: `<p>A treasure hunter with a rough map searches around the marked spot instead of digging all over the island. If the map is slightly off, they widen the circle; if they trust it blindly and it is wrong, they never find the treasure.</p>`,
          guide: { see: 'QAOA with one layer on the same graph as the previous lesson. A classical solver suggested the cut 1010. With the warm start on, each qubit starts tilted toward that answer; the slider ε sets how strongly. The table shows the expected cut and the chance of an optimal cut, at the start and after optimizing the two angles.', play: ['Untick the warm start: standard QAOA reaches an expected cut of about 3.2 and an optimal answer about a third of the time.', 'Tick it with ε = 0.25: about 3.5 and 60%, with the same circuit depth.', 'Move ε to 0.5: the warm start disappears and you are back to standard QAOA.', 'Move ε toward 0.05: the start is almost the classical answer itself.'], keep: 'The quantum circuit is just as short, but it starts close to a good answer. ε controls how much you trust the classical solution; a softened start keeps room to improve on it.' },
          see: { widget: 'qwarm' },
          name: `<p>In <dfn>warm-start QAOA</dfn> a classical value cᵢ ∈ [ε, 1 − ε] per variable sets the start state Π Ry(2·arcsin√cᵢ)|0⟩ and a matching mixer. The <dfn>regularization</dfn> ε keeps the start from being a single basis state, which the mixer could not escape.</p>`
        },
        {
          title: 'Three kinds of warm start',
          picture: `<p>Starting a run halfway up the hill, starting with the gear settings that worked last time, or starting from yesterday’s finish line. All save effort; each fits a different situation.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Warm start</th><th>What is reused</th><th>Typical use</th></tr></thead><tbody>
<tr><td>Initial state from a classical solution</td><td>A greedy, relaxed or Hartree–Fock answer</td><td>QAOA, VQE in chemistry</td></tr>
<tr><td>Initial parameters from a similar problem</td><td>The angles that worked on a related instance</td><td>Many graphs of the same kind; scanning a molecule’s bond length</td></tr>
<tr><td>Layer by layer</td><td>The best angles for p layers as the start for p + 1</td><td>Growing QAOA depth step by step</td></tr>
</tbody></table></div>` },
          name: `<p>Reusing parameters across instances is called <dfn>parameter transfer</dfn> or <dfn>parameter concentration</dfn>: for many problem families, good QAOA angles hardly change from one instance to the next.</p>`
        }
      ],
      hood: [{ title: 'Why a softened start', html: `<p>If cᵢ is exactly 0 or 1, the start state is a single basis state, the eigenstate of the warm mixer, and the circuit can’t move: QAOA would return the classical answer unchanged. Pulling cᵢ toward ½ by ε restores superposition. With ε = ½ every qubit starts in |+⟩ and the method becomes standard QAOA, which is a useful check of any implementation.</p>` }],
      dev: [
        'Always run the classical solver alone and report its result next to the warm-started quantum one: the claim is “better than the warm start”, not “better than nothing”.',
        'Keep a cache of good parameters per problem family; it is the cheapest warm start there is.',
        'Treat ε as a hyperparameter and test several values.'
      ],
      codes: [
        { title: 'Q#: start each qubit near the classical answer', fig: M(['q0', 'q1', 'q2', 'q3'], [[{ q: 0, g: 'Ry 120°' }, { q: 1, g: 'Ry 60°' }, { q: 2, g: 'Ry 120°' }, { q: 3, g: 'Ry 60°' }], [0, 1, 2, 3].map(q => ({ q, g: 'M' }))], 'A warm-start state for the cut 1010 with epsilon 0.25'), code: `import Std.Math.*;

// Warm start: a classical relaxation says node i is on side 1 with "probability" c[i].
operation Main() : Result[] {
    let c = [0.75, 0.25, 0.75, 0.25];       // greedy cut 1010, softened (eps = 0.25)
    use qs = Qubit[4];
    for i in 0..3 {
        Ry(2.0 * ArcSin(Sqrt(c[i])), qs[i]);  // start near the classical answer
    }
    return MResetEachZ(qs);                 // 1010 most often (about 32%), never certain
}` },
        { title: 'C#: a greedy classical cut to warm-start from', code: `(int, int)[] edges = [(0, 1), (1, 2), (2, 3), (3, 0), (0, 2)];
int n = 4;
int[] side = new int[n];

// Greedy: move one node at a time to the other side while that cuts more edges.
bool improved = true;
while (improved)
{
    improved = false;
    for (int v = 0; v < n; v++)
    {
        int before = Cut(side);
        side[v] ^= 1;
        if (Cut(side) > before) improved = true; else side[v] ^= 1;
    }
}
double eps = 0.25;
double[] c = side.Select(s => s == 1 ? 1 - eps : eps).ToArray();
Console.WriteLine($"greedy cut {string.Concat(side)} cuts {Cut(side)}; warm start c = [{string.Join(", ", c)}]");

int Cut(int[] s) => edges.Count(e => s[e.Item1] != s[e.Item2]);` }
      ],
      myths: [
        ['“A warm start makes the quantum part unnecessary.”', 'It gives a start; the quantum part should improve on it. If it never does, the honest conclusion is to use the classical solver.'],
        ['“The more you trust the classical answer, the better.”', 'Trust it completely and the circuit can’t move away from it, even if it is wrong.']
      ],
      keep: [
        'Warm start: initialize the state or the parameters from a classical or earlier solution.',
        'Soften the start (ε) so the quantum part can still explore.',
        'Same circuit depth, better answers and fewer iterations.',
        'Report the classical start next to the quantum result.'
      ],
      next: 'q-kernel'
    },
    quiz: [
      { q: 'What does a warm start reuse?', options: ['A classical or earlier solution', 'A random seed only', 'The noise of the device', 'A deeper circuit'], answer: 0, explain: 'State, parameters, or both.' },
      { q: 'What happens with ε = 0.5 in warm-start QAOA?', options: ['It becomes standard QAOA', 'It returns the classical answer', 'The circuit fails', 'It needs more qubits'], answer: 0, explain: 'Every qubit starts in |+⟩.' },
      { q: 'Why not set the start exactly to the classical answer?', options: ['The circuit could not move away from it', 'Q# forbids basis states', 'It costs more qubits', 'It makes the circuit deeper'], answer: 0, explain: 'A basis state is stuck under the warm mixer.' },
      { q: 'Which is a warm start used in chemistry VQE?', options: ['The Hartree–Fock state', 'A GHZ state', 'The QFT of the data', 'A random state'], answer: 0, explain: 'The classical mean-field solution.' },
      { q: 'What must you report next to a warm-started result?', options: ['The classical solver’s own result', 'The qubit temperature', 'The number of lines of code', 'Nothing more'], answer: 0, explain: 'Otherwise the comparison is unfair.' }
    ]
  });
})();
