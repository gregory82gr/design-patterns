/* Practice steps: Structured output. The format is described in js/practice.js. */
DPS.practice['ai-structured'] = [
  {
    kind: 'sort', title: 'Look at what came back',
    task: 'You asked for a rating from <b>1 to 5</b> as JSON, such as <code>{ "stars": 4 }</code>. Judge the answers.',
    groups: [['ok', 'good'], ['value', 'right shape, wrong value'], ['shape', 'wrong shape']],
    items: [
      ['<code>{ "stars": 5 }</code>', 'ok', 'The right shape, and 5 is allowed.'],
      ['<code>{ "stars": 50 }</code>', 'value', 'Your code can read it, but 50 stars don’t exist.'],
      ['<code>I would give it 4 stars!</code>', 'shape', 'Nice for a person, useless for your code.'],
      ['<code>{ "stars": 4</code>', 'shape', 'The last bracket is missing.']],
    after: 'So check two things: the shape and the value.'
  },
  {
    kind: 'gaps', bank: ['0', '||'],
    task: 'The shape is a C# type. The value is checked by your own code: from 1 to 5.',
    code: `
public record Review(int Stars, string Summary);

public class ReviewCheck
{
    public bool IsValid([[Review]] review)
    {
        return review.Stars >= [[1]] [[&&]] review.Stars <= [[5]];
    }
}`,
    hints: ['the type we asked the model to fill in.', 'the smallest rating.', 'both conditions must be true.', 'the largest rating.']
  }
];
