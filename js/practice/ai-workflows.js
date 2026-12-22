/* Practice steps: The five workflows. The format is described in js/practice.js. */
DPS.practice['ai-workflows'] = [
  {
    kind: 'sort', title: 'Which shape is it?',
    task: 'Three of the five workflows. A <b>chain</b> does one step after the other. <b>Routing</b> chooses one path. <b>Parallel</b> does several things at the same time.',
    groups: [['chain', 'chain'], ['route', 'routing'], ['par', 'parallel']],
    items: [
      ['Write a text, then translate it, then shorten it', 'chain', 'Each step needs the result of the one before.'],
      ['Is it a complaint or an order? Send it to the right team.', 'route', 'One question, one of two paths.'],
      ['Three models check the same contract at once', 'par', 'They don’t wait for each other.'],
      ['Read an invoice, then check the total, then save it', 'chain', 'A line of steps.']]
  },
  {
    kind: 'sort', title: 'The other two',
    task: 'With <b>orchestrator and workers</b>, one model plans and others do the parts. With <b>evaluator and optimizer</b>, one writes and one judges, in a loop.',
    groups: [['orch', 'orchestrator'], ['eval', 'evaluator']],
    items: [
      ['One model splits a report in chapters, others write them', 'orch', 'One plans, and the others work.'],
      ['One writes a joke, another says “not funny, try again”', 'eval', 'Write, judge, write again.'],
      ['One decides which files must change, others change them', 'orch', 'The plan comes first, then the workers.'],
      ['A translation is corrected until a judge accepts it', 'eval', 'A loop with a judge.']]
  },
  {
    kind: 'gaps', bank: ['text', 'null'],
    task: 'A small chain with a check in the middle. Each step gets the result of the step before.',
    code: `
public class Chain(Func<string, string> summarize, Func<string, string> translate)
{
    public string Run(string text)
    {
        string summary = [[summarize]](text);
        if (summary.Length == 0) return "nothing to translate";
        return [[translate]]([[summary]]);
    }
}`,
    hints: ['which step comes first?', 'which step comes second?', 'what does the second step work on?']
  }
];
