/* Practice steps: Variational quantum eigensolver. The format is described in js/practice.js. */
DPS.practice['q-vqe'] = [
  {
    kind: 'gaps', notation: true, bank: ['60°', '-1.2'],
    task: 'We look for the <b>lowest</b> energy of a molecule. The QPU measured the energy for four angles. Which one do we keep?',
    code: `
angle  0°  ->  energy -1.2
angle 20°  ->  energy -1.6
angle 40°  ->  energy -1.8
angle 60°  ->  energy -1.5

lowest energy:  [[-1.8]]
best angle:     [[40°]]`,
    hints: ['the lowest number is the one furthest below zero.', 'look at the line that has this energy.']
  },
  {
    kind: 'order', title: 'The loop of VQE',
    task: 'Tap the steps in order.',
    items: [
      ['Choose a first angle', 'A loop needs somewhere to start.'],
      ['The QPU prepares the state with that angle', 'You have an angle. Who needs it?'],
      ['The QPU measures the energy', 'The state is ready. What do we want to know about it?'],
      ['The CPU chooses a better angle', 'You know the energy. Who decides what to try next?'],
      ['Stop when the energy no longer drops', 'The loop repeats. When is it enough?']]
  }
];
