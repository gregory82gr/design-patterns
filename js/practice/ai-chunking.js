/* Practice steps: Chunking. The format is described in js/practice.js. */
DPS.practice['ai-chunking'] = [
  {
    kind: 'sort', title: 'A good piece?',
    task: 'A good piece holds <b>one complete idea</b>. Judge these pieces of a cookbook.',
    groups: [['good', 'good'], ['small', 'too small'], ['big', 'too big']],
    items: [
      ['One recipe, with its title', 'good', 'One complete idea, and the title says what it is.'],
      ['“Add two”', 'small', 'Two of what? Nobody can use this.'],
      ['The whole book', 'big', 'The search finds “the book”, and the right recipe is lost in it.'],
      ['The section “How to store bread”', 'good', 'It answers one question completely.']]
  },
  {
    kind: 'gaps', bank: ['0', 'text'],
    task: 'Cut a text into pieces that <b>overlap</b> a little, so that no idea is lost at a border. With size 100 and overlap 20, a new piece starts every 80 letters.',
    code: `
public class Chunker
{
    public List<string> Cut(string text, int size, int overlap)
    {
        var pieces = new List<string>();
        for (int at = 0; at < text.Length; at += size - [[overlap]])
        {
            int length = Math.Min([[size]], text.Length - at);
            pieces.[[Add]](text.Substring(at, length));
        }
        return pieces;
    }
}`,
    hints: ['100 − 20 = 80. What is the 20?', 'how long is a piece, unless the text ends earlier?', 'put the piece in the list.']
  }
];
