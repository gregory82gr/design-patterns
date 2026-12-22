/* Practice steps: Measurement. The format is described in js/practice.js. */
DPS.practice['q-measurement'] = [
  {
    kind: 'sort', title: 'True or not?',
    task: 'A measurement is one look, and it changes the qubit. Which of these are true?',
    groups: [['yes', 'true'], ['no', 'not true']],
    items: [
      ['Measure the same qubit twice in a row: the second answer repeats the first.', 'yes', 'After the first look the arrow sits on the answer you got.'],
      ['One measurement tells you the chances.', 'no', 'One look gives one answer. You see the chances only after many runs.'],
      ['After a measurement, the arrow is still where it was.', 'no', 'It jumps to |0⟩ or |1⟩. The old arrow is gone.'],
      ['For 1,000 shots, you prepare the qubit 1,000 times.', 'yes', 'Every shot needs a fresh qubit, because a look uses it up.'],
      ['You can copy an unknown qubit first and measure the copy.', 'no', 'Nature doesn’t allow it. This is called no-cloning.']]
  },
  {
    kind: 'gaps', qsharp: true, bank: ['Zero', 'H'],
    task: 'A coin in Q#. It throws 100 times and counts how often it reads 1. Put the words in place.',
    code: `
operation CountOnes() : Int {
    mutable ones = 0;
    for _ in 1..[[100]] {
        use q = Qubit();    // fresh for every shot
        H(q);               // half and half
        if MResetZ(q) == [[One]] {
            set ones += [[1]];
        }
    }
    return ones;            // about 50
}`,
    hints: ['how many throws does the task ask for?', 'we count how often the answer is 1. In Q# that answer is a word.', 'one more was found.']
  }
];
