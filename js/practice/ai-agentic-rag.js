/* Practice steps: Agentic RAG. The format is described in js/practice.js. */
DPS.practice['ai-agentic-rag'] = [
  {
    kind: 'order', title: 'Search until it is enough',
    task: 'The question: “Which is cheaper with breakfast, hotel A or hotel B?” Tap the steps in order.',
    items: [
      ['Split it: hotel A, then hotel B', 'It is really two questions.'],
      ['Search: price of hotel A with breakfast', 'Begin with the first one.'],
      ['Search: price of hotel B with breakfast', 'You have A. What is still missing?'],
      ['Check: do I have both prices?', 'You have searched twice. Is it enough?'],
      ['Compare, and answer with the sources', 'Nothing is missing.']]
  },
  {
    kind: 'sort', title: 'Once or many times?',
    task: '<b>Classic</b> RAG searches once: fast and cheap. <b>Agentic</b> RAG searches as often as it needs.',
    groups: [['once', 'classic'], ['many', 'agentic']],
    items: [
      ['“What is the wifi password for guests?”', 'once', 'One search finds it.'],
      ['“Compare the guarantee of these three phones.”', 'many', 'At least three searches.'],
      ['“At what time is check-out?”', 'once', 'One fact, one search.'],
      ['“What changed between the old and the new contract?”', 'many', 'It needs both documents, and then a comparison.']]
  }
];
