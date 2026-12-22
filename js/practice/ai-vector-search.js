/* Practice steps: Vector search. The format is described in js/practice.js. */
DPS.practice['ai-vector-search'] = [
  {
    kind: 'sort', title: 'What comes back?',
    task: 'Someone asks: “Can I return my shoes?” The search returns the <b>best 2</b> pieces, but only if the score is <b>at least 0.70</b>.',
    groups: [['in', 'returned'], ['out', 'left out']],
    items: [
      ['Return policy, score 0.91', 'in', 'The best one, and high enough.'],
      ['Exchange another size, score 0.82', 'in', 'The second best, and high enough.'],
      ['Gift cards, score 0.74', 'out', 'High enough, but it is only third.'],
      ['Opening hours, score 0.35', 'out', 'Much too low.']]
  },
  {
    kind: 'gaps', bank: ['<', 'OrderBy'],
    task: 'The same two rules in C#.',
    code: `
public record Piece(string Text, double Score);

public class Search
{
    public List<Piece> Best(List<Piece> all)
    {
        return all
            .Where(p => p.Score [[>=]] 0.70)
            .[[OrderByDescending]](p => p.Score)
            .Take([[2]])
            .ToList();
    }
}`,
    hints: ['at least 0.70.', 'the highest score comes first.', 'how many pieces do we want?'],
    after: 'If nothing is good enough, the list is empty, and the app can say “I don’t know”.'
  }
];
