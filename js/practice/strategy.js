/* Practice steps: Strategy. The format is described in js/practice.js. */
(function () {
  const { is } = DPS.practiceKit;
  DPS.practice['strategy'] = [
    {
      kind: 'draw',
      task: 'The context <b>keeps</b> one strategy and knows it only through the interface. ConcreteStrategyA and ConcreteStrategyB both <b>implement</b> that interface.',
      missing: ['e1', 'e2', 'e3'],
      why: { e1: 'The arrow stops at the interface, so the context works with every strategy.' }
    },
    {
      kind: 'gaps',
      task: 'A navigation app can travel by car or on foot. The trip doesn\u2019t calculate the time itself: it asks its strategy. Complete it.',
      code: `
public interface ITravel { double Hours(double km); }

public class ByCar : ITravel { public double Hours(double km) => km / 60; }
public class OnFoot : [[ITravel]] { public double Hours(double km) => km / 5; }

public class Trip([[ITravel]] travel)
{
    public string Plan(double km) => $"{[[travel]].Hours(km)} hours";
}`,
      hints: ['walking is one more way to travel.', 'the trip must work with every way to travel.', 'who knows how long it takes?'],
      after: '<code>new Trip(new OnFoot())</code> and <code>new Trip(new ByCar())</code> use the same class.'
    },
    {
      kind: 'write',
      task: 'The app now supports bicycles. Write the strategy <code>ByBike</code>: 15 kilometers per hour. Nothing else changes.',
      given: `
public interface ITravel { double Hours(double km); }`,
      start: `public class ByBike
{

}
`,
      checks: [
        ['<code>ByBike</code> implements <code>ITravel</code>', is('ByBike', 'ITravel'), 'put <code>: ITravel</code> after the name.'],
        ['it has the method <code>Hours</code>', /double Hours\(double \w+\)/, 'write <code>public double Hours(double km)</code>.'],
        ['it divides the distance by 15', /\w+\/15/, 'the time is <code>km / 15</code>.']],
      solution: `
public class ByBike : ITravel
{
    public double Hours(double km) => km / 15;
}`
    }
  ];
})();
