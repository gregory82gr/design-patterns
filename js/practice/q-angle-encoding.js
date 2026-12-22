/* Practice steps: Angle encoding. The format is described in js/practice.js. */
DPS.practice['q-angle-encoding'] = [
  {
    kind: 'sort', title: 'From value to turn',
    task: 'Each value between 0 and 1 becomes a turn of one qubit: <b>180° × value</b>. Which turn belongs to each value?',
    groups: [['a0', '0°'], ['a90', '90°'], ['a180', '180°']],
    items: [
      ['value 0', 'a0', '180° × 0 = 0°, so the qubit doesn’t move.'],
      ['value 1', 'a180', '180° × 1 = 180°, all the way to |1⟩.'],
      ['value 0.5', 'a90', '180° × 0.5 = 90°, half and half.']]
  },
  {
    kind: 'circuit', title: 'Load two values', qubits: 2,
    task: 'Load the values <b>0.5</b> (in q0) and <b>1</b> (in q1), one turn each.',
    palette: ['Ry(90°)', 'Ry(180°)'], solution: [['Ry(90°)', 0], ['Ry(180°)', 1]],
    after: 'q1 is always 1, and q0 is half and half. No CNOT was needed.'
  },
  {
    kind: 'gaps', bank: ['value', '1'],
    task: 'Real values, such as 18 °C, must first fit between 0 and 1. The smallest becomes 0 and the largest becomes 1.',
    code: `
public class Scaler(double min, double max)
{
    public double Scale(double value)
    {
        return (value - [[min]]) / ([[max]] - min);
    }
}`,
    hints: ['the smallest value must become 0. What do you take away?', 'divide by the whole range, from the smallest to the largest.']
  }
];
