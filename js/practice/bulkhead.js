/* Practice steps: Bulkhead. The format is described in js/practice.js. */
DPS.practice['bulkhead'] = [
  {
    kind: 'draw',
    task: 'The service has two dependencies and gives each one its own bulkhead. It calls A through bulkhead A, and B through bulkhead B. Draw the four arrows.',
    palette: [['dep', 'calls', 'dep']],
    missing: ['c1', 'e1', 'c2', 'e2'],
    picks: { c1: ['dep'], e1: ['dep'], c2: ['dep'], e2: ['dep'] },
    why: { e2: 'If A is slow, only the road through A fills up. This one stays free.' }
  },
  {
    kind: 'gaps',
    task: 'Reports are slow, so at most <b>three</b> may run at once. A <code>SemaphoreSlim</code> works like a car park: it counts free places. Complete it.',
    code: `
public class Reports
{
    private readonly SemaphoreSlim _places = new([[3]]);

    public string Create()
    {
        if (!_places.[[Wait]](0)) return "busy, try later";     // 0: don't stand in line
        try
        {
            return "your report";
        }
        finally
        {
            _places.[[Release]]();                              // leave the place, in every case
        }
    }
}`,
    hints: ['how many reports may run at once?', 'the method that takes a place has the name of what you normally do for one.', 'the place must become free again. The word means \u201Clet go\u201D.'],
    after: 'The fourth report gets a quick \u201Cno\u201D, and the rest of the application keeps running.'
  },
  {
    kind: 'write',
    task: 'Payments must keep working even when all the report places are taken, so they get <b>their own</b> places: five. Write the class <code>Payments</code> with a method <code>Pay</code> that returns <code>"paid"</code>, or <code>"busy"</code> when it is full.',
    start: `public class Payments
{

}
`,
    checks: [
      ['its own five places', /SemaphoreSlim \w+=new( SemaphoreSlim)?\(5(,5)?\)/, 'write <code>private readonly SemaphoreSlim _places = new(5);</code>.'],
      ['the method <code>Pay</code>', /string Pay\(\)/, 'write <code>public string Pay()</code>.'],
      ['it says <code>"busy"</code> when no place is free', /\.Wait\((0|TimeSpan\.Zero)\)[\s\S]*"busy"/, 'write <code>if (!_places.Wait(0)) return "busy";</code>.'],
      ['it returns <code>"paid"</code>', /"paid"/, 'after taking a place, return <code>"paid"</code>.'],
      ['it frees the place in every case', /finally\{[^}]*\.Release\(\)/, 'put the work in a <code>try</code>, and <code>_places.Release();</code> in the <code>finally</code>.']],
    solution: `
public class Payments
{
    private readonly SemaphoreSlim _places = new(5);

    public string Pay()
    {
        if (!_places.Wait(0)) return "busy";
        try
        {
            return "paid";
        }
        finally
        {
            _places.Release();
        }
    }
}`
  }
];
