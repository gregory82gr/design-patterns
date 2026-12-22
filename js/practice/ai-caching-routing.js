/* Practice steps: Caching and routing. The format is described in js/practice.js. */
DPS.practice['ai-caching-routing'] = [
  {
    kind: 'sort', title: 'May we reuse the answer?',
    task: 'A cache gives the same answer again without asking the model. That is only safe when the answer is <b>the same for everyone</b>.',
    groups: [['yes', 'save it'], ['no', 'don’t save it']],
    items: [
      ['“What are your opening hours?”', 'yes', 'The same for everyone, and asked very often.'],
      ['“Where is my order?”', 'no', 'Someone else would see your order.'],
      ['“How do I clean the coffee machine?”', 'yes', 'The answer doesn’t depend on who asks.'],
      ['“How much money is in my account?”', 'no', 'Personal, and it changes every day.']]
  },
  {
    kind: 'gaps', bank: ['remove', 'null'],
    task: 'Look in the cache first. Ask the model only when the answer is not there.',
    code: `
public class CachedChat(Func<string, string> model)
{
    private readonly Dictionary<string, string> _saved = [];

    public string Ask(string question)
    {
        if (_saved.TryGetValue(question, out var old))
            return [[old]];               // no call, no cost

        string answer = [[model]](question);
        _saved[question] = [[answer]];
        return answer;
    }
}`,
    hints: ['we found an answer from before.', 'nothing was saved, so who can answer?', 'what do we save for the next time?']
  }
];
