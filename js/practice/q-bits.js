/* Practice steps: Bits and qubits. The format is described in js/practice.js. */
DPS.practice['q-bits'] = [
  {
    kind: 'sort', title: 'What will you read?',
    task: 'A qubit is an arrow between up (|0⟩) and right (|1⟩). What do you get when you measure each of these?',
    groups: [['zero', 'always 0'], ['one', 'always 1'], ['half', 'half and half']],
    items: [
      ['The arrow points straight up.', 'zero', 'Up is |0⟩, so there is nothing left for 1.'],
      ['The arrow points straight to the right.', 'one', 'Right is |1⟩, so the answer is certain.'],
      ['The arrow is exactly in the middle.', 'half', 'It is equally close to both, so each answer has 50%.'],
      ['The amplitudes are 0 and 1.', 'one', 'All of the arrow belongs to |1⟩: 1 squared is 1, which means 100%.'],
      ['The amplitudes are 0.71 and −0.71.', 'half', 'The minus disappears when you square: both chances are about 0.5.']],
    after: 'Square each amplitude, and you have the chance.'
  },
  {
    kind: 'gaps', bank: ['0', '2'],
    task: 'The same rule in C#. The chance of an answer is its amplitude times itself, and the two chances add up to 1.',
    code: `
public class Qubit(double amp0)
{
    public double ChanceOf0()
    {
        return amp0 * [[amp0]];
    }

    public double ChanceOf1()
    {
        return [[1]] - ChanceOf0();
    }
}`,
    hints: ['squared means: the number times itself.', 'the two chances together are 100%, which is this number.']
  }
];
