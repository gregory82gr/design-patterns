/* Practice steps: Hardware selection. The format is described in js/practice.js. */
DPS.practice['q-hardware-selection'] = [
  {
    kind: 'order', title: 'Choose a machine',
    task: 'You have one circuit and a list of machines. Tap the steps in a sensible order.',
    items: [
      ['Cross out the machines with too few qubits', 'Some machines can’t run it at all. Start with them.'],
      ['Translate the circuit for each machine that is left', 'Each machine speaks its own dialect, so the circuit changes.'],
      ['Compare the expected errors', 'Now you know the real circuit of each machine. What decides the quality?'],
      ['Between good ones, look at waiting time and price', 'Several are good enough. What else matters?'],
      ['Run it on the winner', 'You have decided.']]
  },
  {
    kind: 'gaps', bank: ['0', 'Name'],
    task: 'The same choice in C#: big enough first, then the smallest error.',
    code: `
public record Machine(string Name, int Qubits, double Error);

public class Chooser
{
    public Machine? Best(List<Machine> all, int needed)
    {
        return all
            .Where(m => m.Qubits >= [[needed]])
            .MinBy(m => m.[[Error]]);
    }
}`,
    hints: ['how many qubits must the machine have at least?', 'we want the machine where this is the smallest.']
  }
];
