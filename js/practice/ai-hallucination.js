/* Practice steps: Hallucination. The format is described in js/practice.js. */
DPS.practice['ai-hallucination'] = [
  {
    kind: 'sort', title: 'Trust it or check it?',
    task: 'A model can write false things in a confident voice. What would you do with each of these answers?',
    groups: [['ok', 'fine to use'], ['check', 'check it first']],
    items: [
      ['A shorter version of a text you wrote yourself', 'ok', 'The facts came from you, and you can compare at a glance.'],
      ['The number of a law, with the exact date', 'check', 'Exact details are what models invent most easily.'],
      ['Five ideas for a birthday party', 'ok', 'Ideas can’t be false.'],
      ['How much of a medicine to take', 'check', 'A mistake here is dangerous. Ask a professional.'],
      ['A link to a scientific article', 'check', 'It can look perfect and not exist. Open it.']]
  },
  {
    kind: 'gaps', notation: true, bank: ['guess', 'internet'],
    task: 'The best cure is to give the model the facts, and to allow it to say that it doesn’t know. Complete the instructions.',
    code: `
Answer only from the [[text]] below.
If the answer is not there,
say: "I [[don't know]]".

TEXT:
The museum is closed on Mondays.`,
    hints: ['where are the facts? Look at the last lines.', 'an honest answer when the facts are missing.']
  }
];
