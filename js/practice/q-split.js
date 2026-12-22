/* Practice steps: Quantum-classic split. The format is described in js/practice.js. */
DPS.practice['q-split'] = [
  {
    kind: 'sort', title: 'Who does what?',
    task: 'A quantum program is a team: a normal computer (CPU) and a quantum chip (QPU). Give each job to the right one.',
    groups: [['cpu', 'CPU'], ['qpu', 'QPU']],
    items: [
      ['Read the settings file', 'cpu', 'Ordinary work stays on the ordinary computer.'],
      ['Run the circuit', 'qpu', 'Only this chip has qubits.'],
      ['Measure the qubits', 'qpu', 'The qubits live there, so they are read there.'],
      ['Calculate the average of the results', 'cpu', 'The results are normal numbers by now.'],
      ['Decide what to try next', 'cpu', 'Decisions and loops are normal code.']]
  },
  {
    kind: 'order', title: 'One round trip',
    task: 'Follow one job from your code to the quantum chip and back.',
    items: [
      ['Your code prepares the input', 'Something has to be ready before anything is sent.'],
      ['It sends the circuit to the QPU', 'The input is ready. Where does it go?'],
      ['The QPU runs it 1,000 times', 'The circuit has arrived.'],
      ['The counts come back', 'The runs are over, and your code is waiting for something.'],
      ['Your code turns the counts into an answer', 'Counts are not an answer yet.']],
    after: 'Every trip takes time, so send as much as you can in one go.'
  }
];
