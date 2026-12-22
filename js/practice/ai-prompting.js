/* Practice steps: Prompt patterns. The format is described in js/practice.js. */
DPS.practice['ai-prompting'] = [
  {
    kind: 'sort', title: 'Clear or not?',
    task: 'A good prompt leaves nothing to guess. Which of these are clear?',
    groups: [['good', 'clear'], ['bad', 'too vague']],
    items: [
      ['“Make it better.”', 'bad', 'Better how? Shorter, kinder, more exact?'],
      ['“Answer with one word: positive, negative or neutral.”', 'good', 'Your code knows exactly what will come back.'],
      ['“Summarize it in three sentences for a ten-year-old.”', 'good', 'It says how long and for whom.'],
      ['“Write something about our shop.”', 'bad', 'An advert? A history? For whom?']]
  },
  {
    kind: 'gaps', notation: true, bank: ['weather', 'user'],
    task: 'Complete a prompt with four parts: a role, a task, a format and an example.',
    code: `
ROLE:    You sort the [[emails]] of a school.
TASK:    Decide who should read each one.
FORMAT:  Answer with one word:
         teacher or [[office]].

EXAMPLE
Email:   "I forgot to pay the bus."
Answer:  [[office]]`,
    hints: ['what do we sort? Look at the example.', 'the second possible answer. The example uses it.', 'payments are not the job of the teacher.']
  }
];
