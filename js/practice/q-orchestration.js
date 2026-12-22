/* Practice steps: Orchestrated execution. The format is described in js/practice.js. */
DPS.practice['q-orchestration'] = [
  {
    kind: 'order', title: 'A night at work',
    task: 'A workflow runs a quantum job every night, without anyone watching. Tap the steps in order.',
    items: [
      ['Load today’s data', 'What does everything else need first?'],
      ['Build the circuit from the data', 'The data is here. The QPU needs something it can run.'],
      ['Run it, and try again if the QPU is busy', 'The circuit is ready.'],
      ['Check the result with normal code', 'A quantum result is only a proposal.'],
      ['Save the result and a record of the run', 'It is correct. Don’t lose it.']]
  },
  {
    kind: 'sort', title: 'Close together or in the workflow?',
    task: 'A loop that talks to the QPU hundreds of times must stay <b>close to it</b>. Single, slow steps belong to the <b>workflow</b>.',
    groups: [['near', 'close to the QPU'], ['flow', 'in the workflow']],
    items: [
      ['Try 300 angles, one after the other', 'near', 'Three hundred trips from far away would take all night.'],
      ['Load the data once', 'flow', 'One step at the start.'],
      ['Send a mail when the job is ready', 'flow', 'One step at the end.'],
      ['Measure, adjust the angle, measure again', 'near', 'A tight loop, so keep it next to the machine.']]
  }
];
