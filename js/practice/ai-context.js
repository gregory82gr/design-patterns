/* Practice steps: The context window. The format is described in js/practice.js. */
DPS.practice['ai-context'] = [
  {
    kind: 'gaps', notation: true, bank: ['6,000', '14,000'],
    task: 'The context window is a desk with limited space. The question <b>and</b> the answer must fit on it.',
    code: `
the desk            8,000 tokens
instructions        1,000 tokens
the conversation    5,000 tokens

left for the answer:  [[2,000]] tokens`,
    hints: ['8,000 minus everything that is already on the desk.']
  },
  {
    kind: 'gaps', bank: ['TakeFirst', 'Clear'],
    task: 'When the conversation gets too long, one simple solution is to keep only the <b>last</b> messages.',
    code: `
public class Chat
{
    public List<string> Messages { get; } = [];

    public List<string> ForTheModel(int keep)
    {
        return Messages.[[TakeLast]]([[keep]]).ToList();
    }
}`,
    hints: ['we want the newest ones, at the end of the list.', 'how many messages do we want?'],
    after: 'The model doesn’t know that something is missing. Your code decides what it sees.'
  },
  {
    kind: 'sort', title: 'Does the model know it?',
    task: 'You start a <b>new</b> call. What can the model see?',
    groups: [['yes', 'it can see it'], ['no', 'it can’t']],
    items: [
      ['The question in this call', 'yes', 'It is on the desk.'],
      ['What you said yesterday, if your code doesn’t send it', 'no', 'The model remembers nothing between calls.'],
      ['The older messages that your code sends again', 'yes', 'You put them back on the desk.'],
      ['A file on your computer that nobody sent', 'no', 'If it is not in the call, it doesn’t exist for the model.']]
  }
];
