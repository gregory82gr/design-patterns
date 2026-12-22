/* Practice steps: Error mitigation. The format is described in js/practice.js. */
DPS.practice['q-mitigation'] = [
  {
    kind: 'gaps', notation: true, bank: ['0.2', '0.9'],
    task: 'We can’t remove the noise, but we can make it <b>stronger</b> on purpose. Look at how the result falls, then walk back to zero noise.',
    code: `
noise x 3  ->  0.4
noise x 2  ->  0.6
noise x 1  ->  [[0.8]]
no noise   ->  [[1.0]]`,
    hints: ['the result goes up by 0.2 on every line.', 'one more step of 0.2.'],
    after: 'You never ran the last line. You worked it out from the others.'
  },
  {
    kind: 'sort', title: 'Which method is it?',
    task: 'Three ways to fight errors.',
    groups: [['read', 'fix the reading'], ['zero', 'walk back to zero noise'], ['corr', 'error correction']],
    items: [
      ['Learn how often a 0 is read as a 1, then correct the counts.', 'read', 'The mistake happens when you look, so you correct what you saw.'],
      ['Run the circuit with extra noise, too, and draw a line back.', 'zero', 'This is zero-noise extrapolation, from the step before.'],
      ['Use many real qubits as one reliable qubit.', 'corr', 'The only one that needs many more qubits. It is the plan for the future.']]
  }
];
