/* Practice steps: What is a language model?. The format is described in js/practice.js. */
DPS.practice['ai-llm'] = [
  {
    kind: 'order', title: 'How an answer is built',
    task: 'A language model writes an answer one small piece (token) at a time. Tap the steps in order.',
    items: [
      ['The model reads all the text so far', 'Before it can continue, it must know what is there.'],
      ['It gives every possible next token a chance', 'It has read the text. What does it calculate?'],
      ['One token is picked', 'There are many candidates, but only one can be next.'],
      ['The token is added to the text', 'You have one new token. Where does it go?'],
      ['Everything repeats, until the answer is complete', 'One token is not an answer.']]
  },
  {
    kind: 'sort', title: 'What can you expect?',
    task: 'You call a language model from your code. Which of these are true?',
    groups: [['yes', 'true'], ['no', 'not true']],
    items: [
      ['It continues text in a likely way.', 'yes', 'This is the one trick it performs.'],
      ['It looks up every answer in a database.', 'no', 'There is no database inside, only learned numbers.'],
      ['It can be wrong and still sound sure.', 'yes', 'Likely text is not always true text.'],
      ['The same question always gives the same words.', 'no', 'A token is picked by chance, so the words can change.']]
  }
];
