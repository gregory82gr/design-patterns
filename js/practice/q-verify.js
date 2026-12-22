/* Practice steps: Speedup via verifying. The format is described in js/practice.js. */
DPS.practice['q-verify'] = [
  {
    kind: 'sequence', title: 'Guess, then check',
    task: 'Your app wants a number that divides 21. The quantum computer (QPU) guesses, and normal code checks.',
    lifelines: [['app', 'App'], ['qpu', 'QPU'], ['check', 'Checker']],
    messages: [['app', 'qpu', 'find a factor of 21'], ['qpu', 'app', 'maybe 3', 'reply'], ['app', 'check', 'does 3 divide 21?'], ['check', 'app', 'yes', 'reply']]
  },
  {
    kind: 'gaps', bank: ['1', 'n'],
    task: 'The check is one line of C#. A number is a factor when the division leaves nothing over (<code>%</code> gives what is left over).',
    code: `
public class Checker
{
    public bool IsFactor(int n, int guess)
    {
        return n % [[guess]] == [[0]];
    }
}`,
    hints: ['we divide n by the number that came back.', 'nothing is left over.'],
    after: 'Finding the factor is hard, checking it is easy. That is why this pattern works.'
  }
];
