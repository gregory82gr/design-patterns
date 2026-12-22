/* Practice steps: Quantum and hybrid modules. The format is described in js/practice.js. */
DPS.practice['q-module'] = [
  {
    kind: 'sort', title: 'Which layer?',
    task: 'A quantum application has layers. The outside speaks the language of the business, and only the inside knows about qubits.',
    groups: [['face', 'interface'], ['hybrid', 'hybrid module'], ['quantum', 'quantum module']],
    items: [
      ['“Give me the best route for these stops.”', 'face', 'No word about qubits: this is what the rest of the app sees.'],
      ['Builds a circuit from the distances', 'quantum', 'Making circuits is its only job.'],
      ['Runs the circuit, adjusts the angles, runs it again', 'hybrid', 'It holds the loop between the CPU and the QPU.']]
  },
  {
    kind: 'gaps', bank: ['circuit', 'throw'],
    task: 'The app asks for a route and doesn’t care who finds it. When the QPU is not available, the classical planner answers.',
    code: `
public interface IRoutePlanner
{
    string Plan(string[] stops);
}

public class SafePlanner(
    IRoutePlanner quantum,
    IRoutePlanner classical) : [[IRoutePlanner]]
{
    public string Plan(string[] stops)
    {
        try
        {
            return [[quantum]].Plan(stops);
        }
        catch (TimeoutException)
        {
            return [[classical]].Plan(stops);
        }
    }
}`,
    hints: ['it can be used wherever a planner is expected. What does it implement?', 'who do we ask first?', 'who helps when the first one is not available?']
  }
];
