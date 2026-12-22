/* Practice steps: Embeddings. The format is described in js/practice.js. */
DPS.practice['ai-embeddings'] = [
  {
    kind: 'sort', title: 'Near or far?',
    task: 'An embedding gives every word a place on a map of meaning. Which words are near <b>doctor</b>?',
    groups: [['near', 'near'], ['far', 'far']],
    items: [
      ['nurse', 'near', 'They work together, so they appear in similar sentences.'],
      ['guitar', 'far', 'A different world.'],
      ['hospital', 'near', 'It is not a person, but it belongs to the same topic.'],
      ['door', 'far', 'It starts with the same letters, but letters don’t matter here. Only the meaning does.']]
  },
  {
    kind: 'gaps', bank: ['MinBy', 'text'],
    task: 'A help page has several articles. Each one already has a score that says how similar it is to the question. Return the most similar one.',
    code: `
public record Article(string Title, double Similarity);

public class Help
{
    public Article? Closest(List<Article> articles)
    {
        return articles.[[MaxBy]](a => a.[[Similarity]]);
    }
}`,
    hints: ['a higher score means more similar. Do we want the smallest or the largest?', 'which of the two properties is the score?']
  }
];
