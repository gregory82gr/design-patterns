/* Practice steps: Tracing. The format is described in js/practice.js. */
DPS.practice['ai-tracing'] = [
  {
    kind: 'gaps', notation: true, bank: ['search', '2,500'],
    task: 'A trace shows every step of one request, with its time in milliseconds. Where does the time go?',
    code: `
check the question      100 ms
search                  400 ms
model writes answer   2,500 ms
                      -----
together              [[3,000]] ms

the slowest step:     [[model]]`,
    hints: ['add the three lines.', 'which line has the biggest number?'],
    after: 'A faster search would hardly help. The trace saved you from fixing the wrong thing.'
  },
  {
    kind: 'sort', title: 'Write it down or not?',
    task: 'You record each request so that you can find problems later. What belongs in the record?',
    groups: [['yes', 'record it'], ['no', 'leave it out']],
    items: [
      ['How long each step took', 'yes', 'This is how you find slow steps.'],
      ['How many tokens were used', 'yes', 'This is how you find expensive requests.'],
      ['The name of the model', 'yes', 'When the model changes, answers can change, too.'],
      ['The user’s home address', 'no', 'Personal data stays out, unless you really need it.']]
  }
];
