(function () {
  DPS.registerPattern({
    id: 'q-registers', section: 'quantum', kind: 'lesson', category: 'Foundations', level: 0, circle: 1, minutes: 14,
    name: 'Many qubits: 2ⁿ possibilities',
    tagline: 'n qubits have 2ⁿ possible answers, and their state needs one amplitude for each. That doubling is the source of both the power and the difficulty.',
    lesson: {
      why: `<p>One qubit is a nice toy. Real programs use many qubits together, called a <b>register</b>. Here a surprising thing happens: to write down the state of n qubits you need 2ⁿ numbers, not n. Fifty qubits already need more numbers than any computer on Earth can store. This lesson shows where that comes from, and what it does and does not buy you.</p>`,
      before: ['q-bits', 'q-gates'],
      concepts: [
        {
          title: 'Three bits, eight combinations',
          picture: `<p>A bike lock with three dials, each 0 or 1, has 2 × 2 × 2 = 8 combinations, from 000 to 111. Add a dial and the combinations double. A classical register of three bits holds <em>one</em> of those eight at a time.</p>`,
          see: { html: `<div class="q-combos">${['000', '001', '010', '011', '100', '101', '110', '111'].map(c => `<span class="q-ket">|${c}⟩</span>`).join('')}</div><p class="small">Three qubits also have these eight possible answers when measured. The question is what they hold <em>before</em> the measurement.</p>` },
          name: `<p>A <dfn>quantum register</dfn> is a group of qubits used together. Measuring n qubits gives n bits: one of 2ⁿ <dfn>basis states</dfn>, written as a ket of n digits such as <code>|101⟩</code>. In this course the digits are read left to right as q0, q1, q2, the same order Q#’s <code>DumpMachine</code> uses.</p>`
        },
        {
          title: 'One amplitude for every combination',
          picture: `<p>Imagine a mixing desk with one slider for every combination of the lock: eight sliders for three dials. The state of three qubits is the setting of all eight sliders at once. Each slider’s value, squared, is the chance of that combination.</p>`,
          guide: { see: 'Choose a state for each qubit: |0⟩, |1⟩ or 50/50. The bars show all 2ⁿ combinations and their chances.', play: ['Start with all qubits at |0⟩: only |00⟩ is possible.', 'Set q0 to 50/50: two combinations become possible, |00⟩ and |10⟩.', 'Set both qubits to 50/50: all four are equally likely, 25% each.', 'Switch to 3 qubits and set all three to 50/50: eight bars of 12.5%.'], keep: 'Each extra qubit in superposition doubles the number of combinations that carry an amplitude. Describing the register means describing all of them.' },
          see: { widget: 'qregister' },
          name: `<p>The state of n qubits is a list of 2ⁿ amplitudes, one per basis state, and their squares add up to 1. When each qubit is prepared on its own, the register is in a <dfn>product state</dfn> and the 2ⁿ amplitudes are just products of the qubits’ own amplitudes. The interesting states, where qubits depend on each other, come in the next lesson.</p>`
        },
        {
          title: 'Doubling gets out of hand',
          picture: `<p>The legend of the chessboard: one grain of rice on the first square, two on the second, four on the third, doubling each time. By square 64 there is more rice than the world has ever grown. Simulating qubits on a normal computer is that chessboard.</p>`,
          guide: { see: 'How many numbers a classical computer needs to store the state of n qubits, and how much memory that is in a C# simulator, at 16 bytes per complex number.', play: ['Set 10 qubits: 1,024 numbers, 16 KB.', 'Set 30 qubits: 16 GB, a good laptop’s memory.', 'Set 50 qubits: 16 PB, more than any supercomputer.', 'Move one step at a time and watch each qubit double the memory.'], keep: 'Classical simulation of quantum computers is exact but expensive: it stops somewhere around 40 to 50 qubits. That is one reason people expect real quantum hardware to do things classical machines can’t.' },
          see: { widget: 'qgrow' },
          name: `<p>The 2ⁿ size of the state is called the <dfn>exponential state space</dfn>. A <dfn>state-vector simulator</dfn> stores all 2ⁿ amplitudes and so is limited to roughly 30 qubits on a laptop and about 45 to 50 on the largest supercomputers. Special simulators can go further for special circuits.</p>`
        },
        {
          title: 'Big space, small window',
          picture: `<p>A library with a billion books, but you may borrow only one, chosen by a lottery weighted by how the shelves are arranged. The size of the library is impressive; what you can take home is one book. Quantum algorithms are the art of arranging the shelves so the lottery picks the book you need.</p>`,
          see: { html: `<div class="q-compare"><div><h4>What the state holds</h4><p>2ⁿ amplitudes. For 300 qubits, more numbers than atoms in the visible universe.</p></div><div><h4>What one measurement gives</h4><p>n bits. For 300 qubits, 300 bits: less than one line of this page.</p></div></div>` },
          name: `<p>A register of n qubits can carry 2ⁿ amplitudes, but a measurement returns only n bits. This limit (related to <dfn>Holevo’s bound</dfn>) is why quantum computers are not giant parallel memories. The power must come from making amplitudes cancel and add up so that the n bits you read are the right ones.</p>`
        }
      ],
      hood: [
        {
          title: 'Product states: multiply the amplitudes',
          html: `<p>Two independent qubits a|0⟩ + b|1⟩ and c|0⟩ + d|1⟩ together have the amplitudes <code>ac</code> for |00⟩, <code>ad</code> for |01⟩, <code>bc</code> for |10⟩ and <code>bd</code> for |11⟩. This is the <b>tensor product</b>. Two qubits at 50/50 give 0.71 × 0.71 = 0.5 for each of the four, a chance of 25%.</p>`
        }
      ],
      dev: [
        'Q# allocates registers with <code>use qs = Qubit[n];</code> and applies a gate to all of them with <code>ApplyToEach(H, qs)</code>.',
        'A C# state-vector simulator keeps a <code>Complex[1 &lt;&lt; n]</code>. The memory doubles with every qubit, so check n before you allocate.',
        'The QDK’s <b>resource estimator</b> answers the opposite question for real hardware: how many physical qubits and how much time a program would need (Level 4).'
      ],
      codes: [
        { title: 'Q#: three qubits, eight equal amplitudes', fig: DPS.q.miniCircuit(['q0 |0⟩', 'q1 |0⟩', 'q2 |0⟩'], [[{ q: 0, g: 'H' }, { q: 1, g: 'H' }, { q: 2, g: 'H' }]], 'H on each of three qubits'), code: `import Std.Diagnostics.*;

operation Main() : Unit {
    use qs = Qubit[3];       // three qubits, all |0⟩
    ApplyToEach(H, qs);      // each one 50/50
    DumpMachine();           // 8 amplitudes of 0.3536 each
    ResetAll(qs);
}` },
        { title: 'C#: the size of a state vector', code: `using System.Numerics;

foreach (int n in new[] { 20, 25, 30 })
{
    long amplitudes = 1L << n;                          // 2^n
    double megabytes = amplitudes * 16 / 1048576.0;     // a Complex is 16 bytes
    Console.WriteLine($"{n} qubits: {amplitudes:N0} amplitudes, {megabytes:N0} MB");
}

var state = new Complex[1 << 3];   // 3 qubits
state[0] = 1;                       // |000⟩` }
      ],
      myths: [
        ['“n qubits store 2ⁿ numbers you can use like memory.”', 'You can’t read them out: a measurement gives n bits. The amplitudes work only through interference.'],
        ['“A 100-qubit computer is 100 times bigger than a 1-qubit one.”', 'Its state space is 2¹⁰⁰ times bigger. That is why even modest qubit counts are hard to simulate.'],
        ['“If simulation is hard, quantum computers must be fast at everything.”', 'Being hard to simulate is not the same as being useful. Useful speedups need special algorithms (Level 1).']
      ],
      keep: [
        'n qubits have 2ⁿ possible answers, from |00…0⟩ to |11…1⟩.',
        'Their state is a list of 2ⁿ amplitudes, whose squares add up to 1.',
        'Each qubit doubles the memory a classical simulator needs: about 30 qubits on a laptop, 50 is out of reach.',
        'Measurement still returns only n bits, so the power must come from interference.'
      ],
      next: 'q-entanglement'
    },
    quiz: [
      { q: 'How many amplitudes describe the state of 4 qubits?', options: ['16', '4', '8', '32'], answer: 0, explain: '2⁴ = 16, one per combination from |0000⟩ to |1111⟩.' },
      { q: 'Two qubits, each at 50/50 and independent. What is the chance of |11⟩?', options: ['25%', '50%', '100%', '0%'], answer: 0, explain: 'All four combinations are equally likely: 0.71 × 0.71 = 0.5 amplitude, squared 25%.' },
      { q: 'You add one qubit to a simulation. What happens to the memory needed?', options: ['It doubles', 'It grows by 16 bytes', 'It stays the same', 'It squares'], answer: 0, explain: 'The number of amplitudes goes from 2ⁿ to 2ⁿ⁺¹.' },
      { q: 'Measuring 300 qubits gives how much classical information?', options: ['300 bits', '2³⁰⁰ numbers', 'One number', 'Nothing'], answer: 0, explain: 'Each qubit gives one bit when measured.' },
      { q: 'In this course, what does |01⟩ mean?', options: ['q0 is 0 and q1 is 1', 'q0 is 1 and q1 is 0', 'The number 01 in decimal', 'A qubit that is half 0, half 1'], answer: 0, explain: 'Digits are read left to right as q0, q1, like DumpMachine shows them.' }
    ]
  });
})();
