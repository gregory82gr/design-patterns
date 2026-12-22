/* Practice steps: RAG or fine-tuning?. The format is described in js/practice.js. */
DPS.practice['ai-rag-vs-finetune'] = [
  {
    kind: 'sort', title: 'What do you need?',
    task: 'A better <b>prompt</b> is the cheapest, <b>RAG</b> adds facts, and <b>fine-tuning</b> changes how the model behaves. Choose for each problem.',
    groups: [['prompt', 'better prompt'], ['rag', 'RAG'], ['fine', 'fine-tuning']],
    items: [
      ['The answers are too long.', 'prompt', 'Just say how long they should be.'],
      ['It must know today’s prices.', 'rag', 'Facts that change belong in documents, not in the model.'],
      ['A small, cheap model must do one narrow job a million times, always in the same style.', 'fine', 'A stable style and a narrow job: here training can pay off.'],
      ['It must say which document the answer comes from.', 'rag', 'Only RAG knows its sources.']]
  },
  {
    kind: 'order', title: 'Start cheap',
    task: 'In which order do you try things? The cheapest comes first.',
    items: [
      ['Collect some test questions', 'Without this, you can’t tell if anything got better.'],
      ['Improve the prompt', 'You can measure now. What costs almost nothing?'],
      ['Add documents with RAG', 'The prompt is good, but facts are missing.'],
      ['Train the model with fine-tuning', 'Everything else was not enough.']]
  }
];
