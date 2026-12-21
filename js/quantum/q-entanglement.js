(function () {
  DPS.registerPattern({
    id: 'q-entanglement', section: 'quantum', kind: 'lesson', category: 'Foundations', level: 0, circle: 1, minutes: 16,
    name: 'Entanglement: linked answers',
    tagline: 'Two qubits can share one state that neither has on its own: read one and you know the other. It is a resource, not a messaging trick.',
    lesson: {
      why: `<p>In the last lesson every qubit was prepared on its own. Quantum computers become truly different when qubits <b>depend on each other</b>. Einstein called it “spooky action at a distance”, and it is the second ingredient (after superposition) of every quantum algorithm. Here you will build it with two gates and see exactly what it does and doesn’t do.</p>`,
      before: ['q-registers'],
      concepts: [
        {
          title: 'CNOT: a NOT with a condition',
          picture: `<p>A hallway light with two switches, wired so that the second switch flips the light only when the first one is on. In code: <code>if (a) b = !b;</code>. That is a CNOT. On ordinary bits it is just a conditional flip. On a qubit in superposition, the condition itself is undecided.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Before (q0 q1)</th><th>After CNOT (q0 controls q1)</th></tr></thead><tbody>
<tr><td>|00⟩</td><td>|00⟩</td></tr><tr><td>|01⟩</td><td>|01⟩</td></tr><tr><td>|10⟩</td><td><b>|11⟩</b></td></tr><tr><td>|11⟩</td><td><b>|10⟩</b></td></tr></tbody></table></div>
<p class="small">Where q0 is 1, q1 flips. In a circuit drawing, the control is a dot ● on q0’s line and the target a ⊕ on q1’s line.</p>` },
          name: `<p>The <dfn>CNOT</dfn> (controlled NOT, <code>CX</code>) is a two-qubit gate: it applies X to the <dfn>target</dfn> qubit for the part of the state where the <dfn>control</dfn> qubit is 1. Like every gate it is reversible: CNOT twice does nothing.</p>`
        },
        {
          title: 'H plus CNOT: a Bell pair',
          picture: `<p>A magician tosses a coin to choose a color, then seals two cards of <em>that same</em> color, both red or both black, in two envelopes. You open your envelope in Athens, your friend opens theirs in Tokyo, and the colors always match. With qubits the color is not decided in advance, and yet they still always match.</p>`,
          guide: { title: 'How to use the Bell pair bench (start here)', see: 'A tiny circuit: H on q0, then CNOT with q0 as control, then measure both. The bars show the four combinations at the current step.', play: ['Press <b>Next step</b> twice and read the text at each step.', 'After the CNOT, only |00⟩ and |11⟩ have a chance. Press <b>Measure both</b>: the qubits agree.', 'Press <b>Make and measure 20 fresh pairs</b> a few times: about half 00, half 11, never 01 or 10.', 'Untick <b>Use CNOT</b> and repeat: now q1 never moves, and the two qubits are unrelated.'], keep: 'After H and CNOT, each qubit alone is a perfect coin toss, yet the two always agree. Neither qubit has a state of its own; only the pair has one. That is entanglement.' },
          see: { widget: 'qbell' },
          name: `<p>The state <code>0.71|00⟩ + 0.71|11⟩</code> is a <dfn>Bell state</dfn> (or Bell pair). Two qubits are <dfn>entangled</dfn> when their shared state can’t be written as two separate one-qubit states. A Bell pair is the simplest example and the standard way to create entanglement: <b>H, then CNOT</b>. Level 1 meets this as the <em>Creating Entanglement</em> pattern.</p>`
        },
        {
          title: 'Linked, but no messages',
          picture: `<p>Back to the envelopes: when you see red in Athens, you instantly know Tokyo has red. Nothing travelled, and you can’t <em>choose</em> red to send a signal. You only learn what your friend will see. Entanglement works the same way: the results are linked, but each one alone is random, so no message can ride on it.</p>`,
          see: { html: `<div class="q-compare"><div><h4>What entanglement gives</h4><ul><li>Results that agree (or disagree) perfectly.</li><li>Correlations stronger than any classical trick can produce (Bell’s theorem).</li><li>A resource for algorithms, teleportation and secure keys.</li></ul></div><div><h4>What it does not give</h4><ul><li>Faster-than-light messages: each side sees random bits.</li><li>A way to read both qubits’ “hidden values”: there are none.</li><li>A copy of a qubit (no-cloning still holds).</li></ul></div></div>` },
          name: `<p>Measurements on entangled qubits are <dfn>correlated</dfn>, but each outcome alone is random, so entanglement can’t carry information by itself (the <dfn>no-signaling</dfn> principle). John Bell (1964) showed that these correlations can’t be explained by hidden values decided in advance; experiments since the 1980s confirmed it (Nobel Prize 2022 for Aspect, Clauser and Zeilinger).</p>`
        },
        {
          title: 'Why algorithms need it',
          picture: `<p>A team where everyone works alone is just many individuals. A team that coordinates can do things no individual can. Qubits that never entangle can be simulated one by one, cheaply. Entanglement is what forces the full 2ⁿ description and lets a computation link all the qubits together.</p>`,
          see: { html: `<div class="q-compare"><div><h4>No entanglement</h4><p>n qubits = n separate arrows: 2n numbers describe them. Easy to simulate on a laptop, even for thousands of qubits.</p></div><div><h4>Entanglement</h4><p>Only the whole register has a state: all 2ⁿ amplitudes are needed. This is where quantum computers leave classical ones behind.</p></div></div>` },
          name: `<p>Without entanglement a quantum computer could be simulated efficiently, so every algorithm with a real speedup creates entanglement. But entanglement alone is not enough either: the algorithm still needs interference to make the right answer likely (Circle 2).</p>`
        }
      ],
      hood: [
        {
          title: 'Why a Bell pair is not a product state',
          html: `<p>A product state has amplitudes ac, ad, bc, bd (previous lesson). For a Bell pair we need ad = 0 and bc = 0 (no |01⟩, no |10⟩) but ac ≠ 0 and bd ≠ 0. From ad = 0, a or d is zero, but both a and d appear in the non-zero products ac and bd. No numbers fit, so the pair can’t be split into two separate qubits.</p>`
        },
        {
          title: 'The four Bell states',
          html: `<p>Apply X or Z to one qubit of a Bell pair and you get the other three: <code>0.71(|00⟩ − |11⟩)</code>, <code>0.71(|01⟩ + |10⟩)</code> and <code>0.71(|01⟩ − |10⟩)</code>. Together they are the Bell basis, used by teleportation and superdense coding.</p>`
        }
      ],
      dev: [
        'Q#: <code>CNOT(control, target)</code>, also written <code>CX</code>. Many Q# operations have a <code>Controlled</code> version: <code>Controlled X([control], target)</code> is the same as CNOT.',
        'Measure entangled qubits together and compare in classical code: in Q#, return a tuple or use <code>MResetEachZ(qs)</code> for an array.',
        'In a C# simulator, CNOT is a swap of pairs of amplitudes: wherever the control bit is 1, exchange the amplitudes whose target bit differs.'
      ],
      codes: [
        { title: 'Q#: a Bell pair', fig: DPS.q.miniCircuit(['a |0⟩', 'b |0⟩'], [[{ q: 0, g: 'H' }], [{ c: 0, t: 1 }], [{ q: 0, g: 'M' }, { q: 1, g: 'M' }]], 'H, CNOT, measure both'), code: `operation Main() : (Result, Result) {
    use (a, b) = (Qubit(), Qubit());
    H(a);
    CNOT(a, b);                        // a and b are now entangled
    return (MResetZ(a), MResetZ(b));   // (Zero, Zero) or (One, One)
}` },
        { title: 'C#: CNOT on four amplitudes', code: `using System.Numerics;

double s = 1 / Math.Sqrt(2);
// Amplitudes in the order |00⟩, |01⟩, |10⟩, |11⟩ (q0 first).
Complex[] pair = [s, 0, s, 0];             // after H on q0: |00⟩ or |10⟩
(pair[2], pair[3]) = (pair[3], pair[2]);   // CNOT: where q0 is 1, flip q1
// pair is now [0.71, 0, 0, 0.71]: only |00⟩ and |11⟩ are possible
Console.WriteLine(string.Join(", ", pair.Select(a => a.Real.ToString("F2"))));` }
      ],
      myths: [
        ['“Entanglement sends signals faster than light.”', 'Each side sees random results. Only when the two lists are compared, by ordinary communication, does the link show.'],
        ['“The qubits had matching values all along, like socks in a drawer.”', 'Bell’s theorem and decades of experiments rule out such hidden values.'],
        ['“Entangled qubits must be close together.”', 'Entanglement has been kept across more than 1,000 km (satellite experiments). Distance doesn’t break it; noise does.']
      ],
      keep: [
        'CNOT flips the target where the control is 1. H, then CNOT, makes a Bell pair: 0.71|00⟩ + 0.71|11⟩.',
        'Entangled qubits have no state of their own; only the group has one.',
        'Their results are perfectly linked but individually random: no messages, no hidden values.',
        'Entanglement is needed for any real quantum speedup, together with interference.'
      ],
      next: 'q-circuits'
    },
    quiz: [
      { q: 'CNOT with q0 as control acts on |10⟩. What is the result?', options: ['|11⟩', '|10⟩', '|00⟩', '|01⟩'], answer: 0, explain: 'q0 is 1, so q1 flips from 0 to 1.' },
      { q: 'Which two gates create a Bell pair from |00⟩?', options: ['H on q0, then CNOT from q0 to q1', 'X on q0, then X on q1', 'H on q0 and H on q1', 'CNOT first, then H on q1'], answer: 0, explain: 'H gives q0 a superposition; CNOT copies the “undecided” bit into the link.' },
      { q: 'You measure q0 of a Bell pair and get 1. What will q1 give?', options: ['1, for sure', '0, for sure', '50/50', 'It can’t be measured anymore'], answer: 0, explain: 'In 0.71|00⟩ + 0.71|11⟩ the two qubits always agree.' },
      { q: 'Why can’t entanglement send a message?', options: ['Each side alone sees random results', 'It is too slow', 'The qubits must touch', 'Only because hardware is noisy'], answer: 0, explain: 'You can’t choose your result, so nothing can be encoded in it.' },
      { q: 'Why do quantum speedups need entanglement?', options: ['Without it, a simulator could follow each qubit on its own, cheaply', 'It makes every gate run faster on the hardware', 'It removes the noise from the measured results', 'It copies qubits so they can be read twice'], answer: 0, explain: 'Unentangled qubits need only 2 numbers each, not 2ⁿ in total.' }
    ]
  });
})();
