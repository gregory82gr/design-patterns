(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-qaoa', section: 'quantum', kind: 'lesson', category: 'Hybrid pattern', level: 3, circle: 2, minutes: 20,
    name: 'QAOA (alternating operator ansatz)',
    tagline: 'Alternate a layer that rewards good answers with a layer that mixes, tune the two angles classically, and sample good solutions to optimization problems.',
    lesson: {
      why: `<p>Scheduling, routing, portfolio selection and chip layout are combinatorial optimization problems: many yes/no decisions and a cost to minimize. The <b>Quantum Approximate Optimization Algorithm</b> (QAOA, Farhi, Goldstone and Gutmann 2014) is the VQA designed for them. Its ansatz is not generic: it is built from the problem itself, alternating between “reward good answers” and “keep exploring”. The general recipe is called the <b>Alternating Operator Ansatz</b>; QAOA is its best-known case.</p>`,
      before: ['q-vqa', 'q-phase-shift'],
      pattern: {
        name: 'Alternating Operator Ansatz / QAOA', aka: 'AOA; Quantum Approximate Optimization Algorithm',
        intent: 'Approximate the best solution of a combinatorial optimization problem by alternating a phase-separating operator (from the cost function) and a mixing operator, with angles tuned by a classical optimizer.',
        figure: M(['q0', 'q1', 'q2', 'q3'], [[0, 1, 2, 3].map(q => ({ q, g: 'H' })), [{ box: 'C(γ₁)', from: 0, to: 3, cls: 'or' }], [{ box: 'B(β₁)', from: 0, to: 3 }], [{ box: 'C(γ₂)', from: 0, to: 3, cls: 'or' }], [{ box: 'B(β₂)', from: 0, to: 3 }], [0, 1, 2, 3].map(q => ({ q, g: 'M' }))], 'QAOA with two layers', { regions: [{ from: 0, to: 0, label: 'uniform', cls: 'c-amber' }, { from: 1, to: 2, label: 'layer 1', cls: 'c-blue' }, { from: 3, to: 4, label: 'layer 2', cls: 'c-blue' }] }),
        figureCaption: 'Start in the uniform superposition. Each layer applies the cost operator C(γ) = e^(−iγH_C), which puts a phase on every answer according to its cost, and the mixer B(β) = e^(−iβΣX), which lets amplitude flow between answers. p layers have 2p angles.',
        stages: ['superpose', 'mark', 'interfere', 'measure', 'check'],
        problem: 'A combinatorial optimization problem with binary variables has far too many candidate solutions to check, and good classical heuristics may still leave value on the table.',
        solution: 'Write the cost as a function of the bits (a sum of Z and ZZ terms). Prepare the uniform superposition (QAOA) or another easy start state (AOA, e.g. respecting constraints). Apply p layers of cost operator and mixer, measure, and let a classical optimizer tune the 2p angles to maximize the expected quality. Keep the best sampled solution.',
        when: 'Problems with a short cost description: MaxCut, scheduling, satisfiability, portfolio and routing problems expressed as QUBO; noisy hardware with shallow circuits.',
        consequences: 'A problem-shaped ansatz with very few parameters. Approximation quality grows with p, but so does depth; for small p, good classical algorithms often match it. Constraints need penalties or special mixers (the AOA generalization).',
        known: 'MaxCut experiments by Google (2021) and others, portfolio optimization and scheduling prototypes, QUBO solvers in cloud quantum platforms.',
        related: ['q-vqa', 'q-warm-start', 'q-uniform', 'q-phase-shift'],
        source: DPS.q.hybSource
      },
      concepts: [
        {
          title: 'MaxCut: split a graph to cut as many edges as possible',
          picture: `<p>Seat guests at two tables so that as many pairs of rivals as possible sit apart. Every guest is a bit (table 0 or table 1); every rivalry that ends up across tables counts as a cut edge. With 4 guests there are 16 seatings; with 50 there are about a quadrillion.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Seating (q0 q1 q2 q3)</th><th>Edges cut (of 5)</th></tr></thead><tbody>
<tr><td>0000 or 1111</td><td>0</td></tr><tr><td>0011, 1100, 0110, 1001</td><td>3</td></tr><tr><td>0001, 0010, 0100, 1000 and their opposites</td><td>2 or 3</td></tr><tr><td><b>0101 or 1010</b></td><td><b>4 (the best)</b></td></tr>
</tbody></table></div><p class="small">The graph: a square q0–q1–q2–q3 plus the diagonal q0–q2. The diagonal can never be cut together with all four sides, so the best cut is 4.</p>` },
          name: `<p><dfn>MaxCut</dfn> is the standard test problem for QAOA. Its cost is a sum over edges of (1 − Z<sub>a</sub>Z<sub>b</sub>)/2: each ZZ term is +1 if the two ends are on the same side and −1 if they are cut.</p>`
        },
        {
          title: 'Two angles, one landscape',
          picture: `<p>Two knobs on a radio: one for frequency, one for fine tuning. With one layer, QAOA has exactly two knobs, γ for the cost layer and β for the mixer. The map shows how good the reception is for every pair of positions.</p>`,
          guide: { see: 'Left: the graph, colored by the most likely answer. Right: a heat map of the expected cut for every pair of angles (γ, β), darker is better. Below: the most likely answers with how many edges each one cuts.', play: ['Click dark cells: the answers are near-random, expected cut about 2.5.', 'Press <b>Optimizer: climb from here</b>: it walks to a dark cell, and 1010 and 0101 rise to the top.', 'Try <b>Random start</b> a few times: sometimes the climb stops on a smaller hill (a local optimum).'], keep: 'With p = 1 the best angles give an expected cut of about 3.2 of 4 and an optimal answer about a third of the time. You keep the best sampled answer, and you check its cut classically.' },
          see: { widget: 'qqaoa' },
          name: `<p>The <dfn>cost layer</dfn> e<sup>−iγH<sub>C</sub></sup> is a phase oracle that marks answers by their cost (Phase shift), and the <dfn>mixer</dfn> e<sup>−iβΣX</sup> lets amplitudes interfere. QAOA with p → ∞ layers reaches the optimum (it approximates adiabatic quantum computing); in practice p is small.</p>`
        }
      ],
      hood: [{ title: 'The cost layer as gates', html: `<p>e<sup>−iγZ<sub>a</sub>Z<sub>b</sub></sup> is a CNOT from a to b, an Rz(2γ) on b, and the CNOT again: the phase depends only on whether the two bits agree. The mixer is an Rx(2β) on every qubit. A graph with m edges needs 2m CNOTs per layer, so dense graphs and hardware with limited connectivity get deep quickly.</p>` }],
      dev: [
        'Formulate the problem as a QUBO (quadratic unconstrained binary optimization) first; most QAOA tools take that as input, and so do classical solvers you should compare against.',
        'Reuse angles: good angles for one graph are often good for similar graphs (parameter transfer), and angles for p layers are a good start for p + 1 (warm start, next lesson).',
        'Always report the best sampled solution together with its classically computed cost, and the classical baseline.'
      ],
      codes: [
        { title: 'Q#: QAOA for MaxCut, one layer', fig: M(['q0', 'q1', 'q2', 'q3'], [[0, 1, 2, 3].map(q => ({ q, g: 'H' })), [{ c: 0, t: 1 }], [{ q: 1, g: 'Rz 2γ' }], [{ c: 0, t: 1 }], [{ box: '… 4 more edges', from: 0, to: 3, cls: 'or' }], [0, 1, 2, 3].map(q => ({ q, g: 'Rx 2β' })), [0, 1, 2, 3].map(q => ({ q, g: 'M' }))], 'QAOA: H layer, one ZZ phase per edge, Rx mixer', { regions: [{ from: 1, to: 4, label: 'cost layer', cls: 'c-green' }, { from: 5, to: 5, label: 'mixer', cls: 'c-blue' }] }), code: `import Std.Math.*;
import Std.Arrays.*;

// MaxCut on a square of 4 nodes with one diagonal (edges below), QAOA with p = 1.
operation Qaoa(edges : (Int, Int)[], gamma : Double, beta : Double) : Result[] {
    use qs = Qubit[4];
    ApplyToEach(H, qs);                              // uniform superposition
    for (a, b) in edges {                            // cost layer: exp(-i gamma Z_a Z_b)
        within { CNOT(qs[a], qs[b]); } apply { Rz(2.0 * gamma, qs[b]); }
    }
    for q in qs { Rx(2.0 * beta, q); }               // mixer layer
    return MResetEachZ(qs);
}

operation Main() : Result[] {
    let edges = [(0, 1), (1, 2), (2, 3), (3, 0), (0, 2)];
    return Qaoa(edges, 0.28, 1.26);   // angles found by a classical optimizer
}` },
        { title: 'C#: the classical baseline (brute force) and the check', code: `(int, int)[] edges = [(0, 1), (1, 2), (2, 3), (3, 0), (0, 2)];
int n = 4;

int Cut(int x) => edges.Count(e => Bit(x, e.Item1) != Bit(x, e.Item2));
int Bit(int x, int q) => (x >> (n - 1 - q)) & 1;          // q0 is the leftmost bit

int best = Enumerable.Range(0, 1 << n).Max(Cut);
var optimal = Enumerable.Range(0, 1 << n).Where(x => Cut(x) == best).Select(x => Convert.ToString(x, 2).PadLeft(n, '0'));
Console.WriteLine($"best cut {best}: {string.Join(", ", optimal)}");

// Check a sample that came back from the QPU.
string sample = "1010";
Console.WriteLine($"sample {sample} cuts {Cut(Convert.ToInt32(sample, 2))} edges");` }
      ],
      myths: [
        ['“QAOA solves NP-hard problems efficiently.”', 'It is a heuristic that gives approximate answers. No quantum algorithm is known to solve NP-hard problems in polynomial time.'],
        ['“The measured answer is always the best one.”', 'It is a sample. You run many shots, keep the best one, and check it classically.']
      ],
      keep: [
        'QAOA: uniform start, then p layers of cost operator C(γ) and mixer B(β), angles tuned classically.',
        'The cost layer is a phase oracle; the mixer makes amplitudes interfere.',
        'The Alternating Operator Ansatz generalizes it (other start states and mixers, e.g. for constraints).',
        'Approximate, heuristic, shallow for small p; compare with classical solvers.'
      ],
      next: 'q-warm-start'
    },
    quiz: [
      { q: 'What does the cost layer of QAOA do?', options: ['Gives each answer a phase by its cost', 'Measures all of the qubits', 'Resets the graph to zero', 'Copies the best answer out'], answer: 0, explain: 'It is a phase oracle for the cost.' },
      { q: 'How many angles does QAOA with p = 3 layers have?', options: ['6', '3', '9', '1'], answer: 0, explain: '2p: one γ and one β per layer.' },
      { q: 'Which state does standard QAOA start from?', options: ['The uniform superposition', 'All ones', 'A Bell state', 'A random basis state'], answer: 0, explain: 'H on every qubit.' },
      { q: 'What is MaxCut?', options: ['Split nodes to cut the most edges', 'Find the shortest path', 'Factor a number', 'Sort a list of numbers'], answer: 0, explain: 'Two groups, maximize edges between them.' },
      { q: 'What should you do with the answers QAOA returns?', options: ['Keep the best and check it classically', 'Trust the very first sample', 'Average all the bit strings', 'Throw them all away'], answer: 0, explain: 'Samples are candidates.' }
    ]
  });
})();
