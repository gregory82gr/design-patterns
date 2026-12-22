/* Practice steps: Hybrid search. The format is described in js/practice.js. */
DPS.practice['ai-hybrid-search'] = [
  {
    kind: 'sort', title: 'Words or meaning?',
    task: '<b>Keyword</b> search finds the exact word. <b>Vector</b> search finds the same meaning in other words. Which one is better here?',
    groups: [['key', 'keyword'], ['vec', 'vector']],
    items: [
      ['“error E-4021”', 'key', 'A code has no meaning to compare. It must match exactly.'],
      ['“my screen stays black”, and the page says “display doesn’t turn on”', 'vec', 'Not one word in common, but the same meaning.'],
      ['“model TX-200”', 'key', 'TX-300 is similar, but it is the wrong product.'],
      ['“I feel cold in the office”, and the page is about heating', 'vec', 'The question never says “heating”.']],
    after: 'Hybrid search uses both, so each one covers the gaps of the other.'
  },
  {
    kind: 'order', title: 'Wide, then narrow',
    task: 'Tap the steps of a hybrid search in order.',
    items: [
      ['The question arrives', 'Nothing can be searched yet.'],
      ['Both searches return their best 20', 'You have a question. Search wide first.'],
      ['The two lists become one', 'There are two lists, but you need one.'],
      ['A reranker reads each result carefully', 'One long list, roughly sorted. Who takes a second look?'],
      ['The best 3 go to the model', 'The order is good now. The model needs only a few.']]
  }
];
