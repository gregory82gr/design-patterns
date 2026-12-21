(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-verify', section: 'quantum', kind: 'lesson', category: 'Algorithm pattern', level: 1, circle: 3, minutes: 17,
    name: 'Speedup via verifying',
    tagline: 'Let the quantum computer guess, let a classical computer check, and repeat until the check passes.',
    lesson: {
      why: `<p>Quantum algorithms are probabilistic: a measurement gives a <em>likely</em> answer, not a sure one, and real hardware adds noise on top. Fortunately, many problems that are hard to solve are easy to check. Multiplying two factors is trivial; finding them is not. <b>Speedup via verifying</b> is the last Leymann pattern of Level 1: wrap the quantum part in a classical loop that checks each candidate and tries again when it is wrong. It is the pattern that turns a lab experiment into a dependable program, and the first step toward the hybrid patterns of Level 3.</p>`,
      before: ['q-qft', 'q-amplification'],
      pattern: {
        name: 'Speedup via Verifying', aka: 'Guess and check, Las Vegas loop',
        intent: 'Accept that the quantum part returns only a likely candidate; check every candidate with a fast classical test and repeat until one passes.',
        figure: `<svg class="q-svg q-loopfig" viewBox="0 0 390 165" role="img" aria-label="A loop: the quantum step proposes a candidate, a classical check accepts it or sends the loop back"><defs><marker id="vfa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="q-head"/></marker></defs><rect class="mc-box or" x="14" y="40" width="120" height="52" rx="8"/><text class="mc-t" x="74" y="62">Quantum step</text><text class="mc-s" x="74" y="80">likely candidate</text><rect class="mc-box" x="206" y="40" width="120" height="52" rx="8"/><text class="mc-t" x="266" y="62">Classical check</text><text class="mc-s" x="266" y="80">fast and certain</text><line class="q-flowline" x1="136" y1="66" x2="202" y2="66" marker-end="url(#vfa)"/><text class="mc-s" x="169" y="56">candidate</text><path class="q-flowline" d="M266,94 C266,140 74,140 74,98" marker-end="url(#vfa)"/><text class="mc-s" x="170" y="158">wrong: try again</text><line class="q-flowline" x1="328" y1="66" x2="384" y2="66" marker-end="url(#vfa)"/><text class="mc-s" x="356" y="56">right ✔</text></svg>`,
        figureCaption: 'The quantum step can fail, the check can’t. If one run succeeds with probability p, you need on average 1/p runs.',
        stages: ['measure', 'check'],
        problem: 'A quantum algorithm returns a correct answer only with some probability, and noise makes it worse. A program that trusts one measurement is unreliable.',
        solution: 'Choose problems (or reformulate them) so that a candidate can be checked classically in polynomial time. Run the quantum step, post-process the measurement into a candidate, verify it, and repeat on failure.',
        when: 'The answer is hard to find but easy to check: factoring, search with an oracle, satisfiability, many optimization problems (checking a solution meets a threshold).',
        consequences: 'Makes probabilistic and noisy quantum steps dependable. Costs extra runs: the expected number is 1/p. Doesn’t apply where checking is as hard as solving, or where the output is an estimate (like an energy) rather than a checkable object.',
        known: 'Shor’s algorithm (check that the factors multiply back), Grover search (check the found item with the oracle’s classical version), QAOA and other optimizers (keep the best checked solution).',
        related: ['q-qft', 'q-amplification', 'q-split'],
        source: 'Source: F. Leymann, Towards a Pattern Language for Quantum Algorithms (2019): “Speedup via Verifying”; Shor (1994) for the factoring example.'
      },
      concepts: [
        {
          title: 'Shor for 15: guess quantumly, check classically',
          picture: `<p>A detective who gets tips from an unreliable informant. Each tip takes a second to check against the evidence. The informant is right often enough that, after a few tips, the case is solved, and the detective never has to trust a tip blindly.</p>`,
          guide: { see: 'Shor’s algorithm for N = 15, all steps except the quantum one done for real. The table shows aˣ mod 15 repeating with a period r (one color per position in the cycle). The button simulates the quantum measurement, with the right chances.', play: ['Keep a = 7 and press <b>Run the quantum step and check</b> several times. Some runs give y = 0 or a wrong r and are rejected; others give r = 4 and the factors 3 and 5.', 'Pick a = 4 or 11: the period is 2, and the factors come out fast.', 'Pick a = 14: the period is right but gives only trivial factors. The check catches that too.'], keep: 'Every failed run is caught by cheap arithmetic: a check that aʳ mod 15 = 1, and multiplying the factors back. The quantum step never has to be trusted.' },
          see: { widget: 'qshor15' },
          name: `<p>An algorithm that may fail, but always knows when it failed, is a <dfn>Las Vegas</dfn> algorithm; repeating it until success gives a correct answer with an expected number of runs 1/p. Shor’s algorithm works this way: the quantum <dfn>period finding</dfn> proposes r, and gcd(a<sup>r/2</sup> ± 1, N) gives the factors.</p>`
        },
        {
          title: 'The whole of Shor in one picture',
          picture: `<p>An assembly line where only one station is exotic. Everything before and after it (picking a random number, a gcd, a check) runs on an ordinary computer. That division of labor is the start of the hybrid patterns.</p>`,
          see: { html: `<ol class="q-flow"><li class="cl"><b>Classical.</b> Pick a random a &lt; N. If gcd(a, N) &gt; 1, you got lucky: done.</li><li class="qu"><b>Quantum.</b> Function table of aˣ mod N for all x (Initialization, Uniform superposition, Function table, Uncompute).</li><li class="qu"><b>Quantum.</b> Inverse QFT on the x register, then measure y (Quantum Fourier transform).</li><li class="cl"><b>Classical.</b> Continued fractions turn y/2ⁿ into a candidate period r.</li><li class="cl"><b>Classical check.</b> Is aʳ mod N = 1 and r even? Then gcd(a<sup>r/2</sup> ± 1, N) are factors; multiply to confirm. If not, go back to step 1 (Speedup via verifying).</li></ol>` },
          name: `<p>Breaking RSA-2048 with Shor needs fault-tolerant hardware; a 2025 estimate by Gidney puts it at under a million noisy physical qubits running for about a week. That is why governments are moving to <dfn>post-quantum cryptography</dfn> now (.NET 10 ships ML-KEM and ML-DSA).</p>`
        }
      ],
      hood: [{ title: 'Why gcd(aʳᐟ² ± 1, N) gives factors', html: `<p>If aʳ ≡ 1 (mod N) with r even, then (a<sup>r/2</sup> − 1)(a<sup>r/2</sup> + 1) ≡ 0 (mod N). So N divides the product. Unless N divides one of the factors alone (the “trivial” case), each shares a proper factor with N, which gcd finds. For a random a, this works with probability at least ½.</p>` }],
      dev: [
        'Put the check in ordinary, tested code. The classical part of a quantum program is usually larger than the quantum part.',
        'Budget runs: if one run succeeds with probability p, plan about 1/p runs, and set a maximum so a broken device can’t loop forever.',
        'Log every candidate and every failed check. On real hardware, the failure rate tells you about the device’s noise.'
      ],
      codes: [
        { title: 'C#: Shor’s classical half, with the check', note: 'The quantum measurement is simulated; everything else is what a real program would run.', code: `using System.Numerics;

const int N = 15;
var rng = new Random(1);

foreach (int a in new[] { 14, 7, 7, 7, 11 })                // random picks in a real run
{
    if (BigInteger.GreatestCommonDivisor(a, N) > 1) { Console.WriteLine($"lucky: {a} shares a factor"); break; }

    int r = QuantumPeriodGuess(a, rng);                      // the quantum step (simulated)
    bool ok = r % 2 == 0 && BigInteger.ModPow(a, r, N) == 1;   // classical check
    if (!ok) { Console.WriteLine($"a = {a}: r = {r} rejected"); continue; }

    var h = BigInteger.ModPow(a, r / 2, N);
    var p = BigInteger.GreatestCommonDivisor(h - 1, N);
    var q = BigInteger.GreatestCommonDivisor(h + 1, N);
    if (p * q == N && p > 1 && q > 1) { Console.WriteLine($"a = {a}: {N} = {p} x {q}"); break; }
    Console.WriteLine($"a = {a}: trivial factors, try again");
}

// Stand-in for period finding: returns the true period or one of its divisors.
static int QuantumPeriodGuess(int a, Random rng)
{
    int r = 1;
    while (BigInteger.ModPow(a, r, N) != 1) r++;
    return rng.Next(3) == 0 ? Math.Max(1, r / 2) : r;
}` }
      ],
      myths: [
        ['“A quantum computer always gives the right answer.”', 'It gives a likely answer. Good programs check it and retry.'],
        ['“If you must check classically, the quantum part is useless.”', 'Checking is cheap; finding the candidate is what is hard. That is exactly the asymmetry the pattern exploits.']
      ],
      keep: [
        'Quantum steps propose; classical code verifies.',
        'Pick problems where checking is easy, even if solving is hard.',
        'Expected runs = 1/p; set a maximum and log failures.',
        'Shor = classical setup + quantum period finding + classical check.'
      ],
      next: 'q-l1-checkpoint'
    },
    quiz: [
      { q: 'What makes a problem fit Speedup via verifying?', options: ['Answers are easy to check', 'It has no answer', 'It needs no qubits', 'It is already fast classically'], answer: 0, explain: 'Hard to find, easy to check.' },
      { q: 'One run succeeds with probability 1/4. About how many runs do you expect?', options: ['4', '1', '16', '2'], answer: 0, explain: 'Expected runs = 1/p.' },
      { q: 'How does Shor’s algorithm verify its result?', options: ['By multiplying the factors back', 'By another quantum run', 'It doesn’t need to', 'By measuring twice'], answer: 0, explain: 'p × q = N is a trivial check.' },
      { q: 'In Shor for 15 with a = 7, the period is…', options: ['4', '2', '7', '15'], answer: 0, explain: '7, 4, 13, 1: it repeats every 4.' },
      { q: 'Which part of Shor runs on the quantum computer?', options: ['Period finding', 'The gcd', 'Picking a', 'Multiplying p and q'], answer: 0, explain: 'Everything else is classical.' }
    ]
  });
})();
