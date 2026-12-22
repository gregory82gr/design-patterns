/* Practice steps: ReAct. The format is described in js/practice.js. */
DPS.practice['ai-react'] = [
  {
    kind: 'sort', title: 'Think, act or see?',
    task: 'ReAct repeats three things: a <b>thought</b>, an <b>action</b>, and an <b>observation</b> (what came back).',
    groups: [['think', 'thought'], ['act', 'action'], ['see', 'observation']],
    items: [
      ['“I need to know the weather first.”', 'think', 'It is talking to itself about what is missing.'],
      ['GetWeather("Athens")', 'act', 'It uses a tool.'],
      ['“31 degrees, sunny”', 'see', 'This came back from the tool.'],
      ['“It is hot, so I will suggest a museum.”', 'think', 'It uses what it saw to decide.']]
  },
  {
    kind: 'order', title: 'Put the story together',
    task: 'The question: “Is the pharmacy open now?” Tap the lines in order.',
    items: [
      ['Thought: I need the opening hours', 'Before it does anything, it thinks. What is missing?'],
      ['Action: find the opening hours', 'It knows what is missing.'],
      ['Observation: open until 20:00', 'The search was sent.'],
      ['Thought: now I need the time', 'It knows the hours, but not whether that is now.'],
      ['Action: GetTime()', 'It wants the time.'],
      ['Observation: 18:15', 'The clock answers.'],
      ['Answer: yes, until 20:00', 'It has everything it needs.']]
  }
];
