/* Practice steps: Variational quantum algorithm. The format is described in js/practice.js. */
DPS.practice['q-vqa'] = [
  {
    kind: 'sequence', title: 'The learning loop',
    task: 'A normal computer (the optimizer) turns a knob, and the QPU says how good the result is. A lower cost is better. Draw two rounds.',
    lifelines: [['opt', 'Optimizer'], ['qpu', 'QPU']],
    messages: [['opt', 'qpu', 'run with angle 10°'], ['qpu', 'opt', 'cost 0.9', 'reply'], ['opt', 'qpu', 'run with angle 40°'], ['qpu', 'opt', 'cost 0.4, better', 'reply']]
  },
  {
    kind: 'gaps', bank: ['+', 'angle'],
    task: 'One step of the optimizer. The slope says which way is <b>up</b>, and we want to go <b>down</b>.',
    code: `
public class Optimizer
{
    public double Next(double angle, double slope)
    {
        double step = 0.1 * [[slope]];
        return angle [[-]] step;
    }
}`,
    hints: ['a steep hill means a big step. What tells you how steep it is?', 'the slope points up. Go the other way.']
  }
];
