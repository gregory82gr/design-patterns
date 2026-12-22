/* Practice steps: Noise. The format is described in js/practice.js. */
DPS.practice['q-noise'] = [
  {
    kind: 'sort', title: 'Better or worse?',
    task: 'Real qubits are fragile, and every gate can make a small error. What does each of these do to your result?',
    groups: [['good', 'helps'], ['bad', 'makes it worse']],
    items: [
      ['You find a shorter circuit for the same job.', 'good', 'Fewer gates, fewer chances for an error.'],
      ['The qubits wait a long time before you measure.', 'bad', 'While they wait, they lose their state to the environment.'],
      ['You add 500 gates.', 'bad', 'Small errors add up quickly.'],
      ['Many weak qubits work together as one strong qubit.', 'good', 'This is error correction, the plan for the long term.']]
  },
  {
    kind: 'gaps', bank: ['0', '/', '+'],
    task: 'Each gate works 99 times out of 100. What is the chance that a whole run has no error? Multiply once for every gate.',
    code: `
public class CleanRun
{
    public double Chance(int gates)
    {
        double chance = [[1]];           // 100% before the first gate
        for (int i = 0; i < gates; i++)
        {
            chance = chance [[*]] 0.99;
        }
        return chance;               // 100 gates: about 0.37
    }
}`,
    hints: ['100% written as a number.', 'both this gate and all the ones before it must work. Chances of “and” are multiplied.']
  }
];
