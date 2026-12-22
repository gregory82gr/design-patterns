/* Practice steps: Training. The format is described in js/practice.js. */
DPS.practice['ai-training'] = [
  {
    kind: 'order', title: 'The three stages',
    task: 'How does a model become an assistant? Tap the stages in order.',
    items: [
      ['Read huge amounts of text and guess the next word', 'First it has to learn language itself.'],
      ['Study examples of questions with good answers', 'It knows language, but it doesn’t know how to be an assistant.'],
      ['Learn which of two answers people prefer', 'It can answer. Now it should answer the way people like.'],
      ['People start to use it', 'The training is over.']],
    after: 'Their names: pre-training, fine-tuning and RLHF.'
  },
  {
    kind: 'gaps', bank: ['+', '100'],
    task: 'Learning is walking down a hill in the fog. The slope tells you which way is up, so take a small step the <b>other</b> way.',
    code: `
public class Trainer
{
    public double Step(double weight, double slope)
    {
        double small = [[0.01]];
        return weight [[-]] small * [[slope]];
    }
}`,
    hints: ['we want small steps.', 'the slope points up, and we want to go down.', 'what tells us the direction?']
  }
];
