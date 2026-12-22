/* Practice steps: Retrieval-augmented generation. The format is described in js/practice.js. */
DPS.practice['ai-rag'] = [
  {
    kind: 'sort', title: 'Before or during?',
    task: 'RAG is an exam with open books. Some work is done once, <b>before</b> anyone asks. The rest happens for <b>every question</b>.',
    groups: [['before', 'before'], ['each', 'for every question']],
    items: [
      ['Cut the documents into pieces', 'before', 'You prepare the books once.'],
      ['Save the pieces in a search index', 'before', 'The index is ready before the first question.'],
      ['Search for the pieces that fit the question', 'each', 'You need the question for this.'],
      ['Put those pieces in the prompt', 'each', 'Other questions need other pieces.'],
      ['The model writes the answer', 'each', 'Every question gets its own answer.']]
  },
  {
    kind: 'sequence', title: 'One question',
    task: 'A guest of a hotel asks about breakfast. Draw what happens.',
    lifelines: [['app', 'Your app'], ['s', 'Search'], ['ai', 'Model']],
    messages: [['app', 's', 'find: breakfast time'], ['s', 'app', '“Breakfast: 7 to 10”', 'reply'], ['app', 'ai', 'question + the text found'], ['ai', 'app', 'From 7 to 10.', 'reply']]
  },
  {
    kind: 'gaps', bank: ['answer', 'model'],
    task: 'Build the prompt: first the rule, then the text that was found, then the question.',
    code: `
public class PromptBuilder
{
    public string Build(string found, string question)
    {
        return "Answer only from this text:\\n"
             + [[found]]
             + "\\nQuestion: "
             + [[question]];
    }
}`,
    hints: ['the facts that the search returned.', 'what does the guest want to know?']
  }
];
