/* Practice steps: The agent loop. The format is described in js/practice.js. */
DPS.practice['ai-tool-use'] = [
  {
    kind: 'order', title: 'One turn of the loop',
    task: 'An agent is a model that uses tools again and again. Its goal: “Book a table for two.” Tap the steps in order.',
    items: [
      ['Read the goal', 'What does it have to do?'],
      ['Decide: look for free tables', 'The goal is clear. What is the first move?'],
      ['The tool answers: 19:00 is full, 20:00 is free', 'It asked a tool, and something comes back.'],
      ['Decide: book 20:00', 'Now it knows more. What is the next move?'],
      ['The tool answers: booked', 'It asked the tool to book.'],
      ['Tell the user, and stop', 'The goal is reached.']]
  },
  {
    kind: 'gaps', bank: ['forever', '0'],
    task: 'A loop needs a limit, or it can run and cost money for hours. Stop when the job is done, or after five steps.',
    code: `
public class Agent(Func<string> nextStep)
{
    private const int MaxSteps = [[5]];

    public string Run()
    {
        for (int step = 0; step < [[MaxSteps]]; step++)
        {
            string result = nextStep();
            if (result == "[[done]]") return "finished";
        }
        return "stopped: too many steps";
    }
}`,
    hints: ['how many steps does the task allow?', 'use the name of the limit.', 'which word says that the job is ready?']
  }
];
