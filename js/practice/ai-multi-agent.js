/* Practice steps: Multi-agent systems. The format is described in js/practice.js. */
DPS.practice['ai-multi-agent'] = [
  {
    kind: 'sequence', title: 'Pass it on',
    task: 'A customer writes to the front desk. The front desk can’t give money back, so it asks the billing agent.',
    lifelines: [['u', 'Customer'], ['f', 'Front desk'], ['b', 'Billing']],
    messages: [['u', 'f', 'I paid twice!'], ['f', 'b', 'please check order 7'], ['b', 'f', 'paid twice, 20 € go back', 'reply'], ['f', 'u', 'You get 20 € back.', 'reply']]
  },
  {
    kind: 'sort', title: 'One agent or a team?',
    task: 'A team costs more and is harder to fix. Use one only when a single agent clearly fails.',
    groups: [['one', 'one agent'], ['team', 'a team']],
    items: [
      ['It answers questions about opening hours.', 'one', 'One small job.'],
      ['It has 40 tools and keeps choosing the wrong one.', 'team', 'Split the tools between agents with a clear job.'],
      ['It uses three tools and works well.', 'one', 'Don’t repair what isn’t broken.'],
      ['Legal, billing and technical questions need very different rules.', 'team', 'Each specialist gets short, clear instructions.']]
  }
];
