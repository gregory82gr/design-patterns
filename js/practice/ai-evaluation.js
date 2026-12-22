/* Practice steps: Evaluation. The format is described in js/practice.js. */
DPS.practice['ai-evaluation'] = [
  {
    kind: 'sort', title: 'Who can check it?',
    task: 'Use the cheapest judge that can do the job: <b>code</b> first, then a <b>model</b>, and a <b>person</b> for the hardest cases.',
    groups: [['code', 'code'], ['model', 'a model'], ['person', 'a person']],
    items: [
      ['Is the answer shorter than 100 words?', 'code', 'Counting is easy for code.'],
      ['Is it valid JSON?', 'code', 'Code gives a clear yes or no.'],
      ['Is the tone friendly?', 'model', 'Code can’t feel a tone, but a model can judge thousands of answers.'],
      ['Does the model judge the way we would?', 'person', 'Someone has to check the judge.']]
  },
  {
    kind: 'gaps', bank: ['tests', '1'],
    task: 'Run all the test questions and calculate how many percent passed.',
    code: `
public record Test(string Question, string MustContain);

public class Evaluation(Func<string, string> model)
{
    public double Score(List<Test> tests)
    {
        int passed = 0;
        foreach (Test test in tests)
        {
            string answer = [[model]](test.Question);
            if (answer.Contains(test.[[MustContain]])) passed[[++]];
        }
        return 100.0 * [[passed]] / tests.Count;
    }
}`,
    hints: ['who answers the question?', 'what do we look for in the answer?', 'one more test passed.', 'a percentage: the good ones, divided by all of them.'],
    after: 'Run it after every change. If the number drops, you know at once.'
  }
];
