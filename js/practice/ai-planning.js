/* Practice steps: Planning and reflection. The format is described in js/practice.js. */
DPS.practice['ai-planning'] = [
  {
    kind: 'order', title: 'Write, check, improve',
    task: 'The agent writes an email, and a second look makes it better. Tap the steps in order.',
    items: [
      ['Write a first draft', 'You can’t improve an empty page.'],
      ['Check it: is the date there? Is it polite?', 'There is a draft. Is it any good?'],
      ['The date is missing', 'The check is over. What did it find?'],
      ['Write it again, with the date', 'You know what is wrong.'],
      ['Check again: all fine, so stop', 'It is a new version. Look at it once more.']]
  },
  {
    kind: 'gaps', bank: ['100', 'true'],
    task: 'Improve until the draft is good, but <b>at most three times</b>.',
    code: `
public class Writer(Func<string, bool> isGood, Func<string, string> improve)
{
    public string Finish(string draft)
    {
        for (int round = 0; round < [[3]]; round++)
        {
            if ([[isGood]](draft)) return draft;
            draft = [[improve]](draft);
        }
        return draft;
    }
}`,
    hints: ['the task gives the limit.', 'which function checks the draft?', 'it is not good yet. Which function makes it better?']
  }
];
