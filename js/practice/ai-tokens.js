/* Practice steps: Tokens. The format is described in js/practice.js. */
DPS.practice['ai-tokens'] = [
  {
    kind: 'order', title: 'From text to text',
    task: 'A model doesn’t see letters. Follow a sentence on its way through the model.',
    items: [
      ['You write a sentence', 'It all begins with you.'],
      ['The sentence is cut into tokens', 'The text is too long for one bite.'],
      ['Every token becomes a number', 'The model can only calculate. What does it need?'],
      ['The model calculates the next number', 'The numbers are ready for the model.'],
      ['That number becomes text again', 'You can’t read numbers.']]
  },
  {
    kind: 'gaps', bank: ['words', '1'],
    task: 'You pay per token, and prices are given for a million tokens. Complete the calculation.',
    code: `
public class Bill
{
    public decimal Cost(int tokens, decimal pricePerMillion)
    {
        decimal millions = [[tokens]] / [[1_000_000]]m;
        return millions * [[pricePerMillion]];
    }
}`,
    hints: ['what do you pay for?', 'the price is for how many tokens?', 'the number of millions, times what?']
  }
];
