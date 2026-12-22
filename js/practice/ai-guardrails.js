/* Practice steps: Guardrails. The format is described in js/practice.js. */
DPS.practice['ai-guardrails'] = [
  {
    kind: 'sort', title: 'On the way in or out?',
    task: 'Guards stand at two doors: one checks the <b>question</b> before the model, the other checks the <b>answer</b> after it.',
    groups: [['in', 'before the model'], ['out', 'after the model']],
    items: [
      ['Hide the card number that the user typed', 'in', 'The model never needs to see it.'],
      ['Is the question about our shop at all?', 'in', 'If not, you save the call.'],
      ['Is every fact of the answer in our documents?', 'out', 'You need the answer for this check.'],
      ['Does the answer contain someone’s phone number?', 'out', 'The last chance to stop it.']]
  },
  {
    kind: 'gaps', bank: ['question', 'false'],
    task: 'A chat for a flower shop. If a check fails, answer politely with a fixed text.',
    code: `
public class SafeChat(Func<string, string> model)
{
    private const string Sorry = "I can only help with flowers.";

    public string Ask(string question)
    {
        if (!question.Contains("flower"))
            return [[Sorry]];                 // guard before

        string answer = [[model]](question);

        if (answer.Contains("password"))
            return [[Sorry]];                 // guard after
        return [[answer]];
    }
}`,
    hints: ['the polite text is already there.', 'the question is fine. Who answers?', 'the same polite text.', 'both checks passed.']
  }
];
