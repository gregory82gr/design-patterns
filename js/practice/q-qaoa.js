/* Practice steps: QAOA. The format is described in js/practice.js. */
DPS.practice['q-qaoa'] = [
  {
    kind: 'sort', title: 'Which lines are cut?',
    task: 'Split four friends in two teams, so that as many friendships as possible are <b>between</b> the teams. Ana and Cleo are in the red team, Ben and Dan in the blue team. Which friendships are cut?',
    groups: [['cut', 'cut'], ['same', 'not cut']],
    items: [
      ['Ana and Ben', 'cut', 'Red and blue: the line crosses between the teams.'],
      ['Ben and Cleo', 'cut', 'Blue and red.'],
      ['Ana and Cleo', 'same', 'Both are red.'],
      ['Cleo and Dan', 'cut', 'Red and blue.']],
    after: 'Three of four are cut. This problem is called MaxCut.'
  },
  {
    kind: 'order', title: 'The steps of QAOA',
    task: 'Tap the steps in order.',
    items: [
      ['Start with all the splits at once', 'Begin with every possibility, all equal.'],
      ['Cost layer: mark the splits by how good they are', 'All splits are equal. How do you tell good from bad?'],
      ['Mixer layer: good splits grow', 'They are marked, but the chances are still the same.'],
      ['Measure a few hundred times', 'Good splits are more likely now. Look at some.'],
      ['Normal code picks better angles and repeats', 'The result can still improve. Who tunes the knobs?']]
  },
  {
    kind: 'gaps', bank: ['==', '--'],
    task: 'The normal part: count the friendships that are cut. The team of each friend is 0 or 1.',
    code: `
public class CutCounter(int[] team)
{
    public int Cut { get; private set; }

    public void Look(int a, int b)      // a and b are friends
    {
        if (team[a] [[!=]] team[b])
        {
            Cut[[++]];
        }
    }
}`,
    hints: ['the line is cut when the teams are different.', 'one more is found.']
  }
];
