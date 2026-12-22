/* Practice steps: Similarity. The format is described in js/practice.js. */
DPS.practice['ai-similarity'] = [
  {
    kind: 'sort', title: 'Do they agree?',
    task: 'Each person gives two films a number: plus for “I like it”, minus for “I don’t”. Ana says <b>(3, −1)</b>. Who has the same taste?',
    groups: [['same', 'same taste'], ['opp', 'opposite taste']],
    items: [
      ['Ben: (2, −1)', 'same', 'Plus for the first, minus for the second, just like Ana.'],
      ['Cleo: (−3, 1)', 'opp', 'Exactly the other way around.'],
      ['Dan: (6, −2)', 'same', 'The same direction as Ana, only stronger. Direction is what counts.'],
      ['Eva: (−2, 2)', 'opp', 'Minus where Ana has plus, and plus where Ana has minus.']]
  },
  {
    kind: 'gaps', notation: true, bank: ['5', '-1'],
    task: 'The dot product turns this into one number: multiply in pairs, then add. Plus means they agree.',
    code: `
Ana  (3, -1)
Ben  (2, -1)

first film:    3 x 2    =  [[6]]
second film:  -1 x -1   =  [[1]]
together:                  [[7]]`,
    hints: ['three times two.', 'minus times minus gives plus.', 'add the two lines.'],
    after: 'A clear plus, so Ana and Ben agree.'
  },
  {
    kind: 'write', title: 'Write one line',
    task: 'The dot product for lists of any length. Everything is ready except one line inside the loop: multiply the two numbers at place <code>i</code> and add them to <code>sum</code>.',
    start: `public class Taste
{
    public double Dot(double[] a, double[] b)
    {
        double sum = 0;
        for (int i = 0; i < a.Length; i++)
        {
            // your line
        }
        return sum;
    }
}
`,
    checks: [
      ['it multiplies the two numbers at place <code>i</code>', /a\[i\]\*b\[i\]|b\[i\]\*a\[i\]/, 'the two numbers are <code>a[i]</code> and <code>b[i]</code>, and <code>*</code> multiplies.'],
      ['it adds the result to <code>sum</code>', /sum\+=|sum=sum\+|sum=\(?[ab]\[i\]\*[ab]\[i\]\)?\+sum/, 'write <code>sum += ...;</code>, which means “add this to sum”.']],
    solution: `
public class Taste
{
    public double Dot(double[] a, double[] b)
    {
        double sum = 0;
        for (int i = 0; i < a.Length; i++)
        {
            sum += a[i] * b[i];
        }
        return sum;
    }
}`
  }
];
