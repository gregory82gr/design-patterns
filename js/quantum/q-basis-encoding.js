(function () {
  const M = DPS.q.miniCircuit;
  DPS.registerPattern({
    id: 'q-basis-encoding', section: 'quantum', kind: 'lesson', category: 'Data encoding pattern', level: 2, circle: 0, minutes: 13,
    name: 'Basis encoding',
    tagline: 'Write a number’s binary digits into qubits, one digit per qubit. Simple, exact, and hungry for qubits.',
    lesson: {
      why: `<p>Level 1 assumed the data was already “in there”. Real programs start from data in a database or a file, and a quantum algorithm can only use it after it has been <b>encoded</b> into qubits. How you encode decides how many qubits you need, how deep the circuit gets, and which algorithms can use the result. Level 2 teaches the four encodings of the Quantum Computing Patterns Atlas, starting with the one every programmer already knows: binary.</p>`,
      before: ['q-initialization', 'q-function-table'],
      pattern: {
        name: 'Basis Encoding', aka: 'Binary encoding, computational basis encoding',
        intent: 'Represent a number (or any bit string) by putting each binary digit into its own qubit, so the register is in the single basis state that spells the number.',
        figure: M(['q0 |0⟩', 'q1 |0⟩', 'q2 |0⟩', 'q3 |0⟩'], [[{ q: 0, g: 'X' }, { q: 1, g: 'X' }, { q: 3, g: 'X' }], [{ box: 'U_f', from: 0, to: 3, cls: 'or' }]], 'X gates write 13 = 1101, then an arithmetic circuit uses it', { regions: [{ from: 0, to: 0, label: 'Basis encoding of 13', cls: 'c-amber' }, { from: 1, to: 1, label: 'arithmetic', cls: 'c-green' }] }),
        figureCaption: 'The number 13 is 1101 in binary: an X on q0, q1 and q3. All X gates run in the same time step. Arithmetic circuits (adders, comparators, oracles) then work on the digits.',
        stages: ['prepare'],
        problem: 'An algorithm needs to compute on numbers: add them, compare them, check a rule in an oracle. The numbers come from classical data.',
        solution: 'Convert each value to a fixed number of bits (integers directly, real numbers as fixed-point), allocate one qubit per bit and apply X where the bit is 1. Several values are stored side by side in separate registers.',
        when: 'The algorithm does arithmetic or logic on the values: oracles, Grover’s search over records, Shor’s modular arithmetic, quantum adders.',
        consequences: 'Exact and cheap: at most one gate per qubit, depth 1. But it needs as many qubits as bits, and a data set of N values with b bits needs N·b qubits if held at once. Precision of real numbers is limited by the bits you can afford.',
        known: 'Shor’s algorithm (the number to factor and the work registers), Grover oracles, quantum arithmetic libraries, the inputs of Deutsch–Jozsa and Bernstein–Vazirani.',
        related: ['q-quam-encoding', 'q-angle-encoding', 'q-amplitude-encoding', 'q-initialization'],
        source: DPS.q.encSource
      },
      concepts: [
        {
          title: 'Binary, written in qubits',
          picture: `<p>A row of light switches labeled 8, 4, 2, 1. To show 13, turn on 8, 4 and 1. Qubits work the same way: X turns a switch on, and since nothing is in superposition, reading them gives back 13 every time.</p>`,
          guide: { see: 'A slider for a number from 0 to 15. The circuit puts an X on every qubit whose binary digit is 1; the row of boxes shows each qubit with its place value. Below, a calculator for a whole data set.', play: ['Slide to 13: X on q0, q1 and q3 (8 + 4 + 1).', 'Slide to 0: no gates at all. Slide to 15: four X gates.', 'In the calculator, set 1,000 numbers of 16 bits: 16,000 qubits if you want them all at once.'], keep: 'Basis encoding is as cheap as encodings get in gates, and as expensive as they get in qubits. Each qubit stores exactly one classical bit.' },
          see: { widget: 'qbasisenc' },
          name: `<p>In <dfn>basis encoding</dfn> a value is a single <dfn>basis state</dfn> of the register, |1101⟩ for 13. Real numbers are stored as fixed-point bits: with 8 bits for the fraction, 0.75 becomes 0.11000000. The number of qubits sets the precision.</p>`
        },
        {
          title: 'Why algorithms want bit strings',
          picture: `<p>A calculator needs digits, not a picture of a number. Adders, comparators and oracles are built from Toffoli and CNOT gates that act on individual bits, exactly like the logic gates in a CPU. To use them, the data must be in bits.</p>`,
          see: { html: `<div class="q-mini">${M(['a high', 'a low', 'b high', 'b low', 'carry'], [[{ c: [1, 3], t: 4 }], [{ c: 1, t: 3 }], [{ c: [0, 2], t: 4 }], [{ c: 0, t: 2 }]], 'A sketch of a reversible two-bit adder', { regions: [{ from: 0, to: 1, label: 'low bits', cls: 'c-blue' }, { from: 2, to: 3, label: 'high bits', cls: 'c-blue' }] })}</div>
<p class="small">A reversible adder sketch: Toffolis compute carries, CNOTs add bits into the second number. It only makes sense if a and b are in basis encoding. (A complete adder also propagates the carry and uncomputes it.)</p>` },
          name: `<p>Basis encoding is the input format of <dfn>quantum arithmetic</dfn>. Q#’s <code>Std.Arithmetic</code> operations (<code>IncByLE</code>, <code>AddLE</code>, comparators) all expect integers in basis encoding, stored with the lowest digit in <code>qs[0]</code> (little-endian).</p>`
        }
      ],
      hood: [{ title: 'Endianness', html: `<p>This app writes q0 as the highest digit (big-endian), like Q#’s <code>DumpMachine</code> labels. Q#’s arithmetic library stores integers little-endian (the names end in <code>LE</code>): <code>qs[0]</code> is the lowest digit. Pick one convention per program and convert at the boundary; mixing them is a classic bug.</p>` }],
      dev: [
        'Choose the number of bits up front: it is the precision of your data and the width of every register that touches it.',
        'For integers, Q#’s <code>ApplyXorInPlace(value, register)</code> writes a value in little-endian form in one call.',
        'Keep conversion code (scaling, fixed-point, two’s complement for negatives) in ordinary, tested C#: the quantum circuit only ever sees bits.'
      ],
      codes: [
        { title: 'Q#: the number 13 in four qubits', fig: M(['q0', 'q1', 'q2', 'q3'], [[{ q: 0, g: 'X' }, { q: 1, g: 'X' }, { q: 3, g: 'X' }], [0, 1, 2, 3].map(q => ({ q, g: 'M' }))], 'X on q0, q1 and q3'), code: `operation Main() : Result[] {
    // Basis encoding: the number 13 = 1101 in four qubits, q0 is the highest digit.
    let value = 13;
    use qs = Qubit[4];
    for i in 0..3 {
        if (value >>> (3 - i)) &&& 1 == 1 {
            X(qs[i]);
        }
    }
    return MResetEachZ(qs);    // [One, One, Zero, One]
}` },
        { title: 'C#: from data to bits (fixed-point)', code: `double[] data = [0.75, 0.3, 13.5];
const int fracBits = 4, intBits = 4;          // 8 qubits per value

foreach (double v in data)
{
    int fixedPoint = (int)Math.Round(v * (1 << fracBits));   // 0.75 -> 12
    string bits = Convert.ToString(fixedPoint, 2).PadLeft(intBits + fracBits, '0');
    double back = fixedPoint / (double)(1 << fracBits);
    Console.WriteLine($"{v,5} -> {bits} (stored as {back})");
}` }
      ],
      myths: [
        ['“Qubits store more than bits, so basis encoding is wasteful.”', 'In basis encoding each qubit holds exactly one bit, on purpose: arithmetic needs bits. The “more” of qubits shows up only with superposition (next lesson) or amplitudes (Ring 3).'],
        ['“Real numbers can’t be encoded.”', 'They can, as fixed-point bits, with the precision you pay for in qubits.']
      ],
      keep: [
        'Basis encoding: one qubit per bit, an X where the bit is 1.',
        'Cheap in gates (depth 1), expensive in qubits (N·b for N values of b bits).',
        'It is the input format of quantum arithmetic and of most oracles.',
        'Watch the bit order: Q# arithmetic is little-endian.'
      ],
      next: 'q-quam-encoding'
    },
    quiz: [
      { q: 'Which qubits get an X to encode 6 (110) in q0 q1 q2?', options: ['q0 and q1', 'q1 and q2', 'Only q2', 'q0 and q2'], answer: 0, explain: '110: the first two digits are 1.' },
      { q: 'How many qubits hold 100 numbers of 8 bits each, side by side?', options: ['800', '8', '100', '7'], answer: 0, explain: 'N·b = 100 × 8.' },
      { q: 'What is the circuit depth of basis encoding?', options: ['1 time step', 'About 2ⁿ steps', 'n² steps', 'It needs no gates'], answer: 0, explain: 'All X gates run in parallel.' },
      { q: 'Which algorithms need their data in basis encoding?', options: ['Ones that do arithmetic on it', 'Only machine learning', 'None of them', 'Only measurement'], answer: 0, explain: 'Adders, comparators and oracles act on bits.' },
      { q: 'How is 0.75 stored with 4 fraction bits?', options: ['As the integer 12 (0.1100)', 'As an angle of 0.75', 'As an amplitude of 0.75', 'It can’t be stored'], answer: 0, explain: '0.75 × 16 = 12.' }
    ]
  });
})();
