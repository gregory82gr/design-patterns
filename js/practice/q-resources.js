/* Practice steps: Resource estimation. The format is described in js/practice.js. */
DPS.practice['q-resources'] = [
  {
    kind: 'gaps', notation: true, bank: ['1,010', '100,000'],
    task: 'One reliable (logical) qubit is made of many real ones. Let’s say 1,000, and our program needs 10 reliable qubits. The special T gates need 20,000 more real qubits.',
    code: `
10 reliable qubits x 1,000  =  [[10,000]]
for the T gates             +  20,000
                               ------
real qubits in total        =  [[30,000]]`,
    hints: ['ten times a thousand.', 'add the two lines.'],
    after: 'Ten qubits on paper, thirty thousand in the machine.'
  },
  {
    kind: 'sort', title: 'Bigger or smaller machine?',
    task: 'What does each change do to the size of the machine you need?',
    groups: [['small', 'smaller'], ['big', 'bigger']],
    items: [
      ['The real qubits make fewer errors.', 'small', 'You need fewer of them to build one reliable qubit.'],
      ['The program becomes ten times longer.', 'big', 'More steps, so each reliable qubit must be even more reliable.'],
      ['The program needs fewer reliable qubits.', 'small', 'Each one you save frees many real ones.'],
      ['You must finish faster, so you produce more T gates at the same time.', 'big', 'Every extra T factory takes space.']]
  }
];
